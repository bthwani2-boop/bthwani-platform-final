# ======================================================
# Set Auto-Apply as Default Mode
# ======================================================
# This script configures the orchestrator to use AutoApply by default
# ======================================================

[CmdletBinding()]
param(
    [string]$RepoRoot = (Get-Location).Path
)

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " SET AUTO-APPLY AS DEFAULT MODE" -ForegroundColor Cyan
Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$orchestratorPath = Join-Path $RepoRoot "scripts\orchestrator\universal-agent-orchestrator.ps1"
$orcCommandPath = Join-Path $RepoRoot "scripts\orchestrator\orc-command.ps1"

if (-not (Test-Path $orchestratorPath)) {
    Write-Error "Cannot find orchestrator at: $orchestratorPath"
    exit 1
}

Write-Host "This will configure the orchestrator to:" -ForegroundColor White
Write-Host "  • Always use Mode A (STRUCTURED)" -ForegroundColor Gray
Write-Host "  • Automatically transition from ANALYZE to APPLY" -ForegroundColor Gray
Write-Host "  • Auto-approve plans and execute operations" -ForegroundColor Gray
Write-Host ""
Write-Host "⚠️  WARNING: This enables automatic execution!" -ForegroundColor Yellow
Write-Host "   Make sure you understand the implications." -ForegroundColor Yellow
Write-Host ""

$confirm = Read-Host "Continue? (y/N)"
if ($confirm -ne "y" -and $confirm -ne "Y") {
    Write-Host "Operation cancelled." -ForegroundColor Yellow
    exit 0
}

# Update orc-command.ps1 to include AutoApply by default
if (Test-Path $orcCommandPath) {
    Write-Host ""
    Write-Host "Updating orc-command.ps1 to include AutoApply..." -ForegroundColor Cyan
    
    $orcContent = Get-Content $orcCommandPath -Raw
    $newOrcContent = $orcContent -replace 'ORC -Reactivate', 'ORC -Reactivate -AutoApply'
    $newOrcContent = $newOrcContent -replace '-Task "full-analysis" -Mode "analyze"', '-Task "full-analysis" -Mode "analyze" -AutoApply'
    
    Set-Content -Path $orcCommandPath -Value $newOrcContent -Encoding UTF8
    Write-Host "  ✓ Updated orc-command.ps1" -ForegroundColor Green
}

Write-Host ""
Write-Host "══════════════════════════════════════════════" -ForegroundColor Green
Write-Host " AUTO-APPLY MODE CONFIGURED" -ForegroundColor Green
Write-Host "══════════════════════════════════════════════" -ForegroundColor Green
Write-Host ""
Write-Host "From now on, use:" -ForegroundColor White
Write-Host "  • ORC <Task> -AutoApply" -ForegroundColor Cyan
Write-Host "  • ORC <Task> analyze -AutoApply" -ForegroundColor Cyan
Write-Host ""
Write-Host "Or run directly:" -ForegroundColor White
Write-Host "  pwsh scripts\orchestrator\universal-agent-orchestrator.ps1 -Task <task> -Mode analyze -AutoApply" -ForegroundColor Cyan
Write-Host ""

