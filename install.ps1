# ClipawClip - Complete One-Line Windows Installer (Dependencies + GPU/CUDA + All AI Models)
# Run with:  irm https://raw.githubusercontent.com/M-hammad007/ClipawClip/main/install.ps1 | iex
$ErrorActionPreference = "Stop"

$Repo = "https://github.com/M-hammad007/ClipawClip.git"
$InstallDir = if ($env:CLIPAWCLIP_DIR) { $env:CLIPAWCLIP_DIR } else { "C:\ClipawClip" }

Write-Host ""
Write-Host "  ================================================" -ForegroundColor Green
Write-Host "   ClipawClip v0.1.8 - Complete Studio Installer  " -ForegroundColor White
Write-Host "  ================================================" -ForegroundColor Green
Write-Host ""

function Need-Tool($cmd, $wingetId, $label) {
    if (Get-Command $cmd -ErrorAction SilentlyContinue) { return $true }
    Write-Host "  [!] $label not found. Installing via winget..." -ForegroundColor Yellow
    if (Get-Command winget -ErrorAction SilentlyContinue) {
        winget install --id $wingetId -e --accept-source-agreements --accept-package-agreements
        $env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")
        if (Get-Command $cmd -ErrorAction SilentlyContinue) { return $true }
    }
    Write-Host "  [X] Please install $label and re-run this command." -ForegroundColor Red
    return $false
}

if (-not (Need-Tool "git" "Git.Git" "Git")) { exit 1 }
if (-not (Need-Tool "python" "Python.Python.3.12" "Python 3.12")) { exit 1 }
Need-Tool "ffmpeg" "Gyan.FFmpeg" "FFmpeg" | Out-Null

# Ensure Microsoft Visual C++ Redistributable (required by ONNX Runtime & CUDA DLLs)
if (-not (Test-Path "$env:SystemRoot\System32\vcruntime140_1.dll")) {
    Write-Host "  [+] Installing Microsoft Visual C++ Runtime (required for AI/CUDA)..." -ForegroundColor Cyan
    if (Get-Command winget -ErrorAction SilentlyContinue) {
        winget install --id Microsoft.VCRedist.2015+.x64 -e --accept-source-agreements --accept-package-agreements | Out-Null
    }
}

# 1. Clone or update into a short permanent path (avoids Windows 260-char DLL limit)
if (Test-Path (Join-Path $InstallDir ".git")) {
    Write-Host "  [+] Updating existing ClipawClip in $InstallDir..." -ForegroundColor Cyan
    Set-Location $InstallDir
    git pull --ff-only
} else {
    Write-Host "  [+] Cloning ClipawClip into $InstallDir..." -ForegroundColor Cyan
    git clone $Repo $InstallDir
    Set-Location $InstallDir
}

# 2. Virtual environment + core dependencies
if (-not (Test-Path ".venv\Scripts\python.exe")) {
    Write-Host "  [+] Creating Python virtual environment..." -ForegroundColor Cyan
    python -m venv .venv
}

$Py = Join-Path $InstallDir ".venv\Scripts\python.exe"
Write-Host "  [+] Installing ClipawClip Python dependencies..." -ForegroundColor Cyan
& $Py -m pip install --upgrade pip --quiet
& $Py -m pip install -r requirements.txt

# 3. Detect GPU & install NVIDIA CUDA 12 + cuDNN 9 acceleration libraries
$HasNvidia = $false
try {
    $null = & nvidia-smi 2>&1
    if ($LASTEXITCODE -eq 0) { $HasNvidia = $true }
} catch {}

if ($HasNvidia) {
    Write-Host "  [+] NVIDIA GPU detected! Installing PyTorch CUDA (ProPainter FP16) + GPU RapidOCR..." -ForegroundColor Green
    & $Py -m pip uninstall -y onnxruntime 2>$null | Out-Null
    & $Py -m pip install torch torchvision --index-url https://download.pytorch.org/whl/cu128
    & $Py -m pip install onnxruntime-gpu==1.24.4 nvidia-cuda-runtime-cu12 nvidia-cublas-cu12 nvidia-cudnn-cu12 nvidia-cufft-cu12
} else {
    $GpuNames = (Get-CimInstance Win32_VideoController -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Name) -join ", "
    if ($GpuNames -match "NVIDIA") {
        Write-Host "  [!] NVIDIA GPU hardware found ($GpuNames), but NVIDIA drivers are not installed." -ForegroundColor Yellow
        Write-Host "      Install the latest NVIDIA Game Ready / Studio Driver from nvidia.com for 17x GPU speedup." -ForegroundColor Yellow
    } else {
        Write-Host "  [i] Running in CPU mode (NVIDIA CUDA GPU not detected)." -ForegroundColor Gray
    }
}

# 3b. Detect Intel AI Boost NPU and install OpenVINO for NPU-accelerated text detection
$HasNpu = $false
try {
    $NpuDevs = Get-PnpDevice -ErrorAction SilentlyContinue | Where-Object { $_.FriendlyName -match "AI Boost|Neural|NPU" -and $_.Status -eq "OK" }
    if ($NpuDevs) { $HasNpu = $true }
} catch {}
if ($HasNpu) {
    Write-Host "  [+] Intel AI Boost NPU detected! Installing OpenVINO for NPU text detection..." -ForegroundColor Green
    & $Py -m pip install -q openvino
}

# 4. Pre-download ALL AI models right now (English Speech + LaMa Text Remover + RapidOCR)
Write-Host "  [+] Downloading all ClipawClip AI models (one-time setup)..." -ForegroundColor Cyan
& $Py -m studio.setup_models

# 5. Create convenient launcher
$Bat = Join-Path $InstallDir "Start-ClipawClip.bat"
@"
@echo off
cd /d "$InstallDir"
start "" http://127.0.0.1:8765
".venv\Scripts\python.exe" -m studio.server
pause
"@ | Set-Content -Path $Bat -Encoding ASCII

Write-Host ""
Write-Host "  [OK] ClipawClip is 100% set up and ready in $InstallDir!" -ForegroundColor Green
Write-Host "  [->] Opening http://127.0.0.1:8765 ..." -ForegroundColor White
Write-Host "       Next time, just double-click: $Bat" -ForegroundColor Gray
Write-Host ""

Start-Process "http://127.0.0.1:8765"
& $Py -m studio.server
