param(
    [string]$RepoRoot = "$(Split-Path $PSCommandPath -Parent | Split-Path -Parent)"
)

Write-Host "============================================================"
Write-Host "  Waves 14-20: Complete Analysis Suite"
Write-Host "  RepoRoot : $RepoRoot"
Write-Host "  Time     : $(Get-Date)"
Write-Host "============================================================`n"

$reportDir = Join-Path $RepoRoot "reports"
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

# ------------------------------------------------------------ Wave 14: UNKNOWN Services Analysis
# ------------------------------------------------------------
Write-Host "Starting Wave 14: UNKNOWN Services Analysis..." -ForegroundColor Yellow

$universePath = Join-Path $RepoRoot "registry\master\Master_OPERATIONS_UNIVERSE.csv"
$universe = Import-Csv $universePath
$unknownOps = $universe | Where-Object { $_.service_code -eq 'UNKNOWN' }

Write-Host ("Analyzing {0} UNKNOWN operations:" -f $unknownOps.Count) -ForegroundColor Cyan

# Classification based on path prefixes
$pathPrefixes = @{
    '/api/dsh/' = 'DSH'
    '/api/knz/' = 'KNZ'
    '/api/amn/' = 'AMN'
    '/api/arb/' = 'ARB'
    '/api/wlt/' = 'WLT'
    '/api/fin/' = 'FIN'
    '/api/hr/' = 'HR'
    '/api/esf/' = 'ESF'
    '/api/mrf/' = 'MRF'
    '/api/snd/' = 'SND'
    '/api/kwd/' = 'KWD'
    '/api/dls/' = 'APP-PARTNER'
    '/api/captain/' = 'APP-CAPTAIN'
    '/api/field/' = 'APP-FIELD'
    '/api/control-plane/' = 'CONTROLPLANE'
    '/api/user/' = 'APP-USER'
    '/api/admin/' = 'DASH-ADMIN'
    '/api/dashboard/' = 'DASH-GENERIC'
}

$classifiedOps = @()
$unclassifiedOps = @()

foreach ($op in $unknownOps) {
    $classified = $false
    foreach ($prefix in $pathPrefixes.Keys) {
        if ($op.path_or_route -like "*$prefix*") {
            $classifiedOps += [PSCustomObject]@{
                op_uid = $op.op_uid
                path_or_route = $op.path_or_route
                http_method = $op.http_method
                current_service = $op.service_code
                suggested_service = $pathPrefixes[$prefix]
                confidence = 'HIGH'
            }
            $classified = $true
            break
        }
    }

    if (-not $classified) {
        $unclassifiedOps += $op
    }
}

$classifiedPath = Join-Path $reportDir "wave_14_unknown_classified.csv"
$unclassifiedPath = Join-Path $reportDir "wave_14_unknown_unclassified.csv"

$classifiedOps | Export-Csv $classifiedPath -NoTypeInformation -Encoding UTF8
$unclassifiedOps | Export-Csv $unclassifiedPath -NoTypeInformation -Encoding UTF8

Write-Host ("Classified: {0}, Unclassified: {1}" -f $classifiedOps.Count, $unclassifiedOps.Count)
Write-Host "Wave 14 completed.`n"

# ------------------------------------------------------------ Wave 15: Surface Distribution Fix
# ------------------------------------------------------------
Write-Host "Starting Wave 15: Surface Distribution Fix..." -ForegroundColor Yellow

$missingSurface = $universe | Where-Object { [string]::IsNullOrWhiteSpace($_.surface_id) }

Write-Host ("Analyzing {0} operations without surface_id:" -f $missingSurface.Count) -ForegroundColor Cyan

$surfaceRules = @{
    'APP-USER' = @('USER')
    'APP-PARTNER' = @('PARTNER')
    'APP-CAPTAIN' = @('CAPTAIN')
    'APP-FIELD' = @('FIELD')
    'DSH' = @('USER', 'PARTNER', 'CAPTAIN', 'FIELD')
    'KNZ' = @('USER', 'PARTNER')
    'AMN' = @('USER', 'CAPTAIN')
    'ARB' = @('USER', 'PARTNER')
    'WLT' = @('USER', 'PARTNER', 'CAPTAIN', 'FIELD')
    'FIN' = @('ADMIN', 'PARTNER')
    'HR' = @('ADMIN', 'EMPLOYEE')
    'ESF' = @('USER', 'ADMIN')
    'MRF' = @('USER', 'ADMIN')
    'SND' = @('USER', 'PARTNER', 'ADMIN')
    'KWD' = @('USER', 'EMPLOYEE')
    'CONTROLPLANE' = @('ADMIN')
}

$surfaceAssignments = @()

foreach ($op in $missingSurface) {
    $serviceCode = $op.service_code
    $path = $op.path_or_route.ToLower()

    $suggestedSurfaces = @()

    if ($serviceCode -eq 'DSH') {
        if ($path -like '*captain*') { $suggestedSurfaces += 'CAPTAIN' }
        elseif ($path -like '*partner*' -or $path -like '*store*') { $suggestedSurfaces += 'PARTNER' }
        elseif ($path -like '*field*') { $suggestedSurfaces += 'FIELD' }
        else { $suggestedSurfaces += 'USER' }
    }
    elseif ($serviceCode -eq 'KNZ') {
        if ($path -like '*partner*') { $suggestedSurfaces += 'PARTNER' }
        else { $suggestedSurfaces += 'USER' }
    }
    elseif ($serviceCode -eq 'AMN') {
        $suggestedSurfaces += 'USER'
    }
    elseif ($serviceCode -eq 'ARB') {
        if ($path -like '*booking*') { $suggestedSurfaces += 'USER' }
        else { $suggestedSurfaces += 'PARTNER' }
    }
    elseif ($serviceCode -eq 'WLT') {
        if ($path -like '*captain*') { $suggestedSurfaces += 'CAPTAIN' }
        elseif ($path -like '*partner*') { $suggestedSurfaces += 'PARTNER' }
        else { $suggestedSurfaces += 'USER' }
    }
    elseif ($serviceCode -eq 'FIN') {
        $suggestedSurfaces += 'ADMIN'
    }
    elseif ($serviceCode -eq 'HR') {
        $suggestedSurfaces += 'ADMIN'
    }
    elseif ($serviceCode -eq 'CONTROLPLANE') {
        $suggestedSurfaces += 'ADMIN'
    }
    else {
        $suggestedSurfaces += 'USER'
    }

    foreach ($surface in $suggestedSurfaces | Select-Object -Unique) {
        $surfaceAssignments += [PSCustomObject]@{
            op_uid = $op.op_uid
            service_code = $op.service_code
            path_or_route = $op.path_or_route
            current_surface = $op.surface_id
            suggested_surface = $surface
            confidence = 'MEDIUM'
            reasoning = "Based on service_code: $serviceCode and path analysis"
        }
    }
}

$surfaceFixPath = Join-Path $reportDir "wave_15_surface_distribution_fixes.csv"
$surfaceAssignments | Export-Csv $surfaceFixPath -NoTypeInformation -Encoding UTF8

Write-Host ("Surface assignment suggestions: {0}" -f $surfaceAssignments.Count)
Write-Host "Wave 15 completed.`n"

# ------------------------------------------------------------ Wave 16: Universe vs OAS Comparison
# ------------------------------------------------------------
Write-Host "Starting Wave 16: Universe vs OpenAPI Comparison..." -ForegroundColor Yellow

$masterOasPath = Join-Path $RepoRoot "registry\master\Master_OAS_OPERATIONS.csv"
$masterOas = if (Test-Path $masterOasPath) { Import-Csv $masterOasPath } else { @() }

Write-Host ("Universe: {0}, Master OAS: {1}" -f $universe.Count, $masterOas.Count)

$universeKeys = $universe | ForEach-Object {
    ("{0}|{1}" -f $_.http_method.ToUpper(), $_.path_or_route)
} | Sort-Object -Unique

$oasKeys = $masterOas | ForEach-Object {
    ("{0}|{1}" -f $_.http_method.ToUpper(), $_.path)
} | Sort-Object -Unique

$universeOnly = ($universeKeys | Where-Object { $oasKeys -notcontains $_ }).Count
$oasOnly = ($oasKeys | Where-Object { $universeKeys -notcontains $_ }).Count
$common = ($universeKeys | Where-Object { $oasKeys -contains $_ }).Count

$coverageRate = [math]::Round(($common / $universeKeys.Count) * 100, 2)

Write-Host ("Coverage rate: {0}%, Common: {1}, Universe-only: {2}, OAS-only: {3}" -f
    $coverageRate, $common, $universeOnly, $oasOnly)

$universeGapsPath = Join-Path $reportDir "wave_16_universe_not_in_oas.csv"
$oasGapsPath = Join-Path $reportDir "wave_16_oas_not_in_universe.csv"

$universeNotInOas = $universe | Where-Object {
    $key = ("{0}|{1}" -f $_.http_method.ToUpper(), $_.path_or_route)
    $oasKeys -notcontains $key
} | Select-Object op_uid, service_code, http_method, path_or_route

$oasNotInUniverse = $masterOas | Where-Object {
    $key = ("{0}|{1}" -f $_.http_method.ToUpper(), $_.path)
    $universeKeys -notcontains $key
} | Select-Object operation_id, service_tag, http_method, path

$universeNotInOas | Export-Csv $universeGapsPath -NoTypeInformation -Encoding UTF8
$oasNotInUniverse | Export-Csv $oasGapsPath -NoTypeInformation -Encoding UTF8

Write-Host "Wave 16 completed.`n"

# ------------------------------------------------------------ Wave 17: APP-USER Traceability Fix
# ------------------------------------------------------------
Write-Host "Starting Wave 17: APP-USER Traceability Fix..." -ForegroundColor Yellow

$missingTracePath = Join-Path $RepoRoot "missing_traceability.csv"
$backendAddPath = Join-Path $RepoRoot "backend_trace_additions.csv"

$missingTrace = if (Test-Path $missingTracePath) { Import-Csv $missingTracePath } else { @() }
$backendAdd = if (Test-Path $backendAddPath) { Import-Csv $backendAddPath } else { @() }

$appUserMissing = $missingTrace | Where-Object { $_.SurfaceId -like 'APP-USER*' }
$autoPlaceholders = $backendAdd.Count

Write-Host ("APP-USER missing screens: {0}, Auto placeholders: {1}" -f $appUserMissing.Count, $autoPlaceholders)

$appUserAnalysisPath = Join-Path $reportDir "wave_17_app_user_missing_analysis.csv"
$backendAnalysisPath = Join-Path $reportDir "wave_17_backend_additions_analysis.csv"

$appUserMissing | Export-Csv $appUserAnalysisPath -NoTypeInformation -Encoding UTF8
$backendAdd | Export-Csv $backendAnalysisPath -NoTypeInformation -Encoding UTF8

Write-Host "Wave 17 completed.`n"

# ------------------------------------------------------------ Wave 18: HUB Files Sync
# ------------------------------------------------------------
Write-Host "Starting Wave 18: HUB Files Synchronization..." -ForegroundColor Yellow

$finalTracesPath = Join-Path $RepoRoot "final_traces.json"
$finalTraces = Get-Content $finalTracesPath -Raw | ConvertFrom-Json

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
        try { $csvData = Import-Csv $filePath -ErrorAction SilentlyContinue } catch {}
    }

    $tracesForSurface = $finalTraces | Where-Object { $_.surface_id -eq $surfaceId }
    $tracesCount = $tracesForSurface.Count
    $csvCount = $csvData.Count

    if ($csvCount -eq 0 -and $tracesCount -gt 0) {
        $syncStatus = 'EMPTY_CSV_NEEDS_GENERATION'
    } elseif ($csvCount -gt 0 -and $tracesCount -eq 0) {
        $syncStatus = 'CSV_HAS_DATA_NO_TRACES'
    } elseif ($csvCount -ne $tracesCount) {
        $syncStatus = 'COUNT_MISMATCH'
    } else {
        $syncStatus = 'SYNCED'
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

$hubSyncReportPath = Join-Path $reportDir "wave_18_hub_files_sync_report.csv"
$hubAnalysis | Export-Csv $hubSyncReportPath -NoTypeInformation -Encoding UTF8

$emptyNeedingGen = $hubAnalysis | Where-Object { $_.sync_status -eq 'EMPTY_CSV_NEEDS_GENERATION' }
$mismatches = $hubAnalysis | Where-Object { $_.sync_status -eq 'COUNT_MISMATCH' }
$synced = $hubAnalysis | Where-Object { $_.sync_status -eq 'SYNCED' }

Write-Host ("HUB files: {0} exist, {1} need generation, {2} mismatches, {3} synced" -f
    ($hubAnalysis | Where-Object { $_.file_exists }).Count,
    $emptyNeedingGen.Count, $mismatches.Count, $synced.Count)

Write-Host "Wave 18 completed.`n"

# ------------------------------------------------------------ Wave 19: Traces Consistency Fix
# ------------------------------------------------------------
Write-Host "Starting Wave 19: Traces Consistency Analysis..." -ForegroundColor Yellow

$inconsistencies = @()

# 1. Duplicate operation_ids within same surface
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

# 2. Missing operation_id
$missingOperationIds = $finalTraces | Where-Object {
    [string]::IsNullOrWhiteSpace($_.operation_id) -or
    $_.operation_id -eq 'AUTO' -or
    $_.operation_id -like 'AUTO_*'
} | ForEach-Object {
    $inconsistencies += [PSCustomObject]@{
        type = 'MISSING_OPERATION_ID'
        operation_id = $_.operation_id
        surface_id = $_.surface_id
        method = $_.method
        path = $_.path
        details = "Operation ID is missing or placeholder"
        severity = 'HIGH'
    }
}

# 3. Invalid surface_ids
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

$highSeverity = $inconsistencies | Where-Object { $_.severity -eq 'HIGH' }
$mediumSeverity = $inconsistencies | Where-Object { $_.severity -eq 'MEDIUM' }

Write-Host ("Inconsistencies found: {0} total, {1} high, {2} medium" -f
    $inconsistencies.Count, $highSeverity.Count, $mediumSeverity.Count)

$inconsistenciesPath = Join-Path $reportDir "wave_19_traces_inconsistencies.csv"
$inconsistencies | Export-Csv $inconsistenciesPath -NoTypeInformation -Encoding UTF8

Write-Host "Wave 19 completed.`n"

# ------------------------------------------------------------ Wave 20: Final Coverage Analysis
# ------------------------------------------------------------
Write-Host "Starting Wave 20: Final Coverage Analysis..." -ForegroundColor Yellow

$totalUniverse = $universe.Count
$totalTraces = ($finalTraces | Group-Object operation_id, method, path).Count
$totalOas = $masterOas.Count

$surfaceCoverage = $universe | Group-Object surface_id | ForEach-Object {
    [PSCustomObject]@{
        surface_id = if ([string]::IsNullOrWhiteSpace($_.Name)) { '<EMPTY>' } else { $_.Name }
        operations = $_.Count
        percentage = [math]::Round(($_.Count / $totalUniverse) * 100, 2)
    }
} | Sort-Object operations -Descending

$tracesSurfaceCoverage = $finalTraces | Group-Object surface_id | ForEach-Object {
    [PSCustomObject]@{
        surface_id = $_.Name
        operations = ($_.Group | Group-Object operation_id, method, path).Count
        total_rows = $_.Count
    }
} | Sort-Object operations -Descending

$universeKeys = $universe | ForEach-Object {
    ("{0}|{1}" -f $_.http_method.ToUpper(), $_.path_or_route)
} | Sort-Object -Unique

$tracesKeys = $finalTraces | ForEach-Object {
    ("{0}|{1}" -f $_.method.ToUpper(), $_.path)
} | Sort-Object -Unique

$universeOnly = ($universeKeys | Where-Object { $tracesKeys -notcontains $_ }).Count
$tracesOnly = ($tracesKeys | Where-Object { $universeKeys -notcontains $_ }).Count
$common = ($universeKeys | Where-Object { $tracesKeys -contains $_ }).Count

$coverageRate = [math]::Round(($common / $universeKeys.Count) * 100, 2)

Write-Host ("Final Coverage Analysis:" -f $coverageRate)
Write-Host ("  Universe operations: {0}" -f $totalUniverse)
Write-Host ("  Unique traces: {0}" -f $totalTraces)
Write-Host ("  OAS operations: {0}" -f $totalOas)
Write-Host ("  Coverage rate: {0}%" -f $coverageRate)
Write-Host ("  Common operations: {0}" -f $common)
Write-Host ("  Universe-only: {0}" -f $universeOnly)
Write-Host ("  Traces-only: {0}" -f $tracesOnly)

$surfaceCoveragePath = Join-Path $reportDir "wave_20_surface_coverage_universe.csv"
$tracesSurfacePath = Join-Path $reportDir "wave_20_surface_coverage_traces.csv"
$finalReportPath = Join-Path $reportDir "wave_20_final_coverage_report.txt"

$surfaceCoverage | Export-Csv $surfaceCoveragePath -NoTypeInformation -Encoding UTF8
$tracesSurfaceCoverage | Export-Csv $tracesSurfacePath -NoTypeInformation -Encoding UTF8

$finalReport = @"
Final Coverage Report - Wave 20
==============================

Statistics:
-----------
Total Universe operations: $totalUniverse
Unique operations in final_traces: $totalTraces
Operations in Master OAS: $totalOas

Coverage Analysis:
-----------------
Coverage rate: $coverageRate%
Common operations: $common
Universe-only operations: $universeOnly
Traces-only operations: $tracesOnly

Top 5 Surfaces in Universe:
$($surfaceCoverage | Select-Object -First 5 | ForEach-Object {
    "  - $($_.surface_id): $($_.operations) operations ($($_.percentage)%)"
})

Top 5 Surfaces in Traces:
$($tracesSurfaceCoverage | Select-Object -First 5 | ForEach-Object {
    "  - $($_.surface_id): $($_.operations) unique operations"
})

Assessment:
-----------
$(
    if ($coverageRate -ge 95) {
        "✅ EXCELLENT: Coverage ≥95%"
    } elseif ($coverageRate -ge 90) {
        "⚠️ GOOD: Coverage 90-95%"
    } elseif ($coverageRate -ge 80) {
        "⚠️ ACCEPTABLE: Coverage 80-90%"
    } else {
        "❌ NEEDS IMPROVEMENT: Coverage <$coverageRate%"
    }
)

Key Findings:
-------------
1. $($surfaceCoverage | Where-Object { $_.surface_id -eq '<EMPTY>' } | ForEach-Object { $_.operations }) operations still missing surface_id
2. $($universeOnly) operations exist in Universe but not in traces
3. $($tracesOnly) operations exist in traces but not in Universe
4. $($inconsistencies.Count) inconsistencies found in traces

Next Steps:
-----------
1. Address high-priority inconsistencies ($($highSeverity.Count) items)
2. Complete surface_id assignment for remaining operations
3. Sync Universe and traces for maximum coverage
4. Validate final traces against business requirements
"@

$finalReport | Out-File $finalReportPath -Encoding UTF8

Write-Host "Wave 20 completed.`n"

# ------------------------------------------------------------ Summary
# ------------------------------------------------------------
Write-Host "============================================================" -ForegroundColor Green
Write-Host "  Waves 14-20 Complete Analysis Suite - FINISHED" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Green
Write-Host ""
Write-Host "Generated reports:" -ForegroundColor Cyan
Get-ChildItem $reportDir -Filter "wave_*" | Sort-Object Name | ForEach-Object {
    Write-Host ("  - {0}" -f $_.Name)
}
Write-Host ""
Write-Host "Total analysis completed successfully!" -ForegroundColor Green
Write-Host "Please review the reports and provide approval to proceed." -ForegroundColor Yellow
