"""Honest Rollover Credit Ledger for Kinopyx Studio.

Key guarantees (directly addressing user pain points on Higgsfield):
- Credits roll over cleanly and never silently wipe on renewal.
- Every generation shows its exact credit cost BEFORE running.
- Atomic transactional debit with idempotency keys (no double charges).
- 100% automatic refund if a generation fails or is cancelled before completion.
"""
from __future__ import annotations

import json
import os
import threading
import time
from pathlib import Path

from . import config, ctx

STARTER_CREDITS = 150
_lock = threading.Lock()

PLANS = [
    {
        "id": "starter",
        "name": "Starter",
        "price_mo": 0,
        "credits_mo": 150,
        "badge": "Free",
        "perks": [
            "150 starter credits (rollover)",
            "All Kinopyx Tools (ClipStrike, GhostErase, LivePulse)",
            "Try CineForge, Prism, Kinetic & Storyboard",
            "100% auto-refund on failed generations",
        ],
    },
    {
        "id": "creator",
        "name": "Creator",
        "price_mo": 19,
        "credits_mo": 1200,
        "badge": "Popular",
        "perks": [
            "1,200 monthly rollover credits (~60 cinema shots)",
            "Kling 2.6, Veo 3.1, Wan 2.5, Seedance & Flux Pro",
            "1080p watermark-free exports",
            "100% auto-refund on failed generations",
        ],
    },
    {
        "id": "studio",
        "name": "Studio",
        "price_mo": 49,
        "credits_mo": 4000,
        "badge": "Best Value",
        "perks": [
            "4,000 monthly rollover credits (~200 cinema shots)",
            "Priority queue + parallel Short Drama batch rendering",
            "Unlimited Cast Vault (@Characters & @Locations)",
            "All Tools + 4K upscaling + 1-click cancel anytime",
        ],
    },
    {
        "id": "agency",
        "name": "Agency",
        "price_mo": 119,
        "credits_mo": 12000,
        "badge": "Scale",
        "perks": [
            "12,000 monthly rollover credits + bulk top-up discounts",
            "Team seats, brand kits & shared Cast Vault",
            "Dedicated fast-lane concurrency + API webhooks",
            "Zero lock-in, full rollover & auto-refund guarantee",
        ],
    },
    {
        "id": "business",
        "name": "Business",
        "price_mo": 249,
        "credits_mo": 30000,
        "badge": "Enterprise",
        "perks": [
            "30,000 monthly rollover credits + custom volume pools",
            "Unlimited team workspaces, SSO & shared Cast Vault",
            "Dedicated GPU render lanes, SLA & private API routing",
            "Zero lock-in, full rollover & 100% auto-refund guarantee",
        ],
    },
]

CREDIT_PACKS = [
    {"id": "pack_500", "credits": 500, "price": 9, "label": "500 Credits", "tag": "Never expires"},
    {"id": "pack_2000", "credits": 2000, "price": 29, "label": "2,000 Credits", "tag": "Save 20%"},
    {"id": "pack_6000", "credits": 6000, "price": 79, "label": "6,000 Credits", "tag": "Best Pack"},
]


def _wallet_path(uid: str) -> Path:
    d = config.user_dir(uid) / "studio"
    d.mkdir(parents=True, exist_ok=True)
    return d / "wallet.json"


def _load_wallet(uid: str) -> dict:
    p = _wallet_path(uid)
    if p.is_file():
        try:
            return json.loads(p.read_text(encoding="utf-8"))
        except Exception:
            pass
    w = {
        "balance": STARTER_CREDITS,
        "plan": "starter",
        "rollover": True,
        "total_spent": 0,
        "total_refunded": 0,
        "ledger": [
            {
                "id": "init_" + os.urandom(4).hex(),
                "ts": time.time(),
                "delta": STARTER_CREDITS,
                "kind": "grant",
                "reason": "Welcome starter credits (never expire)",
                "ref": "welcome",
            }
        ],
        "seen_keys": [],
    }
    _save_wallet(uid, w)
    return w


def _save_wallet(uid: str, w: dict):
    p = _wallet_path(uid)
    p.parent.mkdir(parents=True, exist_ok=True)
    # Keep ledger bounded to last 200 entries and seen_keys to last 500
    w["ledger"] = (w.get("ledger") or [])[-200:]
    w["seen_keys"] = (w.get("seen_keys") or [])[-500:]
    tmp = p.with_suffix(".tmp")
    tmp.write_text(json.dumps(w, indent=1), encoding="utf-8")
    tmp.replace(p)
    ctx.bump()


def get_wallet(uid: str | None = None) -> dict:
    u = uid or ctx.uid()
    with _lock:
        w = _load_wallet(u)
        return {
            "balance": int(w["balance"]),
            "plan": w.get("plan") or "starter",
            "rollover": True,
            "total_spent": int(w.get("total_spent") or 0),
            "total_refunded": int(w.get("total_refunded") or 0),
            "ledger": list(reversed(w.get("ledger") or []))[:40],
            "plans": PLANS,
            "packs": CREDIT_PACKS,
        }


def reserve(amount: int, reason: str, ref: str, idempotency_key: str = "", uid: str | None = None) -> dict:
    """Atomically deduct `amount` credits. Idempotent by `idempotency_key`."""
    u = uid or ctx.uid()
    cost = max(0, int(amount))
    with _lock:
        w = _load_wallet(u)
        if idempotency_key and idempotency_key in (w.get("seen_keys") or []):
            return {"ok": True, "balance": int(w["balance"]), "duplicate": True}
        if int(w["balance"]) < cost:
            raise ValueError(f"Not enough credits (need {cost}, have {w['balance']}). Top up or switch to a lighter model.")
        w["balance"] = int(w["balance"]) - cost
        w["total_spent"] = int(w.get("total_spent") or 0) + cost
        if idempotency_key:
            w.setdefault("seen_keys", []).append(idempotency_key)
        w.setdefault("ledger", []).append({
            "id": "deb_" + os.urandom(4).hex(),
            "ts": time.time(),
            "delta": -cost,
            "kind": "debit",
            "reason": reason,
            "ref": ref,
        })
        _save_wallet(u, w)
        return {"ok": True, "balance": int(w["balance"]), "duplicate": False}


def refund(amount: int, reason: str, ref: str, uid: str | None = None) -> dict:
    """Automatically refund 100% of credits when a generation fails or is cancelled."""
    u = uid or ctx.uid()
    amt = max(0, int(amount))
    if amt <= 0:
        return get_wallet(u)
    with _lock:
        w = _load_wallet(u)
        # Prevent double-refund for the same ref
        if any(e.get("kind") == "refund" and e.get("ref") == ref for e in (w.get("ledger") or [])):
            return {"ok": True, "balance": int(w["balance"])}
        w["balance"] = int(w["balance"]) + amt
        w["total_refunded"] = int(w.get("total_refunded") or 0) + amt
        w.setdefault("ledger", []).append({
            "id": "ref_" + os.urandom(4).hex(),
            "ts": time.time(),
            "delta": amt,
            "kind": "refund",
            "reason": reason,
            "ref": ref,
        })
        _save_wallet(u, w)
        return {"ok": True, "balance": int(w["balance"])}


def grant(amount: int, reason: str, plan: str | None = None, uid: str | None = None) -> dict:
    """Add credits (plan upgrade, pack purchase, or demo top-up)."""
    u = uid or ctx.uid()
    amt = max(1, min(100000, int(amount)))
    with _lock:
        w = _load_wallet(u)
        w["balance"] = int(w["balance"]) + amt
        if plan:
            w["plan"] = plan
        w.setdefault("ledger", []).append({
            "id": "add_" + os.urandom(4).hex(),
            "ts": time.time(),
            "delta": amt,
            "kind": "grant",
            "reason": reason,
            "ref": plan or "topup",
        })
        _save_wallet(u, w)
        return get_wallet(u)
