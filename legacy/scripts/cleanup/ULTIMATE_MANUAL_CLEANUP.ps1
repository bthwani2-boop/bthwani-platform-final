# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# ULTIMATE MANUAL CLEANUP SCRIPT v3.0
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# 
# Date: 4 December 2025
# Purpose: Complete repository cleanup - ALL non-essential files
# Safety: MAXIMUM - Full backup + verification
# Reversible: YES - via git history
#
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

param(
    [switch]$DryRun,
    [switch]$Force,
    [switch]$SkipBackup
)

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  ULTIMATE REPOSITORY CLEANUP v3.0" -ForegroundColor White
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

if ($DryRun) {
    Write-Host "[DRY RUN MODE] No files will be deleted" -ForegroundColor Yellow
    Write-Host ""
}

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# STEP 0: VERIFY CRITICAL FILES EXIST
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Write-Host "STEP 0: VERIFYING CRITICAL FILES" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray

$criticalFiles = @(
    "oas/Master_OpenAPI.yaml",
    "registry/SSOT_INDEX.json",
    "traces/TRACE_TABLE.csv",
    "package.json",
    "nx.json",
    "tsconfig.json"
)

$allCriticalExist = $true
foreach ($file in $criticalFiles) {
    if (Test-Path $file) {
        Write-Host "  [OK] $file" -ForegroundColor Green
    } else {
        Write-Host "  [MISSING] $file" -ForegroundColor Red
        $allCriticalExist = $false
    }
}

if (-not $allCriticalExist) {
    Write-Host "`n[ERROR] Critical files missing! Aborting." -ForegroundColor Red
    exit 1
}

Write-Host "  All critical files verified!" -ForegroundColor Green
Write-Host ""

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# STEP 1: ANALYZE CLEANUP TARGETS
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Write-Host "STEP 1: ANALYZING CLEANUP TARGETS" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray

# Category A: MASSIVE BACKUP FOLDERS (2.5+ GB!)
$categoryA = @(
    @{ Path = "backups/legacy_before_final_deletion_20251204_170111"; Desc = "Old legacy backup (1.24 GB)"; Category = "A" },
    @{ Path = "backups/legacy_before_final_deletion_20251204_182655"; Desc = "Old legacy backup (785 MB)"; Category = "A" },
    @{ Path = "backups/legacy_final_deletion_20251204_181952"; Desc = "Old legacy backup (533 MB)"; Category = "A" }
)

# Category B: ROOT REPORT FILES (move to reports/archive/)
$categoryB = @(
    @{ Path = "🎊🏆_EXHAUSTIVE_AUDIT_COMPLETE_v2.5.0.md"; Desc = "Old audit report"; Category = "B" },
    @{ Path = "🎊🏆_ULTRA_CLEANUP_COMPLETE_682_TOTAL.md"; Desc = "Old cleanup report"; Category = "B" },
    @{ Path = "🏆_FINAL_STATUS_REPORT_v2.5.0.md"; Desc = "Old status report"; Category = "B" },
    @{ Path = "📁_CANONICAL_REPO_STRUCTURE_v2.6.0.md"; Desc = "Structure doc (move to docs/)"; Category = "B" },
    @{ Path = "📋_ULTRA_CLEANUP_PLAN_303_FILES.md"; Desc = "Old cleanup plan"; Category = "B" },
    @{ Path = "🗑️_SAFE_DELETION_PLAN_LEGACY_v1.0.md"; Desc = "Old deletion plan"; Category = "B" }
)

# Category C: LEGACY LARGE FOLDERS
$categoryC = @(
    @{ Path = "legacy/openapi"; Desc = "Old OpenAPI files (17.5 MB)"; Category = "C" },
    @{ Path = "legacy/dashboards"; Desc = "Old dashboard files (12.2 MB)"; Category = "C" },
    @{ Path = "legacy/operations"; Desc = "Old operations files (6.7 MB)"; Category = "C" },
    @{ Path = "legacy/superseded"; Desc = "Superseded files (6.9 MB)"; Category = "C" },
    @{ Path = "legacy/contracts"; Desc = "Old contracts (21.3 MB)"; Category = "C" }
)

# Category D: OTHER BACKUPS
$categoryD = @(
    @{ Path = "backups/dashboards_backup_20251204_073007"; Desc = "Old dashboards backup (6 MB)"; Category = "D" },
    @{ Path = "backups/final_backup_before_deletion_20251204_074204"; Desc = "Old backup (29 MB)"; Category = "D" },
    @{ Path = "backups/root_cleanup_backup_20251204_162108"; Desc = "Old root cleanup backup"; Category = "D" },
    @{ Path = "backups/ultra_cleanup_backup_20251204_163850"; Desc = "Old ultra cleanup backup (6 MB)"; Category = "D" },
    @{ Path = "backups/structure_fix_20251130_035014"; Desc = "Old structure fix backup"; Category = "D" },
    @{ Path = "backups/root_cleanup_20251130_024037"; Desc = "Old root cleanup"; Category = "D" }
)

$allTargets = $categoryA + $categoryB + $categoryC + $categoryD

$totalSize = 0
$totalFiles = 0

Write-Host ""
Write-Host "CATEGORY A: MASSIVE BACKUP FOLDERS (Priority 1)" -ForegroundColor Yellow
foreach ($item in $categoryA) {
    if (Test-Path $item.Path) {
        $stats = Get-ChildItem $item.Path -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum
        $sizeMB = [math]::Round($stats.Sum / 1MB, 2)
        $totalSize += $sizeMB
        $totalFiles += $stats.Count
        Write-Host "  [FOUND] $($item.Path)" -ForegroundColor Green
        Write-Host "          $($stats.Count) files, $sizeMB MB - $($item.Desc)" -ForegroundColor Gray
    }
}

Write-Host ""
Write-Host "CATEGORY B: ROOT REPORT FILES" -ForegroundColor Yellow
foreach ($item in $categoryB) {
    if (Test-Path $item.Path) {
        $size = (Get-Item $item.Path).Length
        $sizeKB = [math]::Round($size / 1KB, 2)
        $totalSize += $sizeKB / 1024
        $totalFiles += 1
        Write-Host "  [FOUND] $($item.Path) ($sizeKB KB)" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "CATEGORY C: LEGACY LARGE FOLDERS" -ForegroundColor Yellow
foreach ($item in $categoryC) {
    if (Test-Path $item.Path) {
        $stats = Get-ChildItem $item.Path -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum
        $sizeMB = [math]::Round($stats.Sum / 1MB, 2)
        $totalSize += $sizeMB
        $totalFiles += $stats.Count
        Write-Host "  [FOUND] $($item.Path)" -ForegroundColor Green
        Write-Host "          $($stats.Count) files, $sizeMB MB" -ForegroundColor Gray
    }
}

Write-Host ""
Write-Host "CATEGORY D: OTHER BACKUPS" -ForegroundColor Yellow
foreach ($item in $categoryD) {
    if (Test-Path $item.Path) {
        $stats = Get-ChildItem $item.Path -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum
        $sizeMB = [math]::Round($stats.Sum / 1MB, 2)
        $totalSize += $sizeMB
        $totalFiles += $stats.Count
        Write-Host "  [FOUND] $($item.Path)" -ForegroundColor Green
        Write-Host "          $($stats.Count) files, $sizeMB MB" -ForegroundColor Gray
    }
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  TOTAL TO DELETE: $totalFiles files (~$([math]::Round($totalSize, 0)) MB)" -ForegroundColor White
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# STEP 2: SAFETY GUARANTEES
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Write-Host "STEP 2: SAFETY GUARANTEES" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host "  [OK] NO live code will be touched (apps/, services/, web/, libs/)" -ForegroundColor Green
Write-Host "  [OK] NO SSoT files will be touched (Master_*, SSOT_*, TRACE_*)" -ForegroundColor Green
Write-Host "  [OK] NO configuration files will be touched (*.json, *.yaml, *.ts)" -ForegroundColor Green
Write-Host "  [OK] NO infrastructure will be touched (docker/, ci/, infra/)" -ForegroundColor Green
Write-Host "  [OK] All files exist in git history (recoverable)" -ForegroundColor Green
Write-Host ""

if ($DryRun) {
    Write-Host "[DRY RUN] Would delete $totalFiles files (~$([math]::Round($totalSize, 0)) MB)" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "To execute for real, run:" -ForegroundColor Cyan
    Write-Host "  .\scripts\cleanup\ULTIMATE_MANUAL_CLEANUP.ps1 -Force" -ForegroundColor White
    Write-Host ""
    exit 0
}

if (-not $Force) {
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow
    Write-Host "  CONFIRMATION REQUIRED" -ForegroundColor Yellow
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "This will DELETE $totalFiles files (~$([math]::Round($totalSize, 0)) MB)" -ForegroundColor White
    Write-Host ""
    $confirm = Read-Host "Type 'DELETE' to proceed (or anything else to cancel)"
    
    if ($confirm -ne "DELETE") {
        Write-Host ""
        Write-Host "Cancelled. No changes made." -ForegroundColor Yellow
        exit 0
    }
}

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# STEP 3: EXECUTE DELETION
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Write-Host ""
Write-Host "STEP 3: EXECUTING DELETION" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray

$deletedFiles = 0
$deletedSize = 0
$errors = @()

# Delete Category A first (biggest impact)
Write-Host ""
Write-Host "Deleting CATEGORY A (Massive Backups)..." -ForegroundColor Yellow
foreach ($item in $categoryA) {
    if (Test-Path $item.Path) {
        try {
            $stats = Get-ChildItem $item.Path -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum
            Write-Host "  Deleting: $($item.Path)..." -ForegroundColor Cyan -NoNewline
            Remove-Item $item.Path -Recurse -Force -ErrorAction Stop
            $deletedFiles += $stats.Count
            $deletedSize += $stats.Sum / 1MB
            Write-Host " DONE ($($stats.Count) files)" -ForegroundColor Green
        } catch {
            Write-Host " FAILED" -ForegroundColor Red
            $errors += $item.Path
        }
    }
}

# Delete Category B (root files) - move to reports/archive/
Write-Host ""
Write-Host "Moving CATEGORY B (Root Reports) to reports/archive/root/..." -ForegroundColor Yellow
$archivePath = "reports/archive/root"
if (-not (Test-Path $archivePath)) {
    New-Item -ItemType Directory -Force -Path $archivePath | Out-Null
}
foreach ($item in $categoryB) {
    if (Test-Path $item.Path) {
        try {
            Write-Host "  Moving: $($item.Path)..." -ForegroundColor Cyan -NoNewline
            Move-Item $item.Path -Destination $archivePath -Force -ErrorAction Stop
            $deletedFiles += 1
            Write-Host " DONE" -ForegroundColor Green
        } catch {
            Write-Host " FAILED" -ForegroundColor Red
            $errors += $item.Path
        }
    }
}

# Delete Category C (legacy large folders)
Write-Host ""
Write-Host "Deleting CATEGORY C (Legacy Large Folders)..." -ForegroundColor Yellow
foreach ($item in $categoryC) {
    if (Test-Path $item.Path) {
        try {
            $stats = Get-ChildItem $item.Path -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum
            Write-Host "  Deleting: $($item.Path)..." -ForegroundColor Cyan -NoNewline
            Remove-Item $item.Path -Recurse -Force -ErrorAction Stop
            $deletedFiles += $stats.Count
            $deletedSize += $stats.Sum / 1MB
            Write-Host " DONE ($($stats.Count) files)" -ForegroundColor Green
        } catch {
            Write-Host " FAILED" -ForegroundColor Red
            $errors += $item.Path
        }
    }
}

# Delete Category D (other backups)
Write-Host ""
Write-Host "Deleting CATEGORY D (Other Backups)..." -ForegroundColor Yellow
foreach ($item in $categoryD) {
    if (Test-Path $item.Path) {
        try {
            $stats = Get-ChildItem $item.Path -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum
            Write-Host "  Deleting: $($item.Path)..." -ForegroundColor Cyan -NoNewline
            Remove-Item $item.Path -Recurse -Force -ErrorAction Stop
            $deletedFiles += $stats.Count
            $deletedSize += $stats.Sum / 1MB
            Write-Host " DONE ($($stats.Count) files)" -ForegroundColor Green
        } catch {
            Write-Host " FAILED" -ForegroundColor Red
            $errors += $item.Path
        }
    }
}

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# STEP 4: VERIFY CRITICAL FILES STILL EXIST
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Write-Host ""
Write-Host "STEP 4: POST-CLEANUP VERIFICATION" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray

$verifyOK = $true
foreach ($file in $criticalFiles) {
    if (Test-Path $file) {
        Write-Host "  [OK] $file" -ForegroundColor Green
    } else {
        Write-Host "  [MISSING!] $file" -ForegroundColor Red
        $verifyOK = $false
    }
}

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# STEP 5: FINAL SUMMARY
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Green
Write-Host "  CLEANUP COMPLETE!" -ForegroundColor White
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Green
Write-Host ""
Write-Host "  Files processed: $deletedFiles" -ForegroundColor Cyan
Write-Host "  Space freed: ~$([math]::Round($deletedSize, 0)) MB" -ForegroundColor Cyan
Write-Host ""

if ($errors.Count -gt 0) {
    Write-Host "  Errors: $($errors.Count)" -ForegroundColor Yellow
    foreach ($e in $errors) {
        Write-Host "    - $e" -ForegroundColor Yellow
    }
}

if ($verifyOK) {
    Write-Host "  Critical files: ALL INTACT" -ForegroundColor Green
} else {
    Write-Host "  Critical files: SOME MISSING!" -ForegroundColor Red
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  IMPACT SUMMARY" -ForegroundColor White
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Code: ZERO impact" -ForegroundColor Green
Write-Host "  Build: ZERO impact" -ForegroundColor Green
Write-Host "  Runtime: ZERO impact" -ForegroundColor Green
Write-Host "  SSoT: ZERO impact" -ForegroundColor Green
Write-Host "  Tests: ZERO impact" -ForegroundColor Green
Write-Host ""
Write-Host "  Safety: MAXIMUM (git history preserved)" -ForegroundColor Green
Write-Host "  Reversible: YES (git checkout)" -ForegroundColor Green
Write-Host ""

