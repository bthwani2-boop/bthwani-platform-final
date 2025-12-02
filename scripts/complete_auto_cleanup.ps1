# Complete Automatic Cleanup - 100% Accuracy
# Moves ALL unauthorized files/directories to legacy/ according to STRUCT_REPO_TREE_TARGET.json

param(
    [switch]$DryRun = $false
)

Write-Host "=== Complete Automatic Cleanup - 100% Accuracy ===" -ForegroundColor Cyan
Write-Host ""

# Load configuration
$configPath = "config/STRUCT_REPO_TREE_TARGET.json"
if (-not (Test-Path $configPath)) {
    Write-Host "ERROR: $configPath not found!" -ForegroundColor Red
    exit 1
}

$configContent = Get-Content $configPath -Raw
$configContent = $configContent -replace '(?m)^\s*//.*$', ''
$config = $configContent | ConvertFrom-Json

$allowedRootFiles = $config.allowedRootFiles
$allowedRootFolders = $config.allowedRootFolders

Write-Host "Allowed Root Files: $($allowedRootFiles.Count)" -ForegroundColor Yellow
Write-Host "Allowed Root Folders: $($allowedRootFolders.Count)" -ForegroundColor Yellow
Write-Host ""

# Scan root
$allRootFiles = Get-ChildItem -Path . -File -ErrorAction SilentlyContinue
$allRootDirs = Get-ChildItem -Path . -Directory -ErrorAction SilentlyContinue

$filesToMove = @()
$dirsToMove = @()

# Classify files
Write-Host "Classifying files..." -ForegroundColor Yellow
foreach ($file in $allRootFiles) {
    if ($file.Name -in $allowedRootFiles) {
        continue
    }
    
    $category = "unknown"
    $targetPath = "legacy/root_cleanup/unknown"
    
    if ($file.Extension -eq ".md") {
        $category = "documentation"
        $targetPath = "legacy/root_cleanup/documentation"
    } elseif ($file.Extension -eq ".json") {
        $category = "json_data"
        $targetPath = "legacy/root_cleanup/json_data"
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

# Classify directories
Write-Host "Classifying directories..." -ForegroundColor Yellow
foreach ($dir in $allRootDirs) {
    if ($dir.Name -in $allowedRootFolders) {
        continue
    }
    
    $category = "unknown"
    $targetPath = "legacy/root_cleanup/unknown_dirs"
    
    if ($dir.Name -match "automation|deployment|integration|training|master|draft|cache|logs|backups") {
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

Write-Host "Files to move: $($filesToMove.Count)" -ForegroundColor Yellow
Write-Host "Directories to move: $($dirsToMove.Count)" -ForegroundColor Yellow
Write-Host ""

if ($filesToMove.Count -eq 0 -and $dirsToMove.Count -eq 0) {
    Write-Host "✅ Repository root is already 100% clean!" -ForegroundColor Green
    exit 0
}

if (-not $DryRun) {
    # Create backup
    $backupDir = "backups/complete_auto_cleanup_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
    New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
    Write-Host "Backup directory: $backupDir" -ForegroundColor Cyan
    Write-Host ""
    
    $movedFiles = 0
    $movedDirs = 0
    $errors = @()
    
    # Move files
    Write-Host "Moving files..." -ForegroundColor Yellow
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
            Write-Host "  ✅ $($item.File.Name)" -ForegroundColor Green
        } catch {
            $errors += "Failed to move $($item.File.Name): $_"
            Write-Host "  ❌ $($item.File.Name): $_" -ForegroundColor Red
        }
    }
    
    # Move directories
    Write-Host "Moving directories..." -ForegroundColor Yellow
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
            Write-Host "  ✅ $($item.Directory.Name)" -ForegroundColor Green
        } catch {
            $errors += "Failed to move $($item.Directory.Name): $_"
            Write-Host "  ❌ $($item.Directory.Name): $_" -ForegroundColor Red
        }
    }
    
    Write-Host ""
    Write-Host "✅ Files moved: $movedFiles" -ForegroundColor Green
    Write-Host "✅ Directories moved: $movedDirs" -ForegroundColor Green
    Write-Host "📦 Backup: $backupDir" -ForegroundColor Cyan
    
    if ($errors.Count -gt 0) {
        Write-Host ""
        Write-Host "⚠️ Errors: $($errors.Count)" -ForegroundColor Yellow
    }
} else {
    Write-Host "🔍 DRY RUN MODE - No files moved" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Files to move:" -ForegroundColor Yellow
    foreach ($item in $filesToMove) {
        Write-Host "  - $($item.File.Name) -> $($item.TargetPath)" -ForegroundColor Gray
    }
    Write-Host ""
    Write-Host "Directories to move:" -ForegroundColor Yellow
    foreach ($item in $dirsToMove) {
        Write-Host "  - $($item.Directory.Name) -> $($item.TargetPath)" -ForegroundColor Gray
    }
}

Write-Host ""
Write-Host "=== Cleanup Complete ===" -ForegroundColor Green
