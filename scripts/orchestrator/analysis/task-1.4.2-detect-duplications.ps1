# Task 1.4.2: Detect Duplications
# APPLY MODE - Complete all steps

param(
    [string]$RepoRoot = (Get-Location).Path
)

$ErrorActionPreference = "Stop"

# Paths
$ReportsDir = Join-Path $RepoRoot "registry\orchestrator\reports"
$SSOTDir = Join-Path $RepoRoot "registry\master"

Write-Host "=== Task 1.4.2: Detect Duplications ===" -ForegroundColor Cyan
Write-Host ""

# ============================================================================
# Step 1.4.2.1: Load All Operations & Endpoints
# ============================================================================

Write-Host "Step 1.4.2.1: Loading all operations and endpoints..." -ForegroundColor Yellow

# Load OpenAPI operations
$openApiOps = Import-Csv (Join-Path $SSOTDir "Master_OPERATIONS_UNIVERSE_normalized.csv")
Write-Host "  ✅ Loaded $($openApiOps.Count) OpenAPI operations" -ForegroundColor Green

# Load Backend endpoints
$backendReport = Get-Content (Join-Path $ReportsDir "backend-endpoints-discovery.json") -Raw | ConvertFrom-Json
$backendEndpoints = $backendReport.endpoints
Write-Host "  ✅ Loaded $($backendEndpoints.Count) Backend endpoints" -ForegroundColor Green

# Load Mobile API calls
$mobileReport = Get-Content (Join-Path $ReportsDir "mobile-api-calls-discovery.json") -Raw | ConvertFrom-Json
$mobileCalls = $mobileReport.apiCalls
Write-Host "  ✅ Loaded $($mobileCalls.Count) Mobile API calls" -ForegroundColor Green

# Load Web API calls
$webReport = Get-Content (Join-Path $ReportsDir "web-api-calls-discovery.json") -Raw | ConvertFrom-Json
$webCalls = $webReport.apiCalls
Write-Host "  ✅ Loaded $($webCalls.Count) Web API calls" -ForegroundColor Green

# Normalize and merge all operations/endpoints into unified list
$allOperations = @()

# Add OpenAPI operations
foreach ($op in $openApiOps) {
    $allOperations += [PSCustomObject]@{
        source = "OpenAPI"
        operationId = $op.operationId
        path = $op.path
        pathLower = $op.path.ToLowerInvariant()
        method = $op.method
        service = $op.service
        surface = "openapi"
        sourceFile = $op.sourceFile
        normalized = $true
    }
}

# Add Backend endpoints
foreach ($ep in $backendEndpoints) {
    $allOperations += [PSCustomObject]@{
        source = "Backend"
        operationId = $ep.operationId
        path = $ep.path
        pathLower = $ep.pathLower
        method = $ep.method
        service = $ep.serviceHint
        surface = "backend"
        sourceFile = $ep.sourceFile
        normalized = $ep.normalized
    }
}

# Add Mobile API calls
foreach ($call in $mobileCalls) {
    $allOperations += [PSCustomObject]@{
        source = "Frontend-Mobile"
        operationId = $call.operationId
        path = $call.path
        pathLower = $call.pathLower
        method = $call.method
        service = $call.serviceHint
        surface = $call.app
        sourceFile = $call.sourceFile
        normalized = $call.normalized
    }
}

# Add Web API calls
foreach ($call in $webCalls) {
    $allOperations += [PSCustomObject]@{
        source = "Frontend-Web"
        operationId = $call.operationId
        path = $call.path
        pathLower = $call.pathLower
        method = $call.method
        service = $call.serviceHint
        surface = $call.surface
        sourceFile = $call.sourceFile
        normalized = $call.normalized
    }
}

Write-Host "  ✅ Total operations merged: $($allOperations.Count)" -ForegroundColor Green
Write-Host ""

# ============================================================================
# Step 1.4.2.2: Find Duplicate OperationIds
# ============================================================================

Write-Host "Step 1.4.2.2: Finding duplicate OperationIds..." -ForegroundColor Yellow

$operationIdMap = @{}
foreach ($op in $allOperations) {
    if ($op.operationId -and $op.operationId -ne "" -and $op.operationId -ne "UNKNOWN") {
        if (-not $operationIdMap.ContainsKey($op.operationId)) {
            $operationIdMap[$op.operationId] = @()
        }
        $operationIdMap[$op.operationId] += $op
    }
}

$duplicateOperationIds = @()
foreach ($opId in $operationIdMap.Keys) {
    $ops = $operationIdMap[$opId]
    if ($ops.Count -gt 1) {
        $paths = $ops | Select-Object -ExpandProperty path -Unique
        $methods = $ops | Select-Object -ExpandProperty method -Unique
        $sources = $ops | Select-Object -ExpandProperty source -Unique
        $services = $ops | Select-Object -ExpandProperty service -Unique
        
        $hasConflict = ($paths.Count -gt 1) -or ($methods.Count -gt 1)
        
        $duplicateOperationIds += [PSCustomObject]@{
            operationId = $opId
            count = $ops.Count
            sources = $sources
            paths = $paths
            methods = $methods
            services = $services
            conflict = $hasConflict
            operations = $ops
        }
    }
}

Write-Host "  ✅ Found $($duplicateOperationIds.Count) duplicate OperationIds" -ForegroundColor Green
Write-Host ""

# ============================================================================
# Step 1.4.2.3: Find Duplicate Paths (Path + Method)
# ============================================================================

Write-Host "Step 1.4.2.3: Finding duplicate Paths (Path + Method)..." -ForegroundColor Yellow

$pathMethodMap = @{}
foreach ($op in $allOperations) {
    $key = "$($op.pathLower)|$($op.method)"
    if (-not $pathMethodMap.ContainsKey($key)) {
        $pathMethodMap[$key] = @()
    }
    $pathMethodMap[$key] += $op
}

$duplicatePaths = @()
foreach ($key in $pathMethodMap.Keys) {
    $ops = $pathMethodMap[$key]
    if ($ops.Count -gt 1) {
        $parts = $key -split '\|'
        $path = $parts[0]
        $method = $parts[1]
        
        $operationIds = $ops | Where-Object { $_.operationId -and $_.operationId -ne "" -and $_.operationId -ne "UNKNOWN" } | Select-Object -ExpandProperty operationId -Unique
        $sources = $ops | Select-Object -ExpandProperty source -Unique
        $services = $ops | Select-Object -ExpandProperty service -Unique
        
        $hasConflict = ($operationIds.Count -gt 1)
        
        $duplicatePaths += [PSCustomObject]@{
            path = $path
            method = $method
            count = $ops.Count
            sources = $sources
            operationIds = $operationIds
            services = $services
            conflict = $hasConflict
            operations = $ops
        }
    }
}

Write-Host "  ✅ Found $($duplicatePaths.Count) duplicate Paths" -ForegroundColor Green
Write-Host ""

# ============================================================================
# Step 1.4.2.4: Find Duplicate Paths Across Services
# ============================================================================

Write-Host "Step 1.4.2.4: Finding duplicate Paths across Services..." -ForegroundColor Yellow

$servicePathMap = @{}
foreach ($op in $allOperations) {
    if ($op.service -and $op.service -ne "" -and $op.service -ne "UNKNOWN") {
        $key = "$($op.pathLower)|$($op.method)"
        if (-not $servicePathMap.ContainsKey($key)) {
            $servicePathMap[$key] = @{}
        }
        if (-not $servicePathMap[$key].ContainsKey($op.service)) {
            $servicePathMap[$key][$op.service] = @()
        }
        $servicePathMap[$key][$op.service] += $op
    }
}

$crossServiceDuplicates = @()
foreach ($key in $servicePathMap.Keys) {
    $services = $servicePathMap[$key].Keys
    if ($services.Count -gt 1) {
        $parts = $key -split '\|'
        $path = $parts[0]
        $method = $parts[1]
        
        $allOps = @()
        foreach ($svc in $services) {
            $allOps += $servicePathMap[$key][$svc]
        }
        
        $operationIds = $allOps | Where-Object { $_.operationId -and $_.operationId -ne "" -and $_.operationId -ne "UNKNOWN" } | Select-Object -ExpandProperty operationId -Unique
        
        $hasConflict = ($operationIds.Count -gt 1)
        
        $crossServiceDuplicates += [PSCustomObject]@{
            path = $path
            method = $method
            services = $services
            operationIds = $operationIds
            conflict = $hasConflict
            operations = $allOps
        }
    }
}

Write-Host "  ✅ Found $($crossServiceDuplicates.Count) cross-service duplicates" -ForegroundColor Green
Write-Host ""

# ============================================================================
# Step 1.4.2.5: Find Duplicate Paths Across Surfaces
# ============================================================================

Write-Host "Step 1.4.2.5: Finding duplicate Paths across Surfaces..." -ForegroundColor Yellow

$surfacePathMap = @{}
foreach ($op in $allOperations) {
    if ($op.surface -and $op.surface -ne "" -and $op.surface -ne "openapi" -and $op.surface -ne "backend") {
        $key = "$($op.pathLower)|$($op.method)"
        if (-not $surfacePathMap.ContainsKey($key)) {
            $surfacePathMap[$key] = @{}
        }
        if (-not $surfacePathMap[$key].ContainsKey($op.surface)) {
            $surfacePathMap[$key][$op.surface] = @()
        }
        $surfacePathMap[$key][$op.surface] += $op
    }
}

$crossSurfaceDuplicates = @()
foreach ($key in $surfacePathMap.Keys) {
    $surfaces = $surfacePathMap[$key].Keys
    if ($surfaces.Count -gt 1) {
        $parts = $key -split '\|'
        $path = $parts[0]
        $method = $parts[1]
        
        $allOps = @()
        foreach ($surf in $surfaces) {
            $allOps += $surfacePathMap[$key][$surf]
        }
        
        $operationIds = $allOps | Where-Object { $_.operationId -and $_.operationId -ne "" -and $_.operationId -ne "UNKNOWN" } | Select-Object -ExpandProperty operationId -Unique
        
        $hasConflict = ($operationIds.Count -gt 1)
        
        $crossSurfaceDuplicates += [PSCustomObject]@{
            path = $path
            method = $method
            surfaces = $surfaces
            operationIds = $operationIds
            conflict = $hasConflict
            operations = $allOps
        }
    }
}

Write-Host "  ✅ Found $($crossSurfaceDuplicates.Count) cross-surface duplicates" -ForegroundColor Green
Write-Host ""

# ============================================================================
# Step 1.4.2.6: Classify Duplications
# ============================================================================

Write-Host "Step 1.4.2.6: Classifying duplications..." -ForegroundColor Yellow

$classifiedDuplicates = @{
    harmless = @()
    conflicting = @()
    crossService = @()
    crossSurface = @()
}

# Classify OperationId duplicates
foreach ($dup in $duplicateOperationIds) {
    if ($dup.conflict) {
        $classifiedDuplicates.conflicting += $dup
    } else {
        $classifiedDuplicates.harmless += $dup
    }
}

# Classify Path duplicates
foreach ($dup in $duplicatePaths) {
    if ($dup.conflict) {
        $classifiedDuplicates.conflicting += $dup
    } else {
        $classifiedDuplicates.harmless += $dup
    }
}

# Add cross-service duplicates
$classifiedDuplicates.crossService = $crossServiceDuplicates

# Add cross-surface duplicates
$classifiedDuplicates.crossSurface = $crossSurfaceDuplicates

# Calculate severity
$severityCounts = @{
    low = $classifiedDuplicates.harmless.Count
    medium = $classifiedDuplicates.crossService.Count + $classifiedDuplicates.crossSurface.Count
    high = $classifiedDuplicates.conflicting.Count
}

Write-Host "  ✅ Classified duplications:" -ForegroundColor Green
Write-Host "    - Harmless: $($severityCounts.low)" -ForegroundColor White
Write-Host "    - Medium (cross-service/surface): $($severityCounts.medium)" -ForegroundColor White
Write-Host "    - High (conflicting): $($severityCounts.high)" -ForegroundColor White
Write-Host ""

# ============================================================================
# Step 1.4.2.7: Generate Duplications Report
# ============================================================================

Write-Host "Step 1.4.2.7: Generating duplications report..." -ForegroundColor Yellow

# Build statistics
$stats = @{
    totalDuplicates = $duplicateOperationIds.Count + $duplicatePaths.Count + $crossServiceDuplicates.Count + $crossSurfaceDuplicates.Count
    byType = @{
        operationIds = $duplicateOperationIds.Count
        paths = $duplicatePaths.Count
        crossService = $crossServiceDuplicates.Count
        crossSurface = $crossSurfaceDuplicates.Count
    }
    bySeverity = $severityCounts
    byService = @{}
    bySurface = @{}
}

# Count by service
foreach ($dup in $duplicateOperationIds + $duplicatePaths + $crossServiceDuplicates + $crossSurfaceDuplicates) {
    if ($dup.services) {
        foreach ($svc in $dup.services) {
            if (-not $stats.byService.ContainsKey($svc)) {
                $stats.byService[$svc] = 0
            }
            $stats.byService[$svc]++
        }
    }
}

# Count by surface
foreach ($dup in $duplicateOperationIds + $duplicatePaths + $crossServiceDuplicates + $crossSurfaceDuplicates) {
    if ($dup.surfaces) {
        foreach ($surf in $dup.surfaces) {
            if (-not $stats.bySurface.ContainsKey($surf)) {
                $stats.bySurface[$surf] = 0
            }
            $stats.bySurface[$surf]++
        }
    }
}

# Build report
$report = @{
    generatedAt = (Get-Date).ToUniversalTime().ToString("o")
    repoRoot = $RepoRoot
    statistics = $stats
    duplicates = @{
        operationIds = @($duplicateOperationIds | ForEach-Object {
            @{
                operationId = $_.operationId
                count = $_.count
                sources = $_.sources
                paths = $_.paths
                methods = $_.methods
                services = $_.services
                conflict = $_.conflict
            }
        })
        paths = @($duplicatePaths | ForEach-Object {
            @{
                path = $_.path
                method = $_.method
                count = $_.count
                sources = $_.sources
                operationIds = $_.operationIds
                services = $_.services
                conflict = $_.conflict
            }
        })
        crossService = @($crossServiceDuplicates | ForEach-Object {
            @{
                path = $_.path
                method = $_.method
                services = $_.services
                operationIds = $_.operationIds
                conflict = $_.conflict
            }
        })
        crossSurface = @($crossSurfaceDuplicates | ForEach-Object {
            @{
                path = $_.path
                method = $_.method
                surfaces = $_.surfaces
                operationIds = $_.operationIds
                conflict = $_.conflict
            }
        })
    }
    classified = $classifiedDuplicates
}

# Save report
$reportPath = Join-Path $ReportsDir "duplications-report.json"
$report | ConvertTo-Json -Depth 10 | Out-File -FilePath $reportPath -Encoding UTF8

Write-Host "  ✅ Report saved to: $reportPath" -ForegroundColor Green
Write-Host ""
Write-Host "=== Task 1.4.2 Complete ===" -ForegroundColor Cyan
Write-Host "  Total duplicates: $($stats.totalDuplicates)" -ForegroundColor White
Write-Host "  - OperationIds: $($stats.byType.operationIds)" -ForegroundColor White
Write-Host "  - Paths: $($stats.byType.paths)" -ForegroundColor White
Write-Host "  - Cross-Service: $($stats.byType.crossService)" -ForegroundColor White
Write-Host "  - Cross-Surface: $($stats.byType.crossSurface)" -ForegroundColor White

