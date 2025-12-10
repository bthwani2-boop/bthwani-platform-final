# ======================================================
# Enable APPLY Mode - Force Mode A
# ======================================================
# This script enables APPLY operations by forcing Mode A
# ======================================================

[CmdletBinding()]
param(
    [string]$RepoRoot = (Get-Location).Path
)

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " ENABLE APPLY MODE (Force Mode A)" -ForegroundColor Cyan
Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$orchestratorPath = Join-Path $RepoRoot "scripts\orchestrator\universal-agent-orchestrator.ps1"

if (-not (Test-Path $orchestratorPath)) {
    Write-Error "Cannot find orchestrator at: $orchestratorPath"
    exit 1
}

Write-Host "This will enable AUTO-APPLY mode:" -ForegroundColor White
Write-Host "  • Forces Mode A (STRUCTURED) to enable APPLY operations" -ForegroundColor Gray
Write-Host "  • Automatically transitions from ANALYZE to APPLY after analysis" -ForegroundColor Gray
Write-Host "  • Auto-approves plans and proceeds to execution" -ForegroundColor Gray
Write-Host ""
Write-Host "Mode A allows:" -ForegroundColor Yellow
Write-Host "  • ANALYZE operations" -ForegroundColor Gray
Write-Host "  • APPLY operations (auto-approved in this mode)" -ForegroundColor Gray
Write-Host ""
Write-Host "Mode B (current) only allows:" -ForegroundColor Yellow
Write-Host "  • ANALYZE operations only" -ForegroundColor Gray
Write-Host ""
Write-Host "⚠️  WARNING: Auto-apply will execute changes automatically!" -ForegroundColor Yellow
Write-Host "   Make sure you're on a feature branch (not main/master)." -ForegroundColor Yellow
Write-Host ""

$confirm = Read-Host "Continue to enable AUTO-APPLY mode? (y/N)"
if ($confirm -ne "y" -and $confirm -ne "Y") {
    Write-Host "Operation cancelled." -ForegroundColor Yellow
    exit 0
}

Write-Host ""
Write-Host "Running orchestrator with AutoApply..." -ForegroundColor Cyan
Write-Host ""

try {
    Push-Location $RepoRoot
    & pwsh $orchestratorPath -Task "full-analysis" -Mode "analyze" -AutoApply
    
    Write-Host ""
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Green
    Write-Host " AUTO-APPLY MODE ENABLED" -ForegroundColor Green
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Green
    Write-Host ""
    Write-Host "Auto-apply mode is now active. The orchestrator will:" -ForegroundColor White
    Write-Host "  1. Run analysis (ANALYZE mode)" -ForegroundColor Gray
    Write-Host "  2. Generate plan automatically" -ForegroundColor Gray
    Write-Host "  3. Auto-approve the plan" -ForegroundColor Gray
    Write-Host "  4. Automatically transition to APPLY mode" -ForegroundColor Gray
    Write-Host "  5. Execute all operations" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Usage:" -ForegroundColor Yellow
    Write-Host "  • ORC <Task> analyze -AutoApply" -ForegroundColor Cyan
    Write-Host "  • ORC <Task> -AutoApply" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "⚠️  Important:" -ForegroundColor Yellow
    Write-Host "  • Make sure you're on a feature branch (not main/master)" -ForegroundColor Gray
    Write-Host "  • Review the plan before it auto-applies" -ForegroundColor Gray
    Write-Host "  • All operations will be executed automatically" -ForegroundColor Gray
    Write-Host ""
    
    Pop-Location
} catch {
    Write-Host ""
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Red
    Write-Host " ERROR" -ForegroundColor Red
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Red
    Write-Host ""
    Write-Error $_
    Pop-Location -ErrorAction SilentlyContinue
    exit 1
}

