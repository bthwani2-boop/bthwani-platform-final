param(
    [string]$RepoRoot = "$(Split-Path $PSCommandPath -Parent | Split-Path -Parent)"
)

Write-Host "============================================================"
Write-Host "  Wave 20: تحليل التغطية النهائية"
Write-Host "  RepoRoot : $RepoRoot"
Write-Host "  Time     : $(Get-Date)"
Write-Host "============================================================`n"

$reportDir = Join-Path $RepoRoot "reports"
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

# تحميل جميع البيانات
$universePath = Join-Path $RepoRoot "registry\master\Master_OPERATIONS_UNIVERSE.csv"
$finalTracesPath = Join-Path $RepoRoot "final_traces.json"
$masterOasPath = Join-Path $RepoRoot "registry\master\Master_OAS_OPERATIONS.csv"

$universe = Import-Csv $universePath
$finalTraces = Get-Content $finalTracesPath -Raw | ConvertFrom-Json
$masterOas = if (Test-Path $masterOasPath) { Import-Csv $masterOasPath } else { @() }

# حساب التغطية النهائية
$totalUniverse = $universe.Count
$totalTraces = ($finalTraces | Group-Object operation_id, method, path).Count
$totalOas = $masterOas.Count

Write-Host ("إجمالي عمليات Universe: {0}" -f $totalUniverse)
Write-Host ("عمليات فريدة في final_traces: {0}" -f $totalTraces)
Write-Host ("عمليات في Master OAS: {0}" -f $totalOas)

# تغطية surface_id في Universe
$surfaceCoverage = $universe | Group-Object surface_id | ForEach-Object {
    [PSCustomObject]@{
        surface_id = if ([string]::IsNullOrWhiteSpace($_.Name)) { '<EMPTY>' } else { $_.Name }
        operations = $_.Count
        percentage = [math]::Round(($_.Count / $totalUniverse) * 100, 2)
    }
} | Sort-Object operations -Descending

# تغطية surface_id في final_traces
$tracesSurfaceCoverage = $finalTraces | Group-Object surface_id | ForEach-Object {
    [PSCustomObject]@{
        surface_id = $_.Name
        operations = ($_.Group | Group-Object operation_id, method, path).Count
        total_rows = $_.Count
    }
} | Sort-Object operations -Descending

# مقارنة Universe vs Traces
$universeKeys = $universe | ForEach-Object {
    ("{0}|{1}" -f $_.http_method.ToUpper(), $_.path_or_route)
} | Sort-Object -Unique

$tracesKeys = $finalTraces | ForEach-Object {
    ("{0}|{1}" -f $_.method.ToUpper(), $_.path)
} | Sort-Object -Unique

$universeOnly = ($universeKeys | Where-Object { $tracesKeys -notcontains $_ }).Count
$tracesOnly = ($tracesKeys | Where-Object { $universeKeys -notcontains $_ }).Count
$common = ($universeKeys | Where-Object { $tracesKeys -contains $_ }).Count

# حساب معدل التغطية
$coverageRate = [math]::Round(($common / $universeKeys.Count) * 100, 2)

Write-Host ("`nمعدل التغطية: {0}%" -f $coverageRate)
Write-Host ("عمليات مشتركة: {0}" -f $common)
Write-Host ("في Universe فقط: {0}" -f $universeOnly)
Write-Host ("في Traces فقط: {0}" -f $tracesOnly)

# تحليل service_code coverage
$serviceCoverage = $universe | Group-Object service_code | ForEach-Object {
    $service = $_.Name
    $total = $_.Count
    $withSurface = $_.Group | Where-Object { -not [string]::IsNullOrWhiteSpace($_.surface_id) }
    $surfaceCoverage = [math]::Round(($withSurface.Count / $total) * 100, 2)

    [PSCustomObject]@{
        service_code = $service
        total_operations = $total
        with_surface_id = $withSurface.Count
        surface_coverage_percent = $surfaceCoverage
    }
} | Sort-Object surface_coverage_percent

# تحليل الأسطح الأكثر استخداماً
$topSurfaces = $tracesSurfaceCoverage | Select-Object -First 10

# كتابة التقارير
$surfaceCoveragePath = Join-Path $reportDir "wave_20_surface_coverage_universe.csv"
$tracesSurfacePath = Join-Path $reportDir "wave_20_surface_coverage_traces.csv"
$serviceCoveragePath = Join-Path $reportDir "wave_20_service_coverage.csv"
$finalReportPath = Join-Path $reportDir "wave_20_final_coverage_report.txt"

$surfaceCoverage | Export-Csv $surfaceCoveragePath -NoTypeInformation -Encoding UTF8
$tracesSurfaceCoverage | Export-Csv $tracesSurfacePath -NoTypeInformation -Encoding UTF8
$serviceCoverage | Export-Csv $serviceCoveragePath -NoTypeInformation -Encoding UTF8

# التقرير النهائي
$finalReport = @"
تقرير التغطية النهائية - Wave 20
================================

الإحصائيات العامة:
------------------
إجمالي عمليات Universe: $totalUniverse
عمليات فريدة في final_traces: $totalTraces
عمليات في Master OAS: $totalOas

معدل التغطية: $coverageRate%
عمليات مشتركة: $common
في Universe فقط: $universeOnly
في Traces فقط: $tracesOnly

تغطية الأسطح في Universe:
-------------------------
$($surfaceCoverage | Select-Object -First 5 | ForEach-Object {
    "  - $($_.surface_id): $($_.operations) عملية ($($_.percentage)%)"
})

تغطية الأسطح في final_traces:
-----------------------------
$($topSurfaces | ForEach-Object {
    "  - $($_.surface_id): $($_.operations) عملية فريدة"
})

تغطية الخدمات:
---------------
أفضل 5 خدمات:
$($serviceCoverage | Where-Object { $_.surface_coverage_percent -gt 0 } | Sort-Object surface_coverage_percent -Descending | Select-Object -First 5 | ForEach-Object {
    "  - $($_.service_code): $($_.surface_coverage_percent)% تغطية ($($_.with_surface_id)/$($_.total_operations))"
})

أسوأ 5 خدمات:
$($serviceCoverage | Sort-Object surface_coverage_percent | Select-Object -First 5 | ForEach-Object {
    "  - $($_.service_code): $($_.surface_coverage_percent)% تغطية ($($_.with_surface_id)/$($_.total_operations))"
})

التقييم النهائي:
---------------
$(
    if ($coverageRate -ge 95) {
        "✅ تغطية ممتازة (≥95%)"
    } elseif ($coverageRate -ge 90) {
        "⚠️ تغطية جيدة (90-95%)"
    } elseif ($coverageRate -ge 80) {
        "⚠️ تغطية مقبولة (80-90%)"
    } else {
        "❌ تغطية ضعيفة (<80%)"
    }
)

التوصيات:
---------
1. التركيز على إصلاح العمليات المتبقية في Universe فقط ($universeOnly عملية)
2. إكمال تغطية surface_id للخدمات ذات التغطية المنخفضة
3. التأكد من مزامنة final_traces مع Universe
4. مراجعة العمليات في Traces فقط للتأكد من ضرورتها
"@

$finalReport | Out-File $finalReportPath -Encoding UTF8

Write-Host "`nالتقارير المكتوبة:"
Write-Host "  $surfaceCoveragePath"
Write-Host "  $tracesSurfacePath"
Write-Host "  $serviceCoveragePath"
Write-Host "  $finalReportPath"

Write-Host "`n============================================================"
Write-Host "Wave 20: إكتمل التحليل النهائي"
Write-Host "============================================================"
