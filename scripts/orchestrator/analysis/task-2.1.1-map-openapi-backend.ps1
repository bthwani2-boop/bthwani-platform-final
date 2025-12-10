# Task 2.1.1: Map OpenAPI Operations to Backend Controllers (Per Service)
# APPLY MODE - Complete all steps

param(
    [string]$RepoRoot = (Get-Location).Path
)

$ErrorActionPreference = "Stop"

# Paths
$ReportsDir = Join-Path $RepoRoot "registry\orchestrator\reports"
$SSOTDir = Join-Path $RepoRoot "registry\master"
$PerServiceDir = Join-Path $ReportsDir "per-service"

# Create per-service directory if it doesn't exist
if (-not (Test-Path $PerServiceDir)) {
    New-Item -ItemType Directory -Path $PerServiceDir -Force | Out-Null
}

Write-Host "=== Task 2.1.1: Map OpenAPI Operations to Backend Controllers ===" -ForegroundColor Cyan
Write-Host ""

# ============================================================================
# Step 2.1.1.1: Load Source Data
# ============================================================================

Write-Host "Step 2.1.1.1: Loading source data..." -ForegroundColor Yellow

# Load OpenAPI operations
$openApiOps = Import-Csv (Join-Path $SSOTDir "Master_OPERATIONS_UNIVERSE_normalized.csv")
Write-Host "  ✅ Loaded $($openApiOps.Count) OpenAPI operations" -ForegroundColor Green

# Load Backend endpoints
$backendRoutes = Import-Csv (Join-Path $SSOTDir "Master_ROUTES_BACKEND.csv")
Write-Host "  ✅ Loaded $($backendRoutes.Count) Backend endpoints" -ForegroundColor Green

# Load unified index
$unifiedIndex = Get-Content (Join-Path $ReportsDir "phase1-unified-index.json") -Raw | ConvertFrom-Json
$services = $unifiedIndex.index.byService.PSObject.Properties.Name
Write-Host "  ✅ Loaded $($services.Count) services from unified index" -ForegroundColor Green

# Group OpenAPI operations by service
$openApiByService = @{}
foreach ($op in $openApiOps) {
    $service = $op.service
    if (-not $service -or $service -eq "") { $service = "UNKNOWN" }
    if (-not $openApiByService.ContainsKey($service)) {
        $openApiByService[$service] = @()
    }
    $openApiByService[$service] += $op
}

# Group Backend endpoints by service
$backendByService = @{}
foreach ($route in $backendRoutes) {
    $service = $route.serviceHint
    if (-not $service -or $service -eq "") { $service = "UNKNOWN" }
    if (-not $backendByService.ContainsKey($service)) {
        $backendByService[$service] = @()
    }
    $backendByService[$service] += $route
}

Write-Host "  ✅ Grouped operations and endpoints by service" -ForegroundColor Green
Write-Host ""

# ============================================================================
# Helper Function: Levenshtein Distance
# ============================================================================

function Get-LevenshteinDistance {
    param(
        [string]$String1,
        [string]$String2
    )
    
    $n = $String1.Length
    $m = $String2.Length
    
    if ($n -eq 0) { return $m }
    if ($m -eq 0) { return $n }
    
    # Create 2D array using nested arrays
    $d = @()
    for ($i = 0; $i -le $n; $i++) {
        $row = @()
        for ($j = 0; $j -le $m; $j++) {
            $row += 0
        }
        $d += ,$row
    }
    
    for ($i = 0; $i -le $n; $i++) {
        $d[$i][0] = $i
    }
    
    for ($j = 0; $j -le $m; $j++) {
        $d[0][$j] = $j
    }
    
    for ($i = 1; $i -le $n; $i++) {
        for ($j = 1; $j -le $m; $j++) {
            $cost = if ($String1[$i - 1] -eq $String2[$j - 1]) { 0 } else { 1 }
            $min1 = [Math]::Min($d[$i - 1][$j] + 1, $d[$i][$j - 1] + 1)
            $d[$i][$j] = [Math]::Min($min1, $d[$i - 1][$j - 1] + $cost)
        }
    }
    
    return $d[$n][$m]
}

# ============================================================================
# Step 2.1.1.2: Build Service-Specific Indexes
# ============================================================================

Write-Host "Step 2.1.1.2: Building service-specific indexes..." -ForegroundColor Yellow

$serviceIndexes = @{}

foreach ($service in $services) {
    $serviceIndexes[$service] = @{
        openApiOps = @($openApiByService[$service])
        backendEndpoints = @($backendByService[$service])
        openApiIndex = @{}
        backendIndex = @{}
        openApiOpIdIndex = @{}
        backendOpIdIndex = @{}
    }
    
    # Build OpenAPI index
    foreach ($op in $serviceIndexes[$service].openApiOps) {
        if (-not $op.path) { continue }
        $pathLower = $op.path.ToLowerInvariant()
        $method = $op.method
        if (-not $method) { $method = "UNKNOWN" }
        $key = "$pathLower|$method"
        if (-not $serviceIndexes[$service].openApiIndex.ContainsKey($key)) {
            $serviceIndexes[$service].openApiIndex[$key] = @()
        }
        $serviceIndexes[$service].openApiIndex[$key] += $op
        
        # Build operationId index
        if ($op.operationId -and $op.operationId -ne "" -and $op.operationId -ne "UNKNOWN") {
            if (-not $serviceIndexes[$service].openApiOpIdIndex.ContainsKey($op.operationId)) {
                $serviceIndexes[$service].openApiOpIdIndex[$op.operationId] = @()
            }
            $serviceIndexes[$service].openApiOpIdIndex[$op.operationId] += $op
        }
    }
    
    # Build Backend index
    foreach ($ep in $serviceIndexes[$service].backendEndpoints) {
        if (-not $ep.pathLower) { continue }
        $pathLower = $ep.pathLower
        $method = $ep.method
        if (-not $method) { $method = "UNKNOWN" }
        $key = "$pathLower|$method"
        if (-not $serviceIndexes[$service].backendIndex.ContainsKey($key)) {
            $serviceIndexes[$service].backendIndex[$key] = @()
        }
        $serviceIndexes[$service].backendIndex[$key] += $ep
        
        # Build operationId index
        if ($ep.operationId -and $ep.operationId -ne "" -and $ep.operationId -ne "UNKNOWN") {
            if (-not $serviceIndexes[$service].backendOpIdIndex.ContainsKey($ep.operationId)) {
                $serviceIndexes[$service].backendOpIdIndex[$ep.operationId] = @()
            }
            $serviceIndexes[$service].backendOpIdIndex[$ep.operationId] += $ep
        }
    }
}

Write-Host "  ✅ Built indexes for $($services.Count) services" -ForegroundColor Green
Write-Host ""

# ============================================================================
# Step 2.1.1.3: Exact Path + Method Matching (Per Service)
# ============================================================================

Write-Host "Step 2.1.1.3: Exact path + method matching..." -ForegroundColor Yellow

$serviceMappings = @{}

foreach ($service in $services) {
    $serviceMappings[$service] = @{
        mappings = @()
        matched = 0
        exactMatches = 0
    }
    
    foreach ($op in $serviceIndexes[$service].openApiOps) {
        if (-not $op.path) { continue }
        $pathLower = $op.path.ToLowerInvariant()
        $method = $op.method
        if (-not $method) { $method = "UNKNOWN" }
        $key = "$pathLower|$method"
        
        if ($serviceIndexes[$service].backendIndex.ContainsKey($key)) {
            $matchedEndpoints = $serviceIndexes[$service].backendIndex[$key]
            foreach ($ep in $matchedEndpoints) {
                $mapping = [PSCustomObject]@{
                    openApiOperation = $op
                    backendEndpoint = $ep
                    matchType = "path_method_exact"
                    matchConfidence = 100
                    service = $service
                    matched = $true
                }
                $serviceMappings[$service].mappings += $mapping
                $serviceMappings[$service].matched++
                $serviceMappings[$service].exactMatches++
            }
        }
    }
}

$totalExactMatches = ($serviceMappings.Values | ForEach-Object { $_.exactMatches } | Measure-Object -Sum).Sum
Write-Host "  ✅ Found $totalExactMatches exact matches across all services" -ForegroundColor Green
Write-Host ""

# ============================================================================
# Step 2.1.1.4: OperationId Matching (Per Service)
# ============================================================================

Write-Host "Step 2.1.1.4: OperationId matching..." -ForegroundColor Yellow

$operationIdMatches = 0

foreach ($service in $services) {
    foreach ($op in $serviceIndexes[$service].openApiOps) {
        if ($op.operationId -and $op.operationId -ne "" -and $op.operationId -ne "UNKNOWN") {
            # Check if already matched
            $alreadyMatched = $false
            foreach ($mapping in $serviceMappings[$service].mappings) {
                if ($mapping.openApiOperation.op_uid -eq $op.op_uid) {
                    $alreadyMatched = $true
                    break
                }
            }
            
            if (-not $alreadyMatched) {
                if ($serviceIndexes[$service].backendOpIdIndex.ContainsKey($op.operationId)) {
                    $matchedEndpoints = $serviceIndexes[$service].backendOpIdIndex[$op.operationId]
                    foreach ($ep in $matchedEndpoints) {
                        $mapping = [PSCustomObject]@{
                            openApiOperation = $op
                            backendEndpoint = $ep
                            matchType = "operationid_exact"
                            matchConfidence = 95
                            service = $service
                            matched = $true
                        }
                        $serviceMappings[$service].mappings += $mapping
                        $serviceMappings[$service].matched++
                        $operationIdMatches++
                    }
                }
            } else {
                # Update existing match to include operationId
                foreach ($mapping in $serviceMappings[$service].mappings) {
                    if ($mapping.openApiOperation.op_uid -eq $op.op_uid) {
                        if ($mapping.matchType -eq "path_method_exact") {
                            $mapping.matchType = "path_method_operationid"
                            $mapping.matchConfidence = 100
                        }
                        break
                    }
                }
            }
        }
    }
}

Write-Host "  ✅ Found $operationIdMatches additional matches via operationId" -ForegroundColor Green
Write-Host ""

# ============================================================================
# Step 2.1.1.5: Fuzzy Path Matching (Per Service)
# ============================================================================

Write-Host "Step 2.1.1.5: Fuzzy path matching..." -ForegroundColor Yellow

$fuzzyMatches = 0

foreach ($service in $services) {
    foreach ($op in $serviceIndexes[$service].openApiOps) {
        # Check if already matched
        $alreadyMatched = $false
        foreach ($mapping in $serviceMappings[$service].mappings) {
            if ($mapping.openApiOperation.op_uid -eq $op.op_uid) {
                $alreadyMatched = $true
                break
            }
        }
        
        if (-not $alreadyMatched) {
            if (-not $op.path) { continue }
            $opPathLower = $op.path.ToLowerInvariant()
            $opMethod = $op.method
            if (-not $opMethod) { $opMethod = "UNKNOWN" }
            $bestMatch = $null
            $bestDistance = 999
            
            foreach ($ep in $serviceIndexes[$service].backendEndpoints) {
                if ($ep.method -eq $opMethod) {
                    $distance = Get-LevenshteinDistance -String1 $opPathLower -String2 $ep.pathLower
                    if ($distance -le 3 -and $distance -lt $bestDistance) {
                        $bestDistance = $distance
                        $bestMatch = $ep
                    }
                }
            }
            
            if ($bestMatch) {
                $mapping = [PSCustomObject]@{
                    openApiOperation = $op
                    backendEndpoint = $bestMatch
                    matchType = "path_fuzzy"
                    matchConfidence = 70
                    distance = $bestDistance
                    service = $service
                    matched = $true
                }
                $serviceMappings[$service].mappings += $mapping
                $serviceMappings[$service].matched++
                $fuzzyMatches++
            }
        }
    }
}

Write-Host "  ✅ Found $fuzzyMatches fuzzy matches" -ForegroundColor Green
Write-Host ""

# ============================================================================
# Step 2.1.1.6: Classify Unmatched Operations (Per Service)
# ============================================================================

Write-Host "Step 2.1.1.6: Classifying unmatched operations..." -ForegroundColor Yellow

$serviceGaps = @{}
$serviceConflicts = @{}

foreach ($service in $services) {
    $serviceGaps[$service] = @{
        missingInBackend = @()
        missingInOpenApi = @()
    }
    $serviceConflicts[$service] = @{
        pathMismatch = @()
        methodMismatch = @()
    }
    
    # Find OpenAPI operations without Backend match
    foreach ($op in $serviceIndexes[$service].openApiOps) {
        # Skip operations without path (cannot be matched)
        if (-not $op.path -or $op.path -eq "") { continue }
        
        $matched = $false
        foreach ($mapping in $serviceMappings[$service].mappings) {
            if ($mapping.openApiOperation.op_uid -eq $op.op_uid) {
                $matched = $true
                break
            }
        }
        if (-not $matched) {
            $serviceGaps[$service].missingInBackend += [PSCustomObject]@{
                service = $service
                path = $op.path
                method = $op.method
                operationId = $op.operationId
                source = "OpenAPI"
            }
        }
    }
    
    # Find Backend endpoints without OpenAPI match
    foreach ($ep in $serviceIndexes[$service].backendEndpoints) {
        $matched = $false
        foreach ($mapping in $serviceMappings[$service].mappings) {
            if ($mapping.backendEndpoint.route_uid -eq $ep.route_uid) {
                $matched = $true
                break
            }
        }
        if (-not $matched) {
            $serviceGaps[$service].missingInOpenApi += [PSCustomObject]@{
                service = $service
                path = $ep.path
                method = $ep.method
                operationId = $ep.operationId
                source = "Backend"
            }
        }
    }
}

Write-Host "  ✅ Classified gaps and conflicts for all services" -ForegroundColor Green
Write-Host ""

# ============================================================================
# Step 2.1.1.7: Calculate Match Statistics (Per Service)
# ============================================================================

Write-Host "Step 2.1.1.7: Calculating match statistics..." -ForegroundColor Yellow

$serviceStats = @{}

foreach ($service in $services) {
    $totalOpenApi = $serviceIndexes[$service].openApiOps.Count
    $totalBackend = $serviceIndexes[$service].backendEndpoints.Count
    $matched = $serviceMappings[$service].matched
    $exactMatches = $serviceMappings[$service].exactMatches
    $missingInBackend = $serviceGaps[$service].missingInBackend.Count
    $missingInOpenApi = $serviceGaps[$service].missingInOpenApi.Count
    
    $matchRate = if ($totalOpenApi -gt 0) { [math]::Round(($matched / $totalOpenApi) * 100, 2) } else { 0 }
    $exactMatchRate = if ($totalOpenApi -gt 0) { [math]::Round(($exactMatches / $totalOpenApi) * 100, 2) } else { 0 }
    $operationIdMatchRate = if ($totalOpenApi -gt 0) { [math]::Round(($operationIdMatches / $totalOpenApi) * 100, 2) } else { 0 }
    $fuzzyMatchRate = if ($totalOpenApi -gt 0) { [math]::Round(($fuzzyMatches / $totalOpenApi) * 100, 2) } else { 0 }
    
    $serviceStats[$service] = @{
        totalOpenApiOperations = $totalOpenApi
        totalBackendEndpoints = $totalBackend
        matched = $matched
        exactMatches = $exactMatches
        missingInBackend = $missingInBackend
        missingInOpenApi = $missingInOpenApi
        matchRate = $matchRate
        exactMatchRate = $exactMatchRate
        operationIdMatchRate = $operationIdMatchRate
        fuzzyMatchRate = $fuzzyMatchRate
        conflicts = @{
            pathMismatch = $serviceConflicts[$service].pathMismatch.Count
            methodMismatch = $serviceConflicts[$service].methodMismatch.Count
        }
    }
}

Write-Host "  ✅ Calculated statistics for all services" -ForegroundColor Green
Write-Host ""

# ============================================================================
# Step 2.1.1.8: Generate Per-Service Reports
# ============================================================================

Write-Host "Step 2.1.1.8: Generating per-service reports..." -ForegroundColor Yellow

foreach ($service in $services) {
    $serviceDir = Join-Path $PerServiceDir $service
    if (-not (Test-Path $serviceDir)) {
        New-Item -ItemType Directory -Path $serviceDir -Force | Out-Null
    }
    
    $serviceReport = @{
        service = $service
        generatedAt = (Get-Date).ToUniversalTime().ToString("o")
        statistics = $serviceStats[$service]
        mappings = @($serviceMappings[$service].mappings | ForEach-Object {
            @{
                openApiOperation = @{
                    op_uid = $_.openApiOperation.op_uid
                    operationId = $_.openApiOperation.operationId
                    path = $_.openApiOperation.path
                    method = $_.openApiOperation.method
                }
                backendEndpoint = @{
                    route_uid = $_.backendEndpoint.route_uid
                    operationId = $_.backendEndpoint.operationId
                    path = $_.backendEndpoint.path
                    method = $_.backendEndpoint.method
                }
                matchType = $_.matchType
                matchConfidence = $_.matchConfidence
                distance = if ($_.distance) { $_.distance } else { $null }
            }
        })
        gaps = @{
            missingInBackend = @($serviceGaps[$service].missingInBackend)
            missingInOpenApi = @($serviceGaps[$service].missingInOpenApi)
        }
        conflicts = $serviceConflicts[$service]
    }
    
    $serviceReportPath = Join-Path $serviceDir "openapi-backend-mapping.json"
    $serviceReport | ConvertTo-Json -Depth 10 | Out-File -FilePath $serviceReportPath -Encoding UTF8
}

Write-Host "  ✅ Generated reports for $($services.Count) services" -ForegroundColor Green
Write-Host ""

# ============================================================================
# Step 2.1.1.9: Generate Global Report & Update SSOT
# ============================================================================

Write-Host "Step 2.1.1.9: Generating global report and updating SSOT..." -ForegroundColor Yellow

# Aggregate all mappings
$allMappings = @()
foreach ($service in $services) {
    $allMappings += $serviceMappings[$service].mappings
}

# Aggregate all gaps
$allGaps = @{
    missingInBackend = @()
    missingInOpenApi = @()
}
foreach ($service in $services) {
    $allGaps.missingInBackend += $serviceGaps[$service].missingInBackend
    $allGaps.missingInOpenApi += $serviceGaps[$service].missingInOpenApi
}

# Aggregate all conflicts
$allConflicts = @{
    pathMismatch = @()
    methodMismatch = @()
}
foreach ($service in $services) {
    $allConflicts.pathMismatch += $serviceConflicts[$service].pathMismatch
    $allConflicts.methodMismatch += $serviceConflicts[$service].methodMismatch
}

# Calculate global statistics
$totalOpenApiOps = ($openApiOps | Measure-Object).Count
$totalBackendEndpoints = ($backendRoutes | Measure-Object).Count
$totalMatched = ($allMappings | Measure-Object).Count
$totalMissingInBackend = ($allGaps.missingInBackend | Measure-Object).Count
$totalMissingInOpenApi = ($allGaps.missingInOpenApi | Measure-Object).Count

$globalMatchRate = if ($totalOpenApiOps -gt 0) { [math]::Round(($totalMatched / $totalOpenApiOps) * 100, 2) } else { 0 }

$globalReport = @{
    generatedAt = (Get-Date).ToUniversalTime().ToString("o")
    repoRoot = $RepoRoot
    statistics = @{
        totalOpenApiOperations = $totalOpenApiOps
        totalBackendEndpoints = $totalBackendEndpoints
        totalMatched = $totalMatched
        totalMissingInBackend = $totalMissingInBackend
        totalMissingInOpenApi = $totalMissingInOpenApi
        globalMatchRate = $globalMatchRate
        byService = $serviceStats
    }
    mappings = @($allMappings | ForEach-Object {
        @{
            service = $_.service
            openApiOperation = @{
                op_uid = $_.openApiOperation.op_uid
                operationId = $_.openApiOperation.operationId
                path = $_.openApiOperation.path
                method = $_.openApiOperation.method
            }
            backendEndpoint = @{
                route_uid = $_.backendEndpoint.route_uid
                operationId = $_.backendEndpoint.operationId
                path = $_.backendEndpoint.path
                method = $_.backendEndpoint.method
            }
            matchType = $_.matchType
            matchConfidence = $_.matchConfidence
            distance = if ($_.distance) { $_.distance } else { $null }
        }
    })
    gaps = $allGaps
    conflicts = $allConflicts
}

# Save global report
$globalReportPath = Join-Path $ReportsDir "mapping-openapi-backend.json"
$globalReport | ConvertTo-Json -Depth 10 | Out-File -FilePath $globalReportPath -Encoding UTF8

Write-Host "  ✅ Global report saved to: $globalReportPath" -ForegroundColor Green

# Update SSOT_INDEX.json
$ssotIndexPath = Join-Path $RepoRoot "registry\SSOT_INDEX.json"
$ssotIndex = Get-Content $ssotIndexPath -Raw | ConvertFrom-Json

$mappingEntry = $ssotIndex.services | Where-Object { $_.code -eq "OPENAPI-BACKEND-MAPPING" }
if (-not $mappingEntry) {
    $mappingEntry = [PSCustomObject]@{
        code = "OPENAPI-BACKEND-MAPPING"
        name = "OpenAPI to Backend Mapping"
        status = "ACTIVE"
        owner = "Platform Governance"
        notes = @("Maps OpenAPI operations to Backend endpoints per service")
        artifacts = @{}
        statistics = @{}
    }
    $ssotIndex.services += $mappingEntry
}

$mappingEntry.artifacts.report = "registry/orchestrator/reports/mapping-openapi-backend.json"
$mappingEntry.statistics = @{
    totalOpenApiOperations = $totalOpenApiOps
    totalBackendEndpoints = $totalBackendEndpoints
    totalMatched = $totalMatched
    totalMissingInBackend = $totalMissingInBackend
    totalMissingInOpenApi = $totalMissingInOpenApi
    globalMatchRate = $globalMatchRate
    byService = $serviceStats
}

$ssotIndex.updated_at = (Get-Date).ToUniversalTime().ToString("o")
$ssotIndex | ConvertTo-Json -Depth 10 | Out-File -FilePath $ssotIndexPath -Encoding UTF8

Write-Host "  ✅ SSOT_INDEX.json updated" -ForegroundColor Green
Write-Host ""

Write-Host "=== Task 2.1.1 Complete ===" -ForegroundColor Cyan
Write-Host "  Total OpenAPI operations: $totalOpenApiOps" -ForegroundColor White
Write-Host "  Total Backend endpoints: $totalBackendEndpoints" -ForegroundColor White
Write-Host "  Total matched: $totalMatched" -ForegroundColor White
Write-Host "  Global match rate: $globalMatchRate%" -ForegroundColor White
Write-Host "  Missing in Backend: $totalMissingInBackend" -ForegroundColor White
Write-Host "  Missing in OpenAPI: $totalMissingInOpenApi" -ForegroundColor White

