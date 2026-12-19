"""Test the AI video text remover: upload, OCR auto-detect, preview, full render, and cleanup."""
import os
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
if "CLIPAWCLIP_DATA" not in os.environ:
    os.environ["CLIPAWCLIP_DATA"] = tempfile.mkdtemp(prefix="pc-tr-")
os.environ.update(DATABASE_URL="", CLIPAWCLIP_ACCOUNTS="0", CLIPAWCLIP_PUBLIC_URL="http://127.0.0.1:8765")
sys.path.insert(0, str(ROOT))

import cv2  # noqa: E402
import numpy as np  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from studio import db, propainter_engine, server, textremove  # noqa: E402

db.init()
BASE = "http://127.0.0.1:8765"
ORIGIN = {"Origin": BASE}
passed = 0


def check(cond, msg):
    global passed
    if not cond:
        print(f"FAIL: {msg}")
        sys.exit(1)
    passed += 1


def make_test_video(path: Path, frames: int = 12, w: int = 640, h: int = 360):
    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    vw = cv2.VideoWriter(str(path), fourcc, 12.0, (w, h))
    y, x = np.mgrid[0:h, 0:w]
    for i in range(frames):
        bg = np.stack([
            (40 + 70 * np.sin((x + i * 2) / 50.0)).clip(0, 255),
            (80 + 50 * np.cos((y + i) / 50.0)).clip(0, 255),
            (110 + 40 * np.sin((x - y) / 60.0)).clip(0, 255),
        ], axis=-1).astype(np.uint8)
        cv2.putText(bg, "FOLLOW ME", (150, 290), cv2.FONT_HERSHEY_DUPLEX, 1.5, (0, 0, 0), 7, cv2.LINE_AA)
        cv2.putText(bg, "FOLLOW ME", (150, 290), cv2.FONT_HERSHEY_DUPLEX, 1.5, (255, 255, 255), 3, cv2.LINE_AA)
        vw.write(bg)
    vw.release()


def main():
    # Use real models if already downloaded in CLIPAWCLIP_DATA, else stub for fast offline CI
    real_pp = propainter_engine.available() and propainter_engine.ready()
    real_lama = textremove.lama_ready()
    orig_pp_avail = propainter_engine.available
    orig_inpaint = textremove._lama_inpaint_patch
    orig_ensure = textremove.ensure_lama
    orig_get_lama = textremove._get_lama
    if not real_pp:
        propainter_engine.available = lambda: False
    if not real_lama:
        textremove.ensure_lama = lambda start=True: Path("fake.onnx")
        textremove._get_lama = lambda: (None, {"h": 512, "w": 512, "provider": "CPUExecutionProvider"})
        textremove._lama_inpaint_patch = lambda patch, msk: cv2.inpaint(patch, msk, 5, cv2.INPAINT_TELEA)

    try:
        client = TestClient(server.app, base_url=BASE, follow_redirects=False)

        tmp_vid = Path(tempfile.mkdtemp(prefix="tr-test-")) / "sample_text.mp4"
        make_test_video(tmp_vid)

        # 1. List initial
        r = client.get("/api/textremove")
        check(r.status_code == 200, f"GET /api/textremove -> {r.status_code}")
        check("items" in r.json() and "model" in r.json(), "list response shape")

        # 2. Upload
        with tmp_vid.open("rb") as f:
            r = client.post("/api/textremove/upload", files={"file": ("sample_text.mp4", f, "video/mp4")}, headers=ORIGIN)
        check(r.status_code == 200, f"upload -> {r.status_code}: {r.text}")
        item = r.json()
        tid = item["id"]
        check(item["width"] == 640 and item["height"] == 360, f"probed size {item['width']}x{item['height']}")

        # 3. Auto-detect text with RapidOCR
        r = client.post(f"/api/textremove/{tid}/detect", headers=ORIGIN)
        check(r.status_code == 200, f"detect -> {r.status_code}: {r.text}")
        boxes = r.json()["boxes"]
        check(len(boxes) >= 1, f"expected >=1 detected text box, got {boxes}")
        check(any("FOLLOW" in (b.get("label") or "").upper() for b in boxes), f"expected FOLLOW in {boxes}")

        # 4. Instant before/after preview frame
        r = client.post(f"/api/textremove/{tid}/preview-frame",
                        json={"t": 0.2, "boxes": boxes, "mode": "regions", "dilate": 8}, headers=ORIGIN)
        check(r.status_code == 200, f"preview-frame -> {r.status_code}: {r.text}")
        pj = r.json()
        check(pj["before"].startswith("data:image/jpeg;base64,"), "before jpeg")
        check(pj["after"].startswith("data:image/jpeg;base64,"), "after jpeg")
        check(pj["before"] != pj["after"], "after frame actually changed")

        # 5. Process full video
        r = client.post(f"/api/textremove/{tid}/process",
                        json={"boxes": boxes, "mode": "regions", "dilate": 8}, headers=ORIGIN)
        check(r.status_code == 200, f"process -> {r.status_code}: {r.text}")

        for _ in range(180):
            r = client.get(f"/api/textremove/{tid}")
            st = r.json()["item"]["status"]
            if st in ("done", "error"):
                break
            time.sleep(0.25)
        final = r.json()["item"]
        check(final["status"] == "done", f"expected done, got {final}")
        check(final["has_output"] is True, "has_output is True")

        # 6. Stream / download clean video
        r = client.get(f"/api/textremove/{tid}/video/output?download=1")
        check(r.status_code == 200 and len(r.content) > 1000, f"download output -> {r.status_code}, {len(r.content)} bytes")

        # 7. Delete project
        r = client.delete(f"/api/textremove/{tid}", headers=ORIGIN)
        check(r.status_code == 200, f"delete -> {r.status_code}")
        r = client.get(f"/api/textremove/{tid}")
        check(r.status_code == 404, "deleted item returns 404")

        print(f"  ALL PASSED\n  {passed} checks passed")
    finally:
        propainter_engine.available = orig_pp_avail
        textremove._lama_inpaint_patch = orig_inpaint
        textremove.ensure_lama = orig_ensure
        textremove._get_lama = orig_get_lama


if __name__ == "__main__":
    main()
