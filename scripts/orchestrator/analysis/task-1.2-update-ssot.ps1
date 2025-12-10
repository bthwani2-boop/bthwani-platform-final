# Task 1.2: Update SSOT Files from Backend Discovery
# APPLY MODE - Direct execution without reports

param(
    [string]$RepoRoot = (Get-Location).Path
)

$ErrorActionPreference = "Stop"

# Paths
$ReportsDir = Join-Path $RepoRoot "registry\orchestrator\reports"
$SSOTDir = Join-Path $RepoRoot "registry\master"
$SSOTIndexPath = Join-Path $RepoRoot "registry\SSOT_INDEX.json"

# Load discovery reports
$controllersReport = Get-Content (Join-Path $ReportsDir "backend-controllers-discovery.json") -Raw | ConvertFrom-Json
$endpointsReport = Get-Content (Join-Path $ReportsDir "backend-endpoints-discovery.json") -Raw | ConvertFrom-Json

# ============================================================================
# 1. Create Master_ROUTES_BACKEND.csv
# ============================================================================

# Use endpoints array (already normalized and unique)
$allEndpoints = if ($endpointsReport.endpoints) { $endpointsReport.endpoints } else { @() }

$routesData = foreach ($endpoint in $allEndpoints) {
    $routeUid = "$($endpoint.serviceHint):$($endpoint.method):$($endpoint.path)"
    $operationId = if ($endpoint.operationId) { $endpoint.operationId } else { "" }
    $apiTags = if ($endpoint.apiTags -and $endpoint.apiTags.Count -gt 0) { ($endpoint.apiTags -join ';') } else { "" }
    $roles = if ($endpoint.roles -and $endpoint.roles.Count -gt 0) { ($endpoint.roles -join ';') } else { "" }
    $guards = if ($endpoint.guards -and $endpoint.guards.Count -gt 0) { ($endpoint.guards -join ';') } else { "" }
    $httpCode = if ($endpoint.httpCode) { $endpoint.httpCode } else { "" }
    
    [PSCustomObject]@{
        route_uid = $routeUid
        operationId = $operationId
        path = $endpoint.path
        pathLower = $endpoint.pathLower
        method = $endpoint.method
        serviceHint = $endpoint.serviceHint
        sourceFile = $endpoint.sourceFile
        sourceType = $endpoint.sourceType
        hasApiOperation = $endpoint.hasApiOperation
        apiTags = $apiTags
        roles = $roles
        guards = $guards
        httpCode = $httpCode
        normalized = $endpoint.normalized
    }
}

$routesData | Export-Csv -Path (Join-Path $SSOTDir "Master_ROUTES_BACKEND.csv") -NoTypeInformation -Encoding UTF8

# ============================================================================
# 2. Create Master_CONTROLLERS_BACKEND.csv
# ============================================================================

$controllersData = foreach ($controller in $controllersReport.controllers) {
    if ($controller.hasControllerDecorator) {
        $controllerUid = "$($controller.serviceHint):$($controller.path)"
        $apiTags = if ($controller.apiTags -and $controller.apiTags.Count -gt 0) { ($controller.apiTags -join ';') } else { "" }
        
        [PSCustomObject]@{
            controller_uid = $controllerUid
            path = $controller.path
            fullPath = $controller.fullPath
            className = $controller.className
            basePath = $controller.basePath
            serviceHint = $controller.serviceHint
            apiTags = $apiTags
            httpMethodCount = $controller.httpMethodCount
            apiOperationCount = $controller.apiOperationCount
            hasControllerDecorator = $controller.hasControllerDecorator
            hasApiOperation = $controller.hasApiOperation
        }
    }
}

$controllersData | Export-Csv -Path (Join-Path $SSOTDir "Master_CONTROLLERS_BACKEND.csv") -NoTypeInformation -Encoding UTF8

# ============================================================================
# 3. Update SSOT_INDEX.json
# ============================================================================

$ssotIndex = Get-Content $SSOTIndexPath -Raw | ConvertFrom-Json
$ssotIndex.updated_at = (Get-Date).ToUniversalTime().ToString("o")

# Add/Update BACKEND-ROUTES entry
$backendRoutesEntry = $ssotIndex.services | Where-Object { $_.code -eq "BACKEND-ROUTES" }
if (-not $backendRoutesEntry) {
    $backendRoutesEntry = @{
        code = "BACKEND-ROUTES"
        name = "Backend Routes Discovery"
        status = "ACTIVE"
        artifacts = @{}
    }
    $ssotIndex.services += $backendRoutesEntry
}
$backendRoutesEntry.artifacts.routes = "registry/master/Master_ROUTES_BACKEND.csv"
$backendRoutesEntry.artifacts.controllers = "registry/master/Master_CONTROLLERS_BACKEND.csv"
$backendRoutesEntry.artifacts.discovery_report = "registry/orchestrator/reports/backend-endpoints-discovery.json"
$backendRoutesEntry.statistics = @{
    totalRoutes = $endpointsReport.statistics.uniqueEndpoints
    routesWithOperationId = $endpointsReport.statistics.endpointsWithOperationId
    routesWithoutOperationId = $endpointsReport.statistics.endpointsWithoutOperationId
    totalControllers = $controllersReport.statistics.controllersWithDecorator
    services = $controllersReport.statistics.services
}

$ssotIndexJson = ($ssotIndex | ConvertTo-Json -Depth 10)
[System.IO.File]::WriteAllText($SSOTIndexPath, $ssotIndexJson, [System.Text.Encoding]::UTF8)

Write-Host "✅ SSOT files updated successfully" -ForegroundColor Green
Write-Host "  - Master_ROUTES_BACKEND.csv: $($allEndpoints.Count) routes" -ForegroundColor White
Write-Host "  - Master_CONTROLLERS_BACKEND.csv: $($controllersReport.statistics.controllersWithDecorator) controllers" -ForegroundColor White
Write-Host "  - SSOT_INDEX.json: Updated" -ForegroundColor White

