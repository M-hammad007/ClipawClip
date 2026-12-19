"""ProPainter (ICCV 2023) true multi-frame video inpainting engine for ClipawClip.

Unlike single-frame image inpainters (LaMa), ProPainter uses:
  1. RAFT bidirectional optical flow
  2. Recurrent flow completion
  3. Dual-domain propagation (borrows real sharp pixels & features from neighboring frames)
  4. Sparse spatiotemporal video transformer

Result: zero blurriness, zero shimmer, and virtually invisible text/watermark removal.
"""
from __future__ import annotations

import os
import sys
import threading
import time
import urllib.request
from pathlib import Path

import cv2
import numpy as np
import scipy.ndimage

from . import config

PROPAINTER_ROOT = Path(__file__).resolve().parent / "propainter"
WEIGHTS_DIR = config.MODELS_DIR / "propainter"
BASE_URL = "https://github.com/sczhou/ProPainter/releases/download/v0.1.0/"
WEIGHT_FILES = {
    "raft": ("raft-things.pth", 20),
    "flow": ("recurrent_flow_completion.pth", 19),
    "inpaint": ("ProPainter.pth", 150),
}
TOTAL_SIZE_MB = sum(sz for _, sz in WEIGHT_FILES.values())
WAIT = 60

_dl_lock = threading.Lock()
_load_lock = threading.Lock()
_models: dict | None = None
dl_state = {"doing": False, "percent": 0, "error": ""}


def available() -> bool:
    """True when PyTorch CUDA + torchvision + einops + scipy are available for ProPainter."""
    try:
        import einops  # noqa: F401
        import torch
        import torchvision  # noqa: F401
        return bool(torch.cuda.is_available())
    except Exception:
        return False


def ready() -> bool:
    for fname, _ in WEIGHT_FILES.values():
        p = WEIGHTS_DIR / fname
        if not (p.is_file() and p.stat().st_size > 10_000_000):
            return False
    return True


def ensure_weights(start: bool = True) -> dict[str, Path]:
    if ready():
        return {k: WEIGHTS_DIR / v[0] for k, v in WEIGHT_FILES.items()}
    if not start:
        while dl_state["doing"] and not ready():
            time.sleep(0.5)
        if ready():
            return {k: WEIGHTS_DIR / v[0] for k, v in WEIGHT_FILES.items()}
        raise RuntimeError("ProPainter video inpainting models aren't downloaded yet.")
    with _dl_lock:
        if ready():
            return {k: WEIGHTS_DIR / v[0] for k, v in WEIGHT_FILES.items()}
        WEIGHTS_DIR.mkdir(parents=True, exist_ok=True)
        dl_state.update(doing=True, percent=0, error="")
        done_mb = 0
        try:
            for key, (fname, size_mb) in WEIGHT_FILES.items():
                dest = WEIGHTS_DIR / fname
                if dest.is_file() and dest.stat().st_size > 10_000_000:
                    done_mb += size_mb
                    continue
                part = dest.with_suffix(".pth.part")
                print(f"  Downloading ProPainter {fname} (~{size_mb} MB)...", flush=True)
                req = urllib.request.Request(BASE_URL + fname, headers={"User-Agent": "ClipawClip"})
                with urllib.request.urlopen(req, timeout=WAIT) as r, open(part, "wb") as f:
                    total = int(r.headers.get("Content-Length") or (size_mb * 1024 * 1024))
                    got = 0
                    while chunk := r.read(1 << 20):
                        f.write(chunk)
                        got += len(chunk)
                        frac = (done_mb + (got / (1024 * 1024))) / max(1, TOTAL_SIZE_MB)
                        dl_state["percent"] = min(99, int(frac * 100))
                part.replace(dest)
                done_mb += size_mb
            dl_state.update(doing=False, percent=100, error="")
            print("  ProPainter video inpainting models ready.", flush=True)
            return {k: WEIGHTS_DIR / v[0] for k, v in WEIGHT_FILES.items()}
        except Exception as e:
            dl_state.update(doing=False, percent=0, error=str(e))
            raise RuntimeError(f"Could not download ProPainter models: {e}") from e


def _get_models():
    global _models
    if _models is not None:
        return _models
    with _load_lock:
        if _models is not None:
            return _models
        import torch
        # Dynamic video resolutions hang cuDNN auto-tuner; keep benchmark off for fast predictable runs
        torch.backends.cudnn.benchmark = False
        torch.backends.cuda.matmul.allow_tf32 = True
        torch.backends.cudnn.allow_tf32 = True

        pp_str = str(PROPAINTER_ROOT)
        if pp_str not in sys.path:
            sys.path.insert(0, pp_str)

        # RAFT internal imports expect studio/propainter/RAFT on sys.path as well
        raft_str = str(PROPAINTER_ROOT / "RAFT")
        if raft_str not in sys.path:
            sys.path.insert(0, raft_str)

        from model.modules.flow_comp_raft import RAFT_bi
        from model.propainter import InpaintGenerator
        from model.recurrent_flow_completion import RecurrentFlowCompleteNet

        wpaths = ensure_weights(start=True)
        device = torch.device("cuda")

        fix_raft = RAFT_bi(str(wpaths["raft"]), device)

        fix_flow_complete = RecurrentFlowCompleteNet(str(wpaths["flow"]))
        for p in fix_flow_complete.parameters():
            p.requires_grad = False
        fix_flow_complete.to(device).eval().half()

        inpaint_net = InpaintGenerator(model_path=str(wpaths["inpaint"])).to(device).eval().half()

        _models = {
            "raft": fix_raft,
            "flow": fix_flow_complete,
            "inpaint": inpaint_net,
            "device": device,
        }
        return _models


def _get_ref_index(mid_neighbor_id: int, neighbor_ids: list[int], length: int, ref_stride: int = 10, ref_num: int = -1) -> list[int]:
    ref_index = []
    if ref_num == -1:
        for i in range(0, length, ref_stride):
            if i not in neighbor_ids:
                ref_index.append(i)
    else:
        start_idx = max(0, mid_neighbor_id - ref_stride * (ref_num // 2))
        end_idx = min(length, mid_neighbor_id + ref_stride * (ref_num // 2))
        for i in range(start_idx, end_idx, ref_stride):
            if i not in neighbor_ids:
                if len(ref_index) > ref_num:
                    break
                ref_index.append(i)
    return ref_index


def _feather_composite(orig_bgr: np.ndarray, pred_bgr: np.ndarray, mask_u8: np.ndarray, feather_px: int = 4) -> np.ndarray:
    """Composite ONLY the masked pixels from ProPainter back onto the untouched original frame."""
    alpha = (mask_u8 > 127).astype(np.float32)
    k = max(3, (feather_px * 2) | 1)
    outer = cv2.dilate(mask_u8, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (feather_px + 2, feather_px + 2)))
    soft = cv2.GaussianBlur(outer.astype(np.float32) / 255.0, (k, k), 0)
    alpha = np.maximum(alpha, soft)[..., None]
    out = orig_bgr.astype(np.float32) * (1.0 - alpha) + pred_bgr.astype(np.float32) * alpha
    return np.clip(out, 0, 255).astype(np.uint8)


def _adaptive_dilate(raw_mask: np.ndarray, dilate_px: int) -> np.ndarray:
    """Height-proportional dilation so small handles stay tight and bold outlined titles erase cleanly."""
    if dilate_px <= 0 or not np.any(raw_mask):
        return raw_mask
    h, w = raw_mask.shape[:2]
    num, labels, stats, _ = cv2.connectedComponentsWithStats(raw_mask, connectivity=8)
    out = np.zeros_like(raw_mask)
    for i in range(1, num):
        x, y, bw, bh, area = stats[i]
        if area < 4:
            continue
        local_d = max(2, min(int(dilate_px), int(round(bh * 0.14)) + 2))
        pad = local_d + 2
        rx1, ry1 = max(0, x - pad), max(0, y - pad)
        rx2, ry2 = min(w, x + bw + pad), min(h, y + bh + pad)
        sub = (labels[ry1:ry2, rx1:rx2] == i).astype(np.uint8) * 255
        dk = max(3, (local_d * 2 + 1) | 1)
        sub_d = cv2.dilate(sub, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (dk, dk)), iterations=1)
        out[ry1:ry2, rx1:rx2] = np.maximum(out[ry1:ry2, rx1:rx2], sub_d)
    return out


def inpaint_clip(
    frames_bgr: list[np.ndarray],
    raw_masks_u8: list[np.ndarray],
    dilate_px: int = 8,
    neighbor_length: int = 8,
    ref_stride: int = 12,
    raft_iters: int = 8,
    max_long_side: int = 576,
) -> list[np.ndarray]:
    """Run ProPainter across a temporal clip of BGR frames and binary masks (255 = erase).

    Returns native-resolution BGR frames with ONLY the masked regions cleanly reconstructed.
    """
    n = len(frames_bgr)
    if n == 0:
        return []
    if not any(np.any(m) for m in raw_masks_u8):
        return frames_bgr

    import torch
    md = _get_models()
    fix_raft = md["raft"]
    fix_flow_complete = md["flow"]
    model = md["inpaint"]
    device = md["device"]

    orig_h, orig_w = frames_bgr[0].shape[:2]
    # Pick VRAM-safe processing resolution (multiple of 8, keeping sharpness high while fitting in 8GB VRAM)
    scale = min(1.0, float(max_long_side) / float(max(orig_h, orig_w)))
    pw = max(64, int(round(orig_w * scale)) // 8 * 8)
    ph = max(64, int(round(orig_h * scale)) // 8 * 8)

    # Dilate masks at native resolution, then resize frames & masks to (pw, ph)
    native_masks = [_adaptive_dilate(m, dilate_px) for m in raw_masks_u8]
    proc_rgb = []
    proc_masks = []
    flow_masks = []

    for fr, m_nat in zip(frames_bgr, native_masks):
        rgb = cv2.cvtColor(fr, cv2.COLOR_BGR2RGB)
        if (orig_w, orig_h) != (pw, ph):
            rgb = cv2.resize(rgb, (pw, ph), interpolation=cv2.INTER_AREA)
            m_s = cv2.resize(m_nat, (pw, ph), interpolation=cv2.INTER_NEAREST)
        else:
            m_s = m_nat
        m_bin = (m_s > 127).astype(np.uint8)
        # Flow mask slightly wider (+3px) so RAFT doesn't pull motion from text edges
        fm = scipy.ndimage.binary_dilation(m_bin, iterations=3).astype(np.uint8)
        proc_rgb.append(rgb)
        proc_masks.append(m_bin)
        flow_masks.append(fm)

    # Stack to tensors: frames (1, T, 3, H, W) in [-1, 1]; masks (1, T, 1, H, W) in {0, 1}
    frames_np = np.stack(proc_rgb, axis=0)  # (T, H, W, 3)
    frames_t = torch.from_numpy(frames_np).permute(0, 3, 1, 2).unsqueeze(0).float().div_(127.5).sub_(1.0).to(device)
    masks_t = torch.from_numpy(np.stack(proc_masks, axis=0)).unsqueeze(1).unsqueeze(0).float().to(device)
    fmasks_t = torch.from_numpy(np.stack(flow_masks, axis=0)).unsqueeze(1).unsqueeze(0).float().to(device)

    with torch.inference_mode():
        # 1. RAFT bidirectional optical flow (FP32)
        if n == 1:
            # Duplicate frame for 1-frame preview compatibility
            frames_t = torch.cat([frames_t, frames_t], dim=1)
            masks_t = torch.cat([masks_t, masks_t], dim=1)
            fmasks_t = torch.cat([fmasks_t, fmasks_t], dim=1)
            t_len = 2
        else:
            t_len = n

        # Run RAFT in larger batches (up to 24 frames fits easily in ~3.5 GB VRAM) with FP16 autocast
        short_len = 24 if max(pw, ph) <= 640 else 12
        with torch.amp.autocast("cuda", dtype=torch.float16):
            if t_len > short_len:
                ff_list, fb_list = [], []
                for f in range(0, t_len, short_len):
                    end_f = min(t_len, f + short_len)
                    seg = frames_t[:, f:end_f] if f == 0 else frames_t[:, f - 1:end_f]
                    fl_f, fl_b = fix_raft(seg, iters=raft_iters)
                    ff_list.append(fl_f)
                    fb_list.append(fl_b)
                gt_flows_bi = (torch.cat(ff_list, dim=1), torch.cat(fb_list, dim=1))
            else:
                gt_flows_bi = fix_raft(frames_t, iters=raft_iters)

        # Switch to FP16 for flow completion, image propagation, and video transformer
        frames_h = frames_t.half()
        masks_h = masks_t.half()
        fmasks_h = fmasks_t.half()
        gt_flows_bi_h = (gt_flows_bi[0].half(), gt_flows_bi[1].half())
        del frames_t, masks_t, fmasks_t, gt_flows_bi

        # 2. Recurrent flow completion
        pred_flows_bi, _ = fix_flow_complete.forward_bidirect_flow(gt_flows_bi_h, fmasks_h)
        pred_flows_bi = fix_flow_complete.combine_flow(gt_flows_bi_h, pred_flows_bi, fmasks_h)
        del gt_flows_bi_h, fmasks_h

        # 3. Dual-domain image propagation (borrows real sharp pixels from neighboring frames!)
        masked_frames = frames_h * (1 - masks_h)
        b, t, _, _, _ = masks_h.size()
        prop_imgs, updated_local_masks = model.img_propagation(masked_frames, pred_flows_bi, masks_h, "nearest")
        updated_frames = frames_h * (1 - masks_h) + prop_imgs.view(b, t, 3, ph, pw) * masks_h
        updated_masks = updated_local_masks.view(b, t, 1, ph, pw)
        del masked_frames, prop_imgs, updated_local_masks

        # 4. Feature propagation + Sparse Spatiotemporal Video Transformer
        comp_rgb = [None] * t_len
        neighbor_stride = max(1, neighbor_length // 2)
        for f in range(0, t_len, neighbor_stride):
            neighbor_ids = [i for i in range(max(0, f - neighbor_stride), min(t_len, f + neighbor_stride + 1))]
            if len(neighbor_ids) < 2 and t_len >= 2:
                neighbor_ids = [max(0, t_len - 2), t_len - 1]
            ref_ids = _get_ref_index(f, neighbor_ids, t_len, ref_stride, -1)
            sel_imgs = updated_frames[:, neighbor_ids + ref_ids]
            sel_masks = masks_h[:, neighbor_ids + ref_ids]
            sel_umasks = updated_masks[:, neighbor_ids + ref_ids]
            sel_flows = (pred_flows_bi[0][:, neighbor_ids[:-1]], pred_flows_bi[1][:, neighbor_ids[:-1]])
            l_t = len(neighbor_ids)

            pred_img = model(sel_imgs, sel_flows, sel_masks, sel_umasks, l_t)
            pred_img = pred_img.view(-1, 3, ph, pw).float()
            pred_img = ((pred_img + 1.0) * 127.5).clamp_(0, 255).byte().permute(0, 2, 3, 1).cpu().numpy()

            for i, idx in enumerate(neighbor_ids):
                if comp_rgb[idx] is None:
                    comp_rgb[idx] = pred_img[i].astype(np.float32)
                else:
                    comp_rgb[idx] = comp_rgb[idx] * 0.5 + pred_img[i].astype(np.float32) * 0.5

        del frames_h, masks_h, pred_flows_bi, updated_frames, updated_masks
        torch.cuda.empty_cache()

    # 5. Composite ONLY masked areas back onto 100% untouched original resolution frames
    outputs: list[np.ndarray] = []
    for i in range(n):
        pred_bgr = cv2.cvtColor(np.clip(comp_rgb[i], 0, 255).astype(np.uint8), cv2.COLOR_RGB2BGR)
        if (pw, ph) != (orig_w, orig_h):
            pred_bgr = cv2.resize(pred_bgr, (orig_w, orig_h), interpolation=cv2.INTER_LANCZOS4)
        outputs.append(_feather_composite(frames_bgr[i], pred_bgr, native_masks[i], feather_px=4))
    return outputs
