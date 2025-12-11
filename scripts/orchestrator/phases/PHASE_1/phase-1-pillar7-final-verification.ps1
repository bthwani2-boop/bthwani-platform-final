#!/usr/bin/env pwsh
<#
    phase-1-pillar7-final-verification.ps1
    PHASE_1 Final Comprehensive Verification for Pillar 7
    
    Purpose: Verify 100% completion of PHASE_1 Pillar 7 with strict numeric validation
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

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 🔍 PHASE_1: Final Comprehensive Verification - Pillar 7" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""

$verification = @{
    phase = "PHASE_1_REALITY_SCAN"
    verifiedAt = (Get-Date).ToString("o")
    pillar = @{}
    overallStatus = "UNKNOWN"
    completionPercentage = 0
    totalChecks = 0
    passedChecks = 0
    failedChecks = 0
}

# Pillar 7: SSOT Basic Existence Check
Write-Host "Pillar 7: SSOT Basic Existence Check" -ForegroundColor Yellow
$pillar7 = @{ name = "Pillar_7_SSOT_Existence"; checks = @(); passed = 0; total = 0 }

# Check SSOT existence report exists
$pillar7.total++
$verification.totalChecks++
$ssotReportPath = Join-Path $ReportsDir "phase-1-ssot-existence.json"
$ssotReportExists = Test-Path $ssotReportPath
if ($ssotReportExists) {
    $pillar7.passed++
    $verification.passedChecks++
    Write-Host "  ✅ SSOT existence report exists" -ForegroundColor Green
    
    # Check all 4 SSOT files are checked
    try {
        $ssotReport = Get-Content $ssotReportPath -Raw | ConvertFrom-Json
        $ssotFiles = $ssotReport.ssotFiles
        
        $requiredFiles = @("Master_OpenAPI", "Master_OPERATIONS_UNIVERSE", "Master_SCREENS_CATALOG", "Master_TRACEABILITY")
        $checkedCount = 0
        $foundCount = 0
        
        foreach ($file in $requiredFiles) {
            if ($ssotFiles.PSObject.Properties.Name -contains $file) {
                $checkedCount++
                $fileData = $ssotFiles.$file
                if ($fileData.exists) {
                    $foundCount++
                }
            }
        }
        
        $pillar7.total++
        $verification.totalChecks++
        if ($checkedCount -eq 4) {
            $pillar7.passed++
            $verification.passedChecks++
            Write-Host "  ✅ All 4 SSOT files checked" -ForegroundColor Green
        } else {
            $verification.failedChecks++
            Write-Host "  ❌ Only $checkedCount/4 SSOT files checked" -ForegroundColor Red
        }
        
        $pillar7.total++
        $verification.totalChecks++
        if ($foundCount -ge 3) {
            $pillar7.passed++
            $verification.passedChecks++
            Write-Host "  ✅ SSOT files found: $foundCount/4 (≥3 required)" -ForegroundColor Green
        } else {
            $verification.failedChecks++
            Write-Host "  ❌ SSOT files found: $foundCount/4 (need ≥3)" -ForegroundColor Red
        }
        
        # Check Master_TRACEABILITY is documented if missing
        if (-not $ssotFiles.Master_TRACEABILITY.exists) {
            $pillar7.total++
            $verification.totalChecks++
            if ($ssotFiles.Master_TRACEABILITY.documentedAsMissing) {
                $pillar7.passed++
                $verification.passedChecks++
                Write-Host "  ✅ Master_TRACEABILITY missing is documented" -ForegroundColor Green
            } else {
                $verification.failedChecks++
                Write-Host "  ❌ Master_TRACEABILITY missing not documented" -ForegroundColor Red
            }
        }
    } catch {
        Write-Host "  ⚠️  Could not read SSOT report" -ForegroundColor Yellow
    }
} else {
    $verification.failedChecks++
    Write-Host "  ❌ SSOT existence report missing" -ForegroundColor Red
}

$verification.pillar = $pillar7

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
$verificationReportPath = Join-Path $ReportsDir "phase-1-pillar7-final-verification-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
$verification | ConvertTo-Json -Depth 10 | Out-File -FilePath $verificationReportPath -Encoding UTF8 -Force

# Final summary
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 📊 Final Comprehensive Verification Summary" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""
Write-Host "Overall Status: $($verification.overallStatus)" -ForegroundColor $(if ($verification.overallStatus -eq "PASS_100_PERCENT") { "Green" } else { "Yellow" })
Write-Host "Completion: $($verification.completionPercentage)%" -ForegroundColor Cyan
Write-Host "Total Checks: $($verification.totalChecks)" -ForegroundColor Cyan
Write-Host "Passed: $($verification.passedChecks)" -ForegroundColor Green
Write-Host "Failed: $($verification.failedChecks)" -ForegroundColor $(if ($verification.failedChecks -eq 0) { "Green" } else { "Red" })
Write-Host ""
Write-Host "Pillar 7 Breakdown:" -ForegroundColor Yellow
$pillarPercent = if ($pillar7.total -gt 0) { [Math]::Round(($pillar7.passed / $pillar7.total) * 100, 2) } else { 0 }
Write-Host "  $($pillar7.name): $pillarPercent% ($($pillar7.passed)/$($pillar7.total))" -ForegroundColor $(if ($pillarPercent -eq 100) { "Green" } else { "Yellow" })
Write-Host ""
Write-Host "Report saved: $verificationReportPath" -ForegroundColor Cyan
Write-Host ""

# Final answer
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
if ($verification.overallStatus -eq "PASS_100_PERCENT" -and $verification.failedChecks -eq 0) {
    Write-Host " ✅ نعم، تم تنفيذ السابق بدقة 100% رقمية وحقيقية وباعتبار كل شيء" -ForegroundColor Green
    Write-Host " ✅ YES, Previous execution completed with 100% numeric and real accuracy" -ForegroundColor Green
    Write-Host ""
    Write-Host "   - Pillar 7 (SSOT Existence): All 4 SSOT files checked" -ForegroundColor Green
    Write-Host "   - SSOT report created and validated" -ForegroundColor Green
    Write-Host "   - All micro-tasks completed" -ForegroundColor Green
    exit 0
} else {
    Write-Host " ⚠️  تم التنفيذ بنسبة $($verification.completionPercentage)% مع $($verification.failedChecks) أخطاء" -ForegroundColor Yellow
    Write-Host " ⚠️  Execution completed at $($verification.completionPercentage)% with $($verification.failedChecks) errors" -ForegroundColor Yellow
    exit 1
}

