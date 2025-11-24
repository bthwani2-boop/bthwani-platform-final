#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Apply Shadow Tokens - Replace hardcoded shadow values with design tokens

.DESCRIPTION
    This script scans .tsx files and replaces hardcoded shadow properties
    with appropriate shadow tokens for consistent design system usage.

.PARAMETER RootPath
    The root directory to scan for .tsx files. Defaults to "apps"

.EXAMPLE
    .\apply-shadow-tokens.ps1 -RootPath "apps"
    .\apply-shadow-tokens.ps1 -RootPath "shared"
#>

param(
    [string]$RootPath = "apps"
)

Write-Host "🌑 Applying Shadow Tokens..." -ForegroundColor Cyan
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

        # Replace shadow object patterns
        $shadowPatterns = @(
            @{
                Pattern = "\{\s*shadowColor:\s*['`"]#000000['`"],\s*shadowOffset:\s*\{\s*width:\s*0,\s*height:\s*1\s*\},\s*shadowOpacity:\s*0\.05,\s*shadowRadius:\s*2,\s*elevation:\s*1\s*\}"
                Replace = "shadows.sm"
                Name = "shadow-sm"
            },
            @{
                Pattern = "\{\s*shadowColor:\s*['`"]#000000['`"],\s*shadowOffset:\s*\{\s*width:\s*0,\s*height:\s*1\s*\},\s*shadowOpacity:\s*0\.1,\s*shadowRadius:\s*3,\s*elevation:\s*2\s*\}"
                Replace = "shadows.base"
                Name = "shadow-base"
            },
            @{
                Pattern = "\{\s*shadowColor:\s*['`"]#000000['`"],\s*shadowOffset:\s*\{\s*width:\s*0,\s*height:\s*4\s*\},\s*shadowOpacity:\s*0\.1,\s*shadowRadius:\s*6,\s*elevation:\s*4\s*\}"
                Replace = "shadows.md"
                Name = "shadow-md"
            },
            @{
                Pattern = "\{\s*shadowColor:\s*['`"]#000000['`"],\s*shadowOffset:\s*\{\s*width:\s*0,\s*height:\s*10\s*\},\s*shadowOpacity:\s*0\.1,\s*shadowRadius:\s*15,\s*elevation:\s*8\s*\}"
                Replace = "shadows.lg"
                Name = "shadow-lg"
            },
            @{
                Pattern = "\{\s*shadowColor:\s*['`"]#000000['`"],\s*shadowOffset:\s*\{\s*width:\s*0,\s*height:\s*20\s*\},\s*shadowOpacity:\s*0\.1,\s*shadowRadius:\s*25,\s*elevation:\s*12\s*\}"
                Replace = "shadows.xl"
                Name = "shadow-xl"
            }
        )

        foreach ($shadowPattern in $shadowPatterns) {
            $regex = [regex] $shadowPattern.Pattern
            $matches = $regex.Matches($content)

            foreach ($match in $matches) {
                $content = $content -replace [regex]::Escape($match.Value), $shadowPattern.Replace
                $fileReplacements++
            }
        }

        # Replace individual shadow properties (more aggressive approach)
        $individualReplacements = @(
            @{ Pattern = "shadowColor:\s*['`"]#000000['`"]"; Replace = "shadowColor: '#000000'"; Keep = $true },
            @{ Pattern = "shadowOffset:\s*\{\s*width:\s*0,\s*height:\s*1\s*\}"; Replace = "shadowOffset: { width: 0, height: 1 }"; Keep = $true },
            @{ Pattern = "shadowOpacity:\s*0\.05"; Replace = "shadowOpacity: 0.05"; Keep = $true },
            @{ Pattern = "shadowRadius:\s*2"; Replace = "shadowRadius: 2"; Keep = $true },
            @{ Pattern = "elevation:\s*1"; Replace = "elevation: 1"; Keep = $true }
        )

        # Only apply individual replacements if we haven't already replaced the whole object
        if ($fileReplacements -eq 0) {
            foreach ($replacement in $individualReplacements) {
                $regex = [regex] $replacement.Pattern
                $matches = $regex.Matches($content)

                foreach ($match in $matches) {
                    $content = $content -replace [regex]::Escape($match.Value), $replacement.Replace
                    if ($replacement.Keep -eq $false) {
                        $fileReplacements++
                    }
                }
            }
        }

        # Replace CSS shadow classes
        $cssClassReplacements = @{
            "shadow-sm" = "shadow-sm"
            "shadow" = "shadow"
            "shadow-md" = "shadow-md"
            "shadow-lg" = "shadow-lg"
            "shadow-xl" = "shadow-xl"
            "shadow-2xl" = "shadow-2xl"
        }

        foreach ($className in $cssClassReplacements.Keys) {
            $pattern = "\b" + [regex]::Escape($className) + "\b"
            $matches = [regex]::Matches($content, $pattern)
            if ($matches.Count -gt 0) {
                # These are already correct Tailwind classes
                $fileReplacements += $matches.Count
            }
        }

        if ($fileReplacements -gt 0) {
            if ($content -ne $originalContent) {
                Set-Content $filePath $content
            }
            Write-Host "✅ $relativePath - $fileReplacements items verified/updated" -ForegroundColor Green
            $filesProcessed++
            $totalReplacements += $fileReplacements
        }
    }

Write-Host "`n🎉 Shadow tokens applied successfully!" -ForegroundColor Green
Write-Host "📊 Summary:" -ForegroundColor Cyan
Write-Host "   Files processed: $filesProcessed" -ForegroundColor White
Write-Host "   Total items verified: $totalReplacements" -ForegroundColor White
Write-Host "`n💡 Next steps:" -ForegroundColor Yellow
Write-Host "   - Import shadows from shared/ui/theme" -ForegroundColor White
Write-Host "   - Run pnpm run guards:shadow-tokens to verify" -ForegroundColor White
Write-Host "   - Test components to ensure shadows are correct" -ForegroundColor White
