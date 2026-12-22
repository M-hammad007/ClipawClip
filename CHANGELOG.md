# Changelog

All notable changes to **Kinopyx** are documented here.
Versioning follows [Semantic Versioning](https://semver.org/): `MAJOR.MINOR.PATCH`.

---

## [0.2.1] - 2026-12-22

### Improved
- **Mobile-First App Experience Across GhostErase & Whole Suite:** Streamlined mobile header with slide-over navigation drawer, fixed-height GhostErase mobile editor (clean top bar with only `Original/Cleaned` and `Remove Text`, single-row `44px` transport bar, single-row `36px` timeline header, compact `52px` track gutter, smooth horizontally scrollable timeline), and responsive mobile layouts across Image, Video, Effects, Audio, ClipStrike, Home, Assets, and Pricing.

---

## [0.1.8] - 2026-12-19

### Improved
- **True 1-Cell Auto-Updating Colab Setup (`colab/run_colab.py`):** Version-stamped `.colab_deps_ok` so re-running the single Colab launch cell automatically pulls the latest version, installs any new/updated GPU dependencies (`onnxruntime-gpu`, etc.), verifies all AI models, and launches, zero extra commands ever needed.

---

## [0.1.7] - 2026-12-19

### Performance
- **Laptop & Desktop GPU Turbo Support (`install.ps1`, `install.sh`):** Windows and Linux 1-line installers now automatically install **PyTorch CUDA (`cu128`, supporting RTX 20/30/40/50 series)** alongside `onnxruntime-gpu` whenever an NVIDIA GPU is detected, bringing the full FP16 batched `big-lama.pt` + GPU RapidOCR + NVENC turbo pipeline to every local laptop & desktop, not just Colab.
- **macOS Apple Silicon Support (`install.sh`):** Auto-detects M1/M2/M3/M4 Macs and installs PyTorch Metal (MPS) support.

---

## [0.1.6] - 2026-12-19

### Performance
- **FP16 Batched CUDA GPU Inpainting (`batch_size=12` + 16-Frame Chunked Pipeline):** Processes 16 frames per chunk, batches all fresh LaMa crops into a single `torch.amp.autocast('cuda', float16)` Tensor Core pass (at optimal `384px` crop cap for compact text), saturating GPU compute instead of idling at `batch_size=1`.
- **GPU-Accelerated RapidOCR on Google Colab:** Installs `onnxruntime-gpu` alongside Colab's PyTorch CUDA so RapidOCR text detection runs on the T4 GPU (~5–15ms/frame) instead of Colab's 2-core CPU, plus caps `detect_frame_fast` at `480px`.

---

## [0.1.5] - 2026-12-19

### UI / UX
- **Fixed & Redesigned Remove Text Sliders (`web/index.html`):** Fixed the misaligned green progress fill (`--p` variable now syncs live on both the Edge Margin slider and Video Scrubber), styled a sleek dark-studio thumb with subtle lime glow, and added 1-click preset pills (`Tight · 4px`, `Balanced · 8px`, `Wide · 14px`) inside an elevated control card.

---

## [0.1.4] - 2026-12-19

### Improved
- **Optimal Text-Hugging Boxes & Adaptive Masking (`studio/textremove.py`):**
  - Tightened auto-detected region clustering and padding (~2–4px) so boxes hug the exact text instead of creating oversized rectangles.
  - Per-region height-proportional masking & dilation: small handles/captions get tight ~3–4px margins while large bold titles get enough halo to cover thick outlines and drop shadows, preserving maximum untouched background pixels for cleaner, sharper inpainting.

---

## [0.1.3] - 2026-12-19

### Performance
- **Native PyTorch CUDA `big-lama.pt` Engine:** Automatically uses TorchScript `big-lama.pt` on CUDA GPUs (including Google Colab T4/L4/A100), eliminating the 288 CPU↔GPU Memcpy nodes in `lama_fp32.onnx` and supporting dynamic multiple-of-8 crops for **10×–20× faster GPU inpainting**.
- **Turbo Det-Only Per-Frame Tracking:** Frame-by-frame tracking now runs detection-only RapidOCR (`use_det=True, use_cls=False, use_rec=False`) at ≤640px (~15–25ms/frame vs 255ms) with automatic social-watermark icon expansion, plus optical-flow temporal propagation on smooth frames.

---

## [0.1.2] - 2026-12-19

### Fixed
- **Python 3.13 & Google Colab Compatibility:** Switched `requirements.txt` from legacy `rapidocr-onnxruntime` (capped at Python `<3.13`) to modern **`rapidocr>=2.0.0`** (supports Python 3.10–3.14+), updated `studio/textremove.py` to support both `rapidocr` and `rapidocr_onnxruntime`, and relaxed `requirements.txt` version bounds for smooth Google Colab installs.

---

## [0.1.1] - 2026-12-19

### Improved
- **All-in-One Setup (`studio/setup_models.py`, `install.ps1`, `install.sh`, `colab/run_colab.py`):**
  - Pre-downloads and verifies **all AI models** (English Speech-to-Text ~480 MB, LaMa AI Text Remover ~198 MB, RapidOCR text detector ~15 MB) directly during setup so the studio is 100% ready the moment it opens.
  - Automatically installs **Microsoft Visual C++ Redistributable** on Windows, **FFmpeg**, and **NVIDIA CUDA 12 + cuDNN 9 GPU runtime** libraries whenever an NVIDIA GPU is detected.

---

## [0.1.0] - 2026-12-19

### Added
- **Dark Creative Studio UI:** Complete Higgsfield-inspired obsidian (`#090A09` / `#151715`) & Fresh Green (`#55D927`) interface with Space Grotesk + Inter typography, tactile 3D CTA buttons, custom Kinopyx logo, and multi-resolution favicons.
- **AI Video Text, Subtitle & Watermark Remover (`/app/text-remover`):**
  - Exact frame-by-frame multi-language text detection via **RapidOCR (PP-OCRv4 DBNet++)** with automatic social watermark logo expansion (TikTok, CapCut, Reels, Shorts, Instagram).
  - Native-resolution local-patch AI background reconstruction via **LaMa ONNX (`lama_fp32.onnx`)** with 7px Gaussian feathered compositing.
  - Optical-flow guided temporal stabilization + mask-safe static-scene caching to prevent flicker and ghosting.
  - Interactive video canvas (drag-to-draw, move, resize boxes, per-box In/Out time ranges), instant **Before / After** split-screen frame preview, 1-click import from finished clips, and bit-exact audio preservation.
  - Full **NVIDIA CUDA GPU** (`onnxruntime-gpu` + CUDA 12 / cuDNN 9) and **NVENC (`h264_nvenc`)** hardware encoding with automatic CPU fallback.
- **One-Line Setup & Cloud Launch:**
  - Windows PowerShell 1-line installer (`install.ps1`) with automatic NVIDIA GPU detection.
  - macOS & Linux 1-line installer (`install.sh`).
  - Google Colab GPU launcher (`colab/run_colab.py`) and notebook (`colab/Kinopyx_Colab.ipynb`) with zero-config Cloudflare HTTPS tunnel.
- **Core Video Clipping & Live Recording Engine:**
  - YouTube, Twitch, Kick, and local upload clipping (up to `2048 MB` default upload limit).
  - Live stream rolling-buffer recording and real-time highlight clipping.
  - Word-by-word captions, custom split-screen facecam/gameplay cropper, Arabic + English speech models, and 1-click posting to YouTube Shorts, Instagram Reels, and TikTok.
- **Automated Test Suite:** 31 test modules covering permissions, security, uploads, AI services, live recording, and AI text removal (`python tests/run.py`).
