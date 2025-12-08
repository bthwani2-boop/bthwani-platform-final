#!/usr/bin/env pwsh
<#
    run-cross-layer-audit.ps1
    Script to run Cross-Layer Deep Audit analysis
    
    Usage:
        pwsh scripts/orchestrator/run-cross-layer-audit.ps1
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot = $PSScriptRoot + "\..\..",
    
    [Parameter(Mandatory = $false)]
    [switch]$QuickMode
)

# Import orchestrator functions
$orchestratorDir = if ($PSScriptRoot) {
    $PSScriptRoot
} else {
    Split-Path -Parent $PSCommandPath
}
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

Write-Host "=== Cross-Layer Deep Audit ===" -ForegroundColor Cyan
Write-Host "Repo Root: $RepoRoot" -ForegroundColor White
Write-Host "Mode: Analyze Only (no code modifications)" -ForegroundColor White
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
    Write-Host "Starting audit..." -ForegroundColor Cyan
    $results = Invoke-CrossLayerDeepAudit -RepoRoot $RepoRoot -Mode "analyze"
    
    Write-Host ""
    Write-Host "=== Audit Completed Successfully ===" -ForegroundColor Green
    Write-Host "Check reports in: registry/orchestrator/reports/" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Key Reports:" -ForegroundColor Yellow
    Write-Host "  - CROSS_LAYER_AUDIT_SUMMARY.md"
    Write-Host "  - cross-layer-audit-complete.json"
    Write-Host "  - phase1-discovery.json"
    Write-Host "  - phase2-mapping.json"
    Write-Host "  - phase3-analysis.json"
    Write-Host "  - phase4-classification.json"
    Write-Host ""
    Write-Host "Action Plan:" -ForegroundColor Yellow
    Write-Host "  - registry/orchestrator/plans/CROSS_LAYER_AUDIT_ACTION_PLAN.json"
    
    exit 0
} catch {
    Write-Host "ERROR: Audit failed: $_" -ForegroundColor Red
    Write-Host "Stack trace: $($_.ScriptStackTrace)" -ForegroundColor Red
    Write-Host "Exception: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
