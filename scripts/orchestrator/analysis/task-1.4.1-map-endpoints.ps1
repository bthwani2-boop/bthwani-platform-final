# Task 1.4.1: Map Endpoints to OpenAPI
# APPLY MODE - Direct execution

param(
    [string]$RepoRoot = (Get-Location).Path
)

$ErrorActionPreference = "Stop"

# Paths
$ReportsDir = Join-Path $RepoRoot "registry\orchestrator\reports"
$SSOTDir = Join-Path $RepoRoot "registry\master"
$SSOTIndexPath = Join-Path $RepoRoot "registry\SSOT_INDEX.json"

Write-Host "=== Task 1.4.1: Map Endpoints to OpenAPI ===" -ForegroundColor Cyan
Write-Host ""

# ============================================================================
# Step 1: Load All Discovery Reports
# ============================================================================

Write-Host "Step 1: Loading all discovery reports..." -ForegroundColor Yellow

# Load OpenAPI operations
$openApiCsvPath = Join-Path $SSOTDir "Master_OPERATIONS_UNIVERSE_normalized.csv"
if (-not (Test-Path $openApiCsvPath)) {
    Write-Host "  ❌ Master_OPERATIONS_UNIVERSE_normalized.csv not found" -ForegroundColor Red
    exit 1
}
$openApiOps = Import-Csv $openApiCsvPath
Write-Host "  ✅ Loaded $($openApiOps.Count) OpenAPI operations" -ForegroundColor Green

# Load Backend endpoints
$backendEndpointsPath = Join-Path $ReportsDir "backend-endpoints-discovery.json"
if (-not (Test-Path $backendEndpointsPath)) {
    Write-Host "  ❌ backend-endpoints-discovery.json not found" -ForegroundColor Red
    exit 1
}
$backendReport = Get-Content $backendEndpointsPath -Raw | ConvertFrom-Json
$backendEndpoints = $backendReport.endpoints
Write-Host "  ✅ Loaded $($backendEndpoints.Count) backend endpoints" -ForegroundColor Green

# Load Mobile API calls
$mobileReportPath = Join-Path $ReportsDir "mobile-api-calls-discovery.json"
$mobileCalls = @()
if (Test-Path $mobileReportPath) {
    $mobileReport = Get-Content $mobileReportPath -Raw | ConvertFrom-Json
    $mobileCalls = $mobileReport.apiCalls
    Write-Host "  ✅ Loaded $($mobileCalls.Count) mobile API calls" -ForegroundColor Green
} else {
    Write-Host "  ⚠️  mobile-api-calls-discovery.json not found (skipping)" -ForegroundColor Yellow
}

# Load Web API calls
$webReportPath = Join-Path $ReportsDir "web-api-calls-discovery.json"
$webCalls = @()
if (Test-Path $webReportPath) {
    $webReport = Get-Content $webReportPath -Raw | ConvertFrom-Json
    $webCalls = $webReport.apiCalls
    Write-Host "  ✅ Loaded $($webCalls.Count) web API calls" -ForegroundColor Green
} else {
    Write-Host "  ⚠️  web-api-calls-discovery.json not found (skipping)" -ForegroundColor Yellow
}

# ============================================================================
# Step 2: Normalize All Paths for Matching
# ============================================================================

Write-Host ""
Write-Host "Step 2: Normalizing all paths..." -ForegroundColor Yellow

# Normalize OpenAPI operations
$openApiIndex = @{}
foreach ($op in $openApiOps) {
    $path = $op.path
    $pathLower = $path.ToLowerInvariant()
    $key = "$pathLower|$($op.method)"
    if (-not $openApiIndex.ContainsKey($key)) {
        $openApiIndex[$key] = @()
    }
    $openApiIndex[$key] += $op
}

# Normalize backend endpoints (already normalized in discovery)
$backendIndex = @{}
foreach ($ep in $backendEndpoints) {
    $pathLower = $ep.pathLower
    $key = "$pathLower|$($ep.method)"
    if (-not $backendIndex.ContainsKey($key)) {
        $backendIndex[$key] = @()
    }
    $backendIndex[$key] += $ep
}

Write-Host "  ✅ Normalized paths for matching" -ForegroundColor Green

# ============================================================================
# Step 3-4: Match Backend Endpoints to OpenAPI
# ============================================================================

Write-Host ""
Write-Host "Step 3-4: Matching backend endpoints to OpenAPI..." -ForegroundColor Yellow

$backendMappings = @()
foreach ($ep in $backendEndpoints) {
    $pathLower = $ep.pathLower
    $method = $ep.method
    $key = "$pathLower|$method"
    
    $mapping = [PSCustomObject]@{
        source = "backend"
        endpoint = $ep
        matched = $false
        openApiOperationId = $null
        openApiPath = $null
        matchType = "none"
        matchConfidence = 0
    }
    
    # Try exact match by path + method
    if ($openApiIndex.ContainsKey($key)) {
        $matchedOps = $openApiIndex[$key]
        if ($matchedOps.Count -gt 0) {
            $matchedOp = $matchedOps[0]
            $mapping.matched = $true
            $mapping.openApiOperationId = $matchedOp.operationId
            $mapping.openApiPath = $matchedOp.path
            $mapping.matchType = "exact"
            $mapping.matchConfidence = 100
        }
    }
    
    # Try match by operationId if not matched yet
    if (-not $mapping.matched -and $ep.operationId) {
        $matchedOp = $openApiOps | Where-Object { $_.operationId -eq $ep.operationId } | Select-Object -First 1
        if ($matchedOp) {
            $mapping.matched = $true
            $mapping.openApiOperationId = $matchedOp.operationId
            $mapping.openApiPath = $matchedOp.path
            $mapping.matchType = "operationId-exact"
            $mapping.matchConfidence = 95
        }
    }
    
    $backendMappings += $mapping
}

$backendMatched = ($backendMappings | Where-Object { $_.matched }).Count
Write-Host "  ✅ Matched $backendMatched / $($backendMappings.Count) backend endpoints" -ForegroundColor Green

# ============================================================================
# Step 5: Match Frontend Calls to OpenAPI
# ============================================================================

Write-Host ""
Write-Host "Step 5: Matching frontend calls to OpenAPI..." -ForegroundColor Yellow

$frontendMappings = @()

# Mobile calls
foreach ($call in $mobileCalls) {
    if ($call.path -eq "UNKNOWN") { continue }
    
    $pathLower = $call.pathLower
    $method = $call.method
    if ($method -eq "UNKNOWN") { $method = "GET" }
    $key = "$pathLower|$method"
    
    $mapping = [PSCustomObject]@{
        source = "mobile"
        surface = $call.app
        call = $call
        matched = $false
        openApiOperationId = $null
        openApiPath = $null
        matchType = "none"
        backendMatched = $false
        backendEndpoint = $null
    }
    
    # Try exact match
    if ($openApiIndex.ContainsKey($key)) {
        $matchedOps = $openApiIndex[$key]
        if ($matchedOps.Count -gt 0) {
            $matchedOp = $matchedOps[0]
            $mapping.matched = $true
            $mapping.openApiOperationId = $matchedOp.operationId
            $mapping.openApiPath = $matchedOp.path
            $mapping.matchType = "exact"
        }
    }
    
    # Try match to backend endpoint
    if ($backendIndex.ContainsKey($key)) {
        $matchedEps = $backendIndex[$key]
        if ($matchedEps.Count -gt 0) {
            $mapping.backendMatched = $true
            $mapping.backendEndpoint = $matchedEps[0]
        }
    }
    
    $frontendMappings += $mapping
}

# Web calls
foreach ($call in $webCalls) {
    if ($call.path -eq "UNKNOWN") { continue }
    
    $pathLower = $call.pathLower
    $method = $call.method
    if ($method -eq "UNKNOWN") { $method = "GET" }
    $key = "$pathLower|$method"
    
    $mapping = [PSCustomObject]@{
        source = "web"
        surface = $call.surface
        call = $call
        matched = $false
        openApiOperationId = $null
        openApiPath = $null
        matchType = "none"
        backendMatched = $false
        backendEndpoint = $null
    }
    
    # Try exact match
    if ($openApiIndex.ContainsKey($key)) {
        $matchedOps = $openApiIndex[$key]
        if ($matchedOps.Count -gt 0) {
            $matchedOp = $matchedOps[0]
            $mapping.matched = $true
            $mapping.openApiOperationId = $matchedOp.operationId
            $mapping.openApiPath = $matchedOp.path
            $mapping.matchType = "exact"
        }
    }
    
    # Try match to backend endpoint
    if ($backendIndex.ContainsKey($key)) {
        $matchedEps = $backendIndex[$key]
        if ($matchedEps.Count -gt 0) {
            $mapping.backendMatched = $true
            $mapping.backendEndpoint = $matchedEps[0]
        }
    }
    
    $frontendMappings += $mapping
}

$frontendMatched = ($frontendMappings | Where-Object { $_.matched }).Count
Write-Host "  ✅ Matched $frontendMatched / $($frontendMappings.Count) frontend calls" -ForegroundColor Green

# ============================================================================
# Step 6-7: Identify Gaps and Generate Report
# ============================================================================

Write-Host ""
Write-Host "Step 6-7: Identifying gaps and generating report..." -ForegroundColor Yellow

# Identify gaps
$backendGaps = $backendMappings | Where-Object { -not $_.matched }
$frontendGaps = $frontendMappings | Where-Object { -not $_.matched }

# Group gaps by service
$backendGapsByService = @{}
foreach ($gap in $backendGaps) {
    $service = $gap.endpoint.serviceHint
    if (-not $backendGapsByService.ContainsKey($service)) {
        $backendGapsByService[$service] = @()
    }
    $backendGapsByService[$service] += $gap
}

# Group frontend gaps by surface
$frontendGapsBySurface = @{}
foreach ($gap in $frontendGaps) {
    $surface = $gap.surface
    if (-not $frontendGapsBySurface.ContainsKey($surface)) {
        $frontendGapsBySurface[$surface] = @()
    }
    $frontendGapsBySurface[$surface] += $gap
}

# Generate mapping report
$mappingReport = @{
    repoRoot = $RepoRoot
    generatedAt = (Get-Date).ToUniversalTime().ToString("o")
    statistics = @{
        openApiOperations = $openApiOps.Count
        backendEndpoints = $backendMappings.Count
        backendMatched = $backendMatched
        backendUnmatched = $backendGaps.Count
        frontendCalls = $frontendMappings.Count
        frontendMatched = $frontendMatched
        frontendUnmatched = $frontendGaps.Count
        matchRate = @{
            backend = [math]::Round(($backendMatched / $backendMappings.Count) * 100, 2)
            frontend = if ($frontendMappings.Count -gt 0) { [math]::Round(($frontendMatched / $frontendMappings.Count) * 100, 2) } else { 0 }
        }
    }
    backendMappings = $backendMappings
    frontendMappings = $frontendMappings
    gaps = @{
        missingInOpenApi = @{
            backend = @{
                total = $backendGaps.Count
                byService = $backendGapsByService
            }
            frontend = @{
                total = $frontendGaps.Count
                bySurface = $frontendGapsBySurface
            }
        }
    }
}

$reportPath = Join-Path $ReportsDir "endpoint-openapi-mapping.json"
$mappingReport | ConvertTo-Json -Depth 10 | Out-File -FilePath $reportPath -Encoding UTF8

Write-Host "  ✅ Report saved: endpoint-openapi-mapping.json" -ForegroundColor Green
Write-Host ""
Write-Host "✅ Task 1.4.1 completed successfully" -ForegroundColor Green
Write-Host "  - Backend match rate: $($mappingReport.statistics.matchRate.backend)%" -ForegroundColor White
Write-Host "  - Frontend match rate: $($mappingReport.statistics.matchRate.frontend)%" -ForegroundColor White

