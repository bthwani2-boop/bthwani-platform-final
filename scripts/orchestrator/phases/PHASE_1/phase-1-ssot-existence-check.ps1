#!/usr/bin/env pwsh
<#
    phase-1-ssot-existence-check.ps1
    PHASE_1 SSOT Basic Existence Check Script
    
    Purpose: Check basic SSOT files existence (even if incomplete)
    Mode: APPLY
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot
)

if (-not $RepoRoot) {
    $ScriptDir = Split-Path -Parent $PSScriptRoot
    $RepoRoot = (Resolve-Path (Join-Path $ScriptDir ".." ".." "..")).Path
}

$RegistryRoot = Join-Path $RepoRoot "registry"
$ReportsDir = Join-Path $RegistryRoot "orchestrator" "reports"
$ContractsDir = Join-Path $RepoRoot "contracts"
$ArtifactsDir = Join-Path $RepoRoot "artifacts"

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 📋 PHASE_1: SSOT Basic Existence Check - APPLY MODE" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""

$results = @{
    phase = "PHASE_1_REALITY_SCAN"
    task = "Task_1.7_SSOT_Existence_Check"
    executedAt = (Get-Date).ToString("o")
    microTasks = @{}
    ssotFiles = @{}
    overallStatus = "UNKNOWN"
}

# MT-7.1.1.1: Check Master_OpenAPI.yaml existence
Write-Host "MT-7.1.1.1: Check Master_OpenAPI.yaml Existence" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$masterOpenApiPaths = @(
    (Join-Path $RegistryRoot "master" "Master_OpenAPI.yaml"),
    (Join-Path $ContractsDir "master" "Master_OpenAPI.yaml"),
    (Join-Path $ArtifactsDir "final-build" "Master_OpenAPI.yaml")
)

$masterOpenApiFound = $false
$masterOpenApiLocation = $null
foreach ($path in $masterOpenApiPaths) {
    if (Test-Path $path) {
        $masterOpenApiFound = $true
        $masterOpenApiLocation = $path
        $fileInfo = Get-Item $path
        Write-Host "  ✅ Found at: $path" -ForegroundColor Green
        Write-Host "  Size: $([Math]::Round($fileInfo.Length / 1KB, 2)) KB" -ForegroundColor Gray
        break
    }
}

if (-not $masterOpenApiFound) {
    Write-Host "  ❌ Not found in any expected location" -ForegroundColor Red
}

$results.ssotFiles.Master_OpenAPI = @{
    exists = $masterOpenApiFound
    location = $masterOpenApiLocation
    expectedLocations = $masterOpenApiPaths
}
$results.microTasks["MT-7.1.1.1"] = @{
    status = if ($masterOpenApiFound) { "PASS" } else { "FAIL" }
    found = $masterOpenApiFound
    location = $masterOpenApiLocation
}

# MT-7.1.1.2: Check Master_OPERATIONS_UNIVERSE.csv existence
Write-Host ""
Write-Host "MT-7.1.1.2: Check Master_OPERATIONS_UNIVERSE.csv Existence" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$operationsUniversePath = Join-Path $RegistryRoot "master" "Master_OPERATIONS_UNIVERSE.csv"
$operationsUniverseExists = Test-Path $operationsUniversePath

if ($operationsUniverseExists) {
    $fileInfo = Get-Item $operationsUniversePath
    Write-Host "  ✅ Found at: $operationsUniversePath" -ForegroundColor Green
    Write-Host "  Size: $([Math]::Round($fileInfo.Length / 1KB, 2)) KB" -ForegroundColor Gray
} else {
    Write-Host "  ❌ Not found at: $operationsUniversePath" -ForegroundColor Red
}

$results.ssotFiles.Master_OPERATIONS_UNIVERSE = @{
    exists = $operationsUniverseExists
    location = if ($operationsUniverseExists) { $operationsUniversePath } else { $null }
    expectedLocation = $operationsUniversePath
}
$results.microTasks["MT-7.1.1.2"] = @{
    status = if ($operationsUniverseExists) { "PASS" } else { "FAIL" }
    found = $operationsUniverseExists
    location = if ($operationsUniverseExists) { $operationsUniversePath } else { $null }
}

# MT-7.1.1.3: Check Master_SCREENS_CATALOG.csv existence
Write-Host ""
Write-Host "MT-7.1.1.3: Check Master_SCREENS_CATALOG.csv Existence" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$screensCatalogPaths = @(
    (Join-Path $RegistryRoot "master" "Master_SCREENS_CATALOG.csv"),
    (Join-Path $ContractsDir "ui" "Master_SCREENS_CATALOG.csv"),
    (Join-Path $ArtifactsDir "final-build" "registry" "Master_SCREENS_CATALOG.csv")
)

$screensCatalogFound = $false
$screensCatalogLocation = $null
foreach ($path in $screensCatalogPaths) {
    if (Test-Path $path) {
        $screensCatalogFound = $true
        $screensCatalogLocation = $path
        $fileInfo = Get-Item $path
        Write-Host "  ✅ Found at: $path" -ForegroundColor Green
        Write-Host "  Size: $([Math]::Round($fileInfo.Length / 1KB, 2)) KB" -ForegroundColor Gray
        break
    }
}

if (-not $screensCatalogFound) {
    Write-Host "  ❌ Not found in any expected location" -ForegroundColor Red
}

$results.ssotFiles.Master_SCREENS_CATALOG = @{
    exists = $screensCatalogFound
    location = $screensCatalogLocation
    expectedLocations = $screensCatalogPaths
}
$results.microTasks["MT-7.1.1.3"] = @{
    status = if ($screensCatalogFound) { "PASS" } else { "FAIL" }
    found = $screensCatalogFound
    location = $screensCatalogLocation
}

# MT-7.1.1.4: Check Master_TRACEABILITY.csv existence
Write-Host ""
Write-Host "MT-7.1.1.4: Check Master_TRACEABILITY.csv Existence" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$traceabilityPath = Join-Path $RegistryRoot "master" "Master_TRACEABILITY.csv"
$traceabilityExists = Test-Path $traceabilityPath

if ($traceabilityExists) {
    $fileInfo = Get-Item $traceabilityPath
    Write-Host "  ✅ Found at: $traceabilityPath" -ForegroundColor Green
    Write-Host "  Size: $([Math]::Round($fileInfo.Length / 1KB, 2)) KB" -ForegroundColor Gray
} else {
    Write-Host "  ⚠️  Not found at: $traceabilityPath (documented as missing)" -ForegroundColor Yellow
}

$results.ssotFiles.Master_TRACEABILITY = @{
    exists = $traceabilityExists
    location = if ($traceabilityExists) { $traceabilityPath } else { $null }
    expectedLocation = $traceabilityPath
    documentedAsMissing = -not $traceabilityExists
}
$results.microTasks["MT-7.1.1.4"] = @{
    status = if ($traceabilityExists) { "PASS" } else { "WARN" }
    found = $traceabilityExists
    location = if ($traceabilityExists) { $traceabilityPath } else { $null }
    documentedAsMissing = -not $traceabilityExists
}

# MT-7.1.2.1: Save SSOT existence report
Write-Host ""
Write-Host "MT-7.1.2.1: Save SSOT Existence Report" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$ssotReportPath = Join-Path $ReportsDir "phase-1-ssot-existence.json"
try {
    $results | ConvertTo-Json -Depth 10 | Out-File -FilePath $ssotReportPath -Encoding UTF8 -Force
    Write-Host "  ✅ SSOT existence report saved" -ForegroundColor Green
    Write-Host "  Path: $ssotReportPath" -ForegroundColor Cyan
    $results.microTasks["MT-7.1.2.1"] = @{
        status = "PASS"
        path = $ssotReportPath
    }
} catch {
    Write-Host "  ❌ Error: $_" -ForegroundColor Red
    $results.microTasks["MT-7.1.2.1"] = @{
        status = "FAIL"
        error = $_.ToString()
    }
}

# Determine overall status
$allPassed = $true
$warnings = 0
foreach ($mt in $results.microTasks.Values) {
    if ($mt.status -eq "FAIL") {
        $allPassed = $false
    } elseif ($mt.status -eq "WARN") {
        $warnings++
    }
}

$results.overallStatus = if ($allPassed) {
    if ($warnings -gt 0) { "PASS_WITH_WARNINGS" } else { "PASS" }
} else {
    "FAIL"
}

# Summary
$foundCount = 0
$totalCount = 4
if ($results.ssotFiles.Master_OpenAPI.exists) { $foundCount++ }
if ($results.ssotFiles.Master_OPERATIONS_UNIVERSE.exists) { $foundCount++ }
if ($results.ssotFiles.Master_SCREENS_CATALOG.exists) { $foundCount++ }
if ($results.ssotFiles.Master_TRACEABILITY.exists) { $foundCount++ }

# Final summary
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 📊 SSOT Existence Check Summary" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""
Write-Host "Overall Status: $($results.overallStatus)" -ForegroundColor $(if ($results.overallStatus -eq "PASS") { "Green" } elseif ($results.overallStatus -eq "PASS_WITH_WARNINGS") { "Yellow" } else { "Red" })
Write-Host "SSOT Files Found: $foundCount/$totalCount" -ForegroundColor Cyan
Write-Host ""
Write-Host "SSOT Files Status:" -ForegroundColor Yellow
Write-Host "  Master_OpenAPI.yaml: $(if ($results.ssotFiles.Master_OpenAPI.exists) { '✅ Found' } else { '❌ Missing' })" -ForegroundColor $(if ($results.ssotFiles.Master_OpenAPI.exists) { "Green" } else { "Red" })
Write-Host "  Master_OPERATIONS_UNIVERSE.csv: $(if ($results.ssotFiles.Master_OPERATIONS_UNIVERSE.exists) { '✅ Found' } else { '❌ Missing' })" -ForegroundColor $(if ($results.ssotFiles.Master_OPERATIONS_UNIVERSE.exists) { "Green" } else { "Red" })
Write-Host "  Master_SCREENS_CATALOG.csv: $(if ($results.ssotFiles.Master_SCREENS_CATALOG.exists) { '✅ Found' } else { '❌ Missing' })" -ForegroundColor $(if ($results.ssotFiles.Master_SCREENS_CATALOG.exists) { "Green" } else { "Red" })
Write-Host "  Master_TRACEABILITY.csv: $(if ($results.ssotFiles.Master_TRACEABILITY.exists) { '✅ Found' } else { '⚠️  Missing (documented)' })" -ForegroundColor $(if ($results.ssotFiles.Master_TRACEABILITY.exists) { "Green" } else { "Yellow" })
Write-Host ""
Write-Host "Report saved: $ssotReportPath" -ForegroundColor Cyan
Write-Host ""

if ($results.overallStatus -eq "PASS" -or $results.overallStatus -eq "PASS_WITH_WARNINGS") {
    Write-Host "✅ SSOT existence check completed!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "❌ SSOT existence check completed with errors." -ForegroundColor Red
    exit 1
}

