# IA_MAP Files Location Guard
# Ensures IA_MAP files are only in allowed locations

param(
    [string]$ContractsDir = "contracts",
    [string[]]$AllowedDirs = @("$ContractsDir\ia"),
    [string]$ReportFile = "reports/guards/ia_map_location_guard_report_$(Get-Date -Format 'yyyyMMdd_HHmmss').txt"
)

Write-Host "🔍 IA_MAP Files Location Guard" -ForegroundColor Cyan
Write-Host "===============================" -ForegroundColor Cyan

$issues = @()

# Find all IA_MAP files in the repository
Write-Host "`n🔍 Scanning for IA_MAP files..." -ForegroundColor Yellow

$iaMapFiles = Get-ChildItem -Path "." -Recurse -File -Filter "*IA_MAP*" -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -notlike "*\node_modules\*" -and $_.FullName -notlike "*\.git\*" }

$allowedIaMapFiles = @()
$nonAllowedIaMapFiles = @()

foreach ($file in $iaMapFiles) {
    $isInAllowedLocation = $false
    foreach ($allowedDir in $AllowedDirs) {
        if ($file.FullName -like "$allowedDir\*") {
            $isInAllowedLocation = $true
            break
        }
    }

    if ($isInAllowedLocation) {
        $allowedIaMapFiles += $file
    } else {
        $nonAllowedIaMapFiles += $file
        $issues += @{
            type = "ia_map_outside_allowed";
            path = $file.FullName;
            name = $file.Name;
            directory = (Split-Path $file.FullName -Parent);
            message = "IA_MAP file found outside allowed locations";
        }
    }
}

# Also check for any files named IA_MAP.json specifically
$iaMapJsonFiles = Get-ChildItem -Path "." -Recurse -File -Name "IA_MAP.json" -ErrorAction SilentlyContinue |
    Where-Object { $_ -notlike "*\node_modules\*" -and $_ -notlike "*\.git\*" } |
    ForEach-Object { Get-Item (Join-Path "." $_) }

foreach ($file in $iaMapJsonFiles) {
    $isInAllowedLocation = $false
    foreach ($allowedDir in $AllowedDirs) {
        if ($file.FullName -like "$allowedDir\*") {
            $isInAllowedLocation = $true
            break
        }
    }

    if (-not $isInAllowedLocation) {
        # Check if it's already in the issues list
        $alreadyReported = $issues | Where-Object { $_.path -eq $file.FullName }
        if (-not $alreadyReported) {
            $nonAllowedIaMapFiles += $file
            $issue = @{
                type = "ia_map_json_outside_allowed";
                path = $file.FullName;
                name = $file.Name;
                directory = Split-Path $file.FullName -Parent;
                message = "IA_MAP.json file found outside contracts/ia/";
            }
            $issues.Add($issue) | Out-Null
        }
    }
}

# Generate report
$report = @"
IA_MAP FILES LOCATION GUARD REPORT
===================================

Execution Time: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')
Contracts Directory: $ContractsDir

SCAN RESULTS:
============

Total IA_MAP* files found: $($iaMapFiles.Count)
IA_MAP.json files found: $($iaMapJsonFiles.Count)
Files in allowed locations: $($allowedIaMapFiles.Count)
Files outside allowed locations: $($nonAllowedIaMapFiles.Count)

ALLOWED LOCATIONS:
=================
"@

foreach ($location in $AllowedDirs) {
    $report += "`n- $location\"
}

if ($issues.Count -gt 0) {
    $report += @"


ISSUES FOUND:
=============
"@
    foreach ($issue in $issues) {
        $report += "`n❌ $($issue.name)`n   Path: $($issue.path)`n   Directory: $($issue.directory)`n   Message: $($issue.message)`n"
    }
} else {
    $report += @"


✅ SUCCESS: All IA_MAP files are in allowed locations

"@
}

$report += @"


DETAILED FILE LIST:
==================

Files in allowed locations:
"@
foreach ($file in $allowedIaMapFiles) {
    $relativePath = $file.FullName.Replace((Get-Location).Path + "\", "")
    $report += "`n✅ $relativePath"
}

if ($nonAllowedIaMapFiles.Count -gt 0) {
    $report += @"


Files outside allowed locations (VIOLATIONS):
"@
    foreach ($file in $nonAllowedIaMapFiles) {
        $relativePath = $file.FullName.Replace((Get-Location).Path + "\", "")
        $report += "`n❌ $relativePath"
    }
}

$report += @"


GUARD POLICY:
============
- IA_MAP files are only allowed in contracts/ia/ directory
- Any IA_MAP files in other locations must be moved or removed
- This ensures single source of truth for Information Architecture

RECOMMENDED ACTIONS:
==================
$(if ($issues.Count -gt 0) {
    "1. Move IA_MAP files to contracts/ia/ directory`n2. Remove duplicates if they exist`n3. Update any scripts referencing old locations`n4. Run guard again to verify compliance"
} else {
    "✅ No action required - all IA_MAP files are properly located"
})
"@

$report | Out-File -FilePath $ReportFile -Encoding UTF8
Write-Host "`nReport saved to: $ReportFile" -ForegroundColor Cyan

if ($issues.Count -gt 0) {
    Write-Host "❌ IA_MAP location violations found: $($issues.Count)" -ForegroundColor Red
    Write-Host "Files found outside allowed locations: $($nonAllowedIaMapFiles.Count)" -ForegroundColor Red
    exit 1
} else {
    Write-Host "✅ All IA_MAP files are properly located" -ForegroundColor Green
    exit 0
}
