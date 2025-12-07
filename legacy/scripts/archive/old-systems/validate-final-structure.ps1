# Validate Final Repository Structure
# Compares actual repository structure with STRUCT_REPO_TREE_TARGET.json

param(
    [string]$ConfigFile = "config/STRUCT_REPO_TREE_TARGET.json",
    [string]$ReportFile = "reports/final_structure_validation_$(Get-Date -Format 'yyyyMMdd_HHmmss').txt"
)

Write-Host "🔍 Final Repository Structure Validation" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

$issues = @()
$warnings = @()

# Load configuration
try {
    $config = Get-Content $ConfigFile -Raw | ConvertFrom-Json
    Write-Host "✅ Loaded target structure configuration" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to load configuration: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Check root directories
Write-Host "`n📂 Checking root directories..." -ForegroundColor Yellow
$actualRootDirs = Get-ChildItem -Path "." -Directory | Where-Object { $_.Name -notmatch '^\.' } | Select-Object -ExpandProperty Name
$expectedRootDirs = $config.allowedRootFolders

$missingDirs = $expectedRootDirs | Where-Object { $_ -notin $actualRootDirs }
$extraDirs = $actualRootDirs | Where-Object { $_ -notin $expectedRootDirs -and $_ -ne 'analytics' }

if ($missingDirs) {
    $issues += @{
        type = "missing_directories"
        items = $missingDirs
        message = "Required directories missing from repository root"
    }
}

if ($extraDirs) {
    $issues += @{
        type = "extra_directories"
        items = $extraDirs
        message = "Unexpected directories found in repository root"
    }
}

# Check root files
Write-Host "📄 Checking root files..." -ForegroundColor Yellow
$actualRootFiles = Get-ChildItem -Path "." -File | Where-Object { $_.Name -notmatch '^\.' } | Select-Object -ExpandProperty Name
$expectedRootFiles = $config.allowedRootFiles

$missingFiles = $expectedRootFiles | Where-Object { $_ -notin $actualRootFiles }
$extraFiles = $actualRootFiles | Where-Object { $_ -notin $expectedRootFiles }

if ($missingFiles) {
    $warnings += @{
        type = "missing_files"
        items = $missingFiles
        message = "Some expected root files are missing"
    }
}

if ($extraFiles) {
    $issues += @{
        type = "extra_files"
        items = $extraFiles
        message = "Unexpected files found in repository root"
    }
}

# Check SSoT locations
Write-Host "🎯 Checking SSoT locations..." -ForegroundColor Yellow
$ssotLocations = $config.ssotLocations

foreach ($category in $ssotLocations.PSObject.Properties) {
    $ssotPath = $category.Value.master
    if ($ssotPath -and -not (Test-Path $ssotPath)) {
        $issues += @{
            type = "missing_ssot"
            path = $ssotPath
            category = $category.Name
            message = "SSoT master file not found"
        }
    } else {
        Write-Host "  ✅ $($category.Name): $ssotPath" -ForegroundColor Green
    }
}

# Check contracts structure
Write-Host "📋 Checking contracts structure..." -ForegroundColor Yellow
$contractsDirs = @('master', 'ui', 'trace', 'runtime', 'ia', 'services')
foreach ($dir in $contractsDirs) {
    $dirPath = "contracts/$dir"
    if (-not (Test-Path $dirPath)) {
        $issues += @{
            type = "missing_contracts_dir"
            path = $dirPath
            message = "Required contracts subdirectory missing"
        }
    }
}

# Check forbidden patterns
Write-Host "🚫 Checking forbidden patterns..." -ForegroundColor Yellow
$forbiddenPatterns = $config.forbiddenPatterns.globalForbidden
foreach ($pattern in $forbiddenPatterns) {
    $matchingFiles = Get-ChildItem -Path "." -Recurse -File -Filter $pattern -ErrorAction SilentlyContinue
    if ($matchingFiles) {
        $issues += @{
            type = "forbidden_pattern_violation"
            pattern = $pattern
            files = $matchingFiles.FullName
            message = "Forbidden pattern files found"
        }
    }
}

# Generate report
$report = @"
FINAL REPOSITORY STRUCTURE VALIDATION REPORT
=============================================

Execution Time: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')
Configuration File: $ConfigFile
Repository Root: $(Get-Location)

VALIDATION RESULTS:
==================

Issues Found: $($issues.Count)
Warnings Found: $($warnings.Count)

"@

if ($issues.Count -gt 0) {
    $report += "`n❌ ISSUES:`n"
    foreach ($issue in $issues) {
        $report += "`n- $($issue.type.ToUpper()):`n  Message: $($issue.message)`n"
        if ($issue.items) {
            $report += "  Items: $($issue.items -join ', ')`n"
        }
        if ($issue.path) {
            $report += "  Path: $($issue.path)`n"
        }
        if ($issue.files) {
            $report += "  Files: $($issue.files -join ', ')`n"
        }
    }
}

if ($warnings.Count -gt 0) {
    $report += "`n⚠️  WARNINGS:`n"
    foreach ($warning in $warnings) {
        $report += "`n- $($warning.type.ToUpper()):`n  Message: $($warning.message)`n"
        if ($warning.items) {
            $report += "  Items: $($warning.items -join ', ')`n"
        }
    }
}

$report += @"


STRUCTURE SUMMARY:
==================
Total Expected Root Directories: $($expectedRootDirs.Count)
Total Actual Root Directories: $($actualRootDirs.Count)
Total Expected Root Files: $($expectedRootFiles.Count)
Total Actual Root Files: $($actualRootFiles.Count)
SSoT Categories Defined: $($ssotLocations.PSObject.Properties.Count)

DIRECTORY COMPLIANCE:
=====================
$(if ($missingDirs.Count -eq 0) { "✅ All required directories present" } else { "❌ Missing directories: $($missingDirs -join ', ')" })
$(if ($extraDirs.Count -eq 0) { "✅ No unexpected directories" } else { "⚠️  Extra directories: $($extraDirs -join ', ')" })

FILE COMPLIANCE:
================
$(if ($missingFiles.Count -eq 0) { "✅ All expected files present" } else { "⚠️  Missing files: $($missingFiles -join ', ')" })
$(if ($extraFiles.Count -eq 0) { "✅ No unexpected files" } else { "❌ Extra files: $($extraFiles -join ', ')" })

SSoT COMPLIANCE:
================
$(if (($ssotLocations.PSObject.Properties | Where-Object { $_.Value.master -and -not (Test-Path $_.Value.master) }).Count -eq 0) { "✅ All SSoT locations exist" } else { "❌ Some SSoT locations missing" })

OVERALL STATUS:
===============
$(if ($issues.Count -eq 0) {
    "✅ SUCCESS: Repository structure fully compliant with target configuration"
} else {
    "❌ FAILURE: Repository structure has $($issues.Count) compliance issues"
})
"@

$report | Out-File -FilePath $ReportFile -Encoding UTF8
Write-Host "`nReport saved to: $ReportFile" -ForegroundColor Cyan

if ($issues.Count -gt 0) {
    Write-Host "❌ Structure validation FAILED: $($issues.Count) issues found" -ForegroundColor Red
    exit 1
} else {
    Write-Host "✅ Structure validation PASSED: Fully compliant" -ForegroundColor Green
    exit 0
}
