$ErrorActionPreference = "Stop"

$root = (Resolve-Path ".").Path
$mainPath   = Join-Path $root "oas\Master_OpenAPI.yaml"
$legacyPath = Join-Path $root "oas\master\Master_OpenAPI.yaml"

Write-Host "=== [CLEANUP] Master_OpenAPI duplicates ===" -ForegroundColor Cyan
Write-Host "Root: $root"
Write-Host ""

if (-not (Test-Path $mainPath)) {
    Write-Host "Main SSoT file not found: $mainPath" -ForegroundColor Red
} else {
    Write-Host "Main SSoT file: $mainPath" -ForegroundColor Green
}

if (-not (Test-Path $legacyPath)) {
    Write-Host "No legacy Master_OpenAPI found at: $legacyPath" -ForegroundColor Yellow
    exit 0
}

Write-Host ""
Write-Host "Legacy file detected:" -ForegroundColor Yellow
Get-Item $legacyPath | Select-Object FullName, Length | Format-Table -AutoSize
Write-Host ""

$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$legacyNewName = "Master_OpenAPI.legacy-$stamp.yaml"
$legacyNewPath = Join-Path (Split-Path $legacyPath -Parent) $legacyNewName

Write-Host "Will rename legacy file to:" -ForegroundColor Cyan
Write-Host "  $legacyNewPath"
Write-Host ""

$answer = Read-Host "Proceed with rename? (yes/no)"

if ($answer -notin @("y","Y","yes","YES")) {
    Write-Host "Aborted. No changes made." -ForegroundColor Yellow
    exit 0
}

Rename-Item -LiteralPath $legacyPath -NewName $legacyNewName -ErrorAction Stop

Write-Host ""
Write-Host "Legacy Master_OpenAPI renamed successfully." -ForegroundColor Green
Write-Host "Done."
