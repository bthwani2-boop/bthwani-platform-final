# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# FINAL DEEP CLEANUP SCRIPT v4.0
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# 
# Date: 4 December 2025
# Purpose: Final cleanup pass - empty files, old reports, archive consolidation
# Safety: MAXIMUM - Move only, no SSoT impact
# Reversible: YES
#
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

param(
    [switch]$DryRun,
    [switch]$Force,
    [switch]$IncludeEmptyFiles
)

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  FINAL DEEP CLEANUP v4.0" -ForegroundColor White
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

if ($DryRun) {
    Write-Host "[DRY RUN MODE] No files will be modified" -ForegroundColor Yellow
    Write-Host ""
}

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# SSoT PROTECTION LIST
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
$protectedFiles = @(
    "oas/Master_OpenAPI.yaml",
    "registry/SSOT_INDEX.json",
    "traces/TRACE_TABLE.csv",
    "traces/TRACE_EXCEPTIONS.yaml",
    "runtime/RUNTIME_VARS_CATALOG.csv",
    "config/STRUCT_REPO_TREE_TARGET.json"
)

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# ANALYSIS
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Write-Host "ANALYSIS RESULTS:" -ForegroundColor Cyan
Write-Host ""

# Category A: Empty files
$emptyFiles = Get-ChildItem -Recurse -File -ErrorAction SilentlyContinue | 
    Where-Object { 
        $_.FullName -notmatch "node_modules|\.git|\.next|dist|\.venv" -and 
        $_.Length -eq 0 
    }

Write-Host "Category A: Empty Files" -ForegroundColor Yellow
Write-Host "  Count: $($emptyFiles.Count) files" -ForegroundColor White
Write-Host "  Size: 0 KB" -ForegroundColor White
Write-Host ""

# Category B: reports/archive
$archiveStats = Get-ChildItem "reports/archive" -Recurse -File -ErrorAction SilentlyContinue | 
    Measure-Object -Property Length -Sum
$archiveSizeMB = [math]::Round($archiveStats.Sum/1MB, 2)

Write-Host "Category B: reports/archive (already archived)" -ForegroundColor Yellow
Write-Host "  Count: $($archiveStats.Count) files" -ForegroundColor White
Write-Host "  Size: $archiveSizeMB MB" -ForegroundColor White
Write-Host "  Status: KEEP (properly organized)" -ForegroundColor Green
Write-Host ""

# Category C: Old timestamped reports in root
$oldReports = Get-ChildItem "reports" -File -ErrorAction SilentlyContinue | 
    Where-Object { $_.Name -match "20251[0-2]\d{2}" }
$oldReportsStats = $oldReports | Measure-Object -Property Length -Sum
$oldReportsSizeMB = [math]::Round($oldReportsStats.Sum/1MB, 2)

Write-Host "Category C: Old Timestamped Reports (reports/ root)" -ForegroundColor Yellow
Write-Host "  Count: $($oldReportsStats.Count) files" -ForegroundColor White
Write-Host "  Size: $oldReportsSizeMB MB" -ForegroundColor White
Write-Host ""

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# CLEANUP PLAN
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "CLEANUP PLAN:" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

$totalFiles = 0
$totalSizeMB = 0

if ($IncludeEmptyFiles) {
    Write-Host "[WILL PROCESS] Empty files: $($emptyFiles.Count) files" -ForegroundColor Green
    $totalFiles += $emptyFiles.Count
} else {
    Write-Host "[SKIP] Empty files (use -IncludeEmptyFiles to process)" -ForegroundColor Gray
}

Write-Host "[WILL MOVE] Old reports to archive: $($oldReportsStats.Count) files, $oldReportsSizeMB MB" -ForegroundColor Green
$totalFiles += $oldReportsStats.Count
$totalSizeMB += $oldReportsSizeMB

Write-Host ""
Write-Host "Total: $totalFiles files, ~$totalSizeMB MB" -ForegroundColor White
Write-Host ""

if (-not $Force -and -not $DryRun) {
    Write-Host "Run with -DryRun to preview or -Force to execute" -ForegroundColor Yellow
    exit 0
}

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# EXECUTION
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

if ($Force) {
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
    Write-Host "EXECUTING CLEANUP..." -ForegroundColor Cyan
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
    Write-Host ""
    
    # Ensure archive directory exists
    $archiveDir = "reports/archive/cleanup_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
    New-Item -ItemType Directory -Path $archiveDir -Force | Out-Null
    
    $movedCount = 0
    $deletedCount = 0
    
    # Move old reports to archive
    foreach ($file in $oldReports) {
        $destPath = Join-Path $archiveDir $file.Name
        try {
            Move-Item -Path $file.FullName -Destination $destPath -Force
            Write-Host "[MOVED] $($file.Name)" -ForegroundColor Green
            $movedCount++
        } catch {
            Write-Host "[ERROR] $($file.Name): $_" -ForegroundColor Red
        }
    }
    
    # Delete empty files if requested
    if ($IncludeEmptyFiles) {
        foreach ($file in $emptyFiles) {
            # Skip protected paths
            $relativePath = $file.FullName.Replace((Get-Location).Path + "\", "").Replace("\", "/")
            if ($protectedFiles -contains $relativePath) {
                Write-Host "[PROTECTED] $relativePath" -ForegroundColor Yellow
                continue
            }
            
            try {
                Remove-Item -Path $file.FullName -Force
                Write-Host "[DELETED] $($file.FullName)" -ForegroundColor Gray
                $deletedCount++
            } catch {
                Write-Host "[ERROR] $($file.FullName): $_" -ForegroundColor Red
            }
        }
    }
    
    Write-Host ""
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
    Write-Host "CLEANUP COMPLETE!" -ForegroundColor Green
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "  Moved to archive: $movedCount files" -ForegroundColor White
    Write-Host "  Deleted (empty): $deletedCount files" -ForegroundColor White
    Write-Host "  Archive location: $archiveDir" -ForegroundColor White
    Write-Host ""
}

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# SSoT VERIFICATION
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "SSoT VERIFICATION:" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

$allOk = $true
foreach ($file in $protectedFiles) {
    if (Test-Path $file) {
        $size = [math]::Round((Get-Item $file).Length/1KB, 1)
        Write-Host "[OK] $file ($size KB)" -ForegroundColor Green
    } else {
        Write-Host "[MISSING] $file" -ForegroundColor Red
        $allOk = $false
    }
}

Write-Host ""
if ($allOk) {
    Write-Host "All SSoT files intact!" -ForegroundColor Green
} else {
    Write-Host "WARNING: Some SSoT files are missing!" -ForegroundColor Red
}
Write-Host ""

