#!/usr/bin/env pwsh
<#
    run-all-analysis.ps1
    تشغيل جميع التحليلات بشكل متسلسل
#>

param(
    [string]$RepoRoot = $PSScriptRoot + "\..\.."
)

$RepoRoot = (Resolve-Path $RepoRoot).Path
$ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports"

Write-Host "=== Starting All Analysis Systems ===" -ForegroundColor Cyan
Write-Host "Repo Root: $RepoRoot" -ForegroundColor White
Write-Host ""

# Step 1: Auto Inventory System
Write-Host "=== Step 1: Auto Inventory System ===" -ForegroundColor Yellow
try {
    $inventoryScript = Join-Path $PSScriptRoot "run-auto-inventory.ps1"
    & $inventoryScript -RepoRoot $RepoRoot -FullScan
    Write-Host "✓ Auto Inventory completed" -ForegroundColor Green
} catch {
    Write-Host "✗ Auto Inventory failed: $_" -ForegroundColor Red
}
Write-Host ""

# Step 2-8: Cross-Layer Analysis (Step by Step)
Write-Host "=== Step 2-8: Cross-Layer Analysis ===" -ForegroundColor Yellow
$stepScript = Join-Path $PSScriptRoot "analysis" "cross-layer-step-by-step.ps1"
. $stepScript

for ($step = 1; $step -le 7; $step++) {
    Write-Host "  Running Step $step..." -ForegroundColor Cyan
    try {
        Invoke-CrossLayerStepByStep -RepoRoot $RepoRoot -ReportsDir $ReportsDir -Step $step
        Write-Host "  ✓ Step $step completed" -ForegroundColor Green
    } catch {
        Write-Host "  ✗ Step $step failed: $_" -ForegroundColor Red
    }
    Write-Host ""
}

Write-Host "=== All Analysis Completed ===" -ForegroundColor Green
Write-Host "Check results in: $ReportsDir" -ForegroundColor Cyan
