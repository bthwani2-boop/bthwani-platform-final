Param()

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $repoRoot

Write-Host "============================================================"
Write-Host "  BThwani - Build Master Contracts from ALL Sources"
Write-Host "  RepoRoot : $repoRoot"
Write-Host ("  Time     : {0}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"))
Write-Host "============================================================"

# جذور أساسية
$reportsRoot   = Join-Path $repoRoot "reports"
$contractsRoot = Join-Path $repoRoot "contracts"

# مسارات الإخراج
$traceRawPath    = Join-Path $repoRoot "reports\ops-full\Master_TRACEABILITY_raw.csv"
$traceMasterPath = Join-Path $repoRoot "reports\ops-full\Master_TRACEABILITY.csv"

$screensRawPath    = Join-Path $repoRoot "reports\dashboards\Master_SCREENS_CATALOG_raw.csv"
$screensMasterPath = Join-Path $repoRoot "reports\dashboards\Master_SCREENS_CATALOG.csv"

$oasTargetYaml = Join-Path $repoRoot "contracts\Master_OpenAPI.yaml"
$oasTargetJson = Join-Path $repoRoot "contracts\Master_OpenAPI.json"

#-------------------------------------------------
# Helper: إنشاء مجلد لو مش موجود
#-------------------------------------------------
function Ensure-Dir {
    param([string]$Path)
    $dir = Split-Path -Parent $Path
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
}

#-------------------------------------------------
# Helper: استثناء مجلدات ضخمة من البحث
#-------------------------------------------------
$excludedDirs = @(
    "\.git\",
    "\node_modules\",
    "\dist\",
    "\build\",
    "\coverage\",
    "\.turbo\",
    "\.nx\",
    "\ios\",
    "\android\",
    "\.expo\"
)

function Is-ExcludedPath {
    param([string]$fullPath)

    foreach ($pattern in $excludedDirs) {
        if ($fullPath -like "*$pattern*") {
            return $true
        }
    }
    return $false
}

#-------------------------------------------------
# Helper: إزالة ازدواجية حسب مفتاح
#-------------------------------------------------
function Deduplicate-Rows {
    param(
        [System.Collections.IEnumerable]$Rows,
        [ScriptBlock]$KeySelector
    )

    $dict = @{}
    $out  = @()

    foreach ($r in $Rows) {
        $k = & $KeySelector $r
        if (-not $k) { continue }
        if ($dict.ContainsKey($k)) {
            # موجود مسبقاً -> تخطي
        } else {
            $dict[$k] = $true
            $out += $r
        }
    }

    return $out
}

#==============================================================
# PART 1 - Build Master_TRACEABILITY_* (من كل المشروع)
#==============================================================
Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [PART 1] TRACEABILITY (build Master from ALL sources)"
Write-Host "------------------------------------------------------------"

$traceSources = Get-ChildItem -Path $repoRoot -Recurse -File -Filter "*TRACEABILITY*.csv" -ErrorAction SilentlyContinue |
    Where-Object {
        $_.Name -notmatch "Master_TRACEABILITY" -and
        $_.Name -notmatch "_duplicates" -and
        -not (Is-ExcludedPath $_.FullName)
    }

if (-not $traceSources -or $traceSources.Count -eq 0) {
    Write-Host "[WARN] No TRACEABILITY source files found (ALL repo, except Master/duplicates)." -ForegroundColor Yellow
} else {
    Write-Host "[INFO] TRACE sources discovered (ALL repo):"
    $traceSources | ForEach-Object {
        Write-Host ("  - {0}" -f $_.FullName)
    }

    $allTrace = @()

    foreach ($file in $traceSources) {
        Write-Host ("  [LOAD] {0}" -f $file.FullName)
        $rows = Import-Csv -Path $file.FullName
        foreach ($r in $rows) {
            # نضيف العمود SourceFile للتتبع
            $r | Add-Member -NotePropertyName "SourceFile" -NotePropertyValue $file.FullName -Force
            $allTrace += $r
        }
    }

    $totalRaw = $allTrace.Count
    Write-Host ("[INFO] Total TRACE raw rows (union) : {0}" -f $totalRaw)

    Ensure-Dir -Path $traceRawPath
    $allTrace | Export-Csv -Path $traceRawPath -NoTypeInformation -Encoding UTF8
    Write-Host ("[INFO] Master_TRACEABILITY_raw.csv written: {0}" -f $traceRawPath)

    # إزالة الازدواجية المنطقية
    $dedupTrace = Deduplicate-Rows -Rows $allTrace -KeySelector {
        param($r)
        $svc = $r.ServiceCode
        $sid = $r.SurfaceId
        $rt  = $r.Route
        $m   = $r.Method
        $op  = $r.OperationId
        $fl  = $r.FlowName
        return ("{0}|{1}|{2}|{3}|{4}|{5}" -f $svc,$sid,$rt,$m,$op,$fl)
    }

    $totalDedup = $dedupTrace.Count
    Write-Host ("[INFO] TRACE rows after dedup       : {0}" -f $totalDedup)

    Ensure-Dir -Path $traceMasterPath
    $dedupTrace | Export-Csv -Path $traceMasterPath -NoTypeInformation -Encoding UTF8
    Write-Host ("[INFO] Master_TRACEABILITY.csv written: {0}" -f $traceMasterPath)
}

#==============================================================
# PART 2 - Build Master_SCREENS_CATALOG_* (من كل المشروع)
#==============================================================
Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [PART 2] SCREENS_CATALOG (build Master from ALL sources)"
Write-Host "------------------------------------------------------------"

$screensSources = Get-ChildItem -Path $repoRoot -Recurse -File -Filter "*SCREENS_CATALOG*.csv" -ErrorAction SilentlyContinue |
    Where-Object {
        $_.Name -notmatch "Master_SCREENS_CATALOG" -and
        $_.Name -notmatch "_duplicates" -and
        -not (Is-ExcludedPath $_.FullName)
    }

if (-not $screensSources -or $screensSources.Count -eq 0) {
    Write-Host "[WARN] No SCREENS_CATALOG source files found (ALL repo, except Master/duplicates)." -ForegroundColor Yellow
} else {
    Write-Host "[INFO] SCREENS sources discovered (ALL repo):"
    $screensSources | ForEach-Object {
        Write-Host ("  - {0}" -f $_.FullName)
    }

    $allScreens = @()

    foreach ($file in $screensSources) {
        Write-Host ("  [LOAD] {0}" -f $file.FullName)
        $rows = Import-Csv -Path $file.FullName
        foreach ($r in $rows) {
            $r | Add-Member -NotePropertyName "SourceFile" -NotePropertyValue $file.FullName -Force
            $allScreens += $r
        }
    }

    $totalRaw = $allScreens.Count
    Write-Host ("[INFO] Total SCREENS raw rows (union) : {0}" -f $totalRaw)

    Ensure-Dir -Path $screensRawPath
    $allScreens | Export-Csv -Path $screensRawPath -NoTypeInformation -Encoding UTF8
    Write-Host ("[INFO] Master_SCREENS_CATALOG_raw.csv written: {0}" -f $screensRawPath)

    # إزالة الازدواجية الأساسية
    $dedupScreens = Deduplicate-Rows -Rows $allScreens -KeySelector {
        param($r)
        $svc = $r.ServiceCode
        $sid = $r.SurfaceId
        $fl  = $r.FlowName
        # لو عندك ScreenId أو ScreenCode يمكن إضافته هنا لاحقاً
        return ("{0}|{1}|{2}" -f $svc,$sid,$fl)
    }

    $totalDedup = $dedupScreens.Count
    Write-Host ("[INFO] SCREENS rows after dedup       : {0}" -f $totalDedup)

    Ensure-Dir -Path $screensMasterPath
    $dedupScreens | Export-Csv -Path $screensMasterPath -NoTypeInformation -Encoding UTF8
    Write-Host ("[INFO] Master_SCREENS_CATALOG.csv written: {0}" -f $screensMasterPath)
}

#==============================================================
# PART 3 - Build/Select Master_OpenAPI.* (من كل المشروع)
#==============================================================
Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [PART 3] Master OpenAPI (select best candidate from ALL repo)"
Write-Host "------------------------------------------------------------"

# نبحث عن كل ملفات OpenAPI في كامل المستودع، مع استثناء المجلدات الضخمة
$oasCandidates = Get-ChildItem -Path $repoRoot -Recurse -File -ErrorAction SilentlyContinue |
    Where-Object {
        -not (Is-ExcludedPath $_.FullName) -and
        (
            $_.Name -like "*OpenAPI*.yaml" -or
            $_.Name -like "*OpenAPI*.yml"  -or
            $_.Name -like "*OpenAPI*.json"
        )
    }

if (-not $oasCandidates -or $oasCandidates.Count -eq 0) {
    Write-Host "[WARN] No OpenAPI contract files found in entire repo." -ForegroundColor Yellow
} else {
    Write-Host "[INFO] OpenAPI candidates discovered (ALL repo):"
    $oasCandidates | Sort-Object FullName | ForEach-Object {
        Write-Host ("  - {0}  (LastWrite: {1})" -f $_.FullName, $_.LastWriteTime)
    }

    # تفضيل الملفات التي اسمها يحتوي Master_OpenAPI أولاً
    $primary = $oasCandidates | Where-Object { $_.Name -match "Master_OpenAPI" }

    if (-not $primary -or $primary.Count -eq 0) {
        # لو ما في Master_* نختار الأحدث تعديلًا من كل المرشحين
        $primary = $oasCandidates | Sort-Object LastWriteTime -Descending | Select-Object -First 1
    } elseif ($primary.Count -gt 1) {
        # لو أكثر من Master_* نختار الأحدث منهم
        $primary = $primary | Sort-Object LastWriteTime -Descending | Select-Object -First 1
    }

    Write-Host ""
    Write-Host ("[INFO] Selected Master OpenAPI candidate: {0}" -f $primary.FullName)

    $targetPath = $null
    switch -Regex ($primary.Extension.ToLower()) {
        "\.json" { $targetPath = $oasTargetJson }
        default  { $targetPath = $oasTargetYaml }
    }

    Ensure-Dir -Path $targetPath
    Copy-Item -Path $primary.FullName -Destination $targetPath -Force

    Write-Host ("[INFO] Master OpenAPI written to: {0}" -f $targetPath)

    # نكتب قائمة المرشحين في ملف نصي للرجوع
    Ensure-Dir -Path (Join-Path $contractsRoot "Master_OpenAPI_candidates.txt")
    $candidatesListPath = Join-Path $contractsRoot "Master_OpenAPI_candidates.txt"
    $lines = $oasCandidates | Sort-Object FullName | ForEach-Object {
        "{0} | LastWrite={1}" -f $_.FullName, $_.LastWriteTime
    }
    $lines | Set-Content -Path $candidatesListPath -Encoding UTF8
    Write-Host ("[INFO] Candidates list saved to: {0}" -f $candidatesListPath)
}

Write-Host ""
Write-Host "[DONE] Build Master Contracts from ALL Sources completed."
Write-Host "       - Master_TRACEABILITY_raw + Master_TRACEABILITY.csv"
Write-Host "       - Master_SCREENS_CATALOG_raw + Master_SCREENS_CATALOG.csv"
Write-Host "       - Master_OpenAPI.* (selected from ALL repo)"
Write-Host "============================================================"
