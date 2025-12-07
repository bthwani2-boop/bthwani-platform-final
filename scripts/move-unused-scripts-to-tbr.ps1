# Move Unused Scripts to ToBeRemoved
# This script moves identified unused/obsolete scripts to ToBeRemoved/scripts-legacy/

param(
    [switch]$DryRun = $false,
    [switch]$CreateBackup = $true
)

$ErrorActionPreference = "Stop"
$RepoRoot = if ($PSScriptRoot) { 
    Split-Path $PSScriptRoot -Parent 
} else { 
    (Get-Location).Path 
}

Set-Location $RepoRoot

# Verify we're in the right directory
if (-not (Test-Path "scripts")) {
    Write-Host "ERROR: scripts directory not found. Current directory: $RepoRoot" -ForegroundColor Red
    exit 1
}

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Move Unused Scripts to ToBeRemoved" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

if ($DryRun) {
    Write-Host "🔍 DRY RUN MODE - No files will be moved" -ForegroundColor Yellow
    Write-Host ""
}

# Create backup directory
$backupDir = $null
if ($CreateBackup -and -not $DryRun) {
    $backupDir = Join-Path $RepoRoot "backups/scripts-move-to-tbr-$(Get-Date -Format 'yyyyMMdd_HHmmss')"
    New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
    Write-Host "📦 Backup directory: $backupDir" -ForegroundColor Gray
    Write-Host ""
}

# Base destination
$baseDest = "ToBeRemoved/scripts-legacy"
$movedCount = 0
$skippedCount = 0
$errorList = @()

function Move-ToTBR {
    param(
        [string]$SourcePath,
        [string]$Category = "other",
        [string]$Reason = ""
    )
    
    $srcFull = Join-Path $RepoRoot $SourcePath
    if (-not (Test-Path $srcFull)) {
        Write-Host "  ⚠️  Skipping (not found): $SourcePath" -ForegroundColor Yellow
        $script:skippedCount++
        return
    }
    
    $destCategory = Join-Path $RepoRoot (Join-Path $baseDest $Category)
    $fileName = Split-Path $SourcePath -Leaf
    $destFull = Join-Path $destCategory $fileName
    
    if ($DryRun) {
        Write-Host "  [DRY] Would move: $SourcePath" -ForegroundColor Gray
        Write-Host "         To: $destFull" -ForegroundColor Gray
        if ($Reason) {
            Write-Host "         Reason: $Reason" -ForegroundColor Gray
        }
        $script:movedCount++
        return
    }
    
    try {
        # Create category directory
        if (-not (Test-Path $destCategory)) {
            New-Item -ItemType Directory -Path $destCategory -Force | Out-Null
        }
        
        # Backup if requested
        if ($CreateBackup -and $backupDir -ne $null) {
            $backupFile = Join-Path $backupDir (Split-Path $SourcePath -Leaf)
            Copy-Item $srcFull $backupFile -Force
        }
        
        # Move file
        Move-Item -Path $srcFull -Destination $destFull -Force
        Write-Host "  ✅ Moved: $SourcePath" -ForegroundColor Green
        if ($Reason) {
            Write-Host "     Reason: $Reason" -ForegroundColor Gray
        }
        $script:movedCount++
    } catch {
        Write-Host "  ❌ Error moving $SourcePath : $_" -ForegroundColor Red
        $script:errorList += "$SourcePath : $_"
        $script:skippedCount++
    }
}

# ============================================
# Phase 1: Broken/Temp Files (2 files)
# ============================================
Write-Host "Phase 1: Broken/Temp Files" -ForegroundColor Cyan
Write-Host "----------------------------------------" -ForegroundColor Cyan

Move-ToTBR "scripts/git-mv-terminal-root-diag.broken-20251205_083410.ps1" "broken" "Broken file (explicitly marked)"
Move-ToTBR "scripts/temp-commit.ps1" "temp" "Temporary file (19 lines only)"

Write-Host ""

# ============================================
# Phase 2: Duplicate Old Versions (7 files)
# ============================================
Write-Host "Phase 2: Duplicate Old Versions" -ForegroundColor Cyan
Write-Host "----------------------------------------" -ForegroundColor Cyan

Move-ToTBR "scripts/build-master-openapi.js" "duplicates" "Old version (keep .ts instead)"
Move-ToTBR "scripts/extract-backend-routes.py" "duplicates" "Old version (keep enhanced)"
Move-ToTBR "scripts/extract-frontend-routes.py" "duplicates" "Old version (keep comprehensive)"
Move-ToTBR "scripts/extract-openapi-operations.py" "duplicates" "Old version (keep comprehensive)"
Move-ToTBR "scripts/extract-background-operations.py" "duplicates" "Old version (keep comprehensive)"
Move-ToTBR "scripts/extract-dashboard-actions.py" "duplicates" "Old version (keep comprehensive)"
Move-ToTBR "scripts/guards/repo-structure-guard-simple.ps1" "duplicates" "Simplified version (review before delete)"

Write-Host ""

# ============================================
# Phase 3: Final Scripts (8 files)
# ============================================
Write-Host "Phase 3: Final Scripts (One-time execution)" -ForegroundColor Cyan
Write-Host "----------------------------------------" -ForegroundColor Cyan

Move-ToTBR "scripts/final_100_percent_cleanup_complete.ps1" "final" "One-time execution - completed"
Move-ToTBR "scripts/final_ssot_approval.ps1" "final" "One-time execution - completed"
Move-ToTBR "scripts/final_70_coverage_push.py" "final" "One-time execution - completed"
Move-ToTBR "scripts/final_push_to_70.py" "final" "One-time execution - completed"
Move-ToTBR "scripts/final_gap_resolution.ps1" "final" "One-time execution - completed"
Move-ToTBR "scripts/final_celebration.ps1" "final" "One-time execution - completed"
Move-ToTBR "scripts/create_final_dashboard_files.py" "final" "One-time execution - completed"
Move-ToTBR "scripts/create_final_readmes.py" "final" "One-time execution - completed"

Write-Host ""

# ============================================
# Phase 4: Wave Scripts (5 files)
# ============================================
Write-Host "Phase 4: Wave Scripts (Project phases)" -ForegroundColor Cyan
Write-Host "----------------------------------------" -ForegroundColor Cyan

Move-ToTBR "scripts/WAVE2_COMPLETE_DEEP_EXECUTION.ps1" "waves" "Wave 2 - completed"
Move-ToTBR "scripts/WAVE2_EXECUTION_SCRIPT.ps1" "waves" "Wave 2 - completed"
Move-ToTBR "scripts/waves_14_20_complete_analysis.ps1" "waves" "Waves 14-20 analysis - completed"
Move-ToTBR "scripts/append-ops-from-gaps-wave1-to-master-inventory.ps1" "waves" "Wave 1 - completed"
Move-ToTBR "scripts/build-ops-gaps-wave1-from-bucket.ps1" "waves" "Wave 1 - completed"

Write-Host ""

# ============================================
# Summary
# ============================================
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Files moved: $movedCount" -ForegroundColor Green
Write-Host "Files skipped: $skippedCount" -ForegroundColor Yellow

if ($errorList.Count -gt 0) {
    Write-Host ""
    Write-Host "Errors occurred:" -ForegroundColor Red
    foreach ($err in $errorList) {
        Write-Host "  - $err" -ForegroundColor Red
    }
}

if ($backupDir) {
    Write-Host ""
    Write-Host "📦 Backup location: $backupDir" -ForegroundColor Gray
}

if ($DryRun) {
    Write-Host ""
    Write-Host "🔍 This was a DRY RUN - no files were actually moved" -ForegroundColor Yellow
    Write-Host "Run without -DryRun to execute the moves" -ForegroundColor Yellow
} else {
    Write-Host ""
    Write-Host "✅ Process completed!" -ForegroundColor Green
    Write-Host "Files moved to: $baseDest" -ForegroundColor Gray
}

Write-Host ""

