#!/usr/bin/env pwsh
<#
    fix-orc-command.ps1
    Fixes ORC command by removing old function and updating profile
#>

Write-Host "`n=== FIXING ORC COMMAND ===" -ForegroundColor Cyan
Write-Host ""

# Step 1: Remove old ORC function from memory
Write-Host "[1/4] Removing old ORC function from memory..." -ForegroundColor Yellow
Remove-Item Function:ORC -ErrorAction SilentlyContinue
Write-Host "  ✓ Old function removed" -ForegroundColor Green

# Step 2: Update profile
Write-Host "[2/4] Updating PowerShell profile..." -ForegroundColor Yellow
$updateScript = Join-Path $PSScriptRoot "update-orc-profile.ps1"
if (Test-Path $updateScript) {
    & pwsh $updateScript
    Write-Host "  ✓ Profile updated" -ForegroundColor Green
} else {
    Write-Host "  ✗ update-orc-profile.ps1 not found!" -ForegroundColor Red
    exit 1
}

# Step 3: Reload profile
Write-Host "[3/4] Reloading PowerShell profile..." -ForegroundColor Yellow
try {
    . $PROFILE
    Write-Host "  ✓ Profile reloaded" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Failed to reload profile: $_" -ForegroundColor Red
    exit 1
}

# Step 4: Verify ORC function
Write-Host "[4/4] Verifying ORC function..." -ForegroundColor Yellow
$orcCmd = Get-Command ORC -ErrorAction SilentlyContinue

if (-not $orcCmd) {
    Write-Host "  ✗ ORC function not found after reload!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Try manually:" -ForegroundColor Yellow
    Write-Host "  . `$PROFILE" -ForegroundColor White
    exit 1
}

Write-Host "  ✓ ORC function found" -ForegroundColor Green

# Check parameters
$hasReactivate = $orcCmd.Parameters.ContainsKey('Reactivate')
$hasFullAnalysis = $orcCmd.Parameters.ContainsKey('FullAnalysis')

Write-Host ""
Write-Host "Parameter Status:" -ForegroundColor Cyan
if ($hasReactivate) {
    Write-Host "  ✅ -Reactivate     : Available" -ForegroundColor Green
} else {
    Write-Host "  ❌ -Reactivate     : MISSING" -ForegroundColor Red
}

if ($hasFullAnalysis) {
    Write-Host "  ✅ -FullAnalysis   : Available" -ForegroundColor Green
} else {
    Write-Host "  ❌ -FullAnalysis   : MISSING" -ForegroundColor Red
}

Write-Host ""

if ($hasReactivate -and $hasFullAnalysis) {
    Write-Host "✅ SUCCESS! ORC command is fully configured." -ForegroundColor Green
    Write-Host ""
    Write-Host "Available commands:" -ForegroundColor Cyan
    Write-Host "  ORC                 - Status & Pulse View" -ForegroundColor White
    Write-Host "  ORC -FullAnalysis   - Status + Full Analysis suggestion" -ForegroundColor White
    Write-Host "  ORC -Reactivate     - Full Orchestrator Reactivation" -ForegroundColor White
    Write-Host ""
    Write-Host "Test it now:" -ForegroundColor Yellow
    Write-Host "  ORC" -ForegroundColor Gray
} else {
    Write-Host "⚠️  WARNING: Some parameters are still missing!" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "The profile may need to be manually reloaded in your terminal:" -ForegroundColor Yellow
    Write-Host "  . `$PROFILE" -ForegroundColor White
    Write-Host ""
    Write-Host "Or restart your terminal session." -ForegroundColor Yellow
    exit 1
}
