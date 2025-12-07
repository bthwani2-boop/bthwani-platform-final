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
    
    # Support both old and new structure
    if ($config.approved_tree) {
        $treeStructure = $config.approved_tree.structure
        $decisionInfo = $config._metadata
        Write-Host "✅ Loaded config (Decision: $($decisionInfo.decision_id))" -ForegroundColor Green
        Write-Host "   Version: $($config.version)" -ForegroundColor Gray
        Write-Host "   Status: $($config.status)" -ForegroundColor Gray
        Write-Host "   Approved: $($decisionInfo.decision_date)" -ForegroundColor Gray
        
        # Extract allowed root folders from structure
        $allowedRootFolders = @()
        if ($treeStructure) {
            $allowedRootFolders = $treeStructure.PSObject.Properties.Name
        }
        Write-Host "   Approved root folders: $($allowedRootFolders.Count)" -ForegroundColor Gray
    } elseif ($config.allowedRootFolders) {
        # Legacy format support
        $allowedRootFolders = $config.allowedRootFolders
        Write-Host "✅ Loaded config (Legacy format)" -ForegroundColor Green
        Write-Host "   Version: $($config.version)" -ForegroundColor Gray
    } else {
        Write-Error "Invalid config format: missing approved_tree or allowedRootFolders"
        exit 1
    }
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
    if ($allowedRootFolders -notcontains $item.Name) {
        $issues += @{
            type = "disallowed_directory";
            path = $item.FullName;
            name = $item.Name;
            message = "Directory not in approved_tree.structure. Must comply with DEC-REPO-TREE-APPROVAL-2025-12-06";
        }
    }
}

# Check allowed root files (standard repo files)
Write-Host "📄 Checking root files..." -ForegroundColor Yellow
$allowedRootFiles = @("package.json", "pnpm-lock.yaml", "nx.json", "tsconfig.json", "tsconfig.base.json", "tsconfig.build.json", "tsconfig.eslint.json", "app.json", "eas.json", "jest.config.js", "playwright.config.ts", "vitest.workspace.ts", "mikro-orm.config.ts", "nest-cli.json", "ecosystem.config.js", "README.md", "todolist")
$rootFiles = Get-ChildItem -Path "." -File | Where-Object { $_.Name -notmatch '^\.' }

foreach ($file in $rootFiles) {
    if ($allowedRootFiles -notcontains $file.Name) {
        # Allow .json, .md, .config.* files in root if they are standard
        $isStandardConfig = $file.Extension -in @(".json", ".md", ".config.js", ".config.ts", ".config.cjs") -and $file.Name -match "(config|package|tsconfig|jest|playwright|vitest|mikro|nest|eas|ecosystem|README|CHANGELOG)"
        if (-not $isStandardConfig) {
            $warnings += @{
                type = "unexpected_root_file"
                path = $file.FullName
                name = $file.Name
                message = "Root file may need review - ensure it's necessary in root"
            }
        }
    }
}

# Check SSoT locations exist
Write-Host "🎯 Checking SSoT locations..." -ForegroundColor Yellow
if ($config.ssot_locations) {
    $ssotLocations = $config.ssot_locations
    foreach ($fileType in $ssotLocations.PSObject.Properties) {
        $ssotPath = $fileType.Value
        if ($ssotPath -and -not (Test-Path $ssotPath)) {
            $warnings += @{
                type = "missing_ssot"
                path = $ssotPath
                fileType = $fileType.Name
                message = "SSoT file not found at approved location"
            }
        } else {
            Write-Host "   ✅ $($fileType.Name): $ssotPath" -ForegroundColor Green
        }
    }
} elseif ($config.ssotLocations) {
    # Legacy format support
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

# Display decision information
if ($config._metadata) {
    Write-Host "`n📋 Governance Decision:" -ForegroundColor Cyan
    Write-Host "   Decision ID: $($config._metadata.decision_id)" -ForegroundColor Gray
    Write-Host "   Approval Date: $($config._metadata.decision_date)" -ForegroundColor Gray
    Write-Host "   Status: $($config._metadata.approval_status)" -ForegroundColor Gray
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
if ($config._metadata) {
    $report += "`nDecision ID: $($config._metadata.decision_id)"
    $report += "`nApproval Date: $($config._metadata.decision_date)"
    $report += "`nStatus: $($config.status)"
}
$report += "`nVersion: $($config.version)"
$report += "`nApproved Root Folders: $($allowedRootFolders.Count)"
if ($config.ssot_locations) {
    $report += "`nSSoT Locations: $($config.ssot_locations.PSObject.Properties.Count)"
}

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
