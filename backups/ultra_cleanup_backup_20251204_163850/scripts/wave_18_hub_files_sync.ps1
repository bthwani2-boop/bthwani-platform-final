param(
    [string]$RepoRoot = "$(Split-Path $PSCommandPath -Parent | Split-Path -Parent)"
)

Write-Host "============================================================"
Write-Host "  Wave 18: توحيد HUB files synchronization"
Write-Host "  RepoRoot : $RepoRoot"
Write-Host "  Time     : $(Get-Date)"
Write-Host "============================================================`n"

$reportDir = Join-Path $RepoRoot "reports"
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

# تحميل final_traces
$finalTracesPath = Join-Path $RepoRoot "final_traces.json"
$finalTraces = Get-Content $finalTracesPath -Raw | ConvertFrom-Json

Write-Host ("Loaded {0} rows from final_traces.json" -f $finalTraces.Count)

# تحليل HUB files
$dashboardsDir = Join-Path $RepoRoot "dashboards"
$hubFiles = @(
    @{ Path = "HUB_APP_USER_TRACEABILITY.csv"; Surface = "app-user" }
    @{ Path = "HUB_APP_PARTNER_TRACEABILITY.csv"; Surface = "app-partner" }
    @{ Path = "HUB_APP_CAPTAIN_TRACEABILITY.csv"; Surface = "app-captain" }
    @{ Path = "HUB_APP_FIELD_TRACEABILITY.csv"; Surface = "app-field" }
    @{ Path = "HUB_WEBSITE_TRACEABILITY.csv"; Surface = "website" }
    @{ Path = "HUB_WEBAPP_TRACEABILITY.csv"; Surface = "webapp" }
    @{ Path = "HUB_PORTAL_PARTNER_TRACEABILITY.csv"; Surface = "portal-partner" }
    @{ Path = "HUB_DASH_ADMIN_TRACEABILITY.csv"; Surface = "DASH-ADMIN" }
    @{ Path = "HUB_DASH_FINANCE_TRACEABILITY.csv"; Surface = "DASH-FIN" }
    @{ Path = "HUB_DASH_GOV_PLATFORM_TRACEABILITY.csv"; Surface = "DASH-GOV-PLATFORM" }
    @{ Path = "HUB_DASH_MARKETING_TRACEABILITY.csv"; Surface = "DASH-MKT" }
    @{ Path = "HUB_DASH_OPS_TRACEABILITY.csv"; Surface = "DASH-OPS" }
    @{ Path = "HUB_DASH_TECH_XP_TRACEABILITY.csv"; Surface = "DASH-TECH-XP" }
    @{ Path = "HUB_DASH_PARTNER_TRACEABILITY.csv"; Surface = "DASH-PARTNER" }
    @{ Path = "HUB_DASH_PRODUCTS_TRACEABILITY.csv"; Surface = "DASH-PRODUCTS" }
    @{ Path = "HUB_DASH_SERVICES_TRACEABILITY.csv"; Surface = "DASH-SERVICES" }
    @{ Path = "HUB_DASH_SUPPORT_TRACEABILITY.csv"; Surface = "DASH-SUPPORT" }
    @{ Path = "HUB_DASH_HR_TRACEABILITY.csv"; Surface = "DASH-HR" }
    @{ Path = "HUB_DASH_FLEET_TRACEABILITY.csv"; Surface = "DASH-FLEET" }
    @{ Path = "HUB_DASH_BI_TRACEABILITY.csv"; Surface = "DASH-BI" }
    @{ Path = "HUB_DASH_DATA_TRACEABILITY.csv"; Surface = "DASH-DATA" }
    @{ Path = "HUB_DASH_OBSERVABILITY_TRACEABILITY.csv"; Surface = "DASH-OBSERVABILITY" }
    @{ Path = "HUB_DASH_PLATFORM_TRACEABILITY.csv"; Surface = "DASH-PLATFORM" }
)

$hubAnalysis = @()

foreach ($hubFile in $hubFiles) {
    $filePath = Join-Path $dashboardsDir $hubFile.Path
    $surfaceId = $hubFile.Surface

    $exists = Test-Path $filePath
    $fileSize = if ($exists) { (Get-Item $filePath).Length } else { 0 }

    $csvData = @()
    if ($exists -and $fileSize -gt 0) {
        try {
            $csvData = Import-Csv $filePath -ErrorAction SilentlyContinue
        } catch {
            Write-Warning "Error reading $filePath : $($_.Exception.Message)"
        }
    }

    # مقارنة مع final_traces
    $tracesForSurface = $finalTraces | Where-Object { $_.surface_id -eq $surfaceId }
    $tracesCount = $tracesForSurface.Count
    $csvCount = $csvData.Count

    $syncStatus = switch {
        ($csvCount -eq 0 -and $tracesCount -gt 0) { 'EMPTY_CSV_NEEDS_GENERATION' }
        ($csvCount -gt 0 -and $tracesCount -eq 0) { 'CSV_HAS_DATA_NO_TRACES' }
        ($csvCount -ne $tracesCount) { 'COUNT_MISMATCH' }
        default { 'SYNCED' }
    }

    $hubAnalysis += [PSCustomObject]@{
        hub_file = $hubFile.Path
        surface_id = $surfaceId
        file_exists = $exists
        csv_rows = $csvCount
        traces_rows = $tracesCount
        sync_status = $syncStatus
        file_size_kb = [math]::Round($fileSize / 1KB, 2)
        action_needed = switch ($syncStatus) {
            'EMPTY_CSV_NEEDS_GENERATION' { 'Generate from final_traces' }
            'CSV_HAS_DATA_NO_TRACES' { 'Review CSV content' }
            'COUNT_MISMATCH' { 'Sync with final_traces' }
            'SYNCED' { 'No action needed' }
        }
    }
}

# إحصائيات
$emptyNeedingGen = $hubAnalysis | Where-Object { $_.sync_status -eq 'EMPTY_CSV_NEEDS_GENERATION' }
$mismatches = $hubAnalysis | Where-Object { $_.sync_status -eq 'COUNT_MISMATCH' }
$synced = $hubAnalysis | Where-Object { $_.sync_status -eq 'SYNCED' }

Write-Host "`nإحصائيات HUB files:"
Write-Host ("الملفات الموجودة: {0}" -f ($hubAnalysis | Where-Object { $_.file_exists }).Count)
Write-Host ("الملفات الفارغة تحتاج توليد: {0}" -f $emptyNeedingGen.Count)
Write-Host ("عدم التطابق في العد: {0}" -f $mismatches.Count)
Write-Host ("المزامنة صحيحة: {0}" -f $synced.Count)

# كتابة التقرير
$hubSyncReportPath = Join-Path $reportDir "wave_18_hub_files_sync_report.csv"
$hubAnalysis | Export-Csv $hubSyncReportPath -NoTypeInformation -Encoding UTF8

# خطة الإصلاح
$syncPlan = @()
$syncPlan += "خطة مزامنة HUB files"
$syncPlan += "======================"
$syncPlan += ""
$syncPlan += "الملفات الفارغة التي تحتاج توليد:"
foreach ($item in $emptyNeedingGen) {
    $syncPlan += "  - $($item.hub_file) ($($item.traces_rows) عملية)"
}
$syncPlan += ""
$syncPlan += "ملفات عدم التطابق:"
foreach ($item in $mismatches) {
    $syncPlan += "  - $($item.hub_file): CSV=$($item.csv_rows), Traces=$($item.traces_rows)"
}

$syncPlanPath = Join-Path $reportDir "wave_18_hub_sync_plan.txt"
$syncPlan | Out-File $syncPlanPath -Encoding UTF8

Write-Host "`nالتقارير المكتوبة:"
Write-Host "  $hubSyncReportPath"
Write-Host "  $syncPlanPath"

Write-Host "`n============================================================"
Write-Host "Wave 18: إكتمل التحليل"
Write-Host "============================================================"
