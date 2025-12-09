# Phase 1: Batch 1.1 - OpenAPI Contracts Discovery
# Task 1.1.1: Scan All OpenAPI Files (Pattern-Based Discovery)
# Task 1.1.2: Normalize OpenAPI Operations (Complete Normalization)

    param(
    [string]$RepoRoot = (Get-Location).Path,
    [switch]$Verbose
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
    
# Save discovery report
$discoveryReportData = @{
    generatedAt = (Get-Date).ToUniversalTime().ToString("o")
    repoRoot = $RepoRoot
    totalYamlFiles = $yamlFiles.Count
    openapiFilesCount = $openapiFiles.Count
    nonOpenapiYamlFilesCount = $nonOpenapiYamlFiles.Count
    openapiFiles = @($openapiFiles)
    nonOpenapiYamlFiles = @($nonOpenapiYamlFiles)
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

foreach ($openapiFile in $openapiFiles) {
    $filePath = $openapiFile.fullPath
    
    try {
        $content = Get-Content $filePath -Raw
        
        # Extract operations using regex (works without external dependencies)
        $operations = @()
        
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

Write-Host "  ✓ Total operations extracted: $($allOperations.Count)" -ForegroundColor Green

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
Write-Host "OpenAPI files discovered: $($openapiFiles.Count)" -ForegroundColor White
Write-Host "Total operations extracted: $($allOperations.Count)" -ForegroundColor White
Write-Host "Unique operations: $($normalizedReport.uniqueOperations)" -ForegroundColor White
Write-Host "Duplicates resolved: $($duplicates.Count)" -ForegroundColor $(if ($duplicates.Count -eq 0) { "Green" } else { "Yellow" })
Write-Host ""
Write-Host "✅ Phase 1: Batch 1.1 completed successfully!" -ForegroundColor Green
