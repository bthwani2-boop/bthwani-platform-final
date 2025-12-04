param(
    [string]$RepoRoot = "$(Split-Path $PSCommandPath -Parent | Split-Path -Parent)"
)

Write-Host "============================================================"
Write-Host "  Wave 19: إصلاح final_traces inconsistencies"
Write-Host "  RepoRoot : $RepoRoot"
Write-Host "  Time     : $(Get-Date)"
Write-Host "============================================================`n"

$reportDir = Join-Path $RepoRoot "reports"
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

# تحميل البيانات
$finalTracesPath = Join-Path $RepoRoot "final_traces.json"
$universePath = Join-Path $RepoRoot "registry\master\Master_OPERATIONS_UNIVERSE.csv"

$finalTraces = Get-Content $finalTracesPath -Raw | ConvertFrom-Json
$universe = Import-Csv $universePath

Write-Host ("Final traces: {0} rows" -f $finalTraces.Count)
Write-Host ("Universe: {0} operations" -f $universe.Count)

# تحليل inconsistencies
$inconsistencies = @()

# 1. Duplicate operation_ids within same surface
Write-Host "`nتحليل التكرارات..."
$duplicateOps = $finalTraces | Group-Object operation_id, surface_id |
    Where-Object { $_.Count -gt 1 } |
    ForEach-Object {
        $inconsistencies += [PSCustomObject]@{
            type = 'DUPLICATE_OPERATION_IN_SURFACE'
            operation_id = $_.Group[0].operation_id
            surface_id = $_.Group[0].surface_id
            count = $_.Count
            details = "Same operation_id appears $($_.Count) times in $($_.Group[0].surface_id)"
            severity = 'HIGH'
        }
    }

# 2. Operations in traces not in universe
Write-Host "تحليل العمليات المفقودة من Universe..."
$tracesKeys = $finalTraces | ForEach-Object {
    ("{0}|{1}" -f $_.method.ToUpper(), $_.path)
} | Sort-Object -Unique

$universeKeys = $universe | ForEach-Object {
    ("{0}|{1}" -f $_.http_method.ToUpper(), $_.path_or_route)
} | Sort-Object -Unique

$tracesNotInUniverse = $tracesKeys | Where-Object { $universeKeys -notcontains $_ }

foreach ($key in $tracesNotInUniverse) {
    $parts = $key -split '\|'
    $method = $parts[0]
    $path = $parts[1]

    $tracesEntry = $finalTraces | Where-Object {
        $_.method -eq $method.ToLower() -and $_.path -eq $path
    } | Select-Object -First 1

    $inconsistencies += [PSCustomObject]@{
        type = 'OPERATION_IN_TRACES_NOT_UNIVERSE'
        operation_id = $tracesEntry.operation_id
        surface_id = $tracesEntry.surface_id
        method = $method
        path = $path
        details = "Operation exists in traces but not in Universe"
        severity = 'MEDIUM'
    }
}

# 3. Missing operation_id or empty values
Write-Host "تحليل القيم المفقودة..."
$missingOperationIds = $finalTraces | Where-Object {
    [string]::IsNullOrWhiteSpace($_.operation_id) -or
    $_.operation_id -eq 'AUTO' -or
    $_.operation_id -like 'AUTO_*'
}

foreach ($trace in $missingOperationIds) {
    $inconsistencies += [PSCustomObject]@{
        type = 'MISSING_OPERATION_ID'
        operation_id = $trace.operation_id
        surface_id = $trace.surface_id
        method = $trace.method
        path = $trace.path
        details = "Operation ID is missing or placeholder"
        severity = 'HIGH'
    }
}

# 4. Invalid surface_ids
Write-Host "تحليل الأسطح غير الصالحة..."
$validSurfaces = @(
    'app-user', 'app-partner', 'app-captain', 'app-field',
    'website', 'webapp', 'portal-partner',
    'DASH-ADMIN', 'DASH-FIN', 'DASH-GOV-PLATFORM', 'DASH-MKT',
    'DASH-OPS', 'DASH-TECH-XP', 'DASH-PARTNER', 'DASH-PRODUCTS',
    'DASH-SERVICES', 'DASH-SUPPORT', 'DASH-HR', 'DASH-FLEET',
    'DASH-BI', 'DASH-DATA', 'DASH-OBSERVABILITY', 'DASH-PLATFORM'
)

$invalidSurfaces = $finalTraces | Where-Object {
    [string]::IsNullOrWhiteSpace($_.surface_id) -or
    $validSurfaces -notcontains $_.surface_id
} | Group-Object surface_id

foreach ($group in $invalidSurfaces) {
    $surface = $group.Name
    if ([string]::IsNullOrWhiteSpace($surface)) { $surface = '<EMPTY>' }

    $inconsistencies += [PSCustomObject]@{
        type = 'INVALID_SURFACE_ID'
        operation_id = 'MULTIPLE'
        surface_id = $surface
        method = 'MULTIPLE'
        path = 'MULTIPLE'
        details = "$($group.Count) operations have invalid surface_id: $surface"
        severity = 'MEDIUM'
    }
}

# إحصائيات
$highSeverity = $inconsistencies | Where-Object { $_.severity -eq 'HIGH' }
$mediumSeverity = $inconsistencies | Where-Object { $_.severity -eq 'MEDIUM' }

Write-Host "`nإحصائيات inconsistencies:"
Write-Host ("إجمالي المشاكل: {0}" -f $inconsistencies.Count)
Write-Host ("أولوية عالية: {0}" -f $highSeverity.Count)
Write-Host ("أولوية متوسطة: {0}" -f $mediumSeverity.Count)

# كتابة التقرير
$inconsistenciesPath = Join-Path $reportDir "wave_19_traces_inconsistencies.csv"
$inconsistencies | Export-Csv $inconsistenciesPath -NoTypeInformation -Encoding UTF8

# ملخص
$summaryPath = Join-Path $reportDir "wave_19_consistency_summary.txt"
$summary = @"
ملخص inconsistencies في final_traces
===================================

إجمالي المشاكل: $($inconsistencies.Count)

توزيع حسب النوع:
$($inconsistencies | Group-Object type | ForEach-Object { "  - $($_.Name): $($_.Count)" })

توزيع حسب الأولوية:
  - HIGH: $($highSeverity.Count)
  - MEDIUM: $($mediumSeverity.Count)

أهم المشاكل:
1. $($highSeverity.Count) مشكلة أولوية عالية تحتاج إصلاح فوري
2. $($mediumSeverity.Count) مشكلة أولوية متوسطة

التوصيات:
1. إصلاح operation_id المفقودة والتلقائية
2. إزالة التكرارات
3. توحيد surface_id غير الصالحة
4. التأكد من أن جميع العمليات في traces موجودة في Universe
"@

$summary | Out-File $summaryPath -Encoding UTF8

Write-Host "`nالتقارير المكتوبة:"
Write-Host "  $inconsistenciesPath"
Write-Host "  $summaryPath"

Write-Host "`n============================================================"
Write-Host "Wave 19: إكتمل التحليل"
Write-Host "============================================================"
