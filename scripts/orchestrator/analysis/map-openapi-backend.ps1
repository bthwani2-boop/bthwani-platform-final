# ======================================================
# Map OpenAPI Operations to Backend Controllers
# Task 2.1.1: Map OpenAPI Operations to Backend Controllers (Per Service)
# ======================================================

function Invoke-MapOpenAPIToBackend {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$ReportsDir
    )
    
    if (-not $ReportsDir) {
        $ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports"
    }
    
    if (-not (Test-Path $ReportsDir)) {
        New-Item -ItemType Directory -Path $ReportsDir -Force | Out-Null
    }
    
    Write-Host "=== Map OpenAPI Operations to Backend Controllers ===" -ForegroundColor Cyan
    Write-Host "Task 2.1.1: Map OpenAPI Operations to Backend Controllers (Per Service)" -ForegroundColor Yellow
    
    # Load OpenAPI normalized operations
    $openapiPath = Join-Path $ReportsDir "openapi-normalized.json"
    if (-not (Test-Path $openapiPath)) {
        Write-Error "OpenAPI normalized report not found: $openapiPath"
        Write-Host "Run openapi-discovery-enhanced.ps1 first" -ForegroundColor Yellow
        return
    }
    
    $openapiData = Get-Content $openapiPath -Raw | ConvertFrom-Json
    $openapiOperations = $openapiData.operations
    
    Write-Host "  Loaded $($openapiOperations.Count) OpenAPI operations" -ForegroundColor Gray
    
    # Load Backend endpoints
    $backendPath = Join-Path $ReportsDir "backend-endpoints-index.json"
    if (-not (Test-Path $backendPath)) {
        Write-Error "Backend endpoints report not found: $backendPath"
        Write-Host "Run backend-controllers-discovery.ps1 first" -ForegroundColor Yellow
        return
    }
    
    $backendData = Get-Content $backendPath -Raw | ConvertFrom-Json
    $backendEndpoints = $backendData.endpoints
    
    Write-Host "  Loaded $($backendEndpoints.Count) Backend endpoints" -ForegroundColor Gray
    
    # Group by service
    $openapiByService = $openapiOperations | Group-Object serviceCode
    $backendByService = $backendEndpoints | Group-Object serviceCode
    
    Write-Host "`n  Processing services..." -ForegroundColor Gray
    
    $allMappings = @()
    $perServiceMappings = @{}
    $serviceStats = @{}
    
    foreach ($serviceGroup in $openapiByService) {
        $serviceCode = $serviceGroup.Name
        $openapiOps = $serviceGroup.Group
        $backendEnds = $backendByService | Where-Object { $_.Name -eq $serviceCode } | Select-Object -ExpandProperty Group
        
        if (-not $backendEnds) {
            $backendEnds = @()
        }
        
        Write-Host "    Processing $serviceCode : $($openapiOps.Count) OpenAPI ops, $($backendEnds.Count) Backend endpoints" -ForegroundColor Gray
        
        $serviceMappings = @()
        $matchedCount = 0
        $missingInBackendCount = 0
        $pathMismatchCount = 0
        $methodMismatchCount = 0
        
        foreach ($op in $openapiOps) {
            $mapping = [PSCustomObject]@{
                openapiOperation = $op
                backendEndpoint = $null
                matchType = "missing_in_backend"
                matchConfidence = 0
                pathDifference = $null
                methodDifference = $null
                operationIdMatch = $false
            }
            
            # Try to find matching backend endpoint
            $matchedEndpoint = $null
            $bestMatch = $null
            $bestScore = 0
            
            # Normalize OpenAPI path and method
            $opPath = $op.pathNormalized
            $opMethod = $op.method.ToLower()
            
            foreach ($endpoint in $backendEnds) {
                $endpointPath = $endpoint.fullPath
                $endpointMethod = $endpoint.httpMethod.ToLower()
                
                $score = 0
                $matchType = "none"
                
                # Exact match (path + method)
                if ($opPath -eq $endpointPath -and $opMethod -eq $endpointMethod) {
                    $score = 100
                    $matchType = "exact"
                    $matchedEndpoint = $endpoint
                    break
                }
                
                # Path match + method match
                if ($opPath -eq $endpointPath) {
                    if ($opMethod -eq $endpointMethod) {
                        $score = 90
                        $matchType = "path_method"
                    } else {
                        $score = 70
                        $matchType = "path_only"
                    }
                }
                
                # Fuzzy path match (normalize and compare)
                $opPathNormalized = $opPath -replace '/\{[^}]+\}/', '/{param}/'
                $endpointPathNormalized = $endpointPath -replace '/\{[^}]+\}/', '/{param}/'
                
                if ($opPathNormalized -eq $endpointPathNormalized -and $opMethod -eq $endpointMethod) {
                    if ($score -lt 80) {
                        $score = 80
                        $matchType = "fuzzy_path_method"
                    }
                }
                
                # OperationId match
                if ($op.operationId -and $endpoint.operationId -and $op.operationId -eq $endpoint.operationId) {
                    if ($score -lt 85) {
                        $score = 85
                        $matchType = "operationid"
                    }
                }
                
                # Update best match
                if ($score -gt $bestScore) {
                    $bestScore = $score
                    $bestMatch = $endpoint
                    $mapping.matchType = $matchType
                    $mapping.matchConfidence = $score
                }
            }
            
            # Use best match if confidence is high enough
            if ($bestScore -ge 80) {
                $matchedEndpoint = $bestMatch
            }
            
            # Classify the match
            if ($matchedEndpoint) {
                $mapping.backendEndpoint = $matchedEndpoint
                
                if ($opPath -eq $matchedEndpoint.fullPath -and $opMethod -eq $matchedEndpoint.httpMethod.ToLower()) {
                    $mapping.matchType = "matched"
                    $matchedCount++
                } elseif ($opPath -eq $matchedEndpoint.fullPath) {
                    $mapping.matchType = "method_mismatch"
                    $mapping.methodDifference = "$opMethod vs $($matchedEndpoint.httpMethod.ToLower())"
                    $methodMismatchCount++
                } elseif ($opMethod -eq $matchedEndpoint.httpMethod.ToLower()) {
                    $mapping.matchType = "path_mismatch"
                    $mapping.pathDifference = "$opPath vs $($matchedEndpoint.fullPath)"
                    $pathMismatchCount++
                } else {
                    $mapping.matchType = "partial_match"
                }
                
                # Check operationId match
                if ($op.operationId -and $matchedEndpoint.operationId -and $op.operationId -eq $matchedEndpoint.operationId) {
                    $mapping.operationIdMatch = $true
                }
            } else {
                $mapping.matchType = "missing_in_backend"
                $missingInBackendCount++
            }
            
            $serviceMappings += $mapping
            $allMappings += $mapping
        }
        
        # Find backend endpoints not in OpenAPI
        $backendNotInOpenAPI = @()
        foreach ($endpoint in $backendEnds) {
            $found = $serviceMappings | Where-Object { 
                $_.backendEndpoint -and 
                $_.backendEndpoint.endpointId -eq $endpoint.endpointId 
            }
            
            if (-not $found) {
                $backendNotInOpenAPI += [PSCustomObject]@{
                    backendEndpoint = $endpoint
                    matchType = "missing_in_openapi"
                }
            }
        }
        
        # Service statistics
        $serviceStats[$serviceCode] = [PSCustomObject]@{
            serviceCode = $serviceCode
            openapiOperationsCount = $openapiOps.Count
            backendEndpointsCount = $backendEnds.Count
            matchedCount = $matchedCount
            missingInBackendCount = $missingInBackendCount
            pathMismatchCount = $pathMismatchCount
            methodMismatchCount = $methodMismatchCount
            missingInOpenAPICount = $backendNotInOpenAPI.Count
            matchPercentage = if ($openapiOps.Count -gt 0) { [math]::Round(($matchedCount / $openapiOps.Count) * 100, 2) } else { 0 }
        }
        
        # Save per-service mapping
        $perServiceMappings[$serviceCode] = [PSCustomObject]@{
            serviceCode = $serviceCode
            openapiToBackend = $serviceMappings
            backendNotInOpenAPI = $backendNotInOpenAPI
            statistics = $serviceStats[$serviceCode]
        }
    }
    
    # Overall statistics
    $totalOpenAPI = $openapiOperations.Count
    $totalBackend = $backendEndpoints.Count
    $totalMatched = ($allMappings | Where-Object { $_.matchType -eq "matched" }).Count
    $totalMissingInBackend = ($allMappings | Where-Object { $_.matchType -eq "missing_in_backend" }).Count
    $totalMissingInOpenAPI = ($perServiceMappings.Values | ForEach-Object { $_.backendNotInOpenAPI.Count } | Measure-Object -Sum).Sum
    
    $overallStats = [PSCustomObject]@{
        totalOpenAPIOperations = $totalOpenAPI
        totalBackendEndpoints = $totalBackend
        totalMatched = $totalMatched
        totalMissingInBackend = $totalMissingInBackend
        totalMissingInOpenAPI = $totalMissingInOpenAPI
        overallMatchPercentage = if ($totalOpenAPI -gt 0) { [math]::Round(($totalMatched / $totalOpenAPI) * 100, 2) } else { 0 }
    }
    
    # Save mapping report
    $mappingReport = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        overallStatistics = $overallStats
        perServiceStatistics = $serviceStats.Values
        perServiceMappings = $perServiceMappings
        allMappings = $allMappings
    }
    
    $mappingPath = Join-Path $ReportsDir "mapping-openapi-backend.json"
    $mappingReport | ConvertTo-Json -Depth 10 | Out-File $mappingPath -Encoding UTF8
    Write-Host "`n  Mapping report saved to: $mappingPath" -ForegroundColor Green
    
    # Save per-service mappings
    $perServiceDir = Join-Path $ReportsDir "per-service"
    if (-not (Test-Path $perServiceDir)) {
        New-Item -ItemType Directory -Path $perServiceDir -Force | Out-Null
    }
    
    foreach ($serviceCode in $perServiceMappings.Keys) {
        $serviceDir = Join-Path $perServiceDir $serviceCode
        if (-not (Test-Path $serviceDir)) {
            New-Item -ItemType Directory -Path $serviceDir -Force | Out-Null
        }
        
        $servicePath = Join-Path $serviceDir "openapi-backend-mapping.json"
        $perServiceMappings[$serviceCode] | ConvertTo-Json -Depth 10 | Out-File $servicePath -Encoding UTF8
    }
    
    Write-Host "  Per-service mappings saved to: $perServiceDir" -ForegroundColor Green
    
    # Summary
    Write-Host "`n=== Mapping Summary ===" -ForegroundColor Cyan
    Write-Host "  Total OpenAPI Operations: $totalOpenAPI" -ForegroundColor White
    Write-Host "  Total Backend Endpoints: $totalBackend" -ForegroundColor White
    Write-Host "  Matched: $totalMatched ($($overallStats.overallMatchPercentage)%)" -ForegroundColor Green
    Write-Host "  Missing in Backend: $totalMissingInBackend" -ForegroundColor Yellow
    Write-Host "  Missing in OpenAPI: $totalMissingInOpenAPI" -ForegroundColor Yellow
    
    Write-Host "`n  Per-Service Statistics:" -ForegroundColor Cyan
    $serviceStats.Values | Sort-Object matchPercentage -Descending | ForEach-Object {
        $color = if ($_.matchPercentage -ge 80) { "Green" } elseif ($_.matchPercentage -ge 50) { "Yellow" } else { "Red" }
        Write-Host "    $($_.serviceCode): $($_.matchedCount)/$($_.openapiOperationsCount) ($($_.matchPercentage)%)" -ForegroundColor $color
    }
    
    return [PSCustomObject]@{
        mappingReport = $mappingReport
        overallStats = $overallStats
        perServiceStats = $serviceStats
    }
}
