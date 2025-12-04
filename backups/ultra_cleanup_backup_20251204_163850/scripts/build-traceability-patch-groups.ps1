Param(
    [string]$PatchFolder = "registry\master-ops\patches"
)

$ErrorActionPreference = "Stop"

# جذر المستودع = أبو مجلد scripts
$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $repoRoot

Write-Host "============================================================"
Write-Host "  BThwani - Build TRACEABILITY Patch Workgroups (by surfaceId)"
Write-Host "  RepoRoot : $repoRoot"
Write-Host ("  Time     : {0}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"))
Write-Host "============================================================"

# 1) تحديد ملف الـ Patch الأخير
$patchRoot = Join-Path $repoRoot $PatchFolder

if (-not (Test-Path $patchRoot)) {
    Write-Host "[ERROR] Patch folder not found: $patchRoot"
    exit 1
}

$latestPatch = Get-ChildItem -Path $patchRoot -Filter "TRACEABILITY_missing_screens_patch_*.csv" -ErrorAction SilentlyContinue |
    Sort-Object LastWriteTime -Descending |
    Select-Object -First 1

if ($null -eq $latestPatch) {
    Write-Host "[ERROR] No TRACEABILITY_missing_screens_patch_*.csv found in: $patchRoot"
    exit 1
}

Write-Host "[INFO] Latest Patch file:"
Write-Host "       $($latestPatch.FullName)"
Write-Host ""

# 2) تحميل ملف الـ Patch
Write-Host "[STEP] Loading Patch file..."
$patchRows  = Import-Csv -Path $latestPatch.FullName
$patchCount = $patchRows.Count
Write-Host ("[INFO] Patch rows (raw): {0}" -f $patchCount)
Write-Host ""

if ($patchCount -eq 0) {
    Write-Host "[INFO] Patch file is empty. Nothing to group."
    exit 0
}

# 3) بناء إحصائيات عامة (بدون تعديل الصفوف)
$todoCount      = 0
$emptyOpIdCount = 0
$emptySurfCount = 0

# سنستخدم قائمة مؤقتة فقط للإحصائيات، بدون تغيير الـ patchRows الأصلي
foreach ($row in $patchRows) {
    $screenId  = ("" + $row.screenId).Trim()
    $opId      = ("" + $row.opId).Trim()
    $surfaceId = ("" + $row.surfaceId).Trim()

    if ([string]::IsNullOrWhiteSpace($opId)) {
        $emptyOpIdCount++
    } elseif ($opId -like "TODO_*") {
        $todoCount++
    }

    if ([string]::IsNullOrWhiteSpace($surfaceId)) {
        $emptySurfCount++
    }
}

Write-Host "====================== PATCH OVERVIEW ======================"
Write-Host ("Total Patch rows            : {0}" -f $patchCount)
Write-Host ("Rows with empty opId        : {0}" -f $emptyOpIdCount)
Write-Host ("Rows with opId starting TODO_: {0}" -f $todoCount)
Write-Host ("Rows with empty surfaceId   : {0}" -f $emptySurfCount)
Write-Host "============================================================"
Write-Host ""

# 4) تجهيز مجلد workgroups داخل مجلد الـ Patch
$workgroupsRoot = Join-Path $patchRoot "workgroups"

if (-not (Test-Path $workgroupsRoot)) {
    New-Item -ItemType Directory -Path $workgroupsRoot | Out-Null
}

Write-Host "[STEP] Grouping Patch rows by surfaceId..."
Write-Host ("       Output folder: {0}" -f $workgroupsRoot)
Write-Host ""

# 5) التجميع حسب surfaceId كما هي (بدون تعديل الصفوف نفسها)
#    - سنحوّل كل surfaceId إلى قيمة نصية آمنة لاستخدامها في اسم الملف
#    - الصفوف التي surfaceId فيها فاضي تُحفظ في مجموعة خاصة UNKNOWN_SURFACE
$groups = @{}

foreach ($row in $patchRows) {
    $surfaceIdRaw = ("" + $row.surfaceId).Trim()
    if ([string]::IsNullOrWhiteSpace($surfaceIdRaw)) {
        $surfaceKey = "UNKNOWN_SURFACE"
    } else {
        $surfaceKey = $surfaceIdRaw
    }

    if (-not $groups.ContainsKey($surfaceKey)) {
        $groups[$surfaceKey] = New-Object System.Collections.Generic.List[object]
    }

    $groups[$surfaceKey].Add($row)
}

# 6) كتابة ملفات لكل surfaceId
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$totalGrouped = 0

foreach ($key in $groups.Keys) {
    $rowsForSurface = $groups[$key]
    $countForSurface = $rowsForSurface.Count

    # اسم آمن للملف (استبدال الأحرف غير الصالحة بـ "_")
    $safeKey = $key
    [System.IO.Path]::GetInvalidFileNameChars() | ForEach-Object {
        $safeKey = $safeKey -replace [Regex]::Escape([string]$_), "_"
    }

    $fileName = "TRACEABILITY_patch_group_{0}_{1}.csv" -f $safeKey, $timestamp
    $filePath = Join-Path $workgroupsRoot $fileName

    $rowsForSurface | Export-Csv -Path $filePath -NoTypeInformation -Encoding UTF8

    $totalGrouped += $countForSurface

    Write-Host ("[GROUP] surfaceId = {0}" -f $key)
    Write-Host ("        rows      = {0}" -f $countForSurface)
    Write-Host ("        file      = {0}" -f $filePath)
    Write-Host ""
}

Write-Host "====================== GROUPING SUMMARY ===================="
Write-Host ("Distinct surfaceId groups : {0}" -f $groups.Keys.Count)
Write-Host ("Total rows grouped        : {0}" -f $totalGrouped)
Write-Host ("Original Patch rows       : {0}" -f $patchCount)
if ($totalGrouped -eq $patchCount) {
    Write-Host "[OK] All Patch rows are covered in workgroup files (no loss)."
} else {
    Write-Host "[WARN] Mismatch between grouped rows and original Patch rows!"
}
Write-Host "============================================================"
Write-Host ""
Write-Host "[DONE] تم إنشاء ملفات عمل لكل surfaceId في مجلد workgroups."
Write-Host "       يمكنك (أو كرسر) تعديل هذه الملفات لملء opId الحقيقية ثم"
Write-Host "       إعادة دمجها لاحقاً عبر سكربت دمج مخصص."
Write-Host ""
