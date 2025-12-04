$ErrorActionPreference = "Stop"

$root = (Resolve-Path ".").Path
$rootLock = Join-Path $root "pnpm-lock.yaml"

Write-Host "=== [CLEANUP] Extra pnpm-lock.yaml files ===" -ForegroundColor Cyan
Write-Host "Root: $root"
Write-Host ""

if (-not (Test-Path $rootLock)) {
    Write-Host "Root pnpm-lock.yaml NOT found at: $rootLock" -ForegroundColor Red
    Write-Host "Aborting. Ensure root lockfile exists first."
    exit 1
}

Write-Host "Root lockfile: $rootLock" -ForegroundColor Green
Write-Host ""

$allLocks = Get-ChildItem -Path $root -Recurse -File -Filter "pnpm-lock.yaml" -ErrorAction SilentlyContinue

$extraLocks = $allLocks | Where-Object {
    $_.FullName -ne $rootLock
}

if ($extraLocks.Count -eq 0) {
    Write-Host "No extra pnpm-lock.yaml files found." -ForegroundColor Green
    exit 0
}

Write-Host "Extra pnpm-lock.yaml files detected (candidates for deletion):" -ForegroundColor Yellow
$extraLocks |
    Select-Object FullName, Length |
    Format-Table -AutoSize

Write-Host ""
$answer = Read-Host "Delete ALL extra pnpm-lock.yaml files (keep only root)? (yes/no)"

if ($answer -notin @("y","Y","yes","YES")) {
    Write-Host "Aborted. No lockfiles deleted." -ForegroundColor Yellow
    exit 0
}

foreach ($lock in $extraLocks) {
    try {
        Remove-Item -LiteralPath $lock.FullName -Force -ErrorAction Stop
        Write-Host ("Deleted: " + $lock.FullName) -ForegroundColor Green
    } catch {
        Write-Host ("Failed to delete: " + $lock.FullName + " => " + $_.Exception.Message) -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "Done. Only root pnpm-lock.yaml should remain." -ForegroundColor Cyan
