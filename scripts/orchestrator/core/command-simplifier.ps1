# ======================================================
# Command Simplifier - Better UX for Developers
# ======================================================
# Enhancement: Simplified commands and better feedback
# ======================================================

function Invoke-QuickAnalysis {
    param(
        [Parameter(Mandatory = $false)]
        [string]$Task = "full-analysis",
        [Parameter(Mandatory = $false)]
        [switch]$Quick
    )
    
    $orchestratorPath = Join-Path $PSScriptRoot ".." "universal-agent-orchestrator.ps1"
    $orchestratorPath = Resolve-Path $orchestratorPath -ErrorAction SilentlyContinue
    
    if (-not $orchestratorPath) {
        Write-Error "Orchestrator not found. Please run from repository root."
        return
    }
    
    Write-Host "`n=== Quick Analysis ===" -ForegroundColor Cyan
    Write-Host "Task: $Task" -ForegroundColor White
    Write-Host "Mode: analyze" -ForegroundColor White
    Write-Host ""
    
    $cmd = "pwsh `"$orchestratorPath`" -Task `"$Task`" -Mode `"analyze`""
    
    if ($Quick) {
        Write-Host "Running quick analysis (cached results where possible)..." -ForegroundColor Yellow
    } else {
        Write-Host "Running full analysis..." -ForegroundColor Yellow
    }
    
    Invoke-Expression $cmd
}

function Show-OrchestratorStatus {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $statePath = Join-Path $RepoRoot "registry/orchestrator/orchestrator-state.json"
    
    if (-not (Test-Path $statePath)) {
        Write-Host "`nOrchestrator Status: ❌ NOT ACTIVE" -ForegroundColor Red
        Write-Host "Run activation command to enable orchestrator." -ForegroundColor Yellow
        return
    }
    
    try {
        $state = Get-Content $statePath -Raw | ConvertFrom-Json
        
        Write-Host "`n=== Orchestrator Status ===" -ForegroundColor Cyan
        Write-Host "Status: " -NoNewline
        if ($state.orchestrator_active) {
            Write-Host "✅ ACTIVE" -ForegroundColor Green
        } else {
            Write-Host "❌ INACTIVE" -ForegroundColor Red
        }
        
        Write-Host "Last Activated: $($state.last_activated_at)" -ForegroundColor White
        Write-Host "Last Session: $($state.last_session_id)" -ForegroundColor White
        Write-Host "Mode: $($state.approved_mode)" -ForegroundColor White
        Write-Host "Protection Level: $($state.protection_level)" -ForegroundColor White
        
        # Check heartbeat
        $heartbeatPath = Join-Path $RepoRoot "registry/orchestrator/orchestrator-heartbeat.json"
        if (Test-Path $heartbeatPath) {
            $heartbeat = Get-Content $heartbeatPath -Raw | ConvertFrom-Json
            $heartbeatAge = ((Get-Date) - [DateTime]::Parse($heartbeat.last_heartbeat)).TotalMinutes
            
            Write-Host "Heartbeat: " -NoNewline
            if ($heartbeatAge -lt 30) {
                Write-Host "✅ Active ($([Math]::Round($heartbeatAge, 1)) minutes ago)" -ForegroundColor Green
            } else {
                Write-Host "⚠️ Stale ($([Math]::Round($heartbeatAge, 1)) minutes ago)" -ForegroundColor Yellow
            }
        }
        
        Write-Host ""
    } catch {
        Write-Host "Failed to read orchestrator state: $_" -ForegroundColor Red
    }
}

function Get-QuickCommands {
    param()
    
    $commands = @{
        "Quick Analysis" = "pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task `"full-analysis`" -Mode `"analyze`""
        "Check Status" = "pwsh scripts/orchestrator/core/command-simplifier.ps1 -Function Show-OrchestratorStatus -RepoRoot `$PWD"
        "View Active Report" = "cat registry/orchestrator/reports/active-report.json | ConvertFrom-Json | ConvertTo-Json -Depth 10"
        "View Recent Sessions" = "Get-ChildItem registry/orchestrator/sessions/ | Sort-Object LastWriteTime -Descending | Select-Object -First 5"
        "Success Metrics" = "pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task `"success-metrics`" -Mode `"analyze`""
    }
    
    Write-Host "`n=== Quick Commands ===" -ForegroundColor Cyan
    foreach ($name in $commands.Keys) {
        Write-Host "`n$name" -ForegroundColor Yellow
        Write-Host "  $($commands[$name])" -ForegroundColor Gray
    }
    Write-Host ""
    
    return $commands
}

