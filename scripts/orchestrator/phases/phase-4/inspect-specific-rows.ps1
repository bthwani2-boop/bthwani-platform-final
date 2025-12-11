# Inspect specific rows in Master_ROUTES_BACKEND.csv
$repoRoot = $PSScriptRoot | Split-Path -Parent | Split-Path -Parent | Split-Path -Parent | Split-Path -Parent
$csvFile = Join-Path $repoRoot "registry\master\Master_ROUTES_BACKEND.csv"

$rows = Import-Csv -Path $csvFile
Write-Host "Total rows: $($rows.Count)" -ForegroundColor Cyan
Write-Host ""

# Row 293 (index 292)
Write-Host "=== ROW 293 (index 292) ===" -ForegroundColor Yellow
$row293 = $rows[292]
Write-Host "route_uid: $($row293.route_uid)"
Write-Host "path: $($row293.path)"
Write-Host "method: $($row293.method)"
Write-Host "httpCode: $($row293.httpCode)"
Write-Host ""

# Row 351 (index 350)
Write-Host "=== ROW 351 (index 350) ===" -ForegroundColor Yellow
$row351 = $rows[350]
Write-Host "route_uid: $($row351.route_uid)"
Write-Host "path: $($row351.path)"
Write-Host "method: $($row351.method)"
Write-Host "Full row: $($row351 | ConvertTo-Csv -NoTypeInformation)"
Write-Host ""

# Row 352 (index 351)
Write-Host "=== ROW 352 (index 351) ===" -ForegroundColor Yellow
$row352 = $rows[351]
Write-Host "route_uid: $($row352.route_uid)"
Write-Host "path: $($row352.path)"
Write-Host "method: $($row352.method)"
Write-Host "Full row: $($row352 | ConvertTo-Csv -NoTypeInformation)"
Write-Host ""

# Row 469 (index 468)
Write-Host "=== ROW 469 (index 468) ===" -ForegroundColor Yellow
if ($rows.Count -gt 468) {
    $row469 = $rows[468]
    Write-Host "route_uid: $($row469.route_uid)"
    Write-Host "path: $($row469.path)"
    Write-Host "method: $($row469.method)"
    Write-Host "Full row: $($row469 | ConvertTo-Csv -NoTypeInformation)"
} else {
    Write-Host "Row 469 does not exist (file has only $($rows.Count) rows)" -ForegroundColor Red
}

