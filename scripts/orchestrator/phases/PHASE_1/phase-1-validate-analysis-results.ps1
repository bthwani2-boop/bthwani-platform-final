#!/usr/bin/env pwsh
<#
    phase-1-validate-analysis-results.ps1
    PHASE_1 Validate Analysis Results Script
    
    Purpose: Validate analysis report structure and cross-validate against inventory
    
    Description:
    - Validates JSON structure and required fields
    - Cross-validates file counts against FILE_INVENTORY_COMPLETE.json
    - Generates validation report
    
    Inputs:
    - $RepoRoot - Repository root path (auto-detected)
    
    Outputs:
    - Validation report JSON
    
    Micro-Tasks:
    - MT-1.1.2.1: Validate analysis report structure
    - MT-1.1.2.2: Cross-validate counts against existing inventory
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot
)

# Auto-detect repo root if not provided
if (-not $RepoRoot) {
    $ScriptDir = Split-Path -Parent $PSScriptRoot
    $RepoRoot = (Resolve-Path (Join-Path $ScriptDir ".." ".." "..")).Path
}

$RegistryRoot = Join-Path $RepoRoot "registry"
$OrchestratorRegistryDir = Join-Path $RegistryRoot "orchestrator"
$ReportsDir = Join-Path $OrchestratorRegistryDir "reports"

$analysisReportPath = Join-Path $ReportsDir "phase-1-task-1.1-full-root-analysis.json"
$inventoryPath = Join-Path $RegistryRoot "FILE_INVENTORY_COMPLETE.json"

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " ✅ PHASE_1: Validate Analysis Results" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$results = @{
    phase = "PHASE_1_REALITY_SCAN"
    task = "Task_1.1.2_Validate_Analysis_Results"
    executedAt = (Get-Date).ToString("o")
    microTasks = @{}
    overallStatus = "UNKNOWN"
    errors = @()
}

# MT-1.1.2.1: Validate analysis report structure
Write-Host "Step 1: MT-1.1.2.1 - Validate Analysis Report Structure" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$validationResult = @{
    status = "UNKNOWN"
    requiredFields = @()
    missingFields = @()
    jsonValid = $false
}

$requiredFields = @(
    "phase",
    "task",
    "executedAt",
    "analysisResult",
    "coverageResult",
    "metrics",
    "microTasks",
    "overallStatus"
)

try {
    if (-not (Test-Path $analysisReportPath)) {
        throw "Analysis report not found: $analysisReportPath"
    }
    
    Write-Host "  Reading analysis report..." -ForegroundColor Cyan
    $reportContent = Get-Content $analysisReportPath -Raw
    $report = $reportContent | ConvertFrom-Json
    
    # Validate JSON structure
    $validationResult.jsonValid = $true
    Write-Host "  ✅ JSON is valid" -ForegroundColor Green
    
    # Check required fields
    foreach ($field in $requiredFields) {
        if ($report.PSObject.Properties.Name -contains $field) {
            $validationResult.requiredFields += $field
        } else {
            $validationResult.missingFields += $field
        }
    }
    
    if ($validationResult.missingFields.Count -eq 0) {
        $validationResult.status = "PASS"
        Write-Host "  ✅ All required fields present" -ForegroundColor Green
        Write-Host "  Required fields found: $($validationResult.requiredFields.Count)/$($requiredFields.Count)" -ForegroundColor Gray
    } else {
        $validationResult.status = "FAIL"
        Write-Host "  ❌ Missing required fields: $($validationResult.missingFields -join ', ')" -ForegroundColor Red
    }
    
    $results.microTasks["MT-1.1.2.1"] = $validationResult
} catch {
    Write-Host "  ❌ Validation failed: $_" -ForegroundColor Red
    $results.errors += "Structure validation error: $_"
    $validationResult.status = "FAIL"
    $validationResult.error = $_.ToString()
    $results.microTasks["MT-1.1.2.1"] = $validationResult
}

# MT-1.1.2.2: Cross-validate counts against existing inventory
Write-Host ""
Write-Host "Step 2: MT-1.1.2.2 - Cross-validate Counts Against Inventory" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$crossValidationResult = @{
    status = "UNKNOWN"
    inventoryFileCount = 0
    analysisFileCount = 0
    difference = 0
    differencePercent = 0
    withinMargin = $false
    margin = 5
}

try {
    # Read inventory
    if (-not (Test-Path $inventoryPath)) {
        throw "Inventory file not found: $inventoryPath"
    }
    
    Write-Host "  Reading inventory file..." -ForegroundColor Cyan
    $inventory = Get-Content $inventoryPath -Raw | ConvertFrom-Json
    $crossValidationResult.inventoryFileCount = if ($inventory.files) { $inventory.files.Count } else { 0 }
    Write-Host "  Inventory file count: $($crossValidationResult.inventoryFileCount)" -ForegroundColor Gray
    
    # Read analysis report
    if (-not $report) {
        $report = Get-Content $analysisReportPath -Raw | ConvertFrom-Json
    }
    
    $crossValidationResult.analysisFileCount = if ($report.metrics.totalFiles) { $report.metrics.totalFiles } else { 0 }
    Write-Host "  Analysis file count: $($crossValidationResult.analysisFileCount)" -ForegroundColor Gray
    
    # Calculate difference
    $crossValidationResult.difference = [Math]::Abs($crossValidationResult.inventoryFileCount - $crossValidationResult.analysisFileCount)
    if ($crossValidationResult.inventoryFileCount -gt 0) {
        $crossValidationResult.differencePercent = [Math]::Round(($crossValidationResult.difference / $crossValidationResult.inventoryFileCount) * 100, 2)
    }
    
    # Check if within margin (≤5%)
    $crossValidationResult.withinMargin = $crossValidationResult.differencePercent -le $crossValidationResult.margin
    
    if ($crossValidationResult.withinMargin) {
        $crossValidationResult.status = "PASS"
        Write-Host "  ✅ Counts match within margin ($($crossValidationResult.margin)%)" -ForegroundColor Green
        Write-Host "  Difference: $($crossValidationResult.difference) files ($($crossValidationResult.differencePercent)%)" -ForegroundColor Gray
    } else {
        $crossValidationResult.status = "FAIL"
        Write-Host "  ❌ Counts do not match within margin" -ForegroundColor Red
        Write-Host "  Difference: $($crossValidationResult.difference) files ($($crossValidationResult.differencePercent)%)" -ForegroundColor Red
    }
    
    $results.microTasks["MT-1.1.2.2"] = $crossValidationResult
} catch {
    Write-Host "  ❌ Cross-validation failed: $_" -ForegroundColor Red
    $results.errors += "Cross-validation error: $_"
    $crossValidationResult.status = "FAIL"
    $crossValidationResult.error = $_.ToString()
    $results.microTasks["MT-1.1.2.2"] = $crossValidationResult
}

# Determine overall status
if ($results.errors.Count -eq 0 -and 
    $results.microTasks["MT-1.1.2.1"].status -eq "PASS" -and
    $results.microTasks["MT-1.1.2.2"].status -eq "PASS") {
    $results.overallStatus = "PASS"
} else {
    $results.overallStatus = "FAIL"
}

# Save validation report
$validationReportPath = Join-Path $ReportsDir "phase-1-task-1.1.2-validation.json"
$results | ConvertTo-Json -Depth 10 | Out-File -FilePath $validationReportPath -Encoding UTF8 -Force

# Final summary
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " 📊 Validation Summary" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "Overall Status: $($results.overallStatus)" -ForegroundColor $(if ($results.overallStatus -eq "PASS") { "Green" } else { "Red" })
Write-Host ""
Write-Host "Micro-Tasks:" -ForegroundColor Yellow
foreach ($mt in $results.microTasks.Keys) {
    $status = $results.microTasks[$mt].status
    $color = if ($status -eq "PASS") { "Green" } else { "Red" }
    Write-Host "  $mt : $status" -ForegroundColor $color
}
Write-Host ""
Write-Host "Report saved: $validationReportPath" -ForegroundColor Cyan
Write-Host ""

if ($results.overallStatus -eq "PASS") {
    Write-Host "✅ All validation tasks completed successfully!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "❌ Some validation tasks failed." -ForegroundColor Red
    exit 1
}

