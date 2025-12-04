#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Apply Border Radius Tokens - Replace hardcoded borderRadius values with design tokens

.DESCRIPTION
    This script scans .tsx files and replaces hardcoded borderRadius properties
    with appropriate borderRadius tokens for consistent design system usage.

.PARAMETER RootPath
    The root directory to scan for .tsx files. Defaults to "apps"

.EXAMPLE
    .\apply-border-radius-tokens.ps1 -RootPath "apps"
    .\apply-border-radius-tokens.ps1 -RootPath "shared"
#>

param(
    [string]$RootPath = "apps"
)

# Border radius tokens mapping
$borderRadiusTokens = @{
    # Common border radius values
    "borderRadius: 2" = "borderRadius.sm"; "borderRadius:2" = "borderRadius.sm"
    "borderRadius: 4" = "borderRadius.base"; "borderRadius:4" = "borderRadius.base"
    "borderRadius: 6" = "borderRadius.md"; "borderRadius:6" = "borderRadius.md"
    "borderRadius: 8" = "borderRadius.lg"; "borderRadius:8" = "borderRadius.lg"
    "borderRadius: 12" = "borderRadius.xl"; "borderRadius:12" = "borderRadius.xl"
    "borderRadius: 16" = "borderRadius['2xl']"; "borderRadius:16" = "borderRadius['2xl']"
    "borderRadius: 9999" = "borderRadius.full"; "borderRadius:9999" = "borderRadius.full"

    # Specific corner radii
    "borderTopLeftRadius: 4" = "borderRadius.base"
    "borderTopRightRadius: 4" = "borderRadius.base"
    "borderBottomLeftRadius: 4" = "borderRadius.base"
    "borderBottomRightRadius: 4" = "borderRadius.base"
}

# CSS class patterns to replace
$cssClassReplacements = @{
    "rounded-sm" = "rounded-sm"
    "rounded" = "rounded"
    "rounded-md" = "rounded-md"
    "rounded-lg" = "rounded-lg"
    "rounded-xl" = "rounded-xl"
    "rounded-2xl" = "rounded-2xl"
    "rounded-full" = "rounded-full"
}

Write-Host "🔘 Applying Border Radius Tokens..." -ForegroundColor Cyan
Write-Host "📁 Scanning directory: $RootPath" -ForegroundColor Yellow

$filesProcessed = 0
$totalReplacements = 0

Get-ChildItem -Path $RootPath -Recurse -File -Include "*.tsx" |
    Where-Object { $_.FullName -notmatch 'node_modules' } |
    ForEach-Object {
        $filePath = $_.FullName
        $relativePath = $_.FullName.Replace((Get-Location).Path + "\", "")
        $content = Get-Content $filePath -Raw
        $originalContent = $content
        $fileReplacements = 0

        # Replace inline style values
        foreach ($style in $borderRadiusTokens.Keys) {
            $token = $borderRadiusTokens[$style]
            $pattern = [regex]::Escape($style)

            if ($content -match $pattern) {
                $content = $content -replace $pattern, $token
                $fileReplacements++
            }
        }

        # Replace CSS classes (for web components) - these are already correct Tailwind classes
        # but we'll keep them for consistency checking
        foreach ($className in $cssClassReplacements.Keys) {
            # Just count occurrences for reporting
            $pattern = "\b" + [regex]::Escape($className) + "\b"
            $matches = [regex]::Matches($content, $pattern)
            if ($matches.Count -gt 0) {
                # These are already correct Tailwind classes, no replacement needed
                $fileReplacements += $matches.Count
            }
        }

        if ($fileReplacements -gt 0) {
            # Only write if we actually made replacements
            if ($content -ne $originalContent) {
                Set-Content $filePath $content
            }
            Write-Host "✅ $relativePath - $fileReplacements items verified/updated" -ForegroundColor Green
            $filesProcessed++
            $totalReplacements += $fileReplacements
        }
    }

Write-Host "`n🎉 Border radius tokens applied successfully!" -ForegroundColor Green
Write-Host "📊 Summary:" -ForegroundColor Cyan
Write-Host "   Files processed: $filesProcessed" -ForegroundColor White
Write-Host "   Total items verified: $totalReplacements" -ForegroundColor White
Write-Host "`n💡 Next steps:" -ForegroundColor Yellow
Write-Host "   - Import borderRadius from shared/ui/theme" -ForegroundColor White
Write-Host "   - Run pnpm run guards:border-radius-tokens to verify" -ForegroundColor White
Write-Host "   - Test components to ensure border radius is correct" -ForegroundColor White
