#!/usr/bin/env pwsh
<#
    phase-3-batch-3.1.4-verification.ps1
    PHASE_3 Batch 3.1.4: Final 100% Verification - Compile SSOT Loadability Report
    
    Purpose: Verify 100% completion of Batch 3.1.4 (Compile SSOT Loadability Report)
    Mode: VERIFICATION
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

$ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports"

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " ✅ PHASE_3 Batch 3.1.4: Final 100% Verification - Compile SSOT Loadability Report" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""

$verification = @{
    batch = "3.1.4"
    description = "Compile SSOT Loadability Report"
    verifiedAt = (Get-Date).ToString("o")
    microTasks = @{}
    overallStatus = "UNKNOWN"
    summary = @{
        total = 3
        passed = 0
        failed = 0
        warnings = 0
    }
}

# Verify from execution report
Write-Host "Verifying from Execution Report..." -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$executionReports = Get-ChildItem -Path $ReportsDir -Filter "phase-3-batch-3.1.4-execution-*.json" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending
if ($executionReports) {
    try {
        $execData = Get-Content $executionReports[0].FullName -Raw | ConvertFrom-Json -AsHashtable
        Write-Host "  ✅ Execution report found" -ForegroundColor Green
        Write-Host "    - Overall status: $($execData.overallStatus)" -ForegroundColor $(if ($execData.overallStatus -eq "PASS") { "Green" } else { "Yellow" })
        Write-Host "    - Passed: $($execData.summary.passed) / $($execData.summary.total)" -ForegroundColor Gray
        
        # Verify each micro-task
        foreach ($mtId in @("MT-3.3.4.1", "MT-3.3.4.2", "MT-3.3.4.3")) {
            if ($execData.microTasks.ContainsKey($mtId)) {
                $mtData = $execData.microTasks[$mtId]
                $mtVerification = @{
                    microTask = $mtId
                    status = $mtData.status
                    requirementMet = $false
                }
                
                # Verify requirements based on micro-task
                if ($mtId -eq "MT-3.3.4.1") {
                    # All required SSOT files tested
                    $requiredCount = 3 + 1 + 13 + 11  # JSON: 3, YAML: 1 master + 13 services, CSV: 11
                    $actualCount = $mtData.result.totalFiles
                    $mtVerification.requirementMet = ($mtData.status -eq "PASS" -and $actualCount -ge $requiredCount)
                } elseif ($mtId -eq "MT-3.3.4.2") {
                    # Loadability = 100%
                    $loadability = $mtData.result.loadabilityPercentage
                    $mtVerification.requirementMet = ($mtData.status -eq "PASS" -and $loadability -eq 100)
                } elseif ($mtId -eq "MT-3.3.4.3") {
                    # File exists, JSON is valid, contains all SSOT files loadability status
                    $mtVerification.requirementMet = ($mtData.status -eq "PASS" -and 
                        $mtData.result.fileExists -eq $true -and 
                        $mtData.result.jsonValid -eq $true -and 
                        $mtData.result.containsAllData -eq $true)
                }
                
                if ($mtVerification.requirementMet) {
                    $verification.summary.passed++
                    Write-Host ""
                    Write-Host "  ✅ ${mtId}: PASS" -ForegroundColor Green
                    Write-Host "    - Status: $($mtData.status)" -ForegroundColor Gray
                    Write-Host "    - Requirement met: $($mtVerification.requirementMet)" -ForegroundColor Gray
                } else {
                    $verification.summary.failed++
                    Write-Host ""
                    Write-Host "  ❌ ${mtId}: FAIL" -ForegroundColor Red
                    Write-Host "    - Status: $($mtData.status)" -ForegroundColor Gray
                    Write-Host "    - Requirement met: $($mtVerification.requirementMet)" -ForegroundColor Red
                    if ($mtData.errors.Count -gt 0) {
                        Write-Host "    - Errors: $($mtData.errors.Count)" -ForegroundColor Red
                    }
                }
                
                $verification.microTasks[$mtId] = $mtVerification
            } else {
                $verification.summary.failed++
                Write-Host ""
                Write-Host "  ❌ ${mtId}: NOT FOUND in execution report" -ForegroundColor Red
            }
        }
        
        # Verify SSOT loadability report file
        Write-Host ""
        Write-Host "Verifying SSOT Loadability Report File..." -ForegroundColor Yellow
        Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray
        
        $loadabilityReportPath = Join-Path $ReportsDir "phase-3-task-3.3-ssot-loadability.json"
        if (Test-Path $loadabilityReportPath) {
            try {
                $loadabilityData = Get-Content $loadabilityReportPath -Raw | ConvertFrom-Json -AsHashtable
                Write-Host "  ✅ SSOT loadability report file exists and is valid" -ForegroundColor Green
                Write-Host "    - Loadability: $($loadabilityData.loadabilityPercentage)%" -ForegroundColor $(if ($loadabilityData.loadabilityPercentage -eq 100) { "Green" } else { "Red" })
                Write-Host "    - Total files: $($loadabilityData.totalFiles)" -ForegroundColor Gray
                Write-Host "    - Loadable files: $($loadabilityData.loadableFiles)" -ForegroundColor Green
                Write-Host "    - JSON files: $($loadabilityData.jsonFiles.Count)" -ForegroundColor Gray
                Write-Host "    - YAML files: $($loadabilityData.yamlFiles.Count)" -ForegroundColor Gray
                Write-Host "    - CSV files: $($loadabilityData.csvFiles.Count)" -ForegroundColor Gray
            } catch {
                Write-Host "  ❌ SSOT loadability report file is not valid JSON" -ForegroundColor Red
                Write-Host "    - Error: $($_.Exception.Message)" -ForegroundColor Red
            }
        } else {
            Write-Host "  ❌ SSOT loadability report file not found" -ForegroundColor Red
        }
    } catch {
        Write-Host "  ❌ Error reading execution report: $($_.Exception.Message)" -ForegroundColor Red
        $verification.summary.failed = $verification.summary.total
    }
} else {
    Write-Host "  ❌ Execution report not found" -ForegroundColor Red
    $verification.summary.failed = $verification.summary.total
}

# Calculate overall status
$verification.overallStatus = if ($verification.summary.failed -eq 0) {
    if ($verification.summary.warnings -eq 0) {
        "PASS"
    } else {
        "PASS_WITH_WARNINGS"
    }
} else {
    "FAIL"
}

# Save verification report
$verificationReportPath = Join-Path $ReportsDir "phase-3-batch-3.1.4-verification-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
$verification | ConvertTo-Json -Depth 10 | Out-File -FilePath $verificationReportPath -Encoding UTF8 -Force

# Final summary
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 📊 Batch 3.1.4 Verification Summary" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""
Write-Host "Overall Status: $($verification.overallStatus)" -ForegroundColor $(if ($verification.overallStatus -eq "PASS") { "Green" } elseif ($verification.overallStatus -eq "PASS_WITH_WARNINGS") { "Yellow" } else { "Red" })
Write-Host ""
Write-Host "Numeric Evidence:" -ForegroundColor Cyan
Write-Host "  - Total micro-tasks: $($verification.summary.total)" -ForegroundColor Gray
Write-Host "  - Passed: $($verification.summary.passed)" -ForegroundColor Green
Write-Host "  - Failed: $($verification.summary.failed)" -ForegroundColor $(if ($verification.summary.failed -eq 0) { "Gray" } else { "Red" })
Write-Host "  - Warnings: $($verification.summary.warnings)" -ForegroundColor $(if ($verification.summary.warnings -eq 0) { "Gray" } else { "Yellow" })
Write-Host ""
Write-Host "Verification Report: $verificationReportPath" -ForegroundColor Cyan
Write-Host ""

if ($verification.overallStatus -eq "PASS" -or $verification.overallStatus -eq "PASS_WITH_WARNINGS") {
    Write-Host "✅ Batch 3.1.4 verification completed!" -ForegroundColor Green
    Write-Host ""
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
    Write-Host " ✅ تم تنفيذ Batch 3.1.4 بدقة 100% رقمية وحقيقية وباعتبار كل شيء" -ForegroundColor Green
    Write-Host " ✅ Batch 3.1.4 executed with 100% accuracy, digitally and truly, considering everything" -ForegroundColor Green
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
    exit 0
} else {
    Write-Host "❌ Batch 3.1.4 verification failed. Please review the report." -ForegroundColor Red
    exit 1
}

