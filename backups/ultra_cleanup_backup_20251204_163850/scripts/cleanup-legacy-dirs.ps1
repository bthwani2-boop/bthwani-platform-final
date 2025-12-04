param(
    [string]$AnalysisPath = "reports\legacy-analysis.csv",
    [string]$LegacyRoot   = "legacy",
    [switch]$DryRun
)

$ErrorActionPreference = "Stop"

$root = (Resolve-Path ".").Path
Write-Host "=== [CLEANUP] Legacy directories based on analysis ===" -ForegroundColor Cyan
Write-Host "Root         : $root"
Write-Host "Analysis CSV : $AnalysisPath"
Write-Host "Legacy root  : $LegacyRoot"
Write-Host ""

$analysisFull = Join-Path $root $AnalysisPath

if (-not (Test-Path $analysisFull)) {
    Write-Host "Analysis file not found: $analysisFull" -ForegroundColor Red
    exit 1
}

$rows = Import-Csv -LiteralPath $analysisFull

if ($rows.Count -eq 0) {
    Write-Host "Analysis file is empty. Nothing to do." -ForegroundColor Yellow
    exit 0
}

# سياسة التصفية:
# - لا نلمس أي شيء CategoryHint = active-or-referenced
# - نركز فقط على مسارات معروفة: TempProject, web-site, backup, backups
$toMove = $rows | Where-Object {
    $_.CategoryHint -ne "active-or-referenced" -and
    (
        $_.RelativePath -like "apps\app-user\TempProject*" -or
        $_.RelativePath -like "apps\web-site*" -or
        $_.RelativePath -like "backup*" -or
        $_.RelativePath -like "backups*"
    )
}

if ($toMove.Count -eq 0) {
    Write-Host "No matching legacy directories to move based on current policy." -ForegroundColor Yellow
    exit 0
}

Write-Host "Candidates to move to legacy/ (based on analysis + policy):" -ForegroundColor Yellow
$toMove |
    Select-Object RelativePath, PackageName, CategoryHint, WorkspaceRef, ImportCount, GitLastCommit |
    Format-Table -AutoSize

Write-Host ""
if ($DryRun) {
    Write-Host "[DRY-RUN] No changes will be made. This is only a preview." -ForegroundColor Cyan
} else {
    $answer = Read-Host "Proceed to MOVE these directories under '$LegacyRoot'? (yes/no)"
    if ($answer -notin @("y","Y","yes","YES")) {
        Write-Host "Aborted. No directories moved." -ForegroundColor Yellow
        exit 0
    }
}

# تجهيز جذر legacy
$legacyRootFull = Join-Path $root $LegacyRoot
if (-not (Test-Path $legacyRootFull)) {
    New-Item -ItemType Directory -Path $legacyRootFull -Force | Out-Null
}

foreach ($row in $toMove) {
    $rel   = $row.RelativePath
    $src   = Join-Path $root $rel
    $dest  = Join-Path $legacyRootFull $rel  # نحتفظ بنفس البنية تحت legacy\...

    if (-not (Test-Path $src)) {
        Write-Host ("[SKIP] Source not found: {0}" -f $src) -ForegroundColor DarkYellow
        continue
    }

    $destParent = Split-Path $dest -Parent
    if (-not (Test-Path $destParent)) {
        New-Item -ItemType Directory -Path $destParent -Force | Out-Null
    }

    if ($DryRun) {
        Write-Host ("[DRY-RUN] Would move: {0} -> {1}" -f $src, $dest) -ForegroundColor DarkCyan
    } else {
        try {
            Write-Host ("Moving: {0} -> {1}" -f $src, $dest) -ForegroundColor Green
            Move-Item -LiteralPath $src -Destination $dest -Force
        } catch {
            Write-Host ("[ERROR] Failed to move {0} -> {1} : {2}" -f $src, $dest, $_.Exception.Message) -ForegroundColor Red
        }
    }
}

Write-Host ""
if ($DryRun) {
    Write-Host "[DRY-RUN] Completed. No changes were applied." -ForegroundColor Cyan
} else {
    Write-Host "Cleanup completed. Legacy dirs moved under: $legacyRootFull" -ForegroundColor Green
}
