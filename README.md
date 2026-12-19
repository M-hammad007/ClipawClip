<p align="center">
  <img src="web/brand/logo@2x.png" alt="ClipawClip" width="320">
</p>

<h3 align="center">AI Video Clipper, Live Stream Recorder &amp; GPU Video Text Remover</h3>

<p align="center">
  Turn long videos and live streams into captioned vertical shorts - and erase burned-in subtitles, captions, or watermarks seamlessly with AI.
  <br>
  <b>Free, open source, dark creative-studio UI, runs locally or on your own server.</b>
</p>

<p align="center">
  <img alt="Version 0.1.8" src="https://img.shields.io/badge/Version-v0.1.8-55D927?style=flat-square&labelColor=151715">
  <img alt="Python 3.10+" src="https://img.shields.io/badge/Python-3.10%2B-55D927?style=flat-square&logo=python&logoColor=white&labelColor=151715">
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-Studio-55D927?style=flat-square&logo=fastapi&logoColor=white&labelColor=151715">
  <img alt="NVIDIA CUDA & NVENC" src="https://img.shields.io/badge/NVIDIA-CUDA%20%2B%20NVENC-55D927?style=flat-square&logo=nvidia&logoColor=white&labelColor=151715">
  <a href="https://colab.research.google.com/github/M-hammad007/ClipawClip/blob/main/colab/ClipawClip_Colab.ipynb"><img alt="Open In Colab" src="https://colab.research.google.com/assets/colab-badge.svg"></a>
</p>

---

## One-Line Setup

Run **one command** to install ClipawClip, create a clean virtual environment, auto-detect NVIDIA GPUs for CUDA acceleration, and launch the studio at `http://127.0.0.1:8765`:

### Windows (PowerShell)
```powershell
irm https://raw.githubusercontent.com/M-hammad007/ClipawClip/main/install.ps1 | iex
```

### macOS & Linux
```bash
curl -fsSL https://raw.githubusercontent.com/M-hammad007/ClipawClip/main/install.sh | bash
```

### Google Colab (Free T4 GPU - No Local PC Needed)

[![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/M-hammad007/ClipawClip/blob/main/colab/ClipawClip_Colab.ipynb)

Or **copy & paste this single card** into any Google Colab cell *(set **Runtime → Change runtime type → T4 GPU**)*:

```python
!if [ -d /content/ClipawClip/.git ]; then git -C /content/ClipawClip pull --ff-only; else git clone https://github.com/M-hammad007/ClipawClip.git /content/ClipawClip; fi
!python /content/ClipawClip/colab/run_colab.py
```

It automatically installs dependencies + CUDA 12 GPU acceleration, opens a free HTTPS Cloudflare tunnel (no account/token needed), and prints your live **`https://....trycloudflare.com/app`** studio link!

> **All-in-one setup:** Every 1-line command above installs **all Python dependencies, FFmpeg, VC++ runtime (Windows), NVIDIA CUDA 12 + cuDNN 9 GPU acceleration (when an NVIDIA GPU is present), and pre-downloads all AI models** (English Speech-to-Text ~480 MB, LaMa AI Text Remover ~198 MB, and RapidOCR ~15 MB) so the studio is 100% ready the moment it opens. On Windows it installs into `C:\ClipawClip` to avoid Windows' 260-character path limit.

---

## Key Features

### 1. AI Video Clipping & Live Stream Recording
- **Clip from any link or file:** Paste a **YouTube, Twitch, or Kick** URL or drag-and-drop an MP4/MOV/MKV/WebM file.
- **Live stream clipping:** Records live streams into a rolling buffer and cuts viral highlights while the stream is still live.
- **Word-by-word captions & smart layouts:** 9:16 vertical framing (blurred fill, zoomed, center crop, or custom split-screen facecam + gameplay) with crisp animated captions and hooks.
- **Creator workspaces & auto-posting:** Separate settings, channels, and logs per creator, with 1-click posting and scheduling to **YouTube Shorts, Instagram Reels, and TikTok** (see [DEPLOY.md](DEPLOY.md#connecting-youtube-instagram-and-tiktok)).

### 2. AI Video Text, Subtitle & Watermark Remover (`/app/text-remover`)
- **Exact frame-by-frame text tracking (`RapidOCR` / PP-OCRv4):** Automatically detects burned-in subtitles, captions, usernames, and social watermarks (including automatic icon expansion for TikTok/Reels/CapCut logos) on the exact frames they appear and disappear.
- **Unnoticeable AI background reconstruction (`LaMa ONNX`):** Inpaints tight native-resolution local patches with Fast Fourier Convolutions + 7px Gaussian feathering so the rest of the frame keeps 100% original sharpness.
- **Optical-flow temporal stabilization:** Eliminates frame-to-frame shimmer on moving scenes and resets cleanly across scene cuts.
- **Interactive studio canvas & Before/After preview:** Draw/resize custom boxes with optional In/Out time ranges, run an instant **Before / After split slider preview** on any frame, and export with original audio preserved bit-for-bit.
- **Full NVIDIA GPU acceleration:** Runs LaMa + RapidOCR on **CUDA GPU** and encodes via **NVENC (`h264_nvenc`)** when an NVIDIA GPU is available, with automatic CPU fallback.

### 3. Bring Your Own AI (or Run With No Key)
Configure your AI provider directly in **Settings → AI** (or in `.env`):

| `CLIPAWCLIP_AI_PROVIDER` | Service | API Keys |
|---|---|---|
| `gemini` | Google Gemini | https://aistudio.google.com/apikey |
| `openai` | OpenAI | https://platform.openai.com/api-keys |
| `xai` | Grok (xAI) | https://console.x.ai |
| `groq` | Groq | https://console.groq.com/keys |
| `openrouter` | OpenRouter | https://openrouter.ai/keys |
| `anthropic` | Claude | https://console.anthropic.com |
| `ollama` | Local Ollama (no key) | https://ollama.com |
| `custom` | Any OpenAI-compatible endpoint | Set `CLIPAWCLIP_AI_BASE_URL` |

*No AI key?* ClipawClip still works - clips are picked automatically by audio energy & speech activity.

---

## Manual Setup

Requires **Python 3.10+** and **`ffmpeg`** (`winget install Gyan.FFmpeg` / `brew install ffmpeg` / `sudo apt install ffmpeg`).

```bash
git clone https://github.com/M-hammad007/ClipawClip.git C:\ClipawClip   # or ~/ClipawClip on Mac/Linux
cd C:\ClipawClip
python -m venv .venv
# Windows: .venv\Scripts\activate   |   Mac/Linux: source .venv/bin/activate
pip install -r requirements.txt
python -m studio.server
```

*(Optional - NVIDIA GPU acceleration for AI Text Remover)*:
```bash
pip uninstall -y onnxruntime
pip install onnxruntime-gpu==1.24.4 nvidia-cuda-runtime-cu12 nvidia-cublas-cu12 nvidia-cudnn-cu12 nvidia-cufft-cu12
```

Open **http://127.0.0.1:8765** - no sign-in required on your own machine.

---

## Multi-User Server & Settings

Everything is configured via environment variables (see [`.env.example`](.env.example) and [DEPLOY.md](DEPLOY.md)):

| Setting | Purpose |
|---|---|
| `CLIPAWCLIP_ACCOUNTS=1` | Enable multi-user accounts, email/Google sign-in, and the `/admin` dashboard |
| `CLIPAWCLIP_DATA` | Where videos, clips, and the database live (default `./data`) |
| `CLIPAWCLIP_MAX_UPLOAD_MB` | Maximum video upload size in MB (default `2048`) |
| `DATABASE_URL` | PostgreSQL URL for multi-user servers (defaults to SQLite) |
| `CLIPAWCLIP_AI_PROVIDER`, `CLIPAWCLIP_AI_MODELS`, `CLIPAWCLIP_AI_KEY` | AI provider & key (or set in **Settings → AI**) |

---

## Testing & Version History

Run the full automated test suite (starts an isolated throwaway copy on a spare port - never touches your real data):

```bash
python tests/run.py
```

See [CHANGELOG.md](CHANGELOG.md) for version history (current: **`v0.1.8`**).
