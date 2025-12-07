# ======================================================
# Layer 10: Human Decision Panel Generator
# ======================================================
# Orchestrator Charter v1.0 - Human Decision Panel & Terminal Guidance
# ======================================================

function Show-DecisionPanel {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Task,
        [Parameter(Mandatory = $true)]
        [psobject]$ActiveReport,
        [Parameter(Mandatory = $true)]
        [psobject]$NextStep,
        [Parameter(Mandatory = $true)]
        [string]$SessionId
    )
    
    Write-Host "`n" + ("=" * 80) -ForegroundColor Cyan
    Write-Host "ORCHESTRATOR DECISION PANEL" -ForegroundColor Cyan
    Write-Host ("=" * 80) -ForegroundColor Cyan
    Write-Host ""
    
    Write-Host "Task: $Task" -ForegroundColor Yellow
    Write-Host "Session: $SessionId" -ForegroundColor Yellow
    Write-Host ""
    
    # Summary
    Write-Host "Summary:" -ForegroundColor Green
    Write-Host "  - Analysis completed successfully" -ForegroundColor White
    Write-Host "  - Active report: registry/orchestrator/reports/active-report.json" -ForegroundColor White
    if ($NextStep) {
        Write-Host "  - Next recommended step: $($NextStep.id) - $($NextStep.name)" -ForegroundColor White
        Write-Host "  - Reason: $($NextStep.reason)" -ForegroundColor Gray
    }
    Write-Host ""
    
    # Options
    Write-Host "What would you like to do?" -ForegroundColor Green
    Write-Host ""
    Write-Host "  a) Apply suggested safe fixes only (no Git)" -ForegroundColor White
    Write-Host "     Risk: LOW" -ForegroundColor Green
    Write-Host "     Recommendation: YES, if changes are logical" -ForegroundColor Green
    Write-Host "     Action: Execute plan operations, update indexes, no git commit" -ForegroundColor Gray
    Write-Host ""
    Write-Host "  b) Apply + Git Commit (no Push)" -ForegroundColor White
    Write-Host "     Risk: MEDIUM" -ForegroundColor Yellow
    Write-Host "     Recommendation: Only if repo is stable" -ForegroundColor Yellow
    Write-Host "     Action: Execute plan + git commit (requires AllowGitCommit flag)" -ForegroundColor Gray
    Write-Host ""
    Write-Host "  c) Re-run analysis" -ForegroundColor White
    Write-Host "     Risk: ZERO" -ForegroundColor Green
    Write-Host "     Recommendation: Good before major changes" -ForegroundColor Green
    Write-Host "     Action: Restart analysis with fresh snapshot" -ForegroundColor Gray
    Write-Host ""
    Write-Host "  d) Skip this task and move to next recommended step" -ForegroundColor White
    Write-Host "     Risk: HIGH" -ForegroundColor Red
    Write-Host "     Recommendation: NOT RECOMMENDED - may leave gaps" -ForegroundColor Red
    Write-Host "     Action: Mark task as skipped, proceed to next step" -ForegroundColor Gray
    Write-Host ""
    
    # Terminal commands
    Write-Host "Terminal Commands (for manual verification):" -ForegroundColor Cyan
    Write-Host "  git status -sb" -ForegroundColor Gray
    Write-Host "  pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task full-analysis -Mode analyze" -ForegroundColor Gray
    Write-Host "  pwsh scripts/guards/check-all-guards.ps1" -ForegroundColor Gray
        Write-Host "  cat registry/orchestrator/reports/active-report.json | ConvertFrom-Json | ConvertTo-Json -Depth 10" -ForegroundColor Gray
    Write-Host ""
    
    $choice = Read-Host "Enter your choice (a/b/c/d)"
    
    return $choice
}

function Get-TerminalCommands {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Task,
        [Parameter(Mandatory = $true)]
        [psobject]$ActiveReport
    )
    
    $commands = @()
    
    # Base commands
    $commands += "git status -sb"
    $commands += "git log --oneline -5"
    
    # Task-specific commands
    switch ($Task.ToLowerInvariant()) {
        "full-analysis" {
            $commands += "pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task full-analysis -Mode analyze"
            $commands += "cat registry/orchestrator/reports/active-report.json | ConvertFrom-Json | ConvertTo-Json -Depth 10"
        }
        "business-logic-graph" {
            $commands += "cat contracts/logic/BusinessLogicGraph.json | ConvertFrom-Json | ConvertTo-Json -Depth 10"
        }
        "dependency-scan" {
            $commands += "cat registry/DEPENDENCY_MAP.json | ConvertFrom-Json | ConvertTo-Json -Depth 10"
        }
        "sync-path-index" {
            $commands += "cat registry/PATH_INDEX.json | ConvertFrom-Json | ConvertTo-Json -Depth 10"
        }
    }
    
    return $commands
}

