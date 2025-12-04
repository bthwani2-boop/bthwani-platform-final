param(
    [Parameter(Mandatory=$false)]
    [string]$ViolationsFile = "reports_naming_violations_raw.txt",
    [Parameter(Mandatory=$false)]
    [switch]$WhatIf,
    [Parameter(Mandatory=$false)]
    [string]$ReportFile = "reports_naming_fixes_report_$((Get-Date).ToString('yyyyMMdd_HHmmss')).txt"
)

# Fix Reports Naming Violations
# Automatically rename files to comply with naming convention

Write-Host "🔧 Reports Naming Violations Fixer" -ForegroundColor Cyan
Write-Host "===================================" -ForegroundColor Cyan

if (-not (Test-Path $ViolationsFile)) {
    Write-Error "Violations file not found: $ViolationsFile"
    exit 1
}

$violations = Get-Content $ViolationsFile
$renames = @()
$errors = @()

# Parse violations and create rename mappings
$currentIssue = $null
$issueCount = 0

foreach ($line in $violations) {
    if ($line -match '^\d+\. reports\\(.+)$') {
        $currentIssue = @{
            number = $matches[0].Split('.')[0]
            path = $matches[1]
            expected = $null
            current = $null
        }
        $issueCount++
    }
    elseif ($line -match 'Expected: (.+)$') {
        if ($currentIssue) {
            $currentIssue.expected = $matches[1]
        }
    }
    elseif ($line -match 'Current: (.+)$') {
        if ($currentIssue) {
            $currentIssue.current = $matches[1]

            # Create rename mapping
            $oldPath = "reports\" + $currentIssue.path
            $newName = $null

            # Apply renaming rules based on expected pattern
            switch -Regex ($currentIssue.expected) {
                "phaseN_completion_report.md" {
                    # Convert to phase{N}_completion_report.md format
                    if ($currentIssue.current -match 'phase[_]?(\d+)_(.+)\.(.+)$') {
                        $phaseNum = $matches[1]
                        $suffix = $matches[2]
                        $ext = $matches[3]

                        # For completion reports, standardize to phase{N}_completion_report.md
                        if ($suffix -like "*completion*" -or $suffix -like "*report*") {
                            $newName = "phase${phaseNum}_completion_report.md"
                        }
                        # For other phase reports, keep descriptive names
                        else {
                            $newName = "phase${phaseNum}_${suffix}.md"
                        }
                    }
                    elseif ($currentIssue.current -match 'phase(\d+)_(.+)\.(.+)$') {
                        $phaseNum = $matches[1]
                        $suffix = $matches[2]
                        $ext = $matches[3]
                        $newName = "phase${phaseNum}_${suffix}.md"
                    }
                }
                "SOURCE_TARGET_parity_version_date.ext" {
                    # Fix parity report names
                    if ($currentIssue.current -match '(.+)_parity_(.+)\.(.+)$') {
                        $sourceTarget = $matches[1]
                        $rest = $matches[2]
                        $ext = $matches[3]
                        $newName = "${sourceTarget}_parity_${rest}.$ext"
                    }
                }
                "target_usage_scan_identifier_date.ext" {
                    # Fix usage scan names
                    if ($currentIssue.current -match '(.+)_usage_scan_(.+)\.(.+)$') {
                        $target = $matches[1]
                        $rest = $matches[2]
                        $ext = $matches[3]
                        $newName = "${target}_usage_scan_${rest}.$ext"
                    }
                }
                "target_guard_report_date.txt" {
                    # Fix guard report names
                    if ($currentIssue.current -match '(.+)_guard_report_(.+)\.(.+)$') {
                        $target = $matches[1]
                        $rest = $matches[2]
                        $ext = $matches[3]
                        $newName = "${target}_guard_report_${rest}.txt"
                    }
                }
                "FINAL_CATEGORY_REPORT.md" {
                    # Fix final report names
                    if ($currentIssue.current -match 'FINAL_(.+)_REPORT\.md$') {
                        $category = $matches[1]
                        $newName = "FINAL_${category}_REPORT.md"
                    }
                }
                "STAGE_N_CATEGORY_REPORT.md" {
                    # Fix stage report names
                    if ($currentIssue.current -match 'STAGE_(.+)_REPORT\.md$') {
                        $content = $matches[1]
                        # Split by underscores and rebuild
                        $parts = $content -split '_'
                        if ($parts.Count -ge 2) {
                            $stageNum = $parts[0]
                            $category = $parts[1..($parts.Count-1)] -join '_'
                            $newName = "STAGE_${stageNum}_${category}_REPORT.md"
                        }
                    }
                }
                "lowercase_with_underscores.ext" {
                    # Convert to lowercase with underscores
                    $baseName = [System.IO.Path]::GetFileNameWithoutExtension($currentIssue.current)
                    $ext = [System.IO.Path]::GetExtension($currentIssue.current).TrimStart('.')

                    # Convert to lowercase and replace special chars with underscores
                    $newBaseName = $baseName.ToLower() -replace '[^a-zA-Z0-9]', '_'
                    $newName = "${newBaseName}.$ext"
                }
            }

            if ($newName -and $newName -ne $currentIssue.current) {
                $newPath = [System.IO.Path]::GetDirectoryName($oldPath) + "\" + $newName
                $renameObj = New-Object PSObject -Property @{
                    oldPath = $oldPath
                    newPath = $newPath
                    oldName = $currentIssue.current
                    newName = $newName
                    reason = $currentIssue.expected
                }
                $renames += $renameObj
            }
        }
    }
}

Write-Host "Found $issueCount naming issues" -ForegroundColor Yellow
Write-Host "Will rename $($renames.Count) files" -ForegroundColor Green

$report = @"
REPORTS NAMING VIOLATIONS FIX REPORT
====================================

Execution Time: $((Get-Date).ToString('yyyy-MM-dd HH:mm:ss'))
Violations File: $ViolationsFile
Total Issues Found: $issueCount
Files to Rename: $($renames.Count)

RENAMES TO BE PERFORMED:
"@

$renamedCount = 0
$errorsCount = 0

foreach ($rename in $renames) {
    $report += "`n`nFile: $($rename.oldPath)`nFrom: $($rename.oldName)`nTo: $($rename.newName)`nExpected Pattern: $($rename.reason)"

    if ($WhatIf) {
        Write-Host "Would rename: $($rename.oldPath) -> $($rename.newPath)" -ForegroundColor Gray
        $report += "`nStatus: SIMULATION MODE - Not renamed"
    } else {
        try {
            if (Test-Path $rename.oldPath) {
                Move-Item -Path $rename.oldPath -Destination $rename.newPath -Force
                Write-Host "✓ Renamed: $($rename.oldName) -> $($rename.newName)" -ForegroundColor Green
                $report += "`nStatus: SUCCESS"
                $renamedCount++
            } else {
                Write-Host "✗ File not found: $($rename.oldPath)" -ForegroundColor Red
                $report += "`nStatus: FILE NOT FOUND"
                $errorsCount++
            }
        } catch {
            Write-Host "✗ Error renaming $($rename.oldName): $($_.Exception.Message)" -ForegroundColor Red
            $report += "`nStatus: ERROR - $($_.Exception.Message)"
            $errorsCount++
        }
    }
}

$report += @"


SUMMARY:
========
Total Issues: $issueCount
Files Renamed: $renamedCount
Errors: $errorsCount
Mode: $(if ($WhatIf) { 'SIMULATION' } else { 'LIVE' })

$(if ($WhatIf) {
    "`nTo apply changes, run without -WhatIf parameter"
} else {
    "`nNaming fixes completed. Run guard again to verify compliance."
})
"@

$report | Out-File -FilePath $ReportFile -Encoding UTF8

Write-Host "`nReport saved to: $ReportFile" -ForegroundColor Cyan

if (-not $WhatIf) {
    Write-Host "`n✅ Naming fixes completed!" -ForegroundColor Green
    Write-Host "Renamed: $renamedCount files" -ForegroundColor Green
    if ($errorsCount -eq 0) {
        Write-Host "Errors: $errorsCount" -ForegroundColor Green
    } else {
        Write-Host "Errors: $errorsCount" -ForegroundColor Red
    }
} else {
    Write-Host "`n🔍 Simulation completed!" -ForegroundColor Yellow
    Write-Host "Would rename: $($renames.Count) files" -ForegroundColor Yellow
}
