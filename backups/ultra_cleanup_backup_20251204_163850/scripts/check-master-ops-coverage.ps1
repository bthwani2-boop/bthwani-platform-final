Param()

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $repoRoot

$inventoryPath = Join-Path $repoRoot "reports\ops-full\MASTER_OPS_INVENTORY_raw.csv"
if (-not (Test-Path $inventoryPath)) {
    Write-Host "[ERROR] MASTER_OPS_INVENTORY_raw.csv not found: $inventoryPath" -ForegroundColor Red
    exit 1
}

Write-Host "============================================================"
Write-Host "  BThwani - MASTER_OPS Coverage Snapshot"
Write-Host "  RepoRoot : $repoRoot"
Write-Host ("  Time     : {0}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"))
Write-Host "============================================================"

$rows = Import-Csv -Path $inventoryPath
$total = $rows.Count
Write-Host ("[INFO] Total rows in MASTER_OPS_INVENTORY_raw : {0}" -f $total)
Write-Host ""

Write-Host "------------------------------------------------------------"
Write-Host " [1] Count by Source"
Write-Host "------------------------------------------------------------"
$rows | Group-Object Source | Sort-Object Count -Descending | ForEach-Object {
    Write-Host ("  {0,-20} : {1}" -f $_.Name, $_.Count)
}
Write-Host ""

Write-Host "------------------------------------------------------------"
Write-Host " [2] Distinct logical ops with Route+Method"
Write-Host "------------------------------------------------------------"
$apiRows = $rows | Where-Object { $_.Route -ne "" -and $_.Method -ne "" }
$distinctOps = $apiRows | ForEach-Object {
    "{0}|{1}|{2}|{3}" -f $_.ServiceCode, $_.SurfaceId, $_.Route, $_.Method
} | Select-Object -Unique
Write-Host ("  API rows (with Route+Method)      : {0}" -f $apiRows.Count)
Write-Host ("  Distinct logical API operations   : {0}" -f $distinctOps.Count)
Write-Host ""

Write-Host "------------------------------------------------------------"
Write-Host " [3] Snapshot by ServiceCode + Source"
Write-Host "------------------------------------------------------------"
$rows |
    Group-Object ServiceCode, Source |
    Sort-Object Count -Descending |
    Select-Object -First 30 |
    ForEach-Object {
        $svc, $src = $_.Name -split ", "
        Write-Host ("  Service={0,-5} | Source={1,-20} | Count={2}" -f $svc, $src, $_.Count)
    }

Write-Host ""
Write-Host "[DONE] MASTER_OPS coverage snapshot completed."
Write-Host "============================================================"
