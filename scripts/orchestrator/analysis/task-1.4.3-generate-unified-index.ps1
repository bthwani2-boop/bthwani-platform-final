# Task 1.4.3: Generate Unified Index
# APPLY MODE - Complete all steps

param(
    [string]$RepoRoot = (Get-Location).Path
)

$ErrorActionPreference = "Stop"

# Paths
$ReportsDir = Join-Path $RepoRoot "registry\orchestrator\reports"
$SSOTDir = Join-Path $RepoRoot "registry\master"

Write-Host "=== Task 1.4.3: Generate Unified Index ===" -ForegroundColor Cyan
Write-Host ""

# ============================================================================
# Step 1.4.3.1: Load All Discovery Reports
# ============================================================================

Write-Host "Step 1.4.3.1: Loading all discovery reports..." -ForegroundColor Yellow

# Load OpenAPI operations
$openApiOps = Import-Csv (Join-Path $SSOTDir "Master_OPERATIONS_UNIVERSE_normalized.csv")
Write-Host "  ✅ Loaded $($openApiOps.Count) OpenAPI operations" -ForegroundColor Green

# Load Backend controllers
$backendControllersReport = Get-Content (Join-Path $ReportsDir "backend-controllers-discovery.json") -Raw | ConvertFrom-Json
$backendControllers = $backendControllersReport.controllers
Write-Host "  ✅ Loaded $($backendControllers.Count) Backend controllers" -ForegroundColor Green

# Load Backend endpoints
$backendEndpointsReport = Get-Content (Join-Path $ReportsDir "backend-endpoints-discovery.json") -Raw | ConvertFrom-Json
$backendEndpoints = $backendEndpointsReport.endpoints
Write-Host "  ✅ Loaded $($backendEndpoints.Count) Backend endpoints" -ForegroundColor Green

# Load Mobile API calls
$mobileReport = Get-Content (Join-Path $ReportsDir "mobile-api-calls-discovery.json") -Raw | ConvertFrom-Json
$mobileCalls = $mobileReport.apiCalls
Write-Host "  ✅ Loaded $($mobileCalls.Count) Mobile API calls" -ForegroundColor Green

# Load Web API calls
$webReport = Get-Content (Join-Path $ReportsDir "web-api-calls-discovery.json") -Raw | ConvertFrom-Json
$webCalls = $webReport.apiCalls
Write-Host "  ✅ Loaded $($webCalls.Count) Web API calls" -ForegroundColor Green

# Load Mapping report
$mappingReport = Get-Content (Join-Path $ReportsDir "endpoint-openapi-mapping.json") -Raw | ConvertFrom-Json
Write-Host "  ✅ Loaded mapping report" -ForegroundColor Green

# Load Duplications report
$duplicationsReport = Get-Content (Join-Path $ReportsDir "duplications-report.json") -Raw | ConvertFrom-Json
Write-Host "  ✅ Loaded duplications report" -ForegroundColor Green

Write-Host ""

# ============================================================================
# Step 1.4.3.2: Normalize & Unify Data Structure
# ============================================================================

Write-Host "Step 1.4.3.2: Normalizing and unifying data structure..." -ForegroundColor Yellow

# Create unified operations list
$unifiedOperations = @{}

# Add OpenAPI operations
foreach ($op in $openApiOps) {
    $key = "$($op.path.ToLowerInvariant())|$($op.method)"
    if (-not $unifiedOperations.ContainsKey($key)) {
        $unifiedOperations[$key] = [PSCustomObject]@{
            id = "op_$($unifiedOperations.Count + 1)"
            operationId = $op.operationId
            path = $op.path
            pathLower = $op.path.ToLowerInvariant()
            method = $op.method
            service = $op.service
            sources = @("OpenAPI")
            metadata = @{
                sourceFile = $op.sourceFile
                normalized = $true
            }
        }
    } else {
        $unifiedOperations[$key].sources += "OpenAPI"
    }
}

# Add Backend endpoints
foreach ($ep in $backendEndpoints) {
    $key = "$($ep.pathLower)|$($ep.method)"
    if (-not $unifiedOperations.ContainsKey($key)) {
        $unifiedOperations[$key] = [PSCustomObject]@{
            id = "op_$($unifiedOperations.Count + 1)"
            operationId = $ep.operationId
            path = $ep.path
            pathLower = $ep.pathLower
            method = $ep.method
            service = $ep.serviceHint
            sources = @("Backend")
            metadata = @{
                sourceFile = $ep.sourceFile
                normalized = $ep.normalized
            }
        }
    } else {
        $unifiedOperations[$key].sources += "Backend"
        if ($ep.operationId -and $ep.operationId -ne "" -and $ep.operationId -ne "UNKNOWN") {
            if (-not $unifiedOperations[$key].operationId -or $unifiedOperations[$key].operationId -eq "UNKNOWN") {
                $unifiedOperations[$key].operationId = $ep.operationId
            }
        }
    }
}

# Add Mobile API calls
foreach ($call in $mobileCalls) {
    $key = "$($call.pathLower)|$($call.method)"
    if (-not $unifiedOperations.ContainsKey($key)) {
        $unifiedOperations[$key] = [PSCustomObject]@{
            id = "op_$($unifiedOperations.Count + 1)"
            operationId = $call.operationId
            path = $call.path
            pathLower = $call.pathLower
            method = $call.method
            service = $call.serviceHint
            sources = @("Frontend-Mobile")
            metadata = @{
                surface = $call.app
                sourceFile = $call.sourceFile
                normalized = $call.normalized
            }
        }
    } else {
        $unifiedOperations[$key].sources += "Frontend-Mobile"
        if ($call.operationId -and $call.operationId -ne "" -and $call.operationId -ne "UNKNOWN") {
            if (-not $unifiedOperations[$key].operationId -or $unifiedOperations[$key].operationId -eq "UNKNOWN") {
                $unifiedOperations[$key].operationId = $call.operationId
            }
        }
    }
}

# Add Web API calls
foreach ($call in $webCalls) {
    $key = "$($call.pathLower)|$($call.method)"
    if (-not $unifiedOperations.ContainsKey($key)) {
        $unifiedOperations[$key] = [PSCustomObject]@{
            id = "op_$($unifiedOperations.Count + 1)"
            operationId = $call.operationId
            path = $call.path
            pathLower = $call.pathLower
            method = $call.method
            service = $call.serviceHint
            sources = @("Frontend-Web")
            metadata = @{
                surface = $call.surface
                sourceFile = $call.sourceFile
                normalized = $call.normalized
            }
        }
    } else {
        $unifiedOperations[$key].sources += "Frontend-Web"
        if ($call.operationId -and $call.operationId -ne "" -and $call.operationId -ne "UNKNOWN") {
            if (-not $unifiedOperations[$key].operationId -or $unifiedOperations[$key].operationId -eq "UNKNOWN") {
                $unifiedOperations[$key].operationId = $call.operationId
            }
        }
    }
}

# Link operations using mapping report
$mappingLinks = @{}
foreach ($mapping in $mappingReport.backendMappings) {
    $key = "$($mapping.endpoint.pathLower)|$($mapping.endpoint.method)"
    if ($mapping.matched -and $mapping.openApiOperation) {
        if (-not $mappingLinks.ContainsKey($key)) {
            $mappingLinks[$key] = @{
                openApiOperationId = $mapping.openApiOperation.operationId
                matchType = $mapping.matchType
            }
        }
    }
}

foreach ($mapping in $mappingReport.frontendMappings) {
    $key = "$($mapping.call.pathLower)|$($mapping.call.method)"
    if ($mapping.matched -and $mapping.openApiOperation) {
        if (-not $mappingLinks.ContainsKey($key)) {
            $mappingLinks[$key] = @{
                openApiOperationId = $mapping.openApiOperation.operationId
                matchType = $mapping.matchType
            }
        }
    }
}

Write-Host "  ✅ Created $($unifiedOperations.Count) unified operations" -ForegroundColor Green
Write-Host ""

# ============================================================================
# Step 1.4.3.3: Create Service Index
# ============================================================================

Write-Host "Step 1.4.3.3: Creating service index..." -ForegroundColor Yellow

$serviceIndex = @{}

foreach ($op in $unifiedOperations.Values) {
    $service = $op.service
    if (-not $service -or $service -eq "") { $service = "UNKNOWN" }
    
    if (-not $serviceIndex.ContainsKey($service)) {
        $serviceIndex[$service] = @{
            operations = @()
            openApiOperations = 0
            backendEndpoints = 0
            frontendCalls = 0
            matched = 0
            missingInOpenApi = 0
            missingInBackend = 0
            duplicates = 0
        }
    }
    
    $serviceIndex[$service].operations += $op
    
    if ($op.sources -contains "OpenAPI") { $serviceIndex[$service].openApiOperations++ }
    if ($op.sources -contains "Backend") { $serviceIndex[$service].backendEndpoints++ }
    if ($op.sources -contains "Frontend-Mobile" -or $op.sources -contains "Frontend-Web") { $serviceIndex[$service].frontendCalls++ }
    
    if ($op.sources.Count -gt 1) { $serviceIndex[$service].matched++ }
    if (-not ($op.sources -contains "OpenAPI")) { $serviceIndex[$service].missingInOpenApi++ }
    if (-not ($op.sources -contains "Backend")) { $serviceIndex[$service].missingInBackend++ }
    if ($op.sources.Count -gt 1) {
        $hasDuplicates = ($op.sources | Group-Object | Where-Object { $_.Count -gt 1 }).Count -gt 0
        if ($hasDuplicates) { $serviceIndex[$service].duplicates++ }
    }
}

# Calculate totals for each service
foreach ($service in $serviceIndex.Keys) {
    $serviceIndex[$service].totalOperations = $serviceIndex[$service].operations.Count
}

Write-Host "  ✅ Indexed $($serviceIndex.Keys.Count) services" -ForegroundColor Green
Write-Host ""

# ============================================================================
# Step 1.4.3.4: Create Surface Index
# ============================================================================

Write-Host "Step 1.4.3.4: Creating surface index..." -ForegroundColor Yellow

$surfaceIndex = @{}

# Process Mobile surfaces
foreach ($call in $mobileCalls) {
    $surface = $call.app
    if (-not $surfaceIndex.ContainsKey($surface)) {
        $surfaceIndex[$surface] = @{
            totalCalls = 0
            matchedWithOpenApi = 0
            matchedWithBackend = 0
            missingInOpenApi = 0
            missingInBackend = 0
            byMethod = @{}
            byService = @{}
        }
    }
    $surfaceIndex[$surface].totalCalls++
    
    $method = $call.method
    if (-not $method -or $method -eq "") { $method = "UNKNOWN" }
    if (-not $surfaceIndex[$surface].byMethod.ContainsKey($method)) {
        $surfaceIndex[$surface].byMethod[$method] = 0
    }
    $surfaceIndex[$surface].byMethod[$method]++
    
    $service = $call.serviceHint
    if (-not $service -or $service -eq "") { $service = "UNKNOWN" }
    if (-not $surfaceIndex[$surface].byService.ContainsKey($service)) {
        $surfaceIndex[$surface].byService[$service] = 0
    }
    $surfaceIndex[$surface].byService[$service]++
}

# Process Web surfaces
foreach ($call in $webCalls) {
    $surface = $call.surface
    if (-not $surfaceIndex.ContainsKey($surface)) {
        $surfaceIndex[$surface] = @{
            totalCalls = 0
            matchedWithOpenApi = 0
            matchedWithBackend = 0
            missingInOpenApi = 0
            missingInBackend = 0
            byMethod = @{}
            byService = @{}
        }
    }
    $surfaceIndex[$surface].totalCalls++
    
    $method = $call.method
    if (-not $method -or $method -eq "") { $method = "UNKNOWN" }
    if (-not $surfaceIndex[$surface].byMethod.ContainsKey($method)) {
        $surfaceIndex[$surface].byMethod[$method] = 0
    }
    $surfaceIndex[$surface].byMethod[$method]++
    
    $service = $call.serviceHint
    if (-not $service -or $service -eq "") { $service = "UNKNOWN" }
    if (-not $surfaceIndex[$surface].byService.ContainsKey($service)) {
        $surfaceIndex[$surface].byService[$service] = 0
    }
    $surfaceIndex[$surface].byService[$service]++
}

# Calculate matches from mapping report
foreach ($mapping in $mappingReport.frontendMappings) {
    $surface = if ($mapping.source -eq "mobile") { $mapping.surface } else { $mapping.surface }
    if ($surfaceIndex.ContainsKey($surface)) {
        if ($mapping.matched -and $mapping.openApiOperation) {
            $surfaceIndex[$surface].matchedWithOpenApi++
        } else {
            $surfaceIndex[$surface].missingInOpenApi++
        }
        if ($mapping.backendMatched) {
            $surfaceIndex[$surface].matchedWithBackend++
        } else {
            $surfaceIndex[$surface].missingInBackend++
        }
    }
}

Write-Host "  ✅ Indexed $($surfaceIndex.Keys.Count) surfaces" -ForegroundColor Green
Write-Host ""

# ============================================================================
# Step 1.4.3.5: Create Dashboard Hub Index
# ============================================================================

Write-Host "Step 1.4.3.5: Creating dashboard hub index..." -ForegroundColor Yellow

$hubIndex = @{}

# Process Web calls to extract hubs
foreach ($call in $webCalls) {
    if ($call.surface -like "dash-*") {
        $hub = $call.surface
        if (-not $hubIndex.ContainsKey($hub)) {
            $hubIndex[$hub] = @{
                totalCalls = 0
                matchedWithOpenApi = 0
                matchedWithBackend = 0
                missingInOpenApi = 0
                missingInBackend = 0
                byMethod = @{}
                byService = @{}
            }
        }
        $hubIndex[$hub].totalCalls++
        
        $method = $call.method
        if (-not $method -or $method -eq "") { $method = "UNKNOWN" }
        if (-not $hubIndex[$hub].byMethod.ContainsKey($method)) {
            $hubIndex[$hub].byMethod[$method] = 0
        }
        $hubIndex[$hub].byMethod[$method]++
        
        $service = $call.serviceHint
        if (-not $service -or $service -eq "") { $service = "UNKNOWN" }
        if (-not $hubIndex[$hub].byService.ContainsKey($service)) {
            $hubIndex[$hub].byService[$service] = 0
        }
        $hubIndex[$hub].byService[$service]++
    }
}

# Calculate matches for hubs
foreach ($mapping in $mappingReport.frontendMappings) {
    if ($mapping.surface -like "dash-*") {
        $hub = $mapping.surface
        if ($hubIndex.ContainsKey($hub)) {
            if ($mapping.matched -and $mapping.openApiOperation) {
                $hubIndex[$hub].matchedWithOpenApi++
            } else {
                $hubIndex[$hub].missingInOpenApi++
            }
            if ($mapping.backendMatched) {
                $hubIndex[$hub].matchedWithBackend++
            } else {
                $hubIndex[$hub].missingInBackend++
            }
        }
    }
}

Write-Host "  ✅ Indexed $($hubIndex.Keys.Count) dashboard hubs" -ForegroundColor Green
Write-Host ""

# ============================================================================
# Step 1.4.3.6: Create Operation Universe Index
# ============================================================================

Write-Host "Step 1.4.3.6: Creating operation universe index..." -ForegroundColor Yellow

$universeOps = @($unifiedOperations.Values)
$fromOpenApi = ($universeOps | Where-Object { $_.sources -contains "OpenAPI" }).Count
$fromBackend = ($universeOps | Where-Object { $_.sources -contains "Backend" }).Count
$fromFrontend = ($universeOps | Where-Object { $_.sources -contains "Frontend-Mobile" -or $_.sources -contains "Frontend-Web" }).Count
$matched = ($universeOps | Where-Object { $_.sources.Count -gt 1 }).Count

$universeIndex = @{
    totalUniqueOperations = $universeOps.Count
    fromOpenApi = $fromOpenApi
    fromBackend = $fromBackend
    fromFrontend = $fromFrontend
    matched = $matched
    gaps = $mappingReport.statistics.backendUnmatched + $mappingReport.statistics.frontendUnmatched
    duplicates = $duplicationsReport.statistics.totalDuplicates
}

Write-Host "  ✅ Created universe index with $($universeIndex.totalUniqueOperations) unique operations" -ForegroundColor Green
Write-Host ""

# ============================================================================
# Step 1.4.3.7: Generate Comprehensive Statistics
# ============================================================================

Write-Host "Step 1.4.3.7: Generating comprehensive statistics..." -ForegroundColor Yellow

$statistics = @{
    overview = @{
        totalOpenApiOperations = $openApiOps.Count
        totalBackendEndpoints = $backendEndpoints.Count
        totalFrontendCalls = $mobileCalls.Count + $webCalls.Count
        totalUniqueOperations = $universeIndex.totalUniqueOperations
    }
    coverage = @{
        backendCoverage = if ($backendEndpoints.Count -gt 0) { 
            [math]::Round(($mappingReport.statistics.backendMatched / $backendEndpoints.Count) * 100, 2) 
        } else { 0 }
        frontendCoverage = if (($mobileCalls.Count + $webCalls.Count) -gt 0) { 
            [math]::Round(($mappingReport.statistics.frontendMatched / ($mobileCalls.Count + $webCalls.Count)) * 100, 2) 
        } else { 0 }
        overallCoverage = if ($universeIndex.totalUniqueOperations -gt 0) {
            [math]::Round(($matched / $universeIndex.totalUniqueOperations) * 100, 2)
        } else { 0 }
    }
    gaps = @{
        missingInOpenApi = @{
            backend = $mappingReport.statistics.backendUnmatched
            frontend = $mappingReport.statistics.frontendUnmatched
            total = $mappingReport.statistics.backendUnmatched + $mappingReport.statistics.frontendUnmatched
        }
        missingInBackend = @{
            openApi = $mappingReport.gaps.missingInBackend.openApi.total
            frontend = $mappingReport.gaps.missingInBackend.frontend.total
            total = $mappingReport.gaps.missingInBackend.openApi.total + $mappingReport.gaps.missingInBackend.frontend.total
        }
    }
    duplications = @{
        operationIds = $duplicationsReport.statistics.byType.operationIds
        paths = $duplicationsReport.statistics.byType.paths
        crossService = $duplicationsReport.statistics.byType.crossService
        crossSurface = $duplicationsReport.statistics.byType.crossSurface
        total = $duplicationsReport.statistics.totalDuplicates
    }
}

Write-Host "  ✅ Generated comprehensive statistics" -ForegroundColor Green
Write-Host ""

# ============================================================================
# Step 1.4.3.8: Generate Unified Report
# ============================================================================

Write-Host "Step 1.4.3.8: Generating unified report..." -ForegroundColor Yellow

$unifiedIndex = @{
    generatedAt = (Get-Date).ToUniversalTime().ToString("o")
    repoRoot = $RepoRoot
    version = "1.0.0"
    sources = @(
        "Master_OPERATIONS_UNIVERSE_normalized.csv",
        "backend-controllers-discovery.json",
        "backend-endpoints-discovery.json",
        "mobile-api-calls-discovery.json",
        "web-api-calls-discovery.json",
        "endpoint-openapi-mapping.json",
        "duplications-report.json"
    )
    index = @{
        byService = $serviceIndex
        bySurface = $surfaceIndex
        byHub = $hubIndex
        universe = $universeIndex
    }
    statistics = $statistics
}

# Save unified index
$indexPath = Join-Path $ReportsDir "phase1-unified-index.json"
$unifiedIndex | ConvertTo-Json -Depth 10 | Out-File -FilePath $indexPath -Encoding UTF8

Write-Host "  ✅ Unified index saved to: $indexPath" -ForegroundColor Green
Write-Host ""
Write-Host "=== Task 1.4.3 Complete ===" -ForegroundColor Cyan
Write-Host "  Total unique operations: $($universeIndex.totalUniqueOperations)" -ForegroundColor White
Write-Host "  Services indexed: $($serviceIndex.Keys.Count)" -ForegroundColor White
Write-Host "  Surfaces indexed: $($surfaceIndex.Keys.Count)" -ForegroundColor White
Write-Host "  Dashboard hubs indexed: $($hubIndex.Keys.Count)" -ForegroundColor White
Write-Host "  Backend coverage: $($statistics.coverage.backendCoverage)%" -ForegroundColor White
Write-Host "  Frontend coverage: $($statistics.coverage.frontendCoverage)%" -ForegroundColor White

