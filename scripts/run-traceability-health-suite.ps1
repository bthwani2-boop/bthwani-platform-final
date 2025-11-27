Param()

$ErrorActionPreference = "Stop"

# تحديد جذر المستودع
$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $repoRoot

$healthScriptPath = Join-Path $repoRoot "scripts\check-traceability-health.ps1"

if (-not (Test-Path $healthScriptPath)) {
    Write-Host "[ERROR] check-traceability-health.ps1 غير موجود." -ForegroundColor Red
    Write-Host "        تأكد من وجوده في مجلد scripts ثم أعد تشغيل هذا السكربت."
    exit 1
}

# مجلد التقارير
$reportsRoot = Join-Path $repoRoot "reports\traceability"
if (-not (Test-Path $reportsRoot)) {
    New-Item -ItemType Directory -Path $reportsRoot | Out-Null
}

# اسم ملف Snapshot
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$snapshotPath = Join-Path $reportsRoot ("TRACEABILITY_HEALTH_SNAPSHOT_{0}.log" -f $timestamp)

Write-Host "============================================================"
Write-Host "  BThwani - Run TRACEABILITY Health Suite"
Write-Host "  RepoRoot : $repoRoot"
Write-Host ("  Time     : {0}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"))
Write-Host "  Snapshot : $snapshotPath"
Write-Host "============================================================"
Write-Host ""

# تشغيل سكربت الفحص الصحي وتسجيل الخرج في ملف Snapshot
powershell -ExecutionPolicy Bypass -File $healthScriptPath *>&1 | Tee-Object -FilePath $snapshotPath

Write-Host ""
Write-Host "============================================================"
Write-Host "[INFO] تم حفظ Snapshot حالة TRACEABILITY في:"
Write-Host "       $snapshotPath"
Write-Host "============================================================"
