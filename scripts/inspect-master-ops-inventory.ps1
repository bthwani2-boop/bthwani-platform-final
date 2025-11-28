Param()

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $repoRoot

Write-Host "============================================================"
Write-Host "  BThwani - Inspect MASTER_OPS_INVENTORY_raw.csv"
Write-Host "  RepoRoot : $repoRoot"
Write-Host ("  Time     : {0}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"))
Write-Host "============================================================"

$inventoryPath = Join-Path $repoRoot "reports\ops-full\MASTER_OPS_INVENTORY_raw.csv"

if (-not (Test-Path $inventoryPath)) {
    Write-Host "[ERROR] MASTER_OPS_INVENTORY_raw.csv not found: $inventoryPath" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [STEP 1] Load inventory"
Write-Host "------------------------------------------------------------"

$rows = Import-Csv -Path $inventoryPath
if (-not $rows -or $rows.Count -eq 0) {
    Write-Host "[ERROR] Inventory file has no data rows." -ForegroundColor Red
    exit 1
}

$total = $rows.Count
Write-Host (" [INFO] Total rows in inventory: {0}" -f $total)

Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [STEP 2] Distribution by Source"
Write-Host "------------------------------------------------------------"
$rows `
    | Group-Object Source `
    | Sort-Object Count -Descending `
    | Select-Object Name, Count `
    | Format-Table -AutoSize

Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [STEP 3] Distribution by System"
Write-Host "------------------------------------------------------------"
$rows `
    | Group-Object System `
    | Sort-Object Count -Descending `
    | Select-Object Name, Count `
    | Format-Table -AutoSize

Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [STEP 4] Distribution by SurfaceType"
Write-Host "------------------------------------------------------------"
$rows `
    | Group-Object SurfaceType `
    | Sort-Object Count -Descending `
    | Select-Object Name, Count `
    | Format-Table -AutoSize

Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [STEP 5] Sample rows (first 10)"
Write-Host "------------------------------------------------------------"
$rows `
    | Select-Object Source, System, ServiceCode, SurfaceType, SurfaceId, OperationIdRaw, Bucket, GapStatus, Priority `
    | Select-Object -First 10 `
    | Format-Table -AutoSize

Write-Host ""
Write-Host " [DONE] Inventory inspection completed."
Write-Host "        Next steps: إضافة مصادر أخرى (TRACE / SCREENS / OpenAPI) بنفس نمط الجرد."
Write-Host "============================================================"
