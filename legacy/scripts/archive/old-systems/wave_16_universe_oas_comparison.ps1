param(
    [string]$RepoRoot = "$(Split-Path $PSCommandPath -Parent | Split-Path -Parent)"
)

Write-Host "============================================================"
Write-Host "  Wave 16: مقارنة Universe vs OpenAPI"
Write-Host "  RepoRoot : $RepoRoot"
Write-Host "  Time     : $(Get-Date)"
Write-Host "============================================================`n"

$reportDir = Join-Path $RepoRoot "reports"
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

# تحميل البيانات
$universePath = Join-Path $RepoRoot "registry\master\Master_OPERATIONS_UNIVERSE.csv"
$masterOasPath = Join-Path $RepoRoot "registry\master\Master_OAS_OPERATIONS.csv"
$missingOasPath = Join-Path $RepoRoot "missing_oas_operations.csv"

$universe = Import-Csv $universePath
$masterOas = if (Test-Path $masterOasPath) { Import-Csv $masterOasPath } else { @() }
$missingOas = if (Test-Path $missingOasPath) { Import-Csv $missingOasPath } else { @() }

Write-Host ("Universe operations: {0}" -f $universe.Count)
Write-Host ("Master OAS operations: {0}" -f $masterOas.Count)
Write-Host ("Missing OAS operations: {0}" -f $missingOas.Count)

# إنشاء مفاتيح مقارنة موحدة
$universeWithKeys = $universe | ForEach-Object {
    [PSCustomObject]@{
        key = ("{0}|{1}" -f $_.http_method.ToUpper(), $_.path_or_route)
        service_code = $_.service_code
        method = $_.http_method
        path = $_.path_or_route
        source = 'UNIVERSE'
        op_uid = $_.op_uid
    }
}

$oasWithKeys = $masterOas | ForEach-Object {
    [PSCustomObject]@{
        key = ("{0}|{1}" -f $_.http_method.ToUpper(), $_.path)
        service_tag = $_.service_tag
        method = $_.http_method
        path = $_.path
        operation_id = $_.operation_id
        source = 'OAS'
    }
}

# المقارنات
$universeKeys = $universeWithKeys.key | Sort-Object -Unique
$oasKeys = $oasWithKeys.key | Sort-Object -Unique

# Universe not in OAS
$universeNotInOas = $universeWithKeys | Where-Object { $oasKeys -notcontains $_.key }

# OAS not in Universe
$oasNotInUniverse = $oasWithKeys | Where-Object { $universeKeys -notcontains $_.key }

# Common operations (for validation)
$commonKeys = $universeKeys | Where-Object { $oasKeys -contains $_ }

Write-Host "`nComparison Results:"
Write-Host ("Operations in Universe only: {0}" -f $universeNotInOas.Count)
Write-Host ("Operations in OAS only: {0}" -f $oasNotInUniverse.Count)
Write-Host ("Common operations: {0}" -f $commonKeys.Count)

# تحليل الفجوات
$universeGaps = @()
foreach ($op in $universeNotInOas | Group-Object key | ForEach-Object { $_.Group[0] }) {
    $serviceCode = $op.service_code
    $path = $op.path

    $gapType = switch {
        ($serviceCode -eq 'UNKNOWN') { 'UNKNOWN_SERVICE' }
        ($path -like '*test*' -or $path -like '*debug*') { 'TEST_DEBUG' }
        ($path -like '*internal*') { 'INTERNAL_ONLY' }
        default { 'MISSING_FROM_OAS' }
    }

    $universeGaps += [PSCustomObject]@{
        method = $op.method
        path = $op.path
        service_code = $op.service_code
        gap_type = $gapType
        op_uid = $op.op_uid
        recommendation = switch ($gapType) {
            'UNKNOWN_SERVICE' { 'Fix service_code first, then add to OAS' }
            'TEST_DEBUG' { 'Consider excluding from OAS (test endpoints)' }
            'INTERNAL_ONLY' { 'Add to OAS with internal-only tags' }
            'MISSING_FROM_OAS' { 'Add to appropriate service OAS file' }
        }
    }
}

$oasGaps = @()
foreach ($op in $oasNotInUniverse | Group-Object key | ForEach-Object { $_.Group[0] }) {
    $oasGaps += [PSCustomObject]@{
        method = $op.method
        path = $op.path
        service_tag = $op.service_tag
        operation_id = $op.operation_id
        gap_type = 'OAS_ONLY'
        recommendation = 'Verify if this should be in Universe or remove from OAS'
    }
}

# كتابة التقارير
$universeGapsPath = Join-Path $reportDir "wave_16_universe_not_in_oas.csv"
$oasGapsPath = Join-Path $reportDir "wave_16_oas_not_in_universe.csv"
$commonOpsPath = Join-Path $reportDir "wave_16_common_operations.csv"

$universeGaps | Export-Csv $universeGapsPath -NoTypeInformation -Encoding UTF8
$oasGaps | Export-Csv $oasGapsPath -NoTypeInformation -Encoding UTF8

# Common operations sample (first 100)
$commonSample = $commonKeys | Select-Object -First 100 | ForEach-Object {
    $universeOp = $universeWithKeys | Where-Object { $_.key -eq $_ } | Select-Object -First 1
    $oasOp = $oasWithKeys | Where-Object { $_.key -eq $_ } | Select-Object -First 1

    [PSCustomObject]@{
        key = $_
        universe_service = $universeOp.service_code
        oas_service_tag = $oasOp.service_tag
        operation_id = $oasOp.operation_id
        status = 'VERIFIED'
    }
}
$commonSample | Export-Csv $commonOpsPath -NoTypeInformation -Encoding UTF8

Write-Host "`nالتقارير المكتوبة:"
Write-Host "  $universeGapsPath"
Write-Host "  $oasGapsPath"
Write-Host "  $commonOpsPath"

Write-Host "`n============================================================"
Write-Host "Wave 16: إكتمل التحليل"
Write-Host "============================================================"
