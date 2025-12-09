# ======================================================
# PDDR Section Generators - Complete Implementations (Sections 6-17)
# ======================================================
# Detailed implementations for all remaining PDDR sections
# ======================================================
# NOTE: This file should be loaded AFTER pddr-sections.ps1
# Do NOT load pddr-sections.ps1 here to avoid circular dependency

# ======================================================
# Section 6: Backend Service Diagnostics
# ======================================================

function Generate-PDDRBackendSection {
    param(
        [string]$RepoRoot,
        [psobject]$OrchestratorConfig,
        [bool]$QuickMode = $false
    )
    
    Write-Info "  Analyzing Backend Services (Deep Analysis)..."
    
    $issues = @()
    $nextActions = @()
    $services = @()
    $detailedServices = @()
    
    # Load OpenAPI operations for parity analysis
    $openAPIOperations = $null
    $opsUniversePath = Join-Path $RepoRoot "registry" "master" "Master_OPERATIONS_UNIVERSE.csv"
    if (Test-Path $opsUniversePath) {
        try {
            $openAPIOperations = Import-Csv $opsUniversePath
        } catch {
            Write-Warn "Could not load Operations Universe for parity analysis: $_"
        }
    }
    
    # Discover backend services
    $servicesPath = Join-Path $RepoRoot "services"
    if (Test-Path $servicesPath) {
        $serviceDirs = Get-ChildItem -Path $servicesPath -Directory -Filter "srv-*" -ErrorAction SilentlyContinue
        foreach ($serviceDir in $serviceDirs) {
            $serviceName = $serviceDir.Name
            $servicePath = $serviceDir.FullName
            
            # Use deep analysis function if available
            if (Get-Command Get-DeepBackendServiceAnalysis -ErrorAction SilentlyContinue) {
                try {
                    $serviceDetail = Get-DeepBackendServiceAnalysis `
                        -RepoRoot $RepoRoot `
                        -ServicePath $servicePath `
                        -ServiceName $serviceName `
                        -OpenAPIOperations $openAPIOperations
                    $detailedServices += $serviceDetail
                } catch {
                    Write-Warn "Deep analysis failed for $serviceName, using basic analysis: $_"
                }
            }
            
            # Basic analysis (fallback or complement)
            $controllers = Get-ChildItem -Path $servicePath -Recurse -Filter "*.controller.ts" -ErrorAction SilentlyContinue
            $serviceFiles = Get-ChildItem -Path $servicePath -Recurse -Filter "*.service.ts" -ErrorAction SilentlyContinue
            $modules = Get-ChildItem -Path $servicePath -Recurse -Filter "*.module.ts" -ErrorAction SilentlyContinue
            $entities = Get-ChildItem -Path $servicePath -Recurse -Filter "*.entity.ts" -ErrorAction SilentlyContinue
            $dtos = Get-ChildItem -Path $servicePath -Recurse -Filter "*.dto.ts" -ErrorAction SilentlyContinue
            
            $serviceInfo = [PSCustomObject]@{
                name = $serviceName
                path = $servicePath.Replace($RepoRoot, "").TrimStart('\').TrimStart('/')
                controllers = $controllers.Count
                services = $serviceFiles.Count
                modules = $modules.Count
                entities = $entities.Count
                dtos = $dtos.Count
                hasMainModule = (Test-Path (Join-Path $servicePath "$serviceName.module.ts"))
                hasMainService = (Test-Path (Join-Path $servicePath "$serviceName.service.ts"))
            }
            
            $services += $serviceInfo
            
            # Generate detailed issues per service
            if ($serviceInfo.controllers -eq 0) {
                $affectedLayers = @("Backend"); $affectedLayers += $serviceName
                $issues += New-PDDRIssue -Id "BE-$serviceName-001" -Title "No controllers found in $serviceName" -Description "Service $serviceName has no controller files. Expected at least one controller to expose API endpoints." -Severity "High" -Impact "Service" -AffectedLayers $affectedLayers
                $nextActions += New-PDDRNextAction -Id "NA-BE-$serviceName-001" -Title "Add controllers to $serviceName" -Description "Create at least one controller file (*.controller.ts) in $serviceName to expose API endpoints" -Priority "High" -WaveHint "Wave 0" -OwnerRole "Backend Developer" -ExpectedImpact "Enables API endpoints for $serviceName, improves routes coverage"
            }
            if (-not $serviceInfo.hasMainModule) {
                $affectedLayers = @("Backend"); $affectedLayers += $serviceName
                $issues += New-PDDRIssue -Id "BE-$serviceName-002" -Title "Main module missing in $serviceName" -Description "Expected $serviceName.module.ts not found. This is required for NestJS module registration." -Severity "High" -Impact "Service" -AffectedLayers $affectedLayers
                $nextActions += New-PDDRNextAction -Id "NA-BE-$serviceName-002" -Title "Create main module for $serviceName" -Description "Create $serviceName.module.ts with proper NestJS module structure" -Priority "High" -WaveHint "Wave 0" -OwnerRole "Backend Developer" -ExpectedImpact "Enables proper NestJS module registration for $serviceName"
            }
            if ($serviceInfo.entities -eq 0) {
                $affectedLayers = @("Backend"); $affectedLayers += $serviceName
                $issues += New-PDDRIssue -Id "BE-$serviceName-003" -Title "No entities found in $serviceName" -Description "Service $serviceName has no entity files. Entities are required for data persistence." -Severity "Medium" -Impact "Service" -AffectedLayers $affectedLayers
            }
            if ($serviceInfo.dtos -eq 0) {
                $affectedLayers = @("Backend"); $affectedLayers += $serviceName
                $issues += New-PDDRIssue -Id "BE-$serviceName-004" -Title "No DTOs found in $serviceName" -Description "Service $serviceName has no DTO files. DTOs are recommended for API request/response validation." -Severity "Medium" -Impact "Service" -AffectedLayers $affectedLayers
            }
        }
    } else {
        $issues += New-PDDRIssue -Id "BE-001" -Title "Services directory missing" -Description "services/ directory not found in repository root" -Severity "Critical" -Impact "Platform" -AffectedLayers @("Backend")
    }
    
    # Calculate backend routes coverage
    $totalServices = $services.Count
    $servicesWithControllers = ($services | Where-Object { $_.controllers -gt 0 }).Count
    $backendRoutesCoverage = if ($totalServices -gt 0) { [Math]::Round(($servicesWithControllers / $totalServices) * 100, 2) } else { 0 }
    
    # Calculate average parity if detailed services available
    $avgParity = 0
    if ($detailedServices.Count -gt 0) {
        $totalParity = ($detailedServices | Measure-Object -Property parityOpsBackendVsOpenAPI -Sum).Sum
        $avgParity = [Math]::Round($totalParity / $detailedServices.Count, 2)
    }
    
    # Calculate section score
    $sectionScore = 0
    if ($totalServices -gt 0) {
        $sectionScore += 2
        $sectionScore += [Math]::Min(3, ($backendRoutesCoverage / 33))
        if ($avgParity -gt 0) {
            $sectionScore += [Math]::Min(3, ($avgParity / 33))
        }
    }
    if ($issues.Count -eq 0) {
        $sectionScore += 2
    } else {
        $criticalIssues = ($issues | Where-Object { $_.severityLevel -eq "Critical" }).Count
        $sectionScore = [Math]::Max(0, $sectionScore - ($criticalIssues * 2))
    }
    
    # Generate recommendations
    if ($backendRoutesCoverage -lt 80) {
        $nextActions += New-PDDRNextAction -Id "NA-BE-001" -Title "Improve backend routes coverage" -Description "Ensure all services have controllers and routes defined. Current coverage: $backendRoutesCoverage% ($servicesWithControllers/$totalServices services)" -Priority "High" -WaveHint "Wave 1" -OwnerRole "Backend Developer" -ExpectedImpact "Routes coverage: $backendRoutesCoverage% → ≥95%"
    }
    if ($avgParity -gt 0 -and $avgParity -lt 80) {
        $nextActions += New-PDDRNextAction -Id "NA-BE-002" -Title "Improve OpenAPI-Backend parity" -Description "Align backend routes with OpenAPI operations. Current average parity: $avgParity%" -Priority "High" -WaveHint "Wave 1" -OwnerRole "Backend Developer" -ExpectedImpact "Parity: $avgParity% → ≥95%"
    }
    
    return [PSCustomObject]@{
        sectionId = 6
        sectionName = "Backend Service Diagnostics"
        sectionScore = [Math]::Round($sectionScore, 2)
        status = Get-PDDRStatusLevel -Score $sectionScore
        summary = "Backend analysis: $totalServices services found, $servicesWithControllers with controllers, Routes coverage: $backendRoutesCoverage%, Average OpenAPI parity: $avgParity%"
        metrics = @{
            totalServices = $totalServices
            servicesWithControllers = $servicesWithControllers
            backendRoutesCoverage = $backendRoutesCoverage
            averageOpenAPIParity = $avgParity
            services = $services
            detailedServices = $detailedServices
        }
        issues = $issues
        nextActions = $nextActions
    }
}

# ======================================================
# Section 7: Frontend Apps Diagnostics
# ======================================================

function Generate-PDDRFrontendSection {
    param(
        [string]$RepoRoot,
        [psobject]$OrchestratorConfig,
        [bool]$QuickMode = $false
    )
    
    Write-Info "  Analyzing Frontend Apps (Deep Analysis)..."
    
    $issues = @()
    $nextActions = @()
    $apps = @()
    $detailedApps = @()
    
    # Load Operations Universe and Traceability for analysis
    $operationsUniverse = $null
    $opsUniversePath = Join-Path $RepoRoot "registry" "master" "Master_OPERATIONS_UNIVERSE.csv"
    if (Test-Path $opsUniversePath) {
        try {
            $operationsUniverse = Import-Csv $opsUniversePath
        } catch {
            Write-Warn "Could not load Operations Universe for frontend analysis: $_"
        }
    }
    
    $traceability = $null
    $tracePath = Join-Path $RepoRoot "registry" "master" "Master_TRACEABILITY.csv"
    if (Test-Path $tracePath) {
        try {
            $traceability = Import-Csv $tracePath
        } catch {
            Write-Warn "Could not load Traceability for frontend analysis: $_"
        }
    }
    
    # Discover mobile apps
    $appsPath = Join-Path $RepoRoot "apps"
    if (Test-Path $appsPath) {
        $appDirs = Get-ChildItem -Path $appsPath -Directory -Filter "app-*" -ErrorAction SilentlyContinue
        foreach ($appDir in $appDirs) {
            $appName = $appDir.Name
            $appPath = $appDir.FullName
            
            # Use deep analysis function if available
            if (Get-Command Get-DeepFrontendAppAnalysis -ErrorAction SilentlyContinue) {
                try {
                    $appDetail = Get-DeepFrontendAppAnalysis `
                        -RepoRoot $RepoRoot `
                        -AppPath $appPath `
                        -AppName $appName `
                        -OperationsUniverse $operationsUniverse `
                        -Traceability $traceability
                    $detailedApps += $appDetail
                } catch {
                    Write-Warn "Deep analysis failed for $appName, using basic analysis: $_"
                }
            }
            
            # Basic analysis (fallback or complement)
            $hasAppJson = Test-Path (Join-Path $appPath "app.json")
            $hasPackageJson = Test-Path (Join-Path $appPath "package.json")
            $hasNavigation = (Get-ChildItem -Path $appPath -Recurse -Filter "*navigation*.ts*" -ErrorAction SilentlyContinue).Count -gt 0
            $screens = (Get-ChildItem -Path $appPath -Recurse -Filter "*Screen.tsx" -ErrorAction SilentlyContinue).Count
            $screenFiles = (Get-ChildItem -Path $appPath -Recurse -Filter "*screen.tsx" -ErrorAction SilentlyContinue).Count
            $totalScreensBasic = $screens + $screenFiles
            
            $appInfo = [PSCustomObject]@{
                name = $appName
                path = $appPath.Replace($RepoRoot, "").TrimStart('\').TrimStart('/')
                hasAppJson = $hasAppJson
                hasPackageJson = $hasPackageJson
                hasNavigation = $hasNavigation
                screensCount = $totalScreensBasic
            }
            
            $apps += $appInfo
            
            # Generate detailed issues per app
            if (-not $hasAppJson) {
                $affectedLayers = @("Frontend"); $affectedLayers += $appName
                $issues += New-PDDRIssue -Id "FE-$appName-001" -Title "app.json missing in $appName" -Description "app.json not found in $appName. This file is required for Expo/React Native app configuration." -Severity "Medium" -Impact "App" -AffectedLayers $affectedLayers
                $nextActions += New-PDDRNextAction -Id "NA-FE-$appName-001" -Title "Add app.json to $appName" -Description "Create app.json file with proper Expo/React Native configuration for $appName" -Priority "Medium" -WaveHint "Wave 1" -OwnerRole "Frontend Developer" -ExpectedImpact "Enables proper app configuration for $appName"
            }
            if ($totalScreensBasic -eq 0) {
                $affectedLayers = @("Frontend"); $affectedLayers += $appName
                $issues += New-PDDRIssue -Id "FE-$appName-002" -Title "No screens found in $appName" -Description "No Screen.tsx or screen.tsx files found in $appName. Screens are required for app functionality." -Severity "High" -Impact "App" -AffectedLayers $affectedLayers
                $nextActions += New-PDDRNextAction -Id "NA-FE-$appName-002" -Title "Add screens to $appName" -Description "Create at least one screen component (*Screen.tsx) in $appName" -Priority "High" -WaveHint "Wave 0" -OwnerRole "Frontend Developer" -ExpectedImpact "Enables basic app functionality for $appName"
            }
            if (-not $hasNavigation) {
                $affectedLayers = @("Frontend"); $affectedLayers += $appName
                $issues += New-PDDRIssue -Id "FE-$appName-003" -Title "Navigation not found in $appName" -Description "No navigation files found in $appName. Navigation is required for screen routing." -Severity "Medium" -Impact "App" -AffectedLayers $affectedLayers
            }
        }
    } else {
        $issues += New-PDDRIssue -Id "FE-001" -Title "Apps directory missing" -Description "apps/ directory not found in repository root" -Severity "Critical" -Impact "Platform" -AffectedLayers @("Frontend")
    }
    
    # Calculate aggregate metrics
    $totalScreens = if ($detailedApps.Count -gt 0) {
        ($detailedApps | Measure-Object -Property totalScreens -Sum).Sum
    } else {
        ($apps | Measure-Object -Property screensCount -Sum).Sum
    }
    
    $appsWithScreens = if ($detailedApps.Count -gt 0) {
        ($detailedApps | Where-Object { $_.totalScreens -gt 0 }).Count
    } else {
        ($apps | Where-Object { $_.screensCount -gt 0 }).Count
    }
    
    $totalApiCalls = if ($detailedApps.Count -gt 0) {
        ($detailedApps | Measure-Object -Property apiCallsCount -Sum).Sum
    } else { 0 }
    
    $totalRoutes = if ($detailedApps.Count -gt 0) {
        ($detailedApps | Measure-Object -Property routesCount -Sum).Sum
    } else { 0 }
    
    $avgScreenToOperationCoverage = if ($detailedApps.Count -gt 0) {
        $totalCoverage = ($detailedApps | Measure-Object -Property screenToOperationLinkCoverage -Sum).Sum
        [Math]::Round($totalCoverage / $detailedApps.Count, 2)
    } else { 0 }
    
    $avgI18nReadiness = if ($detailedApps.Count -gt 0) {
        $totalI18n = ($detailedApps | Measure-Object -Property i18nReadinessIndex -Sum).Sum
        [Math]::Round($totalI18n / $detailedApps.Count, 2)
    } else { 0 }
    
    $screensTraceLinkedRatio = if ($totalScreens -gt 0 -and $apps.Count -gt 0) {
        [Math]::Round(($appsWithScreens / $apps.Count) * 100, 2)
    } else { 0 }
    
    # Calculate section score
    $sectionScore = 0
    if ($apps.Count -gt 0) {
        $sectionScore += 2
        if ($totalScreens -gt 0) { $sectionScore += 2 }
        if ($totalApiCalls -gt 0) { $sectionScore += 1 }
        if ($avgScreenToOperationCoverage -ge 80) { $sectionScore += 2 }
        if ($avgI18nReadiness -ge 50) { $sectionScore += 1 }
        if ($totalRoutes -gt 0) { $sectionScore += 1 }
    }
    if ($issues.Count -eq 0) {
        $sectionScore += 1
    } else {
        $criticalIssues = ($issues | Where-Object { $_.severityLevel -eq "Critical" }).Count
        $sectionScore = [Math]::Max(0, $sectionScore - ($criticalIssues * 2))
    }
    
    # Generate recommendations
    if ($avgScreenToOperationCoverage -lt 80 -and $avgScreenToOperationCoverage -gt 0) {
        $nextActions += New-PDDRNextAction -Id "NA-FE-001" -Title "Improve screen-to-operation linking" -Description "Link more screens to operations in Master_TRACEABILITY. Current average coverage: $avgScreenToOperationCoverage%" -Priority "High" -WaveHint "Wave 1" -OwnerRole "Frontend Developer" -ExpectedImpact "Screen-to-operation coverage: $avgScreenToOperationCoverage% → ≥95%"
    }
    if ($avgI18nReadiness -lt 50) {
        $nextActions += New-PDDRNextAction -Id "NA-FE-002" -Title "Improve i18n readiness" -Description "Add i18n support to more screens. Current average readiness: $avgI18nReadiness%" -Priority "Medium" -WaveHint "Wave 2" -OwnerRole "Frontend Developer" -ExpectedImpact "i18n readiness: $avgI18nReadiness% → ≥80%"
    }
    
    return [PSCustomObject]@{
        sectionId = 7
        sectionName = "Frontend Apps Diagnostics"
        sectionScore = [Math]::Round($sectionScore, 2)
        status = Get-PDDRStatusLevel -Score $sectionScore
        summary = "Frontend analysis: $($apps.Count) apps found, $totalScreens total screens, $totalApiCalls API calls, $totalRoutes routes, Average screen-to-operation coverage: $avgScreenToOperationCoverage%, Average i18n readiness: $avgI18nReadiness%"
        metrics = @{
            totalApps = $apps.Count
            totalScreens = $totalScreens
            totalApiCalls = $totalApiCalls
            totalRoutes = $totalRoutes
            appsWithScreens = $appsWithScreens
            screensTraceLinkedRatio = $screensTraceLinkedRatio
            averageScreenToOperationCoverage = $avgScreenToOperationCoverage
            averageI18nReadiness = $avgI18nReadiness
            apps = $apps
            detailedApps = $detailedApps
        }
        issues = $issues
        nextActions = $nextActions
    }
}

# ======================================================
# Section 8: Web Surfaces Diagnostics
# ======================================================

function Generate-PDDRWebSurfacesSection {
    param(
        [string]$RepoRoot,
        [psobject]$OrchestratorConfig,
        [bool]$QuickMode = $false
    )
    
    Write-Info "  Analyzing Web Surfaces..."
    
    $issues = @()
    $nextActions = @()
    $surfaces = @()
    
    # Discover web surfaces
    $webPath = Join-Path $RepoRoot "web"
    if (Test-Path $webPath) {
        $webDirs = Get-ChildItem -Path $webPath -Directory -ErrorAction SilentlyContinue
        foreach ($webDir in $webDirs) {
            $surfaceName = $webDir.Name
            $surfacePath = $webDir.FullName
            
            $hasPackageJson = Test-Path (Join-Path $surfacePath "package.json")
            $hasNextConfig = Test-Path (Join-Path $surfacePath "next.config.*")
            $pages = (Get-ChildItem -Path $surfacePath -Recurse -Filter "page.tsx" -ErrorAction SilentlyContinue).Count
            $components = (Get-ChildItem -Path $surfacePath -Recurse -Filter "*.tsx" -ErrorAction SilentlyContinue).Count
            
            $surfaceInfo = [PSCustomObject]@{
                name = $surfaceName
                path = $surfacePath.Replace($RepoRoot, "").TrimStart('\').TrimStart('/')
                hasPackageJson = $hasPackageJson
                hasNextConfig = $hasNextConfig
                pagesCount = $pages
                componentsCount = $components
            }
            
            $surfaces += $surfaceInfo
        }
    }
    
    # Discover dashboards
    $dashboardsPath = Join-Path $RepoRoot "dashboards"
    $dashboards = @()
    if (Test-Path $dashboardsPath) {
        $dashboardDirs = Get-ChildItem -Path $dashboardsPath -Directory -ErrorAction SilentlyContinue
        foreach ($dashboardDir in $dashboardDirs) {
            $dashboards += [PSCustomObject]@{
                name = $dashboardDir.Name
                path = $dashboardDir.FullName.Replace($RepoRoot, "").TrimStart('\').TrimStart('/')
            }
        }
    }
    
    $totalSurfaces = $surfaces.Count + $dashboards.Count
    
    # Calculate section score
    $sectionScore = 0
    if ($totalSurfaces -gt 0) {
        $sectionScore += 5
    }
    if ($surfaces.Count -gt 0) {
        $sectionScore += 3
    }
    if ($dashboards.Count -gt 0) {
        $sectionScore += 2
    }
    
    return [PSCustomObject]@{
        sectionId = 8
        sectionName = "Web Surfaces Diagnostics"
        sectionScore = [Math]::Round($sectionScore, 2)
        status = Get-PDDRStatusLevel -Score $sectionScore
        summary = "Web surfaces analysis: $($surfaces.Count) web surfaces, $($dashboards.Count) dashboards, Total: $totalSurfaces"
        metrics = @{
            webSurfacesCount = $surfaces.Count
            dashboardsCount = $dashboards.Count
            totalSurfaces = $totalSurfaces
            surfaces = $surfaces
            dashboards = $dashboards
        }
        issues = $issues
        nextActions = $nextActions
    }
}

# ======================================================
# Section 9: Traceability Diagnostics
# ======================================================

function Generate-PDDRTraceabilitySection {
    param(
        [string]$RepoRoot,
        [psobject]$OrchestratorConfig,
        [bool]$QuickMode = $false
    )
    
    Write-Info "  Analyzing Traceability..."
    
    $issues = @()
    $nextActions = @()
    
    # Load Traceability data
    $traceabilityPath = Join-Path $RepoRoot "registry" "master" "Master_TRACEABILITY.csv"
    $traceability = $null
    $totalTraces = 0
    $operationsWithScreens = 0
    $screensWithOperations = 0
    
    if (Test-Path $traceabilityPath) {
        try {
            $traceability = Import-Csv $traceabilityPath
            $totalTraces = $traceability.Count
            
            # Count operations with screens
            $opsWithScreens = $traceability | Where-Object { $_.screen_id -and $_.screen_id.Trim() -ne "" }
            $operationsWithScreens = $opsWithScreens.Count
            
            # Count unique screens
            $uniqueScreens = $traceability | Where-Object { $_.screen_id -and $_.screen_id.Trim() -ne "" } | 
                Select-Object -Unique -Property screen_id
            $screensWithOperations = $uniqueScreens.Count
        } catch {
            Write-Warn "Could not load Traceability: $_"
            $issues += New-PDDRIssue -Id "TRACE-001" -Title "Traceability parsing failed" -Description "Could not parse Master_TRACEABILITY.csv: $_" -Severity "High" -Impact "Traceability" -AffectedLayers @("Traceability")
        }
    } else {
        $issues += New-PDDRIssue -Id "TRACE-002" -Title "Traceability file missing" -Description "Master_TRACEABILITY.csv not found" -Severity "Critical" -Impact "Traceability" -AffectedLayers @("Traceability")
    }
    
    # Calculate trace accuracy score
    $traceAccuracyScore = 0
    if ($totalTraces -gt 0) {
        $traceAccuracyScore = [Math]::Round(($operationsWithScreens / $totalTraces) * 100, 2)
    }
    
    # Calculate section score
    $sectionScore = 0
    if ($totalTraces -gt 0) {
        $sectionScore += 5
        $sectionScore += [Math]::Min(3, ($traceAccuracyScore / 33))
    }
    if ($issues.Count -eq 0) {
        $sectionScore += 2
    }
    
    if ($traceAccuracyScore -lt 80) {
        $nextActions += New-PDDRNextAction -Id "NA-TRACE-001" -Title "Improve traceability coverage" -Description "Link more operations to screens in Master_TRACEABILITY.csv" -Priority "High" -WaveHint "Wave 1"
    }
    
    return [PSCustomObject]@{
        sectionId = 9
        sectionName = "Traceability Diagnostics"
        sectionScore = [Math]::Round($sectionScore, 2)
        status = Get-PDDRStatusLevel -Score $sectionScore
        summary = "Traceability analysis: $totalTraces total traces, $operationsWithScreens operations with screens, $screensWithOperations unique screens, Accuracy: $traceAccuracyScore%"
        metrics = @{
            totalTraces = $totalTraces
            operationsWithScreens = $operationsWithScreens
            screensWithOperations = $screensWithOperations
            traceAccuracyScore = $traceAccuracyScore
        }
        issues = $issues
        nextActions = $nextActions
    }
}

# ======================================================
# Section 10: Governance & Runtime Diagnostics
# ======================================================

function Generate-PDDRGovernanceSection {
    param(
        [string]$RepoRoot,
        [psobject]$OrchestratorConfig,
        [bool]$QuickMode = $false
    )
    
    Write-Info "  Analyzing Governance & Runtime..."
    
    $issues = @()
    $nextActions = @()
    
    # Check for guard policies
    $guardsPath = Join-Path $RepoRoot "registry" "GUARDS_REGISTRY.json"
    $guards = $null
    $guardsPresent = $false
    
    if (Test-Path $guardsPath) {
        try {
            $guards = Get-Content $guardsPath -Raw | ConvertFrom-Json
            $guardsPresent = $true
        } catch {
            Write-Warn "Could not parse GUARDS_REGISTRY: $_"
        }
    }
    
    # Check for runtime vars
    $runtimeVarsPath = Join-Path $RepoRoot "registry" "runtime-vars"
    $runtimeVarsCount = 0
    if (Test-Path $runtimeVarsPath) {
        $runtimeVarsFiles = Get-ChildItem -Path $runtimeVarsPath -Recurse -Filter "*.env*" -ErrorAction SilentlyContinue
        $runtimeVarsCount = $runtimeVarsFiles.Count
    }
    
    # Check SSoT Index
    $ssotIndexPath = Join-Path $RepoRoot "registry" "SSOT_INDEX.json"
    $ssotIndexPresent = Test-Path $ssotIndexPath
    
    # Calculate runtime vars alignment score
    $runtimeVarsAlignmentScore = if ($runtimeVarsCount -gt 0) { 100 } else { 0 }
    
    # Calculate section score
    $sectionScore = 0
    if ($guardsPresent) {
        $sectionScore += 3
    }
    if ($ssotIndexPresent) {
        $sectionScore += 3
    }
    if ($runtimeVarsCount -gt 0) {
        $sectionScore += 2
    }
    if ($issues.Count -eq 0) {
        $sectionScore += 2
    }
    
    if (-not $ssotIndexPresent) {
        $issues += New-PDDRIssue -Id "GOV-001" -Title "SSoT Index missing" -Description "SSOT_INDEX.json not found" -Severity "High" -Impact "Governance" -AffectedLayers @("Governance", "SSoT")
    }
    
    return [PSCustomObject]@{
        sectionId = 10
        sectionName = "Governance & Runtime Diagnostics"
        sectionScore = [Math]::Round($sectionScore, 2)
        status = Get-PDDRStatusLevel -Score $sectionScore
        summary = "Governance analysis: Guards present: $guardsPresent, SSoT Index: $ssotIndexPresent, Runtime vars: $runtimeVarsCount"
        metrics = @{
            guardsPresent = $guardsPresent
            ssotIndexPresent = $ssotIndexPresent
            runtimeVarsCount = $runtimeVarsCount
            runtimeVarsAlignmentScore = $runtimeVarsAlignmentScore
        }
        issues = $issues
        nextActions = $nextActions
    }
}

# ======================================================
# Section 11: Infrastructure Diagnostics
# ======================================================

function Generate-PDDRInfrastructureSection {
    param(
        [string]$RepoRoot,
        [psobject]$OrchestratorConfig,
        [bool]$QuickMode = $false
    )
    
    Write-Info "  Analyzing Infrastructure..."
    
    $issues = @()
    $nextActions = @()
    
    # Check for database migrations
    $migrationsPath = Join-Path $RepoRoot "services" "**" "prisma" "migrations"
    $migrations = Get-ChildItem -Path $migrationsPath -Directory -ErrorAction SilentlyContinue
    $migrationsCount = $migrations.Count
    
    # Check for CI/CD pipelines
    $ciPath = Join-Path $RepoRoot ".github" "workflows"
    $ciFiles = @()
    if (Test-Path $ciPath) {
        $ciFiles = Get-ChildItem -Path $ciPath -Filter "*.yml" -ErrorAction SilentlyContinue
    }
    $ciCoverageScore = if ($ciFiles.Count -gt 0) { 100 } else { 0 }
    
    # Check for environment configs
    $envTemplates = Get-ChildItem -Path $RepoRoot -Recurse -Filter ".env.example" -ErrorAction SilentlyContinue
    $envTemplatesCount = $envTemplates.Count
    
    # Calculate DB migrations completeness
    $dbMigrationsCompletenessScore = if ($migrationsCount -gt 0) { 100 } else { 50 }
    
    # Calculate section score
    $sectionScore = 0
    if ($migrationsCount -gt 0) {
        $sectionScore += 3
    }
    if ($ciFiles.Count -gt 0) {
        $sectionScore += 3
    }
    if ($envTemplatesCount -gt 0) {
        $sectionScore += 2
    }
    if ($issues.Count -eq 0) {
        $sectionScore += 2
    }
    
    return [PSCustomObject]@{
        sectionId = 11
        sectionName = "Infrastructure Diagnostics"
        sectionScore = [Math]::Round($sectionScore, 2)
        status = Get-PDDRStatusLevel -Score $sectionScore
        summary = "Infrastructure analysis: $migrationsCount migrations, $($ciFiles.Count) CI workflows, $envTemplatesCount env templates"
        metrics = @{
            migrationsCount = $migrationsCount
            ciWorkflowsCount = $ciFiles.Count
            envTemplatesCount = $envTemplatesCount
            dbMigrationsCompletenessScore = $dbMigrationsCompletenessScore
            ciCoverageScore = $ciCoverageScore
        }
        issues = $issues
        nextActions = $nextActions
    }
}

# ======================================================
# Section 12: Tests & Quality Diagnostics
# ======================================================

function Generate-PDDRTestsSection {
    param(
        [string]$RepoRoot,
        [psobject]$OrchestratorConfig,
        [bool]$QuickMode = $false
    )
    
    Write-Info "  Analyzing Tests & Quality..."
    
    $issues = @()
    $nextActions = @()
    
    # Count test files
    $testFiles = Get-ChildItem -Path $RepoRoot -Recurse -Filter "*.test.ts" -ErrorAction SilentlyContinue
    $testFilesCount = $testFiles.Count
    
    $specFiles = Get-ChildItem -Path $RepoRoot -Recurse -Filter "*.spec.ts" -ErrorAction SilentlyContinue
    $specFilesCount = $specFiles.Count
    
    $totalTestFiles = $testFilesCount + $specFilesCount
    
    # Check for test coverage reports
    $coveragePath = Join-Path $RepoRoot "coverage"
    $coveragePresent = Test-Path $coveragePath
    
    # Estimate test coverage (simplified)
    $testsCoverageApprox = if ($totalTestFiles -gt 0) { [Math]::Min(100, ($totalTestFiles / 10)) } else { 0 }
    
    # Calculate test quality index
    $testQualityIndex = 0
    if ($totalTestFiles -gt 0) {
        $testQualityIndex += 5
    }
    if ($coveragePresent) {
        $testQualityIndex += 3
    }
    if ($issues.Count -eq 0) {
        $testQualityIndex += 2
    }
    
    # Calculate section score
    $sectionScore = [Math]::Min(10, ($testQualityIndex / 10) * 10)
    
    if ($totalTestFiles -eq 0) {
        $issues += New-PDDRIssue -Id "TEST-001" -Title "No test files found" -Description "No .test.ts or .spec.ts files found" -Severity "High" -Impact "Quality" -AffectedLayers @("Tests")
        $nextActions += New-PDDRNextAction -Id "NA-TEST-001" -Title "Add test files" -Description "Create test files for critical components" -Priority "High" -WaveHint "Wave 1"
    }
    
    return [PSCustomObject]@{
        sectionId = 12
        sectionName = "Tests & Quality Diagnostics"
        sectionScore = [Math]::Round($sectionScore, 2)
        status = Get-PDDRStatusLevel -Score $sectionScore
        summary = "Tests analysis: $totalTestFiles test files ($testFilesCount .test.ts, $specFilesCount .spec.ts), Coverage present: $coveragePresent"
        metrics = @{
            testFilesCount = $testFilesCount
            specFilesCount = $specFilesCount
            totalTestFiles = $totalTestFiles
            coveragePresent = $coveragePresent
            testsCoverageApprox = [Math]::Round($testsCoverageApprox, 2)
            testQualityIndex = [Math]::Round($testQualityIndex, 2)
        }
        issues = $issues
        nextActions = $nextActions
    }
}

# ======================================================
# Section 13: Cross-Layer Consistency & Drift
# ======================================================

function Generate-PDDRCrossLayerSection {
    param([psobject]$Pddr)
    
    Write-Info "  Analyzing Cross-Layer Consistency..."
    
    $issues = @()
    $nextActions = @()
    
    # Extract metrics from previous sections
    $openAPISection = $Pddr.sections[5]
    $backendSection = $Pddr.sections[6]
    $frontendSection = $Pddr.sections[7]
    $traceabilitySection = $Pddr.sections[9]
    
    $openAPIOps = if ($openAPISection.metrics.totalOperations) { $openAPISection.metrics.totalOperations } else { 0 }
    $backendServices = if ($backendSection.metrics.totalServices) { $backendSection.metrics.totalServices } else { 0 }
    $frontendScreens = if ($frontendSection.metrics.totalScreens) { $frontendSection.metrics.totalScreens } else { 0 }
    $traceabilityOps = if ($traceabilitySection.metrics.operationsWithScreens) { $traceabilitySection.metrics.operationsWithScreens } else { 0 }
    
    # Calculate consistency scores
    $apiBackendConsistency = if ($openAPIOps -gt 0 -and $backendServices -gt 0) { 100 } else { 0 }
    $apiFrontendConsistency = if ($openAPIOps -gt 0 -and $frontendScreens -gt 0) { 100 } else { 0 }
    $traceabilityConsistency = if ($traceabilityOps -gt 0 -and $openAPIOps -gt 0) { 
        [Math]::Round(($traceabilityOps / $openAPIOps) * 100, 2) 
    } else { 0 }
    
    $crossLayerConsistencyScore = [Math]::Round(($apiBackendConsistency + $apiFrontendConsistency + $traceabilityConsistency) / 3, 2)
    
    # Detect gaps
    if ($openAPIOps -gt 0 -and $traceabilityOps -lt ($openAPIOps * 0.8)) {
        $issues += New-PDDRIssue -Id "CROSS-001" -Title "Traceability gap" -Description "Only $traceabilityOps/$openAPIOps operations have traceability links" -Severity "High" -Impact "Cross-Layer" -AffectedLayers @("OpenAPI", "Traceability")
    }
    
    # Calculate section score
    $sectionScore = [Math]::Min(10, ($crossLayerConsistencyScore / 10))
    
    return [PSCustomObject]@{
        sectionId = 13
        sectionName = "Cross-Layer Consistency & Drift"
        sectionScore = [Math]::Round($sectionScore, 2)
        status = Get-PDDRStatusLevel -Score $sectionScore
        summary = "Cross-layer analysis: Consistency score: $crossLayerConsistencyScore%, API-Backend: $apiBackendConsistency%, API-Frontend: $apiFrontendConsistency%, Traceability: $traceabilityConsistency%"
        metrics = @{
            crossLayerConsistencyScore = $crossLayerConsistencyScore
            apiBackendConsistency = $apiBackendConsistency
            apiFrontendConsistency = $apiFrontendConsistency
            traceabilityConsistency = $traceabilityConsistency
            openAPIOps = $openAPIOps
            backendServices = $backendServices
            frontendScreens = $frontendScreens
            traceabilityOps = $traceabilityOps
        }
        issues = $issues
        nextActions = $nextActions
    }
}

# ======================================================
# Section 15: Readiness Scores & Waves
# ======================================================

function Generate-PDDRReadinessSection {
    param([psobject]$Pddr)
    
    Write-Info "  Calculating Readiness Scores..."
    
    $readinessScores = @{}
    
    # Calculate readiness per layer
    for ($i = 4; $i -le 12; $i++) {
        if ($Pddr.sections[$i]) {
            $section = $Pddr.sections[$i]
            $layerName = $section.sectionName -replace " Diagnostics", ""
            $readinessScores[$layerName] = $section.sectionScore
        }
    }
    
    # Calculate weighted global progress
    $weights = @{
        "Repository Structure & Inventory" = 0.1
        "OpenAPI & Operations" = 0.15
        "Backend Service" = 0.15
        "Frontend Apps" = 0.15
        "Web Surfaces" = 0.1
        "Traceability" = 0.15
        "Governance & Runtime" = 0.1
        "Infrastructure" = 0.05
        "Tests & Quality" = 0.05
    }
    
    $weightedScore = 0
    foreach ($layer in $readinessScores.GetEnumerator()) {
        $weight = if ($weights.ContainsKey($layer.Key)) { $weights[$layer.Key] } else { 0.05 }
        $weightedScore += ($layer.Value * $weight)
    }
    
    # Determine waves
    $lastCompletedWave = "Wave 0"
    $currentWave = "Wave 1"
    $recommendedNextWave = "Wave 2"
    
    if ($weightedScore -ge 8) {
        $lastCompletedWave = "Wave 1"
        $currentWave = "Wave 2"
        $recommendedNextWave = "Wave 3"
    } elseif ($weightedScore -ge 6) {
        $lastCompletedWave = "Wave 0"
        $currentWave = "Wave 1"
        $recommendedNextWave = "Wave 2"
    }
    
    return [PSCustomObject]@{
        sectionId = 15
        sectionName = "Readiness Scores & Waves"
        sectionScore = [Math]::Round($weightedScore, 2)
        status = if ($weightedScore -ge 8) { "OK" } elseif ($weightedScore -ge 6) { "DEGRADED" } else { "BROKEN" }
        summary = "Readiness analysis: Weighted score: $([Math]::Round($weightedScore, 2))/10, Last completed: $lastCompletedWave, Current: $currentWave, Next: $recommendedNextWave"
        metrics = @{
            readinessScores = $readinessScores
            weightedScore = [Math]::Round($weightedScore, 2)
            lastCompletedWave = $lastCompletedWave
            currentWave = $currentWave
            recommendedNextWave = $recommendedNextWave
        }
        issues = @()
        nextActions = @()
    }
}

# ======================================================
# Section 16: Final Snapshot
# ======================================================

function Generate-PDDRFinalSnapshotSection {
    param([psobject]$Pddr)
    
    Write-Info "  Generating Final Snapshot & Execution Plan..."
    
    # Aggregate all issues
    $allIssues = @()
    foreach ($section in $Pddr.sections) {
        if ($section -and $section.issues) {
            $allIssues += $section.issues
        }
    }
    
    $criticalIssues = ($allIssues | Where-Object { $_.severityLevel -eq "Critical" }).Count
    $highIssues = ($allIssues | Where-Object { $_.severityLevel -eq "High" }).Count
    $mediumIssues = ($allIssues | Where-Object { $_.severityLevel -eq "Medium" }).Count
    $lowIssues = ($allIssues | Where-Object { $_.severityLevel -eq "Low" }).Count
    
    # Aggregate all next actions
    $allNextActions = @()
    foreach ($section in $Pddr.sections) {
        if ($section -and $section.nextActions) {
            $allNextActions += $section.nextActions
        }
    }
    
    # Rule 11: Remove duplicates before selecting top actions
    $uniqueActions = Remove-DuplicateActions -Actions $allNextActions
    
    # Get Top 10 Actions Platform-Wide
    $top10Actions = @()
    if (Get-Command Get-TopActionsSummary -ErrorAction SilentlyContinue) {
        try {
            $top10Actions = Get-TopActionsSummary -Pddr $Pddr
        } catch {
            Write-Warn "Top actions summary failed, using all actions: $_"
            $priorityOrder = @{ "Critical" = 0; "High" = 1; "Medium" = 2; "Low" = 3 }
            $top10Actions = $uniqueActions | Sort-Object { $priorityOrder[$_.priority] } | Select-Object -First 10
        }
    } else {
        # Fallback: sort by priority
        $priorityOrder = @{ "Critical" = 0; "High" = 1; "Medium" = 2; "Low" = 3 }
        $top10Actions = $uniqueActions | Sort-Object { $priorityOrder[$_.priority] } | Select-Object -First 10
    }
    
    # Get Wave Distribution
    $waveDistribution = $null
    if (Get-Command Get-WaveDistribution -ErrorAction SilentlyContinue) {
        try {
            $waveDistribution = Get-WaveDistribution -Pddr $Pddr
        } catch {
            Write-Warn "Wave distribution failed: $_"
        }
    }
    
    # Determine what works well
    $workingWell = @()
    foreach ($section in $Pddr.sections) {
        if ($section -and $section.sectionScore -ge 8) {
            $workingWell += [PSCustomObject]@{
                sectionName = $section.sectionName
                score = $section.sectionScore
                status = $section.status
            }
        }
    }
    
    # Determine what's broken
    $broken = @()
    foreach ($section in $Pddr.sections) {
        if ($section -and $section.sectionScore -lt 6) {
            $broken += [PSCustomObject]@{
                sectionName = $section.sectionName
                score = $section.sectionScore
                status = $section.status
                criticalIssues = if ($section.issues) { ($section.issues | Where-Object { $_.severityLevel -eq "Critical" }).Count } else { 0 }
            }
        }
    }
    
    # Rule 1: Use single source of truth for global scores
    $globalScores = Get-PDDRGlobalScores -Pddr $Pddr
    
    # Calculate projected state after fixes
    $currentGlobalScore = $globalScores.globalProgressScore
    $projectedGlobalScore = $currentGlobalScore
    
    # Estimate improvement from top actions
    $estimatedImprovement = 0
    foreach ($action in $top10Actions) {
        if ($action.expectedImpact -match '→') {
            # Try to extract percentage improvement
            if ($action.expectedImpact -match '(\d+)%') {
                $improvement = [int]$matches[1]
                $estimatedImprovement += [Math]::Min(5, $improvement / 10)  # Cap at 5 points per action
            }
        }
    }
    $projectedGlobalScore = [Math]::Min(100, $currentGlobalScore + $estimatedImprovement)
    
    # Sections that would improve
    $sectionsToImprove = @()
    foreach ($section in $Pddr.sections) {
        if ($section -and $section.sectionScore -lt 8 -and $section.nextActions -and $section.nextActions.Count -gt 0) {
            $sectionsToImprove += [PSCustomObject]@{
                sectionName = $section.sectionName
                currentScore = $section.sectionScore
                currentStatus = $section.status
                actionsCount = $section.nextActions.Count
                projectedScore = [Math]::Min(10, $section.sectionScore + 2)  # Estimate +2 points
                projectedStatus = if ($section.sectionScore + 2 -ge 8) { "OK" } elseif ($section.sectionScore + 2 -ge 6) { "DEGRADED" } else { "BROKEN" }
            }
        }
    }
    
    # Determine what needs work
    $needsWork = @()
    foreach ($section in $Pddr.sections) {
        if ($section -and $section.sectionScore -lt 6) {
            $needsWork += [PSCustomObject]@{
                sectionName = $section.sectionName
                score = $section.sectionScore
                status = $section.status
            }
        }
    }
    
    # Execution priorities
    # Rule 11: Use unique actions (no duplicates between waves)
    $immediateActions = $uniqueActions | Where-Object { $_.priority -eq "Critical" -or $_.waveHint -eq "Wave 0" } | Select-Object -First 5
    $shortTermActions = $uniqueActions | Where-Object { ($_.priority -eq "High" -or $_.waveHint -eq "Wave 1") -and $_.id -notin ($immediateActions.id) } | Select-Object -First 10
    $mediumTermActions = $uniqueActions | Where-Object { ($_.priority -eq "Medium" -or $_.waveHint -eq "Wave 2") -and $_.id -notin ($immediateActions.id + $shortTermActions.id) } | Select-Object -First 10
    
    return [PSCustomObject]@{
        sectionId = 16
        sectionName = "Final Snapshot & Execution Plan"
        sectionScore = $globalScores.globalProgressScore / 10
        status = $globalScores.overallStatus
        summary = "Final snapshot: Global score $($globalScores.globalProgressScore)/100, $criticalIssues critical issues, $highIssues high issues, $($allNextActions.Count) next actions. Projected score after fixes: $projectedGlobalScore/100"
        metrics = @{
            # Rule 1: Use values from single source of truth
            globalProgressScore = $globalScores.globalProgressScore
            projectedGlobalScore = $projectedGlobalScore
            overallStatus = $globalScores.overallStatus
            confidenceLevel = $globalScores.confidenceLevel
            criticalIssues = $criticalIssues
            highIssues = $highIssues
            mediumIssues = $mediumIssues
            lowIssues = $lowIssues
            totalIssues = $allIssues.Count
            totalNextActions = $allNextActions.Count
            top10Actions = $top10Actions
            waveDistribution = $waveDistribution
            workingWell = $workingWell
            broken = $broken
            needsWork = $needsWork
            sectionsToImprove = $sectionsToImprove
            immediateActions = $immediateActions
            shortTermActions = $shortTermActions
            mediumTermActions = $mediumTermActions
        }
        issues = @()
        nextActions = @()
    }
}

# ======================================================
# Section 17: Appendices & Quality Guidelines
# ======================================================

function Generate-PDDRAppendicesSection {
    param(
        [string]$RepoRoot,
        [string]$DiagnosticsDir,
        [psobject]$Pddr
    )
    
    Write-Info "  Generating Appendices & Quality Guidelines..."
    
    # Get CSV export count
    $csvCount = 0
    if (Test-Path $DiagnosticsDir) {
        $csvCount = (Get-ChildItem -Path $DiagnosticsDir -Filter "*.csv" -ErrorAction SilentlyContinue).Count
    }
    
    # Generate Quality Guidelines
    $qualityGuidelines = Generate-PDDRQualityGuidelines
    
    return [PSCustomObject]@{
        sectionId = 17
        sectionName = "Appendices & Quality Guidelines"
        sectionScore = 10
        status = "OK"
        summary = "Appendices section with CSV exports, detailed data files, and quality guidelines for future PDDR runs"
        metrics = @{
            csvExportsGenerated = $csvCount
            rawDataFiles = @()
            qualityGuidelinesVersion = "1.0"
            guidelinesCount = 17
        }
        issues = @()
        nextActions = @()
        qualityGuidelines = $qualityGuidelines
    }
}

# ======================================================
# Quality Guidelines Generator
# ======================================================

function Generate-PDDRQualityGuidelines {
    return [PSCustomObject]@{
        title = "إرشادات تحسين مخرجات تقارير PDDR المستقبلية"
        subtitle = "Guidelines for Future PDDR Runs - Quality Assurance Framework"
        version = "1.0"
        lastUpdated = (Get-Date -Format "yyyy-MM-dd")
        guidelines = @(
            [PSCustomObject]@{
                id = "GUIDE-001"
                priority = "Critical"
                title = "توحيد مصدر الحقيقة للدرجات العامة"
                problem = "اختلاف قيمة Global Progress أو Overall Status بين الهيدر، Executive Summary، و Section 16"
                recommendation = "جميع القيم العامة (Global Score, Overall Status, Confidence, etc.) تُحسب مرة واحدة فقط من كائن مركزي واحد، ثم يُعاد استخدامها كما هي في جميع الأقسام بدون إعادة حساب محلي"
                implementation = "استخدام `$pddr.meta` كـ Single Source of Truth لجميع القيم العامة، وعدم إعادة حسابها في أي Section"
            },
            [PSCustomObject]@{
                id = "GUIDE-002"
                priority = "High"
                title = "منع الاعتماد التحليلي على تقارير سابقة"
                problem = "تأثر نتائج التقرير الحالي بأرقام أو حالات من Snapshot سابق (غير مستقل)"
                recommendation = "كل تشغيل PDDR يجب أن يعتمد فقط على الكود الحي وملفات SSoT الحالية. المقارنات مع التقارير السابقة تُستخدم للعرض (diff/trend) فقط، ولا تدخل في حساب الدرجات أو الحالات الحالية"
                implementation = "تأكيد أن جميع التحليلات تبدأ من الكود الحي فقط، والمقارنات تُنفّذ بعد اكتمال التحليل الحالي"
            },
            [PSCustomObject]@{
                id = "GUIDE-003"
                priority = "Medium"
                title = "إزالة أي قيم خام غير مقروءة (Hashtables / Objects Raw)"
                problem = "ظهور قيم مثل `@{...}` أو `System.Collections.Hashtable` داخل الجداول في التقرير"
                recommendation = "قبل توليد Markdown/HTML، يجب تحويل جميع الكائنات المركّبة إلى جداول واضحة أو نصوص مقروءة، أو استبعاد الحقول الخام من المخرجات البشرية"
                implementation = "إضافة دالة `Format-PDDRValue` لتحويل جميع القيم إلى نصوص مقروءة قبل العرض"
            },
            [PSCustomObject]@{
                id = "GUIDE-004"
                priority = "High"
                title = "وضوح تعريف كل مؤشر Coverage / Parity"
                problem = "أرقام تغطية (Coverage %) غير واضحة المعنى (مثلاً: Apps Coverage = 0% رغم وجود Apps في الكود)"
                recommendation = "لكل مؤشر يجب تحديد: ما الذي يُقاس بالضبط؟ (وجود، Parity مع SSoT، Traceability، إلخ) وتوضيح الاسم في التقرير (مثلاً: 'Apps OpenAPI Parity' بدل 'Apps Coverage')"
                implementation = "إضافة حقل `definition` لكل metric يوضح بالضبط ما الذي يُقاس"
            },
            [PSCustomObject]@{
                id = "GUIDE-005"
                priority = "Critical"
                title = "إعطاء جذور المشكلة وزنًا أعلى في الأولويات"
                problem = "تصعيد مشاكل ثانوية في Top Actions وتجاهل مشاكل SSoT الأساسية (مثل غياب Master_OpenAPI أو Master_TRACEABILITY)"
                recommendation = "نظام ترتيب الأولويات يجب أن يرفع دائمًا SSoT core artifacts (Master_OpenAPI, Traceability, Screens Catalog) إلى Wave 0 و Top Actions، قبل التفاصيل المحلية"
                implementation = "تطبيق نظام أولويات متدرج: SSoT Issues → Critical Infrastructure → Service/App Issues → Quality Improvements"
            },
            [PSCustomObject]@{
                id = "GUIDE-006"
                priority = "Medium"
                title = "استقرار تعريف الألوان والدرجات (Red / Yellow / Green)"
                problem = "قيم رقمية بلا تفسير عملي (5/10، 7/10…) بدون حدود واضحة لما يعتبر خطرًا أو مقبولاً"
                recommendation = "تعريف عتبات ثابتة: < 3/10 = Red (يجب معالجته قبل أي شيء)، 3–6 = Yellow (متدهور، لكن غير معوّق)، ≥ 7 = Green (مقبول، مع إمكانية التحسين)"
                implementation = "إنشاء دالة `Get-PDDRStatusColor` و `Get-PDDRStatusLevel` تطبق هذه العتبات موحّدة في جميع الأقسام"
            },
            [PSCustomObject]@{
                id = "GUIDE-007"
                priority = "Medium"
                title = "منع التكرار في جداول المهام (Immediate vs Short-term)"
                problem = "تكرار نفس المهمة في 'Immediate Actions' و 'Short-term Actions' أو بين Wave 0 و Wave 1"
                recommendation = "'Immediate / Wave 0' = أعلى 3–10 مهام حرجة فقط، فريدة. 'Short-term / Wave 1' = مهام لاحقة لا تتكرر مع Wave 0. تطبيق deduplication منطقي قبل العرض"
                implementation = "إضافة دالة `Remove-DuplicateActions` تعتمد على `id` و `title` قبل تجميع Actions حسب Waves"
            },
            [PSCustomObject]@{
                id = "GUIDE-008"
                priority = "High"
                title = "تنظيم الـ ToDoList كـ Roadmap متسلسل واضح"
                problem = "وجود قائمة مهام كبيرة بدون ترتيب واضح لما يجب أن يُنفّذ أولاً، مما يضعف قيمة التقرير للمطور"
                recommendation = "إنشاء قسم Roadmap متسلسل: Step 1 (Wave 0 - SSoT + نقاط الدخول الأساسية)، Step 2 (Wave 1 - تحسينات Backend/Frontend)، Step 3 (Wave 2 - Cross-Layer & Traceability)، Step 4 (Wave 3 - تحسينات الجودة)"
                implementation = "توسيع Section 16 ليشمل Execution Roadmap مع Steps واضحة مرتبطة بأرقام Sections"
            },
            [PSCustomObject]@{
                id = "GUIDE-009"
                priority = "Medium"
                title = "ربط كل Task بقسم/طبقة واضح"
                problem = "مهام عامة لا تشير إلى مكان التنفيذ في الكود"
                recommendation = "كل Next Action يجب أن يشمل: Section المصدر (مثلاً: Section 5 – OpenAPI)، Layer/Service/App/Surface المستهدفة (مثلاً: Backend, srv-dsh / app-user)"
                implementation = "تأكيد أن `New-PDDRNextAction` يتطلب `relatedSection` و `scope` في كل استدعاء"
            },
            [PSCustomObject]@{
                id = "GUIDE-010"
                priority = "Low"
                title = "تضمين 'Effort / Owner / Wave' لكل مهمة"
                problem = "صعوبة توزيع العمل وفهم حجم كل خطوة"
                recommendation = "لكل Action: Priority (Critical, High, Medium, Low)، Effort (Low / Medium / High أو تقدير أيام)، Owner نوعي (Backend, Frontend, SSoT, DevOps, QA)، Wave (0, 1, 2, 3)"
                implementation = "تأكيد أن `New-PDDRNextAction` يتضمن جميع هذه الحقول"
            },
            [PSCustomObject]@{
                id = "GUIDE-011"
                priority = "High"
                title = "استقلال كل تشغيل عن أي Cache أو State سابق"
                problem = "إعادة استخدام State من تشغيل سابق يؤدي لأرقام غير دقيقة أو تناقضات"
                recommendation = "قبل بدء التحليل: تصفير أي كائنات حالة داخلية. يمنع استخدام بيانات من ملفات تقارير قديمة في حساب الدرجات؛ تُستخدم التقارير السابقة للمقارنة فقط"
                implementation = "إضافة Reset-PDDRState في بداية Invoke-PDDRGeneration لتصفير جميع المتغيرات الداخلية"
            },
            [PSCustomObject]@{
                id = "GUIDE-012"
                priority = "High"
                title = "التحقق من اكتمال تحليل جميع الطبقات قبل التوليد النهائي"
                problem = "إصدار التقرير بينما بعض الأقسام لا تزال تستخدم قيم افتراضية (0/10 أو UNKNOWN) بسبب عدم اكتمال التحليل"
                recommendation = "إضافة 'Checkpoint' داخلي قبل التوليد النهائي يتأكد أن كل Section: تمّت معالجته فعلاً، لا يحتوي على قيم Placeholder أو UNKNOWN إلا إذا كان هذا مقصودًا ومبررًا في Section 0"
                implementation = "إضافة Validate-PDDRCompleteness قبل Save-PDDRMarkdown و Save-PDDRHTML"
            },
            [PSCustomObject]@{
                id = "GUIDE-013"
                priority = "Medium"
                title = "توثيق القيود (Run Constraints) وتأثيرها على الثقة"
                problem = "تقرير يبدو 'قويًا' لكن كان هناك قيود (ملفات ناقصة، مسارات غير مقروءة) لم تُذكر"
                recommendation = "كل قيد أثناء التشغيل (ملف مفقود، مسار غير قابل للقراءة، فشل IO، …) يُسجّل في Section 0. ويؤثر على Confidence Level (مثلاً خفضه من High إلى Medium أو Low)"
                implementation = "توسيع Section 0 ليشمل constraints[] و assumptions[]، وتحديث confidenceLevel بناءً على القيود"
            },
            [PSCustomObject]@{
                id = "GUIDE-014"
                priority = "Critical"
                title = "ضمان أن جميع الأقسام تغطي المنصّة من الألف إلى الياء"
                problem = "نسيان طبقة (مثلاً: Tests، Dashboards، Guards، Runtime Vars…) في التحليل"
                recommendation = "الحفاظ على قائمة ثابتة للطبقات (OpenAPI, Backend, Frontend, Web Surfaces, Traceability, Governance, Infrastructure, Tests, Cross-Layer, Waves…). لا يُسمح بتخطي أي Section، حتى لو كانت البيانات مفقودة (في هذه الحالة تُسجّل درجة 0 مع Issue واضح)"
                implementation = "إضافة Validate-PDDRCoverage يتأكد من وجود جميع Sections 0-17 مع قيم فعلية"
            },
            [PSCustomObject]@{
                id = "GUIDE-015"
                priority = "High"
                title = "تحسين عمق التحليل داخل كل طبقة (Row-Level, File-Level)"
                problem = "أرقام شاملة (Totals) بدون تحليل عميق على مستوى الصفوف/الملفات/المجلدات"
                recommendation = "لكل طبقة رئيسية، يجب أن يكون هناك: جدول إجمالي (summary)، جداول تفصيلية (per service, per app, per dashboard, per trace). وهذا يُستخدم لبناء توصيات دقيقة جدًا"
                implementation = "توسيع كل Section ليشمل `detailedMetrics` مع جداول per-entity (per service, per app, etc.)"
            },
            [PSCustomObject]@{
                id = "GUIDE-016"
                priority = "Medium"
                title = "الترتيب المنطقي لتقديم النتائج من الأعلى إلى الأسفل"
                problem = "القارئ يضيع بين الأقسام ولا يفهم التسلسل المنطقي"
                recommendation = "ترتيب الأقسام في التقرير الكامل: Meta → Executive Summary → Layer Scores → Repository → OpenAPI → Backend → Frontend → Web → Traceability → Governance → Infrastructure → Tests → Cross-Layer → Red Flags → Readiness → Final Snapshot → Appendices"
                implementation = "تأكيد أن `Save-PDDRMarkdown` و `Save-PDDRHTML` تتبع هذا الترتيب بالضبط"
            },
            [PSCustomObject]@{
                id = "GUIDE-017"
                priority = "High"
                title = "جعل الـ Roadmap في Section 16 'مرشدًا حقيقيًا للمطور'"
                problem = "Section 16 يتحول إلى نص عام بدون إرشاد عملي حقيقي"
                recommendation = "تحويل Section 16 إلى 'Execution Roadmap': Step 1 (قائمة مهام Wave 0، بترتيب واضح)، Step 2 (Wave 1)، Step 3 (Wave 2)، Step 4 (Wave 3). كل خطوة مرتبطة مباشرةً بأرقام Sections التي ستحسّنها"
                implementation = "توسيع `Generate-PDDRFinalSnapshotSection` ليشمل Execution Roadmap مع Steps واضحة ومرتبطة بـ Sections"
            }
        )
    }
}

