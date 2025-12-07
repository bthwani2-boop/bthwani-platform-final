#!/usr/bin/env pwsh
<#
    run-deep-audit-multi-phase.ps1
    Script to run Deep Audit Multi-Phase analysis
    
    Usage:
        pwsh scripts/orchestrator/run-deep-audit-multi-phase.ps1
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot = $PSScriptRoot + "\..\.."
)

# Import orchestrator functions
$orchestratorDir = Join-Path $PSScriptRoot ".."
$coreDir = Join-Path $orchestratorDir "core"

# Import core functions FIRST
if (Test-Path (Join-Path $coreDir "logging.ps1")) {
    . (Join-Path $coreDir "logging.ps1")
} else {
    function Write-Info { param([string]$Message) Write-Host "[INFO] $Message" -ForegroundColor Cyan }
    function Write-Warn { param([string]$Message) Write-Host "[WARN] $Message" -ForegroundColor Yellow }
    function Write-Error { param([string]$Message) Write-Host "[ERROR] $Message" -ForegroundColor Red }
}

# Import JSON helper
if (Test-Path (Join-Path $coreDir "apply-operations.ps1")) {
    . (Join-Path $coreDir "apply-operations.ps1")
} else {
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

# Import the analysis script
$analysisScript = Join-Path $orchestratorDir "analysis" "deep-audit-multi-phase.ps1"

if (-not (Test-Path $analysisScript)) {
    Write-Host "ERROR: Deep audit script not found: $analysisScript" -ForegroundColor Red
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

Write-Host "=== Deep Audit Multi-Phase ===" -ForegroundColor Cyan
Write-Host "Repo Root: $RepoRoot" -ForegroundColor White
Write-Host "Mode: Analyze Only (100% Row/File/Folder/Multi-Layer)" -ForegroundColor White
Write-Host ""

# Check if function exists
if (-not (Get-Command Invoke-DeepAuditMultiPhase -ErrorAction SilentlyContinue)) {
    Write-Host "ERROR: Invoke-DeepAuditMultiPhase function not found!" -ForegroundColor Red
    exit 1
}

# Run the audit
try {
    Write-Host "Starting deep audit..." -ForegroundColor Cyan
    $results = Invoke-DeepAuditMultiPhase -RepoRoot $RepoRoot -Mode "analyze"
    
    Write-Host ""
    Write-Host "=== Deep Audit Completed Successfully ===" -ForegroundColor Green
    Write-Host "Check reports in: registry/orchestrator/reports/deep-audit/" -ForegroundColor Cyan
    Write-Host ""
    
    exit 0
} catch {
    Write-Host "ERROR: Deep audit failed: $_" -ForegroundColor Red
    Write-Host "Stack trace: $($_.ScriptStackTrace)" -ForegroundColor Red
    exit 1
}
