# ======================================================
# PDDR Deep Enhancements - Enhanced Analysis Functions
# ======================================================
# This file contains enhanced analysis functions that provide
# deep coverage from A to Z for all services, apps, surfaces
# ======================================================

# ======================================================
# Enhanced Backend Service Analysis
# ======================================================

function Get-DeepBackendServiceAnalysis {
    param(
        [string]$RepoRoot,
        [string]$ServicePath,
        [string]$ServiceName,
        [psobject]$OpenAPIOperations = $null
    )
    
    $serviceCode = $ServiceName -replace 'srv-', '' -replace '-', '' | ForEach-Object { $_.ToUpper() }
    
    # Count files
    $controllers = Get-ChildItem -Path $ServicePath -Recurse -Filter "*.controller.ts" -ErrorAction SilentlyContinue
    $services = Get-ChildItem -Path $ServicePath -Recurse -Filter "*.service.ts" -ErrorAction SilentlyContinue
    $modules = Get-ChildItem -Path $ServicePath -Recurse -Filter "*.module.ts" -ErrorAction SilentlyContinue
    $entities = Get-ChildItem -Path $ServicePath -Recurse -Filter "*.entity.ts" -ErrorAction SilentlyContinue
    $dtos = Get-ChildItem -Path $ServicePath -Recurse -Filter "*.dto.ts" -ErrorAction SilentlyContinue
    
    # Extract routes from controllers
    $routes = @()
    $guardedRoutes = 0
    foreach ($controller in $controllers) {
        $content = Get-Content $controller.FullName -Raw -ErrorAction SilentlyContinue
        if ($content) {
            # Count @Get, @Post, @Put, @Delete, @Patch decorators
            $routeCount = ([regex]::Matches($content, '@(Get|Post|Put|Delete|Patch)\(')).Count
            $routes += $routeCount
            
            # Check for guards
            if ($content -match '@UseGuards|@Guard') {
                $guardedRoutes += $routeCount
            }
        }
    }
    $totalRoutes = ($routes | Measure-Object -Sum).Sum
    
    # Match with OpenAPI operations
    $opsInOpenAPI = 0
    $opsInCode = $totalRoutes
    $opsOnlyInOpenAPI = 0
    $opsOnlyInCode = 0
    $opsMatched = 0
    
    if ($OpenAPIOperations) {
        $serviceOps = $OpenAPIOperations | Where-Object { $_.serviceCode -eq $serviceCode }
        $opsInOpenAPI = $serviceOps.Count
        
        # Simple matching (would need more sophisticated matching in production)
        $opsMatched = [Math]::Min($opsInOpenAPI, $opsInCode)
        $opsOnlyInOpenAPI = [Math]::Max(0, $opsInOpenAPI - $opsMatched)
        $opsOnlyInCode = [Math]::Max(0, $opsInCode - $opsMatched)
    }
    
    # Calculate parity
    $parityScore = 0
    if ($opsInOpenAPI -gt 0 -or $opsInCode -gt 0) {
        $totalOps = $opsInOpenAPI + $opsInCode - $opsMatched
        if ($totalOps -gt 0) {
            $parityScore = [Math]::Round(($opsMatched / $totalOps) * 100, 2)
        }
    }
    
    # Calculate service score
    $serviceScore = 0
    if ($controllers.Count -gt 0) { $serviceScore += 2 }
    if ($services.Count -gt 0) { $serviceScore += 2 }
    if ($modules.Count -gt 0) { $serviceScore += 1 }
    if ($entities.Count -gt 0) { $serviceScore += 1 }
    if ($dtos.Count -gt 0) { $serviceScore += 1 }
    if ($parityScore -ge 80) { $serviceScore += 2 }
    if ($parityScore -ge 95) { $serviceScore += 1 }
    
    $serviceStatus = if ($serviceScore -ge 8) { "OK" } elseif ($serviceScore -ge 6) { "DEGRADED" } else { "BROKEN" }
    
    return [PSCustomObject]@{
        serviceCode = $serviceCode
        serviceName = $ServiceName
        path = $ServicePath.Replace($RepoRoot, "").TrimStart('\').TrimStart('/')
        controllersCount = $controllers.Count
        servicesCount = $services.Count
        modulesCount = $modules.Count
        entitiesCount = $entities.Count
        dtoCount = $dtos.Count
        routesCount = $totalRoutes
        guardedRoutesCount = $guardedRoutes
        openapiOpsCount = $opsInOpenAPI
        opsImplementedInBackend = $opsInCode
        opsMatched = $opsMatched
        opsOnlyInOpenAPI = $opsOnlyInOpenAPI
        opsOnlyInCode = $opsOnlyInCode
        parityOpsBackendVsOpenAPI = $parityScore
        serviceScore = [Math]::Round($serviceScore, 2)
        serviceStatus = $serviceStatus
    }
}

# ======================================================
# Enhanced Frontend App Analysis
# ======================================================

function Get-DeepFrontendAppAnalysis {
    param(
        [string]$RepoRoot,
        [string]$AppPath,
        [string]$AppName,
        [psobject]$OperationsUniverse = $null,
        [psobject]$Traceability = $null
    )
    
    $appId = $AppName -replace 'app-', ''
    
    # Count screens
    $screens = Get-ChildItem -Path $AppPath -Recurse -Filter "*Screen.tsx" -ErrorAction SilentlyContinue
    $screenFiles = Get-ChildItem -Path $AppPath -Recurse -Filter "*screen.tsx" -ErrorAction SilentlyContinue
    $totalScreens = $screens.Count + $screenFiles.Count
    
    # Count routes (navigation files)
    $navigationFiles = Get-ChildItem -Path $AppPath -Recurse -Filter "*navigation*.ts*" -ErrorAction SilentlyContinue
    $routes = 0
    foreach ($navFile in $navigationFiles) {
        $content = Get-Content $navFile.FullName -Raw -ErrorAction SilentlyContinue
        if ($content) {
            # Count route definitions (approximate)
            $routes += ([regex]::Matches($content, '(name|screen|route)\s*[:=]')).Count
        }
    }
    
    # Count API calls
    $apiCalls = 0
    $screensWithAPICalls = 0
    $screensWithoutAPICalls = 0
    $uniqueOperationsUsed = @()
    
    foreach ($screen in ($screens + $screenFiles)) {
        $content = Get-Content $screen.FullName -Raw -ErrorAction SilentlyContinue
        if ($content) {
            # Count API calls (useApi, fetch, axios, etc.)
            $screenApiCalls = ([regex]::Matches($content, '(useApi|fetch|axios|api\.|\.get\(|\.post\(|\.put\(|\.delete\()')).Count
            if ($screenApiCalls -gt 0) {
                $apiCalls += $screenApiCalls
                $screensWithAPICalls++
                
                # Try to extract operation IDs (approximate)
                # Use Select-String with simpler pattern to avoid PowerShell parsing issues with brackets
                $opIdPattern = "operationId\s*[:=]\s*['`"](.+?)['`"]"
                $opIdMatch = $content | Select-String -Pattern $opIdPattern
                if ($opIdMatch) {
                    $opId = $opIdMatch.Matches[0].Groups[1].Value
                    if ($opId -notin $uniqueOperationsUsed) {
                        $uniqueOperationsUsed += $opId
                    }
                }
            } else {
                $screensWithoutAPICalls++
            }
        }
    }
    
    # Check i18n readiness
    $i18nFiles = Get-ChildItem -Path $AppPath -Recurse -Filter "*i18n*" -ErrorAction SilentlyContinue
    $i18nReadinessIndex = if ($i18nFiles.Count -gt 0) { 50 } else { 0 }
    if ($totalScreens -gt 0) {
        $screensWithI18n = 0
        foreach ($screen in ($screens + $screenFiles)) {
            $content = Get-Content $screen.FullName -Raw -ErrorAction SilentlyContinue
            if ($content -and ($content -match 'i18n|t\(|translate')) {
                $screensWithI18n++
            }
        }
        $i18nReadinessIndex = [Math]::Round(($screensWithI18n / $totalScreens) * 100, 2)
    }
    
    # Check error handling
    $errorHandlingPresence = $false
    foreach ($screen in ($screens + $screenFiles)) {
        $content = Get-Content $screen.FullName -Raw -ErrorAction SilentlyContinue
        if ($content -and ($content -match 'catch|error|ErrorBoundary|try\s*\(')) {
            $errorHandlingPresence = $true
            break
        }
    }
    
    # Calculate trace coverage
    $screenToOperationLinkCoverage = 0
    if ($Traceability -and $totalScreens -gt 0) {
        $linkedScreens = 0
        foreach ($screen in ($screens + $screenFiles)) {
            $screenName = $screen.BaseName
            $hasTrace = $Traceability | Where-Object { $_.screenId -like "*$screenName*" -or $_.screenName -like "*$screenName*" }
            if ($hasTrace) {
                $linkedScreens++
            }
        }
        $screenToOperationLinkCoverage = [Math]::Round(($linkedScreens / $totalScreens) * 100, 2)
    }
    
    # Calculate navigation completeness
    $navigationCompletenessScore = 0
    if ($totalScreens -gt 0 -and $routes -gt 0) {
        $navigationCompletenessScore = [Math]::Round(($routes / $totalScreens) * 100, 2)
        if ($navigationCompletenessScore -gt 100) { $navigationCompletenessScore = 100 }
    }
    
    # Calculate app score
    $appScore = 0
    if ($totalScreens -gt 0) { $appScore += 3 }
    if ($screensWithAPICalls -gt 0) { $appScore += 2 }
    if ($screenToOperationLinkCoverage -ge 80) { $appScore += 2 }
    if ($i18nReadinessIndex -ge 50) { $appScore += 1 }
    if ($errorHandlingPresence) { $appScore += 1 }
    if ($navigationCompletenessScore -ge 80) { $appScore += 1 }
    
    $appStatus = if ($appScore -ge 8) { "OK" } elseif ($appScore -ge 6) { "DEGRADED" } else { "BROKEN" }
    
    return [PSCustomObject]@{
        appId = $appId
        appName = $AppName
        path = $AppPath.Replace($RepoRoot, "").TrimStart('\').TrimStart('/')
        totalScreens = $totalScreens
        screensWithAPICalls = $screensWithAPICalls
        screensWithoutAPICalls = $screensWithoutAPICalls
        apiCallsCount = $apiCalls
        uniqueOperationsUsed = $uniqueOperationsUsed.Count
        routesCount = $routes
        screenToOperationLinkCoverage = $screenToOperationLinkCoverage
        navigationCompletenessScore = $navigationCompletenessScore
        errorHandlingPresence = $errorHandlingPresence
        i18nReadinessIndex = $i18nReadinessIndex
        appScore = [Math]::Round($appScore, 2)
        appStatus = $appStatus
    }
}

# ======================================================
# Enhanced OpenAPI Per-Service Analysis
# ======================================================

function Get-OpenAPIPerServiceAnalysis {
    param(
        [psobject]$OperationsUniverse,
        [psobject]$BackendServices,
        [psobject]$FrontendApps
    )
    
    $perServiceAnalysis = @()
    
    # Get unique service codes
    $serviceCodes = @()
    if ($OperationsUniverse) {
        $serviceCodes = $OperationsUniverse | Where-Object { $_.serviceCode } | 
            Select-Object -ExpandProperty serviceCode -Unique
    }
    
    foreach ($serviceCode in $serviceCodes) {
        $serviceOps = $OperationsUniverse | Where-Object { $_.serviceCode -eq $serviceCode }
        $backendService = $BackendServices | Where-Object { $_.serviceCode -eq $serviceCode } | Select-Object -First 1
        
        $opsInOpenAPI = $serviceOps.Count
        $opsImplementedInBackend = if ($backendService) { $backendService.opsImplementedInBackend } else { 0 }
        $opsUsedInFrontend = 0
        $opsWithScreens = 0
        
        # Count frontend usage (approximate - would need traceability for exact count)
        foreach ($app in $FrontendApps) {
            if ($app.uniqueOperationsUsed -gt 0) {
                $opsUsedInFrontend += $app.uniqueOperationsUsed
            }
        }
        
        $opsOnlyInOpenAPI = [Math]::Max(0, $opsInOpenAPI - $opsImplementedInBackend)
        $opsOnlyInBackend = [Math]::Max(0, $opsImplementedInBackend - $opsInOpenAPI)
        $opsImplementedButUnusedAnywhere = 0  # Would need deeper analysis
        
        $perServiceAnalysis += [PSCustomObject]@{
            serviceCode = $serviceCode
            openapiOpsCount = $opsInOpenAPI
            opsImplementedInBackend = $opsImplementedInBackend
            opsUsedInFrontend = $opsUsedInFrontend
            opsWithScreens = $opsWithScreens
            opsOnlyInOpenAPI = $opsOnlyInOpenAPI
            opsOnlyInBackend = $opsOnlyInBackend
            opsImplementedButUnusedAnywhere = $opsImplementedButUnusedAnywhere
            parityPercentage = if ($opsInOpenAPI -gt 0 -or $opsImplementedInBackend -gt 0) {
                $matched = [Math]::Min($opsInOpenAPI, $opsImplementedInBackend)
                $total = $opsInOpenAPI + $opsImplementedInBackend - $matched
                if ($total -gt 0) {
                    [Math]::Round(($matched / $total) * 100, 2)
                } else { 0 }
            } else { 0 }
        }
    }
    
    return $perServiceAnalysis
}

# ======================================================
# Generate Top Actions Summary
# ======================================================

function Get-TopActionsSummary {
    param(
        [psobject]$Pddr
    )
    
    $allActions = @()
    
    foreach ($section in $Pddr.sections) {
        if ($section.nextActions) {
            foreach ($action in $section.nextActions) {
                $allActions += [PSCustomObject]@{
                    id = $action.id
                    title = $action.title
                    description = $action.description
                    priority = $action.priority
                    waveHint = $action.waveHint
                    sectionId = $section.sectionId
                    sectionName = $section.sectionName
                    expectedImpact = if ($action.expectedImpact) { $action.expectedImpact } else { "Improves section score" }
                }
            }
        }
    }
    
    # Sort by priority and wave
    $priorityOrder = @{ "Critical" = 0; "High" = 1; "Medium" = 2; "Low" = 3 }
    $waveOrder = @{ "Wave 0" = 0; "Wave 1" = 1; "Wave 2" = 2; "Wave 3" = 3 }
    
    $sortedActions = $allActions | Sort-Object {
        $priorityOrder[$_.priority]
    }, {
        $waveOrder[$_.waveHint]
    }
    
    return $sortedActions | Select-Object -First 10
}

# ======================================================
# Generate Wave Distribution
# ======================================================

function Get-WaveDistribution {
    param(
        [psobject]$Pddr
    )
    
    $waveDistribution = @{
        "Wave 0" = @()
        "Wave 1" = @()
        "Wave 2" = @()
        "Wave 3" = @()
        "Unassigned" = @()
    }
    
    foreach ($section in $Pddr.sections) {
        if ($section.nextActions) {
            foreach ($action in $section.nextActions) {
                $wave = if ($action.waveHint) { $action.waveHint } else { "Unassigned" }
                if ($waveDistribution.ContainsKey($wave)) {
                    $waveDistribution[$wave] += $action
                } else {
                    $waveDistribution["Unassigned"] += $action
                }
            }
        }
    }
    
    return [PSCustomObject]@{
        wave0Count = $waveDistribution["Wave 0"].Count
        wave1Count = $waveDistribution["Wave 1"].Count
        wave2Count = $waveDistribution["Wave 2"].Count
        wave3Count = $waveDistribution["Wave 3"].Count
        unassignedCount = $waveDistribution["Unassigned"].Count
        totalActions = ($waveDistribution.Values | Measure-Object -Property Count -Sum).Sum
        distribution = $waveDistribution
    }
}

