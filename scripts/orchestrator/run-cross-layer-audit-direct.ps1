#!/usr/bin/env pwsh
<#
    run-cross-layer-audit-direct.ps1
    Direct execution script for Cross-Layer Deep Audit
#>

$ErrorActionPreference = "Continue"

# Get repo root
$RepoRoot = if ($PSScriptRoot) {
    (Resolve-Path (Join-Path $PSScriptRoot ".." "..")).Path
} else {
    (Get-Location).Path
}

Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host " Cross-Layer Deep Audit - Direct Execution" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "Repo Root: $RepoRoot" -ForegroundColor White
Write-Host ""

# Import core functions
$orchestratorDir = Join-Path $RepoRoot "scripts" "orchestrator"
$coreDir = Join-Path $orchestratorDir "core"
$analysisDir = Join-Path $orchestratorDir "analysis"

# Fallback logging functions
function Write-Info { param([string]$Message) Write-Host "[INFO] $Message" -ForegroundColor Cyan }
function Write-Warn { param([string]$Message) Write-Host "[WARN] $Message" -ForegroundColor Yellow }
function Write-Error { param([string]$Message) Write-Host "[ERROR] $Message" -ForegroundColor Red }
function Write-Ok { param([string]$Message) Write-Host "[ OK ] $Message" -ForegroundColor Green }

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

# Load analysis script
$analysisScript = Join-Path $analysisDir "cross-layer-deep-audit.ps1"

if (-not (Test-Path $analysisScript)) {
    Write-Host "ERROR: Analysis script not found: $analysisScript" -ForegroundColor Red
    exit 1
}

Write-Host "Loading analysis script: $analysisScript" -ForegroundColor Green
. $analysisScript

# Setup reports directory
$ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports"
if (-not (Test-Path $ReportsDir)) {
    New-Item -ItemType Directory -Path $ReportsDir -Force | Out-Null
    Write-Host "Created reports directory: $ReportsDir" -ForegroundColor Green
}

# Run the audit
Write-Host ""
Write-Host "Starting Cross-Layer Deep Audit..." -ForegroundColor Cyan
Write-Host ""

try {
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
    Write-Host "Reports saved to: $ReportsDir" -ForegroundColor Cyan
    Write-Host ""
    
    exit 0
} catch {
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host " ERROR: Audit failed" -ForegroundColor Red
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host "Error: $_" -ForegroundColor Red
    Write-Host "Stack: $($_.ScriptStackTrace)" -ForegroundColor Red
    Write-Host ""
    exit 1
}
