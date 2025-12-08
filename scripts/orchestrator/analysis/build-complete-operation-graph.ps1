# ======================================================
# Build Complete Operation Graph
# Task 2.4.1: Build Complete Operation Graph (Exhaustive)
# ======================================================

function Invoke-BuildCompleteOperationGraph {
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
    
    Write-Host "=== Build Complete Operation Graph ===" -ForegroundColor Cyan
    Write-Host "Task 2.4.1: Build Complete Operation Graph (Exhaustive)" -ForegroundColor Yellow
    
    # Load all mapping reports
    $openapiBackendPath = Join-Path $ReportsDir "mapping-openapi-backend.json"
    $backendFrontendPath = Join-Path $ReportsDir "mapping-backend-frontend.json"
    $frontendTraceabilityPath = Join-Path $ReportsDir "mapping-frontend-traceability.json"
    $screensCatalogPath = Join-Path $ReportsDir "mapping-screens-catalog.json"
    $dashboardsHubsPath = Join-Path $ReportsDir "mapping-dashboards-hubs.json"
    
    # Load OpenAPI operations
    $openapiPath = Join-Path $ReportsDir "openapi-normalized.json"
    $openapiData = Get-Content $openapiPath -Raw | ConvertFrom-Json
    $openapiOperations = $openapiData.operations
    
    Write-Host "  Loaded $($openapiOperations.Count) OpenAPI operations" -ForegroundColor Gray
    
    # Load mappings
    $openapiBackendMapping = if (Test-Path $openapiBackendPath) {
        Get-Content $openapiBackendPath -Raw | ConvertFrom-Json
    } else { $null }
    
    $backendFrontendMapping = if (Test-Path $backendFrontendPath) {
        Get-Content $backendFrontendPath -Raw | ConvertFrom-Json
    } else { $null }
    
    $frontendTraceabilityMapping = if (Test-Path $frontendTraceabilityPath) {
        Get-Content $frontendTraceabilityPath -Raw | ConvertFrom-Json
    } else { $null }
    
    $screensCatalogMapping = if (Test-Path $screensCatalogPath) {
        Get-Content $screensCatalogPath -Raw | ConvertFrom-Json
    } else { $null }
    
    $dashboardsHubsMapping = if (Test-Path $dashboardsHubsPath) {
        Get-Content $dashboardsHubsPath -Raw | ConvertFrom-Json
    } else { $null }
    
    Write-Host "  Building complete operation graph..." -ForegroundColor Gray
    
    $operationGraph = @()
    
    foreach ($op in $openapiOperations) {
        $graphNode = [PSCustomObject]@{
            operationId = $op.operationId
            serviceCode = $op.serviceCode
            path = $op.pathNormalized
            method = $op.method
            openapiOperation = $op
            backendEndpoint = $null
            frontendCalls = @()
            screens = @()
            traceabilityEntry = $null
            screensCatalogEntry = $null
            dashboardHub = $null
            completeness = @{
                hasOpenAPI = $true
                hasBackend = $false
                hasFrontend = $false
                hasScreen = $false
                hasTraceability = $false
                hasScreensCatalog = $false
                hasDashboardHub = $false
            }
            completenessScore = 0
            completenessStatus = "missing"
            missingLinks = @()
        }
        
        # Link to Backend
        if ($openapiBackendMapping) {
            $backendMatch = $openapiBackendMapping.perServiceMappings.PSObject.Properties | ForEach-Object {
                $_.Value.backendToFrontend | Where-Object { 
                    $_.openapiOperation.operationId -eq $op.operationId -or
                    ($_.openapiOperation.pathNormalized -eq $op.pathNormalized -and $_.openapiOperation.method -eq $op.method)
                }
            } | Select-Object -First 1
            
            if ($backendMatch) {
                $graphNode.backendEndpoint = $backendMatch.backendEndpoint
                $graphNode.completeness.hasBackend = $true
            } else {
                $graphNode.missingLinks += "backend"
            }
        }
        
        # Link to Frontend
        if ($backendFrontendMapping -and $graphNode.backendEndpoint) {
            $frontendMatch = $backendFrontendMapping.perServiceMappings.PSObject.Properties | ForEach-Object {
                $_.Value.backendToFrontend | Where-Object {
                    $_.backendEndpoint.endpointId -eq $graphNode.backendEndpoint.endpointId
                }
            } | Select-Object -First 1
            
            if ($frontendMatch -and $frontendMatch.frontendCalls.Count -gt 0) {
                $graphNode.frontendCalls = $frontendMatch.frontendCalls
                $graphNode.completeness.hasFrontend = $true
            } else {
                $graphNode.missingLinks += "frontend"
            }
        }
        
        # Link to Screens
        if ($graphNode.frontendCalls.Count -gt 0) {
            $screenIds = $graphNode.frontendCalls | Select-Object -ExpandProperty screenId -Unique | Where-Object { $_ }
            $graphNode.screens = $screenIds
            if ($screenIds.Count -gt 0) {
                $graphNode.completeness.hasScreen = $true
            } else {
                $graphNode.missingLinks += "screen"
            }
        }
        
        # Link to TRACEABILITY
        if ($frontendTraceabilityMapping -and $graphNode.screens.Count -gt 0) {
            $traceMatch = $frontendTraceabilityMapping.mappings | Where-Object {
                $_.screenId -in $graphNode.screens
            } | Select-Object -First 1
            
            if ($traceMatch -and $traceMatch.traceabilityEntry) {
                $graphNode.traceabilityEntry = $traceMatch.traceabilityEntry
                $graphNode.completeness.hasTraceability = $true
            } else {
                $graphNode.missingLinks += "traceability"
            }
        }
        
        # Link to SCREENS_CATALOG
        if ($screensCatalogMapping -and $graphNode.screens.Count -gt 0) {
            $catalogMatch = $screensCatalogMapping.mappings | Where-Object {
                $_.screenId -in $graphNode.screens
            } | Select-Object -First 1
            
            if ($catalogMatch) {
                $graphNode.screensCatalogEntry = $catalogMatch
                $graphNode.completeness.hasScreensCatalog = $true
            } else {
                $graphNode.missingLinks += "screens_catalog"
            }
        }
        
        # Link to Dashboard Hub
        if ($dashboardsHubsMapping -and $graphNode.screens.Count -gt 0) {
            $hubMatch = $dashboardsHubsMapping.hubs | Where-Object {
                $_.screens | Where-Object { $_.screenId -in $graphNode.screens }
            } | Select-Object -First 1
            
            if ($hubMatch) {
                $graphNode.dashboardHub = $hubMatch
                $graphNode.completeness.hasDashboardHub = $true
            }
        }
        
        # Calculate completeness score
        $completenessFields = @(
            $graphNode.completeness.hasOpenAPI,
            $graphNode.completeness.hasBackend,
            $graphNode.completeness.hasFrontend,
            $graphNode.completeness.hasScreen,
            $graphNode.completeness.hasTraceability,
            $graphNode.completeness.hasScreensCatalog
        )
        
        $completedFields = ($completenessFields | Where-Object { $_ }).Count
        $graphNode.completenessScore = [math]::Round(($completedFields / $completenessFields.Count) * 100, 2)
        
        if ($graphNode.completenessScore -eq 100) {
            $graphNode.completenessStatus = "complete"
        } elseif ($graphNode.completenessScore -ge 50) {
            $graphNode.completenessStatus = "partial"
        } else {
            $graphNode.completenessStatus = "missing"
        }
        
        $operationGraph += $graphNode
    }
    
    # Overall statistics
    $completeOps = ($operationGraph | Where-Object { $_.completenessStatus -eq "complete" }).Count
    $partialOps = ($operationGraph | Where-Object { $_.completenessStatus -eq "partial" }).Count
    $missingOps = ($operationGraph | Where-Object { $_.completenessStatus -eq "missing" }).Count
    
    $overallStats = [PSCustomObject]@{
        totalOperations = $operationGraph.Count
        complete = $completeOps
        partial = $partialOps
        missing = $missingOps
        averageCompletenessScore = if ($operationGraph.Count -gt 0) {
            [math]::Round(($operationGraph | ForEach-Object { $_.completenessScore } | Measure-Object -Average).Average, 2)
        } else { 0 }
    }
    
    # Generate report
    $graphReport = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        overallStatistics = $overallStats
        operations = $operationGraph
    }
    
    $reportPath = Join-Path $ReportsDir "complete-operation-graph.json"
    $graphReport | ConvertTo-Json -Depth 10 | Out-File $reportPath -Encoding UTF8
    
    Write-Host "`n✅ Complete operation graph saved to: $reportPath" -ForegroundColor Green
    
    Write-Host "`n=== Summary ===" -ForegroundColor Cyan
    Write-Host "  Total Operations: $($overallStats.totalOperations)" -ForegroundColor White
    Write-Host "  Complete: $($overallStats.complete)" -ForegroundColor Green
    Write-Host "  Partial: $($overallStats.partial)" -ForegroundColor Yellow
    Write-Host "  Missing: $($overallStats.missing)" -ForegroundColor Red
    Write-Host "  Average Completeness: $($overallStats.averageCompletenessScore)%" -ForegroundColor White
    
    return $graphReport
}
