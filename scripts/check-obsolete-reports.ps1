param(
    [int]$DaysOld = 7
)

$ErrorActionPreference = "Stop"

# مسار مجلد السكربتات ثم جذر المستودع
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot  = Split-Path -Parent $scriptDir
$reportsDir = Join-Path $repoRoot "reports"

if (-not (Test-Path $reportsDir)) {
    Write-Host "No 'reports' directory found. Nothing to check." -ForegroundColor Yellow
    exit 0
}

$cutoff = (Get-Date).AddDays(-$DaysOld)

# ملفات نُبقيها دائمًا (تقارير parity الأساسية)
$keepRelative = @(
    "reports\routes_parity_report.csv",
    "reports\routes_parity_report_with_trace.csv"
)

Write-Host "=== [CHECK] Obsolete reports (older than $DaysOld days) ===" -ForegroundColor Cyan
Write-Host "Repo root : $repoRoot"
Write-Host "Reports   : $reportsDir"
Write-Host ""

Get-ChildItem -Path $reportsDir -File -Recurse |
    ForEach-Object {
        $relative = $_.FullName.Substring($repoRoot.Length + 1)
        if ($keepRelative -contains $relative) {
            return
        }
        if ($_.LastWriteTime -lt $cutoff) {
            [PSCustomObject]@{
                RelativePath = $relative
                LastWrite    = $_.LastWriteTime
                SizeKB       = [math]::Round($_.Length / 1KB, 1)
            }
        }
    } | Sort-Object LastWrite |
    Format-Table -AutoSize
