#!/usr/bin/env pwsh
<#
    RUN_ORCHESTRATOR.ps1
    Quick execution script for orchestrator with common tasks
    
    Usage:
        .\RUN_ORCHESTRATOR.ps1                    # Interactive menu
        .\RUN_ORCHESTRATOR.ps1 -Task "full-analysis"  # Direct task execution
        .\RUN_ORCHESTRATOR.ps1 -Quick              # Quick health check
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$Task,
    
    [Parameter(Mandatory = $false)]
    [switch]$Quick,
    
    [Parameter(Mandatory = $false)]
    [switch]$FullAnalysis,
    
    [Parameter(Mandatory = $false)]
    [switch]$PhaseEvaluation,
    
    [Parameter(Mandatory = $false)]
    [switch]$Pulse
)

$OrchestratorScript = Join-Path $PSScriptRoot "universal-agent-orchestrator.ps1"

if (-not (Test-Path $OrchestratorScript)) {
    Write-Error "Orchestrator script not found: $OrchestratorScript"
    exit 1
}

# Quick health check
if ($Quick) {
    Write-Host ""
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host " 🔍 QUICK HEALTH CHECK" -ForegroundColor Cyan
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host ""
    & $OrchestratorScript -Task "self-test" -Mode "analyze"
    exit $LASTEXITCODE
}

# Full analysis
if ($FullAnalysis) {
    Write-Host ""
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host " 🔬 FULL ANALYSIS (FAST ANALYZE → SAFE APPLY)" -ForegroundColor Cyan
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host ""
    & $OrchestratorScript -Task "full-analysis" -Mode "analyze"
    exit $LASTEXITCODE
}

# Phase evaluation
if ($PhaseEvaluation) {
    Write-Host ""
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host " 📊 PHASE EVALUATION" -ForegroundColor Cyan
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host ""
    $phaseScript = Join-Path $PSScriptRoot "tasks" "evaluate-phase.ps1"
    if (Test-Path $phaseScript) {
        & $phaseScript
    } else {
        Write-Error "Phase evaluation script not found: $phaseScript"
        exit 1
    }
    exit $LASTEXITCODE
}

# Pulse/Status
if ($Pulse) {
    Write-Host ""
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host " 💓 ORCHESTRATOR PULSE (STATUS)" -ForegroundColor Cyan
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host ""
    & $OrchestratorScript -Task "orc" -Mode "analyze"
    exit $LASTEXITCODE
}

# Direct task execution
if ($Task) {
    Write-Host ""
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host " 🚀 EXECUTING TASK: $Task" -ForegroundColor Cyan
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host ""
    & $OrchestratorScript -Task $Task -Mode "analyze"
    exit $LASTEXITCODE
}

# Interactive menu
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host " 🎯 ORCHESTRATOR EXECUTION MENU" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host ""
Write-Host "Select an option:" -ForegroundColor Yellow
Write-Host ""
Write-Host "  1. Quick Health Check (self-test)" -ForegroundColor White
Write-Host "  2. Full Analysis (FAST ANALYZE → SAFE APPLY)" -ForegroundColor White
Write-Host "  3. Deep Analysis" -ForegroundColor White
Write-Host "  4. Phase Evaluation" -ForegroundColor White
Write-Host "  5. Orchestrator Pulse (Status)" -ForegroundColor White
Write-Host "  6. Exit" -ForegroundColor White
Write-Host ""

$choice = Read-Host "Enter your choice (1-6)"

switch ($choice) {
    "1" {
        & $OrchestratorScript -Task "self-test" -Mode "analyze"
    }
    "2" {
        & $OrchestratorScript -Task "full-analysis" -Mode "analyze"
    }
    "3" {
        & $OrchestratorScript -Task "deep-analysis" -Mode "analyze"
    }
    "4" {
        $phaseScript = Join-Path $PSScriptRoot "tasks" "evaluate-phase.ps1"
        if (Test-Path $phaseScript) {
            & $phaseScript
        } else {
            Write-Error "Phase evaluation script not found"
        }
    }
    "5" {
        & $OrchestratorScript -Task "orc" -Mode "analyze"
    }
    "6" {
        Write-Host "Exiting..." -ForegroundColor Gray
        exit 0
    }
    default {
        Write-Host "Invalid choice. Exiting..." -ForegroundColor Red
        exit 1
    }
}

