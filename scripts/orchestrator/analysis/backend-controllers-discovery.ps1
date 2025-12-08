# ======================================================
# Backend Controllers Discovery - Task 1.2.1 & 1.2.2
# ======================================================
# Task 1.2.1: Scan All NestJS Controllers
# Task 1.2.2: Extract Backend Endpoints
# ======================================================

function Invoke-BackendControllersDiscovery {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$ReportsDir
    )
    
    if (-not $ReportsDir) {
        $ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports"
    }
    
    if (-not (Test-Path $ReportsDir)) {
        New-Item -ItemType Directory -Path $ReportsDir -Force | Out-Null
    }
    
    Write-Host "=== Backend Controllers Discovery ===" -ForegroundColor Cyan
    Write-Host "Task 1.2.1: Scan All NestJS Controllers" -ForegroundColor Yellow
    Write-Host "Task 1.2.2: Extract Backend Endpoints" -ForegroundColor Yellow
    
    # ======================================================
    # Task 1.2.1: Scan All NestJS Controllers
    # ======================================================
    
    Write-Host "`n[Task 1.2.1] Starting controller discovery..." -ForegroundColor Cyan
    
    # Step 1: Load from FILE_INVENTORY_COMPLETE.json
    $inventoryPath = Join-Path $RepoRoot "registry" "FILE_INVENTORY_COMPLETE.json"
    $controllerFiles = @()
    
    if (Test-Path $inventoryPath) {
        Write-Host "  Loading from FILE_INVENTORY_COMPLETE.json..." -ForegroundColor Gray
        try {
            $inventoryData = Get-Content $inventoryPath -Raw | ConvertFrom-Json
            $allFiles = @()
            if ($inventoryData.files) {
                $allFiles = $inventoryData.files
            } elseif ($inventoryData -is [Array]) {
                $allFiles = $inventoryData
            } else {
                $inventoryData.PSObject.Properties | ForEach-Object {
                    if ($_.Name -eq 'files' -and $_.Value -is [Array]) {
                        $allFiles = $_.Value
                    }
                }
            }
            
            # Filter controller files
            $controllerFiles = $allFiles | Where-Object {
                $filePath = if ($_.PSObject.Properties.Name -contains 'path') { $_.path } elseif ($_.PSObject.Properties.Name -contains 'filePath') { $_.filePath } else { $_ }
                $filePath -match '\.controller\.ts$' -and $filePath -notmatch '\.spec\.ts$' -and $filePath -notmatch '\.test\.ts$' -and $filePath -notmatch '__tests__' -and $filePath -notmatch 'node_modules' -and $filePath -notmatch 'dist'
            }
            
            Write-Host "  Found $($controllerFiles.Count) controller files in inventory" -ForegroundColor Gray
        } catch {
            Write-Warning "  Failed to load inventory: $_"
        }
    }
    
    # Step 2: Filesystem cross-check
    Write-Host "  Performing filesystem cross-check..." -ForegroundColor Gray
    $fsControllerFiles = @()
    
    $searchPaths = @(
        (Join-Path $RepoRoot "services" "*" "interfaces" "controllers" "*.controller.ts"),
        (Join-Path $RepoRoot "services" "*" "src" "*" "*.controller.ts"),
        (Join-Path $RepoRoot "services" "*" "src" "*" "controllers" "*.ts"),
        # Central modules (as per specification)
        (Join-Path $RepoRoot "src" "modules" "*" "controllers" "*.controller.ts"),
        (Join-Path $RepoRoot "src" "modules" "*" "*" "*.controller.ts"),
        (Join-Path $RepoRoot "src" "core" "*" "*.controller.ts"),
        (Join-Path $RepoRoot "src" "shared" "*" "*.controller.ts"),
        (Join-Path $RepoRoot "src" "config" "*" "*.controller.ts")
    )
    
    foreach ($pattern in $searchPaths) {
        $found = Get-ChildItem -Path $pattern -Recurse -ErrorAction SilentlyContinue | Where-Object {
            $_.FullName -notmatch '\.spec\.ts$' -and $_.FullName -notmatch '\.test\.ts$' -and $_.FullName -notmatch '__tests__' -and $_.FullName -notmatch 'node_modules' -and $_.FullName -notmatch 'dist'
        }
        $fsControllerFiles += $found
    }
    
    # Also search for files containing @Controller decorator in services and central modules
    $searchDirs = @(
        (Join-Path $RepoRoot "services"),
        (Join-Path $RepoRoot "src")
    )
    
    $allTsFiles = @()
    foreach ($searchDir in $searchDirs) {
        if (Test-Path $searchDir) {
            $found = Get-ChildItem -Path $searchDir -Filter "*.ts" -Recurse -ErrorAction SilentlyContinue | Where-Object {
                $_.FullName -notmatch '\.spec\.ts$' -and $_.FullName -notmatch '\.test\.ts$' -and $_.FullName -notmatch '__tests__' -and $_.FullName -notmatch 'node_modules' -and $_.FullName -notmatch 'dist'
            }
            $allTsFiles += $found
        }
    }
    
    foreach ($tsFile in $allTsFiles) {
        try {
            $content = Get-Content $tsFile.FullName -Raw -ErrorAction SilentlyContinue
            if ($content -and $content -match '@Controller\s*\(') {
                if ($fsControllerFiles -notcontains $tsFile) {
                    $fsControllerFiles += $tsFile
                }
            }
        } catch {
            # Skip files that can't be read
        }
    }
    
    # Merge and deduplicate
    $allControllerFiles = @()
    $seenPaths = @{}
    
    foreach ($file in $controllerFiles) {
        $filePath = if ($file.PSObject.Properties.Name -contains 'path') { $file.path } elseif ($file.PSObject.Properties.Name -contains 'filePath') { $file.filePath } else { $file }
        $fullPath = if ([System.IO.Path]::IsPathRooted($filePath)) { $filePath } else { Join-Path $RepoRoot $filePath }
        $normalizedPath = $fullPath.Replace('\', '/').ToLower()
        if (-not $seenPaths.ContainsKey($normalizedPath)) {
            $allControllerFiles += [PSCustomObject]@{ FilePath = $fullPath; Source = "inventory" }
            $seenPaths[$normalizedPath] = $true
        }
    }
    
    foreach ($file in $fsControllerFiles) {
        $normalizedPath = $file.FullName.Replace('\', '/').ToLower()
        if (-not $seenPaths.ContainsKey($normalizedPath)) {
            $allControllerFiles += [PSCustomObject]@{ FilePath = $file.FullName; Source = "filesystem" }
            $seenPaths[$normalizedPath] = $true
        }
    }
    
    Write-Host "  Total unique controller files: $($allControllerFiles.Count)" -ForegroundColor Green
    
    # Step 3: Process each controller file
    Write-Host "  Processing controller files..." -ForegroundColor Gray
    $controllers = @()
    
    foreach ($fileInfo in $allControllerFiles) {
        $filePath = $fileInfo.FilePath
        $relativePath = $filePath.Replace($RepoRoot, '').TrimStart('\', '/')
        
        try {
            $content = Get-Content $filePath -Raw -ErrorAction Stop
            
            # Extract service code from path (IMPROVED LOGIC)
            $serviceCode = $null
            # Priority 1: From file path (most reliable)
            if ($relativePath -match 'services[/\\]srv-(\w+)') {
                $serviceCode = "srv-$($Matches[1])"
            } elseif ($relativePath -match 'services[/\\](\w+)') {
                $serviceCode = "srv-$($Matches[1])"
            } elseif ($relativePath -match 'src[/\\]modules[/\\](\w+)') {
                # Central modules - map to appropriate service code
                $moduleName = $Matches[1]
                # Map common module names to service codes
                if ($moduleName -eq "field") {
                    $serviceCode = "srv-field"
                } elseif ($moduleName -eq "partner") {
                    $serviceCode = "srv-partner"
                } elseif ($moduleName -eq "captain") {
                    $serviceCode = "srv-captain"
                } elseif ($moduleName -eq "controlplane") {
                    $serviceCode = "srv-controlplane"
                } elseif ($moduleName -eq "heatmap") {
                    $serviceCode = "srv-knz"  # Heatmap is typically part of KNZ
                } else {
                    $serviceCode = "srv-$moduleName"
                }
            } elseif ($relativePath -match 'src[/\\](core|shared|config)') {
                # Core/shared/config modules - typically part of controlplane or central
                $moduleType = $Matches[1]
                if ($moduleType -eq "controlplane" -or $relativePath -match 'controlplane') {
                    $serviceCode = "srv-controlplane"
                } else {
                    $serviceCode = "srv-core"  # Generic for core modules
                }
            }
            
            # Priority 2: From controller path if not found
            if (-not $serviceCode -and $content -match '@Controller\s*\([''"]([^''"]+)[''"]\)') {
                $controllerPath = $Matches[1]
                if ($controllerPath -match '/api/(\w+)') {
                    $serviceName = $Matches[1]
                    # Map service names
                    if ($serviceName -eq "dsh" -or $serviceName -eq "dls") {
                        $serviceCode = "srv-dsh"
                    } elseif ($serviceName -eq "control-plane") {
                        $serviceCode = "srv-controlplane"
                    } else {
                        $serviceCode = "srv-$serviceName"
                    }
                } elseif ($controllerPath -match '^/(\w+)/') {
                    $serviceName = $Matches[1]
                    if ($serviceName -eq "dsh" -or $serviceName -eq "dls") {
                        $serviceCode = "srv-dsh"
                    } elseif ($serviceName -eq "control-plane") {
                        $serviceCode = "srv-controlplane"
                    } else {
                        $serviceCode = "srv-$serviceName"
                    }
                }
            }
            
            # Priority 3: From class name if not found
            if (-not $serviceCode -and $content -match 'export\s+class\s+(\w+Controller)') {
                $className = $Matches[1]
                # Extract service prefix from class name (e.g., DshRewardsController -> srv-dsh)
                if ($className -match '^(\w+)') {
                    $prefix = $Matches[1].ToLower()
                    # Map common prefixes
                    if ($prefix -match '^(dsh|dls)') {
                        $serviceCode = "srv-dsh"
                    } elseif ($prefix -eq "wlt") {
                        $serviceCode = "srv-wlt"
                    } elseif ($prefix -eq "amn") {
                        $serviceCode = "srv-amn"
                    } elseif ($prefix -eq "fin") {
                        $serviceCode = "srv-fin"
                    } elseif ($prefix -eq "esf") {
                        $serviceCode = "srv-esf"
                    } elseif ($prefix -eq "knz") {
                        $serviceCode = "srv-knz"
                    } elseif ($prefix -eq "kwd") {
                        $serviceCode = "srv-kwd"
                    } elseif ($prefix -eq "mrf") {
                        $serviceCode = "srv-mrf"
                    } elseif ($prefix -eq "snd") {
                        $serviceCode = "srv-snd"
                    } elseif ($prefix -eq "hr") {
                        $serviceCode = "srv-hr"
                    } elseif ($prefix -eq "assets") {
                        $serviceCode = "srv-assets"
                    } elseif ($prefix -eq "controlplane") {
                        $serviceCode = "srv-controlplane"
                    }
                }
            }
            
            # Extract @Controller decorator
            $controllerPath = $null
            if ($content -match '@Controller\s*\([''"]([^''"]+)[''"]\)') {
                $controllerPath = $Matches[1]
            } elseif ($content -match '@Controller\s*\(\s*\)') {
                $controllerPath = ""
            }
            
            # Extract class name
            $className = $null
            if ($content -match 'export\s+class\s+(\w+Controller)') {
                $className = $Matches[1]
            }
            
            # Extract @ApiTags
            $apiTags = @()
            if ($content -match '@ApiTags\s*\(([^)]+)\)') {
                $tagsContent = $Matches[1]
                $tagsContent -split ',' | ForEach-Object {
                    $tag = $_.Trim().Trim("'", '"')
                    if ($tag) { $apiTags += $tag }
                }
            }
            
            # Extract guards
            $guards = @()
            if ($content -match '@UseGuards\s*\(([^)]+)\)') {
                $guardsContent = $Matches[1]
                $guardsContent -split ',' | ForEach-Object {
                    $guard = $_.Trim()
                    if ($guard) { $guards += $guard }
                }
            }
            
            # Extract DTOs (from imports)
            $dtos = @()
            $dtoMatches = [regex]::Matches($content, 'from\s+[''"]([^''"]+dto[^''"]*)[''"]', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
            foreach ($match in $dtoMatches) {
                $dtoPath = $match.Groups[1].Value
                $dtos += $dtoPath
            }
            
            # Get file metadata
            $fileInfoObj = Get-Item $filePath -ErrorAction SilentlyContinue
            $fileSize = if ($fileInfoObj) { $fileInfoObj.Length } else { 0 }
            $lastModified = if ($fileInfoObj) { $fileInfoObj.LastWriteTime.ToString("o") } else { (Get-Date).ToString("o") }
            
            $controller = [PSCustomObject]@{
                filePath = $relativePath
                fileName = Split-Path $filePath -Leaf
                serviceCode = $serviceCode
                className = $className
                controllerPath = $controllerPath
                apiTags = $apiTags
                guards = $guards
                dtos = $dtos
                sizeBytes = $fileSize
                lastModified = $lastModified
                source = $fileInfo.Source
            }
            
            $controllers += $controller
        } catch {
            Write-Warning "  Failed to process controller: $relativePath - $_"
        }
    }
    
    Write-Host "  Discovered $($controllers.Count) controllers" -ForegroundColor Green
    
    # Save discovery report
    $discoveryReport = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalControllers = $controllers.Count
        controllers = $controllers
    }
    
    $discoveryPath = Join-Path $ReportsDir "backend-controllers-discovery.json"
    $discoveryReport | ConvertTo-Json -Depth 10 | Out-File $discoveryPath -Encoding UTF8
    Write-Host "  Discovery report saved to: $discoveryPath" -ForegroundColor Green
    
    # ======================================================
    # Task 1.2.2: Extract Backend Endpoints
    # ======================================================
    
    Write-Host "`n[Task 1.2.2] Extracting backend endpoints..." -ForegroundColor Cyan
    
    $endpoints = @()
    $httpMethods = @('Get', 'Post', 'Put', 'Delete', 'Patch', 'Options', 'Head', 'All')
    
    foreach ($controller in $controllers) {
        $filePath = Join-Path $RepoRoot $controller.filePath
        
        if (-not (Test-Path $filePath)) {
            continue
        }
        
        try {
            $content = Get-Content $filePath -Raw -ErrorAction Stop
            $basePath = $controller.controllerPath
            
            # Extract all HTTP method decorators with their paths
            foreach ($method in $httpMethods) {
                # Pattern: @Get('path') or @Get("path") or @Get() or @Get
                $pattern = "@$method\s*\(?\s*['""]?([^'""\\)]*?)['""]?\)?"
                $matches = [regex]::Matches($content, $pattern, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
                
                foreach ($match in $matches) {
                    $methodPath = $match.Groups[1].Value.Trim()
                    
                    # Find the function name below this decorator
                    $matchIndex = $match.Index
                    $afterMatch = $content.Substring($matchIndex)
                    
                    # Look for function definition after decorators
                    $functionMatch = [regex]::Match($afterMatch, '(?:async\s+)?(\w+)\s*\([^)]*\)\s*:', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
                    $functionName = if ($functionMatch.Success) { $functionMatch.Groups[1].Value } else { $null }
                    
                    # Build full path
                    $fullPath = if ($basePath) {
                        if ($methodPath) {
                            if ($basePath.EndsWith('/') -or $methodPath.StartsWith('/')) {
                                "$basePath$methodPath"
                            } else {
                                "$basePath/$methodPath"
                            }
                        } else {
                            $basePath
                        }
                    } else {
                        if ($methodPath) { $methodPath } else { "/" }
                    }
                    
                    # Normalize path
                    $fullPath = $fullPath -replace '//+', '/'
                    if (-not $fullPath.StartsWith('/')) {
                        $fullPath = "/$fullPath"
                    }
                    if ($fullPath -ne '/' -and $fullPath.EndsWith('/')) {
                        $fullPath = $fullPath.TrimEnd('/')
                    }
                    
                    # Extract parameters
                    $parameters = @{
                        path = @()
                        query = @()
                        body = @()
                        header = @()
                    }
                    
                    # Extract @Param
                    $paramMatches = [regex]::Matches($afterMatch, '@Param\s*\([''"]([^''"]+)[''"]\)', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
                    foreach ($paramMatch in $paramMatches) {
                        $parameters.path += $paramMatch.Groups[1].Value
                    }
                    
                    # Extract @Query
                    $queryMatches = [regex]::Matches($afterMatch, '@Query\s*\([''"]([^''"]+)[''"]\)', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
                    foreach ($queryMatch in $queryMatches) {
                        $parameters.query += $queryMatch.Groups[1].Value
                    }
                    
                    # Extract @Body
                    $bodyMatches = [regex]::Matches($afterMatch, '@Body\s*\(?([^)]*)\)?\s*(\w+):', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
                    foreach ($bodyMatch in $bodyMatches) {
                        $dtoName = $bodyMatch.Groups[2].Value
                        $parameters.body += $dtoName
                    }
                    
                    # Extract @Headers
                    $headerMatches = [regex]::Matches($afterMatch, '@Headers\s*\([''"]([^''"]+)[''"]\)', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
                    foreach ($headerMatch in $headerMatches) {
                        $parameters.header += $headerMatch.Groups[1].Value
                    }
                    
                    # Extract @ApiOperation
                    $operationId = $null
                    $summary = $null
                    $operationMatch = [regex]::Match($afterMatch, '@ApiOperation\s*\(\s*\{([^}]+)\}', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
                    if ($operationMatch.Success) {
                        $operationContent = $operationMatch.Groups[1].Value
                        if ($operationContent -match 'operationId\s*:\s*[''"]([^''"]+)[''"]') {
                            $operationId = $Matches[1]
                        }
                        if ($operationContent -match 'summary\s*:\s*[''"]([^''"]+)[''"]') {
                            $summary = $Matches[1]
                        }
                    }
                    
                    # Extract @HttpCode
                    $httpCode = $null
                    $httpCodeMatch = [regex]::Match($afterMatch, '@HttpCode\s*\(\s*HttpStatus\.(\w+)', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
                    if ($httpCodeMatch.Success) {
                        $httpCode = $httpCodeMatch.Groups[1].Value
                    }
                    
                    # Build canonical key
                    $httpMethodUpper = $method.ToUpper()
                    $canonicalKey = if ($controller.serviceCode) {
                        "${controller.serviceCode}:${httpMethodUpper}:${fullPath}"
                    } else {
                        "unknown:${httpMethodUpper}:${fullPath}"
                    }
                    
                    $endpoint = [PSCustomObject]@{
                        endpointId = $canonicalKey
                        serviceCode = $controller.serviceCode
                        controllerPath = $basePath
                        methodPath = $methodPath
                        fullPath = $fullPath
                        httpMethod = $httpMethodUpper
                        functionName = $functionName
                        operationId = $operationId
                        summary = $summary
                        httpCode = $httpCode
                        parameters = $parameters
                        controllerFile = $controller.filePath
                        controllerClass = $controller.className
                        apiTags = $controller.apiTags
                        guards = $controller.guards
                        canonicalKey = $canonicalKey
                    }
                    
                    $endpoints += $endpoint
                }
            }
        } catch {
            Write-Warning "  Failed to extract endpoints from: $($controller.filePath) - $_"
        }
    }
    
    Write-Host "  Extracted $($endpoints.Count) endpoints" -ForegroundColor Green
    
    # Save endpoints index
    $endpointsReport = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalEndpoints = $endpoints.Count
        endpoints = $endpoints
        summary = [PSCustomObject]@{
            totalEndpoints = $endpoints.Count
            endpointsByService = ($endpoints | Group-Object serviceCode | ForEach-Object { [PSCustomObject]@{ serviceCode = $_.Name; count = $_.Count } })
            endpointsByMethod = ($endpoints | Group-Object httpMethod | ForEach-Object { [PSCustomObject]@{ method = $_.Name; count = $_.Count } })
            endpointsWithoutOperationId = ($endpoints | Where-Object { -not $_.operationId }).Count
            endpointsWithoutServiceCode = ($endpoints | Where-Object { -not $_.serviceCode }).Count
        }
    }
    
    $endpointsPath = Join-Path $ReportsDir "backend-endpoints-index.json"
    $endpointsReport | ConvertTo-Json -Depth 10 | Out-File $endpointsPath -Encoding UTF8
    Write-Host "  Endpoints index saved to: $endpointsPath" -ForegroundColor Green
    
    # Validation
    Write-Host "`n=== Validation ===" -ForegroundColor Cyan
    $validationPassed = $true
    
    if ($controllers.Count -eq 0) {
        Write-Warning "  ⚠️  No controllers found"
        $validationPassed = $false
    } else {
        Write-Host "  ✅ Found $($controllers.Count) controllers" -ForegroundColor Green
    }
    
    if ($endpoints.Count -eq 0) {
        Write-Warning "  ⚠️  No endpoints extracted"
        $validationPassed = $false
    } else {
        Write-Host "  ✅ Extracted $($endpoints.Count) endpoints" -ForegroundColor Green
    }
    
    if ($endpointsReport.summary.endpointsWithoutOperationId -gt 0) {
        Write-Warning "  ⚠️  $($endpointsReport.summary.endpointsWithoutOperationId) endpoints without operationId"
    }
    
    if ($endpointsReport.summary.endpointsWithoutServiceCode -gt 0) {
        Write-Warning "  ⚠️  $($endpointsReport.summary.endpointsWithoutServiceCode) endpoints without serviceCode"
    }
    
    return [PSCustomObject]@{
        validationPassed = $validationPassed
        controllersCount = $controllers.Count
        endpointsCount = $endpoints.Count
        discoveryReport = $discoveryReport
        endpointsReport = $endpointsReport
    }
}
