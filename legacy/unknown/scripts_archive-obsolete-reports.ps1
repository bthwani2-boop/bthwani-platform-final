param(
    [int]$DaysOld = 7,
    [switch]$DryRun
)

$ErrorActionPreference = "Stop"

$scriptDir  = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot   = Split-Path -Parent $scriptDir
$reportsDir = Join-Path $repoRoot "reports"
$legacyReportsDir = Join-Path $repoRoot "legacy\reports"

if (-not (Test-Path $reportsDir)) {
    Write-Host "No 'reports' directory found. Nothing to archive." -ForegroundColor Yellow
    exit 0
}

$cutoff = (Get-Date).AddDays(-$DaysOld)

# ملفات نُبقيها دائمًا في مكانها
$keepRelative = @(
    "reports\routes_parity_report.csv",
    "reports\routes_parity_report_with_trace.csv"
)

Write-Host "=== [ARCHIVE] Reports older than $DaysOld days ===" -ForegroundColor Cyan
Write-Host "Repo root      : $repoRoot"
Write-Host "Reports source : $reportsDir"
Write-Host "Legacy target  : $legacyReportsDir"
Write-Host ""

$toArchive = @()

Get-ChildItem -Path $reportsDir -File -Recurse | ForEach-Object {
    $relative = $_.FullName.Substring($repoRoot.Length + 1)

    if ($keepRelative -contains $relative) {
        return
    }

    if ($_.LastWriteTime -lt $cutoff) {
        $toArchive += [PSCustomObject]@{
            FileInfo     = $_
            RelativePath = $relative
        }
    }
}

if ($toArchive.Count -eq 0) {
    Write-Host "No obsolete reports found to archive." -ForegroundColor Green
    exit 0
}

Write-Host "Found $($toArchive.Count) obsolete report(s):" -ForegroundColor Yellow
$toArchive | Select-Object RelativePath | Format-Table -AutoSize
Write-Host ""

if ($DryRun) {
    Write-Host "[DRY-RUN] No files will be moved. Preview only." -ForegroundColor Yellow
    exit 0
}

foreach ($item in $toArchive) {
    $file = $item.FileInfo
    $relative = $item.RelativePath

    # نبقي الجزء بعد "reports\"
    $subPath = $relative.Substring("reports\".Length)

    # مسار الهدف داخل legacy\reports
    $targetPath  = Join-Path $legacyReportsDir $subPath
    $targetDir   = Split-Path -Parent $targetPath

    if (-not (Test-Path $targetDir)) {
        New-Item -ItemType Directory -Path $targetDir | Out-Null
    }

    Write-Host "Moving: $relative -> legacy\reports\$subPath"
    Move-Item -Path $file.FullName -Destination $targetPath -Force
}

Write-Host ""
Write-Host "Archive complete. Obsolete reports moved under: $legacyReportsDir" -ForegroundColor Green
