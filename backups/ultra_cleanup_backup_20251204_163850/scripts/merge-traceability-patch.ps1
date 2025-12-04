Param(
    [string]$PatchFile  # اختياري: مسار ملف Patch محدد، وإلا سيأخذ الأخير تلقائيًا
)

$ErrorActionPreference = "Stop"

$scriptRoot = Split-Path -Parent $PSCommandPath
$repoRoot   = Split-Path -Parent $scriptRoot

Write-Host "============================================================"
Write-Host "  BThwani - Merge TRACEABILITY Patch"
Write-Host "  RepoRoot : $repoRoot"
Write-Host "  PatchFile: $PatchFile"
Write-Host ("  Time     : {0}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"))
Write-Host "============================================================"

$patchRoot  = Join-Path $repoRoot "registry\master-ops\patches"
$masterPath = Join-Path $repoRoot "registry\master-ops\Master_TRACEABILITY.csv"

if (-not (Test-Path $masterPath)) {
    Write-Host "[ERROR] Master_TRACEABILITY.csv not found at: $masterPath"
    exit 1
}

# إذا لم يُمرَّر PatchFile، نأخذ أحدث ملف TRACEABILITY_missing_screens_patch_*.csv
if (-not $PatchFile -or $PatchFile.Trim() -eq "") {
    if (-not (Test-Path $patchRoot)) {
        Write-Host "[ERROR] Patch folder not found: $patchRoot"
        exit 1
    }

    $latestPatch = Get-ChildItem -Path $patchRoot -Filter "TRACEABILITY_missing_screens_patch_*.csv" |
        Sort-Object LastWriteTime -Descending |
        Select-Object -First 1

    if (-not $latestPatch) {
        Write-Host "[ERROR] No TRACEABILITY_missing_screens_patch_*.csv found in: $patchRoot"
        exit 1
    }

    $PatchFile = $latestPatch.FullName
}

if (-not (Test-Path $PatchFile)) {
    Write-Host "[ERROR] Patch file not found: $PatchFile"
    exit 1
}

Write-Host "[INFO] Using Patch file: $PatchFile"

# تحميل Master_TRACEABILITY
Write-Host "[STEP] Loading Master_TRACEABILITY..."
$masterRows = Import-Csv -LiteralPath $masterPath

# بناء قاموس مفاتيح موجودة screenId|opId لتجنب التكرار
$existingKeys = New-Object System.Collections.Generic.HashSet[string]
foreach ($r in $masterRows) {
    $sid = $null
    $op  = $null

    if ($r.PSObject.Properties.Name -contains "screenId") { $sid = $r.screenId }
    if ($r.PSObject.Properties.Name -contains "opId")     { $op  = $r.opId }

    if ($sid -and $op -and $sid.Trim() -ne "" -and $op.Trim() -ne "") {
        [void]$existingKeys.Add(("{0}|{1}" -f $sid.Trim(), $op.Trim()))
    }
}

Write-Host "[INFO] Existing rows in Master_TRACEABILITY: $($masterRows.Count)"
Write-Host "[INFO] Existing unique screenId|opId keys   : $($existingKeys.Count)"

# تحميل Patch
Write-Host "[STEP] Loading Patch file..."
$patchRows = Import-Csv -LiteralPath $PatchFile
Write-Host "[INFO] Patch rows (raw): $($patchRows.Count)"

# تجهيز الصفوف الجديدة (فقط التي تحتوي opId حقيقي وليس TODO_)
$newRows = @()
foreach ($r in $patchRows) {
    $sid = $null
    $op  = $null

    if ($r.PSObject.Properties.Name -contains "screenId") { $sid = $r.screenId }
    if ($r.PSObject.Properties.Name -contains "opId")     { $op  = $r.opId }

    if (-not $sid -or $sid.Trim() -eq "") { continue }
    if (-not $op  -or $op.Trim()  -eq "") { continue }

    # استبعاد أي opId يبدأ بـ TODO_
    if ($op -like "TODO_*") {
        continue
    }

    $key = "{0}|{1}" -f $sid.Trim(), $op.Trim()
    if ($existingKeys.Contains($key)) {
        continue
    }

    $newRows += $r
    [void]$existingKeys.Add($key)
}

Write-Host "[INFO] New rows to append (after filters): $($newRows.Count)"

if ($newRows.Count -eq 0) {
    Write-Host "[INFO] Nothing to merge. Master is already up to date with this Patch (or Patch still has TODO_*)."
    exit 0
}

# أخذ نسخة احتياطية من Master_TRACEABILITY قبل التعديل
$backupRoot = Join-Path $repoRoot "registry\master-ops\backups"
if (-not (Test-Path $backupRoot)) {
    New-Item -ItemType Directory -Path $backupRoot | Out-Null
}

$stamp = Get-Date -Format "yyyyMMdd_HHmmss"
$backupPath = Join-Path $backupRoot ("Master_TRACEABILITY_backup_{0}.csv" -f $stamp)

Write-Host "[STEP] Creating backup of Master_TRACEABILITY at:"
Write-Host "       $backupPath"

$masterRows | Export-Csv -NoTypeInformation -Encoding UTF8 -LiteralPath $backupPath

# دمج البيانات (الصفوف القديمة + الجديدة) بنفس ترتيب الأعمدة الأصلي
Write-Host "[STEP] Merging new rows into Master_TRACEABILITY..."

# نحاول الحفاظ على ترتيب الأعمدة كما في ملف Master الأصلي
$headerNames = $masterRows[0].PSObject.Properties.Name

$merged = @()
$merged += $masterRows
$merged += $newRows

# إعادة التصدير بنفس ترتيب الأعمدة
$merged |
    Select-Object $headerNames |
    Export-Csv -NoTypeInformation -Encoding UTF8 -LiteralPath $masterPath

Write-Host "------------------------------------------------------------"
Write-Host "[DONE] Merge completed."
Write-Host "       Backup : $backupPath"
Write-Host "       Master : $masterPath"
Write-Host "       Added  : $($newRows.Count) rows"
Write-Host "============================================================"
