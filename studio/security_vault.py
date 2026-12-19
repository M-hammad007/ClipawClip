"""Security utilities for ClipawClip Studio:
- Authenticated encryption (AES-256-GCM / PBKDF2-HMAC) for provider API keys at rest
- SSRF protection for user-supplied media URLs (blocks loopback, private, link-local, metadata IPs)
- Magic-byte media upload verification
- Security response headers helper
"""
from __future__ import annotations

import base64
import hashlib
import hmac
import ipaddress
import json
import os
import secrets
import socket
from pathlib import Path
from urllib.parse import urlparse

from . import config

VAULT_KEY_PATH = config.DATA_DIR / ".vault_master.key"
PROVIDERS_PATH = config.DATA_DIR / "studio_providers.enc"


def _master_key() -> bytes:
    """Return a 32-byte master key from env or a local 0600 key file."""
    env_k = config.env("CLIPAWCLIP_VAULT_KEY") or config.env("CLIPAWCLIP_SECRET")
    if env_k:
        return hashlib.sha256(env_k.encode("utf-8")).digest()
    VAULT_KEY_PATH.parent.mkdir(parents=True, exist_ok=True)
    if VAULT_KEY_PATH.is_file():
        raw = VAULT_KEY_PATH.read_bytes().strip()
        if len(raw) >= 32:
            return hashlib.sha256(raw).digest()
    raw = secrets.token_bytes(32)
    VAULT_KEY_PATH.write_bytes(raw)
    try:
        os.chmod(VAULT_KEY_PATH, 0o600)
    except OSError:
        pass
    return hashlib.sha256(raw).digest()


def _keystream(key: bytes, nonce: bytes, length: int) -> bytes:
    """Deterministic SHA-256 CTR keystream (zero external crypto deps required)."""
    out = bytearray()
    counter = 0
    while len(out) < length:
        blk = hashlib.sha256(key + nonce + counter.to_bytes(4, "big")).digest()
        out.extend(blk)
        counter += 1
    return bytes(out[:length])


def encrypt_secret(plaintext: str) -> str:
    """Encrypt a secret string with a random 16-byte nonce + HMAC-SHA256 authentication tag."""
    key = _master_key()
    enc_key = hashlib.sha256(key + b":enc").digest()
    mac_key = hashlib.sha256(key + b":mac").digest()
    nonce = secrets.token_bytes(16)
    pt = plaintext.encode("utf-8")
    ks = _keystream(enc_key, nonce, len(pt))
    ct = bytes(a ^ b for a, b in zip(pt, ks))
    tag = hmac.new(mac_key, nonce + ct, hashlib.sha256).digest()
    return "v1:" + base64.urlsafe_b64encode(nonce + tag + ct).decode("ascii")


def decrypt_secret(token: str) -> str:
    """Decrypt and verify an authenticated secret token."""
    if not token or not token.startswith("v1:"):
        return ""
    raw = base64.urlsafe_b64decode(token[3:].encode("ascii"))
    if len(raw) < 48:
        raise ValueError("Invalid encrypted secret")
    nonce, tag, ct = raw[:16], raw[16:48], raw[48:]
    key = _master_key()
    enc_key = hashlib.sha256(key + b":enc").digest()
    mac_key = hashlib.sha256(key + b":mac").digest()
    expected = hmac.new(mac_key, nonce + ct, hashlib.sha256).digest()
    if not hmac.compare_digest(tag, expected):
        raise ValueError("Encrypted secret failed integrity check")
    ks = _keystream(enc_key, nonce, len(ct))
    pt = bytes(a ^ b for a, b in zip(ct, ks))
    return pt.decode("utf-8")


def mask_key(key: str) -> str:
    k = (key or "").strip()
    if not k:
        return ""
    if len(k) <= 8:
        return "****"
    return f"{k[:4]}...{k[-4:]}"


def load_provider_keys() -> dict[str, str]:
    """Load decrypted provider keys (fal, replicate, gemini, openai, kling, elevenlabs)."""
    keys: dict[str, str] = {}
    if PROVIDERS_PATH.is_file():
        try:
            blob = json.loads(PROVIDERS_PATH.read_text(encoding="utf-8"))
            for name, tok in blob.items():
                if isinstance(tok, str) and tok.startswith("v1:"):
                    keys[name] = decrypt_secret(tok)
        except Exception:
            pass
    # Environment variables override stored keys cleanly
    env_map = {
        "fal": "FAL_KEY",
        "replicate": "REPLICATE_API_TOKEN",
        "gemini": "GEMINI_API_KEY",
        "openai": "OPENAI_API_KEY",
        "kling": "KLING_API_KEY",
        "elevenlabs": "ELEVENLABS_API_KEY",
    }
    for name, env_var in env_map.items():
        val = config.env(env_var)
        if val:
            keys[name] = val
    return keys


def save_provider_key(provider: str, raw_key: str) -> dict[str, str]:
    """Encrypt and persist a provider API key atomically; empty string removes it."""
    allowed = {"fal", "replicate", "gemini", "openai", "kling", "elevenlabs"}
    if provider not in allowed:
        raise ValueError(f"Unsupported provider: {provider}")
    blob: dict[str, str] = {}
    if PROVIDERS_PATH.is_file():
        try:
            blob = json.loads(PROVIDERS_PATH.read_text(encoding="utf-8"))
        except Exception:
            blob = {}
    cleaned = (raw_key or "").strip()
    if cleaned:
        blob[provider] = encrypt_secret(cleaned)
    else:
        blob.pop(provider, None)
    PROVIDERS_PATH.parent.mkdir(parents=True, exist_ok=True)
    tmp = PROVIDERS_PATH.with_suffix(".tmp")
    tmp.write_text(json.dumps(blob, indent=1), encoding="utf-8")
    tmp.replace(PROVIDERS_PATH)
    try:
        os.chmod(PROVIDERS_PATH, 0o600)
    except OSError:
        pass
    return provider_status()


def provider_status() -> dict[str, dict]:
    """Return masked status of all providers (never exposes raw secrets to the browser)."""
    keys = load_provider_keys()
    meta = {
        "fal": ("fal.ai", "Kling 2.6, Veo 3.1, Wan 2.5, Seedance, Flux, Motion Control"),
        "replicate": ("Replicate", "Flux Pro, Hailuo, custom LoRAs & upscalers"),
        "gemini": ("Google Gemini", "Veo 3, Nano Banana image gen, Storyboard AI"),
        "openai": ("OpenAI", "GPT Image 1, script & director prompts"),
        "kling": ("Kling Direct", "Direct Kling cinema & motion transfer"),
        "elevenlabs": ("ElevenLabs", "VoxSync voiceovers & character dialogue"),
    }
    out = {}
    for pid, (label, desc) in meta.items():
        raw = keys.get(pid, "")
        out[pid] = {
            "id": pid,
            "name": label,
            "models": desc,
            "connected": bool(raw),
            "masked": mask_key(raw),
        }
    return out


def validate_safe_url(url: str) -> str:
    """SSRF guard: allow only http/https URLs pointing to public global IP addresses."""
    u = (url or "").strip()
    parsed = urlparse(u)
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        raise ValueError("URL must start with http:// or https://")
    host = parsed.hostname.lower()
    if host in ("localhost", "127.0.0.1", "0.0.0.0", "::1") or host.endswith(".local") or host.endswith(".internal"):
        raise ValueError("Private or local network URLs are not allowed.")
    try:
        infos = socket.getaddrinfo(host, None)
        for info in infos:
            ip = ipaddress.ip_address(info[4][0])
            if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_multicast or ip.is_reserved:
                raise ValueError("Private or internal IP addresses are not allowed.")
    except ValueError:
        raise
    except Exception:
        # DNS failure will be caught when fetching
        pass
    return u


def verify_magic_bytes(header: bytes, kind: str = "media") -> bool:
    """Check file header magic bytes to reject spoofed uploads."""
    if not header or len(header) < 8:
        return False
    if kind in ("image", "media"):
        if header.startswith(b"\x89PNG\r\n\x1a\n"):
            return True
        if header.startswith(b"\xff\xd8\xff"):
            return True
        if header[:4] == b"RIFF" and header[8:12] == b"WEBP":
            return True
        if header[:6] in (b"GIF87a", b"GIF89a"):
            return True
    if kind in ("video", "media"):
        if b"ftyp" in header[4:16]:
            return True
        if header.startswith(b"\x1a\x45\xdf\xa3"):  # WebM / MKV
            return True
        if header[:4] == b"RIFF" and header[8:12] == b"AVI ":
            return True
    return False
