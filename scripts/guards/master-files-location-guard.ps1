# Master Files Location Guard
# Ensures no Master_* files are added outside contracts/**

param(
    [string]$ContractsDir = "contracts",
    [string]$ReportFile = "reports/guards/master_files_location_guard_report_$(Get-Date -Format 'yyyyMMdd_HHmmss').txt"
)

Write-Host "🔍 Master Files Location Guard" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan

$issues = @()
$allowedLocations = @(
    "$ContractsDir\master",
    "$ContractsDir\ui",
    "$ContractsDir\trace",
    "$ContractsDir\runtime",
    "$ContractsDir\ia"
)

# Find all Master_* files in the repository
Write-Host "`n🔍 Scanning for Master_* files..." -ForegroundColor Yellow

$masterFiles = Get-ChildItem -Path "." -Recurse -File -Filter "Master_*" -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -notlike "*\node_modules\*" -and $_.FullName -notlike "*\.git\*" }

$contractsMasterFiles = @()
$nonContractsMasterFiles = @()

foreach ($file in $masterFiles) {
    $isInContracts = $false
    foreach ($allowedLocation in $allowedLocations) {
        if ($file.FullName -like "$allowedLocation\*") {
            $isInContracts = $true
            break
        }
    }

    if ($isInContracts) {
        $contractsMasterFiles += $file
    } else {
        # Check if it's in legacy (allowed)
        $isInLegacy = $file.FullName -like "*\legacy\*"
        if (-not $isInLegacy) {
            $nonContractsMasterFiles += $file
            $issues += @{
                type = "master_file_outside_contracts";
                path = $file.FullName;
                name = $file.Name;
                directory = (Split-Path $file.FullName -Parent);
                message = "Master_* file found outside contracts/ and not in legacy/";
            }
        }
    }
}

# Generate report
$report = @"
MASTER FILES LOCATION GUARD REPORT
===================================

Execution Time: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')
Contracts Directory: $ContractsDir

SCAN RESULTS:
============

Total Master_* files found: $($masterFiles.Count)
Files in contracts/: $($contractsMasterFiles.Count)
Files outside contracts/ (excluding legacy/): $($nonContractsMasterFiles.Count)

ALLOWED LOCATIONS:
=================
"@

foreach ($location in $allowedLocations) {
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


✅ SUCCESS: All Master_* files are in allowed locations

"@
}

$report += @"


DETAILED FILE LIST:
==================

Files in contracts/:
"@
foreach ($file in $contractsMasterFiles) {
    $relativePath = $file.FullName.Replace((Get-Location).Path + "\", "")
    $report += "`n✅ $relativePath"
}

if ($nonContractsMasterFiles.Count -gt 0) {
    $report += @"


Files outside contracts/ (should be moved):
"@
    foreach ($file in $nonContractsMasterFiles) {
        $relativePath = $file.FullName.Replace((Get-Location).Path + "\", "")
        $report += "`n❌ $relativePath"
    }
}

$report += @"


GUARD POLICY:
============
- Master_* files are only allowed in contracts/** subdirectories
- Legacy copies are allowed in legacy/** (read-only)
- Any Master_* files outside these locations must be moved or removed

RECOMMENDED ACTIONS:
==================
$(if ($issues.Count -gt 0) {
    "1. Move Master_* files to appropriate contracts/ subdirectories`n2. Remove duplicates if they exist`n3. Update any scripts referencing old locations`n4. Run guard again to verify compliance"
} else {
    "✅ No action required - all Master_* files are properly located"
})
"@

$report | Out-File -FilePath $ReportFile -Encoding UTF8
Write-Host "`nReport saved to: $ReportFile" -ForegroundColor Cyan

if ($issues.Count -gt 0) {
    Write-Host "❌ Master files location violations found: $($issues.Count)" -ForegroundColor Red
    Write-Host "Files found outside contracts/: $($nonContractsMasterFiles.Count)" -ForegroundColor Red
    exit 1
} else {
    Write-Host "✅ All Master_* files are properly located" -ForegroundColor Green
    exit 0
}
