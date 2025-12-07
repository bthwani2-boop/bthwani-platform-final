#!/usr/bin/env pwsh
<#
    run-auto-inventory.ps1
    تشغيل نظام الجرد التلقائي المحدث
#>

param(
    [string]$RepoRoot = $PSScriptRoot + "\..\..",
    [switch]$FullScan,
    [switch]$UpdateOnly
)

# Import functions
$analysisScript = Join-Path $PSScriptRoot "analysis" "auto-inventory-system.ps1"
. $analysisScript

$coreDir = Join-Path $PSScriptRoot "core"
. (Join-Path $coreDir "logging.ps1")

$RepoRoot = (Resolve-Path $RepoRoot).Path

Write-Host "=== Auto Inventory System ===" -ForegroundColor Cyan
Write-Host "Repo Root: $RepoRoot" -ForegroundColor White
Write-Host "Full Scan: $FullScan" -ForegroundColor White
Write-Host "Update Only: $UpdateOnly" -ForegroundColor White
Write-Host ""

try {
    Write-Host "Starting inventory..." -ForegroundColor Yellow
    $inventory = Invoke-AutoInventorySystem -RepoRoot $RepoRoot -FullScan:$FullScan -UpdateOnly:$UpdateOnly
    
    Write-Host ""
    Write-Host "=== Inventory Completed ===" -ForegroundColor Green
    Write-Host "Total Files: $($inventory.totalFiles)" -ForegroundColor White
    Write-Host "Categories:" -ForegroundColor Yellow
    foreach ($key in $inventory.categories.Keys) {
        Write-Host "  $key : $($inventory.categories[$key].Count)" -ForegroundColor White
    }
    
    if ($inventory.changes) {
        Write-Host ""
        Write-Host "Changes:" -ForegroundColor Yellow
        Write-Host "  Added: $($inventory.changes.addedCount)" -ForegroundColor Green
        Write-Host "  Removed: $($inventory.changes.removedCount)" -ForegroundColor Red
        Write-Host "  Modified: $($inventory.changes.modifiedCount)" -ForegroundColor Yellow
    }
    
    Write-Host ""
    Write-Host "Check inventory in: registry/orchestrator/inventory/" -ForegroundColor Cyan
    
    exit 0
} catch {
    Write-Error "Inventory failed: $_"
    Write-Error $_.ScriptStackTrace
    exit 1
}
