#!/usr/bin/env bash
# ClipawClip — One-line macOS & Linux installer
# Run with:  curl -fsSL https://raw.githubusercontent.com/M-hammad007/ClipawClip/main/install.sh | bash
set -euo pipefail

REPO="https://github.com/M-hammad007/ClipawClip.git"
INSTALL_DIR="${CLIPAWCLIP_DIR:-$HOME/ClipawClip}"

echo ""
echo "  ========================================="
echo "   ClipawClip — AI Video Studio Installer  "
echo "  ========================================="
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
  echo "  [!] ffmpeg not found. Install it with: brew install ffmpeg (macOS) or sudo apt install ffmpeg (Linux)"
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
echo "  [+] Installing ClipawClip packages..."
"$PY" -m pip install --upgrade pip --quiet
"$PY" -m pip install -r requirements.txt

# Auto-detect NVIDIA GPU on Linux and enable CUDA GPU acceleration
if command -v nvidia-smi >/dev/null 2>&1 && nvidia-smi >/dev/null 2>&1; then
  echo "  [+] NVIDIA GPU detected! Installing CUDA GPU acceleration..."
  "$PY" -m pip uninstall -y onnxruntime >/dev/null 2>&1 || true
  "$PY" -m pip install onnxruntime-gpu==1.24.4 nvidia-cuda-runtime-cu12 nvidia-cublas-cu12 nvidia-cudnn-cu12 nvidia-cufft-cu12
fi

cat > "$INSTALL_DIR/start-clipawclip.sh" <<EOF
#!/usr/bin/env bash
cd "$INSTALL_DIR"
exec "$PY" -m studio.server
EOF
chmod +x "$INSTALL_DIR/start-clipawclip.sh"

echo ""
echo "  [OK] ClipawClip is ready in $INSTALL_DIR!"
echo "  [->] Open http://127.0.0.1:8765 in your browser."
echo "       Next time, run: $INSTALL_DIR/start-clipawclip.sh"
echo ""

exec "$PY" -m studio.server
