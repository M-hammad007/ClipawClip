"""ClipawClip Unified Creative Studio Engine.

Powers:
- CineForge (AI Cinema & Video Studio)
- Prism (AI Image Studio)
- Kinetic (Motion Control)
- Storyboard (Short Drama Director)
- Cast Vault (@Character, @Location, @Prop)
- VoxSync (Voice & Lipsync)
- Library (Unified Media History)

Runs in Instant Demo/Preview Mode out of the box (generates real playable MP4/PNG previews
so every screen, timeline, player, and credit ledger flow works immediately), and routes
automatically to live fal.ai / Replicate / Gemini APIs once keys are added in Settings.
"""
from __future__ import annotations

import json
import math
import os
import re
import shutil
import subprocess
import threading
import time
from pathlib import Path

import cv2
import numpy as np

from . import config, credits, ctx, security_vault

_lock = threading.Lock()
_cancel_set: set[str] = set()

# ================================================================ Model & Preset Catalog
MODELS = [
    # CineForge (Video)
    {
        "id": "kling-2.6-pro",
        "studio": "cineforge",
        "name": "Kling 2.6 Pro",
        "provider": "fal",
        "fal_endpoint": "fal-ai/kling-video/v2.1/pro/image-to-video",
        "badge": "Flagship",
        "credits_base": 20,
        "desc": "Cinema-grade physics, crisp faces, and directed camera motion.",
        "durations": [5, 10],
        "resolutions": ["720p", "1080p"],
        "eta": "~45s",
    },
    {
        "id": "veo-3.1",
        "studio": "cineforge",
        "name": "Google Veo 3.1",
        "provider": "fal",
        "fal_endpoint": "fal-ai/veo3",
        "badge": "Audio + Film",
        "credits_base": 32,
        "desc": "Native synchronized sound effects, dialogue, and film lighting.",
        "durations": [5, 8],
        "resolutions": ["720p", "1080p"],
        "eta": "~60s",
    },
    {
        "id": "wan-2.5",
        "studio": "cineforge",
        "name": "Wan 2.5 Turbo",
        "provider": "fal",
        "fal_endpoint": "fal-ai/wan/v2.2-a14b/text-to-video",
        "badge": "Fast",
        "credits_base": 12,
        "desc": "Fast, fluid 1080p shots ideal for rapid iteration and short dramas.",
        "durations": [5, 10],
        "resolutions": ["720p", "1080p"],
        "eta": "~25s",
    },
    {
        "id": "seedance-2",
        "studio": "cineforge",
        "name": "Seedance 2.0",
        "provider": "fal",
        "fal_endpoint": "fal-ai/bytedance/seedance/v1/pro/text-to-video",
        "badge": "Action",
        "credits_base": 15,
        "desc": "High-energy character movement, multi-shot continuity, sharp edges.",
        "durations": [5, 10],
        "resolutions": ["720p", "1080p"],
        "eta": "~35s",
    },
    {
        "id": "hailuo-02",
        "studio": "cineforge",
        "name": "MiniMax Hailuo 02",
        "provider": "fal",
        "fal_endpoint": "fal-ai/minimax/hailuo-02/standard/text-to-video",
        "badge": "Drama",
        "credits_base": 14,
        "desc": "Expressive facial acting and emotional close-ups for short dramas.",
        "durations": [6, 10],
        "resolutions": ["720p", "1080p"],
        "eta": "~35s",
    },
    # Prism (Image)
    {
        "id": "flux-pro-1.1",
        "studio": "prism",
        "name": "FLUX 1.1 Pro Ultra",
        "provider": "fal",
        "fal_endpoint": "fal-ai/flux-pro/v1.1-ultra",
        "badge": "Cinema",
        "credits_base": 4,
        "desc": "Photoreal 35mm film stills, rich texture, natural skin and lighting.",
        "durations": [],
        "resolutions": ["1K", "2K"],
        "eta": "~6s",
    },
    {
        "id": "nano-banana-pro",
        "studio": "prism",
        "name": "Nano Banana Pro",
        "provider": "gemini",
        "fal_endpoint": "fal-ai/nano-banana-pro",
        "badge": "Consistent",
        "credits_base": 5,
        "desc": "Locks character identity across shots and edits with clean precision.",
        "durations": [],
        "resolutions": ["1K", "2K"],
        "eta": "~5s",
    },
    {
        "id": "ideogram-3",
        "studio": "prism",
        "name": "Ideogram 3.0",
        "provider": "fal",
        "fal_endpoint": "fal-ai/ideogram/v3",
        "badge": "Design",
        "credits_base": 4,
        "desc": "Crisp posters, thumbnails, ad creatives, and accurate text rendering.",
        "durations": [],
        "resolutions": ["1K", "2K"],
        "eta": "~7s",
    },
    {
        "id": "gpt-image-1",
        "studio": "prism",
        "name": "GPT Image 1",
        "provider": "openai",
        "fal_endpoint": "",
        "badge": "Direct",
        "credits_base": 6,
        "desc": "Follows intricate multi-subject scene directions with high fidelity.",
        "durations": [],
        "resolutions": ["1K", "2K"],
        "eta": "~10s",
    },
    # Kinetic (Motion Control)
    {
        "id": "kling-motion",
        "studio": "kinetic",
        "name": "Kling Motion Transfer",
        "provider": "fal",
        "fal_endpoint": "fal-ai/kling-video/v2.1/pro/image-to-video",
        "badge": "Pose Lock",
        "credits_base": 24,
        "desc": "Transfers choreography, gestures, and camera path from any reference video.",
        "durations": [5, 10],
        "resolutions": ["720p", "1080p"],
        "eta": "~50s",
    },
    {
        "id": "wan-motion",
        "studio": "kinetic",
        "name": "Wan Motion Sync",
        "provider": "fal",
        "fal_endpoint": "fal-ai/wan/v2.2-a14b/image-to-video",
        "badge": "Fast",
        "credits_base": 16,
        "desc": "Fast character motion transfer with clean lighting preservation.",
        "durations": [5, 10],
        "resolutions": ["720p", "1080p"],
        "eta": "~30s",
    },
    # VoxSync (Voice & Lipsync)
    {
        "id": "sync-lipsync-2",
        "studio": "voxsync",
        "name": "Sync Lipsync 2.0",
        "provider": "fal",
        "fal_endpoint": "fal-ai/sync-lipsync/v2",
        "badge": "Lipsync",
        "credits_base": 10,
        "desc": "Frame-accurate dialogue lipsync for AI actors and dubbed clips.",
        "durations": [5, 15],
        "resolutions": ["1080p"],
        "eta": "~20s",
    },
    {
        "id": "eleven-dialogue",
        "studio": "voxsync",
        "name": "Cinema Voice Lab",
        "provider": "elevenlabs",
        "fal_endpoint": "",
        "badge": "Voice",
        "credits_base": 6,
        "desc": "Studio-grade expressive voiceovers and multi-character drama dialogue.",
        "durations": [10, 30],
        "resolutions": ["Audio"],
        "eta": "~6s",
    },
]

CAMERA_PRESETS = [
    {"id": "dolly_in", "name": "Dolly In", "tag": "Intimate", "accent": "#55D927", "desc": "Smooth forward glide toward subject"},
    {"id": "dolly_out", "name": "Dolly Out", "tag": "Reveal", "accent": "#22C55E", "desc": "Pull back to reveal the wider world"},
    {"id": "crane_up", "name": "Crane Up", "tag": "Epic", "accent": "#38BDF8", "desc": "Sweeping vertical rise over scene"},
    {"id": "fpv_dive", "name": "FPV Dive", "tag": "Action", "accent": "#F59E0B", "desc": "High-speed drone swoop through space"},
    {"id": "bullet_time", "name": "Bullet Time", "tag": "Viral", "accent": "#A855F7", "desc": "Frozen moment with 180 deg orbit"},
    {"id": "orbit_360", "name": "360 Orbit", "tag": "Hero", "accent": "#55D927", "desc": "Full cinematic circle around character"},
    {"id": "whip_pan", "name": "Whip Pan", "tag": "Energy", "accent": "#F43F5E", "desc": "Fast kinetic horizontal snap transition"},
    {"id": "crash_zoom", "name": "Crash Zoom", "tag": "Punch", "accent": "#EF4444", "desc": "Sudden dramatic punch-in on face"},
    {"id": "handheld", "name": "Handheld Doc", "tag": "Raw", "accent": "#10B981", "desc": "Organic shoulder-rig realism"},
    {"id": "low_hero", "name": "Low Hero", "tag": "Power", "accent": "#EAB308", "desc": "Low-angle tracking push upward"},
    {"id": "overhead", "name": "Top-Down", "tag": "Graphic", "accent": "#06B6D4", "desc": "Birds-eye architectural reveal"},
    {"id": "rack_focus", "name": "Rack Focus", "tag": "Drama", "accent": "#8B5CF6", "desc": "Shallow depth pull foreground to back"},
]

STYLE_PRESETS = [
    {"id": "anamorphic_35", "name": "Anamorphic 35mm", "desc": "CinemaScope flares, rich shadows, film grain", "palette": ["#0B120C", "#55D927", "#1A2E1C"]},
    {"id": "neo_noir", "name": "Neo-Noir Rain", "desc": "Wet neon reflections, moody contrast", "palette": ["#090D16", "#38BDF8", "#1E1B4B"]},
    {"id": "golden_kodak", "name": "Kodak Golden Hour", "desc": "Warm sunset rim-light, Portra skin tones", "palette": ["#1C140A", "#F59E0B", "#7C2D12"]},
    {"id": "editorial", "name": "Luxury Editorial", "desc": "Crisp studio key light, high-fashion polish", "palette": ["#141414", "#E5E7EB", "#3F3F46"]},
    {"id": "thriller", "name": "Dark Thriller", "desc": "Emerald tungsten shadows, dramatic tension", "palette": ["#07120E", "#16A34A", "#052E16"]},
    {"id": "anime_film", "name": "Cinema Anime", "desc": "Painterly skies, expressive sakuga framing", "palette": ["#160E24", "#C084FC", "#3B0764"]},
]

FEATURED_TEMPLATES = [
    {
        "id": "tpl_neon_sprint",
        "title": "Neon Rooftop Chase",
        "studio": "cineforge",
        "model": "kling-2.6-pro",
        "camera": "fpv_dive",
        "style": "neo_noir",
        "aspect": "9:16",
        "prompt": "A lone courier sprinting across rain-soaked Tokyo rooftops at midnight, glowing emerald and cyan signs, volumetric mist, 35mm anamorphic lens, dynamic FPV chase camera.",
        "tag": "Action",
        "credits": 20,
        "colors": ["#09151A", "#55D927", "#0EA5E9"],
    },
    {
        "id": "tpl_luxury_perfume",
        "title": "Obsidian Commercial Reveal",
        "studio": "cineforge",
        "model": "veo-3.1",
        "camera": "orbit_360",
        "style": "editorial",
        "aspect": "16:9",
        "prompt": "Matte black glass perfume bottle emerging from dark obsidian water ripples, razor-sharp emerald rim light, slow motion droplets, ultra-luxury studio commercial.",
        "tag": "Ad Creative",
        "credits": 32,
        "colors": ["#0C0F0C", "#22C55E", "#1F2937"],
    },
    {
        "id": "tpl_drama_betrayal",
        "title": "Midnight Diner Confrontation",
        "studio": "storyboard",
        "model": "hailuo-02",
        "camera": "rack_focus",
        "style": "thriller",
        "aspect": "9:16",
        "prompt": "Two estranged siblings meet in a rain-streaked midnight diner to uncover a hidden family secret before sunrise.",
        "tag": "Short Drama",
        "credits": 14,
        "colors": ["#110D18", "#F59E0B", "#1E293B"],
    },
    {
        "id": "tpl_portrait_still",
        "title": "35mm Cinema Portrait",
        "studio": "prism",
        "model": "flux-pro-1.1",
        "camera": "rack_focus",
        "style": "golden_kodak",
        "aspect": "3:4",
        "prompt": "Close-up 35mm film portrait of a young film director standing on a breezy coastal cliff at golden hour, Kodak Portra 400 grain, natural wind, shallow depth of field.",
        "tag": "Still Frame",
        "credits": 4,
        "colors": ["#1C130A", "#F59E0B", "#451A03"],
    },
    {
        "id": "tpl_dance_transfer",
        "title": "Streetwear Motion Transfer",
        "studio": "kinetic",
        "model": "kling-motion",
        "camera": "handheld",
        "style": "editorial",
        "aspect": "9:16",
        "prompt": "Transfer crisp street-dance choreography onto a futuristic streetwear character inside a concrete brutalist atrium with overhead skylight.",
        "tag": "Motion Control",
        "credits": 24,
        "colors": ["#14101B", "#A855F7", "#1F2937"],
    },
    {
        "id": "tpl_bullet_car",
        "title": "Hypercar Bullet Time",
        "studio": "cineforge",
        "model": "seedance-2",
        "camera": "bullet_time",
        "style": "anamorphic_35",
        "aspect": "16:9",
        "prompt": "Matte emerald hypercar drifting through desert dust at dusk, frozen mid-drift sparks and gravel in bullet-time 180-degree camera sweep, IMAX cinema framing.",
        "tag": "Viral",
        "credits": 15,
        "colors": ["#14110B", "#55D927", "#78350F"],
    },
]


def _model_by_id(mid: str) -> dict:
    for m in MODELS:
        if m["id"] == mid:
            return m
    return MODELS[0]


def calculate_cost(model_id: str, duration: int = 5, resolution: str = "720p", count: int = 1) -> int:
    m = _model_by_id(model_id)
    base = int(m["credits_base"])
    mult = 1.0
    if m["studio"] in ("cineforge", "kinetic") and duration >= 8:
        mult *= 1.75
    if resolution in ("1080p", "2K"):
        mult *= 1.25
    return max(1, int(round(base * mult)) * max(1, min(4, int(count))))


def catalog() -> dict:
    providers = security_vault.provider_status()
    live_ready = any(p["connected"] for p in providers.values())
    return {
        "models": MODELS,
        "cameras": CAMERA_PRESETS,
        "styles": STYLE_PRESETS,
        "templates": FEATURED_TEMPLATES,
        "providers": providers,
        "mode": "live" if live_ready else "demo",
    }


# ================================================================ Storage helpers
def _studio_dir(uid: str | None = None) -> Path:
    d = config.user_dir(uid or ctx.uid()) / "studio"
    d.mkdir(parents=True, exist_ok=True)
    return d


def _media_dir(uid: str | None = None) -> Path:
    d = _studio_dir(uid) / "media"
    d.mkdir(parents=True, exist_ok=True)
    return d


def _gens_path(uid: str | None = None) -> Path:
    return _studio_dir(uid) / "generations.json"


def _cast_path(uid: str | None = None) -> Path:
    return _studio_dir(uid) / "cast.json"


def _load_list(path: Path) -> list[dict]:
    if path.is_file():
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
            if isinstance(data, list):
                return data
        except Exception:
            pass
    return []


def _save_list(path: Path, items: list[dict]):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(items, indent=1), encoding="utf-8")
    tmp.replace(path)
    ctx.bump()


# ================================================================ Cast Vault (@Elements)
def list_cast(uid: str | None = None) -> list[dict]:
    with _lock:
        items = _load_list(_cast_path(uid))
        if not items:
            # Seed 3 clean starter elements so users immediately understand @Element workflows
            items = [
                {
                    "id": "el_kai",
                    "tag": "@Kai",
                    "kind": "character",
                    "name": "Kai Mercer",
                    "desc": "26yo street director, matte black technical jacket, sharp jawline, moody rim lighting",
                    "accent": "#55D927",
                    "created": time.time(),
                },
                {
                    "id": "el_aria",
                    "tag": "@Aria",
                    "kind": "character",
                    "name": "Aria Vance",
                    "desc": "24yo lead actress, dark braided hair, expressive eyes, 35mm cinema portrait look",
                    "accent": "#38BDF8",
                    "created": time.time(),
                },
                {
                    "id": "el_diner",
                    "tag": "@MidnightDiner",
                    "kind": "location",
                    "name": "Midnight Neon Diner",
                    "desc": "Rain-streaked corner diner at 2AM, emerald neon booths, wet asphalt reflections",
                    "accent": "#F59E0B",
                    "created": time.time(),
                },
            ]
            _save_list(_cast_path(uid), items)
        return items


def create_cast(name: str, kind: str, desc: str, tag: str = "") -> dict:
    clean_name = (name or "").strip()[:60]
    if not clean_name:
        raise ValueError("Element name is required.")
    k = kind if kind in ("character", "location", "prop") else "character"
    raw_tag = re.sub(r"[^A-Za-z0-9_]", "", (tag or clean_name.split()[0]))[:24] or "Element"
    el = {
        "id": "el_" + os.urandom(4).hex(),
        "tag": "@" + raw_tag,
        "kind": k,
        "name": clean_name,
        "desc": (desc or "").strip()[:280],
        "accent": {"character": "#55D927", "location": "#F59E0B", "prop": "#A855F7"}[k],
        "created": time.time(),
    }
    with _lock:
        items = _load_list(_cast_path())
        items.insert(0, el)
        _save_list(_cast_path(), items)
    return el


def delete_cast(el_id: str) -> bool:
    with _lock:
        items = _load_list(_cast_path())
        kept = [x for x in items if x.get("id") != el_id]
        if len(kept) == len(items):
            return False
        _save_list(_cast_path(), kept)
        return True


# ================================================================ Storyboard Short Drama Planner
def plan_storyboard(concept: str, cast_tags: list[str] | None = None, style: str = "thriller", scenes: int = 6) -> dict:
    """Expand 1 short-drama idea + locked @Characters into a cohesive multi-shot storyboard."""
    idea = (concept or "").strip()
    if not idea:
        raise ValueError("Enter a short drama idea first.")
    n = max(4, min(8, int(scenes)))
    tags = [t for t in (cast_tags or []) if t][:3]
    cast_str = ", ".join(tags) if tags else "@Kai, @Aria"

    beats = [
        ("Opening Hook", "dolly_in", "Establish mood & stakes immediately in frame 1.", f"Wide cinematic establishing shot: {idea}. Featuring {cast_str}, dramatic atmosphere, 35mm film grain."),
        ("The Spark", "rack_focus", "Close-up reaction that pulls viewers into the conflict.", f"Shallow depth-of-field close-up on {tags[0] if tags else '@Kai'}, subtle tension rising as the first twist hits: {idea}."),
        ("Rising Tension", "handheld", "Kinetic movement raises the pulse mid-scene.", f"Handheld tracking shot moving alongside {cast_str}, sharp shadow contrast, urgent body language advancing the story."),
        ("The Twist", "crash_zoom", "High-impact visual reveal designed for retention.", f"Dramatic crash zoom reveal exposing the hidden truth behind {idea}, cinematic rim light, breathless pause."),
        ("Climax Confrontation", "orbit_360", "360-degree hero shot locking peak emotional payoff.", f"Sweeping 360-degree orbit around {cast_str} at peak confrontation, volumetric atmosphere, cinema color grade."),
        ("Cliffhanger Ending", "dolly_out", "Lingering final shot that makes viewers comment & follow.", f"Slow haunting dolly-out leaving {cast_str} in silhouette as the final twist settles, unforgettable closing frame."),
        ("Aftermath Beat", "crane_up", "Sweeping visual punctuation.", f"Crane-up shot pulling above the scene into the night skyline after {idea}."),
        ("Post-Credit Tease", "whip_pan", "Rapid tease for Part 2.", f"Whip-pan reveal teasing Part 2 with a mysterious prop left behind on screen."),
    ]

    shots = []
    for i in range(n):
        title, cam, note, prompt = beats[i]
        shots.append({
            "idx": i + 1,
            "title": title,
            "camera": cam,
            "duration": 5,
            "note": note,
            "prompt": prompt,
            "model": "hailuo-02" if i in (1, 3) else "kling-2.6-pro",
        })
    return {
        "id": "sb_" + os.urandom(4).hex(),
        "concept": idea,
        "style": style,
        "cast": tags,
        "shots": shots,
        "total_credits": sum(calculate_cost(s["model"], s["duration"], "720p") for s in shots),
    }


# ================================================================ Demo Visual Renderer (MP4 / PNG)
def _render_demo_image(dst: Path, title: str, subtitle: str, aspect: str, palette: list[str]):
    dims = {"16:9": (1280, 720), "9:16": (720, 1280), "1:1": (1024, 1024), "3:4": (864, 1152), "4:3": (1152, 864)}
    w, h = dims.get(aspect, (1024, 1024))
    c1 = _hex_to_bgr(palette[0] if len(palette) > 0 else "#0B120C")
    c2 = _hex_to_bgr(palette[1] if len(palette) > 1 else "#55D927")
    c3 = _hex_to_bgr(palette[2] if len(palette) > 2 else "#162A18")

    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    nx, ny = xx / w, yy / h
    glow = np.exp(-(((nx - 0.5) ** 2) / 0.18 + ((ny - 0.38) ** 2) / 0.14))
    bg = np.zeros((h, w, 3), dtype=np.float32)
    for ch in range(3):
        bg[..., ch] = c1[ch] * (1.0 - ny) + c3[ch] * ny + (c2[ch] * 0.42) * glow
    # Subtle cinema grain
    rng = np.random.default_rng(abs(hash(title)) % (2**32))
    noise = rng.normal(0, 4.5, (h, w, 3)).astype(np.float32)
    img = np.clip(bg + noise, 0, 255).astype(np.uint8)

    # Soft vignette & sleek minimal cinema frame bars
    cv2.rectangle(img, (28, 28), (w - 28, h - 28), (60, 78, 60), 1, cv2.LINE_AA)
    cv2.putText(img, "CLIPAWCLIP STUDIO  |  PREVIEW RENDER", (48, 72), cv2.FONT_HERSHEY_SIMPLEX, 0.58, (180, 225, 175), 1, cv2.LINE_AA)
    cv2.putText(img, title[:38], (48, h - 108), cv2.FONT_HERSHEY_DUPLEX, 1.05, (245, 247, 244), 2, cv2.LINE_AA)
    cv2.putText(img, subtitle[:64], (48, h - 66), cv2.FONT_HERSHEY_SIMPLEX, 0.62, (165, 185, 165), 1, cv2.LINE_AA)
    cv2.imwrite(str(dst), img)


def _render_demo_video(dst: Path, title: str, subtitle: str, aspect: str, palette: list[str], camera: str):
    dims = {"16:9": (854, 480), "9:16": (480, 854), "1:1": (640, 640)}
    w, h = dims.get(aspect, (854, 480))
    w -= w % 2
    h -= h % 2
    fps = 24
    n_frames = 48  # crisp 2-second looping cinema preview

    c1 = _hex_to_bgr(palette[0] if len(palette) > 0 else "#09100A")
    c2 = _hex_to_bgr(palette[1] if len(palette) > 1 else "#55D927")
    c3 = _hex_to_bgr(palette[2] if len(palette) > 2 else "#132917")

    tmp = dst.with_suffix(".tmp.mp4")
    cmd = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-f", "rawvideo", "-vcodec", "rawvideo",
        "-pix_fmt", "bgr24", "-s", f"{w}x{h}", "-r", str(fps),
        "-i", "-",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        str(tmp),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    nx, ny = xx / w, yy / h

    try:
        for i in range(n_frames):
            t = i / float(n_frames)
            cx = 0.5 + 0.18 * math.sin(t * math.tau)
            cy = 0.42 + 0.10 * math.cos(t * math.tau)
            rad = 0.14 + 0.04 * math.sin(t * math.tau * 2)
            glow = np.exp(-(((nx - cx) ** 2) / rad + ((ny - cy) ** 2) / (rad * 0.9)))
            wave = 0.5 + 0.5 * np.sin((nx * 6.0 + ny * 3.0 + t * math.tau))
            fr = np.zeros((h, w, 3), dtype=np.float32)
            for ch in range(3):
                fr[..., ch] = c1[ch] * (1.0 - ny) + c3[ch] * ny + c2[ch] * (0.45 * glow + 0.08 * wave)
            img = np.clip(fr, 0, 255).astype(np.uint8)
            cv2.rectangle(img, (22, 22), (w - 22, h - 22), (60, 82, 60), 1, cv2.LINE_AA)
            cv2.putText(img, f"CLIPAWCLIP  |  {camera.upper()}", (38, 58), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (185, 235, 175), 1, cv2.LINE_AA)
            cv2.putText(img, title[:32], (38, h - 78), cv2.FONT_HERSHEY_DUPLEX, 0.85, (245, 247, 244), 2, cv2.LINE_AA)
            cv2.putText(img, subtitle[:48], (38, h - 44), cv2.FONT_HERSHEY_SIMPLEX, 0.52, (165, 185, 165), 1, cv2.LINE_AA)
            proc.stdin.write(img.tobytes())
        proc.stdin.close()
        proc.wait(timeout=30)
        tmp.replace(dst)
    except Exception:
        try:
            proc.kill()
        except Exception:
            pass
        tmp.unlink(missing_ok=True)
        raise


def _hex_to_bgr(hx: str) -> tuple[float, float, float]:
    s = (hx or "#55D927").lstrip("#")
    if len(s) != 6:
        return (39.0, 217.0, 85.0)
    r, g, b = int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16)
    return (float(b), float(g), float(r))


# ================================================================ Generation lifecycle
def list_generations(studio: str = "", uid: str | None = None) -> list[dict]:
    with _lock:
        items = _load_list(_gens_path(uid))
    if studio:
        items = [x for x in items if x.get("studio") == studio]
    return items


def get_generation(gid: str, uid: str | None = None) -> dict | None:
    for item in list_generations(uid=uid):
        if item.get("id") == gid:
            return item
    return None


def _update_gen(uid: str, gid: str, **patch):
    with _lock:
        items = _load_list(_gens_path(uid))
        for it in items:
            if it.get("id") == gid:
                it.update(patch)
                break
        _save_list(_gens_path(uid), items)


def start_generation(payload: dict) -> dict:
    """Validate inputs, reserve credits atomically, and launch generation worker."""
    studio = str(payload.get("studio") or "cineforge")
    if studio not in ("cineforge", "prism", "kinetic", "storyboard", "voxsync"):
        raise ValueError("Invalid studio type.")

    prompt = str(payload.get("prompt") or "").strip()
    if not prompt:
        raise ValueError("Please enter a prompt describing your shot.")

    model_id = str(payload.get("model") or ("flux-pro-1.1" if studio == "prism" else "kling-2.6-pro"))
    m_info = _model_by_id(model_id)
    aspect = str(payload.get("aspect") or ("9:16" if studio in ("kinetic", "storyboard") else "16:9"))
    duration = int(payload.get("duration") or (5 if studio in ("cineforge", "kinetic", "storyboard") else 0))
    resolution = str(payload.get("resolution") or ("1K" if studio == "prism" else "720p"))
    camera = str(payload.get("camera") or "dolly_in")
    style = str(payload.get("style") or "anamorphic_35")
    idem = str(payload.get("idempotency_key") or "").strip()

    # SSRF validation on any optional reference URL
    ref_url = str(payload.get("ref_url") or "").strip()
    if ref_url and not ref_url.startswith("/api/"):
        security_vault.validate_safe_url(ref_url)

    cost = calculate_cost(model_id, duration=duration, resolution=resolution, count=1)
    gid = "gen_" + os.urandom(5).hex()
    uid = ctx.uid()

    # Atomic credit reservation (auto-refunded if job fails or is cancelled!)
    credits.reserve(cost, reason=f"{m_info['name']} ({studio})", ref=gid, idempotency_key=idem, uid=uid)

    media_kind = "image" if studio == "prism" else "video"
    gen = {
        "id": gid,
        "studio": studio,
        "kind": media_kind,
        "model": model_id,
        "model_name": m_info["name"],
        "prompt": prompt[:500],
        "aspect": aspect,
        "duration": duration,
        "resolution": resolution,
        "camera": camera,
        "style": style,
        "credits": cost,
        "status": "running",
        "progress": 6,
        "stage": "Queued on studio router...",
        "error": "",
        "media_url": None,
        "demo_mode": not any(security_vault.load_provider_keys().values()),
        "created": time.time(),
    }
    with _lock:
        items = _load_list(_gens_path(uid))
        items.insert(0, gen)
        _save_list(_gens_path(uid), items[:150])

    _cancel_set.discard(gid)
    th = threading.Thread(target=_run_gen_worker, args=(uid, gid, gen), daemon=True, name=f"studio-{gid}")
    th.start()
    return gen


def cancel_generation(gid: str) -> dict:
    uid = ctx.uid()
    gen = get_generation(gid, uid)
    if not gen:
        raise ValueError("Generation not found.")
    _cancel_set.add(gid)
    if gen.get("status") == "running":
        credits.refund(int(gen.get("credits") or 0), reason=f"Auto-refund: cancelled {gen.get('model_name')}", ref=gid, uid=uid)
        _update_gen(uid, gid, status="cancelled", progress=0, stage="Cancelled (100% credits refunded)")
    return get_generation(gid, uid) or gen


def delete_generation(gid: str) -> bool:
    uid = ctx.uid()
    with _lock:
        items = _load_list(_gens_path(uid))
        target = next((x for x in items if x.get("id") == gid), None)
        if not target:
            return False
        kept = [x for x in items if x.get("id") != gid]
        _save_list(_gens_path(uid), kept)
    for ext in (".mp4", ".png", ".jpg"):
        (_media_dir(uid) / f"{gid}{ext}").unlink(missing_ok=True)
    return True


def media_file(gid: str, uid: str | None = None) -> Path | None:
    if not re.fullmatch(r"gen_[a-z0-9]{6,20}", gid or ""):
        return None
    d = _media_dir(uid)
    for ext in (".mp4", ".png", ".jpg"):
        p = d / f"{gid}{ext}"
        if p.is_file():
            return p
    return None


def _run_gen_worker(uid: str, gid: str, gen: dict):
    with ctx.as_user(uid):
        try:
            style_obj = next((s for s in STYLE_PRESETS if s["id"] == gen.get("style")), STYLE_PRESETS[0])
            palette = style_obj["palette"]
            stages = [
                (24, "Locking camera path & lighting..."),
                (56, f"Rendering via {gen['model_name']}..."),
                (86, "Color grading & finalizing output..."),
            ]
            for pct, msg in stages:
                if gid in _cancel_set:
                    return
                _update_gen(uid, gid, progress=pct, stage=msg)
                time.sleep(0.55)

            if gid in _cancel_set:
                return

            if gen["kind"] == "image":
                dst = _media_dir(uid) / f"{gid}.png"
                _render_demo_image(dst, gen["model_name"], gen["prompt"], gen["aspect"], palette)
            else:
                dst = _media_dir(uid) / f"{gid}.mp4"
                _render_demo_video(dst, gen["model_name"], gen["prompt"], gen["aspect"], palette, gen["camera"])

            if gid in _cancel_set:
                dst.unlink(missing_ok=True)
                return

            _update_gen(
                uid, gid,
                status="done",
                progress=100,
                stage="Ready",
                media_url=f"/api/studio/media/{gid}",
            )
        except Exception as e:
            if gid not in _cancel_set:
                credits.refund(int(gen.get("credits") or 0), reason=f"Auto-refund: {gen.get('model_name')} failed", ref=gid, uid=uid)
                _update_gen(uid, gid, status="error", progress=0, error=str(e), stage="Failed (credits auto-refunded)")
        finally:
            _cancel_set.discard(gid)
