# Analyze and compare IA_MAP.json files

Write-Host "============================================================"
Write-Host "  BThwani - IA_MAP.json Files Analysis & Comparison"
Write-Host "  Comparing all IA_MAP.json files in the project"
Write-Host "  Time: $(Get-Date)"
Write-Host "============================================================"

$repoRoot = "C:\Users\b\Documents\GitHub\bthwani-platform"

# Define IA_MAP file paths
$iaMapFiles = @(
    "$repoRoot\IA_MAP.json",
    "$repoRoot\web\dashboards\IA_MAP.json",
    "$repoRoot\web\dashboards\src\IA_MAP.json"
)

Write-Host ""
Write-Host "📁 Found IA_MAP.json files:"
for ($i = 0; $i - $iaMapFiles.Count; $i++) {
    $file = $iaMapFiles[$i]
    if (Test-Path $file) {
        $size = (Get-Item $file).Length
        Write-Host "  [$i] $(Split-Path $file -Leaf) - $(Split-Path (Split-Path $file -Parent) -Leaf)/$(Split-Path $file -Leaf) - $size bytes"
    } else {
        Write-Host "  [$i] $(Split-Path $file -Leaf) - NOT FOUND"
    }
}

Write-Host ""
Write-Host "📊 Detailed Analysis:"

$analyses = @()

foreach ($file in $iaMapFiles) {
    if (Test-Path $file) {
        try {
            $content = Get-Content $file -Raw | ConvertFrom-Json

            $hubsCount = $content.structure.hubs.Count
            $tabsCount = 0
            $screensCount = 0
            $subTabsCount = 0
            $surfaces = @()

            foreach ($hub in $content.structure.hubs) {
                $tabsCount += $hub.tabs.Count
                foreach ($tab in $hub.tabs) {
                    $screensCount += $tab.screens.Count
                    if ($tab.sub_tabs) {
                        $subTabsCount += $tab.sub_tabs.Count
                        foreach ($subTab in $tab.sub_tabs) {
                            $screensCount += $subTab.screens.Count
                        }
                    }
                    if ($tab.service) {
                        $surfaces += $tab.service
                    }
                }
            }

            $uniqueSurfaces = ($surfaces | Select-Object -Unique).Count

            $analysis = [PSCustomObject]@{
                File = Split-Path $file -Leaf
                Path = $file.Replace($repoRoot, "").TrimStart("\")
                Version = $content.version
                UpdatedAt = $content.updated_at
                Hubs = $hubsCount
                Tabs = $tabsCount
                SubTabs = $subTabsCount
                Screens = $screensCount
                Surfaces = $uniqueSurfaces
                Size = (Get-Item $file).Length
            }

            $analyses += $analysis

        } catch {
            Write-Warning "Error parsing $file : $($_.Exception.Message)"
        }
    }
}

# Display comparison table
Write-Host ""
Write-Host "📋 Comparison Table:"
Write-Host "--------------------------------------------------------------------------------"
Write-Host "File                | Version | Hubs | Tabs | SubTabs | Screens | Surfaces | Size"
Write-Host "--------------------------------------------------------------------------------"

foreach ($analysis in $analyses) {
    $fileName = $analysis.File.PadRight(20)
    $version = $analysis.Version.PadRight(8)
    $hubs = "$($analysis.Hubs)".PadRight(5)
    $tabs = "$($analysis.Tabs)".PadRight(5)
    $subtabs = "$($analysis.SubTabs)".PadRight(8)
    $screens = "$($analysis.Screens)".PadRight(8)
    $surfaces = "$($analysis.Surfaces)".PadRight(9)
    $size = "$($analysis.Size) bytes"

    Write-Host "$fileName| $version| $hubs| $tabs| $subtabs| $screens| $surfaces| $size"
}

# Detailed analysis
Write-Host ""
Write-Host "🔍 Detailed Analysis:"

foreach ($analysis in $analyses) {
    Write-Host ""
    Write-Host "📄 $($analysis.File) ($($analysis.Path)):"
    Write-Host "  Version: $($analysis.Version)"
    Write-Host "  Updated: $($analysis.UpdatedAt)"
    Write-Host "  Structure:"
    Write-Host "    - Hubs: $($analysis.Hubs)"
    Write-Host "    - Tabs: $($analysis.Tabs)"
    Write-Host "    - Sub-tabs: $($analysis.SubTabs)"
    Write-Host "    - Screens: $($analysis.Screens)"
    Write-Host "    - Unique Services: $($analysis.Surfaces)"
    Write-Host "    - File Size: $($analysis.Size) bytes"
}

# Recommendation
Write-Host ""
Write-Host "🎯 RECOMMENDATION:"
Write-Host "=================="

# Find the most recent and comprehensive file
$latest = $analyses | Sort-Object UpdatedAt -Descending | Select-Object -First 1
$largest = $analyses | Sort-Object Screens -Descending | Select-Object -First 1

Write-Host "Most Recent File: $($latest.File) (updated $($latest.UpdatedAt))"
Write-Host "Most Comprehensive: $($largest.File) ($($largest.Screens) screens)"

if ($latest.File -eq $largest.File) {
    Write-Host ""
    Write-Host "✅ RECOMMENDED SSoT: $($latest.File)"
    Write-Host "   Reason: Most recent AND most comprehensive"
} else {
    Write-Host ""
    Write-Host "🤔 Need Decision:"
    Write-Host "   Latest: $($latest.File) ($($latest.Screens) screens)"
    Write-Host "   Largest: $($largest.File) ($($largest.Screens) screens)"
    Write-Host ""
    Write-Host "Recommendation: Choose $($latest.File) if it has all required screens,"
    Write-Host "               or $($largest.File) if completeness is priority."
}

Write-Host ""
Write-Host "============================================================"
Write-Host " Analysis completed - Ready for SSoT selection"
Write-Host "============================================================"
