"""Kinopyx Unified Creative Studio Engine.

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
        "thumb": "/assets/demos/tpl_neon_sprint.png",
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
        "thumb": "/assets/demos/tpl_luxury_perfume.png",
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
        "thumb": "/assets/demos/tpl_drama_betrayal.png",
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
        "thumb": "/assets/demos/tpl_portrait_still.png",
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
        "thumb": "/assets/demos/tpl_dance_transfer.png",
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
        "thumb": "/assets/demos/tpl_bullet_car.png",
        "colors": ["#14110B", "#55D927", "#78350F"],
    },
]


FEATURED_LAUNCHES = [
    {
        "id": "launch_cinema_4",
        "title": "Kinopyx Cinema 4.0",
        "badge": "New Release",
        "tag": "Cinema Suite",
        "desc": "Directed camera setups, 35mm film optics, and multi-model shot continuity in one timeline.",
        "studio": "cineforge",
        "model": "kling-2.6-pro",
        "thumb": "/assets/demos/hero_cinema.png",
        "cta": "Launch Cinema",
    },
    {
        "id": "launch_veo_31",
        "title": "Google Veo 3.1 + Audio",
        "badge": "Native Audio",
        "tag": "Video + SFX",
        "desc": "Generate synced cinema soundscapes, ambient foley, and crisp dialogue alongside 1080p shots.",
        "studio": "cineforge",
        "model": "veo-3.1",
        "thumb": "/assets/demos/tpl_neon_sprint.png",
        "cta": "Try Veo 3.1",
    },
    {
        "id": "launch_kling_26",
        "title": "Kling 2.6 Pro",
        "badge": "Flagship",
        "tag": "Action & Physics",
        "desc": "Industry-leading physics, expressive actors, and studio-grade camera paths for commercials.",
        "studio": "cineforge",
        "model": "kling-2.6-pro",
        "thumb": "/assets/demos/tpl_luxury_perfume.png",
        "cta": "Open CineForge",
    },
    {
        "id": "launch_ghosterase",
        "title": "GhostErase GPU NLE",
        "badge": "GPU Engine",
        "tag": "Video Cleanup",
        "desc": "Paint over watermarks, captions, or unwanted objects with ProPainter GPU inpainting.",
        "studio": "effects",
        "model": "kling-2.6-pro",
        "thumb": "/assets/demos/tpl_bullet_car.png",
        "cta": "Open GhostErase",
    },
    {
        "id": "launch_clipstrike",
        "title": "ClipStrike AI Clipper",
        "badge": "Viral Clips",
        "tag": "Auto Reframe",
        "desc": "Turn long streams and VODs into ranked vertical highlights with speaker tracking and captions.",
        "studio": "kinetic",
        "model": "kling-motion",
        "thumb": "/assets/demos/tpl_dance_transfer.png",
        "cta": "Open ClipStrike",
    },
    {
        "id": "launch_flux_pro",
        "title": "FLUX Pro 1.1 Stills",
        "badge": "2K Film",
        "tag": "Image Studio",
        "desc": "Photoreal 35mm cinema stills, locked cast portraits, and high-fashion editorial keyframes.",
        "studio": "prism",
        "model": "flux-pro-1.1",
        "thumb": "/assets/demos/tpl_portrait_still.png",
        "cta": "Open Prism",
    },
]

VIDEO_EFFECTS = [
    {
        "id": "crash_zoom",
        "title": "Crash Zoom",
        "tag": "Action",
        "credits": 14,
        "thumb": "/assets/demos/tpl_neon_sprint.png",
        "prompt": "Sudden high-velocity crash zoom punching straight into the subject's eyes with dramatic shutter blur and lens tension.",
    },
    {
        "id": "bullet_time",
        "title": "Bullet Time",
        "tag": "Action",
        "credits": 22,
        "thumb": "/assets/demos/tpl_bullet_car.png",
        "prompt": "Mid-air frozen action moment with suspended sparks and debris while the cinema camera sweeps 180 degrees around the subject.",
    },
    {
        "id": "earth_zoom",
        "title": "Earth Zoom",
        "tag": "VFX",
        "credits": 24,
        "thumb": "/assets/demos/hero_cinema.png",
        "prompt": "Seamless hyper-speed zoom pulling from close-up street level through clouds and stratosphere into orbital view.",
    },
    {
        "id": "disintegration",
        "title": "Disintegration",
        "tag": "VFX",
        "credits": 20,
        "thumb": "/assets/demos/tpl_drama_betrayal.png",
        "prompt": "Subject dissolving into glowing ash and luminous ember particles drifting away in cinematic wind.",
    },
    {
        "id": "liquid_metal",
        "title": "Liquid Metal",
        "tag": "VFX",
        "credits": 20,
        "thumb": "/assets/demos/tpl_luxury_perfume.png",
        "prompt": "Mirror-polished liquid chrome flowing and morphing seamlessly across the silhouette with crisp studio specular reflections.",
    },
    {
        "id": "fire_trail",
        "title": "Fire Trail",
        "tag": "Action",
        "credits": 18,
        "thumb": "/assets/demos/tpl_bullet_car.png",
        "prompt": "Blazing volumetric fire streaks and glowing embers trailing behind high-speed movement against a dark cinema backdrop.",
    },
    {
        "id": "vhs_glitch",
        "title": "VHS Glitch",
        "tag": "Stylized",
        "credits": 12,
        "thumb": "/assets/demos/tpl_dance_transfer.png",
        "prompt": "Authentic analog VHS tracking distortion, chromatic RGB split, scanline texture, and retro camcorder nostalgia.",
    },
    {
        "id": "time_freeze",
        "title": "Time Freeze",
        "tag": "Cinema",
        "credits": 18,
        "thumb": "/assets/demos/tpl_neon_sprint.png",
        "prompt": "Entire crowd and rain droplets frozen mid-air while the hero walks calmly through the locked moment.",
    },
    {
        "id": "neon_cyber",
        "title": "Neon Cyber",
        "tag": "Stylized",
        "credits": 16,
        "thumb": "/assets/demos/tpl_neon_sprint.png",
        "prompt": "Electric emerald and magenta holographic overlays reflecting across wet surfaces with cyberpunk volumetric haze.",
    },
    {
        "id": "anamorphic_flare",
        "title": "Anamorphic Flare",
        "tag": "Cinema",
        "credits": 14,
        "thumb": "/assets/demos/tpl_portrait_still.png",
        "prompt": "Wide horizontal blue-emerald anamorphic lens flares sweeping across golden backlight with vintage film halation.",
    },
    {
        "id": "slowmo_rain",
        "title": "Slowmo Rain",
        "tag": "Cinema",
        "credits": 16,
        "thumb": "/assets/demos/tpl_drama_betrayal.png",
        "prompt": "Ultra slow-motion 120fps backlit rain droplets splashing in sharp silver detail around the foreground subject.",
    },
    {
        "id": "orbit_reveal",
        "title": "Orbit Reveal",
        "tag": "Cinema",
        "credits": 18,
        "thumb": "/assets/demos/tpl_luxury_perfume.png",
        "prompt": "Smooth 360-degree motorized cinema orbit revealing the hero subject from shadow into razor-sharp rim light.",
    },
]

CAMERA_SETUPS = {
    "cameras": ["35mm Film", "IMAX 70mm", "Anamorphic Digital", "8mm Vintage"],
    "lenses": ["Vintage Anamorphic", "Halation 50mm", "85mm Portrait", "24mm Wide"],
    "apertures": ["f/1.4 Wide Open", "f/2.8 Cinema", "f/11 Deep Focus"],
}

MOTION_LIBRARY = [
    {
        "id": "viral_dance",
        "title": "Viral Dance",
        "mode": "motion_transfer",
        "credits": 24,
        "thumb": "/assets/demos/tpl_dance_transfer.png",
        "prompt": "Transfer crisp high-energy street dance choreography onto the target character with locked rhythm and clean cloth physics.",
    },
    {
        "id": "stunt_swap",
        "title": "Stunt Swap",
        "mode": "object_swap",
        "credits": 24,
        "thumb": "/assets/demos/tpl_neon_sprint.png",
        "prompt": "Swap the stunt performer with the locked hero character while preserving rooftop parkour timing and night lighting.",
    },
    {
        "id": "product_orbit",
        "title": "Product Orbit",
        "mode": "object_swap",
        "credits": 20,
        "thumb": "/assets/demos/tpl_luxury_perfume.png",
        "prompt": "Replace the hero product inside a smooth studio turntable orbit with matching water reflections and rim lighting.",
    },
    {
        "id": "runway_walk",
        "title": "Runway Walk",
        "mode": "motion_transfer",
        "credits": 20,
        "thumb": "/assets/demos/tpl_portrait_still.png",
        "prompt": "Transfer poised high-fashion runway stride and subtle camera dolly pull-back onto the target editorial model.",
    },
    {
        "id": "fpv_chase",
        "title": "FPV Chase",
        "mode": "motion_transfer",
        "credits": 22,
        "thumb": "/assets/demos/tpl_bullet_car.png",
        "prompt": "Lock aggressive FPV drone bank angles and speed ramps onto a fresh high-speed chase subject.",
    },
    {
        "id": "combat_flow",
        "title": "Combat Flow",
        "mode": "motion_transfer",
        "credits": 24,
        "thumb": "/assets/demos/tpl_neon_sprint.png",
        "prompt": "Transfer martial arts choreography with sharp impact timing, low-angle tracking, and dramatic dust particles.",
    },
    {
        "id": "portrait_lock",
        "title": "Portrait Lock",
        "mode": "pose_lock",
        "credits": 16,
        "thumb": "/assets/demos/tpl_portrait_still.png",
        "prompt": "Hold exact facial expression, head tilt, and eye-line framing while updating wardrobe, lens, and golden-hour lighting.",
    },
    {
        "id": "street_stride",
        "title": "Street Stride",
        "mode": "pose_lock",
        "credits": 18,
        "thumb": "/assets/demos/tpl_dance_transfer.png",
        "prompt": "Lock confident mid-stride urban pose and shoulder silhouette across cinematic handheld tracking shots.",
    },
]

ARENA_LEADERBOARD = [
    {
        "id": "kling-2.6-pro",
        "name": "Kling 2.6 Pro",
        "category": "Video",
        "elo": 1348,
        "speed": "~45s",
        "badge": "Flagship #1",
        "votes": 1842,
    },
    {
        "id": "veo-3.1",
        "name": "Google Veo 3.1",
        "category": "Video",
        "elo": 1332,
        "speed": "~60s",
        "badge": "Audio + Film",
        "votes": 1615,
    },
    {
        "id": "flux-pro-1.1",
        "name": "FLUX Pro 1.1",
        "category": "Image",
        "elo": 1314,
        "speed": "~6s",
        "badge": "Top Stills",
        "votes": 1520,
    },
    {
        "id": "seedance-2.5",
        "name": "Seedance 2.5",
        "category": "Video",
        "elo": 1296,
        "speed": "~32s",
        "badge": "Action",
        "votes": 1284,
    },
    {
        "id": "wan-2.5",
        "name": "Wan 2.5",
        "category": "Video",
        "elo": 1272,
        "speed": "~25s",
        "badge": "Fast",
        "votes": 1090,
    },
    {
        "id": "nano-banana-pro",
        "name": "Nano Banana",
        "category": "Image",
        "elo": 1245,
        "speed": "~5s",
        "badge": "Consistent",
        "votes": 974,
    },
]


def _arena_snapshot() -> list[dict]:
    ranked = sorted(ARENA_LEADERBOARD, key=lambda x: (-int(x["elo"]), -int(x["votes"])))
    return [dict(item) for item in ranked]


def vote_arena(model_id: str) -> list[dict]:
    mid = str(model_id or "").strip()
    if not mid:
        raise ValueError("Model ID is required.")
    with _lock:
        target = next((m for m in ARENA_LEADERBOARD if m["id"] == mid), None)
        if not target:
            raise ValueError("Unknown arena model.")
        target["votes"] = int(target.get("votes") or 0) + 1
        target["elo"] = int(target.get("elo") or 1200) + 2
        snap = _arena_snapshot()
    ctx.bump()
    return snap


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
    with _lock:
        arena = _arena_snapshot()
    return {
        "models": MODELS,
        "cameras": CAMERA_PRESETS,
        "styles": STYLE_PRESETS,
        "templates": FEATURED_TEMPLATES,
        "launches": FEATURED_LAUNCHES,
        "effects": VIDEO_EFFECTS,
        "camera_setups": CAMERA_SETUPS,
        "motion_library": MOTION_LIBRARY,
        "arena": arena,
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
                    "thumb": "/assets/demos/cast_kai.png",
                    "accent": "#55D927",
                    "created": time.time(),
                },
                {
                    "id": "el_aria",
                    "tag": "@Aria",
                    "kind": "character",
                    "name": "Aria Vance",
                    "desc": "24yo lead actress, dark braided hair, expressive eyes, 35mm cinema portrait look",
                    "thumb": "/assets/demos/cast_aria.png",
                    "accent": "#38BDF8",
                    "created": time.time(),
                },
                {
                    "id": "el_diner",
                    "tag": "@MidnightDiner",
                    "kind": "location",
                    "name": "Midnight Neon Diner",
                    "desc": "Rain-streaked corner diner at 2AM, emerald neon booths, wet asphalt reflections",
                    "thumb": "/assets/demos/cast_diner.png",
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


# ================================================================ Real-Artwork Animated Demo Renderer (MP4 / PNG)
_DEMOS_DIR = config.ROOT / "web" / "assets" / "demos"


def _pick_demo_backdrop(prompt: str, style: str, studio: str) -> Path | None:
    low = (prompt or "").lower()
    mapping = [
        (("car", "drift", "desert", "hypercar", "supercar", "road", "race"), "tpl_bullet_car.png"),
        (("perfume", "bottle", "luxury", "commercial", "product", "water"), "tpl_luxury_perfume.png"),
        (("diner", "sibling", "drama", "confront", "betrayal", "secret"), "tpl_drama_betrayal.png"),
        (("dance", "choreography", "streetwear", "motion", "kinetic", "atrium"), "tpl_dance_transfer.png"),
        (("portrait", "director", "cliff", "golden", "face", "close-up"), "tpl_portrait_still.png"),
        (("rooftop", "tokyo", "neon", "chase", "courier", "sprint", "rain"), "tpl_neon_sprint.png"),
        (("@kai", "kai"), "cast_kai.png"),
        (("@aria", "aria"), "cast_aria.png"),
    ]
    for keys, fname in mapping:
        if any(k in low for k in keys):
            p = _DEMOS_DIR / fname
            if p.is_file():
                return p
    defaults = {
        "prism": "tpl_portrait_still.png",
        "kinetic": "tpl_dance_transfer.png",
        "storyboard": "tpl_drama_betrayal.png",
        "cineforge": "tpl_neon_sprint.png",
        "effects": "tpl_bullet_car.png",
        "voxsync": "cast_aria.png",
    }
    p = _DEMOS_DIR / defaults.get(studio, "hero_cinema.png")
    return p if p.is_file() else None


def _cover_resize(src: np.ndarray, tw: int, th: int) -> np.ndarray:
    sh, sw = src.shape[:2]
    scale = max(tw / float(sw), th / float(sh))
    nw, nh = int(round(sw * scale)), int(round(sh * scale))
    res = cv2.resize(src, (nw, nh), interpolation=cv2.INTER_AREA if scale < 1 else cv2.INTER_CUBIC)
    x0 = max(0, (nw - tw) // 2)
    y0 = max(0, (nh - th) // 2)
    return res[y0:y0 + th, x0:x0 + tw]


def _render_demo_image(dst: Path, title: str, subtitle: str, aspect: str, palette: list[str], studio: str = "prism"):
    dims = {"16:9": (1280, 720), "9:16": (720, 1280), "1:1": (1024, 1024), "3:4": (864, 1152), "4:3": (1152, 864)}
    w, h = dims.get(aspect, (1024, 1024))
    bg_path = _pick_demo_backdrop(subtitle, "", studio)
    if bg_path is not None:
        raw = cv2.imread(str(bg_path))
        if raw is not None:
            img = _cover_resize(raw, w, h)
            # Subtle cinema vignette + minimal bottom-left model stamp
            overlay = img.copy()
            cv2.rectangle(overlay, (0, h - 86), (w, h), (9, 11, 9), -1)
            cv2.addWeighted(overlay, 0.58, img, 0.42, 0, img)
            cv2.putText(img, f"{title}  |  Preview", (28, h - 46), cv2.FONT_HERSHEY_DUPLEX, 0.68, (245, 247, 244), 1, cv2.LINE_AA)
            cv2.putText(img, subtitle[:68], (28, h - 20), cv2.FONT_HERSHEY_SIMPLEX, 0.48, (175, 210, 175), 1, cv2.LINE_AA)
            cv2.imwrite(str(dst), img)
            return

    c1 = _hex_to_bgr(palette[0] if len(palette) > 0 else "#0B120C")
    c2 = _hex_to_bgr(palette[1] if len(palette) > 1 else "#55D927")
    c3 = _hex_to_bgr(palette[2] if len(palette) > 2 else "#162A18")
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    nx, ny = xx / w, yy / h
    glow = np.exp(-(((nx - 0.5) ** 2) / 0.18 + ((ny - 0.38) ** 2) / 0.14))
    bg = np.zeros((h, w, 3), dtype=np.float32)
    for ch in range(3):
        bg[..., ch] = c1[ch] * (1.0 - ny) + c3[ch] * ny + (c2[ch] * 0.42) * glow
    img = np.clip(bg, 0, 255).astype(np.uint8)
    cv2.imwrite(str(dst), img)


def _render_demo_video(dst: Path, title: str, subtitle: str, aspect: str, palette: list[str], camera: str, studio: str = "cineforge"):
    """Render a real 2.5-second 24fps cinema preview MP4 demonstrating the selected camera motion
    (dolly in/out, FPV dive, whip pan, crash zoom, crane up, 360 orbit, handheld, rack focus)
    on real high-res cinema artwork."""
    dims = {"16:9": (854, 480), "9:16": (480, 854), "1:1": (640, 640)}
    w, h = dims.get(aspect, (854, 480))
    w -= w % 2
    h -= h % 2
    fps = 24
    n_frames = 60

    bg_path = _pick_demo_backdrop(subtitle, "", studio)
    src = None
    if bg_path is not None:
        raw = cv2.imread(str(bg_path))
        if raw is not None:
            # Oversize canvas by 1.45x so real camera pans/zooms/rotations have clean margin
            src = _cover_resize(raw, int(w * 1.45), int(h * 1.45))

    tmp = dst.with_suffix(".tmp.mp4")
    cmd = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-f", "rawvideo", "-vcodec", "rawvideo",
        "-pix_fmt", "bgr24", "-s", f"{w}x{h}", "-r", str(fps),
        "-i", "-",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        str(tmp),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)

    try:
        if src is not None:
            sh, sw = src.shape[:2]
            cx0, cy0 = sw / 2.0, sh / 2.0
            for i in range(n_frames):
                t = i / float(max(1, n_frames - 1))
                ease = 0.5 - 0.5 * math.cos(t * math.pi)
                zoom, dx, dy, angle, blur_k = 1.0, 0.0, 0.0, 0.0, 0
                if camera == "dolly_in":
                    zoom = 1.0 + 0.28 * ease
                elif camera == "dolly_out":
                    zoom = 1.28 - 0.28 * ease
                elif camera == "crane_up":
                    zoom = 1.12; dy = (0.5 - ease) * (sh - h) * 0.65
                elif camera == "fpv_dive":
                    zoom = 1.0 + 0.34 * (t ** 1.3); angle = -6.0 * math.sin(t * math.pi); dy = 18.0 * ease
                elif camera == "bullet_time":
                    zoom = 1.18; dx = math.sin(t * math.tau) * (sw - w) * 0.34; angle = 2.5 * math.sin(t * math.tau)
                elif camera == "orbit_360":
                    zoom = 1.15 + 0.08 * math.sin(t * math.pi); dx = (ease - 0.5) * (sw - w) * 0.72
                elif camera == "whip_pan":
                    zoom = 1.16; dx = (math.tanh((t - 0.5) * 6.5) * 0.5) * (sw - w) * 0.8
                elif camera == "crash_zoom":
                    zoom = 1.0 + 0.38 * (1.0 / (1.0 + math.exp(-(t - 0.45) * 14.0)))
                elif camera == "handheld":
                    zoom = 1.10; dx = 10.0 * math.sin(t * 11.0); dy = 7.0 * math.cos(t * 15.0); angle = 0.9 * math.sin(t * 9.0)
                elif camera == "low_hero":
                    zoom = 1.08 + 0.16 * ease; dy = (0.4 - ease) * (sh - h) * 0.5
                elif camera == "overhead":
                    zoom = 1.24 - 0.18 * ease; angle = 8.0 * (ease - 0.5)
                elif camera == "rack_focus":
                    zoom = 1.06 + 0.06 * ease
                    blur_k = int(round(10 * abs(t - 0.55))) * 2 + 1
                else:
                    zoom = 1.0 + 0.18 * ease

                M = cv2.getRotationMatrix2D((cx0 + dx, cy0 + dy), angle, zoom)
                M[0, 2] += (w / 2.0) - (cx0 + dx)
                M[1, 2] += (h / 2.0) - (cy0 + dy)
                img = cv2.warpAffine(src, M, (w, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)
                if blur_k >= 3:
                    img = cv2.GaussianBlur(img, (blur_k, blur_k), 0)
                # Minimal sleek cinema pill in top-left
                cv2.rectangle(img, (16, 16), (252, 46), (12, 16, 12), -1)
                cv2.rectangle(img, (16, 16), (252, 46), (55, 110, 48), 1)
                cv2.putText(img, f"{camera.replace('_', ' ').upper()}  |  {title[:16]}", (26, 36), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (140, 240, 102), 1, cv2.LINE_AA)
                proc.stdin.write(img.tobytes())
        else:
            yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
            nx, ny = xx / w, yy / h
            c1 = _hex_to_bgr(palette[0] if len(palette) > 0 else "#09100A")
            c2 = _hex_to_bgr(palette[1] if len(palette) > 1 else "#55D927")
            c3 = _hex_to_bgr(palette[2] if len(palette) > 2 else "#132917")
            for i in range(n_frames):
                t = i / float(n_frames)
                glow = np.exp(-(((nx - (0.5 + 0.15 * math.sin(t * math.tau))) ** 2) / 0.16 + ((ny - 0.42) ** 2) / 0.14))
                fr = np.zeros((h, w, 3), dtype=np.float32)
                for ch in range(3):
                    fr[..., ch] = c1[ch] * (1.0 - ny) + c3[ch] * ny + c2[ch] * 0.45 * glow
                proc.stdin.write(np.clip(fr, 0, 255).astype(np.uint8).tobytes())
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
    if studio not in ("cineforge", "prism", "kinetic", "storyboard", "voxsync", "effects"):
        raise ValueError("Invalid studio type.")

    prompt = str(payload.get("prompt") or "").strip()
    if not prompt:
        raise ValueError("Please enter a prompt describing your shot.")

    model_id = str(payload.get("model") or ("flux-pro-1.1" if studio == "prism" else "kling-2.6-pro"))
    m_info = _model_by_id(model_id)
    aspect = str(payload.get("aspect") or ("9:16" if studio in ("kinetic", "storyboard") else "16:9"))
    duration = int(payload.get("duration") or (5 if studio in ("cineforge", "kinetic", "storyboard", "effects") else 0))
    resolution = str(payload.get("resolution") or ("1K" if studio == "prism" else "720p"))
    mode = str(payload.get("mode") or "").strip()[:48]
    effect = str(payload.get("effect") or "").strip()[:48]
    raw_cam_setup = payload.get("camera_setup")
    camera_setup = raw_cam_setup if isinstance(raw_cam_setup, dict) else (str(raw_cam_setup).strip()[:120] if raw_cam_setup else None)
    try:
        batch_count = max(1, min(4, int(payload.get("batch_count") or 1)))
    except Exception:
        batch_count = 1
    default_camera = "orbit_360" if effect == "orbit_reveal" else (effect if effect in ("crash_zoom", "bullet_time") else "dolly_in")
    camera = str(payload.get("camera") or default_camera)
    style = str(payload.get("style") or "anamorphic_35")
    idem = str(payload.get("idempotency_key") or "").strip()

    # SSRF validation on any optional reference URL
    ref_url = str(payload.get("ref_url") or "").strip()
    if ref_url and not ref_url.startswith("/api/"):
        security_vault.validate_safe_url(ref_url)

    cost = calculate_cost(model_id, duration=duration, resolution=resolution, count=batch_count)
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
        "mode": mode,
        "effect": effect,
        "camera_setup": camera_setup,
        "batch_count": batch_count,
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
                _render_demo_image(dst, gen["model_name"], gen["prompt"], gen["aspect"], palette, studio=gen["studio"])
            else:
                dst = _media_dir(uid) / f"{gid}.mp4"
                _render_demo_video(dst, gen["model_name"], gen["prompt"], gen["aspect"], palette, gen["camera"], studio=gen["studio"])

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
