# One-click PowerShell launcher for CareerPath (Backend + Frontend)
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Write-Host "Starting CareerPath..." -ForegroundColor Cyan

$py = Join-Path $root "backend\venv\Scripts\python.exe"
if (-not (Test-Path $py)) {
  Write-Host "Virtual environment not found at backend\venv. Run setup from README.md first." -ForegroundColor Red
  exit 1
}

if (-not (Test-Path (Join-Path $root "backend\.env"))) {
  Copy-Item (Join-Path $root "backend\.env.example") (Join-Path $root "backend\.env")
}
if (-not (Test-Path (Join-Path $root "frontend\.env"))) {
  Copy-Item (Join-Path $root "frontend\.env.example") (Join-Path $root "frontend\.env")
}

Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\backend'; & '$py' -m seed.seed; & '$py' run.py"
Start-Sleep -Seconds 2
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\frontend'; npm.cmd run dev"

Write-Host "Frontend : http://localhost:5173" -ForegroundColor Green
Write-Host "Backend  : http://localhost:5000/api/health" -ForegroundColor Green
