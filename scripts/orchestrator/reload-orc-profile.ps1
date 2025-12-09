#!/usr/bin/env pwsh
<#
    reload-orc-profile.ps1
    Reloads PowerShell profile to apply ORC function updates
#>

Write-Host "`n=== Reloading PowerShell Profile ===" -ForegroundColor Cyan
Write-Host ""

$profilePath = $PROFILE

if (-not (Test-Path $profilePath)) {
    Write-Host "Profile not found at: $profilePath" -ForegroundColor Red
    Write-Host "Run: pwsh scripts/orchestrator/setup-orc-command.ps1" -ForegroundColor Yellow
    exit 1
}

Write-Host "Profile path: $profilePath" -ForegroundColor White
Write-Host ""

try {
    # Remove existing ORC function if it exists (to avoid conflicts)
    if (Get-Command ORC -ErrorAction SilentlyContinue) {
        Remove-Item Function:ORC -ErrorAction SilentlyContinue
        Write-Host "Removed old ORC function from memory." -ForegroundColor Yellow
    }
    
    # Reload profile
    . $profilePath
    
    Write-Host "✅ Profile reloaded successfully!" -ForegroundColor Green
    Write-Host ""
    
    # Test ORC function
    $orcCmd = Get-Command ORC -ErrorAction SilentlyContinue
    if ($orcCmd) {
        Write-Host "✅ ORC function is available." -ForegroundColor Green
        Write-Host ""
        Write-Host "Available parameters:" -ForegroundColor Cyan
        $params = $orcCmd.Parameters.GetEnumerator() | Where-Object { $_.Key -ne 'RepoRoot' } | ForEach-Object {
            Write-Host "  • -$($_.Key)" -ForegroundColor White
        }
        if (-not $params) {
            Write-Host "  (No additional parameters - this is the old version)" -ForegroundColor Yellow
            Write-Host "  Run: pwsh scripts/orchestrator/update-orc-profile.ps1" -ForegroundColor Yellow
        }
        Write-Host ""
        Write-Host "Usage:" -ForegroundColor Cyan
        Write-Host "  ORC                 - Show orchestrator status (Read-Only)" -ForegroundColor White
        Write-Host "  ORC -FullAnalysis   - Show status + suggest full-analysis task" -ForegroundColor White
        Write-Host "  ORC -Reactivate     - Full orchestrator reactivation (ANALYZE ONLY)" -ForegroundColor White
        Write-Host ""
        Write-Host "Test it now:" -ForegroundColor Cyan
        Write-Host "  ORC" -ForegroundColor Yellow
        Write-Host ""
    } else {
        Write-Host "⚠️  ORC function not found in profile." -ForegroundColor Yellow
        Write-Host "Run: pwsh scripts/orchestrator/update-orc-profile.ps1" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Error reloading profile: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "Try manually:" -ForegroundColor Yellow
    Write-Host "  . `$PROFILE" -ForegroundColor White
    exit 1
}
