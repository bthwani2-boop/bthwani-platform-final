#!/usr/bin/env pwsh
<#
    phase-1-execute-all.ps1
    PHASE_1 Execute All Scripts
    
    Purpose: Execute all PHASE_1 verification scripts in sequence
    
    Description:
    - Runs all PHASE_1 scripts in order
    - Collects results from each script
    - Generates consolidated report
    
    Inputs:
    - $RepoRoot - Repository root path (auto-detected)
    
    Outputs:
    - Consolidated verification report JSON: registry/orchestrator/reports/phase-1-execute-all-<timestamp>.json
    - Console summary
    
    Verification Criteria:
    - All scripts execute successfully = TRUE
    - Consolidated report shows 100% completion = TRUE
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

$PhaseDir = Join-Path $RepoRoot "scripts" "orchestrator" "phases" "PHASE_1"
$RegistryRoot = Join-Path $RepoRoot "registry"
$OrchestratorRegistryDir = Join-Path $RegistryRoot "orchestrator"
$ReportsDir = Join-Path $OrchestratorRegistryDir "reports"

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " 🚀 PHASE_1: Execute All Verification Scripts" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$scripts = @(
    @{ Name = "Update Governance SSOT"; Script = "phase-1-update-governance-ssot.ps1"; Required = $true }
    @{ Name = "Reports Validation"; Script = "phase-1-reports-validation.ps1"; Required = $true }
    @{ Name = "Full Root Analysis Verification"; Script = "phase-1-full-root-analysis-verification.ps1"; Required = $true }
    @{ Name = "Metrics Calculation Test"; Script = "phase-1-metrics-calculation-test.ps1"; Required = $true }
    @{ Name = "Error Detection"; Script = "phase-1-error-detection.ps1"; Required = $true }
    @{ Name = "Guard Verification"; Script = "phase-1-guard-verification.ps1"; Required = $true }
    @{ Name = "Component Verification"; Script = "phase-1-component-verification.ps1"; Required = $true }
    @{ Name = "Complete Verification"; Script = "phase-1-complete-verification.ps1"; Required = $true }
)

$results = @{
    phase = "PHASE_1_REALITY_SCAN"
    executedAt = (Get-Date).ToString("o")
    scripts = @()
    passed = 0
    failed = 0
    overallStatus = "UNKNOWN"
}

$scriptsPassed = 0
$scriptsFailed = 0

foreach ($scriptInfo in $scripts) {
    $scriptPath = Join-Path $PhaseDir $scriptInfo.Script
    
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Yellow
    Write-Host " Running: $($scriptInfo.Name)" -ForegroundColor Yellow
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Yellow
    Write-Host ""
    
    if (-not (Test-Path $scriptPath)) {
        Write-Host "  ❌ Script not found: $scriptPath" -ForegroundColor Red
        $scriptsFailed++
        $results.scripts += [PSCustomObject]@{
            name = $scriptInfo.Name
            script = $scriptInfo.Script
            status = "NOT_FOUND"
            exitCode = -1
        }
        if ($scriptInfo.Required) {
            Write-Host "  ⚠️  This script is required. PHASE_1 verification may be incomplete." -ForegroundColor Yellow
        }
        Write-Host ""
        continue
    }
    
    try {
        $startTime = Get-Date
        $scriptResult = & pwsh -NoProfile -ExecutionPolicy Bypass -File $scriptPath -RepoRoot $RepoRoot 2>&1
        $exitCode = $LASTEXITCODE
        $endTime = Get-Date
        $duration = ($endTime - $startTime).TotalSeconds
        
        if ($exitCode -eq 0 -or $exitCode -eq $null) {
            Write-Host "  ✅ Script completed successfully (Exit Code: $exitCode, Duration: $([Math]::Round($duration, 2))s)" -ForegroundColor Green
            $scriptsPassed++
            $results.scripts += [PSCustomObject]@{
                name = $scriptInfo.Name
                script = $scriptInfo.Script
                status = "PASS"
                exitCode = $exitCode
                duration = $duration
            }
        } else {
            Write-Host "  ❌ Script failed (Exit Code: $exitCode, Duration: $([Math]::Round($duration, 2))s)" -ForegroundColor Red
            $scriptsFailed++
            $results.scripts += [PSCustomObject]@{
                name = $scriptInfo.Name
                script = $scriptInfo.Script
                status = "FAIL"
                exitCode = $exitCode
                duration = $duration
            }
            if ($scriptInfo.Required) {
                Write-Host "  ⚠️  This script is required. PHASE_1 verification may be incomplete." -ForegroundColor Yellow
            }
        }
    } catch {
        Write-Host "  ❌ Script execution error: $_" -ForegroundColor Red
        $scriptsFailed++
        $results.scripts += [PSCustomObject]@{
            name = $scriptInfo.Name
            script = $scriptInfo.Script
            status = "ERROR"
            exitCode = -1
            error = $_.Exception.Message
        }
        if ($scriptInfo.Required) {
            Write-Host "  ⚠️  This script is required. PHASE_1 verification may be incomplete." -ForegroundColor Yellow
        }
    }
    
    Write-Host ""
}

$results.passed = $scriptsPassed
$results.failed = $scriptsFailed

Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " 📊 PHASE_1 Execution Summary" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "Total Scripts: $($scripts.Count)" -ForegroundColor White
Write-Host "  ✅ Passed: $scriptsPassed" -ForegroundColor Green
Write-Host "  ❌ Failed: $scriptsFailed" -ForegroundColor $(if ($scriptsFailed -gt 0) { "Red" } else { "Gray" })
Write-Host ""

if ($scriptsFailed -eq 0) {
    $results.overallStatus = "PASS"
    Write-Host "✅ All PHASE_1 scripts executed successfully!" -ForegroundColor Green
} else {
    $results.overallStatus = "FAIL"
    Write-Host "❌ Some PHASE_1 scripts failed. Please review errors above." -ForegroundColor Red
}

Write-Host ""

# Save consolidated report
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$reportPath = Join-Path $ReportsDir "phase-1-execute-all-$timestamp.json"
$reportDir = Split-Path $reportPath -Parent
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

$results | ConvertTo-Json -Depth 10 | Out-File -FilePath $reportPath -Encoding UTF8
Write-Host "📄 Consolidated execution report saved: $reportPath" -ForegroundColor Cyan
Write-Host ""

# Return exit code
if ($results.overallStatus -eq "PASS") {
    exit 0
} else {
    exit 1
}

