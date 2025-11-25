param(
    [switch]$FixLocks
)

$root = Split-Path -Parent $PSCommandPath
Set-Location $root

Write-Host "=== BThwani - Baseline SSOT & Guards ===" -ForegroundColor Cyan
Write-Host "Root: $root" -ForegroundColor DarkGray

Write-Host "`n[STEP] scan-repo-health.ps1`n" -ForegroundColor Yellow

powershell -ExecutionPolicy Bypass -File "$root\scripts\scan-repo-health.ps1"

if ($FixLocks) {
    Write-Host "`n[STEP] cleanup-pnpm-locks.ps1`n" -ForegroundColor Yellow

    powershell -ExecutionPolicy Bypass -File "$root\scripts\cleanup-pnpm-locks.ps1"
}

Write-Host "`n[STEP] guard-lock-files.ps1`n" -ForegroundColor Yellow

powershell -ExecutionPolicy Bypass -File "$root\scripts\guard-lock-files.ps1"

Write-Host "`n[STEP] check-ssot-package-versions.ps1`n" -ForegroundColor Yellow

powershell -ExecutionPolicy Bypass -File "$root\scripts\check-ssot-package-versions.ps1"

Write-Host "`n[STEP] check-versions.ps1`n" -ForegroundColor Yellow

powershell -ExecutionPolicy Bypass -File "$root\scripts\check-versions.ps1"

Write-Host "`n[STEP] check-all-guards.ps1`n" -ForegroundColor Yellow

powershell -ExecutionPolicy Bypass -File "$root\scripts\check-all-guards.ps1"

Write-Host "`n=== Baseline SSOT & Guards DONE ===`n" -ForegroundColor Green
