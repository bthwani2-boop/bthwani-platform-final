# Repository Structure Guard
# Validates repository structure against config/STRUCT_REPO_TREE_TARGET.json

param(
    [string]$ConfigFile = "config/STRUCT_REPO_TREE_TARGET.json",
    [string]$ReportFile = "reports/guards/repo_structure_guard_report_$(Get-Date -Format 'yyyyMMdd_HHmmss').txt"
)

Write-Host "🔍 Repository Structure Guard" -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan

if (-not (Test-Path $ConfigFile)) {
    Write-Error "Config file not found: $ConfigFile"
    exit 1
}

try {
    $config = Get-Content $ConfigFile -Raw | ConvertFrom-Json
    Write-Host "✅ Loaded config: $($config.title)" -ForegroundColor Green
    Write-Host "   Version: $($config.version)" -ForegroundColor Gray
    Write-Host "   Allowed root folders: $($config.allowedRootFolders.Count)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Failed to parse config file: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

$issues = @()
$warnings = @()

# Check allowed root folders
Write-Host "`n📂 Checking root directories..." -ForegroundColor Yellow
$rootItems = Get-ChildItem -Path "." -Directory | Where-Object { $_.Name -notmatch '^\.' }

foreach ($item in $rootItems) {
    if ($config.allowedRootFolders -notcontains $item.Name) {
        $issues += @{
            type = "disallowed_directory";
            path = $item.FullName;
            name = $item.Name;
            message = "Directory not in allowedRootFolders list";
        }
    }
}

# Check forbidden patterns
Write-Host "🚫 Checking forbidden patterns..." -ForegroundColor Yellow
$forbiddenPatterns = $config.forbiddenPatterns

# Global forbidden patterns
foreach ($pattern in $forbiddenPatterns.globalForbidden) {
    $matchingFiles = Get-ChildItem -Path "." -Recurse -File -Filter $pattern -ErrorAction SilentlyContinue
    foreach ($file in $matchingFiles) {
        $issues += @{
            type = "forbidden_pattern"
            path = $file.FullName
            name = $file.Name
            pattern = $pattern
            message = "File matches forbidden global pattern"
        }
    }
}

# Forbidden directories
foreach ($dirPattern in $forbiddenPatterns.forbiddenDirs) {
    $matchingDirs = Get-ChildItem -Path "." -Recurse -Directory -Filter $dirPattern -ErrorAction SilentlyContinue
    foreach ($dir in $matchingDirs) {
        # Check if it's allowed in legacy
        $isInLegacy = $dir.FullName -like "*\legacy\*"
        if (-not $isInLegacy) {
            $issues += @{
                type = "forbidden_directory"
                path = $dir.FullName
                name = $dir.Name
                pattern = $dirPattern
                message = "Directory matches forbidden pattern and not in legacy/"
            }
        }
    }
}

# Check allowed root files
Write-Host "📄 Checking root files..." -ForegroundColor Yellow
$rootFiles = Get-ChildItem -Path "." -File | Where-Object { $_.Name -notmatch '^\.' }

foreach ($file in $rootFiles) {
    if ($config.allowedRootFiles -notcontains $file.Name) {
        $issues += @{
            type = "disallowed_file"
            path = $file.FullName
            name = $file.Name
            message = "Root file not in allowedRootFiles list"
        }
    }
}

# Check SSoT locations exist
Write-Host "🎯 Checking SSoT locations..." -ForegroundColor Yellow
$ssotLocations = $config.ssotLocations

foreach ($category in $ssotLocations.PSObject.Properties) {
    $ssotPath = $category.Value.master
    if ($ssotPath -and -not (Test-Path $ssotPath)) {
        $warnings += @{
            type = "missing_ssot"
            path = $ssotPath
            category = $category.Name
            message = "SSoT master file not found"
        }
    }
}

# Generate report
$report = @"
REPOSITORY STRUCTURE GUARD REPORT
==================================

Execution Time: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')
Config File: $ConfigFile
Repository Root: $(Get-Location)

VALIDATION RESULTS:
==================

Issues Found: $($issues.Count)
Warnings Found: $($warnings.Count)

"@

Write-Host "DEBUG: Config object exists: $($null -ne $config)" -ForegroundColor Yellow
if ($config) {
    Write-Host "DEBUG: Config title: $($config.title)" -ForegroundColor Yellow
    Write-Host "DEBUG: Allowed folders count: $($config.allowedRootFolders.Count)" -ForegroundColor Yellow
}

if ($issues.Count -gt 0) {
    $report += "`n❌ ISSUES:`n"
    foreach ($issue in $issues) {
        $report += "`n- $($issue.type.ToUpper()): $($issue.name)`n  Path: $($issue.path)`n  Message: $($issue.message)`n"
    }
}

if ($warnings.Count -gt 0) {
    $report += "`n⚠️  WARNINGS:`n"
    foreach ($warning in $warnings) {
        $report += "`n- $($warning.type.ToUpper()): $($warning.category)`n  Path: $($warning.path)`n  Message: $($warning.message)`n"
    }
}

$report += "`n`nCONFIG SUMMARY:`n==============="
$report += "`nTitle: $($config.title)`nVersion: $($config.version)`nAllowed Root Folders: $($config.allowedRootFolders.Count)`nAllowed Root Files: $($config.allowedRootFiles.Count)`nSSoT Categories: $($config.ssotLocations.PSObject.Properties.Count)"

if ($issues.Count -eq 0) {
    $report += "`n`n✅ SUCCESS: Repository structure complies with target configuration"
} else {
    $report += "`n`n❌ FAILURE: Repository structure has $($issues.Count) issues that need fixing"
}

$report | Out-File -FilePath $ReportFile -Encoding UTF8
Write-Host "`nReport saved to: $ReportFile" -ForegroundColor Cyan

if ($issues.Count -gt 0) {
    Write-Host "❌ Repository structure violations found: $($issues.Count)" -ForegroundColor Red
    exit 1
} else {
    Write-Host "✅ Repository structure is compliant" -ForegroundColor Green
    exit 0
}
