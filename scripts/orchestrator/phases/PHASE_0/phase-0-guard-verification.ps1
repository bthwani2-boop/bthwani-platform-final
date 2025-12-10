#!/usr/bin/env pwsh
<#
    phase-0-guard-verification.ps1
    PHASE_0 Guard Verification Script
    
    Purpose: Verify all 8 required guards are implemented
    
    Description:
    - Checks each guard function exists in expected file
    - Verifies function signatures
    - Generates guard implementation report
    
    Inputs:
    - $ScriptDir - Orchestrator scripts directory (auto-detected)
    
    Outputs:
    - Guard verification report JSON
    - Console output with guard status
    
    Verification Criteria:
    - All 8 guards found = 8/8 (100%)
    - Each guard function exists in expected file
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

$ScriptDir = Join-Path $RepoRoot "scripts" "orchestrator"
$RegistryRoot = Join-Path $RepoRoot "registry"
$OrchestratorRegistryDir = Join-Path $RegistryRoot "orchestrator"
$ReportsDir = Join-Path $OrchestratorRegistryDir "reports"

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " 🛡️  PHASE_0: Guard Verification" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$requiredGuards = @(
    @{ Name = "G-ORC-ACTIVATION"; Function = "Test-OrchestratorActive"; File = "enforcement\activation-manager.ps1" }
    @{ Name = "G-ORC-PATH-VALIDATION"; Function = "Test-OrchestratorPath"; File = "core\orchestrator-path-validator.ps1" }
    @{ Name = "G-ORC-STATE-FILE"; Function = "Get-OrchestratorState"; File = "enforcement\activation-manager.ps1" }
    @{ Name = "G-ORC-MODULE-LOAD"; Function = "Load-OrchestratorConfig"; File = "core\config-loader.ps1" }
    @{ Name = "G-ORC-PREFLIGHT"; Function = "Invoke-OrchestratorGuardsCore"; File = "core\global-guards.ps1" }
    @{ Name = "G-ORC-SESSION"; Function = "Set-OrchestratorActive"; File = "enforcement\activation-manager.ps1" }
    @{ Name = "G-ORC-LOGGING"; Function = "Write-Info"; File = "core\logging.ps1" }
    @{ Name = "G-ORC-BASIC-HEALTH"; Function = "Invoke-OrcHealthCheck"; File = "core\health-checker.ps1" }
)

$results = @{
    phase = "PHASE_0_BOOTSTRAP_ORC_FILES"
    verifiedAt = (Get-Date).ToString("o")
    guards = @()
    found = 0
    missing = 0
    overallStatus = "UNKNOWN"
}

$guardsFound = 0
$guardsMissing = 0

foreach ($guard in $requiredGuards) {
    $guardFile = Join-Path $ScriptDir $guard.File
    if (Test-Path $guardFile) {
        try {
            $fileContent = Get-Content $guardFile -Raw -ErrorAction Stop
            if ($fileContent -match "function\s+$($guard.Function)") {
                Write-Host "  ✅ $($guard.Name): Implemented ($($guard.Function))" -ForegroundColor Green
                Write-Host "     File: $($guard.File)" -ForegroundColor Gray
                $guardsFound++
                $results.guards += [PSCustomObject]@{
                    guardId = $guard.Name
                    function = $guard.Function
                    file = $guard.File
                    status = "FOUND"
                }
            } else {
                Write-Host "  ❌ $($guard.Name): Function not found in $($guard.File)" -ForegroundColor Red
                $guardsMissing++
                $results.guards += [PSCustomObject]@{
                    guardId = $guard.Name
                    function = $guard.Function
                    file = $guard.File
                    status = "NOT_FOUND"
                }
            }
        } catch {
            Write-Host "  ❌ $($guard.Name): Cannot read file: $_" -ForegroundColor Red
            $guardsMissing++
            $results.guards += [PSCustomObject]@{
                guardId = $guard.Name
                function = $guard.Function
                file = $guard.File
                status = "ERROR"
                error = $_.Exception.Message
            }
        }
    } else {
        Write-Host "  ❌ $($guard.Name): File not found ($($guard.File))" -ForegroundColor Red
        $guardsMissing++
        $results.guards += [PSCustomObject]@{
            guardId = $guard.Name
            function = $guard.Function
            file = $guard.File
            status = "FILE_NOT_FOUND"
        }
    }
}

$results.found = $guardsFound
$results.missing = $guardsMissing

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " 📊 Guard Verification Summary" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "Total Guards: $($requiredGuards.Count)" -ForegroundColor White
Write-Host "  ✅ Found: $guardsFound" -ForegroundColor Green
Write-Host "  ❌ Missing: $guardsMissing" -ForegroundColor $(if ($guardsMissing -gt 0) { "Red" } else { "Gray" })
Write-Host ""

if ($guardsMissing -eq 0) {
    $results.overallStatus = "PASS"
    Write-Host "✅ All guards are implemented (8/8 = 100%)" -ForegroundColor Green
} else {
    $results.overallStatus = "FAIL"
    Write-Host "❌ Some guards are missing ($guardsMissing of $($requiredGuards.Count))" -ForegroundColor Red
}

Write-Host ""

# Save verification report
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$reportPath = Join-Path $ReportsDir "phase-0-guard-verification-$timestamp.json"
$reportDir = Split-Path $reportPath -Parent
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

$results | ConvertTo-Json -Depth 10 | Out-File -FilePath $reportPath -Encoding UTF8
Write-Host "📄 Guard verification report saved: $reportPath" -ForegroundColor Cyan
Write-Host ""

# Return exit code
if ($results.overallStatus -eq "PASS") {
    exit 0
} else {
    exit 1
}

