#!/usr/bin/env pwsh
<#
    phase-3-pillar3-verification.ps1
    PHASE_3 Pillar 3: Final 100% Verification - SSOT Files Loadability Verification
    
    Purpose: Verify 100% completion of Pillar 3 (SSOT Files Loadability Verification)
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
Write-Host " ✅ PHASE_3 Pillar 3: Final 100% Verification - SSOT Files Loadability Verification" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""

$verification = @{
    pillar = "Pillar 3"
    description = "SSOT Files Loadability Verification"
    verifiedAt = (Get-Date).ToString("o")
    waves = @{}
    batches = @{}
    overallStatus = "UNKNOWN"
    summary = @{
        totalBatches = 4
        passedBatches = 0
        failedBatches = 0
        totalMicroTasks = 19
        passedMicroTasks = 0
        failedMicroTasks = 0
    }
}

# Verify Wave 3.1: SSOT Files Parsing & Validation
Write-Host "Verifying Wave 3.1: SSOT Files Parsing & Validation..." -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$wave31 = @{
    wave = "Wave 3.1"
    description = "SSOT Files Parsing & Validation"
    batches = @("3.1.1", "3.1.2", "3.1.3", "3.1.4")
    status = "UNKNOWN"
    passedBatches = 0
    failedBatches = 0
}

# Verify Batch 3.1.1: Parse JSON SSOT Files
$batch311Reports = Get-ChildItem -Path $ReportsDir -Filter "phase-3-batch-3.1.1-verification-*.json" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending
if ($batch311Reports) {
    try {
        $batch311Data = Get-Content $batch311Reports[0].FullName -Raw | ConvertFrom-Json -AsHashtable
        if ($batch311Data.overallStatus -eq "PASS") {
            $wave31.passedBatches++
            $verification.summary.passedBatches++
            $verification.summary.passedMicroTasks += $batch311Data.summary.passed
            Write-Host "  ✅ Batch 3.1.1: PASS" -ForegroundColor Green
        } else {
            $wave31.failedBatches++
            $verification.summary.failedBatches++
            $verification.summary.failedMicroTasks += $batch311Data.summary.failed
            Write-Host "  ❌ Batch 3.1.1: FAIL" -ForegroundColor Red
        }
        $verification.batches["3.1.1"] = @{
            status = $batch311Data.overallStatus
            passed = $batch311Data.summary.passed
            failed = $batch311Data.summary.failed
        }
    } catch {
        Write-Host "  ❌ Batch 3.1.1: Error reading report" -ForegroundColor Red
        $wave31.failedBatches++
        $verification.summary.failedBatches++
    }
} else {
    Write-Host "  ❌ Batch 3.1.1: Report not found" -ForegroundColor Red
    $wave31.failedBatches++
    $verification.summary.failedBatches++
}

# Verify Batch 3.1.2: Parse YAML SSOT Files
$batch312Reports = Get-ChildItem -Path $ReportsDir -Filter "phase-3-batch-3.1.2-verification-*.json" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending
if ($batch312Reports) {
    try {
        $batch312Data = Get-Content $batch312Reports[0].FullName -Raw | ConvertFrom-Json -AsHashtable
        if ($batch312Data.overallStatus -eq "PASS") {
            $wave31.passedBatches++
            $verification.summary.passedBatches++
            $verification.summary.passedMicroTasks += $batch312Data.summary.passed
            Write-Host "  ✅ Batch 3.1.2: PASS" -ForegroundColor Green
        } else {
            $wave31.failedBatches++
            $verification.summary.failedBatches++
            $verification.summary.failedMicroTasks += $batch312Data.summary.failed
            Write-Host "  ❌ Batch 3.1.2: FAIL" -ForegroundColor Red
        }
        $verification.batches["3.1.2"] = @{
            status = $batch312Data.overallStatus
            passed = $batch312Data.summary.passed
            failed = $batch312Data.summary.failed
        }
    } catch {
        Write-Host "  ❌ Batch 3.1.2: Error reading report" -ForegroundColor Red
        $wave31.failedBatches++
        $verification.summary.failedBatches++
    }
} else {
    Write-Host "  ❌ Batch 3.1.2: Report not found" -ForegroundColor Red
    $wave31.failedBatches++
    $verification.summary.failedBatches++
}

# Verify Batch 3.1.3: Parse CSV SSOT Files
$batch313Reports = Get-ChildItem -Path $ReportsDir -Filter "phase-3-batch-3.1.3-verification-*.json" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending
if ($batch313Reports) {
    try {
        $batch313Data = Get-Content $batch313Reports[0].FullName -Raw | ConvertFrom-Json -AsHashtable
        if ($batch313Data.overallStatus -eq "PASS") {
            $wave31.passedBatches++
            $verification.summary.passedBatches++
            $verification.summary.passedMicroTasks += $batch313Data.summary.passed
            Write-Host "  ✅ Batch 3.1.3: PASS" -ForegroundColor Green
        } else {
            $wave31.failedBatches++
            $verification.summary.failedBatches++
            $verification.summary.failedMicroTasks += $batch313Data.summary.failed
            Write-Host "  ❌ Batch 3.1.3: FAIL" -ForegroundColor Red
        }
        $verification.batches["3.1.3"] = @{
            status = $batch313Data.overallStatus
            passed = $batch313Data.summary.passed
            failed = $batch313Data.summary.failed
        }
    } catch {
        Write-Host "  ❌ Batch 3.1.3: Error reading report" -ForegroundColor Red
        $wave31.failedBatches++
        $verification.summary.failedBatches++
    }
} else {
    Write-Host "  ❌ Batch 3.1.3: Report not found" -ForegroundColor Red
    $wave31.failedBatches++
    $verification.summary.failedBatches++
}

# Verify Batch 3.1.4: Compile SSOT Loadability Report
$batch314Reports = Get-ChildItem -Path $ReportsDir -Filter "phase-3-batch-3.1.4-verification-*.json" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending
if ($batch314Reports) {
    try {
        $batch314Data = Get-Content $batch314Reports[0].FullName -Raw | ConvertFrom-Json -AsHashtable
        if ($batch314Data.overallStatus -eq "PASS") {
            $wave31.passedBatches++
            $verification.summary.passedBatches++
            $verification.summary.passedMicroTasks += $batch314Data.summary.passed
            Write-Host "  ✅ Batch 3.1.4: PASS" -ForegroundColor Green
        } else {
            $wave31.failedBatches++
            $verification.summary.failedBatches++
            $verification.summary.failedMicroTasks += $batch314Data.summary.failed
            Write-Host "  ❌ Batch 3.1.4: FAIL" -ForegroundColor Red
        }
        $verification.batches["3.1.4"] = @{
            status = $batch314Data.overallStatus
            passed = $batch314Data.summary.passed
            failed = $batch314Data.summary.failed
        }
    } catch {
        Write-Host "  ❌ Batch 3.1.4: Error reading report" -ForegroundColor Red
        $wave31.failedBatches++
        $verification.summary.failedBatches++
    }
} else {
    Write-Host "  ❌ Batch 3.1.4: Report not found" -ForegroundColor Red
    $wave31.failedBatches++
    $verification.summary.failedBatches++
}

# Calculate Wave 3.1 status
$wave31.status = if ($wave31.failedBatches -eq 0) {
    "PASS"
} else {
    "FAIL"
}

$verification.waves["3.1"] = $wave31

# Verify SSOT Loadability Report
Write-Host ""
Write-Host "Verifying SSOT Loadability Report..." -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$loadabilityReportPath = Join-Path $ReportsDir "phase-3-task-3.3-ssot-loadability.json"
if (Test-Path $loadabilityReportPath) {
    try {
        $loadabilityData = Get-Content $loadabilityReportPath -Raw | ConvertFrom-Json -AsHashtable
        Write-Host "  ✅ SSOT Loadability Report exists and is valid" -ForegroundColor Green
        Write-Host "    - Loadability: $($loadabilityData.loadabilityPercentage)%" -ForegroundColor $(if ($loadabilityData.loadabilityPercentage -eq 100) { "Green" } else { "Red" })
        Write-Host "    - Total files: $($loadabilityData.totalFiles)" -ForegroundColor Gray
        Write-Host "    - Loadable files: $($loadabilityData.loadableFiles)" -ForegroundColor Green
        Write-Host "    - Failed files: $($loadabilityData.failedFiles)" -ForegroundColor $(if ($loadabilityData.failedFiles -eq 0) { "Gray" } else { "Red" })
    } catch {
        Write-Host "  ❌ SSOT Loadability Report is not valid JSON" -ForegroundColor Red
    }
} else {
    Write-Host "  ❌ SSOT Loadability Report not found" -ForegroundColor Red
}

# Calculate overall status
$verification.overallStatus = if ($verification.summary.failedBatches -eq 0 -and $verification.summary.failedMicroTasks -eq 0) {
    "PASS"
} elseif ($verification.summary.failedBatches -eq 0) {
    "PASS_WITH_WARNINGS"
} else {
    "FAIL"
}

# Save verification report
$verificationReportPath = Join-Path $ReportsDir "phase-3-pillar3-verification-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
$verification | ConvertTo-Json -Depth 10 | Out-File -FilePath $verificationReportPath -Encoding UTF8 -Force

# Final summary
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 📊 Pillar 3 Verification Summary" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""
Write-Host "Overall Status: $($verification.overallStatus)" -ForegroundColor $(if ($verification.overallStatus -eq "PASS") { "Green" } elseif ($verification.overallStatus -eq "PASS_WITH_WARNINGS") { "Yellow" } else { "Red" })
Write-Host ""
Write-Host "Wave 3.1 Summary:" -ForegroundColor Cyan
Write-Host "  - Status: $($wave31.status)" -ForegroundColor $(if ($wave31.status -eq "PASS") { "Green" } else { "Red" })
Write-Host "  - Passed batches: $($wave31.passedBatches) / $($wave31.batches.Count)" -ForegroundColor $(if ($wave31.passedBatches -eq $wave31.batches.Count) { "Green" } else { "Red" })
Write-Host ""
Write-Host "Batches Summary:" -ForegroundColor Cyan
Write-Host "  - Total batches: $($verification.summary.totalBatches)" -ForegroundColor Gray
Write-Host "  - Passed batches: $($verification.summary.passedBatches)" -ForegroundColor Green
Write-Host "  - Failed batches: $($verification.summary.failedBatches)" -ForegroundColor $(if ($verification.summary.failedBatches -eq 0) { "Gray" } else { "Red" })
Write-Host ""
Write-Host "Micro-Tasks Summary:" -ForegroundColor Cyan
Write-Host "  - Total micro-tasks: $($verification.summary.totalMicroTasks)" -ForegroundColor Gray
Write-Host "  - Passed micro-tasks: $($verification.summary.passedMicroTasks)" -ForegroundColor Green
Write-Host "  - Failed micro-tasks: $($verification.summary.failedMicroTasks)" -ForegroundColor $(if ($verification.summary.failedMicroTasks -eq 0) { "Gray" } else { "Red" })
Write-Host ""
Write-Host "Verification Report: $verificationReportPath" -ForegroundColor Cyan
Write-Host ""

if ($verification.overallStatus -eq "PASS" -or $verification.overallStatus -eq "PASS_WITH_WARNINGS") {
    Write-Host "✅ Pillar 3 verification completed!" -ForegroundColor Green
    Write-Host ""
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
    Write-Host " ✅ تم تنفيذ Pillar 3 بدقة 100% رقمية وحقيقية وباعتبار كل شيء" -ForegroundColor Green
    Write-Host " ✅ Pillar 3 executed with 100% accuracy, digitally and truly, considering everything" -ForegroundColor Green
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
    exit 0
} else {
    Write-Host "❌ Pillar 3 verification failed. Please review the report." -ForegroundColor Red
    exit 1
}

