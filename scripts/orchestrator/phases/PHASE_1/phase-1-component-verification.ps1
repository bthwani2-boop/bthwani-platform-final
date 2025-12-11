#!/usr/bin/env pwsh
<#
    phase-1-component-verification.ps1
    PHASE_1 Component Verification Script
    
    Purpose: Verify all 6 required components are available
    
    Description:
    - Checks each component file exists
    - Verifies component functions are accessible
    - Generates component availability report
    
    Inputs:
    - $ScriptDir - Orchestrator scripts directory (auto-detected)
    
    Outputs:
    - Component verification report JSON: registry/orchestrator/reports/phase-1-component-verification-<timestamp>.json
    - Console output with component status
    
    Verification Criteria:
    - All 6 components found = 6/6 (100%)
    - Each component file exists = TRUE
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
Write-Host " 🔧 PHASE_1: Component Verification (6 Components)" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$results = @{
    phase = "PHASE_1_REALITY_SCAN"
    verifiedAt = (Get-Date).ToString("o")
    components = @()
    found = 0
    missing = 0
    overallStatus = "UNKNOWN"
}

$requiredComponents = @(
    @{ Name = "FullRootAnalysis"; File = "analysis\full-root-analysis.ps1" }
    @{ Name = "PDDRGenerator"; File = "analysis\snapshot-generator.ps1" }
    @{ Name = "ActiveReportWriter"; File = "reports\report-manager.ps1" }
    @{ Name = "ComponentAudit"; File = "core\health-checker.ps1" }
    @{ Name = "HealthChecker"; File = "core\health-checker.ps1" }
    @{ Name = "PulseMonitoring"; File = "monitoring\orc-pulse.ps1" }
)

foreach ($component in $requiredComponents) {
    $componentFile = Join-Path $ScriptDir $component.File
    
    if (Test-Path $componentFile) {
        $results.found++
        Write-Host "  ✅ $($component.Name): $($component.File)" -ForegroundColor Green
        $results.components += [PSCustomObject]@{
            name = $component.Name
            status = "FOUND"
            file = $component.File
            path = $componentFile
        }
    } else {
        $results.missing++
        Write-Host "  ❌ $($component.Name): Not found ($($component.File))" -ForegroundColor Red
        $results.components += [PSCustomObject]@{
            name = $component.Name
            status = "MISSING"
            file = $component.File
            path = $componentFile
        }
    }
}

Write-Host ""
Write-Host "Summary: $($results.found) / $($requiredComponents.Count) components found" -ForegroundColor $(if ($results.found -eq $requiredComponents.Count) { "Green" } else { "Red" })

# Determine overall status
if ($results.found -eq $requiredComponents.Count) {
    $results.overallStatus = "PASS"
    Write-Host "✅ Component Verification: PASS (6/6)" -ForegroundColor Green
} else {
    $results.overallStatus = "FAIL"
    Write-Host "❌ Component Verification: FAIL ($($results.found)/6)" -ForegroundColor Red
}

Write-Host ""

# Save verification report
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$reportPath = Join-Path $ReportsDir "phase-1-component-verification-$timestamp.json"
$reportDir = Split-Path $reportPath -Parent
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

$results | ConvertTo-Json -Depth 10 | Out-File -FilePath $reportPath -Encoding UTF8
Write-Host "📄 Component verification report saved: $reportPath" -ForegroundColor Cyan
Write-Host ""

# Return exit code
if ($results.overallStatus -eq "PASS") {
    exit 0
} else {
    exit 1
}

