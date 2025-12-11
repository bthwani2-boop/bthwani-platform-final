# Task 2.1.2: Validate OperationId Consistency (Per Service)
# APPLY MODE - Complete all steps

param(
    [string]$RepoRoot = (Get-Location).Path
)

$ErrorActionPreference = "Stop"

# Paths
$ReportsDir = Join-Path $RepoRoot "registry\orchestrator\reports"
$SSOTDir = Join-Path $RepoRoot "registry\master"
$PerServiceDir = Join-Path $ReportsDir "per-service"

Write-Host "=== Task 2.1.2: Validate OperationId Consistency ===" -ForegroundColor Cyan
Write-Host ""

# ============================================================================
# Step 2.1.2.1: Load Source Data
# ============================================================================

Write-Host "Step 2.1.2.1: Loading source data..." -ForegroundColor Yellow

# Load OpenAPI operations
$openApiOps = Import-Csv (Join-Path $SSOTDir "Master_OPERATIONS_UNIVERSE_normalized.csv")
Write-Host "  ✅ Loaded $($openApiOps.Count) OpenAPI operations" -ForegroundColor Green

# Load Backend endpoints
$backendRoutes = Import-Csv (Join-Path $SSOTDir "Master_ROUTES_BACKEND.csv")
Write-Host "  ✅ Loaded $($backendRoutes.Count) Backend endpoints" -ForegroundColor Green

# Load mapping report
$mappingReport = Get-Content (Join-Path $ReportsDir "mapping-openapi-backend.json") -Raw | ConvertFrom-Json
Write-Host "  ✅ Loaded mapping report" -ForegroundColor Green

# Load unified index for services
$unifiedIndex = Get-Content (Join-Path $ReportsDir "phase1-unified-index.json") -Raw | ConvertFrom-Json
$services = $unifiedIndex.index.byService.PSObject.Properties.Name
Write-Host "  ✅ Loaded $($services.Count) services" -ForegroundColor Green

Write-Host ""

# ============================================================================
# Step 2.1.2.2: Extract OperationIds (Per Service)
# ============================================================================

Write-Host "Step 2.1.2.2: Extracting OperationIds per service..." -ForegroundColor Yellow

$serviceOperationIds = @{}

foreach ($service in $services) {
    $serviceOperationIds[$service] = @{
        openApiOpIds = @{}
        backendOpIds = @{}
    }
    
    # Extract from OpenAPI
    foreach ($op in $openApiOps) {
        if ($op.service -eq $service -or ($service -eq "UNKNOWN" -and (-not $op.service -or $op.service -eq ""))) {
            $opId = $op.operationId
            if ($opId -and $opId -ne "" -and $opId -ne "UNKNOWN") {
                if (-not $serviceOperationIds[$service].openApiOpIds.ContainsKey($opId)) {
                    $serviceOperationIds[$service].openApiOpIds[$opId] = @()
                }
                $serviceOperationIds[$service].openApiOpIds[$opId] += $op
            }
        }
    }
    
    # Extract from Backend
    foreach ($route in $backendRoutes) {
        if ($route.serviceHint -eq $service -or ($service -eq "UNKNOWN" -and (-not $route.serviceHint -or $route.serviceHint -eq ""))) {
            $opId = $route.operationId
            if ($opId -and $opId -ne "" -and $opId -ne "UNKNOWN") {
                if (-not $serviceOperationIds[$service].backendOpIds.ContainsKey($opId)) {
                    $serviceOperationIds[$service].backendOpIds[$opId] = @()
                }
                $serviceOperationIds[$service].backendOpIds[$opId] += $route
            }
        }
    }
}

Write-Host "  ✅ Extracted OperationIds for $($services.Count) services" -ForegroundColor Green
Write-Host ""

# ============================================================================
# Step 2.1.2.3: Detect Duplicate OperationIds (Per Service)
# ============================================================================

Write-Host "Step 2.1.2.3: Detecting duplicate OperationIds..." -ForegroundColor Yellow

$serviceDuplicates = @{}

foreach ($service in $services) {
    $serviceDuplicates[$service] = @{
        openApi = @()
        backend = @()
        crossSource = @()
    }
    
    # Duplicates in OpenAPI
    foreach ($opId in $serviceOperationIds[$service].openApiOpIds.Keys) {
        $ops = $serviceOperationIds[$service].openApiOpIds[$opId]
        if ($ops.Count -gt 1) {
            $paths = $ops | Select-Object -ExpandProperty path -Unique
            $methods = $ops | Select-Object -ExpandProperty method -Unique
            
            $serviceDuplicates[$service].openApi += [PSCustomObject]@{
                operationId = $opId
                count = $ops.Count
                paths = @($paths)
                methods = @($methods)
                operations = $ops
            }
        }
    }
    
    # Duplicates in Backend
    foreach ($opId in $serviceOperationIds[$service].backendOpIds.Keys) {
        $endpoints = $serviceOperationIds[$service].backendOpIds[$opId]
        if ($endpoints.Count -gt 1) {
            $paths = $endpoints | Select-Object -ExpandProperty path -Unique
            $methods = $endpoints | Select-Object -ExpandProperty method -Unique
            
            $serviceDuplicates[$service].backend += [PSCustomObject]@{
                operationId = $opId
                count = $endpoints.Count
                paths = @($paths)
                methods = @($methods)
                endpoints = $endpoints
            }
        }
    }
    
    # Cross-source duplicates (same operationId in both but different paths/methods)
    foreach ($opId in $serviceOperationIds[$service].openApiOpIds.Keys) {
        if ($serviceOperationIds[$service].backendOpIds.ContainsKey($opId)) {
            $openApiOps = $serviceOperationIds[$service].openApiOpIds[$opId]
            $backendEndpoints = $serviceOperationIds[$service].backendOpIds[$opId]
            
            $openApiPaths = $openApiOps | Select-Object -ExpandProperty path -Unique
            $openApiMethods = $openApiOps | Select-Object -ExpandProperty method -Unique
            $backendPaths = $backendEndpoints | Select-Object -ExpandProperty path -Unique
            $backendMethods = $backendEndpoints | Select-Object -ExpandProperty method -Unique
            
            $pathConflict = (Compare-Object $openApiPaths $backendPaths -IncludeEqual | Where-Object { $_.SideIndicator -ne "==" }).Count -gt 0
            $methodConflict = (Compare-Object $openApiMethods $backendMethods -IncludeEqual | Where-Object { $_.SideIndicator -ne "==" }).Count -gt 0
            
            if ($pathConflict -or $methodConflict) {
                $serviceDuplicates[$service].crossSource += [PSCustomObject]@{
                    operationId = $opId
                    openApiPaths = @($openApiPaths)
                    backendPaths = @($backendPaths)
                    openApiMethods = @($openApiMethods)
                    backendMethods = @($backendMethods)
                    pathConflict = $pathConflict
                    methodConflict = $methodConflict
                    openApiOperations = $openApiOps
                    backendEndpoints = $backendEndpoints
                }
            }
        }
    }
}

$totalOpenApiDups = ($serviceDuplicates.Values | ForEach-Object { $_.openApi.Count } | Measure-Object -Sum).Sum
$totalBackendDups = ($serviceDuplicates.Values | ForEach-Object { $_.backend.Count } | Measure-Object -Sum).Sum
$totalCrossSourceDups = ($serviceDuplicates.Values | ForEach-Object { $_.crossSource.Count } | Measure-Object -Sum).Sum

Write-Host "  ✅ Found $totalOpenApiDups OpenAPI duplicates" -ForegroundColor Green
Write-Host "  ✅ Found $totalBackendDups Backend duplicates" -ForegroundColor Green
Write-Host "  ✅ Found $totalCrossSourceDups cross-source duplicates" -ForegroundColor Green
Write-Host ""

# ============================================================================
# Step 2.1.2.4: Validate OperationId Consistency (Per Service)
# ============================================================================

Write-Host "Step 2.1.2.4: Validating OperationId consistency..." -ForegroundColor Yellow

$serviceConsistency = @{}

foreach ($service in $services) {
    $serviceConsistency[$service] = @{
        consistent = @()
        inconsistent = @()
        missingInBackend = @()
        missingInOpenApi = @()
    }
    
    # Check OpenAPI operationIds
    foreach ($opId in $serviceOperationIds[$service].openApiOpIds.Keys) {
        $openApiOps = $serviceOperationIds[$service].openApiOpIds[$opId]
        
        if ($serviceOperationIds[$service].backendOpIds.ContainsKey($opId)) {
            $backendEndpoints = $serviceOperationIds[$service].backendOpIds[$opId]
            
            # Check if paths and methods match
            $allConsistent = $true
            $pathMismatches = @()
            $methodMismatches = @()
            
            foreach ($op in $openApiOps) {
                $matched = $false
                foreach ($ep in $backendEndpoints) {
                    if ($op.path -and $ep.path -and $op.path.ToLowerInvariant() -eq $ep.pathLower -and $op.method -eq $ep.method) {
                        $matched = $true
                        break
                    }
                }
                if (-not $matched) {
                    $allConsistent = $false
                    $pathMismatches += $op
                }
            }
            
            if ($allConsistent) {
                $serviceConsistency[$service].consistent += [PSCustomObject]@{
                    operationId = $opId
                    openApiOperations = $openApiOps
                    backendEndpoints = $backendEndpoints
                }
            } else {
                $serviceConsistency[$service].inconsistent += [PSCustomObject]@{
                    operationId = $opId
                    openApiOperations = $openApiOps
                    backendEndpoints = $backendEndpoints
                    conflicts = @{
                        pathMismatch = ($pathMismatches.Count -gt 0)
                        methodMismatch = ($methodMismatches.Count -gt 0)
                    }
                }
            }
        } else {
            $serviceConsistency[$service].missingInBackend += [PSCustomObject]@{
                operationId = $opId
                openApiOperations = $openApiOps
            }
        }
    }
    
    # Check Backend operationIds
    foreach ($opId in $serviceOperationIds[$service].backendOpIds.Keys) {
        if (-not $serviceOperationIds[$service].openApiOpIds.ContainsKey($opId)) {
            $backendEndpoints = $serviceOperationIds[$service].backendOpIds[$opId]
            $serviceConsistency[$service].missingInOpenApi += [PSCustomObject]@{
                operationId = $opId
                backendEndpoints = $backendEndpoints
            }
        }
    }
}

$totalConsistent = ($serviceConsistency.Values | ForEach-Object { $_.consistent.Count } | Measure-Object -Sum).Sum
$totalInconsistent = ($serviceConsistency.Values | ForEach-Object { $_.inconsistent.Count } | Measure-Object -Sum).Sum

Write-Host "  ✅ Found $totalConsistent consistent OperationIds" -ForegroundColor Green
Write-Host "  ✅ Found $totalInconsistent inconsistent OperationIds" -ForegroundColor Green
Write-Host ""

# ============================================================================
# Step 2.1.2.5: Classify Inconsistencies (Per Service)
# ============================================================================

Write-Host "Step 2.1.2.5: Classifying inconsistencies..." -ForegroundColor Yellow

$serviceInconsistencies = @{}

foreach ($service in $services) {
    $serviceInconsistencies[$service] = @{
        duplicate_in_openapi = @($serviceDuplicates[$service].openApi)
        duplicate_in_backend = @($serviceDuplicates[$service].backend)
        cross_source_duplicate = @($serviceDuplicates[$service].crossSource)
        path_mismatch = @()
        method_mismatch = @()
        missing_in_backend = @($serviceConsistency[$service].missingInBackend)
        missing_in_openapi = @($serviceConsistency[$service].missingInOpenApi)
    }
    
    # Classify inconsistent operationIds
    foreach ($inc in $serviceConsistency[$service].inconsistent) {
        if ($inc.conflicts.pathMismatch) {
            $serviceInconsistencies[$service].path_mismatch += $inc
        }
        if ($inc.conflicts.methodMismatch) {
            $serviceInconsistencies[$service].method_mismatch += $inc
        }
    }
    
    # Calculate severity
    $highSeverity = $serviceInconsistencies[$service].cross_source_duplicate.Count + $serviceInconsistencies[$service].path_mismatch.Count + $serviceInconsistencies[$service].method_mismatch.Count
    $mediumSeverity = $serviceInconsistencies[$service].duplicate_in_openapi.Count + $serviceInconsistencies[$service].duplicate_in_backend.Count
    $lowSeverity = $serviceInconsistencies[$service].missing_in_backend.Count + $serviceInconsistencies[$service].missing_in_openapi.Count
    
    $serviceInconsistencies[$service].severityCounts = @{
        high = $highSeverity
        medium = $mediumSeverity
        low = $lowSeverity
    }
}

Write-Host "  ✅ Classified inconsistencies for all services" -ForegroundColor Green
Write-Host ""

# ============================================================================
# Step 2.1.2.6: Generate Per-Service Reports
# ============================================================================

Write-Host "Step 2.1.2.6: Generating per-service reports..." -ForegroundColor Yellow

foreach ($service in $services) {
    $serviceDir = Join-Path $PerServiceDir $service
    if (-not (Test-Path $serviceDir)) {
        New-Item -ItemType Directory -Path $serviceDir -Force | Out-Null
    }
    
    $totalOpenApiOpIds = $serviceOperationIds[$service].openApiOpIds.Keys.Count
    $totalBackendOpIds = $serviceOperationIds[$service].backendOpIds.Keys.Count
    $consistentCount = $serviceConsistency[$service].consistent.Count
    $duplicatesCount = $serviceDuplicates[$service].openApi.Count + $serviceDuplicates[$service].backend.Count + $serviceDuplicates[$service].crossSource.Count
    $inconsistenciesCount = $serviceConsistency[$service].inconsistent.Count + $serviceConsistency[$service].missingInBackend.Count + $serviceConsistency[$service].missingInOpenApi.Count
    
    $serviceReport = @{
        service = $service
        generatedAt = (Get-Date).ToUniversalTime().ToString("o")
        statistics = @{
            totalOpenApiOperationIds = $totalOpenApiOpIds
            totalBackendOperationIds = $totalBackendOpIds
            consistent = $consistentCount
            duplicates = $duplicatesCount
            inconsistencies = $inconsistenciesCount
            bySeverity = $serviceInconsistencies[$service].severityCounts
        }
        duplicates = @{
            openApi = @($serviceDuplicates[$service].openApi | ForEach-Object {
                @{
                    operationId = $_.operationId
                    count = $_.count
                    paths = $_.paths
                    methods = $_.methods
                }
            })
            backend = @($serviceDuplicates[$service].backend | ForEach-Object {
                @{
                    operationId = $_.operationId
                    count = $_.count
                    paths = $_.paths
                    methods = $_.methods
                }
            })
            crossSource = @($serviceDuplicates[$service].crossSource | ForEach-Object {
                @{
                    operationId = $_.operationId
                    openApiPaths = $_.openApiPaths
                    backendPaths = $_.backendPaths
                    openApiMethods = $_.openApiMethods
                    backendMethods = $_.backendMethods
                    pathConflict = $_.pathConflict
                    methodConflict = $_.methodConflict
                }
            })
        }
        inconsistencies = @{
            path_mismatch = @($serviceInconsistencies[$service].path_mismatch | ForEach-Object {
                @{
                    operationId = $_.operationId
                    conflicts = $_.conflicts
                }
            })
            method_mismatch = @($serviceInconsistencies[$service].method_mismatch | ForEach-Object {
                @{
                    operationId = $_.operationId
                    conflicts = $_.conflicts
                }
            })
            missing_in_backend = @($serviceInconsistencies[$service].missing_in_backend | ForEach-Object {
                @{
                    operationId = $_.operationId
                }
            })
            missing_in_openapi = @($serviceInconsistencies[$service].missing_in_openapi | ForEach-Object {
                @{
                    operationId = $_.operationId
                }
            })
        }
        consistent = @($serviceConsistency[$service].consistent | ForEach-Object {
            @{
                operationId = $_.operationId
            }
        })
    }
    
    $serviceReportPath = Join-Path $serviceDir "operationid-consistency.json"
    $serviceReport | ConvertTo-Json -Depth 10 | Out-File -FilePath $serviceReportPath -Encoding UTF8
}

Write-Host "  ✅ Generated reports for $($services.Count) services" -ForegroundColor Green
Write-Host ""

# ============================================================================
# Step 2.1.2.7: Generate Global Report & Update SSOT
# ============================================================================

Write-Host "Step 2.1.2.7: Generating global report and updating SSOT..." -ForegroundColor Yellow

# Aggregate statistics
$totalOpenApiOpIds = ($serviceOperationIds.Values | ForEach-Object { $_.openApiOpIds.Keys.Count } | Measure-Object -Sum).Sum
$totalBackendOpIds = ($serviceOperationIds.Values | ForEach-Object { $_.backendOpIds.Keys.Count } | Measure-Object -Sum).Sum
$totalConsistent = ($serviceConsistency.Values | ForEach-Object { $_.consistent.Count } | Measure-Object -Sum).Sum
$totalDuplicates = $totalOpenApiDups + $totalBackendDups + $totalCrossSourceDups
$totalInconsistencies = ($serviceConsistency.Values | ForEach-Object { 
    $_.inconsistent.Count + $_.missingInBackend.Count + $_.missingInOpenApi.Count 
} | Measure-Object -Sum).Sum

$totalHighSeverity = ($serviceInconsistencies.Values | ForEach-Object { $_.severityCounts.high } | Measure-Object -Sum).Sum
$totalMediumSeverity = ($serviceInconsistencies.Values | ForEach-Object { $_.severityCounts.medium } | Measure-Object -Sum).Sum
$totalLowSeverity = ($serviceInconsistencies.Values | ForEach-Object { $_.severityCounts.low } | Measure-Object -Sum).Sum

# Build service statistics
$byServiceStats = @{}
foreach ($service in $services) {
    $byServiceStats[$service] = @{
        totalOpenApiOperationIds = $serviceOperationIds[$service].openApiOpIds.Keys.Count
        totalBackendOperationIds = $serviceOperationIds[$service].backendOpIds.Keys.Count
        consistent = $serviceConsistency[$service].consistent.Count
        duplicates = $serviceDuplicates[$service].openApi.Count + $serviceDuplicates[$service].backend.Count + $serviceDuplicates[$service].crossSource.Count
        inconsistencies = $serviceConsistency[$service].inconsistent.Count + $serviceConsistency[$service].missingInBackend.Count + $serviceConsistency[$service].missingInOpenApi.Count
        bySeverity = $serviceInconsistencies[$service].severityCounts
    }
}

# Build global report
$globalReport = @{
    generatedAt = (Get-Date).ToUniversalTime().ToString("o")
    repoRoot = $RepoRoot
    statistics = @{
        totalOpenApiOperationIds = $totalOpenApiOpIds
        totalBackendOperationIds = $totalBackendOpIds
        totalConsistent = $totalConsistent
        totalDuplicates = $totalDuplicates
        totalInconsistencies = $totalInconsistencies
        bySeverity = @{
            high = $totalHighSeverity
            medium = $totalMediumSeverity
            low = $totalLowSeverity
        }
        byService = $byServiceStats
    }
    duplicates = @{
        openApi = @($serviceDuplicates.Values | ForEach-Object { $_.openApi } | ForEach-Object {
            @{
                operationId = $_.operationId
                count = $_.count
                paths = $_.paths
                methods = $_.methods
            }
        })
        backend = @($serviceDuplicates.Values | ForEach-Object { $_.backend } | ForEach-Object {
            @{
                operationId = $_.operationId
                count = $_.count
                paths = $_.paths
                methods = $_.methods
            }
        })
        crossSource = @($serviceDuplicates.Values | ForEach-Object { $_.crossSource } | ForEach-Object {
            @{
                operationId = $_.operationId
                openApiPaths = $_.openApiPaths
                backendPaths = $_.backendPaths
                openApiMethods = $_.openApiMethods
                backendMethods = $_.backendMethods
                pathConflict = $_.pathConflict
                methodConflict = $_.methodConflict
            }
        })
    }
    inconsistencies = @{
        path_mismatch = @($serviceConsistency.Values | ForEach-Object { $_.inconsistent } | Where-Object { $_.conflicts.pathMismatch } | ForEach-Object {
            @{
                operationId = $_.operationId
            }
        })
        method_mismatch = @($serviceConsistency.Values | ForEach-Object { $_.inconsistent } | Where-Object { $_.conflicts.methodMismatch } | ForEach-Object {
            @{
                operationId = $_.operationId
            }
        })
        missing_in_backend = @($serviceConsistency.Values | ForEach-Object { $_.missingInBackend } | ForEach-Object {
            @{
                operationId = $_.operationId
            }
        })
        missing_in_openapi = @($serviceConsistency.Values | ForEach-Object { $_.missingInOpenApi } | ForEach-Object {
            @{
                operationId = $_.operationId
            }
        })
    }
    consistent = @($serviceConsistency.Values | ForEach-Object { $_.consistent } | ForEach-Object {
        @{
            operationId = $_.operationId
        }
    })
}

# Save global report
$globalReportPath = Join-Path $ReportsDir "operationid-consistency.json"
$globalReport | ConvertTo-Json -Depth 10 | Out-File -FilePath $globalReportPath -Encoding UTF8

Write-Host "  ✅ Global report saved to: $globalReportPath" -ForegroundColor Green

# Update SSOT_INDEX.json
$ssotIndexPath = Join-Path $RepoRoot "registry\SSOT_INDEX.json"
$ssotIndex = Get-Content $ssotIndexPath -Raw | ConvertFrom-Json

$operationIdEntry = $ssotIndex.services | Where-Object { $_.code -eq "OPERATIONID-CONSISTENCY" }
if (-not $operationIdEntry) {
    $operationIdEntry = [PSCustomObject]@{
        code = "OPERATIONID-CONSISTENCY"
        name = "OperationId Consistency Validation"
        status = "ACTIVE"
        owner = "Platform Governance"
        notes = @("Validates OperationId consistency between OpenAPI and Backend per service")
        artifacts = @{}
        statistics = @{}
    }
    $ssotIndex.services += $operationIdEntry
}

$operationIdEntry.artifacts.report = "registry/orchestrator/reports/operationid-consistency.json"
$operationIdEntry.statistics = @{
    totalOpenApiOperationIds = $totalOpenApiOpIds
    totalBackendOperationIds = $totalBackendOpIds
    totalConsistent = $totalConsistent
    totalDuplicates = $totalDuplicates
    totalInconsistencies = $totalInconsistencies
    bySeverity = $globalReport.statistics.bySeverity
    byService = $byServiceStats
}

$ssotIndex.updated_at = (Get-Date).ToUniversalTime().ToString("o")
$ssotIndex | ConvertTo-Json -Depth 10 | Out-File -FilePath $ssotIndexPath -Encoding UTF8

Write-Host "  ✅ SSOT_INDEX.json updated" -ForegroundColor Green
Write-Host ""

Write-Host "=== Task 2.1.2 Complete ===" -ForegroundColor Cyan
Write-Host "  Total OpenAPI OperationIds: $totalOpenApiOpIds" -ForegroundColor White
Write-Host "  Total Backend OperationIds: $totalBackendOpIds" -ForegroundColor White
Write-Host "  Consistent: $totalConsistent" -ForegroundColor White
Write-Host "  Duplicates: $totalDuplicates" -ForegroundColor White
Write-Host "  Inconsistencies: $totalInconsistencies" -ForegroundColor White
Write-Host "  High severity: $totalHighSeverity" -ForegroundColor White
Write-Host "  Medium severity: $totalMediumSeverity" -ForegroundColor White
Write-Host "  Low severity: $totalLowSeverity" -ForegroundColor White









