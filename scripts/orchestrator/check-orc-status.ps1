#!/usr/bin/env pwsh
<#
    check-orc-status.ps1
    Checks if ORC command is properly configured with all parameters
#>

Write-Host "`n=== ORC Command Status Check ===" -ForegroundColor Cyan
Write-Host ""

$orcCmd = Get-Command ORC -ErrorAction SilentlyContinue

if (-not $orcCmd) {
    Write-Host "❌ ORC function not found in current session" -ForegroundColor Red
    Write-Host ""
    Write-Host "Solution:" -ForegroundColor Yellow
    Write-Host "  1. Run: pwsh scripts/orchestrator/setup-orc-command.ps1" -ForegroundColor White
    Write-Host "  2. Then: . `$PROFILE" -ForegroundColor White
    Write-Host ""
    exit 1
}

Write-Host "✅ ORC function is loaded" -ForegroundColor Green
Write-Host ""

# Check parameters
Write-Host "Available parameters:" -ForegroundColor Cyan
$hasReactivate = $orcCmd.Parameters.ContainsKey('Reactivate')
$hasFullAnalysis = $orcCmd.Parameters.ContainsKey('FullAnalysis')
$hasRepoRoot = $orcCmd.Parameters.ContainsKey('RepoRoot')

if ($hasReactivate) {
    Write-Host "  ✅ -Reactivate" -ForegroundColor Green
} else {
    Write-Host "  ❌ -Reactivate (MISSING)" -ForegroundColor Red
}

if ($hasFullAnalysis) {
    Write-Host "  ✅ -FullAnalysis" -ForegroundColor Green
} else {
    Write-Host "  ❌ -FullAnalysis (MISSING)" -ForegroundColor Red
}

if ($hasRepoRoot) {
    Write-Host "  ✅ -RepoRoot (optional)" -ForegroundColor Gray
}

Write-Host ""

# Check if all required parameters are present
if ($hasReactivate -and $hasFullAnalysis) {
    Write-Host "✅ All parameters available!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Usage:" -ForegroundColor Cyan
    Write-Host "  ORC                 - Status & Pulse View (Read-Only)" -ForegroundColor White
    Write-Host "  ORC -FullAnalysis   - Status + Full Analysis suggestion" -ForegroundColor White
    Write-Host "  ORC -Reactivate     - Full Orchestrator Reactivation (ANALYZE ONLY)" -ForegroundColor White
    Write-Host ""
    Write-Host "All commands are ready to use!" -ForegroundColor Green
} else {
    Write-Host "⚠️  Some parameters are missing!" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Action required:" -ForegroundColor Yellow
    Write-Host "  1. Run: pwsh scripts/orchestrator/update-orc-profile.ps1" -ForegroundColor White
    Write-Host "  2. Then reload profile: . `$PROFILE" -ForegroundColor White
    Write-Host ""
    Write-Host "Or use the reload script:" -ForegroundColor Yellow
    Write-Host "  pwsh scripts/orchestrator/reload-orc-profile.ps1" -ForegroundColor White
    Write-Host ""
    exit 1
}
