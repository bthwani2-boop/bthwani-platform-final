[CmdletBinding()]
param(
    [ValidateSet('scan','guard')]
    [string]$Mode = 'scan'
)

$ErrorActionPreference = 'Stop'

$RepoRoot   = (Get-Location).Path
$ScriptPath = Join-Path $RepoRoot 'scripts\check-all-ops-full-coverage.ps1'

Write-Host "============================================================"
Write-Host "  BThwani - Ops Full Coverage Suite"
Write-Host "  RepoRoot: $RepoRoot"
Write-Host "  Mode    : $Mode"
Write-Host "  Time    : $(Get-Date)"
Write-Host "============================================================"

# 1) السماح المؤقت بتشغيل السكربتات
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force

# 2) تشغيل سكربت الجرد الرئيسي (مرّة واحدة فقط، لا يوجد استدعاء عكسي)
if (-not (Test-Path $ScriptPath)) {
    Write-Error "Cannot find check-all-ops-full-coverage.ps1 at $ScriptPath"
    exit 1
}

& $ScriptPath -Mode $Mode

# 3) بعد التشغيل، قراءة آخر تقرير وتلخيص النتائج
$reportsRoot = Join-Path $RepoRoot 'reports\ops-full'
if (-not (Test-Path $reportsRoot)) {
    Write-Warning "No reports\ops-full directory found yet."
    exit 0
}

$latestOpsMatrix = Get-ChildItem $reportsRoot -Filter 'OPS_COVERAGE_MATRIX_*.csv' -ErrorAction SilentlyContinue |
    Sort-Object LastWriteTime -Descending |
    Select-Object -First 1

if (-not $latestOpsMatrix) {
    Write-Warning "No OPS_COVERAGE_MATRIX_*.csv file found in $reportsRoot."
    exit 0
}

$rows = Import-Csv -Path $latestOpsMatrix.FullName

$totalOps    = $rows.Count
$fullCovered = ($rows | Where-Object { $_.InOpenAPI -eq 'True' -and $_.InTrace -eq 'True' }).Count
$missingAny  = $totalOps - $fullCovered

Write-Host "------------------------------------------------------------"
Write-Host " Summary from: $($latestOpsMatrix.Name)"
Write-Host " Total operations (union OpenAPI + Trace): $totalOps"
Write-Host " Fully mapped (OpenAPI + Trace)        : $fullCovered"
Write-Host " Missing somewhere (exceptions)        : $missingAny"
Write-Host " Reports dir                           : $reportsRoot"
Write-Host "------------------------------------------------------------"
