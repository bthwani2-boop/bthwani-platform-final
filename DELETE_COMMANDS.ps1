# ======================================================
# أوامر حذف legacy و ToBeRemoved - Quick Commands
# ======================================================
# انسخ هذا الملف وألصقه في Terminal
# Copy and paste this file in Terminal

# الانتقال للمجلد
cd "c:\Users\b\Documents\GitHub\bthwani-platform"

# حساب الحجم
Write-Host "=== Calculating Sizes ===" -ForegroundColor Cyan
if (Test-Path "legacy") {
    $legacySize = (Get-ChildItem -Path "legacy" -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
    Write-Host "legacy/: $([math]::Round($legacySize/1MB,2)) MB" -ForegroundColor Yellow
}
if (Test-Path "ToBeRemoved") {
    $toBeRemovedSize = (Get-ChildItem -Path "ToBeRemoved" -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
    Write-Host "ToBeRemoved/: $([math]::Round($toBeRemovedSize/1MB,2)) MB" -ForegroundColor Yellow
}
Write-Host ""

# التحقق النهائي
Write-Host "⚠️  WARNING: This will permanently delete legacy/ and ToBeRemoved/" -ForegroundColor Red
$confirm = Read-Host "Type 'DELETE' to confirm"
if ($confirm -ne "DELETE") {
    Write-Host "Cancelled." -ForegroundColor Red
    exit
}

# الحذف
Write-Host ""
Write-Host "Deleting..." -ForegroundColor Yellow
if (Test-Path "legacy") {
    Remove-Item -Path "legacy" -Recurse -Force
    Write-Host "✅ Deleted legacy/" -ForegroundColor Green
}
if (Test-Path "ToBeRemoved") {
    Remove-Item -Path "ToBeRemoved" -Recurse -Force
    Write-Host "✅ Deleted ToBeRemoved/" -ForegroundColor Green
}

# التحقق
Write-Host ""
if (-not (Test-Path "legacy") -and -not (Test-Path "ToBeRemoved")) {
    Write-Host "✅ Success! Both directories deleted." -ForegroundColor Green
} else {
    Write-Host "⚠️  Warning: Some directories may still exist" -ForegroundColor Yellow
}
