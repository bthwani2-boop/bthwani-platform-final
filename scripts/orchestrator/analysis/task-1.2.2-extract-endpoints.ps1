# Task 1.2.2: Extract All Endpoints
# Step 1.2.2.1: Extract HTTP Method Decorators
# Step 1.2.2.2: Extract OperationId
# Step 1.2.2.3: Extract Additional Metadata
# Step 1.2.2.4: Normalize Endpoints
# Step 1.2.2.5: Generate Endpoints Report

param(
    [string]$RepoRoot = (Get-Location).Path,
    [switch]$Verbose
)

$ErrorActionPreference = "Stop"

# Output paths
$OutputDir = Join-Path $RepoRoot "registry\orchestrator\reports"
$ControllerReport = Join-Path $OutputDir "backend-controllers-discovery.json"
$EndpointsReport = Join-Path $OutputDir "backend-endpoints-discovery.json"

# Ensure output directory exists
if (-not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Path $OutputDir -Force | Out-Null
}

Write-Host "=== Task 1.2.2: Extract All Endpoints ===" -ForegroundColor Cyan
Write-Host ""

# ============================================================================
# Load Controllers from Task 1.2.1
# ============================================================================

if (-not (Test-Path $ControllerReport)) {
    Write-Host "❌ Error: backend-controllers-discovery.json not found. Please run Task 1.2.1 first." -ForegroundColor Red
    exit 1
}

$controllerData = Get-Content $ControllerReport -Raw | ConvertFrom-Json
$controllers = $controllerData.controllers | Where-Object { $_.hasControllerDecorator }

Write-Host "Loaded $($controllers.Count) controllers with @Controller decorator" -ForegroundColor Green
Write-Host ""

# ============================================================================
# Step 1.2.2.1: Extract HTTP Method Decorators
# ============================================================================

Write-Host "Step 1.2.2.1: Extracting HTTP method decorators..." -ForegroundColor Yellow

$allEndpoints = @()
$processedControllers = 0
$errorCount = 0

foreach ($controller in $controllers) {
    $filePath = $controller.fullPath
    
    if (-not (Test-Path $filePath)) {
        continue
    }
    
    try {
        $content = Get-Content $filePath -Raw -ErrorAction Stop
        $processedControllers++
        
        $basePath = $controller.basePath
        
        # Extract all HTTP method decorators with better regex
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
            
            # ============================================================================
            # Step 1.2.2.2: Extract OperationId
            # ============================================================================
            
            $operationId = $null
            $startIdx = [Math]::Max(0, $methodMatch.Index - 300)
            $endIdx = [Math]::Min($content.Length, $methodMatch.Index + $methodMatch.Length + 300)
            $operationContext = $content.Substring($startIdx, $endIdx - $startIdx)
            
            # Try multiple patterns for operationId extraction
            if ($operationContext -match '@ApiOperation\s*\{[^}]*?operationId\s*:\s*["'']([^"'']+)["'']') {
                $operationId = $matches[1].Trim()
            } elseif ($operationContext -match 'operationId\s*:\s*["'']([^"'']+)["'']') {
                $operationId = $matches[1].Trim()
            }
            
            # ============================================================================
            # Step 1.2.2.3: Extract Additional Metadata
            # ============================================================================
            
            # Extract @ApiTags
            $apiTags = @()
            if ($operationContext -match '@ApiTags\s*\(\s*\[([^\]]+)\]') {
                $tagsString = $matches[1]
                $tagsString -split ',' | ForEach-Object {
                    $tag = $_.Trim() -replace '["'']', ''
                    if ($tag) { $apiTags += $tag }
                }
            } elseif ($controller.apiTags.Count -gt 0) {
                $apiTags = $controller.apiTags
            }
            
            # Extract @Roles (RBAC)
            $roles = @()
            if ($operationContext -match '@Roles\s*\(\s*([^)]+)\)') {
                $rolesString = $matches[1]
                $rolesString -split ',' | ForEach-Object {
                    $role = $_.Trim() -replace '["'']', ''
                    if ($role) { $roles += $role }
                }
            }
            
            # Extract @UseGuards
            $guards = @()
            if ($operationContext -match '@UseGuards\s*\(\s*([^)]+)\)') {
                $guardsString = $matches[1]
                $guardsString -split ',' | ForEach-Object {
                    $guard = $_.Trim()
                    if ($guard) { $guards += $guard }
                }
            }
            
            # Extract @HttpCode if present
            $httpCode = $null
            if ($operationContext -match '@HttpCode\s*\(\s*(\d+)') {
                $httpCode = [int]$matches[1]
            }
            
            $allEndpoints += [PSCustomObject]@{
                operationId = $operationId
                path = $fullPath
                method = $method
                serviceHint = $controller.serviceHint
                sourceFile = $controller.path
                sourceType = "nestjs-controller"
                hasApiOperation = $null -ne $operationId
                apiTags = $apiTags
                roles = $roles
                guards = $guards
                httpCode = $httpCode
                normalized = $false  # Will be normalized in Step 1.2.2.4
            }
        }
        
        if ($Verbose -and $methodMatches.Count -gt 0) {
            Write-Host "  ✓ $($controller.path) - $($methodMatches.Count) endpoints" -ForegroundColor DarkGreen
        }
        
    } catch {
        $errorCount++
        if ($Verbose) {
            Write-Host "  ⚠️  Error processing $($controller.path): $($_.Exception.Message)" -ForegroundColor DarkYellow
        }
    }
}

Write-Host "  Processed $processedControllers controllers" -ForegroundColor Gray
Write-Host "  Extracted $($allEndpoints.Count) endpoints" -ForegroundColor Green

# ============================================================================
# Step 1.2.2.4: Normalize Endpoints
# ============================================================================

Write-Host ""
Write-Host "Step 1.2.2.4: Normalizing endpoints..." -ForegroundColor Yellow

$normalizedEndpoints = @()

foreach ($endpoint in $allEndpoints) {
    $normalizedPath = $endpoint.path
    
    # Remove trailing slashes (except root)
    if ($normalizedPath -ne '/' -and $normalizedPath.EndsWith('/')) {
        $normalizedPath = $normalizedPath.TrimEnd('/')
    }
    
    # Normalize parameter formats (:id → {id})
    $normalizedPath = $normalizedPath -replace ':(\w+)', '{$1}'
    
    # Convert to lowercase for comparison (but keep original for display)
    $normalizedPathLower = $normalizedPath.ToLowerInvariant()
    
    $normalizedEndpoints += [PSCustomObject]@{
        operationId = $endpoint.operationId
        path = $normalizedPath
        pathLower = $normalizedPathLower
        method = $endpoint.method
        serviceHint = $endpoint.serviceHint
        sourceFile = $endpoint.sourceFile
        sourceType = $endpoint.sourceType
        hasApiOperation = $endpoint.hasApiOperation
        apiTags = $endpoint.apiTags
        roles = $endpoint.roles
        guards = $endpoint.guards
        httpCode = $endpoint.httpCode
        normalized = $true
    }
}

# Remove duplicates (same path + method)
$uniqueEndpoints = @()
$seenKeys = @{}

foreach ($endpoint in $normalizedEndpoints) {
    $key = "$($endpoint.pathLower)|$($endpoint.method)"
    if (-not $seenKeys.ContainsKey($key)) {
        $seenKeys[$key] = $true
        $uniqueEndpoints += $endpoint
    }
}

Write-Host "  Normalized $($normalizedEndpoints.Count) endpoints" -ForegroundColor Gray
Write-Host "  Unique endpoints: $($uniqueEndpoints.Count)" -ForegroundColor Green

# ============================================================================
# Step 1.2.2.5: Generate Endpoints Report
# ============================================================================

Write-Host ""
Write-Host "Step 1.2.2.5: Generating endpoints report..." -ForegroundColor Yellow

# Statistics
$stats = @{
    totalEndpoints = $allEndpoints.Count
    normalizedEndpoints = $normalizedEndpoints.Count
    uniqueEndpoints = $uniqueEndpoints.Count
    endpointsWithOperationId = ($uniqueEndpoints | Where-Object { $_.hasApiOperation }).Count
    endpointsWithoutOperationId = ($uniqueEndpoints | Where-Object { -not $_.hasApiOperation }).Count
    byMethod = @{}
    byService = @{}
}

# Group by method
foreach ($endpoint in $uniqueEndpoints) {
    $method = $endpoint.method
    if (-not $stats.byMethod.ContainsKey($method)) {
        $stats.byMethod[$method] = 0
    }
    $stats.byMethod[$method]++
}

# Group by service
foreach ($endpoint in $uniqueEndpoints) {
    $service = $endpoint.serviceHint
    if (-not $stats.byService.ContainsKey($service)) {
        $stats.byService[$service] = @()
    }
    $stats.byService[$service] += $endpoint
}

# Generate report
$reportData = @{
    generatedAt = (Get-Date).ToUniversalTime().ToString("o")
    repoRoot = $RepoRoot
    statistics = $stats
    endpoints = @($uniqueEndpoints)
    byService = $stats.byService
}

# Save report
try {
    $reportJson = ($reportData | ConvertTo-Json -Depth 10)
    [System.IO.File]::WriteAllText($EndpointsReport, $reportJson, [System.Text.Encoding]::UTF8)
    Write-Host "  ✓ Saved endpoints report: $(Split-Path $EndpointsReport -Leaf)" -ForegroundColor Green
} catch {
    Write-Host "  ❌ Error saving report: $_" -ForegroundColor Red
    exit 1
}

# ============================================================================
# Summary
# ============================================================================

Write-Host ""
Write-Host "=== Summary ===" -ForegroundColor Cyan
Write-Host "Total endpoints extracted: $($allEndpoints.Count)" -ForegroundColor White
Write-Host "Unique endpoints: $($uniqueEndpoints.Count)" -ForegroundColor White
Write-Host "Endpoints with operationId: $($stats.endpointsWithOperationId)" -ForegroundColor White
Write-Host "Endpoints without operationId: $($stats.endpointsWithoutOperationId)" -ForegroundColor White
Write-Host "Services: $($stats.byService.Keys.Count)" -ForegroundColor White
Write-Host ""
Write-Host "✅ Task 1.2.2 completed!" -ForegroundColor Green

