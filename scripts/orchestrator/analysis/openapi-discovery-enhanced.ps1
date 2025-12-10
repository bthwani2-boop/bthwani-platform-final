# Phase 1: Batch 1.1 - OpenAPI Contracts Discovery
# Task 1.1.1: Scan All OpenAPI Files (Pattern-Based Discovery)
# Task 1.1.2: Normalize OpenAPI Operations (Complete Normalization)
# Enhanced: Also scans TypeScript controllers and JSON files

    param(
    [string]$RepoRoot = (Get-Location).Path,
    [switch]$Verbose,
    [switch]$IncludeControllers,
    [switch]$IncludeJson
)

$ErrorActionPreference = "Stop"

# Output paths
$OutputDir = Join-Path $RepoRoot "registry\orchestrator\reports"
$DiscoveryReport = Join-Path $OutputDir "openapi-discovery.json"
$NormalizedReport = Join-Path $OutputDir "openapi-normalized.json"

# Ensure output directory exists
if (-not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Path $OutputDir -Force | Out-Null
}

Write-Host "=== Phase 1: Batch 1.1 - OpenAPI Discovery & Normalization ===" -ForegroundColor Cyan
Write-Host ""
    
# ============================================================================
# Task 1.1.1: Scan All OpenAPI Files
# ============================================================================
    
Write-Host "Task 1.1.1: Scanning all OpenAPI files..." -ForegroundColor Yellow
    
# Load inventory index from Phase 0
$InventoryIndexPath = Join-Path $OutputDir "inventory-index.json"
if (-not (Test-Path $InventoryIndexPath)) {
    Write-Host "❌ Error: inventory-index.json not found. Please run Phase 0 first." -ForegroundColor Red
    exit 1
}

$inventory = Get-Content $InventoryIndexPath -Raw | ConvertFrom-Json

# Find all YAML/YML files from inventory
$yamlFiles = $inventory.files | Where-Object {
    $_.extension -in @(".yaml", ".yml")
}

Write-Host "  Found $($yamlFiles.Count) YAML/YML files in inventory" -ForegroundColor Gray

# Discover OpenAPI files
$openapiFiles = @()
$nonOpenapiYamlFiles = @()

foreach ($file in $yamlFiles) {
    $filePath = Join-Path $RepoRoot $file.path
    
    if (-not (Test-Path $filePath)) {
        if ($Verbose) {
            Write-Host "  ⚠️  File not found: $($file.path)" -ForegroundColor DarkYellow
        }
        continue
    }
    
    try {
        $content = Get-Content $filePath -Raw -ErrorAction Stop
        
        # Check if file contains OpenAPI specification
        if ($content -match '^\s*openapi:\s*["'']?(\d+\.\d+\.\d+)["'']?' -or 
            $content -match '^\s*swagger:\s*["'']?(\d+\.\d+)["'']?') {
            
            # Extract OpenAPI version
            $version = if ($matches[1]) { $matches[1] } else { "unknown" }
            
            # Try to parse YAML to extract operations
            $operations = @()
            $paths = @{}
            
            try {
                # Simple regex-based extraction (fallback if YAML parser not available)
                if ($content -match 'paths:\s*\n(.*?)(?=\n\w+:|$)') {
                    $pathsSection = $matches[1]
                    
                    # Extract paths and methods
                    $pathMatches = [regex]::Matches($pathsSection, '^\s+/([^\s:]+):', [System.Text.RegularExpressions.RegexOptions]::Multiline)
                    foreach ($pathMatch in $pathMatches) {
                        $path = "/$($pathMatch.Groups[1].Value)"
                        $paths[$path] = @{}
                    }
                }
            } catch {
                if ($Verbose) {
                    Write-Host "  ⚠️  Could not parse operations from: $($file.path)" -ForegroundColor DarkYellow
                }
            }
            
            $openapiFiles += [PSCustomObject]@{
                path = $file.path
                fullPath = $filePath
                extension = $file.extension
                sizeBytes = $file.sizeBytes
                lastModified = $file.lastModified
                openapiVersion = $version
                operationCount = $operations.Count
                pathCount = $paths.Count
                fromInventory = $true
            }
            
            if ($Verbose) {
                Write-Host "  ✓ OpenAPI file: $($file.path) (v$version, $($paths.Count) paths)" -ForegroundColor Green
            }
        } else {
            $nonOpenapiYamlFiles += $file.path
        }
        } catch {
        if ($Verbose) {
            Write-Host "  ⚠️  Error reading file: $($file.path) - $($_.Exception.Message)" -ForegroundColor DarkYellow
        }
        }
    }
    
Write-Host "  ✓ Discovered $($openapiFiles.Count) OpenAPI files" -ForegroundColor Green
Write-Host "  ℹ️  $($nonOpenapiYamlFiles.Count) YAML files are not OpenAPI specifications" -ForegroundColor Gray

# ============================================================================
# Enhanced Discovery: TypeScript Controllers (if enabled)
# ============================================================================

$controllerOperations = @()
$controllerFiles = @()
if ($IncludeControllers -or $true) {  # Default to true for comprehensive scan
    Write-Host ""
    Write-Host "Enhanced: Scanning TypeScript controllers..." -ForegroundColor Yellow
    
    # Find all TypeScript controller files
    $controllerFiles = $inventory.files | Where-Object {
        $_.extension -eq ".ts" -and
        ($_.path -like "*controller*.ts" -or $_.path -like "*Controller.ts")
    }
    
    Write-Host "  Found $($controllerFiles.Count) controller files" -ForegroundColor Gray
    
    $processedCount = 0
    $errorCount = 0
    $filesWithOperations = 0
    
    foreach ($file in $controllerFiles) {
        $filePath = Join-Path $RepoRoot $file.path
        
        if (-not (Test-Path $filePath)) {
            if ($Verbose) {
                Write-Host "  ⚠️  File not found: $($file.path)" -ForegroundColor DarkYellow
            }
            continue
        }
        
        try {
            $content = Get-Content $filePath -Raw -ErrorAction Stop
            $processedCount++
            
            # Extract @ApiOperation decorators with operationId
            # Pattern: @ApiOperation({ ... operationId: 'value' ... })
            # Try multiple patterns for better matching
            $operationMatches = @()
            
            # Pattern 1: Standard @ApiOperation with operationId (most common)
            # Matches: @ApiOperation({ summary: '...', operationId: 'value' })
            $pattern1 = '@ApiOperation\s*\(\s*\{[^}]*?operationId\s*:\s*["'']([^"'']+)["'']'
            $matches1 = [regex]::Matches($content, $pattern1, [System.Text.RegularExpressions.RegexOptions]::Singleline)
            if ($matches1.Count -gt 0) {
                $operationMatches = $matches1
            }
            
            # Pattern 2: More flexible - handles multiline better
            if ($operationMatches.Count -eq 0) {
                $pattern2 = '@ApiOperation\s*\([^)]*?operationId\s*:\s*["'']([^"'']+)["'']'
                $matches2 = [regex]::Matches($content, $pattern2, [System.Text.RegularExpressions.RegexOptions]::Singleline)
                if ($matches2.Count -gt 0) {
                    $operationMatches = $matches2
                }
            }
            
            # Pattern 3: Simple operationId extraction (fallback - may catch false positives)
            if ($operationMatches.Count -eq 0) {
                $pattern3 = 'operationId\s*:\s*["'']([^"'']+)["'']'
                $matches3 = [regex]::Matches($content, $pattern3, [System.Text.RegularExpressions.RegexOptions]::Multiline)
                # Filter to only those near @ApiOperation
                foreach ($match3 in $matches3) {
                    $contextStart = [Math]::Max(0, $match3.Index - 100)
                    $contextLength = [Math]::Min(200, $content.Length - $contextStart)
                    $context = $content.Substring($contextStart, $contextLength)
                    if ($context -match '@ApiOperation') {
                        $operationMatches += $match3
                    }
                }
            }
            
            if ($operationMatches.Count -gt 0) {
                $filesWithOperations++
                Write-Host "  ✓ Found $($operationMatches.Count) operations in $($file.path)" -ForegroundColor DarkGreen
                Write-Host "    Debug: operationMatches.Count = $($operationMatches.Count)" -ForegroundColor DarkGray
                Write-Host "    Debug: controllerOperations.Count before = $($controllerOperations.Count)" -ForegroundColor DarkGray
            }
            
            foreach ($match in $operationMatches) {
                $operationId = $match.Groups[1].Value.Trim()
                
                Write-Host "    Debug: Processing operationId = '$operationId'" -ForegroundColor DarkGray
                
                if ([string]::IsNullOrWhiteSpace($operationId)) {
                    Write-Host "    Debug: Skipping empty operationId" -ForegroundColor DarkYellow
                    continue
                }
                
                # Try to extract path and method from decorators
                $path = $null
                $method = $null
                
                # Look for @Controller decorator to get base path
                $basePath = ""
                if ($content -match '@Controller\s*\(\s*["'']([^"'']+)["'']') {
                    $basePath = $matches[1].Trim()
                }
                
                # Look for HTTP method decorators (@Get, @Post, etc.) near the operationId
                $startIdx = [Math]::Max(0, $match.Index - 500)
                $length = [Math]::Min(1000, $content.Length - $startIdx)
                $operationContext = $content.Substring($startIdx, $length)
                
                if ($operationContext -match '@(Get|Post|Put|Delete|Patch|Head|Options)\s*\(\s*["'']?([^"'']*)["'']?') {
                    $method = $matches[1].Value.ToUpperInvariant()
                    $routePath = $matches[2].Value.Trim()
                    $path = if ($routePath) { "$basePath/$routePath" } else { $basePath }
                    $path = $path -replace '//+', '/'  # Normalize double slashes
            }
            
                # Extract service hint from file path
                $serviceHint = "UNKNOWN"
                if ($file.path -match 'srv-(\w+)') {
                    $serviceHint = $matches[1].ToUpperInvariant()
                } elseif ($file.path -match '/(\w+)/.*controller') {
                    $serviceHint = $matches[1].ToUpperInvariant()
                }
                
                # Always add operation if operationId exists
                $newOp = [PSCustomObject]@{
                    operationId = $operationId
                    path = $path
                    method = $method
                    serviceHint = $serviceHint
                    sourceFile = $file.path
                    sourceType = "typescript-controller"
                    normalized = $false  # Will be normalized later
                }
                $controllerOperations += $newOp
                Write-Host "    Debug: Added operation '$operationId', controllerOperations.Count = $($controllerOperations.Count)" -ForegroundColor DarkGreen
            }
            
            if ($operationMatches.Count -gt 0) {
                Write-Host "    Debug: After loop, controllerOperations.Count = $($controllerOperations.Count)" -ForegroundColor DarkGray
                    }
                } catch {
            $errorCount++
            if ($Verbose) {
                Write-Host "  ⚠️  Error reading controller: $($file.path) - $($_.Exception.Message)" -ForegroundColor DarkYellow
                }
            }
    }
    
    Write-Host "  Processed $processedCount controller files" -ForegroundColor Gray
    Write-Host "  Files with operations: $filesWithOperations" -ForegroundColor $(if ($filesWithOperations -gt 0) { "Green" } else { "Yellow" })
    if ($errorCount -gt 0) {
        Write-Host "  Errors: $errorCount" -ForegroundColor DarkYellow
    }
    Write-Host "  ✓ Extracted $($controllerOperations.Count) operations from controllers" -ForegroundColor $(if ($controllerOperations.Count -gt 0) { "Green" } else { "Yellow" })
    
    if ($controllerOperations.Count -eq 0 -and $filesWithOperations -eq 0) {
        Write-Host "  ℹ️  No @ApiOperation decorators found in controllers" -ForegroundColor Gray
        Write-Host "     This may be normal if controllers don't use @ApiOperation decorators" -ForegroundColor Gray
    }
}

# ============================================================================
# Enhanced Discovery: JSON OpenAPI Files (if enabled)
# ============================================================================

$jsonOpenApiFiles = @()
if ($IncludeJson -or $true) {  # Default to true for comprehensive scan
    Write-Host ""
    Write-Host "Enhanced: Scanning JSON files for OpenAPI specs..." -ForegroundColor Yellow
    
    # Find all JSON files
    $jsonFiles = $inventory.files | Where-Object {
        $_.extension -eq ".json" -and
        ($_.path -like "*openapi*.json" -or $_.path -like "*swagger*.json" -or $_.path -like "*api*.json")
    }
    
    Write-Host "  Found $($jsonFiles.Count) potential JSON OpenAPI files" -ForegroundColor Gray
    
    foreach ($file in $jsonFiles) {
        $filePath = Join-Path $RepoRoot $file.path
        
        if (-not (Test-Path $filePath)) {
            continue
        }
        
        try {
            $jsonContent = Get-Content $filePath -Raw | ConvertFrom-Json
            
            # Check if it's an OpenAPI spec
            if ($jsonContent.openapi -or $jsonContent.swagger) {
                $version = if ($jsonContent.openapi) { $jsonContent.openapi } else { $jsonContent.swagger }
                
                $jsonOpenApiFiles += [PSCustomObject]@{
                    path = $file.path
                fullPath = $filePath
                    extension = $file.extension
                    sizeBytes = $file.sizeBytes
                    lastModified = $file.lastModified
                    openapiVersion = $version
                    fromInventory = $true
                    sourceType = "json"
                }
                
                if ($Verbose) {
                    Write-Host "  ✓ JSON OpenAPI file: $($file.path) (v$version)" -ForegroundColor Green
                }
            }
        } catch {
            if ($Verbose) {
                Write-Host "  ⚠️  Error reading JSON file: $($file.path) - $($_.Exception.Message)" -ForegroundColor DarkYellow
            }
        }
    }
    
    Write-Host "  ✓ Discovered $($jsonOpenApiFiles.Count) JSON OpenAPI files" -ForegroundColor Green
}
    
    # Save discovery report
$discoveryReportData = @{
    generatedAt = (Get-Date).ToUniversalTime().ToString("o")
    repoRoot = $RepoRoot
    totalYamlFiles = $yamlFiles.Count
    openapiFilesCount = $openapiFiles.Count
    nonOpenapiYamlFilesCount = $nonOpenapiYamlFiles.Count
    openapiFiles = @($openapiFiles)
    nonOpenapiYamlFiles = @($nonOpenapiYamlFiles)
    jsonOpenApiFilesCount = $jsonOpenApiFiles.Count
    jsonOpenApiFiles = @($jsonOpenApiFiles)
    controllerOperationsCount = $controllerOperations.Count
    controllerOperations = @($controllerOperations)
    enhancedDiscovery = @{
        controllersScanned = ($IncludeControllers -or $true)
        jsonScanned = ($IncludeJson -or $true)
    }
}

try {
    $discoveryJson = ($discoveryReportData | ConvertTo-Json -Depth 10)
    $fullPath = [System.IO.Path]::GetFullPath($DiscoveryReport)
    if ($Verbose) {
        Write-Host "  Debug: Saving to $fullPath" -ForegroundColor DarkGray
    }
    [System.IO.File]::WriteAllText($fullPath, $discoveryJson, [System.Text.Encoding]::UTF8)
    Start-Sleep -Milliseconds 100  # Give file system time to flush
    if (Test-Path $fullPath) {
        $fileSize = (Get-Item $fullPath).Length
        Write-Host "  ✓ Saved discovery report: $(Split-Path $DiscoveryReport -Leaf) ($([math]::Round($fileSize/1KB, 2)) KB)" -ForegroundColor Green
    } else {
        Write-Host "  ❌ Failed to save discovery report to $fullPath" -ForegroundColor Red
    }
} catch {
    Write-Host "  ❌ Error saving discovery report: $_" -ForegroundColor Red
    Write-Host "  Error details: $($_.Exception.Message)" -ForegroundColor Red
}
    
# ============================================================================
    # Task 1.1.2: Normalize OpenAPI Operations
# ============================================================================
    
Write-Host ""
Write-Host "Task 1.1.2: Normalizing OpenAPI operations..." -ForegroundColor Yellow

# Load YAML parser if available (using yq or PowerShell YAML module)
$useYamlParser = $false
try {
    if (Get-Command yq -ErrorAction SilentlyContinue) {
        $useYamlParser = $true
        Write-Host "  Using yq for YAML parsing" -ForegroundColor Gray
    } elseif (Get-Module -ListAvailable -Name powershell-yaml) {
        Import-Module powershell-yaml -ErrorAction SilentlyContinue
        $useYamlParser = $true
        Write-Host "  Using PowerShell-YAML module" -ForegroundColor Gray
    }
} catch {
    Write-Host "  ⚠️  No YAML parser found, using regex-based extraction" -ForegroundColor DarkYellow
}

$allOperations = @()
$operationIdMap = @{}
$duplicates = @()

# Add JSON OpenAPI files to processing queue
$allOpenApiSources = @($openapiFiles) + @($jsonOpenApiFiles)

foreach ($openapiFile in $allOpenApiSources) {
    $filePath = $openapiFile.fullPath
    
    try {
        $content = Get-Content $filePath -Raw
        
        # Extract operations using yq if available, otherwise use regex
        $operations = @()
        
        # Try using yq first (more accurate)
        if ($useYamlParser -and (Get-Command yq -ErrorAction SilentlyContinue)) {
            try {
                # Use yq to extract paths and operations
                $yqOutput = & yq eval '.paths | keys | .[]' $filePath 2>&1
                if ($LASTEXITCODE -eq 0 -and $yqOutput) {
                    # yq is available and working - use it for more accurate extraction
                    $paths = $yqOutput | Where-Object { $_ -and $_.Trim() -ne '' }
                    
                    foreach ($path in $paths) {
                        $path = $path.Trim()
                        # Get methods for this path
                        $methods = & yq eval ".paths.\"$path\" | keys | .[]" $filePath 2>&1
                        if ($LASTEXITCODE -eq 0 -and $methods) {
                            foreach ($method in $methods) {
                                $method = $method.Trim().ToLowerInvariant()
                                if ($method -in @('get', 'post', 'put', 'delete', 'patch', 'head', 'options')) {
                                    # Extract operationId
                                    $operationId = & yq eval ".paths.\"$path\".$method.operationId" $filePath 2>&1
                                    if ($LASTEXITCODE -ne 0 -or -not $operationId -or $operationId -eq 'null') {
                                        # Generate operationId if missing
                                        $operationId = "$($method)_$($path -replace '[^a-zA-Z0-9]', '_' -replace '_+', '_' -replace '^_|_$', '')"
                                    } else {
                                        $operationId = $operationId.Trim()
                                    }
                                    
                                    # Extract tags
                                    $tags = @()
                                    $tagsRaw = & yq eval ".paths.\"$path\".$method.tags | .[]" $filePath 2>&1
                                    if ($LASTEXITCODE -eq 0 -and $tagsRaw) {
                                        $tags = $tagsRaw | Where-Object { $_ -and $_ -ne 'null' } | ForEach-Object { $_.Trim() }
                                    }
                                    
                                    # Extract x-* fields
                                    $xFields = @{}
                                    $xEntityCode = & yq eval ".paths.\"$path\".$method.\"x-entity-code\"" $filePath 2>&1
                                    if ($LASTEXITCODE -eq 0 -and $xEntityCode -and $xEntityCode -ne 'null') {
                                        $xFields["x-entity-code"] = $xEntityCode.Trim()
                                    }
                                    
                                    # Normalize path
                                    $normalizedPath = $path
                                    if ($normalizedPath -ne '/' -and $normalizedPath.EndsWith('/')) {
                                        $normalizedPath = $normalizedPath.TrimEnd('/')
                                    }
                                    $normalizedPath = $normalizedPath -replace ':(\w+)', '{$1}'
                                    
                                    # Service hint
                                    $serviceHint = "UNKNOWN"
                                    if ($xFields.ContainsKey("x-entity-code")) {
                                        $serviceHint = $xFields["x-entity-code"]
                                    } elseif ($tags.Count -gt 0) {
                                        $serviceHint = $tags[0].ToUpperInvariant()
                                    }
                
                                    # Check for duplicates
                                    $duplicateKey = "$operationId|$normalizedPath|$($method.ToUpperInvariant())"
                                    if ($operationIdMap.ContainsKey($duplicateKey)) {
                                        $duplicates += [PSCustomObject]@{
                                            operationId = $operationId
                                            path = $normalizedPath
                                            method = $method.ToUpperInvariant()
                                            file1 = $operationIdMap[$duplicateKey]
                                            file2 = $openapiFile.path
                                        }
                                    } else {
                                        $operationIdMap[$duplicateKey] = $openapiFile.path
                                    }
                                    
                                    $operations += [PSCustomObject]@{
                                        operationId = $operationId
                                        path = $normalizedPath
                                        rawPath = $path
                                        method = $method.ToUpperInvariant()
                                        tags = $tags
                                        xFields = $xFields
                                        serviceHint = $serviceHint
                                        sourceFile = $openapiFile.path
                                        normalized = $true
                                        extractedWith = "yq"
                                    }
                                }
                            }
                        }
                    }
                }
            } catch {
                if ($Verbose) {
                    Write-Host "  ⚠️  yq extraction failed for $($openapiFile.path), falling back to regex: $_" -ForegroundColor DarkYellow
                }
                # Fall through to regex extraction
            }
        }
        
        # Fallback to regex extraction if yq not used or failed
        if ($operations.Count -eq 0) {
            # Extract paths section
            if ($content -match '(?s)paths:\s*\n(.*?)(?=\n\w+:|$)') {
                $pathsSection = $matches[1]
            
            # Extract each path
            $pathPattern = '(?m)^\s+([^\s:]+):\s*\n((?:\s{2,}.*\n)*)'
            $pathMatches = [regex]::Matches($pathsSection, $pathPattern)
                
            foreach ($pathMatch in $pathMatches) {
                $rawPath = $pathMatch.Groups[1].Value
                
                # Normalize path
                $normalizedPath = $rawPath
                # Remove trailing slashes (except root)
                if ($normalizedPath -ne '/' -and $normalizedPath.EndsWith('/')) {
                    $normalizedPath = $normalizedPath.TrimEnd('/')
                }
                # Normalize parameter formats: :id -> {id}
                $normalizedPath = $normalizedPath -replace ':(\w+)', '{$1}'
                # Ensure lowercase for consistency
                $normalizedPath = $normalizedPath.ToLowerInvariant()
                
                $pathMethods = $pathMatch.Groups[2].Value
                
                # Extract methods (get, post, put, delete, patch, etc.)
                $methodPattern = '(?m)^\s+(get|post|put|delete|patch|head|options):\s*\n((?:\s{4,}.*\n)*)'
                $methodMatches = [regex]::Matches($pathMethods, $methodPattern)
                
                foreach ($methodMatch in $methodMatches) {
                    $method = $methodMatch.Groups[1].Value.ToUpperInvariant()
                    $methodContent = $methodMatch.Groups[2].Value
                    
                    # Extract operationId
                    $operationId = $null
                    if ($methodContent -match 'operationId:\s*["'']?([^"'']+?)["'']?') {
                        $operationId = $matches[1].Trim()
                    } else {
                        # Generate operationId from path and method if missing
                        $operationId = "$($method.ToLowerInvariant())_$($normalizedPath -replace '[{}/:]', '_' -replace '_+', '_' -replace '^_|_$', '')"
                    }
                    
                    # Extract tags
                    $tags = @()
                    if ($methodContent -match 'tags:\s*\n((?:\s+-\s+.*\n)*)') {
                        $tagsSection = $matches[1]
                        $tagMatches = [regex]::Matches($tagsSection, '-\s*["'']?([^"'']+?)["'']?')
                        foreach ($tagMatch in $tagMatches) {
                            $tags += $tagMatch.Groups[1].Value.Trim()
                        }
                    }
                    
                    # Extract x-* fields
                    $xFields = @{}
                    $xFieldMatches = [regex]::Matches($methodContent, 'x-(\w+):\s*["'']?([^"'']+?)["'']?')
                    foreach ($xMatch in $xFieldMatches) {
                        $xFields["x-$($xMatch.Groups[1].Value)"] = $xMatch.Groups[2].Value.Trim()
                    }
                    
                    # Extract service hint from x-entity-code or tags
                    $serviceHint = "UNKNOWN"
                    if ($xFields.ContainsKey("x-entity-code")) {
                        $serviceHint = $xFields["x-entity-code"]
                    } elseif ($tags.Count -gt 0) {
                        $serviceHint = $tags[0].ToUpperInvariant()
                    }
                    
                    # Check for duplicates
                    $duplicateKey = "$operationId|$normalizedPath|$method"
                    if ($operationIdMap.ContainsKey($duplicateKey)) {
                        $duplicates += [PSCustomObject]@{
                            operationId = $operationId
                            path = $normalizedPath
                            method = $method
                            file1 = $operationIdMap[$duplicateKey]
                            file2 = $openapiFile.path
                        }
                    } else {
                        $operationIdMap[$duplicateKey] = $openapiFile.path
                    }
                    
                    $operations += [PSCustomObject]@{
                        operationId = $operationId
                        path = $normalizedPath
                        rawPath = $rawPath
                        method = $method
                        tags = $tags
                        xFields = $xFields
                        serviceHint = $serviceHint
                        sourceFile = $openapiFile.path
                        normalized = $true
                        extractedWith = "regex"
                }
            }
            }
            }
        }
        
        $allOperations += $operations
        Write-Host "  ✓ Extracted $($operations.Count) operations from $($openapiFile.path)" -ForegroundColor Gray
        
    } catch {
        Write-Host "  ⚠️  Error processing $($openapiFile.path): $($_.Exception.Message)" -ForegroundColor DarkYellow
    }
}

Write-Host "  ✓ Total operations extracted from OpenAPI files: $($allOperations.Count)" -ForegroundColor Green

# Process controller operations (normalize and add)
if ($controllerOperations.Count -gt 0) {
    Write-Host ""
    Write-Host "Processing controller operations..." -ForegroundColor Yellow
    
    foreach ($controllerOp in $controllerOperations) {
        # Normalize path
        $normalizedPath = $controllerOp.path
        if ($normalizedPath -and $normalizedPath -ne '/' -and $normalizedPath.EndsWith('/')) {
            $normalizedPath = $normalizedPath.TrimEnd('/')
                }
        if ($normalizedPath) {
            $normalizedPath = $normalizedPath -replace ':(\w+)', '{$1}'
            $normalizedPath = $normalizedPath.ToLowerInvariant()
                }
                
        # Check for duplicates
        $duplicateKey = "$($controllerOp.operationId)|$normalizedPath|$($controllerOp.method)"
        if ($operationIdMap.ContainsKey($duplicateKey)) {
            $duplicates += [PSCustomObject]@{
                operationId = $controllerOp.operationId
                path = $normalizedPath
                method = $controllerOp.method
                file1 = $operationIdMap[$duplicateKey]
                file2 = $controllerOp.sourceFile
            }
                } else {
            $operationIdMap[$duplicateKey] = $controllerOp.sourceFile
        }
        
        $allOperations += [PSCustomObject]@{
            operationId = $controllerOp.operationId
            path = $normalizedPath
            rawPath = $controllerOp.path
            method = $controllerOp.method
                        tags = @()
                        xFields = @{}
            serviceHint = $controllerOp.serviceHint
            sourceFile = $controllerOp.sourceFile
            normalized = $true
            extractedWith = "typescript-controller"
                }
            }
            
    Write-Host "  ✓ Added $($controllerOperations.Count) operations from controllers" -ForegroundColor Green
    Write-Host "  ✓ Total operations (OpenAPI + Controllers): $($allOperations.Count)" -ForegroundColor Green
}

# Resolve duplicates
if ($duplicates.Count -gt 0) {
    Write-Host "  ⚠️  Found $($duplicates.Count) duplicate operations" -ForegroundColor Yellow
    
    foreach ($dup in $duplicates) {
        # Add service prefix to resolve conflict
        $conflictingOps = $allOperations | Where-Object {
            $_.operationId -eq $dup.operationId -and
            $_.path -eq $dup.path -and
            $_.method -eq $dup.method
        }
        
        foreach ($op in $conflictingOps) {
            if ($op.serviceHint -ne "UNKNOWN") {
                $op.operationId = "$($op.serviceHint.ToLowerInvariant())_$($op.operationId)"
            }
        }
    }
}

# Save normalized report
$normalizedReportData = @{
    generatedAt = (Get-Date).ToUniversalTime().ToString("o")
    repoRoot = $RepoRoot
    totalOperations = $allOperations.Count
    uniqueOperations = ($allOperations | Select-Object -Unique operationId, path, method).Count
    duplicatesResolved = $duplicates.Count
    operations = @($allOperations)
    duplicates = @($duplicates)
    statistics = @{
        byService = @($allOperations | Group-Object serviceHint | ForEach-Object {
            @{ service = $_.Name; count = $_.Count }
        })
        byMethod = @($allOperations | Group-Object method | ForEach-Object {
            @{ method = $_.Name; count = $_.Count }
        })
    }
}

try {
    $normalizedJson = ($normalizedReportData | ConvertTo-Json -Depth 10)
    $fullPath = [System.IO.Path]::GetFullPath($NormalizedReport)
    if ($Verbose) {
        Write-Host "  Debug: Saving to $fullPath" -ForegroundColor DarkGray
    }
    [System.IO.File]::WriteAllText($fullPath, $normalizedJson, [System.Text.Encoding]::UTF8)
    Start-Sleep -Milliseconds 100  # Give file system time to flush
    if (Test-Path $fullPath) {
        $fileSize = (Get-Item $fullPath).Length
        Write-Host "  ✓ Saved normalized report: $(Split-Path $NormalizedReport -Leaf) ($([math]::Round($fileSize/1KB, 2)) KB)" -ForegroundColor Green
    } else {
        Write-Host "  ❌ Failed to save normalized report to $fullPath" -ForegroundColor Red
    }
} catch {
    Write-Host "  ❌ Error saving normalized report: $_" -ForegroundColor Red
    Write-Host "  Error details: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "=== Summary ===" -ForegroundColor Cyan
Write-Host "OpenAPI YAML files discovered: $($openapiFiles.Count)" -ForegroundColor White
Write-Host "OpenAPI JSON files discovered: $($jsonOpenApiFiles.Count)" -ForegroundColor White
Write-Host "Controller files scanned: $($controllerFiles.Count)" -ForegroundColor White
Write-Host "Operations from OpenAPI files: $($allOperations.Count - $controllerOperations.Count)" -ForegroundColor White
Write-Host "Operations from Controllers: $($controllerOperations.Count)" -ForegroundColor White
Write-Host "Total operations extracted: $($allOperations.Count)" -ForegroundColor White
Write-Host "Unique operations: $($normalizedReportData.uniqueOperations)" -ForegroundColor White
Write-Host "Duplicates resolved: $($duplicates.Count)" -ForegroundColor $(if ($duplicates.Count -eq 0) { "Green" } else { "Yellow" })
Write-Host ""
Write-Host "✅ Phase 1: Batch 1.1 completed successfully with enhanced discovery!" -ForegroundColor Green
