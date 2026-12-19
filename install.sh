#!/usr/bin/env bash
# ClipawClip - Complete One-Line macOS & Linux Installer (Dependencies + GPU/CUDA + All AI Models)
# Run with:  curl -fsSL https://raw.githubusercontent.com/M-hammad007/ClipawClip/main/install.sh | bash
set -euo pipefail

REPO="https://github.com/M-hammad007/ClipawClip.git"
INSTALL_DIR="${CLIPAWCLIP_DIR:-$HOME/ClipawClip}"

echo ""
echo "  ================================================"
echo "   ClipawClip v0.1.8 - Complete Studio Installer  "
echo "  ================================================"
echo ""

need() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "  [X] $1 is required. Please install $2 and re-run."
    exit 1
  fi
}

need git "git"
need python3 "Python 3.10+"

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "  [!] ffmpeg not found - attempting automatic install..."
  if command -v brew >/dev/null 2>&1; then
    brew install ffmpeg
  elif command -v apt-get >/dev/null 2>&1; then
    sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg
  else
    echo "  [!] Please install ffmpeg manually (brew install ffmpeg / sudo apt install ffmpeg)."
  fi
fi

if [ -d "$INSTALL_DIR/.git" ]; then
  echo "  [+] Updating existing ClipawClip in $INSTALL_DIR..."
  cd "$INSTALL_DIR"
  git pull --ff-only
else
  echo "  [+] Cloning ClipawClip into $INSTALL_DIR..."
  git clone "$REPO" "$INSTALL_DIR"
  cd "$INSTALL_DIR"
fi

if [ ! -x ".venv/bin/python" ]; then
  echo "  [+] Creating Python virtual environment..."
  python3 -m venv .venv
fi

PY="$INSTALL_DIR/.venv/bin/python"
echo "  [+] Installing ClipawClip Python dependencies..."
"$PY" -m pip install --upgrade pip --quiet
"$PY" -m pip install -r requirements.txt

# Auto-detect NVIDIA GPU (Linux) or Apple Silicon (macOS) for GPU-accelerated AI Text Remover
if command -v nvidia-smi >/dev/null 2>&1 && nvidia-smi >/dev/null 2>&1; then
  echo "  [+] NVIDIA GPU detected! Installing PyTorch CUDA (ProPainter FP16) + GPU RapidOCR..."
  "$PY" -m pip uninstall -y onnxruntime >/dev/null 2>&1 || true
  "$PY" -m pip install torch torchvision --index-url https://download.pytorch.org/whl/cu128
  "$PY" -m pip install onnxruntime-gpu==1.24.4 nvidia-cuda-runtime-cu12 nvidia-cublas-cu12 nvidia-cudnn-cu12 nvidia-cufft-cu12
elif [ "$(uname -s)" = "Darwin" ] && [ "$(uname -m)" = "arm64" ]; then
  echo "  [+] Apple Silicon detected! Installing PyTorch Metal (MPS) GPU acceleration..."
  "$PY" -m pip install torch
else
  echo "  [i] Running in CPU mode (NVIDIA/Apple GPU not detected)."
fi

# Pre-download ALL AI models right now (English Speech + LaMa Text Remover + RapidOCR)
echo "  [+] Downloading all ClipawClip AI models (one-time setup)..."
"$PY" -m studio.setup_models

cat > "$INSTALL_DIR/start-clipawclip.sh" <<EOF
#!/usr/bin/env bash
cd "$INSTALL_DIR"
exec "$PY" -m studio.server
EOF
chmod +x "$INSTALL_DIR/start-clipawclip.sh"

echo ""
echo "  [OK] ClipawClip is 100% set up and ready in $INSTALL_DIR!"
echo "  [->] Open http://127.0.0.1:8765 in your browser."
echo "       Next time, run: $INSTALL_DIR/start-clipawclip.sh"
echo ""

exec "$PY" -m studio.server
