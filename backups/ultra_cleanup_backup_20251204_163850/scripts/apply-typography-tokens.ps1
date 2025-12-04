#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Apply Typography Tokens - Replace hardcoded fontSize values with textVariants

.DESCRIPTION
    This script scans .tsx files and replaces hardcoded fontSize properties
    with appropriate typography.textVariants for consistent design system usage.

.PARAMETER RootPath
    The root directory to scan for .tsx files. Defaults to "apps"

.EXAMPLE
    .\apply-typography-tokens.ps1 -RootPath "apps"
    .\apply-typography-tokens.ps1 -RootPath "shared"
#>

param(
    [string]$RootPath = "apps"
)

# Typography textVariants mapping
$typographyVariants = @{
    # Display variants (large headers)
    "fontSize: 32" = "displayLg"; "fontSize:32" = "displayLg"
    "fontSize: 28" = "headingLg"; "fontSize:28" = "headingLg"
    "fontSize: 24" = "headingMd"; "fontSize:24" = "headingMd"

    # Heading variants
    "fontSize: 22" = "headingSm"; "fontSize:22" = "headingSm"
    "fontSize: 20" = "subheadingLg"; "fontSize:20" = "subheadingLg"
    "fontSize: 18" = "subheadingMd"; "fontSize:18" = "subheadingMd"
    "fontSize: 16" = "bodyLg"; "fontSize:16" = "bodyLg"

    # Body variants
    "fontSize: 14" = "bodyMd"; "fontSize:14" = "bodyMd"
    "fontSize: 13" = "bodySm"; "fontSize:13" = "bodySm"

    # Small variants
    "fontSize: 12" = "caption"; "fontSize:12" = "caption"
    "fontSize: 11" = "micro"; "fontSize:11" = "micro"
    "fontSize: 10" = "micro"; "fontSize:10" = "micro"
}

Write-Host "🎨 Applying Typography Tokens..." -ForegroundColor Cyan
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

        foreach ($size in $typographyVariants.Keys) {
            $variant = $typographyVariants[$size]

            # Pattern for React Native StyleSheet
            $rnPattern = [regex]::Escape($size) + "\s*,\s*lineHeight:\s*\d+"
            if ($content -match $rnPattern) {
                # Replace with textVariants reference
                $newValue = "typography.textVariants.$variant"
                $content = $content -replace $rnPattern, $newValue
                $fileReplacements++
            }

            # Pattern for inline styles
            $inlinePattern = "fontSize:\s*" + [regex]::Escape($size.Replace("fontSize: ", ""))
            if ($content -match $inlinePattern) {
                $newValue = "typography.textVariants.$variant"
                $content = $content -replace $inlinePattern, $newValue
                $fileReplacements++
            }
        }

        if ($fileReplacements -gt 0) {
            Set-Content $filePath $content
            Write-Host "✅ $relativePath - $fileReplacements replacements" -ForegroundColor Green
            $filesProcessed++
            $totalReplacements += $fileReplacements
        }
    }

Write-Host "`n🎉 Typography tokens applied successfully!" -ForegroundColor Green
Write-Host "📊 Summary:" -ForegroundColor Cyan
Write-Host "   Files processed: $filesProcessed" -ForegroundColor White
Write-Host "   Total replacements: $totalReplacements" -ForegroundColor White
Write-Host "`n💡 Next steps:" -ForegroundColor Yellow
Write-Host "   - Import typography from shared/ui/theme" -ForegroundColor White
Write-Host "   - Run pnpm run guards:typography-tokens to verify" -ForegroundColor White
Write-Host "   - Test components to ensure styling is correct" -ForegroundColor White
