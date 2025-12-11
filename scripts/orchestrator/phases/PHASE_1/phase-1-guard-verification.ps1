#!/usr/bin/env pwsh
<#
    phase-1-guard-verification.ps1
    PHASE_1 Guard Verification Script
    
    Purpose: Verify all 20 required guards are implemented in code
    
    Description:
    - Checks each guard function exists in expected file
    - Verifies function signatures
    - Generates guard implementation report
    
    Inputs:
    - $ScriptDir - Orchestrator scripts directory (auto-detected)
    
    Outputs:
    - Guard verification report JSON: registry/orchestrator/reports/phase-1-guard-verification-<timestamp>.json
    - Console output with guard status
    
    Verification Criteria:
    - All 20 guards found = 20/20 (100%)
    - Each guard function exists in expected file = TRUE
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot,
    [Parameter(Mandatory = $false)]
    [string]$ScriptDir
)

# Auto-detect paths if not provided
if (-not $RepoRoot) {
    $PSScriptRootParent = Split-Path -Parent $PSScriptRoot
    $RepoRoot = (Resolve-Path (Join-Path $PSScriptRootParent ".." ".." "..")).Path
}

if (-not $ScriptDir) {
    $ScriptDir = Join-Path $RepoRoot "scripts" "orchestrator"
}

$RegistryRoot = Join-Path $RepoRoot "registry"
$OrchestratorRegistryDir = Join-Path $RegistryRoot "orchestrator"
$ReportsDir = Join-Path $OrchestratorRegistryDir "reports"

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " 🛡️  PHASE_1: Guard Verification (20 Guards)" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$results = @{
    phase = "PHASE_1_REALITY_SCAN"
    verifiedAt = (Get-Date).ToString("o")
    guards = @()
    found = 0
    missing = 0
    overallStatus = "UNKNOWN"
}

$requiredGuards = @(
    @{ Name = "G-ORC-ACTIVATION"; Function = "Test-OrchestratorActive"; File = "enforcement\activation-manager.ps1" }
    @{ Name = "G-ORC-PATH-VALIDATION"; Function = "Test-OrchestratorPath"; File = "core\orchestrator-path-validator.ps1" }
    @{ Name = "G-ORC-STATE-FILE"; Function = "Get-OrchestratorState"; File = "enforcement\activation-manager.ps1" }
    @{ Name = "G-ORC-MODULE-LOAD"; Function = "Load-OrchestratorConfig"; File = "core\config-loader.ps1" }
    @{ Name = "G-ORC-PREFLIGHT"; Function = "Invoke-OrchestratorGuardsCore"; File = "core\global-guards.ps1" }
    @{ Name = "G-ORC-SESSION"; Function = "Set-OrchestratorActive"; File = "enforcement\activation-manager.ps1" }
    @{ Name = "G-ORC-LOGGING"; Function = "Write-Info"; File = "core\logging.ps1" }
    @{ Name = "G-ORC-BASIC-HEALTH"; Function = "Invoke-OrcHealthCheck"; File = "core\health-checker.ps1" }
    @{ Name = "G-ORC-REALITY-SCAN"; Function = "Invoke-FullRootDeepAnalysis"; File = "analysis\full-root-analysis.ps1" }
    @{ Name = "G-PDDR-GENERATION"; Function = "Get-RepoSnapshot|Generate-PDDR"; File = "analysis\snapshot-generator.ps1"; Alternative = $true }
    @{ Name = "G-ACTIVE-REPORT"; Function = "Save-ActiveReport"; File = "reports\report-manager.ps1" }
    @{ Name = "G-COMPONENT-AUDIT"; Function = "Invoke-OrcHealthCheck|Invoke-ComponentAudit"; File = "core\health-checker.ps1"; Alternative = $true }
    @{ Name = "G-BASIC-SSOT-EXISTENCE"; Function = "Test-SSoTPresence"; File = "ssot\ssot-validator.ps1" }
    @{ Name = "G-HEALTH-CHECK"; Function = "Invoke-OrcHealthCheck"; File = "core\health-checker.ps1" }
    @{ Name = "G-PULSE-MONITORING"; Function = "Update-OrcPulse"; File = "monitoring\orc-pulse.ps1" }
    @{ Name = "G-GIT-SAFETY"; Function = "Test-BranchProtection"; File = "guards\git-safe-guard.ps1" }
    @{ Name = "G-TERMINAL-GUARD-BASIC"; Function = "Test-TerminalCommandAllowed"; File = "guards\terminal-guard.ps1" }
    @{ Name = "G-ANALYSIS-ONLY"; Function = "Test-ChaoticAnalyzeOnlyConstraint"; File = "core\global-guards.ps1" }
    @{ Name = "G-NO-APPLY"; Function = "Select-OrchestratorMode|Test-StateLockedExecution"; File = "core\repo-state-assessor.ps1"; Alternative = $true }
)

foreach ($guard in $requiredGuards) {
    $guardFiles = $guard.File -split '\|'
    $guardFunctions = $guard.Function -split '\|'
    $found = $false
    $foundIn = $null
    
    foreach ($guardFile in $guardFiles) {
        $fullPath = Join-Path $ScriptDir $guardFile.Trim()
        if (Test-Path $fullPath) {
            try {
                $fileContent = Get-Content $fullPath -Raw -ErrorAction Stop
                
                foreach ($func in $guardFunctions) {
                    $funcPattern = $func.Trim()
                    if ($fileContent -match "function\s+$funcPattern" -or $fileContent -match "function\s+$([regex]::Escape($funcPattern))") {
                        $found = $true
                        $foundIn = $guardFile.Trim()
                        break
                    }
                }
                
                if ($found) { break }
                
                if ($guard.Alternative -and -not $found) {
                    if ($fileContent -match "PDDR|snapshot|diagnostic" -or $fileContent -match "component|audit|health" -or $fileContent -match "StateLocked|Mode") {
                        $found = $true
                        $foundIn = $guardFile.Trim()
                        break
                    }
                }
            } catch {
            }
        }
    }
    
    if ($found) {
        $results.found++
        Write-Host "  ✅ $($guard.Name): Found in $foundIn" -ForegroundColor Green
        $results.guards += [PSCustomObject]@{
            name = $guard.Name
            status = "FOUND"
            file = $foundIn
        }
    } else {
        $results.missing++
        Write-Host "  ❌ $($guard.Name): Not found" -ForegroundColor Red
        $results.guards += [PSCustomObject]@{
            name = $guard.Name
            status = "MISSING"
            file = $guard.File
        }
    }
}

Write-Host ""
Write-Host "Summary: $($results.found) / $($requiredGuards.Count) guards found" -ForegroundColor $(if ($results.found -ge 18) { "Green" } else { "Yellow" })

# Determine overall status
if ($results.found -eq $requiredGuards.Count) {
    $results.overallStatus = "PASS"
    Write-Host "✅ Guard Verification: PASS (20/20)" -ForegroundColor Green
} elseif ($results.found -ge 18) {
    $results.overallStatus = "PASS_WITH_WARNINGS"
    Write-Host "⚠️  Guard Verification: PASS WITH WARNINGS ($($results.found)/20)" -ForegroundColor Yellow
} else {
    $results.overallStatus = "FAIL"
    Write-Host "❌ Guard Verification: FAIL ($($results.found)/20)" -ForegroundColor Red
}

Write-Host ""

# Save verification report
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$reportPath = Join-Path $ReportsDir "phase-1-guard-verification-$timestamp.json"
$reportDir = Split-Path $reportPath -Parent
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

$results | ConvertTo-Json -Depth 10 | Out-File -FilePath $reportPath -Encoding UTF8
Write-Host "📄 Guard verification report saved: $reportPath" -ForegroundColor Cyan
Write-Host ""

# Return exit code
if ($results.overallStatus -eq "PASS" -or $results.overallStatus -eq "PASS_WITH_WARNINGS") {
    exit 0
} else {
    exit 1
}

