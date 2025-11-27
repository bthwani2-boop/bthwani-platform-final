$ErrorActionPreference = "Stop"

$RepoRoot  = (Resolve-Path "$PSScriptRoot\..").Path
$MasterDir = Join-Path $RepoRoot "registry\master-ops"

Write-Host "============================================================"
Write-Host "  BThwani - Inspect Master OPS Registry"
Write-Host "  RepoRoot  : $RepoRoot"
Write-Host "  MasterDir : $MasterDir"
Write-Host "  Time      : $(Get-Date)"
Write-Host "============================================================"

function Import-CsvSafe {
    param(
        [string]$Path
    )
    if (-not (Test-Path $Path)) {
        Write-Warning "File not found: $Path"
        return @()
    }
    return Import-Csv -Path $Path
}

# 1) تحميل الملفات
$pathOasOps      = Join-Path $MasterDir "Master_OAS_OPERATIONS.csv"
$pathScreens     = Join-Path $MasterDir "Master_SCREENS_CATALOG.csv"
$pathTrace       = Join-Path $MasterDir "Master_TRACEABILITY.csv"
$pathRuntimeVars = Join-Path $MasterDir "Master_RUNTIME_VARS_CATALOG.csv"

$rowsOas      = Import-CsvSafe $pathOasOps
$rowsScreens  = Import-CsvSafe $pathScreens
$rowsTrace    = Import-CsvSafe $pathTrace
$rowsRunVars  = Import-CsvSafe $pathRuntimeVars

Write-Host ""
Write-Host "------------------ COUNTS (GLOBAL) ------------------------"
Write-Host ("OAS Operations rows         : {0}" -f $rowsOas.Count)
Write-Host ("Screens Catalog rows        : {0}" -f $rowsScreens.Count)
Write-Host ("Traceability rows           : {0}" -f $rowsTrace.Count)
Write-Host ("Runtime Vars rows           : {0}" -f $rowsRunVars.Count)

# 2) إحصائيات العمليات (حسب service_code إن وُجد)
if ($rowsOas.Count -gt 0) {
    $colService = "service_code"
    $colPath    = "path"
    $colMethod  = "method"
    $colOpId    = "operation_id"

    $hasService = $rowsOas[0].PSObject.Properties.Name -contains $colService

    Write-Host ""
    Write-Host "------------------ OAS OPERATIONS DETAIL ------------------"

    # عدد العمليات المميّزة (path+method أو operation_id)
    if ($rowsOas[0].PSObject.Properties.Name -contains $colPath -and
        $rowsOas[0].PSObject.Properties.Name -contains $colMethod) {

        $distinctRoutes = $rowsOas | ForEach-Object {
            "{0} {1}" -f $_.$colMethod, $_.$colPath
        } | Sort-Object -Unique

        Write-Host ("Distinct routes (method+path) : {0}" -f $distinctRoutes.Count)
    }

    if ($rowsOas[0].PSObject.Properties.Name -contains $colOpId) {
        $distinctOps = $rowsOas | Select-Object -ExpandProperty $colOpId | Sort-Object -Unique
        Write-Host ("Distinct operation_ids        : {0}" -f $distinctOps.Count)
    }

    if ($hasService) {
        Write-Host ""
        Write-Host "Operations per service_code:"
        $rowsOas |
            Group-Object -Property $colService |
            Sort-Object -Property Count -Descending |
            ForEach-Object {
                "{0} : {1}" -f $_.Name, $_.Count
            } | Write-Host
    }
}

# 3) إحصائيات الشاشات (حسب surface_id/hub_id إن وجدت)
if ($rowsScreens.Count -gt 0) {
    Write-Host ""
    Write-Host "------------------ SCREENS CATALOG DETAIL -----------------"

    $hasSurface = $rowsScreens[0].PSObject.Properties.Name -contains "surface_id"
    $hasHub     = $rowsScreens[0].PSObject.Properties.Name -contains "hub_id"

    if ($hasSurface) {
        Write-Host "Screens per surface_id:"
        $rowsScreens |
            Group-Object -Property surface_id |
            Sort-Object -Property Count -Descending |
            ForEach-Object {
                "{0} : {1}" -f $_.Name, $_.Count
            } | Write-Host
    }

    if ($hasHub) {
        Write-Host ""
        Write-Host "Screens per hub_id:"
        $rowsScreens |
            Group-Object -Property hub_id |
            Sort-Object -Property Count -Descending |
            ForEach-Object {
                "{0} : {1}" -f $_.Name, $_.Count
            } | Write-Host
    }
}

# 4) إحصائيات Traceability (عمليات/شاشات لكل سطح/Hub)
if ($rowsTrace.Count -gt 0) {
    Write-Host ""
    Write-Host "------------------ TRACEABILITY DETAIL --------------------"

    $hasSurfaceTrace = $rowsTrace[0].PSObject.Properties.Name -contains "surface_id"
    $hasHubTrace     = $rowsTrace[0].PSObject.Properties.Name -contains "hub_id"

    if ($hasSurfaceTrace) {
        Write-Host "Trace rows per surface_id:"
        $rowsTrace |
            Group-Object -Property surface_id |
            Sort-Object -Property Count -Descending |
            ForEach-Object {
                "{0} : {1}" -f $_.Name, $_.Count
            } | Write-Host
    }

    if ($hasHubTrace) {
        Write-Host ""
        Write-Host "Trace rows per hub_id:"
        $rowsTrace |
            Group-Object -Property hub_id |
            Sort-Object -Property Count -Descending |
            ForEach-Object {
                "{0} : {1}" -f $_.Name, $_.Count
            } | Write-Host
    }
}

Write-Host ""
Write-Host "Inspect Master OPS Registry finished." -ForegroundColor Green
