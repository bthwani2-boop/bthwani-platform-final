param(
    [switch]$Apply,
    [string]$RepoRoot = "",
    [string]$MergePlanPath = ""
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
        "SKIP"  = "DarkGray"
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

# Set merge plan path
if ([string]::IsNullOrEmpty($MergePlanPath)) {
    $MergePlanPath = Join-Path $RepoRoot "_MERGE_OUTPUT\MERGE_PLAN.csv"
}

# Banner
Write-Host ""
Write-Host "╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Magenta
Write-Host "║     BThwani - Apply Merge Plan                               ║" -ForegroundColor Magenta
Write-Host "║     Mode: $(if ($Apply) { 'APPLY' } else { 'DRY-RUN' })                                             ║" -ForegroundColor Magenta
Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Magenta
Write-Host ""
Write-Host "  RepoRoot:   $RepoRoot"
Write-Host "  MergePlan:  $MergePlanPath"
Write-Host "  Time:       $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
Write-Host ""

# Check if merge plan exists
if (-not (Test-Path $MergePlanPath)) {
    Write-Status "MERGE_PLAN.csv not found at: $MergePlanPath" -Status "ERROR"
    Write-Host ""
    Write-Host "  Run 'vv01-collect-and-plan.ps1' first to generate the merge plan."
    exit 1
}

Write-Section "Loading Merge Plan"

$mergePlan = Import-Csv -Path $MergePlanPath

Write-Status "Loaded $($mergePlan.Count) entries from MERGE_PLAN.csv" -Status "OK"

# Validate - no Delete actions allowed
$deleteActions = $mergePlan | Where-Object { $_.SuggestedAction -eq "Delete" }
if ($deleteActions.Count -gt 0) {
    Write-Status "ERROR: $($deleteActions.Count) entries have Action = Delete" -Status "ERROR"
    Write-Host "  Delete actions are not allowed. Change them to 'Legacy' or 'Keep'." -ForegroundColor Red
    Write-Host ""
    foreach ($item in $deleteActions | Select-Object -First 5) {
        Write-Host "    - $($item.Path)" -ForegroundColor Red
    }
    if ($deleteActions.Count -gt 5) {
        Write-Host "    ... and $($deleteActions.Count - 5) more" -ForegroundColor Red
    }
    exit 1
}

Write-Section "Analyzing Plan"

# Group by action
$stats = @{
    Keep           = ($mergePlan | Where-Object { $_.SuggestedAction -eq "Keep" }).Count
    Move           = ($mergePlan | Where-Object { $_.SuggestedAction -eq "Move" -or $_.SuggestedAction -eq "CandidateMove" }).Count
    Legacy         = ($mergePlan | Where-Object { $_.SuggestedAction -eq "Legacy" -or $_.SuggestedAction -eq "CandidateLegacy" }).Count
    Ignore         = ($mergePlan | Where-Object { $_.SuggestedAction -eq "Ignore" }).Count
}

Write-Host "  Actions breakdown:" -ForegroundColor Cyan
Write-Host "    Keep:    $($stats.Keep)" -ForegroundColor Green
Write-Host "    Move:    $($stats.Move)" -ForegroundColor Yellow
Write-Host "    Legacy:  $($stats.Legacy)" -ForegroundColor Yellow
Write-Host "    Ignore:  $($stats.Ignore)" -ForegroundColor DarkGray

# Get items to process (Move or Legacy)
$toProcess = $mergePlan | Where-Object { 
    $_.SuggestedAction -in @("Move", "CandidateMove", "Legacy", "CandidateLegacy") -and
    $_.TargetRoot -ne "" -and
    $_.TargetRoot -ne $_.SourceZone
}

Write-Host ""
Write-Host "  Items to process: $($toProcess.Count)" -ForegroundColor Cyan

if ($toProcess.Count -eq 0) {
    Write-Status "No items need to be moved" -Status "OK"
    Write-Host ""
    Write-Host "============================================================" -ForegroundColor Magenta
    Write-Host "  Apply Merge Plan finished. Nothing to do."
    Write-Host "============================================================" -ForegroundColor Magenta
    exit 0
}

Write-Section "Processing Items"

$outputDir = Join-Path $RepoRoot "_MERGE_OUTPUT"
$logPath = Join-Path $outputDir "apply-merge-plan.log"
$log = @()
$log += "Apply Merge Plan Log - $(Get-Date)"
$log += "Mode: $(if ($Apply) { 'APPLY' } else { 'DRY-RUN' })"
$log += "=" * 60

$processed = 0
$skipped = 0
$errors = 0

foreach ($item in $toProcess) {
    $sourceFull = Join-Path $RepoRoot $item.Path
    
    # Skip if source doesn't exist
    if (-not (Test-Path $sourceFull)) {
        Write-Status "Source not found: $($item.Path)" -Status "SKIP"
        $log += "[SKIP] Source not found: $($item.Path)"
        $skipped++
        continue
    }
    
    # Calculate target path
    $targetRoot = $item.TargetRoot
    $targetSubPath = $item.TargetSubPath
    
    if ($targetSubPath -and $targetSubPath -ne "") {
        $targetRelative = Join-Path $targetRoot $targetSubPath
    } else {
        $targetRelative = $targetRoot
    }
    
    # Preserve original filename
    $fileName = Split-Path $item.Path -Leaf
    $targetFull = Join-Path $RepoRoot (Join-Path $targetRelative $fileName)
    
    # Handle duplicates by adding suffix
    if (Test-Path $targetFull) {
        $baseName = [System.IO.Path]::GetFileNameWithoutExtension($fileName)
        $extension = [System.IO.Path]::GetExtension($fileName)
        $counter = 1
        do {
            $newFileName = "${baseName}_migrated_${counter}${extension}"
            $targetFull = Join-Path $RepoRoot (Join-Path $targetRelative $newFileName)
            $counter++
        } while (Test-Path $targetFull)
    }
    
    $targetDir = Split-Path -Parent $targetFull
    $displayTarget = $targetFull.Replace($RepoRoot, "").TrimStart("\")
    
    if ($Apply) {
        try {
            # Ensure target directory exists
            if (-not (Test-Path $targetDir)) {
                New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
            }
            
            # Move the file
            Move-Item -Path $sourceFull -Destination $targetFull -Force
            
            Write-Status "$($item.Path) -> $displayTarget" -Status "MOVE"
            $log += "[OK] $($item.Path) -> $displayTarget"
            $processed++
        } catch {
            Write-Status "Failed to move $($item.Path): $_" -Status "ERROR"
            $log += "[ERROR] $($item.Path): $_"
            $errors++
        }
    } else {
        # Dry-run - just show what would happen
        Write-Host "  [DRY-RUN] $($item.Path)" -ForegroundColor DarkGray
        Write-Host "         -> $displayTarget" -ForegroundColor DarkGray
        $log += "[DRY-RUN] $($item.Path) -> $displayTarget"
        $processed++
    }
}

$log += "=" * 60
$log += "Summary: Processed=$processed, Skipped=$skipped, Errors=$errors"

# Write log
$log | Out-File -FilePath $logPath -Encoding UTF8

Write-Section "Summary"

if ($Apply) {
    Write-Host "  Items moved:   $processed" -ForegroundColor Green
    Write-Host "  Items skipped: $skipped" -ForegroundColor Yellow
    Write-Host "  Errors:        $errors" -ForegroundColor $(if ($errors -gt 0) { "Red" } else { "Green" })
} else {
    Write-Host "  Items to move: $processed" -ForegroundColor Cyan
    Write-Host "  Would skip:    $skipped" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "  This was a DRY-RUN. No files were moved." -ForegroundColor Yellow
    Write-Host "  To execute, run:" -ForegroundColor Cyan
    Write-Host "    pwsh -ExecutionPolicy Bypass -File .\scripts\apply-merge-plan.ps1 -Apply" -ForegroundColor White
}

Write-Host ""
Write-Host "  Log file: $logPath" -ForegroundColor DarkGray

Write-Host ""
Write-Host "============================================================" -ForegroundColor Magenta
Write-Host "  Apply Merge Plan finished."
Write-Host "============================================================" -ForegroundColor Magenta

