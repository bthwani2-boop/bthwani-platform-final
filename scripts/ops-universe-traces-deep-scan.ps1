param(
    [string]$RepoRoot = "$(Split-Path $PSCommandPath -Parent | Split-Path -Parent)"
)

Write-Host "============================================================"
Write-Host "  BThwani - Ops Universe & Traces Deep Scan (v2)"
Write-Host "  RepoRoot : $RepoRoot"
Write-Host "  Time     : $(Get-Date)"
Write-Host "============================================================`n"

$reportDir = Join-Path $RepoRoot "reports"
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

# ------------------------------------------------------------
# 1) تحديد مسارات الملفات
# ------------------------------------------------------------
$universeNormPath  = Join-Path $RepoRoot "registry\master\Master_OPERATIONS_UNIVERSE_normalized.csv"
$universePath      = Join-Path $RepoRoot "registry\master\Master_OPERATIONS_UNIVERSE.csv"
$masterOasPath     = Join-Path $RepoRoot "registry\master\Master_OAS_OPERATIONS.csv"
$allOasPath        = Join-Path $RepoRoot "all_openapi_operations.csv"
$controllerPath    = Join-Path $RepoRoot "all_controller_operations.csv"
$backendOnlyPath   = Join-Path $RepoRoot "backend_only_operations.csv"
$backendFixedPath  = Join-Path $RepoRoot "backend_only_for_trace_fixed.csv"
$universeOasPath   = Join-Path $RepoRoot "universe_operations_for_openapi.csv"
$exceptionalPath   = Join-Path $RepoRoot "exceptional_operations_to_add.csv"
$missingOasPath    = Join-Path $RepoRoot "missing_oas_operations.csv"
$finalTracesPath   = Join-Path $RepoRoot "final_traces.json"
$missingTracePath  = Join-Path $RepoRoot "missing_traceability.csv"
$backendAdditions  = Join-Path $RepoRoot "backend_trace_additions.csv"

# نفضّل normalized إن وجد، وإلا نرجع للأصلي
if (Test-Path $universeNormPath) {
    Write-Host "Using NORMALIZED universe:" -ForegroundColor Cyan
    Write-Host "  $universeNormPath"
    $universeMainPath = $universeNormPath
} elseif (Test-Path $universePath) {
    Write-Host "WARNING: normalized universe not found, using original:" -ForegroundColor Yellow
    Write-Host "  $universePath"
    $universeMainPath = $universePath
} else {
    Write-Host "ERROR: لا يوجد Master_OPERATIONS_UNIVERSE.csv (لا normalized ولا أصلي)." -ForegroundColor Red
    exit 1
}

$requiredFiles = @(
    $universeMainPath,
    $masterOasPath,
    $finalTracesPath
)

$missingRequired = $requiredFiles | Where-Object { -not (Test-Path $_) }
if ($missingRequired.Count -gt 0) {
    Write-Host "ERROR: الملفات التالية ضرورية وغير موجودة:" -ForegroundColor Red
    $missingRequired | ForEach-Object { Write-Host "  - $_" -ForegroundColor Red }
    exit 1
}

Write-Host "Loading CSV/JSON files..." -ForegroundColor Cyan

$universe      = Import-Csv $universeMainPath
$masterOas     = if (Test-Path $masterOasPath)    { Import-Csv $masterOasPath }    else { @() }
$allOas        = if (Test-Path $allOasPath)       { Import-Csv $allOasPath }       else { @() }
$controllers   = if (Test-Path $controllerPath)   { Import-Csv $controllerPath }   else { @() }
$backendOnly   = if (Test-Path $backendOnlyPath)  { Import-Csv $backendOnlyPath }  else { @() }
$backendFixed  = if (Test-Path $backendFixedPath) { Import-Csv $backendFixedPath } else { @() }
$universeOas   = if (Test-Path $universeOasPath)  { Import-Csv $universeOasPath }  else { @() }
$exceptional   = if (Test-Path $exceptionalPath)  { Import-Csv $exceptionalPath }  else { @() }
$missingOas    = if (Test-Path $missingOasPath)   { Import-Csv $missingOasPath }   else { @() }
$finalTraces   = Get-Content $finalTracesPath -Raw | ConvertFrom-Json
$missingTrace  = if (Test-Path $missingTracePath) { Import-Csv $missingTracePath } else { @() }
$backendAdd    = if (Test-Path $backendAdditions) { Import-Csv $backendAdditions } else { @() }

Write-Host "Loaded:"
Write-Host ("  Universe (main)        : {0}" -f $universe.Count)
Write-Host ("  Master_OAS            : {0}" -f $masterOas.Count)
Write-Host ("  All OpenAPI           : {0}" -f $allOas.Count)
Write-Host ("  Controller Ops        : {0}" -f $controllers.Count)
Write-Host ("  Backend-only          : {0}" -f $backendOnly.Count)
Write-Host ("  Backend-only fixed    : {0}" -f $backendFixed.Count)
Write-Host ("  Universe OAS mirror   : {0}" -f $universeOas.Count)
Write-Host ("  Exceptional to add    : {0}" -f $exceptional.Count)
Write-Host ("  Missing OAS           : {0}" -f $missingOas.Count)
Write-Host ("  Final traces (rows)   : {0}" -f $finalTraces.Count)
Write-Host ("  Missing trace (rows)  : {0}" -f $missingTrace.Count)
Write-Host ("  Backend additions      : {0}" -f $backendAdd.Count)
Write-Host "------------------------------------------------------------"

# ------------------------------------------------------------
# 2) ملخص الكون: service_code و surface_id و مصادر العمليات
# ------------------------------------------------------------
$universeSummaryPath = Join-Path $reportDir "ops_universe_summary.txt"
$unknownServicePath  = Join-Path $reportDir "ops_universe_unknown_service.csv"
$missingSurfacePath  = Join-Path $reportDir "ops_universe_missing_surface.csv"
$sourceStatsPath     = Join-Path $reportDir "ops_universe_source_stats.txt"

$serviceGroups = $universe | Group-Object service_code | Sort-Object Name
$surfaceGroups = $universe | Group-Object surface_id   | Sort-Object Name

$unknownService = $universe | Where-Object { [string]::IsNullOrWhiteSpace($_.service_code) -or $_.service_code -eq 'UNKNOWN' }
$missingSurface = $universe | Where-Object { [string]::IsNullOrWhiteSpace($_.surface_id) }

$fromOas       = $universe | Where-Object { $_.is_from_openapi -eq '1' }
$fromCodeOnly  = $universe | Where-Object { $_.is_from_code -eq '1' -and $_.is_from_ui -ne '1' }
$fromUiOnly    = $universe | Where-Object { $_.is_from_ui -eq '1' -and $_.is_from_code -ne '1' }
$fromCodeUi    = $universe | Where-Object { $_.is_from_code -eq '1' -and $_.is_from_ui -eq '1' }

"Universe Summary"                       | Out-File $universeSummaryPath -Encoding UTF8
"--------------------------------------" | Out-File $universeSummaryPath -Append
("Total operations : {0}" -f $universe.Count) | Out-File $universeSummaryPath -Append
"`nBy service_code:"                    | Out-File $universeSummaryPath -Append
$serviceGroups | ForEach-Object {
    ("  {0,-20} : {1}" -f $_.Name, $_.Count) | Out-File $universeSummaryPath -Append
}
"`nBy surface_id:"                      | Out-File $universeSummaryPath -Append
$surfaceGroups | ForEach-Object {
    $name = if ([string]::IsNullOrWhiteSpace($_.Name)) { "<EMPTY>" } else { $_.Name }
    ("  {0,-20} : {1}" -f $name, $_.Count) | Out-File $universeSummaryPath -Append
}

"Source Stats"                           | Out-File $sourceStatsPath -Encoding UTF8
"--------------------------------------" | Out-File $sourceStatsPath -Append
("from_openapi (is_from_openapi=1)  : {0}" -f $fromOas.Count)      | Out-File $sourceStatsPath -Append
("from_code_only (code=1, ui!=1)    : {0}" -f $fromCodeOnly.Count) | Out-File $sourceStatsPath -Append
("from_ui_only (ui=1, code!=1)      : {0}" -f $fromUiOnly.Count)   | Out-File $sourceStatsPath -Append
("from_code_ui (code=1, ui=1)       : {0}" -f $fromCodeUi.Count)   | Out-File $sourceStatsPath -Append

if ($unknownService.Count -gt 0) {
    $unknownService | Export-Csv $unknownServicePath -NoTypeInformation -Encoding UTF8
}
if ($missingSurface.Count -gt 0) {
    $missingSurface | Export-Csv $missingSurfacePath -NoTypeInformation -Encoding UTF8
}

Write-Host "Universe summary written to:"
Write-Host "  $universeSummaryPath"
Write-Host "  $sourceStatsPath"
Write-Host "  $unknownServicePath"
Write-Host "  $missingSurfacePath"
Write-Host "------------------------------------------------------------"

# ------------------------------------------------------------
# 3) final_traces: توزيع الأسطح وعدّ العمليات الفريدة
# ------------------------------------------------------------
$surfaceDistPath     = Join-Path $reportDir "traces_surface_distribution.csv"
$uniqueOpsPerSurface = Join-Path $reportDir "traces_unique_ops_per_surface.csv"

$traces = $finalTraces

$uniqueOps = $traces |
    Group-Object surface_id, operation_id, method, path |
    ForEach-Object {
        [PSCustomObject]@{
            surface_id   = $_.Group[0].surface_id
            operation_id = $_.Group[0].operation_id
            method       = $_.Group[0].method
            path         = $_.Group[0].path
        }
    }

$surfaceStats = $uniqueOps | Group-Object surface_id | Sort-Object Name
$surfaceStats | ForEach-Object {
    [PSCustomObject]@{
        surface_id = if ([string]::IsNullOrWhiteSpace($_.Name)) { "<EMPTY>" } else { $_.Name }
        unique_ops = $_.Count
    }
} | Export-Csv $surfaceDistPath -NoTypeInformation -Encoding UTF8

$uniqueOps | Export-Csv $uniqueOpsPerSurface -NoTypeInformation -Encoding UTF8

Write-Host "Traces surface distribution written to:"
Write-Host "  $surfaceDistPath"
Write-Host "  $uniqueOpsPerSurface"
Write-Host "------------------------------------------------------------"

# ------------------------------------------------------------
# 4) مقارنة Universe vs final_traces (تقريبية باستخدام method+path)
# ------------------------------------------------------------
$universeVsTracesMissingPath = Join-Path $reportDir "ops_universe_not_in_traces.csv"
$tracesNotInUniversePath     = Join-Path $reportDir "ops_traces_not_in_universe.csv"

$universeWithKey = $universe | ForEach-Object {
    [PSCustomObject]@{
        key          = ("{0}|{1}" -f $_.http_method, $_.path_or_route)
        service_code = $_.service_code
        http_method  = $_.http_method
        path_or_route= $_.path_or_route
        op_uid       = $_.op_uid
    }
}

$tracesWithKey = $uniqueOps | ForEach-Object {
    [PSCustomObject]@{
        key          = ("{0}|{1}" -f $_.method, $_.path)
        surface_id   = $_.surface_id
        operation_id = $_.operation_id
        method       = $_.method
        path         = $_.path
    }
}

$tracesKeySet = $tracesWithKey.key | Sort-Object -Unique
$universeNotInTraces = $universeWithKey | Where-Object { $tracesKeySet -notcontains $_.key }
$universeNotInTraces | Export-Csv $universeVsTracesMissingPath -NoTypeInformation -Encoding UTF8

$universeKeySet = $universeWithKey.key | Sort-Object -Unique
$tracesNotInUniverse = $tracesWithKey | Where-Object { $universeKeySet -notcontains $_.key }
$tracesNotInUniverse | Export-Csv $tracesNotInUniversePath -NoTypeInformation -Encoding UTF8

Write-Host "Universe vs Traces comparison written to:"
Write-Host "  $universeVsTracesMissingPath"
Write-Host "  $tracesNotInUniversePath"
Write-Host "------------------------------------------------------------"

# ------------------------------------------------------------
# 5) شاشات APP-USER الناقصة + backend additions
# ------------------------------------------------------------
$missingAppUserPath = Join-Path $reportDir "app_user_missing_traceability.csv"
$backendAddReport   = Join-Path $reportDir "backend_trace_additions_report.csv"

if ($missingTrace.Count -gt 0) {
    $missingTrace | Where-Object { $_.SurfaceId -like 'APP-USER*' } |
        Export-Csv $missingAppUserPath -NoTypeInformation -Encoding UTF8
}

if ($backendAdd.Count -gt 0) {
    $backendAdd | Export-Csv $backendAddReport -NoTypeInformation -Encoding UTF8
}

Write-Host "App-User missing traceability & backend additions written to:"
Write-Host "  $missingAppUserPath"
Write-Host "  $backendAddReport"
Write-Host "------------------------------------------------------------"

Write-Host "============================================================"
Write-Host "Deep scan completed. راجع ملفات التقارير داخل مجلد reports/."
Write-Host "============================================================"
