# Task 1.3.2: Discover Web App API Calls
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

Write-Host "=== Task 1.3.2: Discover Web App API Calls ===" -ForegroundColor Cyan
Write-Host ""

# ============================================================================
# Step 1: Find Web App Files
# ============================================================================

Write-Host "Step 1: Finding web app files..." -ForegroundColor Yellow

$patterns = @("*api*.ts", "*api*.tsx", "*client*.ts", "*client*.tsx", "*service*.ts", "*service*.tsx", "*http*.ts", "*http*.tsx", "route.ts", "route.tsx")
$excludeDirs = @("node_modules", ".git", "dist", "build", ".next", "coverage", "tmp", "temp", "__tests__", "__mocks__", ".turbo")

$webFiles = @()

# Search in web/** directories
$webDirs = @("web")
foreach ($webDir in $webDirs) {
    $webPath = Join-Path $RepoRoot $webDir
    if (Test-Path $webPath) {
        foreach ($pattern in $patterns) {
            Get-ChildItem -Path $webPath -Recurse -Include $pattern -ErrorAction SilentlyContinue | 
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
                    # Determine surface type
                    $surface = "web-client"
                    $hubName = $null
                    
                    if ($_.FullName -like "*\dashboards\*") {
                        # Extract hub name from path
                        if ($_.FullName -match '\\dashboards\\(\w+)\\') {
                            $hubName = $matches[1]
                            $surface = "dash-$hubName"
                        } else {
                            $surface = "dash-unknown"
                        }
                    } elseif ($_.Name -eq "route.ts" -or $_.Name -eq "route.tsx") {
                        $surface = "web-api-route"
                    } elseif ($_.FullName -like "*\app\*" -or $_.FullName -like "*\pages\*") {
                        # Check if server-side
                        try {
                            $content = Get-Content $_.FullName -Raw -ErrorAction Stop
                            if ($content -match "(getServerSideProps|getStaticProps|export\s+(async\s+)?function\s+(GET|POST|PUT|DELETE|PATCH))") {
                                $surface = "web-server"
                            }
                        } catch {
                            # Default to client
                        }
                    }
                    
                    $webFiles += [PSCustomObject]@{
                        Path = $_.FullName.Replace($RepoRoot, "").TrimStart('\')
                        Name = $_.Name
                        Extension = $_.Extension
                        Surface = $surface
                        HubName = $hubName
                    }
                }
        }
    }
}

# Remove duplicates
$webFiles = $webFiles | Sort-Object Path -Unique

Write-Host "  ✅ Found $($webFiles.Count) web app files" -ForegroundColor Green

# ============================================================================
# Step 2-5: Extract API Calls
# ============================================================================

Write-Host ""
Write-Host "Step 2-5: Extracting API calls..." -ForegroundColor Yellow

$allApiCalls = @()

foreach ($file in $webFiles) {
    $filePath = Join-Path $RepoRoot $file.Path
    if (-not (Test-Path $filePath)) { continue }
    
    try {
        $content = Get-Content $filePath -Raw -ErrorAction Stop
        
        # Extract SDK client calls
        $sdkClientPattern = '(\w+Client)\.(\w+_\w+)\s*\('
        $sdkMatches = [regex]::Matches($content, $sdkClientPattern)
        foreach ($match in $sdkMatches) {
            $clientName = $match.Groups[1].Value
            $operationId = $match.Groups[2].Value
            
            $serviceHint = "UNKNOWN"
            if ($clientName -match '^(\w+)Client$') {
                $serviceHint = $matches[1].ToUpperInvariant()
            }
            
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
                surface = $file.Surface
                sourceFile = $file.Path
                serviceHint = $serviceHint
                operationId = $operationId
                hubName = $file.HubName
            }
        }
        
        # Extract Next.js API route handlers
        if ($file.Name -eq "route.ts" -or $file.Name -eq "route.tsx") {
            $routePattern = 'export\s+(async\s+)?function\s+(GET|POST|PUT|DELETE|PATCH|HEAD|OPTIONS)'
            $routeMatches = [regex]::Matches($content, $routePattern)
            foreach ($match in $routeMatches) {
                $method = $match.Groups[2].Value
                
                # Extract route path from file path
                $routePath = $file.Path
                $routePath = $routePath -replace '\\route\.tsx?$', ''
                $routePath = $routePath -replace '\\', '/'
                if (-not $routePath.StartsWith('/')) {
                    $routePath = "/$routePath"
                }
                
                $allApiCalls += [PSCustomObject]@{
                    type = "api-route"
                    url = "UNKNOWN"
                    path = $routePath
                    method = $method
                    surface = $file.Surface
                    sourceFile = $file.Path
                    serviceHint = "UNKNOWN"
                    operationId = $null
                    hubName = $file.HubName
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
                    path = "UNKNOWN"
                    method = "UNKNOWN"
                    surface = $file.Surface
                    sourceFile = $file.Path
                    serviceHint = "UNKNOWN"
                    operationId = $null
                    hubName = $file.HubName
                }
            }
        }
        
        # Extract apiClient calls
        $apiClientPattern = 'apiClient\.(get|post|put|delete|patch)\s*\(\s*["'']([^"'']+?)["'']'
        $apiClientMatches = [regex]::Matches($content, $apiClientPattern)
        foreach ($match in $apiClientMatches) {
            $method = $match.Groups[1].Value.ToUpperInvariant()
            $url = $match.Groups[2].Value
            if ($url) {
                $allApiCalls += [PSCustomObject]@{
                    type = "api-client"
                    url = $url
                    path = "UNKNOWN"
                    method = $method
                    surface = $file.Surface
                    sourceFile = $file.Path
                    serviceHint = "UNKNOWN"
                    operationId = $null
                    hubName = $file.HubName
                }
            }
        }
        
        # Extract React Query / SWR calls
        $reactQueryPattern = '(?:useQuery|useMutation|useSWR)\s*\(\s*["'']([^"'']+?)["'']'
        $reactQueryMatches = [regex]::Matches($content, $reactQueryPattern)
        foreach ($match in $reactQueryMatches) {
            $url = $match.Groups[1].Value
            if ($url) {
                $allApiCalls += [PSCustomObject]@{
                    type = "react-query"
                    url = $url
                    path = "UNKNOWN"
                    method = "GET"
                    surface = $file.Surface
                    sourceFile = $file.Path
                    serviceHint = "UNKNOWN"
                    operationId = $null
                    hubName = $file.HubName
                }
            }
        }
        
    } catch {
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
        surface = $call.surface
        sourceFile = $call.sourceFile
        serviceHint = $serviceHint
        operationId = $call.operationId
        hubName = $call.hubName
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
$bySurface = @{}
$byMethod = @{}
$byService = @{}
$byType = @{}
$byHub = @{}

foreach ($call in $normalizedCalls) {
    # By surface
    if (-not $bySurface.ContainsKey($call.surface)) {
        $bySurface[$call.surface] = 0
    }
    $bySurface[$call.surface]++
    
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
    
    # By hub
    if ($call.hubName) {
        if (-not $byHub.ContainsKey($call.hubName)) {
            $byHub[$call.hubName] = 0
        }
        $byHub[$call.hubName]++
    }
}

$report = @{
    repoRoot = $RepoRoot
    generatedAt = (Get-Date).ToUniversalTime().ToString("o")
    statistics = @{
        totalApiCalls = $normalizedCalls.Count
        totalFiles = $webFiles.Count
        bySurface = $bySurface
        byMethod = $byMethod
        byService = $byService
        byType = $byType
        byHub = $byHub
    }
    files = $webFiles
    apiCalls = $normalizedCalls
}

$reportPath = Join-Path $OutputDir "web-api-calls-discovery.json"
$report | ConvertTo-Json -Depth 10 | Out-File -FilePath $reportPath -Encoding UTF8

Write-Host "  ✅ Report saved: web-api-calls-discovery.json" -ForegroundColor Green
Write-Host ""
Write-Host "✅ Task 1.3.2 completed successfully" -ForegroundColor Green
Write-Host "  - Total API calls: $($normalizedCalls.Count)" -ForegroundColor White
Write-Host "  - Total files: $($webFiles.Count)" -ForegroundColor White

