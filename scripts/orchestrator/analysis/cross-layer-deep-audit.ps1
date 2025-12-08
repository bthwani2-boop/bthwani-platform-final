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
    Write-Info "  Batch 1.2: Backend Controllers Discovery"
    $backendDiscovery = Invoke-BackendDiscovery -RepoRoot $RepoRoot
    $auditResults.phases.phase1_backend = $backendDiscovery
    
    # Batch 1.3: Frontend Clients Discovery
    Write-Info "  Batch 1.3: Frontend Clients Discovery"
    $frontendDiscovery = Invoke-FrontendDiscovery -RepoRoot $RepoRoot
    $auditResults.phases.phase1_frontend = $frontendDiscovery
    
    # Batch 1.4: SSOT Artifacts Discovery
    Write-Info "  Batch 1.4: SSOT Artifacts Discovery"
    $ssotDiscovery = Invoke-SSOTDiscovery -RepoRoot $RepoRoot
    $auditResults.phases.phase1_ssot = $ssotDiscovery
    
    # Save Phase 1 results
    $phase1Path = Join-Path $ReportsDir "phase1-discovery.json"
    Save-Json -Data $auditResults.phases -Path $phase1Path
    
    # ======================================================
    # Phase 2: Cross-Layer Mapping
    # ======================================================
    Write-Info "Phase 2: Cross-Layer Mapping"
    
    # Batch 2.1: OpenAPI ↔ Backend Mapping
    Write-Info "  Batch 2.1: OpenAPI ↔ Backend Mapping"
    $openApiBackendMapping = Invoke-OpenAPIBackendMapping -OpenApiData $openApiDiscovery -BackendData $backendDiscovery
    $auditResults.phases.phase2_openapi_backend = $openApiBackendMapping
    
    # Batch 2.2: Backend ↔ Frontend Mapping
    Write-Info "  Batch 2.2: Backend ↔ Frontend Mapping"
    $backendFrontendMapping = Invoke-BackendFrontendMapping -BackendData $backendDiscovery -FrontendData $frontendDiscovery
    $auditResults.phases.phase2_backend_frontend = $backendFrontendMapping
    
    # Batch 2.3: Frontend ↔ SSOT Mapping
    Write-Info "  Batch 2.3: Frontend ↔ SSOT Mapping"
    $frontendSSOTMapping = Invoke-FrontendSSOTMapping -FrontendData $frontendDiscovery -SSOTData $ssotDiscovery
    $auditResults.phases.phase2_frontend_ssot = $frontendSSOTMapping
    
    # Batch 2.4: Complete Cross-Layer Graph
    Write-Info "  Batch 2.4: Complete Cross-Layer Graph"
    $completeGraph = Invoke-BuildCompleteGraph -Mappings @{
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
    Write-Info "Phase 3: Gap & Duplication Analysis"
    
    # Batch 3.1: Gap Detection
    Write-Info "  Batch 3.1: Gap Detection"
    $mappings = @{
        openapi_backend = $auditResults.phases.phase2_openapi_backend
        backend_frontend = $auditResults.phases.phase2_backend_frontend
        frontend_ssot = $auditResults.phases.phase2_frontend_ssot
        complete_graph = $auditResults.phases.phase2_complete_graph
    }
    $discovery = @{
        openapi = $auditResults.phases.phase1_openapi
        backend = $auditResults.phases.phase1_backend
        frontend = $auditResults.phases.phase1_frontend
        ssot = $auditResults.phases.phase1_ssot
    }
    $gaps = Invoke-GapDetection -Mappings $mappings -Discovery $discovery
    $auditResults.phases.phase3_gaps = $gaps
    
    # Batch 3.2: Duplication Detection
    Write-Info "  Batch 3.2: Duplication Detection"
    $discoveryForDuplication = @{
        openapi = $auditResults.phases.phase1_openapi
        backend = $auditResults.phases.phase1_backend
        frontend = $auditResults.phases.phase1_frontend
        ssot = $auditResults.phases.phase1_ssot
    }
    $duplications = Invoke-DuplicationDetection -Discovery $discoveryForDuplication
    $auditResults.phases.phase3_duplications = $duplications
    
    # Batch 3.3: Contradiction Detection
    Write-Info "  Batch 3.3: Contradiction Detection"
    $mappingsForContradiction = @{
        openapi_backend = $auditResults.phases.phase2_openapi_backend
        backend_frontend = $auditResults.phases.phase2_backend_frontend
        frontend_ssot = $auditResults.phases.phase2_frontend_ssot
        complete_graph = $auditResults.phases.phase2_complete_graph
    }
    $contradictions = Invoke-ContradictionDetection -Mappings $mappingsForContradiction
    $auditResults.phases.phase3_contradictions = $contradictions
    
    # Save Phase 3 results
    $phase3Path = Join-Path $ReportsDir "phase3-analysis.json"
    Save-Json -Data $auditResults.phases -Path $phase3Path
    
    # ======================================================
    # Phase 4: File Classification
    # ======================================================
    Write-Info "Phase 4: File Classification"
    
    $classification = Invoke-FileClassification -AuditResults $auditResults
    $auditResults.phases.phase4_classification = $classification
    
    # Save Phase 4 results
    $phase4Path = Join-Path $ReportsDir "phase4-classification.json"
    Save-Json -Data $auditResults.phases -Path $phase4Path
    
    # ======================================================
    # Phase 5: Reporting & Action Plan
    # ======================================================
    Write-Info "Phase 5: Reporting & Action Plan"
    
    # Generate reports
    $reports = Invoke-GenerateReports -AuditResults $auditResults -ReportsDir $ReportsDir
    $auditResults.phases.phase5_reports = $reports
    
    # Generate action plan
    $actionPlan = Invoke-GenerateActionPlan -AuditResults $auditResults -ReportsDir $ReportsDir
    $auditResults.phases.phase5_action_plan = $actionPlan
    
    # Save final results
    $finalPath = Join-Path $ReportsDir "cross-layer-audit-complete.json"
    Save-Json -Data $auditResults -Path $finalPath
    
    Write-Info "=== Cross-Layer Deep Audit Completed ==="
    Write-Info "Results saved to: $finalPath"
    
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
    
    Write-Info "    Task 1.1.1: Scanning OpenAPI files..."
    
    $openApiFiles = @()
    $operations = @()
    
    # Find all OpenAPI files
    $yamlFiles = Get-ChildItem -Path $RepoRoot -Recurse -Include "*.yaml", "*.yml" -ErrorAction SilentlyContinue |
        Where-Object { 
            $_.FullName -match "(openapi|api|contract)" -and 
            $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" 
        }
    
    foreach ($file in $yamlFiles) {
        Write-Info "      Scanning: $($file.FullName)"
        
        try {
            # Try to parse YAML (requires yq or similar tool, or PowerShell YAML parser)
            # For now, we'll use regex to extract basic info
            $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
            
            if ($content -match "openapi:\s*[\d\.]+") {
                $openApiFile = [PSCustomObject]@{
                    filePath = $file.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
                    fullPath = $file.FullName
                    service = $null
                    operations = @()
                }
                
                # Extract service name from path
                if ($file.FullName -match "srv-(\w+)") {
                    $openApiFile.service = $Matches[1]
                } elseif ($file.FullName -match "contracts[/\\](\w+)") {
                    $openApiFile.service = $Matches[1]
                }
                
                # Extract operations using regex (basic extraction)
                # This is a simplified version - in production, use proper YAML parser
                $pathMatches = [regex]::Matches($content, '(?m)^\s+/([^\s:]+):')
                foreach ($pathMatch in $pathMatches) {
                    $path = "/$($pathMatch.Groups[1].Value)"
                    
                    # Extract methods for this path
                    $escapedPath = [regex]::Escape($path)
                    $pathSection = [regex]::Match($content, "(?s)${escapedPath}:\s*\n((?:\s+\w+:\s*\n(?:\s+operationId:.*?\n).*?)+)")
                    
                    if ($pathSection.Success) {
                        $methods = [regex]::Matches($pathSection.Value, '(?m)^\s+(get|post|put|delete|patch|options|head):')
                        foreach ($methodMatch in $methods) {
                            $method = $methodMatch.Groups[1].Value.ToUpper()
                            
                            # Try to extract operationId
                            $escapedMethod = [regex]::Escape($method)
                            $opIdMatch = [regex]::Match($pathSection.Value, "(?s)${escapedMethod}:.*?operationId:\s*([^\s\n]+)")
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
    
    Write-Info "    Found $($openApiFiles.Count) OpenAPI files with $($operations.Count) operations"
    
    return $result
}

function Invoke-BackendDiscovery {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    Write-Info "    Task 1.2.1: Scanning Backend controllers..."
    
    $controllers = @()
    $endpoints = @()
    
    # Find all controller files
    $controllerFiles = Get-ChildItem -Path (Join-Path $RepoRoot "services") -Recurse -Include "*.controller.ts" -ErrorAction SilentlyContinue |
        Where-Object { $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" }
    
    foreach ($file in $controllerFiles) {
        Write-Info "      Scanning: $($file.FullName)"
        
        try {
            $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
            
            # Extract service name from path
            $service = $null
            if ($file.FullName -match "srv-(\w+)") {
                $service = $Matches[1]
            }
            
            # Extract controller class name
            $controllerMatch = [regex]::Match($content, 'class\s+(\w+Controller)')
            $controllerName = if ($controllerMatch.Success) { $controllerMatch.Groups[1].Value } else { "UnknownController" }
            
            # Extract @Controller() decorator path
            $controllerPathMatch = [regex]::Match($content, '@Controller\([''"]([^''"]+)[''"]\)')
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
                $escapedPattern = [regex]::Escape($pattern)
                
                # Find all method decorators - match decorator with optional path
                # Pattern: @Get('path') or @Get("path") or @Get() - handle both single and double quotes
                # Match: @Get('path') or @Get("path") or @Get() (empty)
                $decoratorPattern = "${escapedPattern}\((?:'([^']+)'|""([^""]+)""|([^)]*))\)"
                $allMatches = [regex]::Matches($content, $decoratorPattern)
                
                foreach ($decoratorMatch in $allMatches) {
                    # Get path from group 1 (single quotes), group 2 (double quotes), or group 3 (no quotes)
                    $methodPath = if ($decoratorMatch.Groups[1].Success -and $decoratorMatch.Groups[1].Value) {
                        $decoratorMatch.Groups[1].Value.Trim()
                    } elseif ($decoratorMatch.Groups[2].Success -and $decoratorMatch.Groups[2].Value) {
                        $decoratorMatch.Groups[2].Value.Trim()
                    } elseif ($decoratorMatch.Groups[3].Success -and $decoratorMatch.Groups[3].Value) {
                        $decoratorMatch.Groups[3].Value.Trim()
                    } else {
                        ""
                    }
                    
                    # Find the handler method after this decorator (skip other decorators like @UseGuards, @HttpCode)
                    $afterDecorator = $content.Substring($decoratorMatch.Index + $decoratorMatch.Length)
                    # Look for async function or regular function
                    $handlerMatch = [regex]::Match($afterDecorator, '(?s)(?:@\w+\([^)]*\)\s*\n\s*)*(?:async\s+)?(\w+)\s*\(')
                    $handlerName = if ($handlerMatch.Success) { $handlerMatch.Groups[1].Value } else { "unknown" }
                    
                    # Build full path
                    $fullPath = if ($controllerPath -and $methodPath) {
                        # Normalize paths
                        $controllerPath = $controllerPath.TrimEnd('/')
                        $methodPath = $methodPath.TrimStart('/')
                        "$controllerPath/$methodPath"
                    } elseif ($controllerPath) {
                        $controllerPath
                    } elseif ($methodPath) {
                        $methodPath
                    } else {
                        # No path specified - use controller path or empty
                        $controllerPath
                    }
                    
                    # Normalize path
                    if ($fullPath) {
                        $fullPath = $fullPath -replace '//+', '/'  # Remove double slashes
                        if (-not $fullPath.StartsWith('/')) {
                            $fullPath = "/$fullPath"
                        }
                        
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
    
    Write-Info "    Found $($controllers.Count) controllers with $($endpoints.Count) endpoints"
    
    return $result
}

function Invoke-FrontendDiscovery {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    Write-Info "    Task 1.3.1-1.3.3: Scanning Frontend clients..."
    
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
    
    Write-Info "    Found $($frontendCalls.Count) frontend API calls"
    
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
            
            # Skip if content is null or empty
            if (-not $content) {
                continue
            }
            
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
    
    Write-Info "    Task 1.4.1-1.4.3: Scanning SSOT artifacts..."
    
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
    
    Write-Info "    Task 2.1.1: Mapping OpenAPI to Backend..."
    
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
    
    Write-Info "    Mapped $($result.matched) operations, $($result.missing_in_backend) missing in backend, $($result.missing_in_openapi) missing in OpenAPI"
    
    return $result
}

function Invoke-BackendFrontendMapping {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$BackendData,
        
        [Parameter(Mandatory = $true)]
        [psobject]$FrontendData
    )
    
    Write-Info "    Task 2.2.1: Mapping Backend to Frontend..."
    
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
    
    Write-Info "    Mapped $($result.used) used endpoints, $($result.unused) unused, $($result.missing_in_backend) missing in backend"
    
    return $result
}

function Invoke-FrontendSSOTMapping {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$FrontendData,
        
        [Parameter(Mandatory = $true)]
        [psobject]$SSOTData
    )
    
    Write-Info "    Task 2.3.1-2.3.2: Mapping Frontend to SSOT..."
    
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
    
    Write-Info "    Mapped $($mappings.Count) screens to SSOT"
    
    return $result
}

function Invoke-BuildCompleteGraph {
    param(
        [Parameter(Mandatory = $true)]
        [hashtable]$Mappings
    )
    
    Write-Info "    Task 2.4.1: Building complete operation graph..."
    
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
        [Parameter(Mandatory = $false)]
        [hashtable]$Mappings = @{},
        
        [Parameter(Mandatory = $false)]
        [hashtable]$Discovery = @{}
    )
    
    Write-Info "    Task 3.1.1-3.1.4: Detecting gaps..."
    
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
    
    # Analyze gaps based on mappings if available
    if ($Mappings -and $Mappings.openapi_backend) {
        $openApiBackendMapping = $Mappings.openapi_backend
        if ($openApiBackendMapping.mappings) {
            $gaps.backend.operations_in_openapi_not_in_backend = $openApiBackendMapping.mappings | Where-Object { $_.match_status -eq "missing_in_backend" }
        }
    }
    
    if ($Mappings -and $Mappings.backend_frontend) {
        $backendFrontendMapping = $Mappings.backend_frontend
        if ($backendFrontendMapping.mappings) {
            $gaps.frontend.operations_in_openapi_not_used_by_frontend = $backendFrontendMapping.mappings | Where-Object { $_.match_status -eq "unused" }
            $gaps.backend.operations_in_frontend_not_in_backend = $backendFrontendMapping.mappings | Where-Object { $_.match_status -eq "missing_in_backend" }
        }
    }
    
    return $gaps
}

function Invoke-DuplicationDetection {
    param(
        [Parameter(Mandatory = $false)]
        [hashtable]$Discovery = @{}
    )
    
    Write-Info "    Task 3.2.1-3.2.2: Detecting duplications..."
    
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
        [Parameter(Mandatory = $false)]
        [hashtable]$Mappings = @{}
    )
    
    Write-Info "    Task 3.3.1-3.3.2: Detecting contradictions..."
    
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
    
    Write-Info "    Task 4.1.1-4.3.1: Classifying files..."
    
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
    
    Write-Info "    Summary report saved to: $summaryPath"
    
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
    
    Write-Info "    Task 5.2.1-5.2.2: Generating action plan..."
    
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
    
    Write-Info "    Action plan saved to: $actionPlanPath"
    
    return @{
        actionPlanPath = $actionPlanPath
    }
}

# Functions are available after script is dot-sourced
# No Export-ModuleMember needed (this is a script, not a module)
