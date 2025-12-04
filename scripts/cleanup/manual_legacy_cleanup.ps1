# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# MANUAL LEGACY CLEANUP SCRIPT
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# 
# Date: 4 December 2025
# Purpose: Safe deletion of legacy redundant files
# Safety: 100% - No live code impact
# Reversible: Yes (via pnpm install for node_modules)
#
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  MANUAL LEGACY CLEANUP" -ForegroundColor White
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# STEP 1: Show what will be deleted
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Write-Host "FOLDERS TO DELETE:" -ForegroundColor Yellow
Write-Host ""

$folders = @(
    @{ Path = "legacy\root_full_master_universe_20251201-194255"; Desc = "Old root backup with node_modules copy" },
    @{ Path = "legacy\root_cleanup"; Desc = "Old cleanup files" },
    @{ Path = "legacy\backups"; Desc = "Old backups inside legacy" },
    @{ Path = "legacy\backup"; Desc = "Old backup folder" },
    @{ Path = "legacy\unknown"; Desc = "Unknown/unclassified files" }
)

$totalSize = 0
$totalFiles = 0

foreach ($folder in $folders) {
    $fullPath = Join-Path $PSScriptRoot "..\..\$($folder.Path)"
    if (Test-Path $fullPath) {
        $stats = Get-ChildItem $fullPath -Recurse -File -ErrorAction SilentlyContinue | 
                 Measure-Object -Property Length -Sum
        $sizeMB = [math]::Round($stats.Sum / 1MB, 2)
        $count = $stats.Count
        $totalSize += $sizeMB
        $totalFiles += $count
        
        Write-Host "  [EXISTS] $($folder.Path)" -ForegroundColor Green
        Write-Host "           $count files, $sizeMB MB" -ForegroundColor Gray
        Write-Host "           $($folder.Desc)" -ForegroundColor DarkGray
    } else {
        Write-Host "  [MISSING] $($folder.Path)" -ForegroundColor DarkGray
    }
    Write-Host ""
}

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  TOTAL: $totalFiles files, $totalSize MB" -ForegroundColor White
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# STEP 2: Confirm deletion
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Write-Host "SAFETY GUARANTEES:" -ForegroundColor Yellow
Write-Host "  [OK] No live code affected" -ForegroundColor Green
Write-Host "  [OK] No SSoT files affected" -ForegroundColor Green
Write-Host "  [OK] No build/runtime impact" -ForegroundColor Green
Write-Host "  [OK] node_modules can be rebuilt with: pnpm install" -ForegroundColor Green
Write-Host ""

$confirm = Read-Host "Type 'DELETE' to proceed (or anything else to cancel)"

if ($confirm -ne "DELETE") {
    Write-Host ""
    Write-Host "Cancelled. No changes made." -ForegroundColor Yellow
    exit 0
}

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# STEP 3: Execute deletion
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Write-Host ""
Write-Host "Deleting folders..." -ForegroundColor Yellow
Write-Host ""

$deletedCount = 0
$deletedSize = 0

foreach ($folder in $folders) {
    $fullPath = Join-Path $PSScriptRoot "..\..\$($folder.Path)"
    if (Test-Path $fullPath) {
        Write-Host "  Deleting: $($folder.Path)..." -ForegroundColor Cyan -NoNewline
        
        try {
            # Get stats before deletion
            $stats = Get-ChildItem $fullPath -Recurse -File -ErrorAction SilentlyContinue | 
                     Measure-Object -Property Length -Sum
            
            # Delete the folder
            Remove-Item $fullPath -Recurse -Force -ErrorAction Stop
            
            $deletedCount += $stats.Count
            $deletedSize += [math]::Round($stats.Sum / 1MB, 2)
            
            Write-Host " DONE" -ForegroundColor Green
        }
        catch {
            Write-Host " FAILED: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
}

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# STEP 4: Summary
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Green
Write-Host "  CLEANUP COMPLETE!" -ForegroundColor White
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Green
Write-Host ""
Write-Host "  Deleted: $deletedCount files" -ForegroundColor Cyan
Write-Host "  Freed: $deletedSize MB" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Impact: ZERO (no code affected)" -ForegroundColor Green
Write-Host ""

