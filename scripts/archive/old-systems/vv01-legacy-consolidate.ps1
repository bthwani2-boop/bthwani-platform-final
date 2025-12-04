param(
    [switch]$Apply,
    [string]$RepoRoot = ""
)

$ErrorActionPreference = "Stop"

# Helper functions
function Write-Section {
    param([string]$Title)
    Write-Host ""
    Write-Host "============================================================" -ForegroundColor Cyan
    Write-Host "  $Title" -ForegroundColor Cyan
    Write-Host "============================================================" -ForegroundColor Cyan
    Write-Host ""
}

function Write-Status {
    param(
        [string]$Message,
        [string]$Status = "INFO"
    )
    $colors = @{
        "OK"    = "Green"
        "WARN"  = "Yellow"
        "ERROR" = "Red"
        "INFO"  = "White"
        "MOVE"  = "Cyan"
        "DRY"   = "DarkGray"
    }
    $color = $colors[$Status]
    if (-not $color) { $color = "White" }
    Write-Host "[$Status] $Message" -ForegroundColor $color
}

# Set repo root
if ([string]::IsNullOrEmpty($RepoRoot)) {
    $RepoRoot = Split-Path -Parent $PSScriptRoot
}
Set-Location $RepoRoot

# Create output directory
$outputDir = Join-Path $RepoRoot "_MERGE_OUTPUT"
if (-not (Test-Path $outputDir)) {
    New-Item -ItemType Directory -Path $outputDir -Force | Out-Null
}

# Create legacy directory if not exists
$legacyDir = Join-Path $RepoRoot "legacy"
if (-not (Test-Path $legacyDir)) {
    New-Item -ItemType Directory -Path $legacyDir -Force | Out-Null
}

# Banner
Write-Host ""
Write-Host "╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Yellow
Write-Host "║     BThwani - VV01 Legacy Consolidate                        ║" -ForegroundColor Yellow
Write-Host "║     Mode: $(if ($Apply) { 'APPLY' } else { 'DRY-RUN' })                                             ║" -ForegroundColor Yellow
Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Yellow
Write-Host ""
Write-Host "  RepoRoot: $RepoRoot"
Write-Host "  Time:     $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
Write-Host ""

# Patterns to find
$legacyFilePatterns = @(
    "*.backup*",
    "*.bak*",
    "*.old*",
    "*.tmp"
)

$legacyDirNames = @("backup", "backups", "TempProject", "old")

$rootTempPatterns = @("temp-*")

# Exclusions
$exclusions = @(
    "*\legacy\*",
    "*\node_modules\*",
    "*\.git\*",
    "*\dist\*",
    "*\.expo\*",
    "*\coverage\*"
)

# Results
$legacyFiles = @()
$legacyDirs = @()
$migrationPlan = @()

Write-Section "Scanning for legacy files..."

# Scan for files with legacy patterns
foreach ($pattern in $legacyFilePatterns) {
    $files = Get-ChildItem -Path $RepoRoot -Recurse -File -Filter $pattern -ErrorAction SilentlyContinue
    foreach ($file in $files) {
        $skip = $false
        foreach ($exc in $exclusions) {
            if ($file.FullName -like $exc) {
                $skip = $true
                break
            }
        }
        if (-not $skip) {
            $legacyFiles += $file
        }
    }
}

# Scan for temp-* files in root only
foreach ($pattern in $rootTempPatterns) {
    $files = Get-ChildItem -Path $RepoRoot -File -Filter $pattern -ErrorAction SilentlyContinue
    foreach ($file in $files) {
        $legacyFiles += $file
    }
}

Write-Section "Scanning for legacy directories..."

# Scan for directories with legacy names
foreach ($dirName in $legacyDirNames) {
    $dirs = Get-ChildItem -Path $RepoRoot -Recurse -Directory -Filter $dirName -ErrorAction SilentlyContinue
    foreach ($dir in $dirs) {
        $skip = $false
        foreach ($exc in $exclusions) {
            if ($dir.FullName -like $exc) {
                $skip = $true
                break
            }
        }
        if (-not $skip) {
            $legacyDirs += $dir
        }
    }
}

Write-Section "Building migration plan..."

# Build migration plan for files
foreach ($file in $legacyFiles) {
    $relativePath = $file.FullName.Replace($RepoRoot, "").TrimStart("\")
    $targetPath = Join-Path "legacy\files" $relativePath
    
    $migrationPlan += [PSCustomObject]@{
        Type         = "File"
        SourcePath   = $relativePath
        TargetPath   = $targetPath
        Size         = $file.Length
        LastModified = $file.LastWriteTime
        Action       = "Move"
    }
}

# Build migration plan for directories
foreach ($dir in $legacyDirs) {
    $relativePath = $dir.FullName.Replace($RepoRoot, "").TrimStart("\")
    $targetPath = Join-Path "legacy\dirs" $relativePath
    
    $migrationPlan += [PSCustomObject]@{
        Type         = "Directory"
        SourcePath   = $relativePath
        TargetPath   = $targetPath
        Size         = (Get-ChildItem -Path $dir.FullName -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
        LastModified = $dir.LastWriteTime
        Action       = "Move"
    }
}

# Display summary
Write-Section "Migration Summary"

Write-Host "  Files to migrate:       $($legacyFiles.Count)" -ForegroundColor $(if ($legacyFiles.Count -gt 0) { "Yellow" } else { "Green" })
Write-Host "  Directories to migrate: $($legacyDirs.Count)" -ForegroundColor $(if ($legacyDirs.Count -gt 0) { "Yellow" } else { "Green" })
Write-Host ""

# Display plan details
if ($migrationPlan.Count -gt 0) {
    Write-Host "Migration Plan:" -ForegroundColor Cyan
    Write-Host "---------------" -ForegroundColor Cyan
    
    foreach ($item in $migrationPlan | Select-Object -First 20) {
        $sizeKB = [math]::Round($item.Size / 1KB, 2)
        Write-Host "  [$($item.Type)] $($item.SourcePath)" -ForegroundColor White
        Write-Host "       -> $($item.TargetPath)" -ForegroundColor DarkGray
        Write-Host "       Size: ${sizeKB}KB | Modified: $($item.LastModified)" -ForegroundColor DarkGray
        Write-Host ""
    }
    
    if ($migrationPlan.Count -gt 20) {
        Write-Host "  ... and $($migrationPlan.Count - 20) more items" -ForegroundColor DarkGray
    }
}

# Export migration plan to CSV
$csvPath = Join-Path $outputDir "LEGACY_MIGRATION_PLAN.csv"
$migrationPlan | Export-Csv -Path $csvPath -NoTypeInformation -Encoding UTF8
Write-Status "Migration plan exported to: $csvPath" -Status "OK"

# Log file
$logPath = Join-Path $outputDir "legacy-consolidate.log"

# Execute if -Apply
if ($Apply) {
    Write-Section "Executing Migration..."
    
    $log = @()
    $log += "Legacy Consolidate Log - $(Get-Date)"
    $log += "Mode: APPLY"
    $log += "=" * 60
    
    $moved = 0
    $errors = 0
    
    foreach ($item in $migrationPlan) {
        $sourceFull = Join-Path $RepoRoot $item.SourcePath
        $targetFull = Join-Path $RepoRoot $item.TargetPath
        $targetDir = Split-Path -Parent $targetFull
        
        try {
            # Ensure target directory exists
            if (-not (Test-Path $targetDir)) {
                New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
            }
            
            # Move the item
            if ($item.Type -eq "File") {
                Move-Item -Path $sourceFull -Destination $targetFull -Force
                Write-Status "Moved file: $($item.SourcePath)" -Status "MOVE"
            } else {
                Move-Item -Path $sourceFull -Destination $targetFull -Force
                Write-Status "Moved directory: $($item.SourcePath)" -Status "MOVE"
            }
            
            $log += "[OK] $($item.Type): $($item.SourcePath) -> $($item.TargetPath)"
            $moved++
        } catch {
            Write-Status "Failed to move $($item.SourcePath): $_" -Status "ERROR"
            $log += "[ERROR] $($item.Type): $($item.SourcePath) - $_"
            $errors++
        }
    }
    
    $log += "=" * 60
    $log += "Completed: $moved moved, $errors errors"
    
    # Write log
    $log | Out-File -FilePath $logPath -Encoding UTF8
    
    Write-Section "Migration Complete"
    Write-Host "  Items moved:  $moved" -ForegroundColor Green
    Write-Host "  Errors:       $errors" -ForegroundColor $(if ($errors -gt 0) { "Red" } else { "Green" })
    Write-Host "  Log file:     $logPath" -ForegroundColor DarkGray
    
} else {
    # Dry-run mode
    Write-Section "DRY-RUN Mode"
    Write-Host "  No files were moved." -ForegroundColor Yellow
    Write-Host "  Review the migration plan in:" -ForegroundColor Yellow
    Write-Host "    $csvPath" -ForegroundColor White
    Write-Host ""
    Write-Host "  To execute the migration, run:" -ForegroundColor Cyan
    Write-Host "    pwsh -ExecutionPolicy Bypass -File .\scripts\vv01-legacy-consolidate.ps1 -Apply" -ForegroundColor White
}

Write-Host ""
Write-Host "============================================================" -ForegroundColor Yellow
Write-Host "  Legacy Consolidate finished."
Write-Host "============================================================" -ForegroundColor Yellow

