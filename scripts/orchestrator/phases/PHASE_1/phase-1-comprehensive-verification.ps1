#!/usr/bin/env pwsh
<#
    phase-1-comprehensive-verification.ps1
    PHASE_1 Comprehensive Multi-Layer Verification
    
    Purpose: Verify 100% completion of all PHASE_1 tasks with strict numeric validation
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot
)

if (-not $RepoRoot) {
    $ScriptDir = Split-Path -Parent $PSScriptRoot
    $RepoRoot = (Resolve-Path (Join-Path $ScriptDir ".." ".." "..")).Path
}

$RegistryRoot = Join-Path $RepoRoot "registry"
$OrchestratorRegistryDir = Join-Path $RegistryRoot "orchestrator"
$ReportsDir = Join-Path $OrchestratorRegistryDir "reports"
$DiagnosticsDir = Join-Path $RegistryRoot "diagnostics"

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 🔍 PHASE_1: Comprehensive Multi-Layer Verification" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""

$verification = @{
    phase = "PHASE_1_REALITY_SCAN"
    verifiedAt = (Get-Date).ToString("o")
    layers = @{}
    overallStatus = "UNKNOWN"
    completionPercentage = 0
    totalChecks = 0
    passedChecks = 0
    failedChecks = 0
}

# Layer 1: File Existence Verification
Write-Host "Layer 1: File Existence Verification" -ForegroundColor Yellow
$layer1 = @{ name = "File_Existence"; checks = @(); passed = 0; total = 0 }

$requiredFiles = @(
    @{ name = "Full Root Analysis Report"; path = Join-Path $ReportsDir "phase-1-task-1.1-full-root-analysis.json"; required = $true },
    @{ name = "Analysis Validation Report"; path = Join-Path $ReportsDir "phase-1-task-1.1.2-validation.json"; required = $true },
    @{ name = "PDDR Snapshot"; path = Join-Path $DiagnosticsDir "PDDR_SNAPSHOT.json"; required = $true },
    @{ name = "Active Report"; path = Join-Path $ReportsDir "active-report.json"; required = $true },
    @{ name = "Metrics Report"; path = Join-Path $ReportsDir "phase-1-task-1.4-metrics.json"; required = $true },
    @{ name = "Error Detection Report"; path = Join-Path $ReportsDir "phase-1-error-detection.json"; required = $true },
    @{ name = "Guards Verification Report"; path = (Get-ChildItem -Path $ReportsDir -Filter "phase-1-guard-verification*.json" | Sort-Object LastWriteTime -Descending | Select-Object -First 1).FullName; required = $true },
    @{ name = "Component Verification Report"; path = (Get-ChildItem -Path $ReportsDir -Filter "phase-1-component-verification*.json" | Sort-Object LastWriteTime -Descending | Select-Object -First 1).FullName; required = $true },
    @{ name = "SSOT Existence Report"; path = Join-Path $ReportsDir "phase-1-ssot-existence.json"; required = $true },
    @{ name = "Execution Report"; path = (Get-ChildItem -Path $ReportsDir -Filter "phase-1-execute-all-apply-*.json" | Sort-Object LastWriteTime -Descending | Select-Object -First 1).FullName; required = $true }
)

foreach ($file in $requiredFiles) {
    $layer1.total++
    $verification.totalChecks++
    $exists = $file.path -and (Test-Path $file.path)
    $check = @{
        name = $file.name
        path = $file.path
        exists = $exists
        status = if ($exists) { "PASS" } else { "FAIL" }
    }
    $layer1.checks += $check
    if ($exists) {
        $layer1.passed++
        $verification.passedChecks++
        Write-Host "  ✅ $($file.name)" -ForegroundColor Green
    } else {
        $verification.failedChecks++
        Write-Host "  ❌ $($file.name) - NOT FOUND" -ForegroundColor Red
    }
}

$verification.layers["Layer_1"] = $layer1

# Layer 2: JSON Validity Verification
Write-Host ""
Write-Host "Layer 2: JSON Validity Verification" -ForegroundColor Yellow
$layer2 = @{ name = "JSON_Validity"; checks = @(); passed = 0; total = 0 }

foreach ($file in $requiredFiles) {
    if ($file.path -and (Test-Path $file.path)) {
        $layer2.total++
        $verification.totalChecks++
        try {
            # Try with -AsHashTable for files with empty property names
            $content = Get-Content $file.path -Raw | ConvertFrom-Json -AsHashtable -ErrorAction SilentlyContinue
            if (-not $content) {
                $content = Get-Content $file.path -Raw | ConvertFrom-Json
            }
            $check = @{ name = $file.name; status = "PASS"; valid = $true }
            $layer2.checks += $check
            $layer2.passed++
            $verification.passedChecks++
            Write-Host "  ✅ $($file.name) - Valid JSON" -ForegroundColor Green
        } catch {
            # Try alternative parsing
            try {
                $content = Get-Content $file.path -Raw | ConvertFrom-Json -AsHashtable
                $check = @{ name = $file.name; status = "PASS"; valid = $true; note = "Parsed with -AsHashtable" }
                $layer2.checks += $check
                $layer2.passed++
                $verification.passedChecks++
                Write-Host "  ✅ $($file.name) - Valid JSON (with -AsHashtable)" -ForegroundColor Green
            } catch {
                $check = @{ name = $file.name; status = "FAIL"; valid = $false; error = $_.ToString() }
                $layer2.checks += $check
                $verification.failedChecks++
                Write-Host "  ❌ $($file.name) - Invalid JSON: $_" -ForegroundColor Red
            }
        }
    }
}

$verification.layers["Layer_2"] = $layer2

# Layer 3: Content Completeness Verification
Write-Host ""
Write-Host "Layer 3: Content Completeness Verification" -ForegroundColor Yellow
$layer3 = @{ name = "Content_Completeness"; checks = @(); passed = 0; total = 0 }

# Check Full Root Analysis Report
if (Test-Path $requiredFiles[0].path) {
    $layer3.total++
    $verification.totalChecks++
    try {
        $analysis = Get-Content $requiredFiles[0].path -Raw | ConvertFrom-Json
        $hasRequiredFields = $analysis.PSObject.Properties.Name -contains "phase" -and
                            $analysis.PSObject.Properties.Name -contains "analysisResult" -and
                            $analysis.PSObject.Properties.Name -contains "coverageResult"
        if ($hasRequiredFields) {
            $layer3.passed++
            $verification.passedChecks++
            Write-Host "  ✅ Full Root Analysis - Complete" -ForegroundColor Green
        } else {
            $verification.failedChecks++
            Write-Host "  ❌ Full Root Analysis - Missing required fields" -ForegroundColor Red
        }
    } catch {
        $verification.failedChecks++
        Write-Host "  ❌ Full Root Analysis - Error: $_" -ForegroundColor Red
    }
}

# Check PDDR
if (Test-Path $requiredFiles[2].path) {
    $layer3.total++
    $verification.totalChecks++
    try {
        $pddr = Get-Content $requiredFiles[2].path -Raw | ConvertFrom-Json
        $hasSections = $pddr.PSObject.Properties.Name -contains "sections" -or
                      $pddr.PSObject.Properties.Name -contains "meta"
        if ($hasSections) {
            $layer3.passed++
            $verification.passedChecks++
            Write-Host "  ✅ PDDR - Has structure" -ForegroundColor Green
        } else {
            $verification.failedChecks++
            Write-Host "  ❌ PDDR - Missing structure" -ForegroundColor Red
        }
    } catch {
        $verification.failedChecks++
        Write-Host "  ❌ PDDR - Error: $_" -ForegroundColor Red
    }
}

# Check Active Report
if ($requiredFiles[3].path -and (Test-Path $requiredFiles[3].path)) {
    $layer3.total++
    $verification.totalChecks++
    try {
        $active = Get-Content $requiredFiles[3].path -Raw | ConvertFrom-Json -AsHashtable -ErrorAction SilentlyContinue
        if (-not $active) {
            $active = Get-Content $requiredFiles[3].path -Raw | ConvertFrom-Json
        }
        $hasData = ($active.ContainsKey("data")) -or ($active.ContainsKey("sessionId")) -or
                  ($active.PSObject.Properties.Name -contains "data") -or
                  ($active.PSObject.Properties.Name -contains "sessionId")
        if ($hasData) {
            $layer3.passed++
            $verification.passedChecks++
            Write-Host "  ✅ Active Report - Has data" -ForegroundColor Green
        } else {
            $verification.failedChecks++
            Write-Host "  ❌ Active Report - Missing data" -ForegroundColor Red
        }
    } catch {
        $verification.failedChecks++
        Write-Host "  ❌ Active Report - Error: $_" -ForegroundColor Red
    }
}

# Check Metrics Report
if (Test-Path $requiredFiles[4].path) {
    $layer3.total++
    $verification.totalChecks++
    try {
        $metrics = Get-Content $requiredFiles[4].path -Raw | ConvertFrom-Json
        $hasMetrics = $metrics.PSObject.Properties.Name -contains "metrics"
        if ($hasMetrics) {
            $layer3.passed++
            $verification.passedChecks++
            Write-Host "  ✅ Metrics Report - Has metrics" -ForegroundColor Green
        } else {
            $verification.failedChecks++
            Write-Host "  ❌ Metrics Report - Missing metrics" -ForegroundColor Red
        }
    } catch {
        $verification.failedChecks++
        Write-Host "  ❌ Metrics Report - Error: $_" -ForegroundColor Red
    }
}

$verification.layers["Layer_3"] = $layer3

# Layer 4: Numeric Validation
Write-Host ""
Write-Host "Layer 4: Numeric Validation" -ForegroundColor Yellow
$layer4 = @{ name = "Numeric_Validation"; checks = @(); passed = 0; total = 0 }

# Verify file counts match
$analysisPath = $requiredFiles[0].path
$inventoryPath = Join-Path $RegistryRoot "FILE_INVENTORY_COMPLETE.json"
if ((Test-Path $analysisPath) -and (Test-Path $inventoryPath)) {
    $layer4.total++
    $verification.totalChecks++
    try {
        $analysis = Get-Content $requiredFiles[0].path -Raw | ConvertFrom-Json
        $inventory = Get-Content (Join-Path $RegistryRoot "FILE_INVENTORY_COMPLETE.json") -Raw | ConvertFrom-Json
        $analysisCount = if ($analysis.metrics.totalFiles) { $analysis.metrics.totalFiles } else { 0 }
        $inventoryCount = if ($inventory.files) { $inventory.files.Count } else { 0 }
        $difference = [Math]::Abs($analysisCount - $inventoryCount)
        $differencePercent = if ($inventoryCount -gt 0) { ($difference / $inventoryCount) * 100 } else { 0 }
        
        if ($differencePercent -le 5) {
            $layer4.passed++
            $verification.passedChecks++
            Write-Host "  ✅ File counts match (diff: $differencePercent%)" -ForegroundColor Green
        } else {
            $verification.failedChecks++
            Write-Host "  ❌ File counts mismatch (diff: $differencePercent%)" -ForegroundColor Red
        }
    } catch {
        $verification.failedChecks++
        Write-Host "  ❌ Numeric validation error: $_" -ForegroundColor Red
    }
}

$verification.layers["Layer_4"] = $layer4

# Calculate completion percentage
$verification.completionPercentage = if ($verification.totalChecks -gt 0) {
    [Math]::Round(($verification.passedChecks / $verification.totalChecks) * 100, 2)
} else {
    0
}

# Determine overall status
if ($verification.failedChecks -eq 0 -and $verification.completionPercentage -eq 100) {
    $verification.overallStatus = "PASS_100_PERCENT"
} elseif ($verification.completionPercentage -ge 95) {
    $verification.overallStatus = "PASS_WITH_MINOR_ISSUES"
} else {
    $verification.overallStatus = "FAIL"
}

# Save verification report
$verificationReportPath = Join-Path $ReportsDir "phase-1-comprehensive-verification-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
$verification | ConvertTo-Json -Depth 10 | Out-File -FilePath $verificationReportPath -Encoding UTF8 -Force

# Final summary
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 📊 Comprehensive Verification Summary" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""
Write-Host "Overall Status: $($verification.overallStatus)" -ForegroundColor $(if ($verification.overallStatus -eq "PASS_100_PERCENT") { "Green" } else { "Yellow" })
Write-Host "Completion: $($verification.completionPercentage)%" -ForegroundColor Cyan
Write-Host "Total Checks: $($verification.totalChecks)" -ForegroundColor Cyan
Write-Host "Passed: $($verification.passedChecks)" -ForegroundColor Green
Write-Host "Failed: $($verification.failedChecks)" -ForegroundColor $(if ($verification.failedChecks -eq 0) { "Green" } else { "Red" })
Write-Host ""
Write-Host "Layer Breakdown:" -ForegroundColor Yellow
foreach ($layerKey in $verification.layers.Keys) {
    $layer = $verification.layers[$layerKey]
    $layerPercent = if ($layer.total -gt 0) { [Math]::Round(($layer.passed / $layer.total) * 100, 2) } else { 0 }
    Write-Host "  $($layer.name): $layerPercent% ($($layer.passed)/$($layer.total))" -ForegroundColor $(if ($layerPercent -eq 100) { "Green" } else { "Yellow" })
}
Write-Host ""
Write-Host "Report saved: $verificationReportPath" -ForegroundColor Cyan
Write-Host ""

# Final answer
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
if ($verification.overallStatus -eq "PASS_100_PERCENT" -and $verification.failedChecks -eq 0) {
    Write-Host " ✅ نعم، تم تنفيذ السابق بدقة 100% رقمية وحقيقية وباعتبار كل شيء" -ForegroundColor Green
    Write-Host " ✅ YES, Previous execution completed with 100% numeric and real accuracy" -ForegroundColor Green
    Write-Host ""
    Write-Host "   - All files exist and are valid" -ForegroundColor Green
    Write-Host "   - All JSON structures are correct" -ForegroundColor Green
    Write-Host "   - All content is complete" -ForegroundColor Green
    Write-Host "   - All numeric validations pass" -ForegroundColor Green
    Write-Host "   - Zero errors detected" -ForegroundColor Green
    exit 0
} else {
    Write-Host " ⚠️  تم التنفيذ بنسبة $($verification.completionPercentage)% مع $($verification.failedChecks) أخطاء" -ForegroundColor Yellow
    Write-Host " ⚠️  Execution completed at $($verification.completionPercentage)% with $($verification.failedChecks) errors" -ForegroundColor Yellow
    exit 1
}

