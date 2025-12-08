# استخراج بيانات OpenAPI من المصدر الخارجي
# Run: .\RUN_EXTRACTION.ps1

Write-Host "========================================" -ForegroundColor Cyan
Write-Host " External OpenAPI Data Extraction" -ForegroundColor Cyan
Write-Host " استخراج بيانات OpenAPI" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# التحقق من Python
$python = Get-Command python -ErrorAction SilentlyContinue
if (-not $python) {
    Write-Host "ERROR: Python not found!" -ForegroundColor Red
    Write-Host "Please install Python 3.7+ and add it to PATH" -ForegroundColor Yellow
    exit 1
}

Write-Host "Python version:" -ForegroundColor Green
python --version
Write-Host ""

# التحقق من pyyaml
Write-Host "Checking dependencies..." -ForegroundColor Yellow
python -c "import yaml; print('✅ pyyaml installed')" 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️  pyyaml not found. Installing..." -ForegroundColor Yellow
    pip install pyyaml
}

Write-Host ""
Write-Host "Running extraction..." -ForegroundColor Green
Write-Host ""

# تشغيل السكربت
python extract-now.py

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host " ✅ Extraction completed successfully!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Output directory: registry\orchestrator\extracted" -ForegroundColor Cyan
} else {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Red
    Write-Host " ❌ Extraction failed!" -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Red
    exit 1
}
