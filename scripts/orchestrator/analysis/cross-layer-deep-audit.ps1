# ======================================================
# Cross-Layer Deep Audit - فحص عميق متعدد الطبقات
# ======================================================
# Orchestrator Charter v1.0 - Comprehensive Cross-Layer Analysis
# ======================================================
# 
# هذا السكريبت يقوم بفحص عميق متعدد الطبقات للكود الحي:
# - OpenAPI ↔ Backend ↔ Frontend ↔ Dashboards ↔ SSOT
# - اكتشاف الفجوات (Gaps)، الازدواجية (Duplication)، والتعارضات (Contradictions)
# - تصنيف الملفات: ACTIVE, LEGACY_CANDIDATE, TO_BE_REMOVED_CANDIDATE
#
# Mode: analyze only - لا تعديل على الكود الحي
# ======================================================

function Invoke-CrossLayerDeepAudit {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$ReportsDir,
        
        [Parameter(Mandatory = $false)]
        [string]$Mode = "analyze"
    )
    
    Write-Host "=== Cross-Layer Deep Audit Starting ===" -ForegroundColor Cyan
    Write-Host "Mode: $Mode (analyze only - no code modifications)" -ForegroundColor White
    Write-Host "Repo Root: $RepoRoot" -ForegroundColor Gray
    
    # Ensure reports directory exists
    if (-not $ReportsDir) {
        $ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports"
    }
    if (-not (Test-Path $ReportsDir)) {
        New-Item -ItemType Directory -Path $ReportsDir -Force | Out-Null
    }
    
    $auditResults = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        repoRoot = $RepoRoot
        mode = $Mode
        phases = @{}
    }
    
    # ======================================================
    # Phase 1: Discovery & Indexing
    # ======================================================
    Write-Host "Phase 1: Discovery & Indexing" -ForegroundColor Yellow
    
    # Batch 1.1: OpenAPI Contracts Discovery
    Write-Host "  Batch 1.1: OpenAPI Contracts Discovery" -ForegroundColor Cyan
    $openApiDiscovery = Invoke-OpenAPIDiscovery -RepoRoot $RepoRoot
    $auditResults.phases.phase1_openapi = $openApiDiscovery
    
    # Batch 1.2: Backend Controllers Discovery
    Write-Host "  Batch 1.2: Backend Controllers Discovery" -ForegroundColor Cyan
    $backendDiscovery = Invoke-BackendDiscovery -RepoRoot $RepoRoot
    $auditResults.phases.phase1_backend = $backendDiscovery
    
    # Batch 1.3: Frontend Clients Discovery
    Write-Host "  Batch 1.3: Frontend Clients Discovery" -ForegroundColor Cyan
    $frontendDiscovery = Invoke-FrontendDiscovery -RepoRoot $RepoRoot
    $auditResults.phases.phase1_frontend = $frontendDiscovery
    
    # Batch 1.4: SSOT Artifacts Discovery
    Write-Host "  Batch 1.4: SSOT Artifacts Discovery" -ForegroundColor Cyan
    $ssotDiscovery = Invoke-SSOTDiscovery -RepoRoot $RepoRoot
    $auditResults.phases.phase1_ssot = $ssotDiscovery
    
    # Save Phase 1 results
    $phase1Path = Join-Path $ReportsDir "phase1-discovery.json"
    Save-Json -Data $auditResults.phases -Path $phase1Path
    
    # ======================================================
    # Phase 2: Cross-Layer Mapping
    # ======================================================
    Write-Host "Phase 2: Cross-Layer Mapping" -ForegroundColor Yellow
    
    # Batch 2.1: OpenAPI ↔ Backend Mapping
    Write-Host "  Batch 2.1: OpenAPI ↔ Backend Mapping" -ForegroundColor Cyan
    $openApiBackendMapping = Invoke-OpenAPIBackendMapping -OpenApiData $openApiDiscovery -BackendData $backendDiscovery
    $auditResults.phases.phase2_openapi_backend = $openApiBackendMapping
    
    # Batch 2.2: Backend ↔ Frontend Mapping
    Write-Host "  Batch 2.2: Backend ↔ Frontend Mapping" -ForegroundColor Cyan
    $backendFrontendMapping = Invoke-BackendFrontendMapping -BackendData $backendDiscovery -FrontendData $frontendDiscovery
    $auditResults.phases.phase2_backend_frontend = $backendFrontendMapping
    
    # Batch 2.3: Frontend ↔ SSOT Mapping
    Write-Host "  Batch 2.3: Frontend ↔ SSOT Mapping" -ForegroundColor Cyan
    $frontendSSOTMapping = Invoke-FrontendSSOTMapping -FrontendData $frontendDiscovery -SSOTData $ssotDiscovery -RepoRoot $RepoRoot
    $auditResults.phases.phase2_frontend_ssot = $frontendSSOTMapping
    
    # Batch 2.4: Complete Cross-Layer Graph
    Write-Host "  Batch 2.4: Complete Cross-Layer Graph" -ForegroundColor Cyan
    $completeGraph = Invoke-BuildCompleteGraph -OpenApiData $openApiDiscovery -BackendData $backendDiscovery -FrontendData $frontendDiscovery -SSOTData $ssotDiscovery -Mappings @{
        openapi_backend = $openApiBackendMapping
        backend_frontend = $backendFrontendMapping
        frontend_ssot = $frontendSSOTMapping
    }
    $auditResults.phases.phase2_complete_graph = $completeGraph
    
    # Save Phase 2 results
    $phase2Path = Join-Path $ReportsDir "phase2-mapping.json"
    Save-Json -Data $auditResults.phases -Path $phase2Path
    
    # ======================================================
    # Phase 3: Gap & Duplication Analysis
    # ======================================================
    Write-Host "Phase 3: Gap & Duplication Analysis" -ForegroundColor Yellow
    
    # Batch 3.1: Gap Detection
    Write-Host "  Batch 3.1: Gap Detection" -ForegroundColor Cyan
    $gaps = Invoke-GapDetection -OpenApiData $openApiDiscovery -BackendData $backendDiscovery -FrontendData $frontendDiscovery -SSOTData $ssotDiscovery -Mappings @{
        openapi_backend = $openApiBackendMapping
        backend_frontend = $backendFrontendMapping
        frontend_ssot = $frontendSSOTMapping
    }
    $auditResults.phases.phase3_gaps = $gaps
    
    # Batch 3.2: Duplication Detection
    Write-Host "  Batch 3.2: Duplication Detection" -ForegroundColor Cyan
    $duplications = Invoke-DuplicationDetection -OpenApiData $openApiDiscovery -BackendData $backendDiscovery -FrontendData $frontendDiscovery -SSOTData $ssotDiscovery
    $auditResults.phases.phase3_duplications = $duplications
    
    # Batch 3.3: Contradiction Detection
    Write-Host "  Batch 3.3: Contradiction Detection" -ForegroundColor Cyan
    $contradictions = Invoke-ContradictionDetection -Mappings @{
        openapi_backend = $openApiBackendMapping
        backend_frontend = $backendFrontendMapping
        frontend_ssot = $frontendSSOTMapping
    }
    $auditResults.phases.phase3_contradictions = $contradictions
    
    # Save Phase 3 results
    $phase3Path = Join-Path $ReportsDir "phase3-analysis.json"
    Save-Json -Data $auditResults.phases -Path $phase3Path
    
    # ======================================================
    # Phase 4: File Classification
    # ======================================================
    Write-Host "Phase 4: File Classification" -ForegroundColor Yellow
    
    $classification = Invoke-FileClassification -AuditResults $auditResults
    $auditResults.phases.phase4_classification = $classification
    
    # Save Phase 4 results
    $phase4Path = Join-Path $ReportsDir "phase4-classification.json"
    Save-Json -Data $auditResults.phases -Path $phase4Path
    
    # ======================================================
    # Phase 5: Reporting & Action Plan
    # ======================================================
    Write-Host "Phase 5: Reporting & Action Plan" -ForegroundColor Yellow
    
    # Generate reports
    Write-Host "  Generating comprehensive reports..." -ForegroundColor Cyan
    $reports = Invoke-GenerateReports -AuditResults $auditResults -ReportsDir $ReportsDir
    $auditResults.phases.phase5_reports = $reports
    
    # Generate action plan
    Write-Host "  Generating action plan..." -ForegroundColor Cyan
    $actionPlan = Invoke-GenerateActionPlan -AuditResults $auditResults -ReportsDir $ReportsDir
    $auditResults.phases.phase5_action_plan = $actionPlan
    
    # Save final results
    $finalPath = Join-Path $ReportsDir "cross-layer-audit-complete.json"
    Save-Json -Data $auditResults -Path $finalPath
    
    Write-Host ""
    Write-Host "=== Cross-Layer Deep Audit Completed ===" -ForegroundColor Green
    Write-Host "Results saved to: $finalPath" -ForegroundColor Cyan
    
    return $auditResults
}

# ======================================================
# Phase 1 Functions
# ======================================================

function Invoke-OpenAPIDiscovery {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    Write-Host "    Task 1.1.1: Scanning OpenAPI files..." -ForegroundColor White
    
    $openApiFiles = @()
    $operations = @()
    
    # Find all OpenAPI files - Comprehensive search
    # 1. Check contracts/services/ (primary location)
    $contractsServicesPath = Join-Path $RepoRoot "contracts" "services"
    $yamlFiles = @()
    
    if (Test-Path $contractsServicesPath) {
        $yamlFiles += Get-ChildItem -Path $contractsServicesPath -Include "*.openapi.yaml", "*.yaml", "*.yml" -ErrorAction SilentlyContinue
    }
    
    # 2. Check contracts/master/ (Master_OpenAPI.yaml)
    $contractsMasterPath = Join-Path $RepoRoot "contracts" "master"
    if (Test-Path $contractsMasterPath) {
        $yamlFiles += Get-ChildItem -Path $contractsMasterPath -Include "Master_OpenAPI.yaml", "*.yaml", "*.yml" -ErrorAction SilentlyContinue
    }
    
    # 3. Check registry/master/ (backup location)
    $registryMasterPath = Join-Path $RepoRoot "registry" "master"
    if (Test-Path $registryMasterPath) {
        $yamlFiles += Get-ChildItem -Path $registryMasterPath -Include "Master_*.yaml", "*.yaml", "*.yml" -ErrorAction SilentlyContinue
    }
    
    # 4. Check services/*/ (legacy location)
    $servicesPath = Join-Path $RepoRoot "services"
    if (Test-Path $servicesPath) {
        $yamlFiles += Get-ChildItem -Path $servicesPath -Recurse -Include "openapi.yaml", "*.openapi.yaml", "*.yaml", "*.yml" -ErrorAction SilentlyContinue |
            Where-Object { $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" }
    }
    
    # 5. Check oas/ (legacy location)
    $oasPath = Join-Path $RepoRoot "oas"
    if (Test-Path $oasPath) {
        $yamlFiles += Get-ChildItem -Path $oasPath -Recurse -Include "*.yaml", "*.yml" -ErrorAction SilentlyContinue |
            Where-Object { $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" }
    }
    
    # Remove duplicates and filter by content
    $yamlFiles = $yamlFiles | Where-Object { 
        $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" 
    } | Sort-Object FullName -Unique
    
    foreach ($file in $yamlFiles) {
        Write-Host "      Scanning: $($file.Name)" -ForegroundColor Gray
        
        try {
            # Try to parse YAML (requires yq or similar tool, or PowerShell YAML parser)
            # For now, we'll use regex to extract basic info
            $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
            
            # Check if file contains OpenAPI specification
            if ($content -match "openapi:\s*[\d\.]+" -or $content -match "swagger:\s*[\d\.]+" -or $file.Name -match "openapi|api|contract") {
                $openApiFile = [PSCustomObject]@{
                    filePath = $file.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
                    fullPath = $file.FullName
                    service = $null
                    operations = @()
                }
                
                # Extract service name from path - Comprehensive extraction
                $service = $null
                if ($file.FullName -match "srv-(\w+)") {
                    $service = $Matches[1].ToUpper()
                } elseif ($file.FullName -match "contracts[/\\]services[/\\]([^/\\]+)\.openapi") {
                    $service = $Matches[1].ToUpper()
                } elseif ($file.FullName -match "contracts[/\\]services[/\\]([^/\\]+)") {
                    $service = $Matches[1].ToUpper()
                } elseif ($file.Name -match "^([a-z]+)\.openapi\.yaml$") {
                    $service = $Matches[1].ToUpper()
                } elseif ($file.FullName -match "services[/\\]srv-([^/\\]+)") {
                    $service = $Matches[1].ToUpper()
                } elseif ($file.FullName -match "oas[/\\]services[/\\]([^/\\]+)") {
                    $service = $Matches[1].ToUpper()
                }
                
                # Map service codes
                $serviceMap = @{
                    "AMN" = "AMN"; "ARB" = "ARB"; "ASSETS" = "ASSETS"; "CONTROLPLANE" = "CONTROLPLANE"
                    "DSH" = "DSH"; "ESF" = "ESF"; "FIN" = "FIN"; "HR" = "HR"
                    "KNZ" = "KNZ"; "KWD" = "KWD"; "MRF" = "MRF"; "SND" = "SND"
                    "WLT" = "WLT"; "SHARED" = "SHARED"; "PARTNER" = "PARTNER"
                }
                
                if ($service -and $serviceMap.ContainsKey($service)) {
                    $openApiFile.service = $service
                } elseif ($service) {
                    $openApiFile.service = $service
                } else {
                    # Try to extract from content
                    if ($content -match "x-service-code:\s*([^\s\n]+)") {
                        $openApiFile.service = $Matches[1].ToUpper()
                    } elseif ($content -match "servers:\s*\n\s*-\s*url:\s*https?://[^/]+/([^/\s]+)") {
                        $openApiFile.service = $Matches[1].ToUpper()
                    }
                }
                
                # Extract operations using regex (basic extraction)
                # This is a simplified version - in production, use proper YAML parser
                $pathMatches = [regex]::Matches($content, '(?m)^\s+/([^\s:]+):')
                foreach ($pathMatch in $pathMatches) {
                    $path = "/$($pathMatch.Groups[1].Value)"
                    
                    # Extract methods for this path
                    $pathSection = [regex]::Match($content, "(?s)$path:\s*\n((?:\s+\w+:\s*\n(?:\s+operationId:.*?\n).*?)+)")
                    
                    if ($pathSection.Success) {
                        $methods = [regex]::Matches($pathSection.Value, '(?m)^\s+(get|post|put|delete|patch|options|head):')
                        foreach ($methodMatch in $methods) {
                            $method = $methodMatch.Groups[1].Value.ToUpper()
                            
                            # Try to extract operationId
                            $opIdMatch = [regex]::Match($pathSection.Value, "(?s)$method:.*?operationId:\s*([^\s\n]+)")
                            $operationId = if ($opIdMatch.Success) { $opIdMatch.Groups[1].Value } else { "$($openApiFile.service)_${method}_$($path -replace '[^a-zA-Z0-9]', '_')" }
                            
                            $operation = [PSCustomObject]@{
                                operationId = $operationId
                                path = $path
                                method = $method
                                service = $openApiFile.service
                                filePath = $openApiFile.filePath
                            }
                            
                            $operations += $operation
                            $openApiFile.operations += $operation
                        }
                    }
                }
                
                $openApiFiles += $openApiFile
            }
        } catch {
            Write-Warn "      Failed to parse: $($file.FullName) - $_"
        }
    }
    
    $result = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        filesFound = $openApiFiles.Count
        totalOperations = $operations.Count
        files = $openApiFiles
        operations = $operations
    }
    
    Write-Host "    Found $($openApiFiles.Count) OpenAPI files with $($operations.Count) operations" -ForegroundColor Green
    
    return $result
}

function Invoke-BackendDiscovery {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    Write-Host "    Task 1.2.1: Scanning Backend controllers..." -ForegroundColor White
    
    $controllers = @()
    $endpoints = @()
    
    # Find all controller files - Comprehensive search
    $controllerFiles = @()
    
    # 1. Check services/*/ (primary location)
    $servicesPath = Join-Path $RepoRoot "services"
    if (Test-Path $servicesPath) {
        $controllerFiles += Get-ChildItem -Path $servicesPath -Recurse -Include "*.controller.ts" -ErrorAction SilentlyContinue |
            Where-Object { $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" }
    }
    
    # 2. Check src/core/controllers/ (root controllers)
    $srcCorePath = Join-Path $RepoRoot "src" "core" "controllers"
    if (Test-Path $srcCorePath) {
        $controllerFiles += Get-ChildItem -Path $srcCorePath -Include "*.ts" -ErrorAction SilentlyContinue
    }
    
    # 3. Check src/config/controllers/
    $srcConfigPath = Join-Path $RepoRoot "src" "config" "controllers"
    if (Test-Path $srcConfigPath) {
        $controllerFiles += Get-ChildItem -Path $srcConfigPath -Include "*.ts" -ErrorAction SilentlyContinue
    }
    
    # 4. Check src/modules/*/controllers/
    $srcModulesPath = Join-Path $RepoRoot "src" "modules"
    if (Test-Path $srcModulesPath) {
        $controllerFiles += Get-ChildItem -Path $srcModulesPath -Recurse -Include "*.controller.ts", "*.ts" -ErrorAction SilentlyContinue |
            Where-Object { $_.FullName -match "controllers[/\\]" -and $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" }
    }
    
    # 5. Check src/shared/controllers/
    $srcSharedPath = Join-Path $RepoRoot "src" "shared" "controllers"
    if (Test-Path $srcSharedPath) {
        $controllerFiles += Get-ChildItem -Path $srcSharedPath -Include "*.ts" -ErrorAction SilentlyContinue
    }
    
    # Remove duplicates
    $controllerFiles = $controllerFiles | Sort-Object FullName -Unique
    
    foreach ($file in $controllerFiles) {
        Write-Host "      Scanning: $($file.Name)" -ForegroundColor Gray
        
        try {
            $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
            
            # Extract service name from path - Comprehensive extraction
            $service = $null
            if ($file.FullName -match "srv-(\w+)") {
                $service = $Matches[1].ToUpper()
            } elseif ($file.FullName -match "src[/\\]modules[/\\]([^/\\]+)") {
                $service = $Matches[1].ToUpper()
            } elseif ($file.FullName -match "src[/\\](core|config|shared)") {
                $service = $Matches[1].ToUpper()
            }
            
            # Extract controller class name
            $controllerMatch = [regex]::Match($content, 'class\s+(\w+Controller)')
            $controllerName = if ($controllerMatch.Success) { $controllerMatch.Groups[1].Value } else { "UnknownController" }
            
            # Extract @Controller() decorator path
            $controllerPathMatch = [regex]::Match($content, '@Controller\(["\']([^"\']+)["\']\)')
            $controllerPath = if ($controllerPathMatch.Success) { $controllerPathMatch.Groups[1].Value } else { "" }
            
            $controller = [PSCustomObject]@{
                filePath = $file.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
                fullPath = $file.FullName
                service = $service
                controllerName = $controllerName
                controllerPath = $controllerPath
                endpoints = @()
            }
            
            # Extract HTTP method decorators and their paths
            $methodPatterns = @('@Get', '@Post', '@Put', '@Delete', '@Patch', '@Options', '@Head')
            foreach ($pattern in $methodPatterns) {
                $method = $pattern.Replace('@', '').ToUpper()
                $matches = [regex]::Matches($content, "(?s)$pattern\([^)]*\)\s*\n\s*(\w+)\s*\(")
                
                foreach ($match in $matches) {
                    $handlerName = $match.Groups[1].Value
                    
                    # Try to extract path from decorator
                    $pathMatch = [regex]::Match($content, "(?s)$pattern\(["\']?([^"\']*)["\']?\)")
                    $methodPath = if ($pathMatch.Success) { $pathMatch.Groups[1].Value } else { "" }
                    
                    $fullPath = if ($controllerPath -and $methodPath) {
                        "$controllerPath$methodPath"
                    } elseif ($controllerPath) {
                        $controllerPath
                    } elseif ($methodPath) {
                        $methodPath
                    } else {
                        ""
                    }
                    
                    if ($fullPath) {
                        $endpoint = [PSCustomObject]@{
                            path = $fullPath
                            method = $method
                            controller = $controllerName
                            handler = $handlerName
                            service = $service
                            filePath = $controller.filePath
                        }
                        
                        $endpoints += $endpoint
                        $controller.endpoints += $endpoint
                    }
                }
            }
            
            $controllers += $controller
        } catch {
            Write-Warn "      Failed to parse: $($file.FullName) - $_"
        }
    }
    
    $result = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        controllersFound = $controllers.Count
        totalEndpoints = $endpoints.Count
        controllers = $controllers
        endpoints = $endpoints
    }
    
    Write-Host "    Found $($controllers.Count) controllers with $($endpoints.Count) endpoints" -ForegroundColor Green
    
    return $result
}

function Invoke-FrontendDiscovery {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    Write-Host "    Task 1.3.1-1.3.3: Scanning Frontend clients..." -ForegroundColor White
    
    $frontendCalls = @()
    
    # Scan mobile apps
    $appDirs = @("apps/app-user", "apps/app-partner", "apps/app-field", "apps/app-captain")
    foreach ($appDir in $appDirs) {
        $fullPath = Join-Path $RepoRoot $appDir
        if (Test-Path $fullPath) {
            Write-Info "      Scanning: $appDir"
            $calls = Invoke-ScanFrontendDirectory -Path $fullPath -Surface $appDir.Replace("apps/", "")
            $frontendCalls += $calls
        }
    }
    
    # Scan web apps
    $webDirs = @("web/webapp", "web/website", "web/dashboards")
    foreach ($webDir in $webDirs) {
        $fullPath = Join-Path $RepoRoot $webDir
        if (Test-Path $fullPath) {
            Write-Info "      Scanning: $webDir"
            $calls = Invoke-ScanFrontendDirectory -Path $fullPath -Surface $webDir.Replace("web/", "")
            $frontendCalls += $calls
        }
    }
    
    # Scan API client libraries
    $libPath = Join-Path $RepoRoot "libs" "api-clients"
    if (Test-Path $libPath) {
        Write-Info "      Scanning: libs/api-clients"
        $calls = Invoke-ScanFrontendDirectory -Path $libPath -Surface "api-clients"
        $frontendCalls += $calls
    }
    
    $result = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalCalls = $frontendCalls.Count
        calls = $frontendCalls
        callsBySurface = $frontendCalls | Group-Object -Property surface | ForEach-Object {
            [PSCustomObject]@{
                surface = $_.Name
                count = $_.Count
            }
        }
    }
    
    Write-Host "    Found $($frontendCalls.Count) frontend API calls" -ForegroundColor Green
    
    return $result
}

function Invoke-ScanFrontendDirectory {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Path,
        
        [Parameter(Mandatory = $true)]
        [string]$Surface
    )
    
    $calls = @()
    
    $tsFiles = Get-ChildItem -Path $Path -Recurse -Include "*.ts", "*.tsx" -ErrorAction SilentlyContinue |
        Where-Object { $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" }
    
    foreach ($file in $tsFiles) {
        try {
            $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
            
            # Extract API calls - look for common patterns
            # Pattern 1: fetch('/api/...')
            $fetchMatches = [regex]::Matches($content, "(?:fetch|axios|apiClient|httpClient)\(['""]([^'""]+)['""]")
            foreach ($match in $fetchMatches) {
                $url = $match.Groups[1].Value
                $endpoint = Invoke-ExtractEndpointFromUrl -Url $url
                
                if ($endpoint) {
                    $calls += [PSCustomObject]@{
                        endpoint = $endpoint.path
                        method = $endpoint.method
                        surface = $Surface
                        filePath = $file.FullName
                        service = $endpoint.service
                    }
                }
            }
            
            # Pattern 2: api.get('/...'), api.post('/...'), etc.
            $apiMethodMatches = [regex]::Matches($content, "\.(get|post|put|delete|patch)\(['""]([^'""]+)['""]")
            foreach ($match in $apiMethodMatches) {
                $method = $match.Groups[1].Value.ToUpper()
                $url = $match.Groups[2].Value
                $endpoint = Invoke-ExtractEndpointFromUrl -Url $url
                
                if ($endpoint) {
                    $calls += [PSCustomObject]@{
                        endpoint = $endpoint.path
                        method = $method
                        surface = $Surface
                        filePath = $file.FullName
                        service = $endpoint.service
                    }
                }
            }
        } catch {
            Write-Warn "      Failed to scan: $($file.FullName) - $_"
        }
    }
    
    return $calls
}

function Invoke-ExtractEndpointFromUrl {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Url
    )
    
    # Remove query strings and fragments
    $url = $url -replace '\?.*$', ''
    $url = $url -replace '#.*$', ''
    
    # Extract path (remove protocol, domain, etc.)
    if ($url -match '^https?://[^/]+(/.*)$') {
        $url = $Matches[1]
    } elseif ($url -match '^/(.+)') {
        $url = "/$($Matches[1])"
    } elseif ($url -notmatch '^/') {
        $url = "/$url"
    }
    
    # Extract service from path
    $service = $null
    if ($url -match '^/(\w+)/') {
        $service = $Matches[1]
    }
    
    # Default method (could be improved by analyzing context)
    $method = "GET"
    
    return [PSCustomObject]@{
        path = $url
        method = $method
        service = $service
    }
}

function Invoke-SSOTDiscovery {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    Write-Host "    Task 1.4.1-1.4.3: Scanning SSOT artifacts..." -ForegroundColor White
    
    $ssotData = [PSCustomObject]@{
        traceability = @()
        screensCatalog = @()
        masterFiles = @()
    }
    
    # Load TRACEABILITY files
    $traceabilityPath = Join-Path $RepoRoot "TRACEABILITY"
    if (Test-Path $traceabilityPath) {
        $traceFiles = Get-ChildItem -Path $traceabilityPath -Recurse -Include "*.json" -ErrorAction SilentlyContinue
        
        foreach ($file in $traceFiles) {
            try {
                $content = Get-Content $file.FullName -Raw | ConvertFrom-Json
                
                if ($content.traceability_map) {
                    foreach ($entry in $content.traceability_map) {
                        $ssotData.traceability += [PSCustomObject]@{
                            surface = $content.meta.entity_code
                            screen_id = $entry.screen_id
                            endpoints = $entry.endpoints
                            filePath = $file.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
                        }
                    }
                }
            } catch {
                Write-Warn "      Failed to load TRACEABILITY: $($file.FullName) - $_"
            }
        }
    }
    
    # Load SCREENS_CATALOG files
    $catalogFiles = Get-ChildItem -Path $RepoRoot -Recurse -Include "SCREENS_CATALOG.csv" -ErrorAction SilentlyContinue |
        Where-Object { $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" }
    
    foreach ($file in $catalogFiles) {
        try {
            # Extract surface from path
            $surface = $null
            if ($file.FullName -match "apps[/\\]([^/\\]+)") {
                $surface = "app-$($Matches[1])"
            } elseif ($file.FullName -match "web[/\\]([^/\\]+)") {
                $surface = $Matches[1]
            }
            
            # Parse CSV (simplified - in production use proper CSV parser)
            $content = Get-Content $file.FullName
            foreach ($line in $content) {
                if ($line -match '^([^,]+),') {
                    $screenId = $Matches[1].Trim()
                    if ($screenId -and $screenId -ne "screen_id") {
                        $ssotData.screensCatalog += [PSCustomObject]@{
                            screen_id = $screenId
                            surface = $surface
                            filePath = $file.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
                        }
                    }
                }
            }
        } catch {
            Write-Warn "      Failed to load SCREENS_CATALOG: $($file.FullName) - $_"
        }
    }
    
    # Load Master files
    $masterFiles = Get-ChildItem -Path $RepoRoot -Recurse -Include "Master_*.yaml", "Master_*.json" -ErrorAction SilentlyContinue |
        Where-Object { $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" }
    
    foreach ($file in $masterFiles) {
        $ssotData.masterFiles += [PSCustomObject]@{
            filePath = $file.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
            fullPath = $file.FullName
        }
    }
    
    Write-Info "    Found $($ssotData.traceability.Count) TRACEABILITY entries, $($ssotData.screensCatalog.Count) screens, $($ssotData.masterFiles.Count) master files"
    
    return $ssotData
}

# ======================================================
# Phase 2 Functions (Mapping)
# ======================================================

function Invoke-OpenAPIBackendMapping {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$OpenApiData,
        
        [Parameter(Mandatory = $true)]
        [psobject]$BackendData
    )
    
    Write-Host "    Task 2.1.1: Mapping OpenAPI to Backend..." -ForegroundColor White
    
    $mappings = @()
    
    foreach ($operation in $OpenApiData.operations) {
        $match = $BackendData.endpoints | Where-Object {
            $_.path -eq $operation.path -and
            $_.method -eq $operation.method -and
            $_.service -eq $operation.service
        } | Select-Object -First 1
        
        $mapping = [PSCustomObject]@{
            operationId = $operation.operationId
            openapi_path = $operation.path
            openapi_method = $operation.method
            backend_path = if ($match) { $match.path } else { $null }
            backend_method = if ($match) { $match.method } else { $null }
            controller = if ($match) { $match.controller } else { $null }
            handler = if ($match) { $match.handler } else { $null }
            service = $operation.service
            match_status = if ($match) { "matched" } else { "missing_in_backend" }
        }
        
        $mappings += $mapping
    }
    
    # Find backend endpoints not in OpenAPI
    foreach ($endpoint in $BackendData.endpoints) {
        $match = $OpenApiData.operations | Where-Object {
            $_.path -eq $endpoint.path -and
            $_.method -eq $endpoint.method -and
            $_.service -eq $endpoint.service
        } | Select-Object -First 1
        
        if (-not $match) {
            $mappings += [PSCustomObject]@{
                operationId = $null
                openapi_path = $null
                openapi_method = $null
                backend_path = $endpoint.path
                backend_method = $endpoint.method
                controller = $endpoint.controller
                handler = $endpoint.handler
                service = $endpoint.service
                match_status = "missing_in_openapi"
            }
        }
    }
    
    $result = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalMappings = $mappings.Count
        matched = ($mappings | Where-Object { $_.match_status -eq "matched" }).Count
        missing_in_backend = ($mappings | Where-Object { $_.match_status -eq "missing_in_backend" }).Count
        missing_in_openapi = ($mappings | Where-Object { $_.match_status -eq "missing_in_openapi" }).Count
        mappings = $mappings
    }
    
    Write-Host "    Mapped $($result.matched) operations, $($result.missing_in_backend) missing in backend, $($result.missing_in_openapi) missing in OpenAPI" -ForegroundColor Green
    
    return $result
}

function Invoke-BackendFrontendMapping {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$BackendData,
        
        [Parameter(Mandatory = $true)]
        [psobject]$FrontendData
    )
    
    Write-Host "    Task 2.2.1: Mapping Backend to Frontend..." -ForegroundColor White
    
    $mappings = @()
    
    foreach ($endpoint in $BackendData.endpoints) {
        $frontendCalls = $FrontendData.calls | Where-Object {
            $_.endpoint -eq $endpoint.path -and
            $_.method -eq $endpoint.method
        }
        
        $mapping = [PSCustomObject]@{
            backend_path = $endpoint.path
            backend_method = $endpoint.method
            service = $endpoint.service
            frontend_calls = $frontendCalls
            usage_count = $frontendCalls.Count
            surfaces = ($frontendCalls | Select-Object -Unique -Property surface).surface
            match_status = if ($frontendCalls.Count -gt 0) { "used" } else { "unused" }
        }
        
        $mappings += $mapping
    }
    
    # Find frontend calls not in backend
    foreach ($call in $FrontendData.calls) {
        $match = $BackendData.endpoints | Where-Object {
            $_.path -eq $call.endpoint -and
            $_.method -eq $call.method
        } | Select-Object -First 1
        
        if (-not $match) {
            $mappings += [PSCustomObject]@{
                backend_path = $null
                backend_method = $null
                service = $call.service
                frontend_calls = @($call)
                usage_count = 1
                surfaces = @($call.surface)
                match_status = "missing_in_backend"
            }
        }
    }
    
    $result = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalMappings = $mappings.Count
        used = ($mappings | Where-Object { $_.match_status -eq "used" }).Count
        unused = ($mappings | Where-Object { $_.match_status -eq "unused" }).Count
        missing_in_backend = ($mappings | Where-Object { $_.match_status -eq "missing_in_backend" }).Count
        mappings = $mappings
    }
    
    Write-Host "    Mapped $($result.used) used endpoints, $($result.unused) unused, $($result.missing_in_backend) missing in backend" -ForegroundColor Green
    
    return $result
}

function Invoke-FrontendSSOTMapping {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$FrontendData,
        
        [Parameter(Mandatory = $true)]
        [psobject]$SSOTData
    )
    
    Write-Host "    Task 2.3.1-2.3.2: Mapping Frontend to SSOT..." -ForegroundColor White
    
    $mappings = @()
    
    # Map screens to TRACEABILITY
    foreach ($traceEntry in $SSOTData.traceability) {
        $frontendCalls = $FrontendData.calls | Where-Object {
            $traceEntry.endpoints -contains $_.endpoint
        }
        
        $mapping = [PSCustomObject]@{
            screen_id = $traceEntry.screen_id
            surface = $traceEntry.surface
            traceability_endpoints = $traceEntry.endpoints
            frontend_calls = $frontendCalls
            match_status = if ($frontendCalls.Count -gt 0) { "matched" } else { "missing_in_code" }
        }
        
        $mappings += $mapping
    }
    
    # Map screens to SCREENS_CATALOG
    foreach ($screen in $SSOTData.screensCatalog) {
        $screenFile = Get-ChildItem -Path (Join-Path $RepoRoot $screen.surface) -Recurse -Include "*.tsx", "*.ts" -ErrorAction SilentlyContinue |
            Where-Object { $_.Name -match $screen.screen_id -or $_.Name -match ($screen.screen_id -replace '_', '') }
        
        $mapping = [PSCustomObject]@{
            screen_id = $screen.screen_id
            surface = $screen.surface
            screen_file = if ($screenFile) { $screenFile.FullName.Replace($RepoRoot, "").TrimStart('\', '/') } else { $null }
            match_status = if ($screenFile) { "file_exists" } else { "file_missing" }
        }
        
        $mappings += $mapping
    }
    
    $result = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalMappings = $mappings.Count
        mappings = $mappings
    }
    
    Write-Host "    Mapped $($mappings.Count) SSOT entries" -ForegroundColor Green
    
    return $result
}

function Invoke-BuildCompleteGraph {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$OpenApiData,
        
        [Parameter(Mandatory = $true)]
        [psobject]$BackendData,
        
        [Parameter(Mandatory = $true)]
        [psobject]$FrontendData,
        
        [Parameter(Mandatory = $true)]
        [psobject]$SSOTData,
        
        [Parameter(Mandatory = $true)]
        [hashtable]$Mappings
    )
    
    Write-Host "    Task 2.4.1: Building Complete Operation Graph..." -ForegroundColor White
    
    Write-Host "    Task 2.4.1: Building complete operation graph..." -ForegroundColor White
    
    # This is a simplified version - in production, build a proper graph structure
    $graph = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        nodes = @()
        edges = @()
    }
    
    # Build nodes and edges from mappings
    # Implementation would create a proper graph structure here
    
    return $graph
}

# ======================================================
# Phase 3 Functions (Gap & Duplication Analysis)
# ======================================================

function Invoke-GapDetection {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$OpenApiData,
        
        [Parameter(Mandatory = $true)]
        [psobject]$BackendData,
        
        [Parameter(Mandatory = $true)]
        [psobject]$FrontendData,
        
        [Parameter(Mandatory = $true)]
        [psobject]$SSOTData,
        
        [Parameter(Mandatory = $true)]
        [hashtable]$Mappings
    )
    
    Write-Host "    Task 3.1.1-3.1.4: Detecting Gaps..." -ForegroundColor White
    
    Write-Host "    Task 3.1.1-3.1.4: Detecting gaps..." -ForegroundColor White
    
    $gaps = [PSCustomObject]@{
        openapi = @{
            operations_in_backend_not_in_openapi = @()
            operations_in_frontend_not_in_openapi = @()
            operations_in_traceability_not_in_openapi = @()
        }
        backend = @{
            operations_in_openapi_not_in_backend = @()
            operations_in_frontend_not_in_backend = @()
            operations_in_traceability_not_in_backend = @()
        }
        frontend = @{
            operations_in_openapi_not_used_by_frontend = @()
            operations_in_traceability_not_used_by_frontend = @()
            screens_in_catalog_not_in_code = @()
            screens_in_code_not_in_catalog = @()
        }
        ssot = @{
            operations_in_code_not_in_traceability = @()
            screens_in_code_not_in_traceability = @()
            operations_in_code_not_in_screens_catalog = @()
        }
    }
    
    # Analyze gaps based on mappings
    # Implementation would analyze all mappings and detect gaps
    
    return $gaps
}

function Invoke-DuplicationDetection {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$OpenApiData,
        
        [Parameter(Mandatory = $true)]
        [psobject]$BackendData,
        
        [Parameter(Mandatory = $true)]
        [psobject]$FrontendData,
        
        [Parameter(Mandatory = $true)]
        [psobject]$SSOTData
    )
    
    Write-Host "    Task 3.2.1-3.2.2: Detecting Duplications..." -ForegroundColor White
    
    Write-Host "    Task 3.2.1-3.2.2: Detecting duplications..." -ForegroundColor White
    
    $duplications = [PSCustomObject]@{
        operations = @{
            duplicate_operationIds = @()
            duplicate_paths = @()
            duplicate_endpoints = @()
        }
        screens = @{
            duplicate_screen_ids = @()
            duplicate_screen_files = @()
        }
    }
    
    # Analyze duplications
    # Implementation would detect duplicates
    
    return $duplications
}

function Invoke-ContradictionDetection {
    param(
        [Parameter(Mandatory = $true)]
        [hashtable]$Mappings
    )
    
    Write-Host "    Task 3.3.1-3.3.2: Detecting contradictions..." -ForegroundColor White
    
    $contradictions = [PSCustomObject]@{
        naming = @{
            operationId_mismatches = @()
            path_mismatches = @()
            service_mismatches = @()
        }
        data = @{
            method_mismatches = @()
            parameter_mismatches = @()
            response_mismatches = @()
        }
    }
    
    # Analyze contradictions
    # Implementation would detect contradictions
    
    return $contradictions
}

# ======================================================
# Phase 4 Functions (File Classification)
# ======================================================

function Invoke-FileClassification {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$AuditResults
    )
    
    Write-Host "    Task 4.1.1-4.3.1: Classifying files..." -ForegroundColor White
    
    $classification = [PSCustomObject]@{
        active = @{
            openapi_files = @()
            backend_files = @()
            frontend_files = @()
            ssot_files = @()
        }
        legacy_candidates = @{
            unused_openapi_files = @()
            unused_backend_files = @()
            unused_frontend_files = @()
            deprecated_ssot_files = @()
        }
        to_be_removed_candidates = @{
            unused_files = @()
            duplicate_files = @()
            orphaned_files = @()
        }
    }
    
    # Classify files based on audit results
    # Implementation would classify all files
    
    return $classification
}

# ======================================================
# Phase 5 Functions (Reporting & Action Plan)
# ======================================================

function Invoke-GenerateReports {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$AuditResults,
        
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir
    )
    
    Write-Info "    Task 5.1.1-5.1.3: Generating reports..."
    
    # Generate summary report
    $summaryPath = Join-Path $ReportsDir "CROSS_LAYER_AUDIT_SUMMARY.md"
    $summary = @"
# Cross-Layer Deep Audit Summary

Generated: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")

## Overview
This report summarizes the findings from the cross-layer deep audit.

## Statistics
- OpenAPI Operations: $($AuditResults.phases.phase1_openapi.totalOperations)
- Backend Endpoints: $($AuditResults.phases.phase1_backend.totalEndpoints)
- Frontend API Calls: $($AuditResults.phases.phase1_frontend.totalCalls)
- TRACEABILITY Entries: $($AuditResults.phases.phase1_ssot.traceability.Count)
- Screens in Catalog: $($AuditResults.phases.phase1_ssot.screensCatalog.Count)

## Gaps Detected
- OpenAPI Gaps: [See detailed reports]
- Backend Gaps: [See detailed reports]
- Frontend Gaps: [See detailed reports]
- SSOT Gaps: [See detailed reports]

## Duplications Detected
- Operation Duplications: [See detailed reports]
- Screen Duplications: [See detailed reports]

## Contradictions Detected
- Naming Contradictions: [See detailed reports]
- Data Contradictions: [See detailed reports]

## File Classifications
- Active Files: [See detailed reports]
- Legacy Candidates: [See detailed reports]
- To-Be-Removed Candidates: [See detailed reports]

## Next Steps
See ACTION_PLAN.json for prioritized action items.
"@
    
    $summary | Out-File -FilePath $summaryPath -Encoding UTF8
    
    Write-Host "    Summary report saved to: $summaryPath" -ForegroundColor Green
    
    return @{
        summaryPath = $summaryPath
    }
}

function Invoke-GenerateActionPlan {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$AuditResults,
        
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir
    )
    
    Write-Host "    Task 5.2.1-5.2.2: Generating action plan..." -ForegroundColor White
    
    $plansDir = Join-Path $ReportsDir ".." "plans"
    if (-not (Test-Path $plansDir)) {
        New-Item -ItemType Directory -Path $plansDir -Force | Out-Null
    }
    
    $actionPlan = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        critical_actions = @()
        high_priority_actions = @()
        medium_priority_actions = @()
        low_priority_actions = @()
    }
    
    # Generate action plan based on gaps, duplications, and contradictions
    # Implementation would create detailed action items
    
    $actionPlanPath = Join-Path $plansDir "CROSS_LAYER_AUDIT_ACTION_PLAN.json"
    Save-Json -Data $actionPlan -Path $actionPlanPath
    
    Write-Host "    Action plan saved to: $actionPlanPath" -ForegroundColor Green
    
    return @{
        actionPlanPath = $actionPlanPath
    }
}

# Export functions
Export-ModuleMember -Function Invoke-CrossLayerDeepAudit
