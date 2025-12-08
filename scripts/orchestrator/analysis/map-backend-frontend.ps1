# ======================================================
# Map Backend Endpoints to Frontend Calls
# Task 2.2.1: Map Backend Endpoints to Frontend Calls (Per Service & Surface)
# ======================================================

function Invoke-MapBackendToFrontend {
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
    
    Write-Host "=== Map Backend Endpoints to Frontend Calls ===" -ForegroundColor Cyan
    Write-Host "Task 2.2.1: Map Backend Endpoints to Frontend Calls (Per Service & Surface)" -ForegroundColor Yellow
    
    # Load Backend endpoints
    $backendPath = Join-Path $ReportsDir "backend-endpoints-index.json"
    if (-not (Test-Path $backendPath)) {
        Write-Error "Backend endpoints report not found: $backendPath"
        return
    }
    
    $backendData = Get-Content $backendPath -Raw | ConvertFrom-Json
    $backendEndpoints = $backendData.endpoints
    
    Write-Host "  Loaded $($backendEndpoints.Count) Backend endpoints" -ForegroundColor Gray
    
    # Load Frontend calls
    $frontendAppsPath = Join-Path $ReportsDir "frontend-apps-discovery.json"
    $frontendWebPath = Join-Path $ReportsDir "frontend-web-discovery.json"
    
    $allFrontendCalls = @()
    
    if (Test-Path $frontendAppsPath) {
        $appsData = Get-Content $frontendAppsPath -Raw | ConvertFrom-Json
        $appCalls = if ($appsData.allApiCalls) { $appsData.allApiCalls } else { @() }
        foreach ($call in $appCalls) {
            $call | Add-Member -NotePropertyName "surfaceType" -NotePropertyValue "mobile" -Force
            $call | Add-Member -NotePropertyName "surfaceId" -NotePropertyValue $call.appId -Force
            $allFrontendCalls += $call
        }
        Write-Host "  Loaded $($appCalls.Count) Mobile app API calls" -ForegroundColor Gray
    }
    
    if (Test-Path $frontendWebPath) {
        $webData = Get-Content $frontendWebPath -Raw | ConvertFrom-Json
        $webCalls = if ($webData.allApiCalls) { $webData.allApiCalls } else { @() }
        foreach ($call in $webCalls) {
            $call | Add-Member -NotePropertyName "surfaceType" -NotePropertyValue "web" -Force
            $allFrontendCalls += $call
        }
        Write-Host "  Loaded $($webCalls.Count) Web app API calls" -ForegroundColor Gray
    }
    
    Write-Host "  Total Frontend calls: $($allFrontendCalls.Count)" -ForegroundColor Gray
    
    # Group by service
    $backendByService = $backendEndpoints | Group-Object serviceCode
    $frontendByService = $allFrontendCalls | Group-Object { 
        # Infer service from path
        if ($_.normalizedPath -match '/api/(\w+)') {
            $Matches[1].ToUpper()
        } else {
            "UNKNOWN"
        }
    }
    
    Write-Host "`n  Processing services..." -ForegroundColor Gray
    
    $allMappings = @()
    $perServiceMappings = @{}
    $perSurfaceMappings = @{}
    $serviceStats = @{}
    
    foreach ($serviceGroup in $backendByService) {
        $serviceCode = $serviceGroup.Name
        $backendEnds = $serviceGroup.Group
        $frontendCalls = $frontendByService | Where-Object { $_.Name -eq $serviceCode } | Select-Object -ExpandProperty Group
        
        if (-not $frontendCalls) {
            $frontendCalls = @()
        }
        
        Write-Host "    Processing $serviceCode : $($backendEnds.Count) Backend endpoints, $($frontendCalls.Count) Frontend calls" -ForegroundColor Gray
        
        $serviceMappings = @()
        $usedCount = 0
        $unusedCount = 0
        $partiallyUsedCount = 0
        
        foreach ($endpoint in $backendEnds) {
            $matchingCalls = @()
            
            # Normalize endpoint path
            $endpointPath = $endpoint.fullPath
            $endpointMethod = $endpoint.httpMethod.ToLower()
            
            foreach ($call in $frontendCalls) {
                $callPath = $call.normalizedPath
                $callMethod = if ($call.httpMethod -ne "unknown") { $call.httpMethod.ToLower() } else { "" }
                
                # Exact match
                if ($endpointPath -eq $callPath -and $endpointMethod -eq $callMethod) {
                    $matchingCalls += $call
                    continue
                }
                
                # Fuzzy match (normalize parameters)
                $endpointPathNormalized = $endpointPath -replace '/\{[^}]+\}/', '/{param}/'
                $callPathNormalized = $callPath -replace '/\{[^}]+\}/', '/{param}/'
                
                if ($endpointPathNormalized -eq $callPathNormalized -and ($endpointMethod -eq $callMethod -or $callMethod -eq "")) {
                    $matchingCalls += $call
                }
            }
            
            # Classify usage
            $usageStatus = "unused"
            if ($matchingCalls.Count -eq 0) {
                $usageStatus = "unused"
                $unusedCount++
            } elseif ($matchingCalls.Count -eq 1) {
                $usageStatus = "used"
                $usedCount++
            } else {
                $usageStatus = "partially_used"
                $partiallyUsedCount++
            }
            
            $mapping = [PSCustomObject]@{
                backendEndpoint = $endpoint
                frontendCalls = $matchingCalls
                usageStatus = $usageStatus
                usageCount = $matchingCalls.Count
                surfaces = ($matchingCalls | Select-Object -ExpandProperty surfaceId -Unique)
            }
            
            $serviceMappings += $mapping
            $allMappings += $mapping
        }
        
        # Service statistics
        $serviceStats[$serviceCode] = [PSCustomObject]@{
            serviceCode = $serviceCode
            backendEndpointsCount = $backendEnds.Count
            frontendCallsCount = $frontendCalls.Count
            usedCount = $usedCount
            unusedCount = $unusedCount
            partiallyUsedCount = $partiallyUsedCount
            usagePercentage = if ($backendEnds.Count -gt 0) { [math]::Round(($usedCount / $backendEnds.Count) * 100, 2) } else { 0 }
        }
        
        # Save per-service mapping
        $perServiceMappings[$serviceCode] = [PSCustomObject]@{
            serviceCode = $serviceCode
            backendToFrontend = $serviceMappings
            statistics = $serviceStats[$serviceCode]
        }
    }
    
    # Group by surface
    $bySurface = $allMappings | ForEach-Object {
        foreach ($surface in $_.surfaces) {
            [PSCustomObject]@{
                surfaceId = $surface
                backendEndpoint = $_.backendEndpoint
                frontendCalls = $_.frontendCalls | Where-Object { $_.surfaceId -eq $surface }
                usageStatus = $_.usageStatus
            }
        }
    } | Group-Object surfaceId
    
    foreach ($surfaceGroup in $bySurface) {
        $surfaceId = $surfaceGroup.Name
        $surfaceMappings = $surfaceGroup.Group
        
        $perSurfaceMappings[$surfaceId] = [PSCustomObject]@{
            surfaceId = $surfaceId
            endpointsCount = ($surfaceMappings | Select-Object -ExpandProperty backendEndpoint -Unique).Count
            callsCount = ($surfaceMappings | ForEach-Object { $_.frontendCalls }).Count
            mappings = $surfaceMappings
        }
    }
    
    # Overall statistics
    $totalBackend = $backendEndpoints.Count
    $totalFrontend = $allFrontendCalls.Count
    $totalUsed = ($allMappings | Where-Object { $_.usageStatus -eq "used" }).Count
    $totalUnused = ($allMappings | Where-Object { $_.usageStatus -eq "unused" }).Count
    
    $overallStats = [PSCustomObject]@{
        totalBackendEndpoints = $totalBackend
        totalFrontendCalls = $totalFrontend
        totalUsed = $totalUsed
        totalUnused = $totalUnused
        totalPartiallyUsed = ($allMappings | Where-Object { $_.usageStatus -eq "partially_used" }).Count
        overallUsagePercentage = if ($totalBackend -gt 0) { [math]::Round(($totalUsed / $totalBackend) * 100, 2) } else { 0 }
    }
    
    # Save mapping report
    $mappingReport = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        overallStatistics = $overallStats
        perServiceStatistics = $serviceStats.Values
        perServiceMappings = $perServiceMappings
        perSurfaceMappings = $perSurfaceMappings
    }
    
    $reportPath = Join-Path $ReportsDir "mapping-backend-frontend.json"
    $mappingReport | ConvertTo-Json -Depth 10 | Out-File $reportPath -Encoding UTF8
    
    Write-Host "`n✅ Backend-Frontend mapping report saved to: $reportPath" -ForegroundColor Green
    
    # Save per-service reports
    $perServiceDir = Join-Path $ReportsDir "per-service"
    if (-not (Test-Path $perServiceDir)) {
        New-Item -ItemType Directory -Path $perServiceDir -Force | Out-Null
    }
    
    foreach ($serviceCode in $perServiceMappings.Keys) {
        $serviceDir = Join-Path $perServiceDir $serviceCode
        if (-not (Test-Path $serviceDir)) {
            New-Item -ItemType Directory -Path $serviceDir -Force | Out-Null
        }
        
        $serviceReportPath = Join-Path $serviceDir "backend-frontend-mapping.json"
        $perServiceMappings[$serviceCode] | ConvertTo-Json -Depth 10 | Out-File $serviceReportPath -Encoding UTF8
    }
    
    # Save per-surface reports
    $perSurfaceDir = Join-Path $ReportsDir "per-surface"
    if (-not (Test-Path $perSurfaceDir)) {
        New-Item -ItemType Directory -Path $perSurfaceDir -Force | Out-Null
    }
    
    foreach ($surfaceId in $perSurfaceMappings.Keys) {
        $surfaceDir = Join-Path $perSurfaceDir $surfaceId
        if (-not (Test-Path $surfaceDir)) {
            New-Item -ItemType Directory -Path $surfaceDir -Force | Out-Null
        }
        
        $surfaceReportPath = Join-Path $surfaceDir "backend-frontend-mapping.json"
        $perSurfaceMappings[$surfaceId] | ConvertTo-Json -Depth 10 | Out-File $surfaceReportPath -Encoding UTF8
    }
    
    Write-Host "`n=== Summary ===" -ForegroundColor Cyan
    Write-Host "  Total Backend Endpoints: $($overallStats.totalBackendEndpoints)" -ForegroundColor White
    Write-Host "  Total Frontend Calls: $($overallStats.totalFrontendCalls)" -ForegroundColor White
    Write-Host "  Used: $($overallStats.totalUsed)" -ForegroundColor Green
    Write-Host "  Unused: $($overallStats.totalUnused)" -ForegroundColor Yellow
    Write-Host "  Partially Used: $($overallStats.totalPartiallyUsed)" -ForegroundColor Gray
    Write-Host "  Overall Usage: $($overallStats.overallUsagePercentage)%" -ForegroundColor White
    
    return $mappingReport
}
