# ClipawClip — One-line Windows installer
# Run with:  irm https://raw.githubusercontent.com/M-hammad007/ClipawClip/main/install.ps1 | iex
$ErrorActionPreference = "Stop"

$Repo = "https://github.com/M-hammad007/ClipawClip.git"
$InstallDir = if ($env:CLIPAWCLIP_DIR) { $env:CLIPAWCLIP_DIR } else { "C:\ClipawClip" }

Write-Host ""
Write-Host "  =========================================" -ForegroundColor Green
Write-Host "   ClipawClip — AI Video Studio Installer  " -ForegroundColor White
Write-Host "  =========================================" -ForegroundColor Green
Write-Host ""

function Need-Tool($cmd, $wingetId, $label) {
    if (Get-Command $cmd -ErrorAction SilentlyContinue) { return $true }
    Write-Host "  [!] $label not found. Attempting install via winget..." -ForegroundColor Yellow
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
Write-Host "  [+] Installing ClipawClip packages..." -ForegroundColor Cyan
& $Py -m pip install --upgrade pip --quiet
& $Py -m pip install -r requirements.txt

# 3. Auto-detect NVIDIA GPU and enable CUDA 12 + cuDNN 9 acceleration for AI Text Remover
$HasNvidia = $false
try {
    $null = & nvidia-smi 2>&1
    if ($LASTEXITCODE -eq 0) { $HasNvidia = $true }
} catch {}

if ($HasNvidia) {
    Write-Host "  [+] NVIDIA GPU detected! Installing CUDA GPU acceleration (17x faster AI Text Remover)..." -ForegroundColor Green
    & $Py -m pip uninstall -y onnxruntime 2>$null | Out-Null
    & $Py -m pip install onnxruntime-gpu==1.24.4 nvidia-cuda-runtime-cu12 nvidia-cublas-cu12 nvidia-cudnn-cu12 nvidia-cufft-cu12
} else {
    Write-Host "  [i] No NVIDIA GPU detected — using CPU mode." -ForegroundColor Gray
}

# 4. Create convenient desktop/folder launcher
$Bat = Join-Path $InstallDir "Start-ClipawClip.bat"
@"
@echo off
cd /d "$InstallDir"
start "" http://127.0.0.1:8765
".venv\Scripts\python.exe" -m studio.server
pause
"@ | Set-Content -Path $Bat -Encoding ASCII

Write-Host ""
Write-Host "  [OK] ClipawClip is ready in $InstallDir!" -ForegroundColor Green
Write-Host "  [->] Opening http://127.0.0.1:8765 ..." -ForegroundColor White
Write-Host "       Next time, just double-click: $Bat" -ForegroundColor Gray
Write-Host ""

Start-Process "http://127.0.0.1:8765"
& $Py -m studio.server
