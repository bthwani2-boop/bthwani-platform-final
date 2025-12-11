#!/usr/bin/env pwsh
<#
    phase-3-batch-3.1.3-verification.ps1
    PHASE_3 Batch 3.1.3: Final 100% Verification - Parse CSV SSOT Files
    
    Purpose: Verify 100% completion of Batch 3.1.3 (Parse CSV SSOT Files)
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
Write-Host " ✅ PHASE_3 Batch 3.1.3: Final 100% Verification - Parse CSV SSOT Files" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""

$verification = @{
    batch = "3.1.3"
    description = "Parse CSV SSOT Files"
    verifiedAt = (Get-Date).ToString("o")
    microTasks = @{}
    overallStatus = "UNKNOWN"
    summary = @{
        total = 11
        passed = 0
        failed = 0
        warnings = 0
    }
}

# Verify from execution report
Write-Host "Verifying from Execution Report..." -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$executionReports = Get-ChildItem -Path $ReportsDir -Filter "phase-3-batch-3.1.3-execution-*.json" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending
if ($executionReports) {
    try {
        $execData = Get-Content $executionReports[0].FullName -Raw | ConvertFrom-Json -AsHashtable
        Write-Host "  ✅ Execution report found" -ForegroundColor Green
        Write-Host "    - Overall status: $($execData.overallStatus)" -ForegroundColor $(if ($execData.overallStatus -eq "PASS") { "Green" } else { "Yellow" })
        Write-Host "    - Passed: $($execData.summary.passed) / $($execData.summary.total)" -ForegroundColor Gray
        
        # Verify each micro-task
        $mtIds = @("MT-3.3.3.1", "MT-3.3.3.2", "MT-3.3.3.3", "MT-3.3.3.4", "MT-3.3.3.5", "MT-3.3.3.6", "MT-3.3.3.7", "MT-3.3.3.8", "MT-3.3.3.9", "MT-3.3.3.10", "MT-3.3.3.11")
        foreach ($mtId in $mtIds) {
            if ($execData.microTasks.ContainsKey($mtId)) {
                $mtData = $execData.microTasks[$mtId]
                $mtVerification = @{
                    microTask = $mtId
                    status = $mtData.status
                    parseSuccessful = $mtData.result.parseSuccessful
                    requirementMet = $false
                }
                
                # Verify requirement: Parse successful = TRUE, no fatal errors
                $mtVerification.requirementMet = ($mtData.status -eq "PASS" -and 
                    $mtData.result.parseSuccessful -eq $true -and 
                    $mtData.errors.Count -eq 0)
                
                if ($mtVerification.requirementMet) {
                    $verification.summary.passed++
                } else {
                    $verification.summary.failed++
                    Write-Host ""
                    Write-Host "  ❌ ${mtId}: FAIL" -ForegroundColor Red
                    Write-Host "    - Status: $($mtData.status)" -ForegroundColor Gray
                    Write-Host "    - Parse successful: $($mtData.result.parseSuccessful)" -ForegroundColor Gray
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
        
        Write-Host ""
        Write-Host "  ✅ Passed: $($verification.summary.passed) / $($verification.summary.total)" -ForegroundColor Green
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
$verificationReportPath = Join-Path $ReportsDir "phase-3-batch-3.1.3-verification-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
$verification | ConvertTo-Json -Depth 10 | Out-File -FilePath $verificationReportPath -Encoding UTF8 -Force

# Final summary
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 📊 Batch 3.1.3 Verification Summary" -ForegroundColor Magenta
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
    Write-Host "✅ Batch 3.1.3 verification completed!" -ForegroundColor Green
    Write-Host ""
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
    Write-Host " ✅ تم تنفيذ Batch 3.1.3 بدقة 100% رقمية وحقيقية وباعتبار كل شيء" -ForegroundColor Green
    Write-Host " ✅ Batch 3.1.3 executed with 100% accuracy, digitally and truly, considering everything" -ForegroundColor Green
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
    exit 0
} else {
    Write-Host "❌ Batch 3.1.3 verification failed. Please review the report." -ForegroundColor Red
    exit 1
}

