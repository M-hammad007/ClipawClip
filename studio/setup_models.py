"""Pre-download and verify all ClipawClip AI models during setup.

Run with:
    python -m studio.setup_models              # English speech + LaMa text remover + RapidOCR
    python -m studio.setup_models --all        # Also include Arabic speech model
"""
from __future__ import annotations

import sys

from . import fetch_model, textremove


def main() -> int:
    include_all = "--all" in sys.argv[1:]
    print("\n  [1/3] Checking English speech-to-text model (~480 MB)...", flush=True)
    fetch_model.ensure("en", start=True)

    if include_all:
        print("  [1b/3] Checking Arabic speech-to-text model (~107 MB)...", flush=True)
        fetch_model.ensure("ar", start=True)

    print("  [2/3] Checking LaMa AI text-removal model (~198 MB)...", flush=True)
    textremove.ensure_lama(start=True)

    print("  [3/3] Verifying RapidOCR text detector & GPU runtime...", flush=True)
    textremove._get_ocr()
    st = textremove.model_status()
    nvenc = textremove._has_nvenc()
    print(f"  [OK] All models ready! Compute: {st['provider']} | NVENC hardware encoding: {'Yes' if nvenc else 'No'}\n", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
