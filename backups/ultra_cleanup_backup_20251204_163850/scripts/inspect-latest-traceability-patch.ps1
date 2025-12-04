Param(
    [string]$MasterPath  = "registry\master-ops\Master_TRACEABILITY.csv",
    [string]$PatchFolder = "registry\master-ops\patches"
)

$ErrorActionPreference = "Stop"

# IMPORTANT:
#  - $PSScriptRoot = C:\...\bthwani-platform\scripts
#  - Parent of that  = C:\...\bthwani-platform  (جذر المستودع)
$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $repoRoot

Write-Host "============================================================"
Write-Host "  BThwani - Inspect Latest TRACEABILITY Patch"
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

# 2) تحميل Master_TRACEABILITY
$masterPathFull = Join-Path $repoRoot $MasterPath

if (-not (Test-Path $masterPathFull)) {
    Write-Host "[ERROR] Master_TRACEABILITY not found at: $masterPathFull"
    exit 1
}

Write-Host "[STEP] Loading Master_TRACEABILITY..."
$masterRows  = Import-Csv -Path $masterPathFull
$masterCount = $masterRows.Count
Write-Host ("[INFO] Master rows: {0}" -f $masterCount)

# بناء مجموعة مفاتيح screenId|opId من Master (فقط للصفوف التي فيها الاثنين غير فاضيين)
$masterKeySet = New-Object System.Collections.Generic.HashSet[string]
foreach ($row in $masterRows) {
    # تحويل أي NULL إلى "" ثم Trim
    $screenId = ("" + $row.screenId).Trim()
    $opId     = ("" + $row.opId).Trim()

    if ([string]::IsNullOrWhiteSpace($screenId) -or [string]::IsNullOrWhiteSpace($opId)) {
        continue
    }

    $key = "{0}|{1}" -f $screenId, $opId
    [void]$masterKeySet.Add($key)
}

Write-Host ("[INFO] Master distinct screenId|opId keys: {0}" -f $masterKeySet.Count)
Write-Host ""

# 3) تحميل ملف الـ Patch
Write-Host "[STEP] Loading Patch file..."
$patchRows  = Import-Csv -Path $latestPatch.FullName
$patchCount = $patchRows.Count
Write-Host ("[INFO] Patch rows (raw): {0}" -f $patchCount)

# 4) إحصائيات جودة بيانات الـ Patch
$todoCount       = 0
$emptyOpIdCount  = 0
$emptySurfCount  = 0

$validCandidates = New-Object System.Collections.Generic.List[object]
$newRows         = New-Object System.Collections.Generic.List[object]

foreach ($row in $patchRows) {
    # نفس المعالجة: NULL  "" ثم Trim
    $screenId  = ("" + $row.screenId).Trim()
    $opId      = ("" + $row.opId).Trim()
    $surfaceId = ("" + $row.surfaceId).Trim()

    if ([string]::IsNullOrWhiteSpace($opId)) {
        $emptyOpIdCount++
    }
    elseif ($opId -like "TODO_*") {
        $todoCount++
    }

    if ([string]::IsNullOrWhiteSpace($surfaceId)) {
        $emptySurfCount++
    }

    # تعريف الصف "المرشح" ليكون صالحاً:
    # - screenId غير فاضي
    # - surfaceId غير فاضي
    # - opId غير فاضي
    # - opId لا يبدأ بـ TODO_
    if (-not [string]::IsNullOrWhiteSpace($screenId) -and
        -not [string]::IsNullOrWhiteSpace($surfaceId) -and
        -not [string]::IsNullOrWhiteSpace($opId) -and
        -not ($opId -like "TODO_*")) {

        $validCandidates.Add($row) | Out-Null

        # بناء مفتاح screenId|opId للتحقق من الجدة
        $key = "{0}|{1}" -f $screenId, $opId
        if (-not $masterKeySet.Contains($key)) {
            $newRows.Add($row) | Out-Null
        }
    }
}

Write-Host ""
Write-Host "====================== PATCH QUALITY ======================="
Write-Host ("Total Patch rows                 : {0}" -f $patchCount)
Write-Host ("Rows with empty opId             : {0}" -f $emptyOpIdCount)
Write-Host ("Rows with opId starting 'TODO_'  : {0}" -f $todoCount)
Write-Host ("Rows with empty surfaceId        : {0}" -f $emptySurfCount)
Write-Host ("Valid candidate rows (screenId+surfaceId+opId, no TODO_) : {0}" -f $validCandidates.Count)
Write-Host ("New rows vs Master (by screenId|opId)                     : {0}" -f $newRows.Count)
Write-Host "============================================================"
Write-Host ""

# 5) إنشاء ملف Patch نظيف يحتوي فقط على الصفوف الجديدة الصالحة
if ($newRows.Count -eq 0) {
    Write-Host "[INFO] No new valid rows to write into a clean Patch file."
    Write-Host "[INFO] إما أن Master محدث فعلاً أو أن معظم الصفوف تحتاج تصحيح (TODO_/opId/surfaceId)."
    exit 0
}

$timestamp     = Get-Date -Format "yyyyMMdd_HHmmss"
$cleanFileName = "TRACEABILITY_missing_screens_patch_clean_{0}.csv" -f $timestamp
$cleanFilePath = Join-Path $patchRoot $cleanFileName

Write-Host "[STEP] Writing clean Patch file with NEW valid rows only..."
Write-Host "       $cleanFilePath"

$newRows | Export-Csv -Path $cleanFilePath -NoTypeInformation -Encoding UTF8

Write-Host ""
Write-Host "[DONE] Clean Patch file created."
Write-Host "       يمكنك (أو كرسر) مراجعته أو استخدامه لاحقاً في سكربت دمج مخصص."
Write-Host ("       مثال فتح يدوي (عند الحاجة فقط): notepad `"{0}`"" -f $cleanFilePath)
Write-Host ""
