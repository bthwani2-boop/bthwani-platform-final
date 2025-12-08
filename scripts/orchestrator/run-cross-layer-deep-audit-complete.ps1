#!/usr/bin/env pwsh
<#
    run-cross-layer-deep-audit-complete.ps1
    Script to run Complete Cross-Layer Deep Audit analysis
    Based on CROSS_LAYER_DEEP_AUDIT_EXECUTION_PLAN.md
    
    Usage:
        pwsh scripts/orchestrator/run-cross-layer-deep-audit-complete.ps1
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot = $PSScriptRoot + "\..\..",
    
    [Parameter(Mandatory = $false)]
    [switch]$QuickMode,
    
    [Parameter(Mandatory = $false)]
    [switch]$SkipPhase0
)

# Import orchestrator functions
$orchestratorDir = Join-Path $PSScriptRoot ".."
$coreDir = Join-Path $orchestratorDir "core"
$analysisDir = Join-Path $orchestratorDir "analysis"

# Import core functions FIRST (required by analysis script)
if (Test-Path (Join-Path $coreDir "logging.ps1")) {
    . (Join-Path $coreDir "logging.ps1")
} else {
    # Fallback logging functions
    function Write-Info { param([string]$Message) Write-Host "[INFO] $Message" -ForegroundColor Cyan }
    function Write-Warn { param([string]$Message) Write-Host "[WARN] $Message" -ForegroundColor Yellow }
    function Write-Error { param([string]$Message) Write-Host "[ERROR] $Message" -ForegroundColor Red }
    function Write-Ok { param([string]$Message) Write-Host "[ OK ] $Message" -ForegroundColor Green }
}

# Import JSON helper
if (Test-Path (Join-Path $coreDir "apply-operations.ps1")) {
    . (Join-Path $coreDir "apply-operations.ps1")
} else {
    # Fallback JSON save function
    function Save-Json {
        param(
            [Parameter(Mandatory = $true)]
            [psobject]$Data,
            
            [Parameter(Mandatory = $true)]
            [string]$Path
        )
        
        $json = $Data | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $Path -Encoding UTF8
        return $Path
    }
}

# Now import the analysis script
$analysisScript = Join-Path $analysisDir "cross-layer-deep-audit.ps1"

if (-not (Test-Path $analysisScript)) {
    Write-Error "Cross-layer audit script not found: $analysisScript"
    exit 1
}

. $analysisScript

# Resolve repo root
try {
    $RepoRoot = (Resolve-Path $RepoRoot).Path
} catch {
    Write-Host "Error resolving repo root: $_" -ForegroundColor Red
    exit 1
}

# Setup directories
$RegistryRoot = Join-Path $RepoRoot "registry"
$OrchestratorRegistryDir = Join-Path $RegistryRoot "orchestrator"
$ReportsDir = Join-Path $OrchestratorRegistryDir "reports"
$PlansDir = Join-Path $OrchestratorRegistryDir "plans"

# Ensure directories exist
$dirsToEnsure = @($ReportsDir, $PlansDir)
foreach ($d in $dirsToEnsure) {
    if (-not (Test-Path $d)) { 
        New-Item -ItemType Directory -Path $d -Force | Out-Null 
        Write-Info "Created directory: $d"
    }
}

Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host " Cross-Layer Deep Audit - Complete Analysis" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "Repo Root: $RepoRoot" -ForegroundColor White
Write-Host "Mode: Analyze Only (no code modifications)" -ForegroundColor White
Write-Host "Reports Dir: $ReportsDir" -ForegroundColor Gray
Write-Host ""

# Check if function exists
if (-not (Get-Command Invoke-CrossLayerDeepAudit -ErrorAction SilentlyContinue)) {
    Write-Host "ERROR: Invoke-CrossLayerDeepAudit function not found!" -ForegroundColor Red
    Write-Host "Script path: $analysisScript" -ForegroundColor Yellow
    Write-Host "Script exists: $(Test-Path $analysisScript)" -ForegroundColor Yellow
    exit 1
}

# Run the audit
try {
    Write-Host "Starting complete cross-layer deep audit..." -ForegroundColor Cyan
    Write-Host ""
    
    $startTime = Get-Date
    
    $results = Invoke-CrossLayerDeepAudit -RepoRoot $RepoRoot -Mode "analyze" -ReportsDir $ReportsDir
    
    $endTime = Get-Date
    $duration = $endTime - $startTime
    
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host " Audit Completed Successfully" -ForegroundColor Green
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host "Duration: $($duration.TotalMinutes.ToString('F2')) minutes" -ForegroundColor White
    Write-Host ""
    Write-Host "Check reports in: registry/orchestrator/reports/" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Key Reports:" -ForegroundColor Yellow
    Write-Host "  - CROSS_LAYER_AUDIT_SUMMARY.md" -ForegroundColor White
    Write-Host "  - cross-layer-audit-complete.json" -ForegroundColor White
    Write-Host "  - phase1-discovery.json" -ForegroundColor White
    Write-Host "  - phase2-mapping.json" -ForegroundColor White
    Write-Host "  - phase3-analysis.json" -ForegroundColor White
    Write-Host "  - phase4-classification.json" -ForegroundColor White
    Write-Host ""
    Write-Host "Per-Service Reports:" -ForegroundColor Yellow
    Write-Host "  - registry/orchestrator/reports/per-service/*/report.json" -ForegroundColor White
    Write-Host ""
    Write-Host "Per-Surface Reports:" -ForegroundColor Yellow
    Write-Host "  - registry/orchestrator/reports/per-surface/*/report.json" -ForegroundColor White
    Write-Host ""
    Write-Host "Per-Dashboard Reports:" -ForegroundColor Yellow
    Write-Host "  - registry/orchestrator/reports/per-dashboard/*/report.json" -ForegroundColor White
    Write-Host ""
    Write-Host "Action Plans:" -ForegroundColor Yellow
    Write-Host "  - registry/orchestrator/plans/CROSS_LAYER_AUDIT_ACTION_PLAN.json" -ForegroundColor White
    Write-Host "  - registry/orchestrator/plans/CROSS_LAYER_AUDIT_MIGRATION_PLAN.json" -ForegroundColor White
    Write-Host ""
    
    exit 0
} catch {
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host " ERROR: Audit failed" -ForegroundColor Red
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host "Error: $_" -ForegroundColor Red
    Write-Host "Stack trace: $($_.ScriptStackTrace)" -ForegroundColor Red
    Write-Host "Exception: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    exit 1
}
