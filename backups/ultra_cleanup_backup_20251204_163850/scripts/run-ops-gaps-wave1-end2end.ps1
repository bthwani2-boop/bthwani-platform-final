Param(
    [string]$Wave = "Wave1"  # متروك هنا لو حبيت تغير لاحقاً
)

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $repoRoot

Write-Host "============================================================"
Write-Host "  BThwani - Ops Gaps Wave1 End-to-End (Reports-Aware)"
Write-Host "  RepoRoot : $repoRoot"
Write-Host ("  Time     : {0}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"))
Write-Host ("  Wave     : {0}" -f $Wave)
Write-Host "============================================================"

# 1) تأكيد مجلد التقارير
$reportsDir = Join-Path $repoRoot "reports\ops-full"
if (-not (Test-Path $reportsDir)) {
    New-Item -ItemType Directory -Path $reportsDir | Out-Null
    Write-Host "[INFO] Created reports\\ops-full"
}

Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [PRE] Existing OPS-related reports in reports\\ops-full"
Write-Host "------------------------------------------------------------"
$existingReports = Get-ChildItem -Path $reportsDir -Filter "*.csv" -ErrorAction SilentlyContinue
if ($existingReports) {
    $existingReports |
        Where-Object { $_.Name -like "OPS_*" -or $_.Name -like "*EXCEPTION*" } |
        Sort-Object Name |
        ForEach-Object { Write-Host (" - " + $_.Name) }
} else {
    Write-Host " (no CSV reports yet)"
}

# 2) فحص/توليد ملف OPS_EXCEPTIONS_BUCKETED_OPS_FULL_*.csv
$pattern = "OPS_EXCEPTIONS_BUCKETED_OPS_FULL_*.csv"
$bucketedFiles = Get-ChildItem -Path $reportsDir -Filter $pattern -ErrorAction SilentlyContinue

if (-not $bucketedFiles) {
    Write-Host ""
    Write-Host "[INFO] No '$pattern' found. Trying to build it via run-ops-full-suite.ps1..." -ForegroundColor Yellow

    $opsSuitePath = Join-Path $repoRoot "scripts\run-ops-full-suite.ps1"
    if (-not (Test-Path $opsSuitePath)) {
        Write-Host "[ERROR] scripts\\run-ops-full-suite.ps1 غير موجود. لا يمكن توليد bucketed ops." -ForegroundColor Red
        exit 1
    }

    # ملاحظة: حالياً نستخدم Mode=scan لأنه يقرأ كل شيء (OAS, TRACE, SCREENS, VARS)
    # إذا اتضح لاحقاً أن هناك Mode آخر يولّد ملف ال-Bucketed، يمكن تعديله هنا.
    powershell -ExecutionPolicy Bypass -File $opsSuitePath -Mode scan

    # إعادة الفحص بعد التشغيل
    $bucketedFiles = Get-ChildItem -Path $reportsDir -Filter $pattern -ErrorAction SilentlyContinue
}

if (-not $bucketedFiles) {
    Write-Host ""
    Write-Host "[ERROR] لا يزال لا يوجد أي ملف '$pattern' بعد تشغيل run-ops-full-suite.ps1." -ForegroundColor Red
    Write-Host "        هذا يعني أن اسم الملف الذي يتوقعه run-ops-gap-workbench.ps1 لا يطابق ما يتم توليده حالياً."
    Write-Host ""
    Write-Host "        التقارير المتاحة الآن في reports\\ops-full (لمراجعة الدمج/التصحيح):"
    Write-Host "------------------------------------------------------------"
    Get-ChildItem -Path $reportsDir -Filter "*.csv" -ErrorAction SilentlyContinue |
        Sort-Object Name |
        ForEach-Object { Write-Host (" - " + $_.Name) }
    Write-Host "------------------------------------------------------------"
    Write-Host "يمكننا لاحقاً تعديل workbench ليستفيد من هذه الملفات بدون تجاهل أي تقرير."
    exit 1
}

Write-Host ""
Write-Host "[OK] Bucketed ops file(s) found:" -ForegroundColor Green
$bucketedFiles | ForEach-Object { Write-Host (" - " + $_.Name) }

# 3) تشغيل Wave1 عبر run-ops-gaps-batches.ps1
$batchPath = Join-Path $repoRoot "scripts\run-ops-gaps-batches.ps1"
if (-not (Test-Path $batchPath)) {
    Write-Host "[ERROR] scripts\\run-ops-gaps-batches.ps1 غير موجود." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " Running run-ops-gaps-batches.ps1 -Wave $Wave"
Write-Host "------------------------------------------------------------"

powershell -ExecutionPolicy Bypass -File $batchPath -Wave $Wave

Write-Host ""
Write-Host "============================================================"
Write-Host "[DONE] Wave1 End-to-End script finished."
Write-Host "       راجع reports\\ops-full لملفات OPS_GAPS_* الناتجة."
Write-Host "============================================================"
