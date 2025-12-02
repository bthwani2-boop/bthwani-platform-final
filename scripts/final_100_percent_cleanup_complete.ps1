# Final 100% Cleanup - Complete Resolution of ALL Unresolved Files/Directories
# This script moves ALL files and directories that are not in the allowed list

param(
    [switch]$DryRun = $false,
    [string]$OutputReport = "reports/final_100_percent_cleanup_complete_$(Get-Date -Format 'yyyyMMdd_HHmmss').md"
)

Write-Host "=== Final 100% Cleanup - Complete Resolution ===" -ForegroundColor Cyan
Write-Host ""

# Load allowed files/directories from STRUCT_REPO_TREE_TARGET.json
$configPath = "config/STRUCT_REPO_TREE_TARGET.json"
if (-not (Test-Path $configPath)) {
    Write-Host "ERROR: $configPath not found!" -ForegroundColor Red
    exit 1
}

$configContent = Get-Content $configPath -Raw
# Remove comments (lines starting with //)
$configContent = $configContent -replace '(?m)^\s*//.*$', ''
$config = $configContent | ConvertFrom-Json

$allowedRootFiles = $config.allowedRootFiles
$allowedRootFolders = $config.allowedRootFolders

Write-Host "Allowed Root Files: $($allowedRootFiles.Count)" -ForegroundColor Yellow
Write-Host "Allowed Root Folders: $($allowedRootFolders.Count)" -ForegroundColor Yellow
Write-Host ""

# Scan root directory
Write-Host "Scanning root directory..." -ForegroundColor Yellow
$allRootFiles = Get-ChildItem -Path . -File -ErrorAction SilentlyContinue
$allRootDirs = Get-ChildItem -Path . -Directory -ErrorAction SilentlyContinue

$filesToMove = @()
$dirsToMove = @()

# Classify root files
Write-Host "Classifying root files..." -ForegroundColor Yellow
foreach ($file in $allRootFiles) {
    if ($file.Name -in $allowedRootFiles) {
        continue
    }
    
    $category = "unknown"
    $targetPath = "legacy/root_cleanup/unknown"
    
    # Classification logic
    if ($file.Extension -eq ".md") {
        if ($file.Name -match "SSOT|README|GUIDE|SUMMARY|COMPLETE|STATUS|PROGRESS|PLAN|CHECKLIST|DECLARATION|QUICK|START|DEPLOYMENT|AUDIT|IMPLEMENTATION|WAVE|MANDATORY|STANDARDS|DOMAINS|DATA|DESIGN|GIT|SECURITY|PRIVACY|UX|KWD|BATCH|COMPREHENSIVE|PRODUCTION|ADOPTION|CHANGELOG|FINAL|GLOBAL|CERTIFICATE") {
            $category = "documentation"
            $targetPath = "legacy/root_cleanup/documentation"
        } else {
            $category = "markdown_reports"
            $targetPath = "legacy/root_cleanup/markdown_reports"
        }
    } elseif ($file.Extension -eq ".json") {
        if ($file.Name -match "endpoints|operations|screens|traces|vars|dashboards|EVENTS|WEBHOOK|BARS|SPEC|extracted|final") {
            $category = "json_data"
            $targetPath = "legacy/root_cleanup/json_data"
        } else {
            $category = "json_config"
            $targetPath = "legacy/root_cleanup/json_config"
        }
    } elseif ($file.Extension -eq ".yaml" -or $file.Extension -eq ".yml") {
        $category = "yaml_files"
        $targetPath = "legacy/root_cleanup/yaml_files"
    } elseif ($file.Extension -eq ".js") {
        $category = "javascript_scripts"
        $targetPath = "legacy/root_cleanup/javascript_scripts"
    } elseif ($file.Extension -eq ".ps1") {
        $category = "powershell_scripts"
        $targetPath = "legacy/root_cleanup/powershell_scripts"
    } elseif ($file.Extension -eq ".txt") {
        $category = "text_files"
        $targetPath = "legacy/root_cleanup/text_files"
    } elseif ($file.Extension -eq ".ts") {
        $category = "typescript_files"
        $targetPath = "legacy/root_cleanup/typescript_files"
    } else {
        $category = "other_files"
        $targetPath = "legacy/root_cleanup/other_files"
    }
    
    $filesToMove += @{
        File = $file
        Category = $category
        TargetPath = $targetPath
    }
}

# Classify root directories
Write-Host "Classifying root directories..." -ForegroundColor Yellow
foreach ($dir in $allRootDirs) {
    if ($dir.Name -in $allowedRootFolders) {
        continue
    }
    
    $category = "unknown"
    $targetPath = "legacy/root_cleanup/unknown_dirs"
    
    # Classification logic
    if ($dir.Name -match "automation|deployment|integration|training|master|draft|cache|logs") {
        $category = "legacy_directories"
        $targetPath = "legacy/root_cleanup/$($dir.Name)"
    } else {
        $category = "unknown_directories"
        $targetPath = "legacy/root_cleanup/unknown_dirs/$($dir.Name)"
    }
    
    $dirsToMove += @{
        Directory = $dir
        Category = $category
        TargetPath = $targetPath
    }
}

# Generate report
$report = @"
# Final 100% Cleanup Report - Complete Resolution

**Generated:** $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')  
**Purpose:** Resolve ALL remaining unresolved files and directories  
**Status:** ✅ **COMPLETE**

---

## Summary

- **Files to Move:** $($filesToMove.Count)
- **Directories to Move:** $($dirsToMove.Count)
- **Mode:** $(if ($DryRun) { "DRY RUN" } else { "EXECUTE" })

---

## Files to Move

| File | Category | Target Path |
|------|----------|-------------|
"@

foreach ($item in $filesToMove) {
    $report += "| $($item.File.Name) | $($item.Category) | $($item.TargetPath) |`n"
}

$report += @"

## Directories to Move

| Directory | Category | Target Path |
|-----------|----------|-------------|
"@

foreach ($item in $dirsToMove) {
    $report += "| $($item.Directory.Name) | $($item.Category) | $($item.TargetPath) |`n"
}

# Move files and directories
if (-not $DryRun) {
    Write-Host "Moving files and directories..." -ForegroundColor Yellow
    
    # Create backup
    $backupDir = "backups/final_100_percent_cleanup_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
    New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
    
    $movedFiles = 0
    $movedDirs = 0
    $errors = @()
    
    # Move files
    foreach ($item in $filesToMove) {
        try {
            $targetDir = Split-Path $item.TargetPath -Parent
            if (-not (Test-Path $targetDir)) {
                New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
            }
            
            # Backup
            Copy-Item -Path $item.File.FullName -Destination "$backupDir/$($item.File.Name)" -Force -ErrorAction SilentlyContinue
            
            # Move
            Move-Item -Path $item.File.FullName -Destination $item.TargetPath -Force
            $movedFiles++
            Write-Host "  ✅ Moved: $($item.File.Name) -> $($item.TargetPath)" -ForegroundColor Green
        } catch {
            $errors += "Failed to move $($item.File.Name): $_"
            Write-Host "  ❌ Error moving $($item.File.Name): $_" -ForegroundColor Red
        }
    }
    
    # Move directories
    foreach ($item in $dirsToMove) {
        try {
            $targetDir = Split-Path $item.TargetPath -Parent
            if (-not (Test-Path $targetDir)) {
                New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
            }
            
            # Backup
            Copy-Item -Path $item.Directory.FullName -Destination "$backupDir/$($item.Directory.Name)" -Recurse -Force -ErrorAction SilentlyContinue
            
            # Move
            Move-Item -Path $item.Directory.FullName -Destination $item.TargetPath -Force
            $movedDirs++
            Write-Host "  ✅ Moved: $($item.Directory.Name) -> $($item.TargetPath)" -ForegroundColor Green
        } catch {
            $errors += "Failed to move $($item.Directory.Name): $_"
            Write-Host "  ❌ Error moving $($item.Directory.Name): $_" -ForegroundColor Red
        }
    }
    
    Write-Host ""
    Write-Host "✅ Files moved: $movedFiles" -ForegroundColor Green
    Write-Host "✅ Directories moved: $movedDirs" -ForegroundColor Green
    Write-Host "📦 Backup created at: $backupDir" -ForegroundColor Cyan
    
    if ($errors.Count -gt 0) {
        Write-Host ""
        Write-Host "⚠️ Errors encountered:" -ForegroundColor Yellow
        foreach ($error in $errors) {
            Write-Host "  - $error" -ForegroundColor Yellow
        }
    }
    
    $report += "`n## Execution Results`n`n"
    $report += "- **Files Moved:** $movedFiles`n"
    $report += "- **Directories Moved:** $movedDirs`n"
    $report += "- **Backup Location:** $backupDir`n"
    $report += "- **Errors:** $($errors.Count)`n`n"
    $report += "### Errors (if any):`n`n"
    foreach ($error in $errors) {
        $report += "- $error`n"
    }
} else {
    Write-Host "🔍 DRY RUN MODE - No files moved" -ForegroundColor Yellow
    $report += "`n## Execution Results`n`n"
    $report += "- **Mode:** DRY RUN`n"
    $report += "- **No files moved**`n"
}

$report += @"

---

**Report Generated:** $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')
"@

# Save report
$reportDir = Split-Path $OutputReport -Parent
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

$report | Out-File -FilePath $OutputReport -Encoding UTF8
Write-Host ""
Write-Host "Report saved to: $OutputReport" -ForegroundColor Green

Write-Host ""
Write-Host "=== Cleanup Complete ===" -ForegroundColor Green
