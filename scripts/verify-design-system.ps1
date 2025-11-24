#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Verify Design System Implementation - Comprehensive validation

.DESCRIPTION
    This script runs all design system guards and checks to ensure
    the implementation is complete and correct.

.EXAMPLE
    .\verify-design-system.ps1
#>

Write-Host "🔍 Verifying BThwani Design System Implementation" -ForegroundColor Magenta
Write-Host "=================================================" -ForegroundColor Magenta
Write-Host ""

$startTime = Get-Date

# Check if pnpm is available
try {
    $null = Get-Command pnpm -ErrorAction Stop
    Write-Host "✅ pnpm is available" -ForegroundColor Green
} catch {
    Write-Host "❌ pnpm is not available. Please install pnpm first." -ForegroundColor Red
    exit 1
}

# Run linting first
Write-Host "`n🔧 Running ESLint..." -ForegroundColor Cyan
try {
    $lintResult = pnpm run lint 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ ESLint passed - No errors or warnings" -ForegroundColor Green
    } else {
        Write-Host "⚠️  ESLint completed with issues (this may be normal during migration)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ ESLint failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Check guards
$guards = @(
    @{ Name = "UI Tokens"; Command = "guards:ui-tokens" },
    @{ Name = "Typography Tokens"; Command = "guards:typography-tokens" },
    @{ Name = "Spacing Tokens"; Command = "guards:spacing-tokens" },
    @{ Name = "Border Radius Tokens"; Command = "guards:border-radius-tokens" },
    @{ Name = "Shadow Tokens"; Command = "guards:shadow-tokens" }
)

Write-Host "`n🛡️  Running Design System Guards..." -ForegroundColor Cyan

$guardResults = @()

foreach ($guard in $guards) {
    Write-Host "   Checking $($guard.Name)..." -ForegroundColor White

    try {
        $guardOutput = pnpm run $guard.Command 2>&1
        $exitCode = $LASTEXITCODE

        if ($exitCode -eq 0) {
            $violations = 0
        } else {
            # Try to extract violation count from output
            $violationMatch = $guardOutput -match "Found (\d+) .* violation"
            if ($violationMatch) {
                $violations = [int]$matches[1]
            } else {
                $violations = -1 # Unknown
            }
        }

        $guardResults += @{
            Name = $guard.Name
            Success = ($exitCode -eq 0)
            Violations = $violations
            Output = $guardOutput
        }

        if ($exitCode -eq 0) {
            Write-Host "      ✅ Passed" -ForegroundColor Green
        } else {
            Write-Host "      ⚠️  $($violations) violations found" -ForegroundColor Yellow
        }

    } catch {
        $guardResults += @{
            Name = $guard.Name
            Success = $false
            Violations = -1
            Error = $_.Exception.Message
        }
        Write-Host "      ❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Check Tailwind config generation
Write-Host "`n🎨 Checking Tailwind Config Generation..." -ForegroundColor Cyan
try {
    $tailwindResult = pnpm run generate:tailwind 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Tailwind config generation successful" -ForegroundColor Green
    } else {
        Write-Host "❌ Tailwind config generation failed" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Tailwind config generation error: $($_.Exception.Message)" -ForegroundColor Red
}

# Check for required files
Write-Host "`n📁 Checking Design System Files..." -ForegroundColor Cyan

$requiredFiles = @(
    "designsystem/THEME_TOKENS.json",
    "shared/src/ui/theme/index.ts",
    "shared/src/ui/theme/colors.ts",
    "shared/src/ui/theme/typography.ts",
    "shared/src/ui/theme/spacing.ts",
    "shared/src/ui/theme/border-radius.ts",
    "shared/src/ui/theme/shadows.ts"
)

$missingFiles = @()
foreach ($file in $requiredFiles) {
    if (Test-Path $file) {
        Write-Host "   ✅ $file" -ForegroundColor Green
    } else {
        Write-Host "   ❌ $file" -ForegroundColor Red
        $missingFiles += $file
    }
}

$endTime = Get-Date
$duration = $endTime - $startTime

# Final Summary
Write-Host "`n📊 Design System Verification Summary" -ForegroundColor Magenta
Write-Host "=====================================" -ForegroundColor Magenta

Write-Host "⏱️  Verification time: $($duration.TotalSeconds.ToString("F2"))s" -ForegroundColor White
Write-Host ""

# ESLint status
Write-Host "🔧 ESLint: " -NoNewline
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Clean" -ForegroundColor Green
} else {
    Write-Host "⚠️  Issues found" -ForegroundColor Yellow
}

# Guards summary
$passedGuards = ($guardResults | Where-Object { $_.Success }).Count
$totalGuards = $guards.Count
Write-Host "🛡️  Guards: $passedGuards/$totalGuards passed" -NoNewline
if ($passedGuards -eq $totalGuards) {
    Write-Host " ✅" -ForegroundColor Green
} else {
    Write-Host " ⚠️" -ForegroundColor Yellow
}

# Files summary
$presentFiles = $requiredFiles.Count - $missingFiles.Count
$totalFiles = $requiredFiles.Count
Write-Host "📁 Files: $presentFiles/$totalFiles present" -NoNewline
if ($missingFiles.Count -eq 0) {
    Write-Host " ✅" -ForegroundColor Green
} else {
    Write-Host " ❌" -ForegroundColor Red
}

# Detailed guard results
Write-Host "`n🛡️  Guard Details:" -ForegroundColor Cyan
foreach ($result in $guardResults) {
    Write-Host "   $($result.Name): " -NoNewline
    if ($result.Success) {
        Write-Host "✅ 0 violations" -ForegroundColor Green
    } elseif ($result.Violations -ge 0) {
        Write-Host "⚠️ $($result.Violations) violations" -ForegroundColor Yellow
    } else {
        Write-Host "❌ Failed" -ForegroundColor Red
    }
}

if ($missingFiles.Count -gt 0) {
    Write-Host "`n❌ Missing Files:" -ForegroundColor Red
    foreach ($file in $missingFiles) {
        Write-Host "   - $file" -ForegroundColor Red
    }
}

# Recommendations
Write-Host "`n💡 Recommendations:" -ForegroundColor Yellow
if ($passedGuards -lt $totalGuards) {
    Write-Host "   - Run token application scripts to fix violations" -ForegroundColor White
    Write-Host "   - Use .\scripts\apply-all-design-tokens.ps1 for bulk migration" -ForegroundColor White
}
if ($missingFiles.Count -gt 0) {
    Write-Host "   - Ensure all design system files are present" -ForegroundColor White
}
Write-Host "   - Run comprehensive tests to verify UI consistency" -ForegroundColor White
Write-Host "   - Consider adding Storybook stories for components" -ForegroundColor White

# Final status
$allGood = ($LASTEXITCODE -eq 0) -and ($passedGuards -eq $totalGuards) -and ($missingFiles.Count -eq 0)

Write-Host "`n🎯 Final Status: " -NoNewline
if ($allGood) {
    Write-Host "🎉 Design System Fully Implemented!" -ForegroundColor Green
    Write-Host "   Your codebase is now using consistent design tokens! 🚀" -ForegroundColor Green
} else {
    Write-Host "⚠️  Implementation In Progress" -ForegroundColor Yellow
    Write-Host "   Complete the remaining issues above for full compliance." -ForegroundColor Yellow
}
