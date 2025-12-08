# ======================================================
# Auto Inventory Updater - نظام التحديث التلقائي للجرد
# ======================================================
# 
# يقوم بتحديث الجرد تلقائياً على فترات منتظمة
# ======================================================

param(
    [string]$RepoRoot = $PSScriptRoot + "\..\..\..",
    [int]$IntervalMinutes = 60,
    [switch]$RunOnce,
    [switch]$FullScan
)

$RepoRoot = (Resolve-Path $RepoRoot).Path
$inventoryScript = Join-Path $PSScriptRoot "analysis" "comprehensive-file-inventory.ps1"

if (-not (Test-Path $inventoryScript)) {
    Write-Host "Error: Inventory script not found" -ForegroundColor Red
    exit 1
}

Write-Host "=== Auto Inventory Updater ===" -ForegroundColor Cyan
Write-Host "Repo Root: $RepoRoot" -ForegroundColor White
Write-Host "Interval: $IntervalMinutes minutes" -ForegroundColor White
Write-Host ""

function Invoke-InventoryUpdate {
    param([bool]$Full = $false)
    
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    Write-Host "[$timestamp] Starting inventory update..." -ForegroundColor Yellow
    
    try {
        if ($Full) {
            & $inventoryScript -RepoRoot $RepoRoot -FullScan
        } else {
            & $inventoryScript -RepoRoot $RepoRoot
        }
        
        Write-Host "[$timestamp] Inventory update completed successfully" -ForegroundColor Green
        return $true
    } catch {
        Write-Host "[$timestamp] Inventory update failed: $_" -ForegroundColor Red
        return $false
    }
}

# Initial update
Write-Host "Running initial inventory update..." -ForegroundColor Cyan
Invoke-InventoryUpdate -Full:$FullScan

if ($RunOnce) {
    Write-Host "Run-once mode - exiting" -ForegroundColor Yellow
    exit 0
}

# Continuous update loop
Write-Host ""
Write-Host "Starting continuous update loop (every $IntervalMinutes minutes)..." -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop" -ForegroundColor Yellow
Write-Host ""

$updateCount = 1

while ($true) {
    Start-Sleep -Seconds ($IntervalMinutes * 60)
    
    $updateCount++
    Write-Host ""
    Write-Host "=== Update #$updateCount ===" -ForegroundColor Cyan
    
    Invoke-InventoryUpdate -Full:$false
}
