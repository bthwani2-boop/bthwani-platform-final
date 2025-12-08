# ======================================================
# Map Frontend to SSOT
# Task 2.3.1: Map Frontend Screens to TRACEABILITY
# Task 2.3.2: Map Screens to SCREENS_CATALOG
# Task 2.3.3: Map Dashboards to Hubs
# ======================================================

function Invoke-MapFrontendToSSOT {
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
    
    Write-Host "=== Map Frontend to SSOT ===" -ForegroundColor Cyan
    Write-Host "Task 2.3.1: Map Frontend Screens to TRACEABILITY" -ForegroundColor Yellow
    Write-Host "Task 2.3.2: Map Screens to SCREENS_CATALOG" -ForegroundColor Yellow
    Write-Host "Task 2.3.3: Map Dashboards to Hubs" -ForegroundColor Yellow
    
    # Load TRACEABILITY
    $traceabilityPath = Join-Path $ReportsDir "traceability-index.json"
    if (-not (Test-Path $traceabilityPath)) {
        Write-Error "TRACEABILITY index not found: $traceabilityPath"
        return
    }
    
    $traceabilityData = Get-Content $traceabilityPath -Raw | ConvertFrom-Json
    $traceabilityEntries = $traceabilityData.entries
    
    Write-Host "  Loaded $($traceabilityEntries.Count) TRACEABILITY entries" -ForegroundColor Gray
    
    # Load SCREENS_CATALOG
    $screensCatalogPath = Join-Path $ReportsDir "screens-catalog-index.json"
    if (-not (Test-Path $screensCatalogPath)) {
        Write-Error "SCREENS_CATALOG index not found: $screensCatalogPath"
        return
    }
    
    $screensCatalogData = Get-Content $screensCatalogPath -Raw | ConvertFrom-Json
    $screensCatalog = $screensCatalogData.screens
    
    Write-Host "  Loaded $($screensCatalog.Count) screens from SCREENS_CATALOG" -ForegroundColor Gray
    
    # Load Frontend screens (from discovery reports)
    $frontendAppsPath = Join-Path $ReportsDir "frontend-apps-discovery.json"
    $frontendWebPath = Join-Path $ReportsDir "frontend-web-discovery.json"
    
    $allFrontendScreens = @()
    
    if (Test-Path $frontendAppsPath) {
        $appsData = Get-Content $frontendAppsPath -Raw | ConvertFrom-Json
        $appCalls = if ($appsData.allApiCalls) { $appsData.allApiCalls } else { @() }
        
        $appScreens = $appCalls | Group-Object { "$($_.appId):$($_.screenId)" } | ForEach-Object {
            [PSCustomObject]@{
                surfaceId = $_.Group[0].appId
                screenId = $_.Group[0].screenId
                filePath = $_.Group[0].filePath
                apiCalls = $_.Group
            }
        }
        $allFrontendScreens += $appScreens
    }
    
    if (Test-Path $frontendWebPath) {
        $webData = Get-Content $frontendWebPath -Raw | ConvertFrom-Json
        $webCalls = if ($webData.allApiCalls) { $webData.allApiCalls } else { @() }
        
        $webScreens = $webCalls | Group-Object { "$($_.surfaceId):$($_.screenId)" } | ForEach-Object {
            [PSCustomObject]@{
                surfaceId = $_.Group[0].surfaceId
                screenId = $_.Group[0].screenId
                filePath = $_.Group[0].filePath
                hubId = $_.Group[0].hubId
                apiCalls = $_.Group
            }
        }
        $allFrontendScreens += $webScreens
    }
    
    Write-Host "  Found $($allFrontendScreens.Count) Frontend screens" -ForegroundColor Gray
    
    # ======================================================
    # Task 2.3.1: Map Frontend Screens to TRACEABILITY
    # ======================================================
    Write-Host "`n[Task 2.3.1] Mapping Frontend Screens to TRACEABILITY..." -ForegroundColor Cyan
    
    $traceabilityMappings = @()
    $bySurface = $allFrontendScreens | Group-Object surfaceId
    
    foreach ($surfaceGroup in $bySurface) {
        $surfaceId = $surfaceGroup.Name
        $surfaceScreens = $surfaceGroup.Group
        $surfaceTraceability = $traceabilityEntries | Where-Object { $_.surfaceId -eq $surfaceId }
        
        $surfaceMappings = @()
        
        foreach ($screen in $surfaceScreens) {
            $screenId = $screen.screenId
            $traceabilityEntry = $surfaceTraceability | Where-Object { $_.screenId -eq $screenId } | Select-Object -First 1
            
            $matchType = "missing_in_traceability"
            if ($traceabilityEntry) {
                # Check endpoint matching
                $screenEndpoints = $screen.apiCalls | Select-Object -ExpandProperty normalizedPath -Unique
                $traceEndpoints = if ($traceabilityEntry.endpoint) { @($traceabilityEntry.endpoint) } else { @() }
                
                $endpointMatch = $false
                foreach ($screenEp in $screenEndpoints) {
                    foreach ($traceEp in $traceEndpoints) {
                        if ($screenEp -eq $traceEp -or $screenEp -match [regex]::Escape($traceEp)) {
                            $endpointMatch = $true
                            break
                        }
                    }
                    if ($endpointMatch) { break }
                }
                
                if ($endpointMatch) {
                    $matchType = "matched"
                } else {
                    $matchType = "mismatch"
                }
            }
            
            $mapping = [PSCustomObject]@{
                surfaceId = $surfaceId
                screenId = $screenId
                filePath = $screen.filePath
                traceabilityEntry = $traceabilityEntry
                matchType = $matchType
                screenEndpoints = $screen.apiCalls | Select-Object -ExpandProperty normalizedPath -Unique
                traceabilityEndpoints = if ($traceabilityEntry) { if ($traceabilityEntry.endpoint) { @($traceabilityEntry.endpoint) } else { @() } } else { @() }
            }
            
            $surfaceMappings += $mapping
            $traceabilityMappings += $mapping
        }
        
        # Save per-surface mapping
        $perSurfaceDir = Join-Path $ReportsDir "per-surface"
        if (-not (Test-Path $perSurfaceDir)) {
            New-Item -ItemType Directory -Path $perSurfaceDir -Force | Out-Null
        }
        
        $surfaceDir = Join-Path $perSurfaceDir $surfaceId
        if (-not (Test-Path $surfaceDir)) {
            New-Item -ItemType Directory -Path $surfaceDir -Force | Out-Null
        }
        
        $surfaceReportPath = Join-Path $surfaceDir "frontend-traceability-mapping.json"
        [PSCustomObject]@{
            surfaceId = $surfaceId
            screensCount = $surfaceScreens.Count
            mappings = $surfaceMappings
        } | ConvertTo-Json -Depth 10 | Out-File $surfaceReportPath -Encoding UTF8
    }
    
    Write-Host "  Mapped $($traceabilityMappings.Count) screens to TRACEABILITY" -ForegroundColor Green
    
    # ======================================================
    # Task 2.3.2: Map Screens to SCREENS_CATALOG
    # ======================================================
    Write-Host "`n[Task 2.3.2] Mapping Screens to SCREENS_CATALOG..." -ForegroundColor Cyan
    
    $screensCatalogMappings = @()
    
    foreach ($screen in $screensCatalog) {
        $screenId = $screen.screenId
        $surfaceId = $screen.surfaceId
        
        # Find matching frontend screen
        $frontendScreen = $allFrontendScreens | Where-Object { 
            $_.surfaceId -eq $surfaceId -and $_.screenId -eq $screenId 
        } | Select-Object -First 1
        
        $fileStatus = "file_missing"
        if ($frontendScreen) {
            if ($screen.filePath -and (Test-Path (Join-Path $RepoRoot $screen.filePath))) {
                $fileStatus = "file_exists"
            } elseif ($frontendScreen.filePath -and (Test-Path (Join-Path $RepoRoot $frontendScreen.filePath))) {
                $fileStatus = "file_exists"
            } else {
                $fileStatus = "file_missing"
            }
        } else {
            $fileStatus = "catalog_missing"
        }
        
        $mapping = [PSCustomObject]@{
            surfaceId = $surfaceId
            screenId = $screenId
            screenName = $screen.screenName
            hubId = $screen.hubId
            catalogEntry = $screen
            frontendScreen = $frontendScreen
            fileStatus = $fileStatus
            filePath = if ($screen.filePath) { $screen.filePath } elseif ($frontendScreen) { $frontendScreen.filePath } else { "" }
        }
        
        $screensCatalogMappings += $mapping
    }
    
    Write-Host "  Mapped $($screensCatalogMappings.Count) screens to SCREENS_CATALOG" -ForegroundColor Green
    
    # ======================================================
    # Task 2.3.3: Map Dashboards to Hubs
    # ======================================================
    Write-Host "`n[Task 2.3.3] Mapping Dashboards to Hubs..." -ForegroundColor Cyan
    
    $dashboardHubs = @()
    $dashboardsScreens = $screensCatalog | Where-Object { $_.surfaceId -eq "dashboards" }
    
    $hubs = $dashboardsScreens | Group-Object hubId
    
    foreach ($hubGroup in $hubs) {
        $hubId = $hubGroup.Name
        $hubScreens = $hubGroup.Group
        
        # Find operations used by this hub
        $hubOperations = @()
        foreach ($screen in $hubScreens) {
            $traceEntry = $traceabilityEntries | Where-Object { 
                $_.surfaceId -eq "dashboards" -and $_.screenId -eq $screen.screenId 
            } | Select-Object -First 1
            
            if ($traceEntry -and $traceEntry.endpoint) {
                $hubOperations += $traceEntry.endpoint
            }
        }
        
        # Infer services from operations
        $hubServices = $hubOperations | ForEach-Object {
            if ($_ -match '/api/(\w+)') {
                $Matches[1].ToUpper()
            }
        } | Select-Object -Unique
        
        $hub = [PSCustomObject]@{
            hubId = $hubId
            screensCount = $hubScreens.Count
            screens = $hubScreens
            operationsCount = $hubOperations.Count
            operations = $hubOperations
            servicesCount = $hubServices.Count
            services = $hubServices
        }
        
        $dashboardHubs += $hub
    }
    
    Write-Host "  Mapped $($dashboardHubs.Count) dashboard hubs" -ForegroundColor Green
    
    # ======================================================
    # Generate Reports
    # ======================================================
    
    # Task 2.3.1 Report
    $traceabilityMappingReport = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalScreens = $allFrontendScreens.Count
        totalMappings = $traceabilityMappings.Count
        matched = ($traceabilityMappings | Where-Object { $_.matchType -eq "matched" }).Count
        missingInTraceability = ($traceabilityMappings | Where-Object { $_.matchType -eq "missing_in_traceability" }).Count
        mismatch = ($traceabilityMappings | Where-Object { $_.matchType -eq "mismatch" }).Count
        mappings = $traceabilityMappings
    }
    
    $traceabilityReportPath = Join-Path $ReportsDir "mapping-frontend-traceability.json"
    $traceabilityMappingReport | ConvertTo-Json -Depth 10 | Out-File $traceabilityReportPath -Encoding UTF8
    Write-Host "`n✅ Frontend-TRACEABILITY mapping saved to: $traceabilityReportPath" -ForegroundColor Green
    
    # Task 2.3.2 Report
    $screensCatalogMappingReport = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalScreens = $screensCatalogMappings.Count
        fileExists = ($screensCatalogMappings | Where-Object { $_.fileStatus -eq "file_exists" }).Count
        fileMissing = ($screensCatalogMappings | Where-Object { $_.fileStatus -eq "file_missing" }).Count
        catalogMissing = ($screensCatalogMappings | Where-Object { $_.fileStatus -eq "catalog_missing" }).Count
        mappings = $screensCatalogMappings
    }
    
    $screensCatalogReportPath = Join-Path $ReportsDir "mapping-screens-catalog.json"
    $screensCatalogMappingReport | ConvertTo-Json -Depth 10 | Out-File $screensCatalogReportPath -Encoding UTF8
    Write-Host "✅ Screens-SCREENS_CATALOG mapping saved to: $screensCatalogReportPath" -ForegroundColor Green
    
    # Task 2.3.3 Report
    $dashboardsHubsReport = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalHubs = $dashboardHubs.Count
        hubs = $dashboardHubs
    }
    
    $dashboardsHubsReportPath = Join-Path $ReportsDir "mapping-dashboards-hubs.json"
    $dashboardsHubsReport | ConvertTo-Json -Depth 10 | Out-File $dashboardsHubsReportPath -Encoding UTF8
    Write-Host "✅ Dashboards-Hubs mapping saved to: $dashboardsHubsReportPath" -ForegroundColor Green
    
    Write-Host "`n=== Summary ===" -ForegroundColor Cyan
    Write-Host "  TRACEABILITY Mappings: $($traceabilityMappings.Count)" -ForegroundColor White
    Write-Host "  SCREENS_CATALOG Mappings: $($screensCatalogMappings.Count)" -ForegroundColor White
    Write-Host "  Dashboard Hubs: $($dashboardHubs.Count)" -ForegroundColor White
    
    return [PSCustomObject]@{
        traceability = $traceabilityMappingReport
        screensCatalog = $screensCatalogMappingReport
        dashboardsHubs = $dashboardsHubsReport
    }
}
