param(
    [Parameter(Mandatory=$false)]
    [string]$OutputFile = "reports/parity/legacy_files_scan_$((Get-Date).ToString('yyyyMMdd_HHmmss')).csv",
    [Parameter(Mandatory=$false)]
    [string]$SummaryFile = "reports/parity/legacy_files_scan_$((Get-Date).ToString('yyyyMMdd_HHmmss'))_summary.txt"
)

# Phase 15: Legacy Files Scanner
# Scans for backup, old, temp, copy, bak files that should be moved to legacy/

Write-Host "Phase 15: Legacy Files Scanner" -ForegroundColor Cyan
Write-Host "============================" -ForegroundColor Cyan

$legacyPatterns = @(
    "*backup*",
    "*old*",
    "*temp*",
    "*copy*",
    "*bak*",
    "*archive*",
    "*deprecated*",
    "*.bak",
    "*.old",
    "*.tmp",
    "*.temp",
    "*_v[0-9]*",
    "*_version*",
    "*_backup_*",
    "*_old_*",
    "*_temp_*",
    "*_copy_*",
    "*_bak_*"
)

$excludeDirs = @(
    ".git",
    "node_modules",
    ".next",
    ".expo",
    "dist",
    "build",
    ".cursor",
    "legacy"
)

$results = @()
$totalFiles = 0
$scannedDirs = 0

Write-Host "Scanning for legacy files..." -ForegroundColor Yellow
Write-Host "Patterns: $($legacyPatterns -join ', ')" -ForegroundColor Gray

# Get all directories to scan (exclude root level)
$allDirs = Get-ChildItem -Directory -Recurse | Where-Object {
    $dir = $_.FullName
    $shouldInclude = $true

    # Exclude specified directories
    foreach ($exclude in $excludeDirs) {
        if ($dir -like "*\$exclude*") {
            $shouldInclude = $false
            break
        }
    }

    # Exclude root level directories that are not services/apps/web
    $relativePath = $dir.Replace((Get-Location).Path + "\", "")
    if ($relativePath -notmatch "^(services|apps|web)\\") {
        $shouldInclude = $false
    }

    $shouldInclude
}

foreach ($dir in $allDirs) {
    $scannedDirs++

    try {
        # Scan for files matching legacy patterns
        foreach ($pattern in $legacyPatterns) {
            $files = Get-ChildItem -Path $dir.FullName -File -Filter $pattern -ErrorAction SilentlyContinue
            foreach ($file in $files) {
                $totalFiles++

                # Determine file category based on location
                $relativePath = $file.FullName.Replace((Get-Location).Path + "\", "")
                $category = "unknown"

                if ($relativePath -like "services\*") {
                    $category = "service_legacy"
                } elseif ($relativePath -like "apps\*") {
                    $category = "app_legacy"
                } elseif ($relativePath -like "web\*") {
                    $category = "web_legacy"
                }

                # Analyze file for additional context
                $fileInfo = Get-Item $file.FullName
                $lastModified = $fileInfo.LastWriteTime
                $fileSize = $fileInfo.Length

                $result = [PSCustomObject]@{
                    file_path = $file.FullName
                    relative_path = $relativePath
                    file_name = $file.Name
                    directory = $file.DirectoryName
                    category = $category
                    matched_pattern = $pattern
                    file_size_bytes = $fileSize
                    last_modified = $lastModified
                    last_modified_days = ((Get-Date) - $lastModified).Days
                    scan_timestamp = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
                    recommended_action = "move_to_legacy"
                    legacy_destination = "legacy/$category/" + $relativePath.Replace("services/", "").Replace("apps/", "").Replace("web/", "")
                }

                $results += $result

                Write-Host "Found: $($file.Name) in $($relativePath)" -ForegroundColor Yellow
            }
        }
    } catch {
        Write-Host "Error scanning $($dir.FullName): $($_.Exception.Message)" -ForegroundColor Red
    }

    # Progress indicator
    if ($scannedDirs % 50 -eq 0) {
        Write-Host "Scanned $scannedDirs directories, found $totalFiles legacy files..." -ForegroundColor Gray
    }
}

# Also scan for directories with legacy names
Write-Host "Scanning for legacy directories..." -ForegroundColor Yellow
$legacyDirResults = @()

foreach ($pattern in $legacyPatterns) {
    if ($pattern -like "*.bak" -or $pattern -like "*.old" -or $pattern -like "*.tmp" -or $pattern -like "*.temp") {
        continue # Skip file extensions for directory scan
    }

    try {
        $dirs = Get-ChildItem -Directory -Recurse -Filter $pattern -ErrorAction SilentlyContinue |
                Where-Object {
                    $dirPath = $_.FullName
                    $shouldInclude = $true

                    foreach ($exclude in $excludeDirs) {
                        if ($dirPath -like "*\$exclude*") {
                            $shouldInclude = $false
                            break
                        }
                    }

                    $shouldInclude
                }

        foreach ($dir in $dirs) {
            $relativePath = $dir.FullName.Replace((Get-Location).Path + "\", "")
            $category = "unknown"

            if ($relativePath -like "services\*") {
                $category = "service_legacy"
            } elseif ($relativePath -like "apps\*") {
                $category = "app_legacy"
            } elseif ($relativePath -like "web\*") {
                $category = "web_legacy"
            }

            $dirResult = [PSCustomObject]@{
                file_path = $dir.FullName
                relative_path = $relativePath
                file_name = $dir.Name
                directory = $dir.Parent.FullName
                category = $category
                matched_pattern = $pattern
                file_size_bytes = 0
                last_modified = $dir.LastWriteTime
                last_modified_days = ((Get-Date) - $dir.LastWriteTime).Days
                scan_timestamp = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
                recommended_action = "move_to_legacy_directory"
                legacy_destination = "legacy/$category/" + $relativePath.Replace("services/", "").Replace("apps/", "").Replace("web/", "")
                is_directory = $true
            }

            $legacyDirResults += $dirResult
            $results += $dirResult

            Write-Host "Found directory: $($dir.Name) in $($relativePath)" -ForegroundColor Yellow
        }
    } catch {
        # Skip errors in directory scanning
    }
}

Write-Host "`nScan completed!" -ForegroundColor Cyan
Write-Host "Directories scanned: $scannedDirs" -ForegroundColor Cyan
Write-Host "Legacy files found: $($results.Count - $legacyDirResults.Count)" -ForegroundColor Cyan
Write-Host "Legacy directories found: $($legacyDirResults.Count)" -ForegroundColor Cyan
Write-Host "Total legacy items: $($results.Count)" -ForegroundColor Cyan

# Export detailed results
if ($results.Count -gt 0) {
    $results | Export-Csv -Path $OutputFile -NoTypeInformation -Encoding UTF8
    Write-Host "Detailed results exported to: $OutputFile" -ForegroundColor Green
}

# Create summary report
$summary = @"
PHASE 15: Legacy Files Scan Summary
==================================

Scan Parameters:
- Scan Timestamp: $((Get-Date).ToString('yyyy-MM-dd HH:mm:ss'))
- Patterns Searched: $($legacyPatterns -join ', ')
- Directories Excluded: $($excludeDirs -join ', ')
- Directories Scanned: $scannedDirs

Results Summary:
- Legacy Files Found: $($results.Count - $legacyDirResults.Count)
- Legacy Directories Found: $($legacyDirResults.Count)
- Total Legacy Items: $($results.Count)

Category Breakdown:
"@

$categorySummary = $results | Group-Object -Property category | Select-Object Name, Count
foreach ($group in $categorySummary) {
    $summary += "`n- $($group.Name): $($group.Count) items"
}

$summary += @"


File Age Analysis:
"@
$ageGroups = $results | Group-Object {
    if ($_.last_modified_days -le 30) { "last_30_days" }
    elseif ($_.last_modified_days -le 90) { "31_90_days" }
    elseif ($_.last_modified_days -le 365) { "91_365_days" }
    else { "over_1_year" }
} | Select-Object Name, Count

foreach ($group in $ageGroups) {
    $summary += "`n- $($group.Name): $($group.Count) items"
}

$summary += @"


Recommendations:
"@
if ($results.Count -eq 0) {
    $summary += @"
- No legacy files found - repository is clean
- Continue regular monitoring for new legacy files

"@
} else {
    $summary += @"
- Review all found legacy items for archival
- Move items to appropriate legacy/ subdirectories
- Update legacy/README.md with new entries
- Run legacy guard after cleanup

Top 10 Largest Files:
"@
    $topFiles = $results | Where-Object { -not $_.is_directory } | Sort-Object file_size_bytes -Descending | Select-Object -First 10
    foreach ($file in $topFiles) {
        $sizeMB = [math]::Round($file.file_size_bytes / 1MB, 2)
        $summary += "`n- $($file.file_name): ${sizeMB}MB ($($file.last_modified_days) days old)"
    }
}

$summary | Out-File -FilePath $SummaryFile -Encoding UTF8
Write-Host "Summary report saved to: $SummaryFile" -ForegroundColor Green

if ($results.Count -gt 0) {
    Write-Host "`nNext Steps:" -ForegroundColor Yellow
    Write-Host "1. Review the detailed CSV report" -ForegroundColor White
    Write-Host "2. Classify each legacy item" -ForegroundColor White
    Write-Host "3. Move items to legacy/ directory" -ForegroundColor White
    Write-Host "4. Update legacy/README.md" -ForegroundColor White
    Write-Host "5. Run legacy guard to verify" -ForegroundColor White
} else {
    Write-Host "`nRepository is clean - no legacy files found!" -ForegroundColor Green
}

Write-Host "`nPhase 15 legacy scan completed!" -ForegroundColor Cyan
