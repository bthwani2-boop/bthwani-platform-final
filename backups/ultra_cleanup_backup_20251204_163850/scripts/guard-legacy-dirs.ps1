param(
    [string]$AnalysisPath = "reports\legacy-analysis.csv"
)

$ErrorActionPreference = "Stop"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$root      = Resolve-Path (Join-Path $scriptDir "..")

Write-Host "=== [GUARD] Legacy directories ===" -ForegroundColor Cyan
Write-Host "Root         : $root"
Write-Host "Analysis CSV : $AnalysisPath"
Write-Host ""

# 1) تشغيل تحليل legacy لتحديث التقرير
$analysisFull = Join-Path $root $AnalysisPath

Write-Host "Running analyze-legacy-dirs.ps1 -AutoDiscover ..." -ForegroundColor Cyan
& (Join-Path $scriptDir "analyze-legacy-dirs.ps1") -AutoDiscover -Output $AnalysisPath

# إذا لم يوجد الملف بعد التحليل => لا يوجد مرشّحين
if (-not (Test-Path $analysisFull)) {
    Write-Host "No legacy analysis file found (no candidates). Guard passed." -ForegroundColor Green
    exit 0
}

$rows = Import-Csv -LiteralPath $analysisFull

if (-not $rows -or $rows.Count -eq 0) {
    Write-Host "Legacy analysis is empty. Guard passed." -ForegroundColor Green
    exit 0
}

# 2) اعتبار أي مسار ليس تحت legacy\ ومعزول = مخالفة
$violations = $rows | Where-Object {
    $_.RelativePath -and
    $_.RelativePath -notlike "legacy\*" -and
    ($_.CategoryHint -eq "isolated-with-git-history" -or
     $_.CategoryHint -eq "isolated-untracked")
}

if ($violations.Count -eq 0) {
    Write-Host "All legacy-like directories are either under 'legacy\\' or active/referenced. Guard passed." -ForegroundColor Green
    exit 0
}

Write-Host "Found legacy-like directories OUTSIDE 'legacy\\' that need manual review/cleanup:" -ForegroundColor Yellow

$violations |
    Select-Object RelativePath, PackageName, CategoryHint, WorkspaceRef, ImportCount, GitLastCommit |
    Format-Table -AutoSize

Write-Host ""
Write-Host "Please review these directories. Either:" -ForegroundColor Yellow
Write-Host " - Move them using cleanup-legacy-dirs.ps1, or" -ForegroundColor Yellow
Write-Host " - Mark them as active (by adding to workspace / using them) if they are real projects." -ForegroundColor Yellow

Write-Host ""
Write-Host "Legacy guard FAILED." -ForegroundColor Red
exit 1
