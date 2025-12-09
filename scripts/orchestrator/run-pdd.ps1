#!/usr/bin/env pwsh
<#
    run-pdd.ps1
    Platform Deep Diagnostic Report (PDDR) - Main Entry Point
    
    **PDDR Charter v1.0**
    
    PDDR is a comprehensive, automated diagnostic report that produces a complete
    digital and logical snapshot of the Bthwani platform state at the code/repo level,
    across all technical layers (Backend, OpenAPI, Frontend, Web, Dashboards, Traceability,
    Infra, Tests, Governance/Runtime).
    
    **Mode: ANALYZE_ONLY**
    - No git commit
    - No git push
    - No code modifications
    - Only reads files, runs checks, and generates diagnostic reports
    
    Usage:
        pwsh scripts/orchestrator/run-pdd.ps1
        pdd  (if alias is configured)
        
    Output:
        - registry/diagnostics/PDDR_SNAPSHOT.json (SSoT)
        - registry/diagnostics/PDDR_REPORT.md (Human-readable)
        - registry/diagnostics/PDDR_REPORT.html (Visual)
        - registry/diagnostics/PDDR_*.csv (Supporting data)
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [switch]$Quick
)
# Note: -Verbose is automatically available via [CmdletBinding()] as a Common Parameter

$ErrorActionPreference = "Stop"

# Get script directory and repo root
$ScriptDir = Split-Path -Parent $PSCommandPath
$RepoRoot = (Resolve-Path (Join-Path $ScriptDir ".." "..")).Path

# Import orchestrator core functions
$CoreDir = Join-Path $ScriptDir "core"

# Load core functions
. (Join-Path $CoreDir "logging.ps1")
. (Join-Path $CoreDir "config-loader.ps1")
. (Join-Path $CoreDir "git-helpers.ps1")

# Load PDDR generator
$PddrGeneratorPath = Join-Path $ScriptDir "diagnostics" "pddr-generator.ps1"
if (-not (Test-Path $PddrGeneratorPath)) {
    Write-Fatal "PDDR generator not found at: $PddrGeneratorPath"
    exit 1
}
. $PddrGeneratorPath

Write-Info "=== Platform Deep Diagnostic Report (PDDR) ==="
Write-Info "Mode: ANALYZE_ONLY"
Write-Info "Repository: $RepoRoot"

# Get git info
$gitInfo = Get-RepoGitInfo -RepoRoot $RepoRoot
if ($gitInfo) {
    Write-Info "Branch: $($gitInfo.branch), Commit: $($gitInfo.commit)"
}

# Load orchestrator config
$ConfigRoot = Join-Path $RepoRoot "config"
$OrchestratorConfig = Load-OrchestratorConfig -RepoRoot $RepoRoot -ConfigRoot $ConfigRoot

# Ensure diagnostics directory exists
$DiagnosticsDir = Join-Path $RepoRoot "registry" "diagnostics"
if (-not (Test-Path $DiagnosticsDir)) {
    New-Item -ItemType Directory -Path $DiagnosticsDir -Force | Out-Null
}

# Generate PDDR
Write-Info "Generating Platform Deep Diagnostic Report..."
# Check if -Verbose was passed (Common Parameter from [CmdletBinding()])
$isVerbose = $PSBoundParameters.ContainsKey('Verbose') -or $VerbosePreference -eq 'Continue'
$pddrResult = Invoke-PDDRGeneration `
    -RepoRoot $RepoRoot `
    -OrchestratorConfig $OrchestratorConfig `
    -GitInfo $gitInfo `
    -QuickMode $Quick.IsPresent `
    -VerboseMode $isVerbose `
    -DiagnosticsDir $DiagnosticsDir

if ($pddrResult.success) {
    Write-Host ""
    Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor Green
    Write-Host " PDDR Generated Successfully" -ForegroundColor Green
    Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor Green
    Write-Host ""
    Write-Host "Snapshot ID: $($pddrResult.snapshotId)" -ForegroundColor Cyan
    Write-Host "Global Progress Score: $($pddrResult.globalProgressScore)/100" -ForegroundColor $(if ($pddrResult.globalProgressScore -ge 80) { "Green" } elseif ($pddrResult.globalProgressScore -ge 60) { "Yellow" } else { "Red" })
    Write-Host "Overall Status: $($pddrResult.overallStatus)" -ForegroundColor $(if ($pddrResult.overallStatus -eq "OK") { "Green" } elseif ($pddrResult.overallStatus -eq "DEGRADED") { "Yellow" } else { "Red" })
    Write-Host ""
    Write-Host "Report Files:" -ForegroundColor White
    Write-Host "  - JSON (SSoT): $($pddrResult.jsonPath)" -ForegroundColor Gray
    Write-Host "  - Markdown: $($pddrResult.markdownPath)" -ForegroundColor Gray
    Write-Host "  - HTML: $($pddrResult.htmlPath)" -ForegroundColor Gray
    Write-Host ""
    
    if ($pddrResult.criticalIssues -gt 0) {
        Write-Host "⚠️  Critical Issues: $($pddrResult.criticalIssues)" -ForegroundColor Red
    }
    if ($pddrResult.warnings -gt 0) {
        Write-Host "⚠️  Warnings: $($pddrResult.warnings)" -ForegroundColor Yellow
    }
    Write-Host ""
    
    exit 0
} else {
    Write-Fatal "PDDR generation failed: $($pddrResult.error)"
    exit 1
}

