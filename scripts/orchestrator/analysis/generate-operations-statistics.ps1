# ======================================================
# Generate Operations Statistics
# ======================================================
# توليد تقرير شامل بإحصائيات العمليات والمسارات
# ======================================================

function Invoke-GenerateOperationsStatistics {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$ReportsDir
    )
    
    if (-not $ReportsDir) {
        $ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports"
    }
    
    Write-Host "=== Generate Operations Statistics ===" -ForegroundColor Cyan
    
    $stats = @{
        timestamp = (Get-Date).ToString("o")
        openapi = @{}
        backend = @{}
        frontend = @{}
        apiClients = @{}
        masterSSOT = @{}
        summary = @{}
    }
    
    # OpenAPI
    $openapiPath = Join-Path $ReportsDir "openapi-normalized.json"
    if (Test-Path $openapiPath) {
        $openapi = Get-Content $openapiPath -Raw | ConvertFrom-Json
        $ops = if ($openapi.operations) { $openapi.operations } else { @() }
        
        $stats.openapi = @{
            totalOperations = $ops.Count
            uniquePaths = ($ops | Select-Object -ExpandProperty pathNormalized -Unique).Count
            byService = $ops | Group-Object serviceCode | ForEach-Object {
                [PSCustomObject]@{
                    serviceCode = $_.Name
                    count = $_.Count
                }
            } | Sort-Object count -Descending
            byMethod = $ops | Group-Object method | ForEach-Object {
                [PSCustomObject]@{
                    method = $_.Name
                    count = $_.Count
                }
            } | Sort-Object count -Descending
        }
    }
    
    # Backend
    $backendPath = Join-Path $ReportsDir "backend-endpoints-index.json"
    if (Test-Path $backendPath) {
        $backend = Get-Content $backendPath -Raw | ConvertFrom-Json
        $endpoints = if ($backend.endpoints) { $backend.endpoints } else { @() }
        
        $stats.backend = @{
            totalEndpoints = $endpoints.Count
            uniquePaths = ($endpoints | Select-Object -ExpandProperty fullPath -Unique).Count
            byService = $endpoints | Group-Object serviceCode | ForEach-Object {
                [PSCustomObject]@{
                    serviceCode = $_.Name
                    count = $_.Count
                }
            } | Sort-Object count -Descending
            byMethod = $endpoints | Group-Object httpMethod | ForEach-Object {
                [PSCustomObject]@{
                    method = $_.Name
                    count = $_.Count
                }
            } | Sort-Object count -Descending
            withOperationId = ($endpoints | Where-Object { $_.operationId }).Count
            withoutOperationId = ($endpoints | Where-Object { -not $_.operationId -or $_.operationId -eq "" }).Count
        }
    }
    
    # Frontend Mobile Apps
    $appsPath = Join-Path $ReportsDir "frontend-apps-discovery.json"
    if (Test-Path $appsPath) {
        $apps = Get-Content $appsPath -Raw | ConvertFrom-Json
        $appCalls = if ($apps.allApiCalls) { $apps.allApiCalls } else { @() }
        
        $stats.frontend.mobileApps = @{
            totalApiCalls = $appCalls.Count
            byApp = $appCalls | Group-Object appId | ForEach-Object {
                [PSCustomObject]@{
                    appId = $_.Name
                    count = $_.Count
                }
            } | Sort-Object count -Descending
        }
    }
    
    # Frontend Web Apps
    $webPath = Join-Path $ReportsDir "frontend-web-discovery.json"
    if (Test-Path $webPath) {
        $web = Get-Content $webPath -Raw | ConvertFrom-Json
        $webCalls = if ($web.allApiCalls) { $web.allApiCalls } else { @() }
        
        $stats.frontend.webApps = @{
            totalApiCalls = $webCalls.Count
            serverSide = ($webCalls | Where-Object { $_.isServerSide }).Count
            clientSide = ($webCalls | Where-Object { $_.isClientSide }).Count
            bySurface = $webCalls | Group-Object surfaceId | ForEach-Object {
                [PSCustomObject]@{
                    surfaceId = $_.Name
                    count = $_.Count
                }
            } | Sort-Object count -Descending
        }
    }
    
    # API Clients
    $clientsPath = Join-Path $ReportsDir "api-clients-discovery.json"
    if (Test-Path $clientsPath) {
        $clients = Get-Content $clientsPath -Raw | ConvertFrom-Json
        $clientEndpoints = if ($clients.allEndpoints) { $clients.allEndpoints } else { @() }
        
        $stats.apiClients = @{
            totalEndpoints = $clientEndpoints.Count
            byService = $clientEndpoints | Group-Object serviceCode | ForEach-Object {
                [PSCustomObject]@{
                    serviceCode = $_.Name
                    count = $_.Count
                }
            } | Sort-Object count -Descending
        }
    }
    
    # Master SSOT
    $masterPath = Join-Path $RepoRoot "registry" "master" "Master_OPERATIONS_UNIVERSE.csv"
    if (Test-Path $masterPath) {
        $master = Import-Csv $masterPath -Encoding UTF8
        
        $stats.masterSSOT = @{
            totalOperations = $master.Count
            uniquePaths = ($master | Select-Object -ExpandProperty path_or_route -Unique).Count
            byService = $master | Group-Object service_code | ForEach-Object {
                [PSCustomObject]@{
                    serviceCode = $_.Name
                    count = $_.Count
                }
            } | Sort-Object count -Descending
            fromOpenAPI = ($master | Where-Object { $_.is_from_openapi -eq "true" }).Count
            fromBackend = ($master | Where-Object { $_.is_from_code -eq "true" }).Count
        }
    }
    
    # Summary
    $stats.summary = @{
        openapiOperations = $stats.openapi.totalOperations
        backendEndpoints = $stats.backend.totalEndpoints
        frontendMobileCalls = $stats.frontend.mobileApps.totalApiCalls
        frontendWebCalls = $stats.frontend.webApps.totalApiCalls
        apiClientEndpoints = $stats.apiClients.totalEndpoints
        masterSSOTOperations = $stats.masterSSOT.totalOperations
    }
    
    # Save report
    $reportPath = Join-Path $ReportsDir "operations-statistics.json"
    $stats | ConvertTo-Json -Depth 10 | Out-File $reportPath -Encoding UTF8
    
    Write-Host "`n✅ Statistics report saved to: $reportPath" -ForegroundColor Green
    
    # Display summary
    Write-Host "`n=== Summary ===" -ForegroundColor Cyan
    Write-Host "  OpenAPI Operations: $($stats.summary.openapiOperations)" -ForegroundColor White
    Write-Host "  Backend Endpoints: $($stats.summary.backendEndpoints)" -ForegroundColor White
    Write-Host "  Frontend Mobile Calls: $($stats.summary.frontendMobileCalls)" -ForegroundColor White
    Write-Host "  Frontend Web Calls: $($stats.summary.frontendWebCalls)" -ForegroundColor White
    Write-Host "  API Client Endpoints: $($stats.summary.apiClientEndpoints)" -ForegroundColor White
    Write-Host "  Master SSOT Operations: $($stats.summary.masterSSOTOperations)" -ForegroundColor White
    
    return $stats
}
