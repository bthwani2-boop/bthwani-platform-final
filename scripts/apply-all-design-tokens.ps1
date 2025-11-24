#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Apply All Design Tokens - Comprehensive token migration script

.DESCRIPTION
    This script runs all individual token application scripts in sequence
    to migrate hardcoded values to design system tokens.

.PARAMETER RootPath
    The root directory to scan for .tsx files. Defaults to "apps"

.EXAMPLE
    .\apply-all-design-tokens.ps1 -RootPath "apps"
    .\apply-all-design-tokens.ps1 -RootPath "shared"
#>

param(
    [string]$RootPath = "apps"
)

Write-Host "🎨 Applying All Design System Tokens" -ForegroundColor Magenta
Write-Host "==========================================" -ForegroundColor Magenta
Write-Host "📁 Target directory: $RootPath" -ForegroundColor Yellow
Write-Host ""

# Check if individual scripts exist
$scripts = @(
    "scripts\apply-typography-tokens.ps1",
    "scripts\apply-spacing-tokens.ps1",
    "scripts\apply-border-radius-tokens.ps1",
    "scripts\apply-shadow-tokens.ps1"
)

$missingScripts = @()
foreach ($script in $scripts) {
    if (!(Test-Path $script)) {
        $missingScripts += $script
    }
}

if ($missingScripts.Count -gt 0) {
    Write-Host "❌ Missing required scripts:" -ForegroundColor Red
    foreach ($script in $missingScripts) {
        Write-Host "   - $script" -ForegroundColor Red
    }
    exit 1
}

Write-Host "✅ All required scripts found" -ForegroundColor Green
Write-Host ""

# Run each script in sequence
$totalStartTime = Get-Date

$scriptResults = @()

foreach ($script in $scripts) {
    $scriptName = [System.IO.Path]::GetFileNameWithoutExtension($script)
    Write-Host "🚀 Running $scriptName..." -ForegroundColor Cyan

    $startTime = Get-Date

    try {
        $result = & $script -RootPath $RootPath 2>&1
        $endTime = Get-Date
        $duration = $endTime - $startTime

        $scriptResults += @{
            Name = $scriptName
            Success = $true
            Duration = $duration
            Output = $result
        }

        Write-Host "✅ $scriptName completed in $($duration.TotalSeconds.ToString("F2"))s" -ForegroundColor Green
        Write-Host ""

    } catch {
        $endTime = Get-Date
        $duration = $endTime - $startTime

        $scriptResults += @{
            Name = $scriptName
            Success = $false
            Duration = $duration
            Error = $_.Exception.Message
        }

        Write-Host "❌ $scriptName failed after $($duration.TotalSeconds.ToString("F2"))s" -ForegroundColor Red
        Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
        Write-Host ""
    }
}

$totalEndTime = Get-Date
$totalDuration = $totalEndTime - $totalStartTime

# Summary
Write-Host "📊 Migration Summary" -ForegroundColor Magenta
Write-Host "===================" -ForegroundColor Magenta

$successfulScripts = $scriptResults | Where-Object { $_.Success }
$failedScripts = $scriptResults | Where-Object { -not $_.Success }

Write-Host "⏱️  Total time: $($totalDuration.TotalMinutes.ToString("F2")) minutes" -ForegroundColor White
Write-Host "✅ Successful: $($successfulScripts.Count)" -ForegroundColor Green
Write-Host "❌ Failed: $($failedScripts.Count)" -ForegroundColor Red
Write-Host ""

if ($failedScripts.Count -gt 0) {
    Write-Host "❌ Failed scripts:" -ForegroundColor Red
    foreach ($script in $failedScripts) {
        Write-Host "   - $($script.Name): $($script.Error)" -ForegroundColor Red
    }
    Write-Host ""
}

Write-Host "🎯 Next Steps:" -ForegroundColor Yellow
Write-Host "   1. Run 'pnpm run lint' to check for any syntax errors" -ForegroundColor White
Write-Host "   2. Run guards to verify token usage:" -ForegroundColor White
Write-Host "      - pnpm run guards:typography-tokens" -ForegroundColor White
Write-Host "      - pnpm run guards:spacing-tokens" -ForegroundColor White
Write-Host "      - pnpm run guards:border-radius-tokens" -ForegroundColor White
Write-Host "      - pnpm run guards:shadow-tokens" -ForegroundColor White
Write-Host "   3. Test components to ensure styling is correct" -ForegroundColor White
Write-Host "   4. Update imports in modified files if needed" -ForegroundColor White

if ($successfulScripts.Count -eq $scripts.Count) {
    Write-Host ""
    Write-Host "🎉 All design tokens applied successfully!" -ForegroundColor Green
    Write-Host "   Your codebase is now using the BThwani Design System! 🚀" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "⚠️  Some scripts failed. Please review the errors above." -ForegroundColor Yellow
    exit 1
}
