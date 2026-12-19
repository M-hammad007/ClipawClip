"""ClipawClip - Zero-config Google Colab GPU launcher.

Installs dependencies (with NVIDIA CUDA 12 GPU acceleration when a Colab GPU is attached),
opens a free Cloudflare HTTPS tunnel (no account or ngrok token needed), sets CLIPAWCLIP_PUBLIC_URL
automatically, and starts the ClipawClip studio.

Usage in a Google Colab cell:
    !git clone https://github.com/M-hammad007/ClipawClip.git /content/ClipawClip
    !python /content/ClipawClip/colab/run_colab.py
"""
from __future__ import annotations

import os
import re
import shutil
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PORT = int(os.environ.get("CLIPAWCLIP_PORT", "8765"))
CF_BIN = Path("/usr/local/bin/cloudflared")
CF_URL = "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64"


def run(cmd: list[str], check: bool = True):
    print(f"  $ {' '.join(cmd)}", flush=True)
    return subprocess.run(cmd, check=check)


def ensure_ffmpeg():
    if shutil.which("ffmpeg"):
        return
    print("\n[+] Installing ffmpeg...", flush=True)
    run(["apt-get", "update", "-qq"], check=False)
    run(["apt-get", "install", "-y", "-qq", "ffmpeg"], check=False)


def ensure_cloudflared():
    if CF_BIN.is_file() or shutil.which("cloudflared"):
        return shutil.which("cloudflared") or str(CF_BIN)
    print("\n[+] Downloading cloudflared (free HTTPS tunnel, no login needed)...", flush=True)
    urllib.request.urlretrieve(CF_URL, str(CF_BIN))
    os.chmod(str(CF_BIN), 0o755)
    return str(CF_BIN)


def _ort_healthy() -> bool:
    r = subprocess.run(
        [sys.executable, "-c", "import onnxruntime as o; assert hasattr(o, 'GraphOptimizationLevel')"],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    return r.returncode == 0


def install_deps():
    ver = (ROOT / "VERSION").read_text(encoding="utf-8").strip() if (ROOT / "VERSION").is_file() else "0.1.8"
    marker = ROOT / ".colab_deps_ok"
    if marker.is_file() and marker.read_text(encoding="utf-8").strip() == ver and _ort_healthy():
        print(f"[+] Dependencies already up to date (v{ver}).", flush=True)
        return
    print(f"\n[+] Installing ClipawClip v{ver} Python packages...", flush=True)
    run([sys.executable, "-m", "pip", "install", "-q", "-r", str(ROOT / "requirements.txt")])
    has_gpu = shutil.which("nvidia-smi") is not None and subprocess.run(
        ["nvidia-smi"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    ).returncode == 0
    if has_gpu:
        has_torch_cuda = False
        try:
            import torch
            has_torch_cuda = bool(torch.cuda.is_available())
        except Exception:
            pass
        if has_torch_cuda:
            print("[+] PyTorch CUDA GPU detected! Enabling ProPainter video inpainting + GPU RapidOCR + NVENC...", flush=True)
            # Cleanly swap onnxruntime -> onnxruntime-gpu (unpinned for Python 3.13 compatibility)
            run([sys.executable, "-m", "pip", "uninstall", "-y", "-q", "onnxruntime", "onnxruntime-gpu"], check=False)
            run([sys.executable, "-m", "pip", "install", "-q", "--force-reinstall", "onnxruntime-gpu"], check=False)
        else:
            print("[+] NVIDIA GPU detected! Enabling CUDA 12 + cuDNN 9 acceleration...", flush=True)
            run([sys.executable, "-m", "pip", "uninstall", "-y", "-q", "onnxruntime", "onnxruntime-gpu"], check=False)
            run([sys.executable, "-m", "pip", "install", "-q", "--force-reinstall", "onnxruntime-gpu"], check=False)
        # Safety check: never leave onnxruntime broken or as an empty namespace package
        if not _ort_healthy():
            print("[!] Reinstalling standard onnxruntime cleanly...", flush=True)
            run([sys.executable, "-m", "pip", "uninstall", "-y", "-q", "onnxruntime-gpu", "onnxruntime"], check=False)
            run([sys.executable, "-m", "pip", "install", "-q", "--force-reinstall", "onnxruntime"])
    else:
        print("[i] No GPU detected (Tip: Runtime -> Change runtime type -> T4 GPU for 17x faster AI Text Remover).", flush=True)
    marker.write_text(ver, encoding="utf-8")


def start_tunnel(cf_path: str) -> tuple[subprocess.Popen, str]:
    print("\n[+] Opening public HTTPS tunnel to ClipawClip...", flush=True)
    proc = subprocess.Popen(
        [cf_path, "tunnel", "--no-autoupdate", "--url", f"http://127.0.0.1:{PORT}"],
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1,
    )
    url = ""
    deadline = time.time() + 45
    assert proc.stdout is not None
    while time.time() < deadline:
        line = proc.stdout.readline()
        if not line:
            if proc.poll() is not None:
                break
            time.sleep(0.1)
            continue
        m = re.search(r"https://[a-z0-9\-]+\.trycloudflare\.com", line)
        if m:
            url = m.group(0)
            break
    if not url:
        proc.kill()
        raise RuntimeError("Could not obtain a Cloudflare tunnel URL. Please re-run the cell.")
    return proc, url


def main():
    os.chdir(str(ROOT))
    print("\n==============================================", flush=True)
    print("  ClipawClip v0.1.8 - Google Colab Launcher", flush=True)
    print("==============================================\n", flush=True)

    ensure_ffmpeg()
    cf_path = ensure_cloudflared()
    install_deps()
    print("\n[+] Downloading & verifying all ClipawClip AI models...", flush=True)
    run([sys.executable, "-m", "studio.setup_models"])
    tunnel_proc, public_url = start_tunnel(cf_path)

    env = os.environ.copy()
    env.setdefault("CLIPAWCLIP_HOST", "0.0.0.0")
    env.setdefault("CLIPAWCLIP_PORT", str(PORT))
    env["CLIPAWCLIP_PUBLIC_URL"] = public_url
    env.setdefault("CLIPAWCLIP_ACCOUNTS", "0")
    env.setdefault("CLIPAWCLIP_AUTO_RELOAD", "0")

    print("\n" + "=" * 62, flush=True)
    print("  CLIPAWCLIP IS READY! CLICK THE LINK BELOW TO OPEN STUDIO:", flush=True)
    print(f"  >>>  {public_url}/app  <<<", flush=True)
    print("=" * 62 + "\n", flush=True)

    try:
        subprocess.run([sys.executable, "-m", "studio.server"], cwd=str(ROOT), env=env)
    except KeyboardInterrupt:
        print("\nStopping ClipawClip...", flush=True)
    finally:
        tunnel_proc.terminate()


if __name__ == "__main__":
    main()
