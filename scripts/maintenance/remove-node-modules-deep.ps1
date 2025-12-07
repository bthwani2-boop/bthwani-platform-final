param(
    [switch]$WhatIf
)

$ErrorActionPreference = "Stop"

Write-Host "=== Deep node_modules Removal Script ===" -ForegroundColor Cyan

# 0) Verify repo root
Write-Host "`n[0] Verifying repo root..." -ForegroundColor Yellow
if (-not (Test-Path .\package.json) -or -not (Test-Path .\nx.json)) {
    Write-Host "You are NOT at the expected repo root (bthwani-platform)." -ForegroundColor Red
    Write-Host "Current path: $(Get-Location)"
    exit 1
}
$repoRoot = (Get-Location).Path
Write-Host "Repo root OK: $repoRoot" -ForegroundColor Green

# 0.1) Stop all node processes (اختياري لكن هنا نعمله كتنظيف عميق)
Write-Host "`n[0.1] Stopping any running node processes..." -ForegroundColor Yellow
Get-Process node -ErrorAction SilentlyContinue | ForEach-Object {
    Write-Host (" - Stopping node process Id={0}, StartTime={1}" -f $_.Id, $_.StartTime) -ForegroundColor DarkYellow
    Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue
}
Write-Host "Node processes cleanup done (if any existed)." -ForegroundColor Green

# 1) Discover all node_modules directories
Write-Host "`n[1] Scanning for node_modules directories under repo root..." -ForegroundColor Yellow
$nodeModulesDirs = Get-ChildItem -LiteralPath $repoRoot -Directory -Recurse -Filter "node_modules" -ErrorAction SilentlyContinue

if (-not $nodeModulesDirs -or $nodeModulesDirs.Count -eq 0) {
    Write-Host "No node_modules directories found under repo root." -ForegroundColor Green
    exit 0
}

Write-Host ("Found {0} node_modules directories." -f $nodeModulesDirs.Count) -ForegroundColor Green

# 2) Build inventory with stats
Write-Host "`n[2] Building deep inventory (this may take some time)..." -ForegroundColor Yellow

function Get-DirStats {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Path
    )

    $fullPath = (Resolve-Path -LiteralPath $Path).Path
    $files = Get-ChildItem -LiteralPath $fullPath -Recurse -File -Force -ErrorAction SilentlyContinue

    $size = ($files | Measure-Object -Property Length -Sum).Sum
    if (-not $size) { $size = 0 }

    return [pscustomobject]@{
        fullPath   = $fullPath
        relative   = $fullPath.Substring($repoRoot.Length).TrimStart('\')
        fileCount  = $files.Count
        sizeBytes  = [int64]$size
    }
}

$inventoryItems = @()
foreach ($dir in $nodeModulesDirs) {
    Write-Host (" - Analyzing: {0}" -f $dir.FullName) -ForegroundColor DarkGray
    $inventoryItems += Get-DirStats -Path $dir.FullName
}

$inventory = [pscustomobject]@{
    generatedAt      = (Get-Date).ToString("o")
    repositoryRoot   = $repoRoot
    totalDirectories = $inventoryItems.Count
    totalFiles       = ($inventoryItems | Measure-Object -Property fileCount -Sum).Sum
    totalSizeBytes   = ($inventoryItems | Measure-Object -Property sizeBytes -Sum).Sum
    items            = $inventoryItems
}

$registryPath = Join-Path $repoRoot "registry"
if (-not (Test-Path $registryPath)) {
    New-Item -ItemType Directory -Path $registryPath | Out-Null
}

$inventoryFile = Join-Path $registryPath "NODE_MODULES_INVENTORY_BEFORE_DELETE.json"
$inventory | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath $inventoryFile -Encoding UTF8

Write-Host "`n[2] Inventory written to:" -ForegroundColor Green
Write-Host "    $inventoryFile"

# 3) Delete all node_modules
Write-Host "`n[3] Deleting all node_modules directories (deep)..." -ForegroundColor Yellow
if ($WhatIf) {
    Write-Host "WhatIf mode ON – will only show what would be deleted:" -ForegroundColor Cyan
    $nodeModulesDirs | Select-Object FullName
} else {
    foreach ($dir in $nodeModulesDirs) {
        Write-Host (" - Removing: {0}" -f $dir.FullName) -ForegroundColor DarkYellow
        Remove-Item -LiteralPath $dir.FullName -Recurse -Force -ErrorAction SilentlyContinue
    }
    Write-Host "All node_modules directories requested for deletion." -ForegroundColor Green
}

# 4) Verification
Write-Host "`n[4] Verifying deletion..." -ForegroundColor Yellow
$remaining = Get-ChildItem -LiteralPath $repoRoot -Directory -Recurse -Filter "node_modules" -ErrorAction SilentlyContinue

if (-not $remaining -or $remaining.Count -eq 0) {
    Write-Host "✅ Verification OK: no node_modules directories remain under repo root." -ForegroundColor Green
} else {
    Write-Host "⚠️ Some node_modules directories still exist:" -ForegroundColor Red
    $remaining | Select-Object FullName
}

Write-Host "`n=== Finished node_modules deep removal ===" -ForegroundColor Cyan
