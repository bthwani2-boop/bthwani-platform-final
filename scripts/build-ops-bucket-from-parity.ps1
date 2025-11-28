Param(
    [string]$ServiceFilter = "DSH"
)

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $repoRoot

Write-Host "============================================================"
Write-Host "  BThwani - Build OPS Bucket from Parity (ops_only_in_trace)"
Write-Host "  RepoRoot  : $repoRoot"
Write-Host ("  Time      : {0}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"))
Write-Host ("  Service   : {0}" -f $ServiceFilter)
Write-Host "============================================================"

# 1) مسارات التقارير
$srcDir = Join-Path $repoRoot "registry\master-ops\reports"
$dstDir = Join-Path $repoRoot "reports\ops-full"

if (-not (Test-Path $srcDir)) {
    Write-Host "[ERROR] Source reports dir not found: $srcDir" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path $dstDir)) {
    New-Item -ItemType Directory -Path $dstDir | Out-Null
    Write-Host "[INFO] Created $dstDir"
}

# 2) قراءة Template فقط للديبغ (لن نستخدم أعمدته)
Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [STEP 0] Show legacy template info (for debug only)"
Write-Host "------------------------------------------------------------"

$templateFile = Get-ChildItem -Path $dstDir -Filter "OPS_EXCEPTIONS_BUCKETED_OPS_FULL_from_legacy.csv" -ErrorAction SilentlyContinue |
    Sort-Object LastWriteTime -Descending |
    Select-Object -First 1

if ($templateFile) {
    Write-Host (" [INFO] Template file: {0}" -f $templateFile.FullName)
    $templateDataDbg = Import-Csv -Path $templateFile.FullName
    if ($templateDataDbg -and $templateDataDbg.Count -gt 0) {
        $templateSampleDbg  = $templateDataDbg[0]
        $templateColumnsDbg = $templateSampleDbg.PSObject.Properties.Name
        Write-Host (" [INFO] Template columns (DBG): {0}" -f ($templateColumnsDbg -join ", "))
    } else {
        Write-Host " [WARN] Template file has no rows (DBG)." -ForegroundColor Yellow
    }
} else {
    Write-Host " [WARN] Template file not found (DBG)." -ForegroundColor Yellow
}

# هنا نثبت السكيمة التي نريدها فعليًا للـ Bucket
$templateColumns = @(
    "System",
    "ServiceCode",
    "Bucket",
    "SurfaceId",
    "OperationId",
    "SourceFile"
)

Write-Host (" [INFO] Using FIXED bucket columns: {0}" -f ($templateColumns -join ", "))

Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [STEP 1] Locate latest ops_only_in_trace_*.csv"
Write-Host "------------------------------------------------------------"

$traceFiles = Get-ChildItem -Path $srcDir -Filter "ops_only_in_trace_*.csv" -ErrorAction SilentlyContinue |
    Sort-Object LastWriteTime -Descending

if (-not $traceFiles -or $traceFiles.Count -eq 0) {
    Write-Host "[ERROR] No ops_only_in_trace_*.csv files found in: $srcDir" -ForegroundColor Red
    exit 1
}

$latestTrace = $traceFiles[0]
Write-Host (" [INFO] Using ops_only_in_trace: {0}" -f $latestTrace.FullName)

Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [STEP 2] Load ops_only_in_trace and detect columns"
Write-Host "------------------------------------------------------------"

$data = Import-Csv -Path $latestTrace.FullName
if (-not $data -or $data.Count -eq 0) {
    Write-Host "[ERROR] Selected ops_only_in_trace file has no rows." -ForegroundColor Red
    exit 1
}

$sample = $data[0]
$cols   = $sample.PSObject.Properties.Name

Write-Host (" [INFO] ops_only_in_trace Columns: {0}" -f ($cols -join ", "))

# نحاول اكتشاف أعمدة الخدمة/النظام/السطح/العملية (لو موجودة)
$serviceCol = @("ServiceCode", "service_code", "svc_code", "service") | Where-Object { $cols -contains $_ } | Select-Object -First 1
$systemCol  = @("System", "system", "SystemName", "system_name")      | Where-Object { $cols -contains $_ } | Select-Object -First 1
$surfaceCol = @("SurfaceId", "surfaceId", "surface_id")               | Where-Object { $cols -contains $_ } | Select-Object -First 1
$opIdCol    = @("OperationId", "operationId", "opId", "op_id")        | Where-Object { $cols -contains $_ } | Select-Object -First 1

$serviceColDisplay = if ($serviceCol) { $serviceCol } else { "<none>" }
$systemColDisplay  = if ($systemCol)  { $systemCol  } else { "<none>" }
$surfaceColDisplay = if ($surfaceCol) { $surfaceCol } else { "<none>" }
$opIdColDisplay    = if ($opIdCol)    { $opIdCol    } else { "<none>" }

Write-Host (" [INFO] Detected ServiceCol : {0}" -f $serviceColDisplay)
Write-Host (" [INFO] Detected SystemCol  : {0}" -f $systemColDisplay)
Write-Host (" [INFO] Detected SurfaceCol : {0}" -f $surfaceColDisplay)
Write-Host (" [INFO] Detected OpIdCol    : {0}" -f $opIdColDisplay)

Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [STEP 3] Filter by service (if column exists)"
Write-Host "------------------------------------------------------------"

$filtered = $null

if ($serviceCol) {
    $filtered = $data | Where-Object { $_.$serviceCol -eq $ServiceFilter }
    Write-Host (" [INFO] Rows for Service='{0}' in ops_only_in_trace: {1}" -f $ServiceFilter, ($filtered.Count))
} else {
    Write-Host " [WARN] No explicit Service column found in ops_only_in_trace. Using all rows as fallback." -ForegroundColor Yellow
    $filtered = $data
}

if (-not $filtered -or $filtered.Count -eq 0) {
    Write-Host "[WARN] No rows matched for this service. Nothing to bucket." -ForegroundColor Yellow
    exit 0
}

Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [STEP 4] Build bucketed OPS exceptions using FIXED columns"
Write-Host "------------------------------------------------------------"

# الأنظمة المستهدفة في Wave1 (كما في اللوج)
$targetSystems = @(
    "BThwani Platform - User App API",
    "BThwani Platform - Web App API",
    "BThwani Platform - Website API",
    "BThwani Platform - Captain App API",
    "BThwani Platform - Field Agent App API",
    "DSH",
    "HUB_DASH_OPS_TRACEABILITY"
)

function New-BucketRow {
    param(
        [string]$SystemVal,
        [string]$ServiceVal,
        [string]$BucketVal,
        [string]$SurfaceVal,
        [string]$OpIdVal,
        [string]$SrcFile,
        [string[]]$TemplateColumns
    )

    $ordered = [ordered]@{}
    foreach ($col in $TemplateColumns) {
        switch ($col) {
            "System"      { $ordered[$col] = $SystemVal }
            "ServiceCode" { $ordered[$col] = $ServiceVal }
            "Bucket"      { $ordered[$col] = $BucketVal }
            "SurfaceId"   { $ordered[$col] = $SurfaceVal }
            "OperationId" { $ordered[$col] = $OpIdVal }
            "SourceFile"  { $ordered[$col] = $SrcFile }
            default       { $ordered[$col] = "" }
        }
    }
    return [pscustomobject]$ordered
}

$bucketed = @()
foreach ($row in $filtered) {
    $serviceVal = $ServiceFilter
    $surfaceVal = ""
    $opIdVal    = ""

    if ($serviceCol) { $serviceVal = $row.$serviceCol }
    if ($surfaceCol) { $surfaceVal = $row.$surfaceCol }

    if ($opIdCol) {
        $opIdVal = $row.$opIdCol
    } else {
        if ($cols -contains "opId") {
            $opIdVal = $row.opId
        }
    }

    foreach ($sys in $targetSystems) {
        $bucketed += New-BucketRow -SystemVal $sys `
                                   -ServiceVal $serviceVal `
                                   -BucketVal "B_UI_ONLY_NO_OAS" `
                                   -SurfaceVal $surfaceVal `
                                   -OpIdVal $opIdVal `
                                   -SrcFile $latestTrace.Name `
                                   -TemplateColumns $templateColumns
    }
}

$targetName = "OPS_EXCEPTIONS_BUCKETED_OPS_FULL_auto_from_only_in_trace.csv"
$targetPath = Join-Path $dstDir $targetName

$bucketed | Export-Csv -Path $targetPath -NoTypeInformation -Encoding UTF8

Write-Host ""
Write-Host (" [OK] Bucket file written: {0}" -f $targetPath) -ForegroundColor Green
Write-Host ("      Rows written (in memory): {0}" -f $bucketed.Count)

# عرض أول 5 صفوف للتأكد
Write-Host ""
Write-Host " [DEBUG] Preview first 5 rows from new bucket:"
Import-Csv -Path $targetPath | Select-Object -First 5 | Format-Table -AutoSize

# ملخص سريع للتجميع
Write-Host ""
Write-Host " [DEBUG] Group by ServiceCode,Bucket:"
Import-Csv -Path $targetPath |
    Group-Object ServiceCode, Bucket |
    Select-Object Count, Name |
    Format-Table -AutoSize

Write-Host ""
Write-Host "  يمكنك الآن تشغيل run-ops-gaps-wave1-end2end.ps1 وسيستخدم هذا الملف"
Write-Host "============================================================"
