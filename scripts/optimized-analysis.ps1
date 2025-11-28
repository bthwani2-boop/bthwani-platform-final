param(
    [string]$RepoRoot = "$(Split-Path $PSCommandPath -Parent | Split-Path -Parent)"
)

# Import performance systems
$cacheSystemPath = Join-Path $PSScriptRoot "cache-system.ps1"
$perfMonitorPath = Join-Path $PSScriptRoot "performance-monitor.ps1"

if (Test-Path $cacheSystemPath) { . $cacheSystemPath }
if (Test-Path $perfMonitorPath) { . $perfMonitorPath }

Write-Host "============================================================"
Write-Host "  Optimized Analysis Suite (Phase 5 Enhanced)"
Write-Host "  RepoRoot : $RepoRoot"
Write-Host "  Time     : $(Get-Date)"
Write-Host "============================================================`n"

Start-PerformanceTimer "Optimized Analysis"

# Load data using cache
Start-PerformanceTimer "Data Loading"
$universe = Get-UniverseData
$traces = Get-TracesData
$oas = Get-OasData
Stop-PerformanceTimer ("Loaded {0} universe, {1} traces, {2} OAS operations" -f $universe.Count, $traces.Count, $oas.Count)

# Quick consistency check
Start-PerformanceTimer "Consistency Check"
$duplicateOps = $traces | Group-Object operation_id, surface_id | Where-Object { $_.Count -gt 1 } | Measure-Object | Select-Object -ExpandProperty Count
$invalidSurfaces = $traces | Where-Object {
    $validSurfaces = @("app-user", "app-partner", "app-captain", "app-field", "website", "webapp", "portal-partner", "DASH-ADMIN", "DASH-FIN", "DASH-GOV-PLATFORM", "DASH-MKT", "DASH-OPS", "DASH-TECH-XP", "DASH-PARTNER", "DASH-PRODUCTS", "DASH-SERVICES", "DASH-SUPPORT", "DASH-HR", "DASH-FLEET", "DASH-BI", "DASH-DATA", "DASH-OBSERVABILITY", "DASH-PLATFORM")
    [string]::IsNullOrWhiteSpace($_.surface_id) -or $validSurfaces -notcontains $_.surface_id
} | Measure-Object | Select-Object -ExpandProperty Count
Stop-PerformanceTimer ("Found {0} duplicates, {1} invalid surfaces" -f $duplicateOps, $invalidSurfaces)

# Coverage analysis
Start-PerformanceTimer "Coverage Analysis"
$universeKeys = $universe | ForEach-Object { "{0}|{1}" -f $_.http_method.ToUpper(), $_.path_or_route } | Sort-Object -Unique
$tracesKeys = $traces | ForEach-Object { "{0}|{1}" -f $_.method.ToUpper(), $_.path } | Sort-Object -Unique
$common = ($universeKeys | Where-Object { $tracesKeys -contains $_ }).Count
$coverageRate = [math]::Round(($common / $universeKeys.Count) * 100, 2)
Stop-PerformanceTimer ("Coverage: {0}%" -f $coverageRate)

Write-Host "Analysis Results:"
Write-Host ("  Universe operations: {0}" -f $universe.Count)
Write-Host ("  Trace operations: {0}" -f $traces.Count)
Write-Host ("  OAS operations: {0}" -f $oas.Count)
Write-Host ("  Coverage rate: {0}%" -f $coverageRate)
Write-Host ("  Duplicates found: {0}" -f $duplicateOps)
Write-Host ("  Invalid surfaces: {0}" -f $invalidSurfaces)

Stop-PerformanceTimer "Complete analysis"

Write-Host "`n============================================================"
Write-Host "Optimized Analysis - COMPLETED!"
Write-Host "============================================================"
