#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Apply Spacing Tokens - Replace hardcoded spacing values with design tokens

.DESCRIPTION
    This script scans .tsx files and replaces hardcoded margin, padding, width, height
    values with appropriate spacing tokens for consistent design system usage.

.PARAMETER RootPath
    The root directory to scan for .tsx files. Defaults to "apps"

.EXAMPLE
    .\apply-spacing-tokens.ps1 -RootPath "apps"
    .\apply-spacing-tokens.ps1 -RootPath "shared"
#>

param(
    [string]$RootPath = "apps"
)

# Spacing tokens mapping
$spacingTokens = @{
    # Margin patterns
    "margin: 4" = "spacing[1]"; "margin:4" = "spacing[1]"
    "margin: 8" = "spacing[2]"; "margin:8" = "spacing[2]"
    "margin: 12" = "spacing[3]"; "margin:12" = "spacing[3]"
    "margin: 16" = "spacing[4]"; "margin:16" = "spacing[4]"
    "margin: 20" = "spacing[5]"; "margin:20" = "spacing[5]"
    "margin: 24" = "spacing[6]"; "margin:24" = "spacing[6]"
    "margin: 32" = "spacing[8]"; "margin:32" = "spacing[8]"
    "margin: 40" = "spacing[10]"; "margin:40" = "spacing[10]"
    "margin: 48" = "spacing[12]"; "margin:48" = "spacing[12]"

    # Padding patterns
    "padding: 4" = "spacing[1]"; "padding:4" = "spacing[1]"
    "padding: 8" = "spacing[2]"; "padding:8" = "spacing[2]"
    "padding: 12" = "spacing[3]"; "padding:12" = "spacing[3]"
    "padding: 16" = "spacing[4]"; "padding:16" = "spacing[4]"
    "padding: 20" = "spacing[5]"; "padding:20" = "spacing[5]"
    "padding: 24" = "spacing[6]"; "padding:24" = "spacing[6]"
    "padding: 32" = "spacing[8]"; "padding:32" = "spacing[8]"

    # Width/Height patterns
    "width: 44" = "spacing[11]"; "width:44" = "spacing[11]"  # Touch target
    "height: 44" = "spacing[11]"; "height:44" = "spacing[11]" # Touch target
    "width: 48" = "spacing[12]"; "width:48" = "spacing[12]"
    "height: 48" = "spacing[12]"; "height:48" = "spacing[12]"
}

# CSS class patterns to replace
$cssClassReplacements = @{
    "m-1" = "m-1"; "m-2" = "m-2"; "m-3" = "m-3"; "m-4" = "m-4"
    "p-1" = "p-1"; "p-2" = "p-2"; "p-3" = "p-3"; "p-4" = "p-4"; "p-6" = "p-6"
    "w-11" = "w-11"; "h-11" = "h-11"  # Touch targets
}

Write-Host "📏 Applying Spacing Tokens..." -ForegroundColor Cyan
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
        foreach ($style in $spacingTokens.Keys) {
            $token = $spacingTokens[$style]
            $pattern = [regex]::Escape($style)

            if ($content -match $pattern) {
                $content = $content -replace $pattern, $token
                $fileReplacements++
            }
        }

        # Replace CSS classes (for web components)
        foreach ($className in $cssClassReplacements.Keys) {
            $tailwindClass = $cssClassReplacements[$className]
            $pattern = "\b" + [regex]::Escape($className) + "\b"

            if ($content -match $pattern) {
                $content = $content -replace $pattern, $tailwindClass
                $fileReplacements++
            }
        }

        # Special handling for React Native specific patterns
        $rnPatterns = @(
            @{ Pattern = "marginVertical:\s*(\d+)"; Replace = "marginVertical: spacing[$1]" },
            @{ Pattern = "marginHorizontal:\s*(\d+)"; Replace = "marginHorizontal: spacing[$1]" },
            @{ Pattern = "paddingVertical:\s*(\d+)"; Replace = "paddingVertical: spacing[$1]" },
            @{ Pattern = "paddingHorizontal:\s*(\d+)"; Replace = "paddingHorizontal: spacing[$1]" }
        )

        foreach ($rnPattern in $rnPatterns) {
            $regex = [regex] $rnPattern.Pattern
            $matches = $regex.Matches($content)

            foreach ($match in $matches) {
                $value = $match.Groups[1].Value
                $spacingIndex = switch ($value) {
                    "4" { "1" }
                    "8" { "2" }
                    "12" { "3" }
                    "16" { "4" }
                    "20" { "5" }
                    "24" { "6" }
                    "32" { "8" }
                    "40" { "10" }
                    "48" { "12" }
                    default { $value }
                }

                if ($spacingIndex -ne $value) {
                    $replacement = $rnPattern.Replace.Replace("$1", $spacingIndex)
                    $content = $content -replace [regex]::Escape($match.Value), $replacement
                    $fileReplacements++
                }
            }
        }

        if ($fileReplacements -gt 0) {
            Set-Content $filePath $content
            Write-Host "✅ $relativePath - $fileReplacements replacements" -ForegroundColor Green
            $filesProcessed++
            $totalReplacements += $fileReplacements
        }
    }

Write-Host "`n🎉 Spacing tokens applied successfully!" -ForegroundColor Green
Write-Host "📊 Summary:" -ForegroundColor Cyan
Write-Host "   Files processed: $filesProcessed" -ForegroundColor White
Write-Host "   Total replacements: $totalReplacements" -ForegroundColor White
Write-Host "`n💡 Next steps:" -ForegroundColor Yellow
Write-Host "   - Import spacing from shared/ui/theme" -ForegroundColor White
Write-Host "   - Run pnpm run guards:spacing-tokens to verify" -ForegroundColor White
Write-Host "   - Test components to ensure layout is correct" -ForegroundColor White
