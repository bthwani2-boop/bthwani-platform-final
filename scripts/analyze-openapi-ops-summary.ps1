Param()

$ErrorActionPreference = "Stop"

# تحديد جذر المستودع
$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $repoRoot

Write-Host "============================================================"
Write-Host "  BThwani - OpenAPI Ops Summary (by prefix)"
Write-Host "  RepoRoot : $repoRoot"
Write-Host ("  Time     : {0}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"))
Write-Host "============================================================"
Write-Host ""

# مجلد تقارير العمليات
$reportsRoot = Join-Path $repoRoot "reports\ops"
if (-not (Test-Path $reportsRoot)) {
    Write-Host "[ERROR] reports\\ops لا يحتوي أي ملفات فحص للعمليات." -ForegroundColor Red
    Write-Host "        شغّل scan-openapi-ops.ps1 أولاً."
    exit 1
}

# اختيار أحدث ملف OPENAPI_OPS_SCAN_*.csv
$latestScan = Get-ChildItem -Path $reportsRoot -Filter "OPENAPI_OPS_SCAN_*.csv" -ErrorAction SilentlyContinue |
    Sort-Object LastWriteTime -Descending |
    Select-Object -First 1

if ($null -eq $latestScan) {
    Write-Host "[ERROR] لا يوجد أي ملف OPENAPI_OPS_SCAN_*.csv في reports\\ops." -ForegroundColor Red
    Write-Host "        شغّل scan-openapi-ops.ps1 أولاً."
    exit 1
}

Write-Host "[STEP] Loading latest ops scan CSV..."
Write-Host ("       {0}" -f $latestScan.FullName)
$ops = Import-Csv -Path $latestScan.FullName
$totalOps = $ops.Count
Write-Host ("[INFO] Total rows in scan CSV: {0}" -f $totalOps)
Write-Host ""

if ($totalOps -eq 0) {
    Write-Host "[WARN] ملف الفحص فارغ."
    exit 0
}

# تجميع حسب prefix (قبل أول _ في operationId)
$groups = @{}

foreach ($row in $ops) {
    $opId = ("" + $row.operationId).Trim()
    if ([string]::IsNullOrWhiteSpace($opId)) {
        $prefix = "NO_OPID"
    } else {
        $parts = $opId.Split("_", 2, [System.StringSplitOptions]::None)
        if ($parts.Count -ge 2) {
            $prefix = $parts[0]  # dsh, knz, amn, fin, ...
        } else {
            $prefix = "NO_PREFIX"
        }
    }

    if (-not $groups.ContainsKey($prefix)) {
        $groups[$prefix] = New-Object System.Collections.Generic.List[string]
    }
    $groups[$prefix].Add($opId)
}

# بناء ملخص
$summary = New-Object System.Collections.Generic.List[object]

foreach ($key in $groups.Keys | Sort-Object) {
    $list = $groups[$key]
    $total = $list.Count
    $unique = ($list | Select-Object -Unique).Count

    # المكررات = الإجمالي - الفريد
    $duplicates = $total - $unique

    $summary.Add([PSCustomObject]@{
        prefix          = $key
        total_ops       = $total
        unique_ops      = $unique
        duplicate_count = $duplicates
    })
}

Write-Host "================= OPS SUMMARY BY PREFIX ===================="
$summary | Sort-Object prefix | Format-Table -AutoSize
Write-Host "============================================================"
Write-Host ""

# حفظ الملخص في CSV
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$summaryCsvPath = Join-Path $reportsRoot ("OPENAPI_OPS_SUMMARY_{0}.csv" -f $timestamp)

$summary | Sort-Object prefix | Export-Csv -Path $summaryCsvPath -NoTypeInformation -Encoding UTF8

Write-Host "============================================================"
Write-Host "[INFO] تم حفظ ملخص العمليات حسب prefix في الملف:"
Write-Host "       $summaryCsvPath"
Write-Host "============================================================"
