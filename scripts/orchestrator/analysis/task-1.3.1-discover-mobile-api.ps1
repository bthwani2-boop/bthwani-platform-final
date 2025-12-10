# Task 1.3.1: Discover Mobile App API Calls
# APPLY MODE - Direct execution

param(
    [string]$RepoRoot = (Get-Location).Path
)

$ErrorActionPreference = "Stop"

# Paths
$OutputDir = Join-Path $RepoRoot "registry\orchestrator\reports"
$SSOTDir = Join-Path $RepoRoot "registry\master"
$SSOTIndexPath = Join-Path $RepoRoot "registry\SSOT_INDEX.json"

# Ensure directories exist
if (-not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Path $OutputDir -Force | Out-Null
}

Write-Host "=== Task 1.3.1: Discover Mobile App API Calls ===" -ForegroundColor Cyan
Write-Host ""

# ============================================================================
# Step 1: Find Mobile App Files
# ============================================================================

Write-Host "Step 1: Finding mobile app files..." -ForegroundColor Yellow

$mobileApps = @("app-user", "app-partner", "app-captain", "app-field")
$patterns = @("*api*.ts", "*api*.tsx", "*client*.ts", "*client*.tsx", "*service*.ts", "*service*.tsx", "*http*.ts", "*http*.tsx", "*request*.ts", "*request*.tsx")
$excludeDirs = @("node_modules", ".git", "dist", "build", ".next", "coverage", "tmp", "temp", "__tests__", "__mocks__")

$mobileFiles = @()
foreach ($app in $mobileApps) {
    $appPath = Join-Path $RepoRoot "apps\$app"
    if (Test-Path $appPath) {
        foreach ($pattern in $patterns) {
            Get-ChildItem -Path $appPath -Recurse -Include $pattern -ErrorAction SilentlyContinue | 
                Where-Object { 
                    $relativePath = $_.FullName.Replace($RepoRoot, "").TrimStart('\')
                    $exclude = $false
                    foreach ($excludeDir in $excludeDirs) {
                        if ($relativePath -like "*\$excludeDir\*" -or $relativePath -like "$excludeDir\*") {
                            $exclude = $true
                            break
                        }
                    }
                    -not $exclude
                } |
                ForEach-Object {
                    $mobileFiles += [PSCustomObject]@{
                        App = $app
                        Path = $_.FullName.Replace($RepoRoot, "").TrimStart('\')
                        Name = $_.Name
                        Extension = $_.Extension
                    }
                }
        }
    }
}

# Remove duplicates
$mobileFiles = $mobileFiles | Sort-Object Path -Unique

Write-Host "  ✅ Found $($mobileFiles.Count) mobile app files" -ForegroundColor Green

# ============================================================================
# Step 2-5: Extract API Calls
# ============================================================================

Write-Host ""
Write-Host "Step 2-5: Extracting API calls..." -ForegroundColor Yellow

$allApiCalls = @()

foreach ($file in $mobileFiles) {
    $filePath = Join-Path $RepoRoot $file.Path
    if (-not (Test-Path $filePath)) { continue }
    
    try {
        $content = Get-Content $filePath -Raw -ErrorAction Stop
        
        # Extract SDK client calls (dshClient.dsh_orders_list, amnClient.amn_trips_get, etc.)
        $sdkClientPattern = '(\w+Client)\.(\w+_\w+)\s*\('
        $sdkMatches = [regex]::Matches($content, $sdkClientPattern)
        foreach ($match in $sdkMatches) {
            $clientName = $match.Groups[1].Value
            $operationId = $match.Groups[2].Value
            
            # Extract service from client name (dshClient -> DSH, amnClient -> AMN)
            $serviceHint = "UNKNOWN"
            if ($clientName -match '^(\w+)Client$') {
                $serviceHint = $matches[1].ToUpperInvariant()
            }
            
            # Infer HTTP method from operationId pattern
            $method = "GET"
            if ($operationId -match '_(create|post|add|send|submit)') { $method = "POST" }
            elseif ($operationId -match '_(update|put|patch|edit|modify)') { $method = "PUT" }
            elseif ($operationId -match '_(delete|remove|cancel)') { $method = "DELETE" }
            elseif ($operationId -match '_(patch|partial)') { $method = "PATCH" }
            
            $allApiCalls += [PSCustomObject]@{
                type = "sdk-client"
                url = "UNKNOWN"
                path = "UNKNOWN"
                method = $method
                app = $file.App
                sourceFile = $file.Path
                serviceHint = $serviceHint
                operationId = $operationId
            }
        }
        
        # Extract API_ENDPOINTS usage
        $endpointsPattern = 'API_ENDPOINTS\.(\w+)\.(\w+)'
        $endpointsMatches = [regex]::Matches($content, $endpointsPattern)
        foreach ($match in $endpointsMatches) {
            $service = $match.Groups[1].Value
            $endpoint = $match.Groups[2].Value
            
            $allApiCalls += [PSCustomObject]@{
                type = "api-endpoints"
                url = "UNKNOWN"
                path = "UNKNOWN"
                method = "UNKNOWN"
                app = $file.App
                sourceFile = $file.Path
                serviceHint = $service.ToUpperInvariant()
                operationId = "$($service)_$endpoint"
            }
        }
        
        # Extract apiClient method calls (apiClient.get, apiClient.post, etc.)
        $apiClientPattern = 'apiClient\.(get|post|put|delete|patch)\s*\(\s*["'']([^"'']+?)["'']'
        $apiClientMatches = [regex]::Matches($content, $apiClientPattern)
        foreach ($match in $apiClientMatches) {
            $method = $match.Groups[1].Value.ToUpperInvariant()
            $url = $match.Groups[2].Value
            if ($url) {
                $allApiCalls += [PSCustomObject]@{
                    type = "api-client"
                    url = $url
                    method = $method
                    app = $file.App
                    sourceFile = $file.Path
                    serviceHint = "UNKNOWN"
                    operationId = $null
                }
            }
        }
        
        # Extract fetch calls
        $fetchPattern = 'fetch\s*\(\s*["'']([^"'']+?)["'']'
        $fetchMatches = [regex]::Matches($content, $fetchPattern)
        foreach ($match in $fetchMatches) {
            $url = $match.Groups[1].Value
            if ($url -and $url -notmatch '^\s*$') {
                $allApiCalls += [PSCustomObject]@{
                    type = "fetch"
                    url = $url
                    method = "UNKNOWN"
                    app = $file.App
                    sourceFile = $file.Path
                    serviceHint = "UNKNOWN"
                    operationId = $null
                }
            }
        }
        
    } catch {
        # Skip files that can't be read
        continue
    }
}

Write-Host "  ✅ Extracted $($allApiCalls.Count) API calls" -ForegroundColor Green

# ============================================================================
# Step 6: Normalize API Calls
# ============================================================================

Write-Host ""
Write-Host "Step 6: Normalizing API calls..." -ForegroundColor Yellow

$normalizedCalls = @()

foreach ($call in $allApiCalls) {
    $url = $call.url
    $path = $call.path
    
    # For SDK client calls, path is UNKNOWN but we have operationId
    if ($path -eq "UNKNOWN" -and $call.operationId) {
        # Try to infer path from operationId (e.g., dsh_orders_list -> /dsh/orders)
        $opId = $call.operationId
        if ($opId -match '^(\w+)_(\w+)') {
            $service = $matches[1].ToUpperInvariant()
            $resource = $matches[2]
            $path = "/$($service.ToLowerInvariant())/$($resource.ToLowerInvariant())"
        }
    }
    
    # For API_ENDPOINTS, try to extract from constants file
    if ($path -eq "UNKNOWN" -and $call.type -eq "api-endpoints") {
        $path = "/$($call.serviceHint.ToLowerInvariant())"
    }
    
    # Extract path from URL if available
    if ($url -ne "UNKNOWN" -and $path -eq "UNKNOWN") {
        if ($url -match 'https?://[^/]+(/.+)') {
            $path = $matches[1]
        } elseif ($url -match '^/') {
            $path = $url
        }
    }
    
    # Normalize path
    if ($path -ne "UNKNOWN") {
        # Remove query params and fragments
        $path = $path -replace '\?.*$', ''
        $path = $path -replace '#.*$', ''
        
        # Normalize parameter formats
        $path = $path -replace ':(\w+)', '{$1}'
        
        # Remove trailing slashes (except root)
        if ($path -ne '/' -and $path.EndsWith('/')) {
            $path = $path.TrimEnd('/')
        }
    }
    
    # Extract service hint from path if not already set
    if ($call.serviceHint -eq "UNKNOWN" -and $path -ne "UNKNOWN") {
        if ($path -match '^/(api/)?(\w+)') {
            $serviceHint = $matches[2].ToUpperInvariant()
        } else {
            $serviceHint = "UNKNOWN"
        }
    } else {
        $serviceHint = $call.serviceHint
    }
    
    $normalizedCalls += [PSCustomObject]@{
        type = $call.type
        url = $url
        path = $path
        pathLower = if ($path -ne "UNKNOWN") { $path.ToLowerInvariant() } else { "UNKNOWN" }
        method = $call.method
        app = $call.app
        sourceFile = $call.sourceFile
        serviceHint = $serviceHint
        operationId = $call.operationId
        normalized = $true
    }
}

Write-Host "  ✅ Normalized $($normalizedCalls.Count) API calls" -ForegroundColor Green

# ============================================================================
# Step 7: Generate Report
# ============================================================================

Write-Host ""
Write-Host "Step 7: Generating report..." -ForegroundColor Yellow

# Statistics
$byApp = @{}
$byMethod = @{}
$byService = @{}
$byType = @{}

foreach ($call in $normalizedCalls) {
    # By app
    if (-not $byApp.ContainsKey($call.app)) {
        $byApp[$call.app] = 0
    }
    $byApp[$call.app]++
    
    # By method
    if (-not $byMethod.ContainsKey($call.method)) {
        $byMethod[$call.method] = 0
    }
    $byMethod[$call.method]++
    
    # By service
    if (-not $byService.ContainsKey($call.serviceHint)) {
        $byService[$call.serviceHint] = 0
    }
    $byService[$call.serviceHint]++
    
    # By type
    if (-not $byType.ContainsKey($call.type)) {
        $byType[$call.type] = 0
    }
    $byType[$call.type]++
}

$report = @{
    repoRoot = $RepoRoot
    generatedAt = (Get-Date).ToUniversalTime().ToString("o")
    statistics = @{
        totalApiCalls = $normalizedCalls.Count
        totalFiles = $mobileFiles.Count
        byApp = $byApp
        byMethod = $byMethod
        byService = $byService
        byType = $byType
    }
    files = $mobileFiles
    apiCalls = $normalizedCalls
}

$reportPath = Join-Path $OutputDir "mobile-api-calls-discovery.json"
$report | ConvertTo-Json -Depth 10 | Out-File -FilePath $reportPath -Encoding UTF8

Write-Host "  ✅ Report saved: mobile-api-calls-discovery.json" -ForegroundColor Green
Write-Host ""
Write-Host "✅ Task 1.3.1 completed successfully" -ForegroundColor Green
Write-Host "  - Total API calls: $($normalizedCalls.Count)" -ForegroundColor White
Write-Host "  - Total files: $($mobileFiles.Count)" -ForegroundColor White
