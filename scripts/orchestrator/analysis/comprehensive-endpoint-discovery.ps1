# Comprehensive Endpoint Discovery Script
# Phase 1: Batch 1.1 - Enhanced Discovery
# Discovers all controllers, handlers, endpoints, and decorators
# Compares with OpenAPI and generates parity report

param(
    [string]$RepoRoot = (Get-Location).Path,
    [switch]$Verbose
)

$ErrorActionPreference = "Stop"

# Output paths
$OutputDir = Join-Path $RepoRoot "registry\orchestrator\reports"
$DiscoveryReport = Join-Path $OutputDir "comprehensive-endpoint-discovery.json"
$ParityReport = Join-Path $OutputDir "endpoint-openapi-parity.json"

# Ensure output directory exists
if (-not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Path $OutputDir -Force | Out-Null
}

Write-Host "=== Comprehensive Endpoint Discovery ===" -ForegroundColor Cyan
Write-Host ""

# ============================================================================
# Step 1: Load Inventory
# ============================================================================

$InventoryIndexPath = Join-Path $OutputDir "inventory-index.json"
if (-not (Test-Path $InventoryIndexPath)) {
    Write-Host "❌ Error: inventory-index.json not found. Please run Phase 0 first." -ForegroundColor Red
    exit 1
}

$inventory = Get-Content $InventoryIndexPath -Raw | ConvertFrom-Json
Write-Host "✓ Loaded inventory: $($inventory.files.Count) files" -ForegroundColor Green

# ============================================================================
# Step 2: Discover All Controllers, Handlers, and Endpoints
# ============================================================================

Write-Host ""
Write-Host "Step 2: Discovering all controllers, handlers, and endpoints..." -ForegroundColor Yellow

# Extended search patterns for controllers
$controllerPatterns = @(
    "*controller*.ts",
    "*Controller.ts",
    "*handler*.ts",
    "*Handler.ts",
    "*route*.ts",
    "*Route.ts",
    "*router*.ts",
    "*Router.ts",
    "*endpoint*.ts",
    "*Endpoint.ts"
)

# Extended search paths
$searchPaths = @(
    "services/*/src/**/*",
    "services/*/src/interfaces/**/*",
    "services/*/src/presentation/**/*",
    "services/*/src/adapters/**/*",
    "services/*/src/routes/**/*",
    "services/*/src/routers/**/*",
    "modules/*/src/**/*",
    "src/**/*",
    "libs/**/*"
)

# Find all potential controller/handler files
$allControllerFiles = @()
foreach ($pattern in $controllerPatterns) {
    $files = $inventory.files | Where-Object {
        $_.extension -eq ".ts" -and
        $_.path -like "*$pattern"
    }
    $allControllerFiles += $files
}

# Remove duplicates
$allControllerFiles = $allControllerFiles | Sort-Object path -Unique

Write-Host "  Found $($allControllerFiles.Count) potential controller/handler files" -ForegroundColor Gray

# ============================================================================
# Step 3: Extract All Decorators and Endpoints
# ============================================================================

Write-Host ""
Write-Host "Step 3: Extracting decorators and endpoints..." -ForegroundColor Yellow

$allEndpoints = @()
$processedFiles = 0
$filesWithEndpoints = 0
$errorCount = 0

foreach ($file in $allControllerFiles) {
    $filePath = Join-Path $RepoRoot $file.path
    
    if (-not (Test-Path $filePath)) {
        continue
    }
    
    try {
        $content = Get-Content $filePath -Raw -ErrorAction Stop
        $processedFiles++
        
        $fileEndpoints = @()
        
        # Pattern 1: @Controller decorator (NestJS)
        if ($content -match '@Controller') {
            # Extract controller base path
            $basePath = ""
            if ($content -match '@Controller\s*\(\s*["'']([^"'']+)["'']') {
                $basePath = $matches[1].Trim()
            }
            
            # Extract all HTTP method decorators with better regex
            # Pattern matches: @Get('path'), @Get("path"), @Get(), @Get(':id')
            $httpMethodPattern = '@(Get|Post|Put|Delete|Patch|Head|Options)\s*\(\s*["'']?([^"'']*)["'']?\s*\)'
            $methodMatches = [regex]::Matches($content, $httpMethodPattern, [System.Text.RegularExpressions.RegexOptions]::Multiline)
            
            foreach ($methodMatch in $methodMatches) {
                $method = $methodMatch.Groups[1].Value.ToUpperInvariant()
                $routePath = $methodMatch.Groups[2].Value.Trim()
                
                # Build full path
                if ($routePath) {
                    $fullPath = if ($basePath) { "$basePath/$routePath" } else { $routePath }
                } else {
                    $fullPath = $basePath
                }
                $fullPath = $fullPath -replace '//+', '/'  # Normalize double slashes
                if ($fullPath -and -not $fullPath.StartsWith('/')) {
                    $fullPath = "/$fullPath"
                }
                
                # Extract operationId from @ApiOperation if present
                # Look in a wider context around the method decorator
                $startIdx = [Math]::Max(0, $methodMatch.Index - 300)
                $endIdx = [Math]::Min($content.Length, $methodMatch.Index + $methodMatch.Length + 300)
                $operationContext = $content.Substring($startIdx, $endIdx - $startIdx)
                
                $operationId = $null
                # Try multiple patterns for operationId extraction
                if ($operationContext -match '@ApiOperation\s*\{[^}]*?operationId\s*:\s*["'']([^"'']+)["'']') {
                    $operationId = $matches[1].Trim()
                } elseif ($operationContext -match 'operationId\s*:\s*["'']([^"'']+)["'']') {
                    $operationId = $matches[1].Trim()
                }
                
                # Extract service hint from file path
                $serviceHint = "UNKNOWN"
                if ($file.path -match 'srv-(\w+)') {
                    $serviceHint = $matches[1].ToUpperInvariant()
                } elseif ($file.path -match '/(\w+)/.*controller') {
                    $serviceHint = $matches[1].ToUpperInvariant()
                } elseif ($file.path -match '/(\w+)/.*') {
                    $serviceHint = $matches[1].ToUpperInvariant()
                }
                
                $fileEndpoints += [PSCustomObject]@{
                    operationId = $operationId
                    path = $fullPath
                    method = $method
                    serviceHint = $serviceHint
                    sourceFile = $file.path
                    sourceType = "nestjs-controller"
                    hasApiOperation = $null -ne $operationId
                }
            }
        }
        
        # Pattern 2: createRouter or makeController patterns
        if ($content -match 'createRouter|makeController') {
            # Extract router patterns
            $routerPattern = '(?:createRouter|makeController)\s*\([^)]*?["'']([^"'']+)["'']'
            $routerMatches = [regex]::Matches($content, $routerPattern, [System.Text.RegularExpressions.RegexOptions]::Multiline)
            
            foreach ($routerMatch in $routerMatches) {
                $routerPath = $routerMatch.Groups[1].Value.Trim()
                
                # Look for HTTP methods in the router
                $routerContext = $content.Substring([Math]::Max(0, $routerMatch.Index - 200), [Math]::Min(500, $content.Length - $routerMatch.Index + 200))
                if ($routerContext -match '(get|post|put|delete|patch)\s*\(["'']([^"'']+)["'']') {
                    $method = $matches[1].Value.ToUpperInvariant()
                    $routePath = $matches[2].Value.Trim()
                    $fullPath = "$routerPath/$routePath" -replace '//+', '/'
                    
                    $fileEndpoints += [PSCustomObject]@{
                        operationId = $null
                        path = $fullPath
                        method = $method
                        serviceHint = "UNKNOWN"
                        sourceFile = $file.path
                        sourceType = "router-pattern"
                        hasApiOperation = $false
                    }
                }
            }
        }
        
        # Pattern 3: Class ending with Controller (even without decorator)
        if ($content -match 'class\s+\w+Controller') {
            # Extract class name
            if ($content -match 'class\s+(\w+Controller)') {
                $className = $matches[1]
                
                # Look for methods that might be endpoints
                $methodPattern = '(?:public|private|protected)?\s*(?:async\s+)?(\w+)\s*\([^)]*\)\s*:'
                $methodMatches = [regex]::Matches($content, $methodPattern, [System.Text.RegularExpressions.RegexOptions]::Multiline)
                
                foreach ($methodMatch in $methodMatches) {
                    $methodName = $methodMatch.Groups[1].Value
                    
                    # Check if method name suggests HTTP method
                    if ($methodName -match '^(get|post|put|delete|patch|create|update|remove|list|find)', 'IgnoreCase') {
                        $method = if ($methodName -match '^(get|list|find)') { "GET" }
                                  elseif ($methodName -match '^(post|create)') { "POST" }
                                  elseif ($methodName -match '^(put|update)') { "PUT" }
                                  elseif ($methodName -match '^(delete|remove)') { "DELETE" }
                                  else { "UNKNOWN" }
                        
                        if ($method -ne "UNKNOWN") {
                            $fileEndpoints += [PSCustomObject]@{
                                operationId = $null
                                path = "/$($methodName.ToLowerInvariant())"
                                method = $method
                                serviceHint = "UNKNOWN"
                                sourceFile = $file.path
                                sourceType = "class-controller"
                                hasApiOperation = $false
                            }
                        }
                    }
                }
            }
        }
        
        if ($fileEndpoints.Count -gt 0) {
            $filesWithEndpoints++
            $allEndpoints += $fileEndpoints
            if ($Verbose) {
                Write-Host "  ✓ Found $($fileEndpoints.Count) endpoints in $($file.path)" -ForegroundColor DarkGreen
            }
        }
        
    } catch {
        $errorCount++
        if ($Verbose) {
            Write-Host "  ⚠️  Error processing $($file.path): $($_.Exception.Message)" -ForegroundColor DarkYellow
        }
    }
}

Write-Host "  Processed $processedFiles files" -ForegroundColor Gray
Write-Host "  Files with endpoints: $filesWithEndpoints" -ForegroundColor $(if ($filesWithEndpoints -gt 0) { "Green" } else { "Yellow" })
Write-Host "  Total endpoints discovered: $($allEndpoints.Count)" -ForegroundColor $(if ($allEndpoints.Count -gt 0) { "Green" } else { "Yellow" })

# ============================================================================
# Step 4: Discover All OpenAPI Files (Extended Search)
# ============================================================================

Write-Host ""
Write-Host "Step 4: Discovering all OpenAPI files (extended search)..." -ForegroundColor Yellow

# Extended OpenAPI search paths
$openApiPaths = @(
    "contracts/**/*.yaml",
    "contracts/**/*.yml",
    "contracts/**/*openapi*.yaml",
    "contracts/**/*openapi*.yml",
    "contracts/**/*swagger*.yaml",
    "contracts/**/*swagger*.yml",
    "services/**/*openapi*.yaml",
    "services/**/*openapi*.yml",
    "services/**/contracts/**/*.yaml",
    "services/**/contracts/**/*.yml",
    "oas/**/*.yaml",
    "oas/**/*.yml",
    "**/Master_OpenAPI.yaml",
    "**/Master_OpenAPI.yml",
    "**/*api*.yaml",
    "**/*api*.yml"
)

$allOpenApiFiles = @()
foreach ($pattern in $openApiPaths) {
    $files = $inventory.files | Where-Object {
        ($_.extension -eq ".yaml" -or $_.extension -eq ".yml") -and
        $_.path -like "*$pattern*"
    }
    $allOpenApiFiles += $files
}

# Remove duplicates and verify OpenAPI content
$verifiedOpenApiFiles = @()
foreach ($file in ($allOpenApiFiles | Sort-Object path -Unique)) {
    $filePath = Join-Path $RepoRoot $file.path
    if (Test-Path $filePath) {
        try {
            $content = Get-Content $filePath -Raw -ErrorAction Stop
            if ($content -match '^\s*openapi:\s*["'']?(\d+\.\d+\.\d+)["'']?' -or 
                $content -match '^\s*swagger:\s*["'']?(\d+\.\d+)["'']?') {
                $version = if ($matches[1]) { $matches[1] } else { "unknown" }
                $verifiedOpenApiFiles += [PSCustomObject]@{
                    path = $file.path
                    fullPath = $filePath
                    openapiVersion = $version
                }
            }
        } catch {
            # Skip files that can't be read
        }
    }
}

Write-Host "  Found $($verifiedOpenApiFiles.Count) OpenAPI files" -ForegroundColor $(if ($verifiedOpenApiFiles.Count -gt 0) { "Green" } else { "Yellow" })

# Extract operations from OpenAPI files
$openApiOperations = @()
foreach ($openApiFile in $verifiedOpenApiFiles) {
    try {
        $content = Get-Content $openApiFile.fullPath -Raw
        
        # Extract paths and operations using regex
        if ($content -match '(?s)paths:\s*\n(.*?)(?=\n\w+:|$)') {
            $pathsSection = $matches[1]
            
            # Extract each path
            $pathPattern = '(?m)^\s+([^\s:]+):\s*\n((?:\s{2,}.*\n)*)'
            $pathMatches = [regex]::Matches($pathsSection, $pathPattern)
            
            foreach ($pathMatch in $pathMatches) {
                $rawPath = $pathMatch.Groups[1].Value
                $pathMethods = $pathMatch.Groups[2].Value
                
                # Extract methods
                $methodPattern = '(?m)^\s+(get|post|put|delete|patch|head|options):\s*\n((?:\s{4,}.*\n)*)'
                $methodMatches = [regex]::Matches($pathMethods, $methodPattern)
                
                foreach ($methodMatch in $methodMatches) {
                    $method = $methodMatch.Groups[1].Value.ToUpperInvariant()
                    $methodContent = $methodMatch.Groups[2].Value
                    
                    # Extract operationId
                    $operationId = $null
                    if ($methodContent -match 'operationId:\s*["'']?([^"'']+?)["'']?') {
                        $operationId = $matches[1].Trim()
                    }
                    
                    # Normalize path
                    $normalizedPath = $rawPath -replace ':(\w+)', '{$1}'
                    if ($normalizedPath -ne '/' -and $normalizedPath.EndsWith('/')) {
                        $normalizedPath = $normalizedPath.TrimEnd('/')
                    }
                    
                    $openApiOperations += [PSCustomObject]@{
                        operationId = $operationId
                        path = $normalizedPath.ToLowerInvariant()
                        method = $method
                        sourceFile = $openApiFile.path
                    }
                }
            }
        }
    } catch {
        if ($Verbose) {
            Write-Host "  ⚠️  Error reading OpenAPI file: $($openApiFile.path)" -ForegroundColor DarkYellow
        }
    }
}

Write-Host "  Extracted $($openApiOperations.Count) operations from OpenAPI files" -ForegroundColor Green

# ============================================================================
# Step 5: Compare and Generate Parity Report
# ============================================================================

Write-Host ""
Write-Host "Step 5: Comparing endpoints with OpenAPI..." -ForegroundColor Yellow

# Normalize endpoints for comparison
$normalizedEndpoints = @()
foreach ($endpoint in $allEndpoints) {
    $normalizedPath = $endpoint.path
    if ($normalizedPath -and $normalizedPath -ne '/' -and $normalizedPath.EndsWith('/')) {
        $normalizedPath = $normalizedPath.TrimEnd('/')
    }
    $normalizedPath = $normalizedPath -replace ':(\w+)', '{$1}'
    $normalizedPath = $normalizedPath.ToLowerInvariant()
    
    $normalizedEndpoints += [PSCustomObject]@{
        operationId = $endpoint.operationId
        path = $normalizedPath
        method = $endpoint.method
        serviceHint = $endpoint.serviceHint
        sourceFile = $endpoint.sourceFile
        sourceType = $endpoint.sourceType
        hasApiOperation = $endpoint.hasApiOperation
        normalized = $true
    }
}

# Find gaps and duplications
$gaps = @{
    missingInOpenApi = @()
    missingInBackend = @()
    missingOperationId = @()
}

$duplications = @()

# Check for endpoints missing in OpenAPI
foreach ($endpoint in $normalizedEndpoints) {
    $found = $openApiOperations | Where-Object {
        $_.path -eq $endpoint.path -and
        $_.method -eq $endpoint.method
    }
    
    if ($found.Count -eq 0) {
        $gaps.missingInOpenApi += $endpoint
    }
    
    # Check for missing operationId
    if (-not $endpoint.operationId -and $endpoint.hasApiOperation -eq $false) {
        $gaps.missingOperationId += $endpoint
    }
}

# Check for OpenAPI operations missing in backend
foreach ($op in $openApiOperations) {
    $found = $normalizedEndpoints | Where-Object {
        $_.path -eq $op.path -and
        $_.method -eq $op.method
    }
    
    if ($found.Count -eq 0) {
        $gaps.missingInBackend += $op
    }
}

# Find duplications
$endpointGroups = $normalizedEndpoints | Group-Object path, method
foreach ($group in $endpointGroups) {
    if ($group.Count -gt 1) {
        $duplications += [PSCustomObject]@{
            path = ($group.Group[0].path)
            method = ($group.Group[0].method)
            count = $group.Count
            files = $group.Group | ForEach-Object { $_.sourceFile }
        }
    }
}

Write-Host "  Missing in OpenAPI: $($gaps.missingInOpenApi.Count)" -ForegroundColor $(if ($gaps.missingInOpenApi.Count -eq 0) { "Green" } else { "Yellow" })
Write-Host "  Missing in Backend: $($gaps.missingInBackend.Count)" -ForegroundColor $(if ($gaps.missingInBackend.Count -eq 0) { "Green" } else { "Yellow" })
Write-Host "  Missing OperationId: $($gaps.missingOperationId.Count)" -ForegroundColor $(if ($gaps.missingOperationId.Count -eq 0) { "Green" } else { "Yellow" })
Write-Host "  Duplications: $($duplications.Count)" -ForegroundColor $(if ($duplications.Count -eq 0) { "Green" } else { "Yellow" })

# ============================================================================
# Step 6: Generate Reports
# ============================================================================

Write-Host ""
Write-Host "Step 6: Generating reports..." -ForegroundColor Yellow

# Discovery report
$discoveryReportData = @{
    generatedAt = (Get-Date).ToUniversalTime().ToString("o")
    repoRoot = $RepoRoot
    statistics = @{
        totalControllerFiles = $allControllerFiles.Count
        processedFiles = $processedFiles
        filesWithEndpoints = $filesWithEndpoints
        totalEndpoints = $normalizedEndpoints.Count
        openApiFiles = $verifiedOpenApiFiles.Count
        openApiOperations = $openApiOperations.Count
    }
    endpoints = @($normalizedEndpoints)
    openApiOperations = @($openApiOperations)
}

# Parity report
$parityReportData = @{
    generatedAt = (Get-Date).ToUniversalTime().ToString("o")
    repoRoot = $RepoRoot
    gaps = @{
        missingInOpenApi = @($gaps.missingInOpenApi | Select-Object -First 100)
        missingInBackend = @($gaps.missingInBackend | Select-Object -First 100)
        missingOperationId = @($gaps.missingOperationId | Select-Object -First 100)
        missingInOpenApiCount = $gaps.missingInOpenApi.Count
        missingInBackendCount = $gaps.missingInBackend.Count
        missingOperationIdCount = $gaps.missingOperationId.Count
    }
    duplications = @($duplications | Select-Object -First 100)
    duplicationsCount = $duplications.Count
    parity = @{
        totalEndpoints = $normalizedEndpoints.Count
        totalOpenApiOperations = $openApiOperations.Count
        matched = ($normalizedEndpoints.Count - $gaps.missingInOpenApi.Count)
        matchPercentage = if ($normalizedEndpoints.Count -gt 0) { 
            [math]::Round((($normalizedEndpoints.Count - $gaps.missingInOpenApi.Count) / $normalizedEndpoints.Count) * 100, 2) 
        } else { 0 }
    }
}

# Save reports
try {
    $discoveryJson = ($discoveryReportData | ConvertTo-Json -Depth 10)
    [System.IO.File]::WriteAllText($DiscoveryReport, $discoveryJson, [System.Text.Encoding]::UTF8)
    Write-Host "  ✓ Saved discovery report: $(Split-Path $DiscoveryReport -Leaf)" -ForegroundColor Green
} catch {
    Write-Host "  ❌ Error saving discovery report: $_" -ForegroundColor Red
}

try {
    $parityJson = ($parityReportData | ConvertTo-Json -Depth 10)
    [System.IO.File]::WriteAllText($ParityReport, $parityJson, [System.Text.Encoding]::UTF8)
    Write-Host "  ✓ Saved parity report: $(Split-Path $ParityReport -Leaf)" -ForegroundColor Green
} catch {
    Write-Host "  ❌ Error saving parity report: $_" -ForegroundColor Red
}

# ============================================================================
# Summary
# ============================================================================

Write-Host ""
Write-Host "=== Summary ===" -ForegroundColor Cyan
Write-Host "Controller files found: $($allControllerFiles.Count)" -ForegroundColor White
Write-Host "Endpoints discovered: $($normalizedEndpoints.Count)" -ForegroundColor White
Write-Host "OpenAPI files found: $($verifiedOpenApiFiles.Count)" -ForegroundColor White
Write-Host "OpenAPI operations: $($openApiOperations.Count)" -ForegroundColor White
Write-Host "Missing in OpenAPI: $($gaps.missingInOpenApi.Count)" -ForegroundColor $(if ($gaps.missingInOpenApi.Count -eq 0) { "Green" } else { "Yellow" })
Write-Host "Missing in Backend: $($gaps.missingInBackend.Count)" -ForegroundColor $(if ($gaps.missingInBackend.Count -eq 0) { "Green" } else { "Yellow" })
Write-Host "Duplications: $($duplications.Count)" -ForegroundColor $(if ($duplications.Count -eq 0) { "Green" } else { "Yellow" })
Write-Host "Parity: $($parityReportData.parity.matchPercentage)%" -ForegroundColor $(if ($parityReportData.parity.matchPercentage -ge 90) { "Green" } elseif ($parityReportData.parity.matchPercentage -ge 70) { "Yellow" } else { "Red" })
Write-Host ""
Write-Host "✅ Comprehensive discovery completed!" -ForegroundColor Green

