# Task 1.1.2: Normalize OpenAPI Operations
# Step-by-step execution script

param(
    [string]$RepoRoot = (Get-Location).Path,
    [switch]$Verbose
)

$ErrorActionPreference = "Stop"

# Output paths
$OutputDir = Join-Path $RepoRoot "registry\orchestrator\reports"
$SSOTDir = Join-Path $RepoRoot "registry\master"

# Ensure directories exist
if (-not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Path $OutputDir -Force | Out-Null
}
if (-not (Test-Path $SSOTDir)) {
    New-Item -ItemType Directory -Path $SSOTDir -Force | Out-Null
}

Write-Host "=== Task 1.1.2: Normalize OpenAPI Operations ===" -ForegroundColor Cyan
Write-Host ""

# ============================================================================
# Step 1: Load operations from Task 1.1.1
# ============================================================================

Write-Host "Step 1: Loading operations from Task 1.1.1..." -ForegroundColor Yellow

$OpenApiDiscoveryPath = Join-Path $OutputDir "openapi-discovery.json"
if (-not (Test-Path $OpenApiDiscoveryPath)) {
    Write-Host "  ❌ openapi-discovery.json not found. Please run Task 1.1.1 first." -ForegroundColor Red
    exit 1
}

$discovery = Get-Content $OpenApiDiscoveryPath -Raw | ConvertFrom-Json
Write-Host "  ✅ Loaded discovery report" -ForegroundColor Green
Write-Host "  ✅ OpenAPI Files: $($discovery.openapiFilesCount)" -ForegroundColor White
Write-Host "  ✅ Step 1 completed" -ForegroundColor Green

# ============================================================================
# Step 2: Extract operations from OpenAPI files
# ============================================================================

Write-Host ""
Write-Host "Step 2: Extracting operations from OpenAPI files..." -ForegroundColor Yellow

$allOperations = @()
$openApiFiles = $discovery.openapiFiles
$processedFiles = 0

foreach ($file in $openApiFiles) {
    $filePath = Join-Path $RepoRoot $file.path
    
    if (-not (Test-Path $filePath)) {
        continue
    }
    
    try {
        $content = Get-Content $filePath -Raw -ErrorAction Stop
        $processedFiles++
        
        # Extract paths section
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
                    
                    # Extract x-entity-code for service hint
                    $serviceHint = "UNKNOWN"
                    if ($methodContent -match 'x-entity-code:\s*["'']?([^"'']+?)["'']?') {
                        $serviceHint = $matches[1].ToUpperInvariant()
                    } elseif ($operationId -and $operationId -match '^(\w+)_') {
                        $serviceHint = $matches[1].ToUpperInvariant()
                    } elseif ($file.path -match '/(\w+)\.openapi\.yaml') {
                        $serviceHint = $matches[1].ToUpperInvariant()
                    }
                    
                    $allOperations += [PSCustomObject]@{
                        operationId = $operationId
                        path = $rawPath
                        method = $method
                        sourceFile = $file.path
                        serviceHint = $serviceHint
                        normalized = $false
                    }
                }
            }
        }
    } catch {
        if ($Verbose) {
            Write-Host "  ⚠️  Error processing $($file.path): $($_.Exception.Message)" -ForegroundColor DarkYellow
        }
    }
}

Write-Host "  ✅ Processed $processedFiles files" -ForegroundColor Gray
Write-Host "  ✅ Extracted $($allOperations.Count) operations" -ForegroundColor Green
Write-Host "  ✅ Step 2 completed" -ForegroundColor Green

# ============================================================================
# Step 3: Normalize paths
# ============================================================================

Write-Host ""
Write-Host "Step 3: Normalizing paths..." -ForegroundColor Yellow

$normalizedOperations = @()

foreach ($op in $allOperations) {
    $normalizedPath = $op.path
    
    # Remove trailing slashes (except root)
    if ($normalizedPath -ne '/' -and $normalizedPath.EndsWith('/')) {
        $normalizedPath = $normalizedPath.TrimEnd('/')
    }
    
    # Normalize parameter formats (:id → {id})
    $normalizedPath = $normalizedPath -replace ':(\w+)', '{$1}'
    
    # Convert to lowercase for comparison
    $normalizedPathLower = $normalizedPath.ToLowerInvariant()
    
    $normalizedOperations += [PSCustomObject]@{
        operationId = $op.operationId
        path = $normalizedPath
        pathLower = $normalizedPathLower
        method = $op.method
        sourceFile = $op.sourceFile
        serviceHint = $op.serviceHint
        normalized = $true
    }
}

Write-Host "  ✅ Normalized $($normalizedOperations.Count) operations" -ForegroundColor Green
Write-Host "  ✅ Step 3 completed" -ForegroundColor Green

# ============================================================================
# Step 4: Resolve operationId conflicts
# ============================================================================

Write-Host ""
Write-Host "Step 4: Resolving operationId conflicts..." -ForegroundColor Yellow

# Find duplicates
$duplicates = @()
$operationGroups = $normalizedOperations | Group-Object operationId, pathLower, method

foreach ($group in $operationGroups) {
    if ($group.Count -gt 1) {
        $duplicates += [PSCustomObject]@{
            operationId = ($group.Group[0].operationId)
            path = ($group.Group[0].path)
            method = ($group.Group[0].method)
            count = $group.Count
            files = $group.Group | ForEach-Object { $_.sourceFile }
        }
    }
}

# Remove duplicates (keep first occurrence)
$uniqueOperations = @()
$seenKeys = @{}

foreach ($op in $normalizedOperations) {
    $key = "$($op.operationId)|$($op.pathLower)|$($op.method)"
    if (-not $seenKeys.ContainsKey($key)) {
        $seenKeys[$key] = $true
        $uniqueOperations += $op
    }
}

Write-Host "  ✅ Found $($duplicates.Count) duplicate groups" -ForegroundColor Gray
Write-Host "  ✅ Resolved to $($uniqueOperations.Count) unique operations" -ForegroundColor Green
Write-Host "  ✅ Step 4 completed" -ForegroundColor Green

# ============================================================================
# Step 5: Link each operation to service
# ============================================================================

Write-Host ""
Write-Host "Step 5: Linking operations to services..." -ForegroundColor Yellow

$operationsByService = @{}
foreach ($op in $uniqueOperations) {
    $service = $op.serviceHint
    if (-not $operationsByService.ContainsKey($service)) {
        $operationsByService[$service] = @()
    }
    $operationsByService[$service] += $op
}

Write-Host "  ✅ Linked operations to $($operationsByService.Keys.Count) services" -ForegroundColor Green
Write-Host "  ✅ Step 5 completed" -ForegroundColor Green

# ============================================================================
# Step 6: Update SSOT files (not reports)
# ============================================================================

Write-Host ""
Write-Host "Step 6: Updating SSOT files..." -ForegroundColor Yellow

# Update Master_OPERATIONS_UNIVERSE_normalized.csv
$ssotCsvPath = Join-Path $SSOTDir "Master_OPERATIONS_UNIVERSE_normalized.csv"
$csvLines = @("op_uid,operationId,path,method,service,sourceFile,normalized")

foreach ($op in $uniqueOperations) {
    $opUid = "$($op.serviceHint):$($op.method):$($op.path)"
    $csvLines += "$opUid,$($op.operationId),$($op.path),$($op.method),$($op.serviceHint),$($op.sourceFile),$($op.normalized)"
}

try {
    [System.IO.File]::WriteAllLines($ssotCsvPath, $csvLines, [System.Text.Encoding]::UTF8)
    Write-Host "  ✅ Updated: Master_OPERATIONS_UNIVERSE_normalized.csv" -ForegroundColor Green
} catch {
    Write-Host "  ⚠️  Error updating CSV: $_" -ForegroundColor Yellow
}

# Update SSOT_INDEX.json if needed
$ssotIndexPath = Join-Path $RepoRoot "registry\SSOT_INDEX.json"
if (Test-Path $ssotIndexPath) {
    try {
        $ssotIndex = Get-Content $ssotIndexPath -Raw | ConvertFrom-Json
        $ssotIndex.updated_at = (Get-Date).ToUniversalTime().ToString("o")
        
        # Update operations universe entry
        $operationsEntry = $ssotIndex.services | Where-Object { $_.code -eq "OPERATIONS-UNIVERSE" }
        if (-not $operationsEntry) {
            $operationsEntry = @{
                code = "OPERATIONS-UNIVERSE"
                name = "Operations Universe"
                status = "ACTIVE"
                artifacts = @{
                    operations = "registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv"
                }
            }
            $ssotIndex.services += $operationsEntry
        }
        
        $ssotIndexJson = ($ssotIndex | ConvertTo-Json -Depth 10)
        [System.IO.File]::WriteAllText($ssotIndexPath, $ssotIndexJson, [System.Text.Encoding]::UTF8)
        Write-Host "  ✅ Updated: SSOT_INDEX.json" -ForegroundColor Green
    } catch {
        Write-Host "  ⚠️  Error updating SSOT_INDEX: $_" -ForegroundColor Yellow
    }
}

Write-Host "  ✅ Step 6 completed" -ForegroundColor Green

# ============================================================================
# Summary
# ============================================================================

Write-Host ""
Write-Host "=== Summary ===" -ForegroundColor Cyan
Write-Host "Operations loaded: $($allOperations.Count)" -ForegroundColor White
Write-Host "Operations normalized: $($normalizedOperations.Count)" -ForegroundColor White
Write-Host "Unique operations: $($uniqueOperations.Count)" -ForegroundColor Green
Write-Host "Duplicates resolved: $($allOperations.Count - $uniqueOperations.Count)" -ForegroundColor White
Write-Host "Services: $($operationsByService.Keys.Count)" -ForegroundColor White
Write-Host ""
Write-Host "✅ Task 1.1.2 completed step-by-step!" -ForegroundColor Green


