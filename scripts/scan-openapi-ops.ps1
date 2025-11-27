Param(
    # المسار المنطقي لـ Master_OpenAPI (عدّل عند الحاجة)
    [string]$MasterOpenApiPath = "registry\master-ops\Master_OpenAPI.yaml"
)

$ErrorActionPreference = "Stop"

# تحديد جذر المستودع
$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $repoRoot

Write-Host "============================================================"
Write-Host "  BThwani - Master OpenAPI Operations Scan"
Write-Host "  RepoRoot : $repoRoot"
Write-Host ("  Time     : {0}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"))
Write-Host "  Master   : $MasterOpenApiPath"
Write-Host "============================================================"
Write-Host ""

$openApiFull = Join-Path $repoRoot $MasterOpenApiPath

if (-not (Test-Path $openApiFull)) {
    Write-Host "[ERROR] Master_OpenAPI not found at: $openApiFull" -ForegroundColor Red
    Write-Host "        عدّل المسار في السكربت أو مرّر قيمة صحيحة في البارامترات."
    exit 1
}

Write-Host "[STEP] Loading Master_OpenAPI file..."
$lines = Get-Content -Path $openApiFull -Encoding UTF8
$totalLines = $lines.Count
Write-Host ("[INFO] Lines in Master_OpenAPI: {0}" -f $totalLines)
Write-Host ""

# حاويات للنتائج
$ops = New-Object System.Collections.Generic.List[object]
$seen = @{}
$dupList = New-Object System.Collections.Generic.List[string]

# فحص كل سطر عن operationId
for ($i = 0; $i -lt $lines.Count; $i++) {
    $line = $lines[$i]

    if ($line -match 'operationId\s*:\s*([A-Za-z0-9_.-]+)') {
        $operationId = $matches[1]

        $obj = [PSCustomObject]@{
            operationId = $operationId
            lineNumber  = $i + 1
        }
        $ops.Add($obj)

        if ($seen.ContainsKey($operationId)) {
            $seen[$operationId]++
            $dupList.Add($operationId)
        } else {
            $seen[$operationId] = 1
        }
    }
}

$totalOps   = $ops.Count
$uniqueOps  = $seen.Keys.Count
$dupIds     = $dupList | Select-Object -Unique
$dupCount   = $dupIds.Count

Write-Host "==================== OPERATIONS SUMMARY ===================="
Write-Host ("Total operationId occurrences     : {0}" -f $totalOps)
Write-Host ("Unique operationId values         : {0}" -f $uniqueOps)
Write-Host ("operationId values appearing >1   : {0}" -f $dupCount)
if ($dupCount -gt 0) {
    Write-Host "------------------------------------------------------------"
    Write-Host "Some duplicated operationIds (sample):"
    $dupIds | Select-Object -First 20 | ForEach-Object {
        Write-Host ("  - {0}" -f $_)
    }
}
Write-Host "============================================================"
Write-Host ""

# مجلد التقارير
$reportsRoot = Join-Path $repoRoot "reports\ops"
if (-not (Test-Path $reportsRoot)) {
    New-Item -ItemType Directory -Path $reportsRoot | Out-Null
}

# حفظ النتائج في CSV
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$csvPath   = Join-Path $reportsRoot ("OPENAPI_OPS_SCAN_{0}.csv" -f $timestamp)

$ops | Sort-Object operationId, lineNumber | Export-Csv -Path $csvPath -NoTypeInformation -Encoding UTF8

Write-Host "============================================================"
Write-Host "[INFO] تم حفظ قائمة العمليات في الملف:"
Write-Host "       $csvPath"
Write-Host "============================================================"
