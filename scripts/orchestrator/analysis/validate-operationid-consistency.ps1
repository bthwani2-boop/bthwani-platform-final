# ======================================================
# Validate OperationId Consistency
# Task 2.1.2: Validate OperationId Consistency (Per Service)
# ======================================================

function Invoke-ValidateOperationIdConsistency {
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
    
    Write-Host "=== Validate OperationId Consistency ===" -ForegroundColor Cyan
    Write-Host "Task 2.1.2: Validate OperationId Consistency (Per Service)" -ForegroundColor Yellow
    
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
    
    $perServiceConsistency = @{}
    $overallIssues = @{
        duplicates = @()
        mismatches = @()
        missingInBackend = @()
        missingInOpenAPI = @()
    }
    
    foreach ($serviceGroup in $openapiByService) {
        $serviceCode = $serviceGroup.Name
        $openapiOps = $serviceGroup.Group
        $backendEnds = $backendByService | Where-Object { $_.Name -eq $serviceCode } | Select-Object -ExpandProperty Group
        
        if (-not $backendEnds) {
            $backendEnds = @()
        }
        
        Write-Host "    Processing $serviceCode : $($openapiOps.Count) OpenAPI ops, $($backendEnds.Count) Backend endpoints" -ForegroundColor Gray
        
        # Collect operationIds from OpenAPI
        $openapiOpIds = @{}
        foreach ($op in $openapiOps) {
            if ($op.operationId) {
                $opId = $op.operationId
                if (-not $openapiOpIds.ContainsKey($opId)) {
                    $openapiOpIds[$opId] = @()
                }
                $openapiOpIds[$opId] += $op
            }
        }
        
        # Collect operationIds from Backend
        $backendOpIds = @{}
        foreach ($endpoint in $backendEnds) {
            if ($endpoint.operationId) {
                $opId = $endpoint.operationId
                if (-not $backendOpIds.ContainsKey($opId)) {
                    $backendOpIds[$opId] = @()
                }
                $backendOpIds[$opId] += $endpoint
            }
        }
        
        # Detect duplicates in OpenAPI
        $openapiDuplicates = @()
        foreach ($opId in $openapiOpIds.Keys) {
            if ($openapiOpIds[$opId].Count -gt 1) {
                $openapiDuplicates += [PSCustomObject]@{
                    operationId = $opId
                    occurrences = $openapiOpIds[$opId].Count
                    operations = $openapiOpIds[$opId]
                    serviceCode = $serviceCode
                    source = "openapi"
                }
            }
        }
        
        # Detect duplicates in Backend
        $backendDuplicates = @()
        foreach ($opId in $backendOpIds.Keys) {
            if ($backendOpIds[$opId].Count -gt 1) {
                $backendDuplicates += [PSCustomObject]@{
                    operationId = $opId
                    occurrences = $backendOpIds[$opId].Count
                    endpoints = $backendOpIds[$opId]
                    serviceCode = $serviceCode
                    source = "backend"
                }
            }
        }
        
        # Detect mismatches (same operationId, different paths/methods)
        $mismatches = @()
        foreach ($opId in $openapiOpIds.Keys) {
            if ($backendOpIds.ContainsKey($opId)) {
                $openapiOpsWithId = $openapiOpIds[$opId]
                $backendEndsWithId = $backendOpIds[$opId]
                
                foreach ($op in $openapiOpsWithId) {
                    foreach ($endpoint in $backendEndsWithId) {
                        $pathMatch = $op.pathNormalized -eq $endpoint.fullPath
                        $methodMatch = $op.method.ToLower() -eq $endpoint.httpMethod.ToLower()
                        
                        if (-not ($pathMatch -and $methodMatch)) {
                            $mismatches += [PSCustomObject]@{
                                operationId = $opId
                                openapiPath = $op.pathNormalized
                                openapiMethod = $op.method
                                backendPath = $endpoint.fullPath
                                backendMethod = $endpoint.httpMethod
                                serviceCode = $serviceCode
                                issue = if (-not $pathMatch -and -not $methodMatch) { "path_and_method_mismatch" } elseif (-not $pathMatch) { "path_mismatch" } else { "method_mismatch" }
                            }
                        }
                    }
                }
            }
        }
        
        # Detect missing in Backend (operationId exists in OpenAPI but not in Backend)
        $missingInBackend = @()
        foreach ($opId in $openapiOpIds.Keys) {
            if (-not $backendOpIds.ContainsKey($opId)) {
                $missingInBackend += [PSCustomObject]@{
                    operationId = $opId
                    openapiOperations = $openapiOpIds[$opId]
                    serviceCode = $serviceCode
                }
            }
        }
        
        # Detect missing in OpenAPI (operationId exists in Backend but not in OpenAPI)
        $missingInOpenAPI = @()
        foreach ($opId in $backendOpIds.Keys) {
            if (-not $openapiOpIds.ContainsKey($opId)) {
                $missingInOpenAPI += [PSCustomObject]@{
                    operationId = $opId
                    backendEndpoints = $backendOpIds[$opId]
                    serviceCode = $serviceCode
                }
            }
        }
        
        # Service consistency report
        $serviceConsistency = [PSCustomObject]@{
            serviceCode = $serviceCode
            openapiOperationIdsCount = $openapiOpIds.Count
            backendOperationIdsCount = $backendOpIds.Count
            uniqueOperationIds = ($openapiOpIds.Keys + $backendOpIds.Keys | Select-Object -Unique).Count
            openapiDuplicates = $openapiDuplicates
            backendDuplicates = $backendDuplicates
            mismatches = $mismatches
            missingInBackend = $missingInBackend
            missingInOpenAPI = $missingInOpenAPI
            consistencyScore = if ($openapiOpIds.Count -gt 0 -and $backendOpIds.Count -gt 0) {
                $matched = ($openapiOpIds.Keys | Where-Object { $backendOpIds.ContainsKey($_) }).Count
                [math]::Round(($matched / [math]::Max($openapiOpIds.Count, $backendOpIds.Count)) * 100, 2)
            } else { 0 }
        }
        
        $perServiceConsistency[$serviceCode] = $serviceConsistency
        
        # Add to overall issues
        $overallIssues.duplicates += $openapiDuplicates
        $overallIssues.duplicates += $backendDuplicates
        $overallIssues.mismatches += $mismatches
        $overallIssues.missingInBackend += $missingInBackend
        $overallIssues.missingInOpenAPI += $missingInOpenAPI
    }
    
    # Overall statistics
    $overallStats = [PSCustomObject]@{
        totalServices = $perServiceConsistency.Count
        totalOpenAPIOperationIds = ($openapiByService | ForEach-Object { ($_.Group | Where-Object { $_.operationId }).Count } | Measure-Object -Sum).Sum
        totalBackendOperationIds = ($backendByService | ForEach-Object { ($_.Group | Where-Object { $_.operationId }).Count } | Measure-Object -Sum).Sum
        totalDuplicates = $overallIssues.duplicates.Count
        totalMismatches = $overallIssues.mismatches.Count
        totalMissingInBackend = $overallIssues.missingInBackend.Count
        totalMissingInOpenAPI = $overallIssues.missingInOpenAPI.Count
        averageConsistencyScore = if ($perServiceConsistency.Count -gt 0) {
            [math]::Round(($perServiceConsistency.Values | ForEach-Object { $_.consistencyScore } | Measure-Object -Average).Average, 2)
        } else { 0 }
    }
    
    # Save per-service reports
    $perServiceDir = Join-Path $ReportsDir "per-service"
    if (-not (Test-Path $perServiceDir)) {
        New-Item -ItemType Directory -Path $perServiceDir -Force | Out-Null
    }
    
    foreach ($serviceCode in $perServiceConsistency.Keys) {
        $serviceDir = Join-Path $perServiceDir $serviceCode
        if (-not (Test-Path $serviceDir)) {
            New-Item -ItemType Directory -Path $serviceDir -Force | Out-Null
        }
        
        $serviceReportPath = Join-Path $serviceDir "operationid-consistency.json"
        $perServiceConsistency[$serviceCode] | ConvertTo-Json -Depth 10 | Out-File $serviceReportPath -Encoding UTF8
    }
    
    # Save overall report
    $report = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        overallStatistics = $overallStats
        perServiceConsistency = $perServiceConsistency
        overallIssues = $overallIssues
    }
    
    $reportPath = Join-Path $ReportsDir "operationid-consistency.json"
    $report | ConvertTo-Json -Depth 10 | Out-File $reportPath -Encoding UTF8
    
    Write-Host "`n✅ OperationId consistency report saved to: $reportPath" -ForegroundColor Green
    
    Write-Host "`n=== Summary ===" -ForegroundColor Cyan
    Write-Host "  Total Services: $($overallStats.totalServices)" -ForegroundColor White
    Write-Host "  OpenAPI OperationIds: $($overallStats.totalOpenAPIOperationIds)" -ForegroundColor Cyan
    Write-Host "  Backend OperationIds: $($overallStats.totalBackendOperationIds)" -ForegroundColor Magenta
    Write-Host "  Duplicates: $($overallStats.totalDuplicates)" -ForegroundColor Yellow
    Write-Host "  Mismatches: $($overallStats.totalMismatches)" -ForegroundColor Red
    Write-Host "  Missing in Backend: $($overallStats.totalMissingInBackend)" -ForegroundColor Yellow
    Write-Host "  Missing in OpenAPI: $($overallStats.totalMissingInOpenAPI)" -ForegroundColor Yellow
    Write-Host "  Average Consistency Score: $($overallStats.averageConsistencyScore)%" -ForegroundColor Green
    
    return $report
}
