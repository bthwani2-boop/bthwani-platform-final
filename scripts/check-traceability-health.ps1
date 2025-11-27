Param(
    [string]$MasterPath  = "registry\master-ops\Master_TRACEABILITY.csv",
    [string]$PatchFolder = "registry\master-ops\patches"
)

$ErrorActionPreference = "Stop"

# جذر المستودع = أبو مجلد scripts
$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $repoRoot

Write-Host "============================================================"
Write-Host "  BThwani - TRACEABILITY Health Check"
Write-Host "  RepoRoot : $repoRoot"
Write-Host ("  Time     : {0}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"))
Write-Host "============================================================"
Write-Host ""

# ------------------------------------------------------------
# 1) تحليل Master_TRACEABILITY
# ------------------------------------------------------------
$masterPathFull = Join-Path $repoRoot $MasterPath

if (-not (Test-Path $masterPathFull)) {
    Write-Host "[ERROR] Master_TRACEABILITY not found at: $masterPathFull"
    Write-Host "[GATE-FAIL] لا يمكن الاستمرار بدون ملف Master_TRACEABILITY."
    exit 1
}

Write-Host "[STEP] Loading Master_TRACEABILITY..."
$masterRows  = Import-Csv -Path $masterPathFull
$masterCount = $masterRows.Count
Write-Host ("[INFO] Master rows (raw): {0}" -f $masterCount)

if ($masterCount -eq 0) {
    Write-Host "[WARN] Master_TRACEABILITY is EMPTY."
}

$masterEmptyScreen  = 0
$masterEmptyOp      = 0
$masterTodoOp       = 0
$masterNoSurfaceCol = $false

$masterSurfaceDist = @{} # surfaceId => count

$masterKeySet = New-Object System.Collections.Generic.HashSet[string]

foreach ($row in $masterRows) {
    # تحويل NULL إلى "" ثم Trim
    $screenId  = ("" + $row.screenId).Trim()
    $opId      = ("" + $row.opId).Trim()

    # surfaceId قد لا يكون موجود في Master، لذلك نحاول بأمان
    $surfaceRaw = $null
    if ($row.PSObject.Properties.Name -contains "surfaceId") {
        $surfaceRaw = ("" + $row.surfaceId).Trim()
    } else {
        $masterNoSurfaceCol = $true
        $surfaceRaw = ""
    }

    if ([string]::IsNullOrWhiteSpace($screenId)) {
        $masterEmptyScreen++
    }
    if ([string]::IsNullOrWhiteSpace($opId)) {
        $masterEmptyOp++
    } elseif ($opId -like "TODO_*") {
        $masterTodoOp++
    }

    # توزيع حسب surfaceId (إن وُجد)
    $surfaceKey = if ([string]::IsNullOrWhiteSpace($surfaceRaw)) { "UNKNOWN_SURFACE" } else { $surfaceRaw }
    if (-not $masterSurfaceDist.ContainsKey($surfaceKey)) {
        $masterSurfaceDist[$surfaceKey] = 0
    }
    $masterSurfaceDist[$surfaceKey]++

    # بناء مفتاح screenId|opId إذا الاثنين غير فاضيين
    if (-not [string]::IsNullOrWhiteSpace($screenId) -and
        -not [string]::IsNullOrWhiteSpace($opId)) {
        $key = "{0}|{1}" -f $screenId, $opId
        [void]$masterKeySet.Add($key)
    }
}

Write-Host ""
Write-Host "================== MASTER TRACEABILITY ====================="
Write-Host ("Total Master rows                         : {0}" -f $masterCount)
Write-Host ("Rows with empty screenId                  : {0}" -f $masterEmptyScreen)
Write-Host ("Rows with empty opId                      : {0}" -f $masterEmptyOp)
Write-Host ("Rows with opId starting 'TODO_'           : {0}" -f $masterTodoOp)
Write-Host ("Distinct non-empty screenId|opId keys     : {0}" -f $masterKeySet.Count)
if ($masterNoSurfaceCol) {
    Write-Host "[INFO] Master does NOT have a 'surfaceId' column (using UNKNOWN_SURFACE)."
}
Write-Host "------------------------------------------------------------"
Write-Host "Master rows per surfaceId (approx):"
foreach ($k in $masterSurfaceDist.Keys) {
    Write-Host ("  - {0} : {1}" -f $k, $masterSurfaceDist[$k])
}
Write-Host "============================================================"
Write-Host ""

# ------------------------------------------------------------
# 2) تحليل آخر ملف Patch
# ------------------------------------------------------------
$patchRoot = Join-Path $repoRoot $PatchFolder

if (-not (Test-Path $patchRoot)) {
    Write-Host "[WARN] Patch folder not found: $patchRoot"
    Write-Host "[GATE] لا يوجد Patch حالياً للفحص. يمكن العمل على Master فقط."
    exit 0
}

$latestPatch = Get-ChildItem -Path $patchRoot -Filter "TRACEABILITY_missing_screens_patch_*.csv" -ErrorAction SilentlyContinue |
    Sort-Object LastWriteTime -Descending |
    Select-Object -First 1

if ($null -eq $latestPatch) {
    Write-Host "[WARN] No TRACEABILITY_missing_screens_patch_*.csv found in: $patchRoot"
    Write-Host "[GATE] لا يوجد Patch حالياً للفحص. يمكن العمل على Master فقط."
    exit 0
}

Write-Host "[STEP] Loading latest Patch file..."
Write-Host ("       {0}" -f $latestPatch.FullName)
$patchRows  = Import-Csv -Path $latestPatch.FullName
$patchCount = $patchRows.Count
Write-Host ("[INFO] Patch rows (raw): {0}" -f $patchCount)
Write-Host ""

if ($patchCount -eq 0) {
    Write-Host "[WARN] Patch file is EMPTY."
}

$patchEmptyOp      = 0
$patchTodoOp       = 0
$patchEmptySurface = 0

$patchSurfaceDist = @{}

foreach ($row in $patchRows) {
    $screenId  = ("" + $row.screenId).Trim()
    $opId      = ("" + $row.opId).Trim()
    $surfaceId = ("" + $row.surfaceId).Trim()

    if ([string]::IsNullOrWhiteSpace($opId)) {
        $patchEmptyOp++
    } elseif ($opId -like "TODO_*") {
        $patchTodoOp++
    }

    if ([string]::IsNullOrWhiteSpace($surfaceId)) {
        $patchEmptySurface++
        $surfaceKey = "UNKNOWN_SURFACE"
    } else {
        $surfaceKey = $surfaceId
    }

    if (-not $patchSurfaceDist.ContainsKey($surfaceKey)) {
        $patchSurfaceDist[$surfaceKey] = 0
    }
    $patchSurfaceDist[$surfaceKey]++
}

Write-Host "====================== PATCH SUMMARY ======================="
Write-Host ("Total Patch rows                 : {0}" -f $patchCount)
Write-Host ("Rows with empty opId             : {0}" -f $patchEmptyOp)
Write-Host ("Rows with opId starting 'TODO_'  : {0}" -f $patchTodoOp)
Write-Host ("Rows with empty surfaceId        : {0}" -f $patchEmptySurface)
Write-Host "------------------------------------------------------------"
Write-Host "Patch rows per surfaceId:"
foreach ($k in $patchSurfaceDist.Keys) {
    Write-Host ("  - {0} : {1}" -f $k, $patchSurfaceDist[$k])
}
Write-Host "============================================================"
Write-Host ""

# ------------------------------------------------------------
# 3) GATES / قرارات لمنع الدمج العشوائي
# ------------------------------------------------------------

$gateFail = $false

# GATE 1: لا يوجد أي مفتاح screenId|opId فعلي في Master
if ($masterKeySet.Count -eq 0 -and $masterCount -gt 0) {
    Write-Host "[GATE-FAIL] Master TRACEABILITY has 0 non-empty screenId|opId keys."
    Write-Host "           هذا يعني أن الربط بين الشاشات والعمليات غير مفعّل."
    Write-Host "           ممنوع دمج أي Patch قبل معالجة Master وملء opId/screenId الحقيقية."
    $gateFail = $true
}

# GATE 2: كل صفوف الـ Patch عبارة عن TODO_ ولا يوجد opId جاهز
if ($patchCount -gt 0 -and $patchTodoOp -eq $patchCount) {
    Write-Host "[GATE-FAIL] All Patch rows have opId starting with 'TODO_'."
    Write-Host "           لا يوجد أي opId حقيقي جاهز للدمج."
    Write-Host "           يجب تعديل Patch (ملء opId الصحيحة) قبل أي دمج."
    $gateFail = $true
}

# GATE 3: تحذير لو معظم Master فيه TODO_ أيضاً
if ($masterCount -gt 0 -and $masterTodoOp -gt 0) {
    $ratio = [math]::Round(($masterTodoOp * 100.0) / [math]::Max($masterCount,1), 2)
    Write-Host ("[GATE-WARN] Master contains TODO_ opIds: {0} rows ({1}% من Master)." -f $masterTodoOp, $ratio)
    Write-Host "            يفضّل تنظيفها قبل الاعتماد على Master في أي تقارير نهائية."
}

Write-Host ""
if ($gateFail) {
    Write-Host "====================== GATE RESULT ========================="
    Write-Host "[RESULT] TRACEABILITY HEALTH = FAIL"
    Write-Host "         يمنع أي دمج (Merge) أو تعديل تلقائي الآن."
    Write-Host "         يجب أولاً:"
    Write-Host "           1) ملء opId الحقيقية في Master و/أو Patch."
    Write-Host "           2) إعادة تشغيل هذا السكربت للتأكد من تحسّن الحالة."
    Write-Host "============================================================"
    exit 1
} else {
    Write-Host "====================== GATE RESULT ========================="
    Write-Host "[RESULT] TRACEABILITY HEALTH = OK (من ناحية الحراسة فقط)"
    Write-Host "         يمكن التفكير في خطوات الدمج، مع مراقبة TODO_ والتحذيرات."
    Write-Host "============================================================"
    exit 0
}
