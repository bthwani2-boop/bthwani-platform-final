#!/usr/bin/env pwsh
<#
    force-reload-orc.ps1
    Forcefully removes old ORC function and reloads updated version
#>

Write-Host "`n=== Force Reload ORC Function ===" -ForegroundColor Cyan
Write-Host ""

# Step 1: Remove old ORC function from memory
Write-Host "[1/3] Removing old ORC function from memory..." -ForegroundColor Yellow
Remove-Item Function:ORC -ErrorAction SilentlyContinue
Remove-Item Alias:ORC -ErrorAction SilentlyContinue
Write-Host "✅ Old function removed" -ForegroundColor Green
Write-Host ""

# Step 2: Update profile
Write-Host "[2/3] Updating PowerShell profile..." -ForegroundColor Yellow
$updateScript = Join-Path $PSScriptRoot "update-orc-profile.ps1"
if (Test-Path $updateScript) {
    & $updateScript
    Write-Host "✅ Profile updated" -ForegroundColor Green
} else {
    Write-Host "❌ update-orc-profile.ps1 not found!" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Step 3: Reload profile
Write-Host "[3/3] Reloading PowerShell profile..." -ForegroundColor Yellow
try {
    . $PROFILE
    Write-Host "✅ Profile reloaded" -ForegroundColor Green
    Write-Host ""
    
    # Verify ORC function
    $orcCmd = Get-Command ORC -ErrorAction SilentlyContinue
    if ($orcCmd) {
        Write-Host "✅ ORC function is now loaded!" -ForegroundColor Green
        Write-Host ""
        
        # Check parameters
        $hasReactivate = $orcCmd.Parameters.ContainsKey('Reactivate')
        $hasFullAnalysis = $orcCmd.Parameters.ContainsKey('FullAnalysis')
        
        Write-Host "Parameters check:" -ForegroundColor Cyan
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
        
        Write-Host ""
        
        if ($hasReactivate -and $hasFullAnalysis) {
            Write-Host "🎉 SUCCESS! All ORC commands are now available:" -ForegroundColor Green
            Write-Host ""
            Write-Host "  ORC                 - Status & Pulse View" -ForegroundColor White
            Write-Host "  ORC -FullAnalysis   - Status + Full Analysis suggestion" -ForegroundColor White
            Write-Host "  ORC -Reactivate     - Full Orchestrator Reactivation" -ForegroundColor White
            Write-Host ""
        } else {
            Write-Host "⚠️  Some parameters are still missing. Try restarting your terminal." -ForegroundColor Yellow
        }
    } else {
        Write-Host "❌ ORC function not found after reload!" -ForegroundColor Red
        Write-Host "Try: pwsh scripts/orchestrator/setup-orc-command.ps1" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Error reloading profile: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "Try manually:" -ForegroundColor Yellow
    Write-Host "  . `$PROFILE" -ForegroundColor White
    exit 1
}
