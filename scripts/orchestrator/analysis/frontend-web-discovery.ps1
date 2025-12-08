# ======================================================
# Frontend Web Discovery - Task 1.3.2
# Scan Web Apps (Next.js)
# ======================================================

function Invoke-FrontendWebDiscovery {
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
    
    Write-Host "=== Frontend Web Discovery ===" -ForegroundColor Cyan
    Write-Host "Task 1.3.2: Scan Web Apps (Next.js)" -ForegroundColor Yellow
    
    # Step 1: Load from FILE_INVENTORY_COMPLETE.json
    $inventoryPath = Join-Path $RepoRoot "registry" "FILE_INVENTORY_COMPLETE.json"
    $webFiles = @()
    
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
            
            # Filter for web apps (web/webapp, web/website, web/dashboards)
            $webFiles = $allFiles | Where-Object {
                $filePath = if ($_.filePath) { $_.filePath } else { $_ }
                ($filePath -match '^web[/\\](webapp|website|dashboards)' -or $filePath -match '^web[/\\]dashboards') -and 
                ($filePath -match '\.ts$' -or $filePath -match '\.tsx$')
            }
            
            Write-Host "  Found $($webFiles.Count) TypeScript files in web apps" -ForegroundColor Gray
        } catch {
            Write-Warning "  Error loading inventory: $_"
        }
    }
    
    # Step 2: Filesystem cross-check
    Write-Host "  Performing filesystem cross-check..." -ForegroundColor Gray
    $fsWebFiles = @()
    
    $webSurfaces = @("webapp", "website", "dashboards")
    
    foreach ($surface in $webSurfaces) {
        $surfaceDir = Join-Path $RepoRoot "web" $surface
        if (-not (Test-Path $surfaceDir)) { continue }
        
        Write-Host "    Scanning web/$surface..." -ForegroundColor Gray
        
        $tsFiles = Get-ChildItem -Path $surfaceDir -Filter "*.ts" -Recurse -ErrorAction SilentlyContinue | Where-Object {
            $_.FullName -notmatch '\.spec\.ts$' -and 
            $_.FullName -notmatch '\.test\.ts$' -and 
            $_.FullName -notmatch '__tests__' -and 
            $_.FullName -notmatch 'node_modules' -and 
            $_.FullName -notmatch 'dist' -and
            $_.FullName -notmatch '\.d\.ts$' -and
            $_.FullName -notmatch '\.next'
        }
        
        $tsxFiles = Get-ChildItem -Path $surfaceDir -Filter "*.tsx" -Recurse -ErrorAction SilentlyContinue | Where-Object {
            $_.FullName -notmatch '\.spec\.tsx$' -and 
            $_.FullName -notmatch '\.test\.tsx$' -and 
            $_.FullName -notmatch '__tests__' -and 
            $_.FullName -notmatch 'node_modules' -and 
            $_.FullName -notmatch 'dist' -and
            $_.FullName -notmatch '\.next'
        }
        
        foreach ($file in ($tsFiles + $tsxFiles)) {
            $relativePath = $file.FullName.Replace($RepoRoot, '').TrimStart('\', '/').Replace('\', '/')
            $fsWebFiles += [PSCustomObject]@{
                FilePath = $relativePath
                FullPath = $file.FullName
                FileName = $file.Name
                SurfaceId = $surface
            }
        }
    }
    
    Write-Host "  Total unique web files: $($fsWebFiles.Count)" -ForegroundColor Green
    
    # Step 3: Scan for API calls
    Write-Host "`n  Scanning for API calls..." -ForegroundColor Gray
    $apiCalls = @()
    
    # Patterns to search for
    $apiPatterns = @(
        @{ pattern = 'fetch\s*\([^)]*[''"]\s*([^''"]+)[''"]'; method = "unknown"; name = "fetch" },
        @{ pattern = 'axios\.(get|post|put|delete|patch)\s*\([^)]*[''"]\s*([^''"]+)[''"]'; method = "dynamic"; name = "axios" },
        @{ pattern = 'apiClient\.(get|post|put|delete|patch)\s*\([^)]*[''"]\s*([^''"]+)[''"]'; method = "dynamic"; name = "apiClient" },
        @{ pattern = 'httpClient\.(get|post|put|delete|patch)\s*\([^)]*[''"]\s*([^''"]+)[''"]'; method = "dynamic"; name = "httpClient" }
    )
    
    foreach ($fileInfo in $fsWebFiles) {
        $filePath = $fileInfo.FullPath
        $surfaceId = $fileInfo.SurfaceId
        
        try {
            $content = Get-Content $filePath -Raw -ErrorAction SilentlyContinue
            if (-not $content) { continue }
            
            # Determine if server-side or client-side
            $isServerSide = $false
            $isClientSide = $false
            
            # Server-side indicators
            if ($filePath -match 'app[/\\]api[/\\]' -or 
                $filePath -match 'pages[/\\]api[/\\]' -or
                $filePath -match 'route\.(ts|tsx)$' -or
                $content -match 'export\s+(async\s+)?function\s+(GET|POST|PUT|DELETE|PATCH)') {
                $isServerSide = $true
            }
            
            # Client-side indicators
            if ($filePath -match 'components[/\\]' -or 
                $filePath -match 'hooks[/\\]' -or
                $content -match "'use client'" -or
                $content -match '"use client"') {
                $isClientSide = $true
            }
            
            # Default to client-side if not clearly server-side
            if (-not $isServerSide -and -not $isClientSide) {
                $isClientSide = $true
            }
            
            $lineNumber = 0
            $lines = $content -split "`n"
            
            foreach ($line in $lines) {
                $lineNumber++
                
                foreach ($apiPattern in $apiPatterns) {
                    $matches = [regex]::Matches($line, $apiPattern.pattern, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
                    
                    foreach ($match in $matches) {
                        $httpMethod = "unknown"
                        $path = ""
                        
                        if ($apiPattern.method -eq "dynamic") {
                            $httpMethod = $match.Groups[1].Value.ToUpper()
                            $path = $match.Groups[2].Value
                        } else {
                            $path = $match.Groups[1].Value
                        }
                        
                        # Normalize path
                        $normalizedPath = $path.Trim()
                        if ($normalizedPath -match '^https?://') {
                            if ($normalizedPath -match 'https?://[^/]+(/.*)') {
                                $normalizedPath = $Matches[1]
                            }
                        }
                        
                        $normalizedPath = $normalizedPath.TrimEnd('/')
                        if ($normalizedPath -and $normalizedPath -notmatch '^/') {
                            $normalizedPath = "/$normalizedPath"
                        }
                        
                        # Try to extract hubId for dashboards
                        $hubId = ""
                        if ($surfaceId -eq "dashboards") {
                            if ($fileInfo.FilePath -match 'dashboards[/\\]src[/\\]app[/\\]([^/\\]+)') {
                                $hubId = $Matches[1]
                            } elseif ($fileInfo.FilePath -match 'dashboards[/\\]([^/\\]+)') {
                                $hubId = $Matches[1]
                            }
                        }
                        
                        # Try to extract screenId
                        $screenId = ""
                        if ($fileInfo.FilePath -match 'app[/\\]([^/\\]+)[/\\]page\.(tsx?)$') {
                            $screenId = $Matches[1]
                        } elseif ($fileInfo.FilePath -match 'pages[/\\]([^/\\]+)\.(tsx?)$') {
                            $screenId = $Matches[1]
                        } elseif ($fileInfo.FilePath -match '([^/\\]+)\.(tsx?)$') {
                            $screenId = $Matches[1]
                        }
                        
                        $apiCall = [PSCustomObject]@{
                            surfaceId = $surfaceId
                            hubId = $hubId
                            filePath = $fileInfo.FilePath
                            fileName = $fileInfo.FileName
                            lineNumber = $lineNumber
                            httpMethod = $httpMethod
                            path = $path
                            normalizedPath = $normalizedPath
                            callType = $apiPattern.name
                            isServerSide = $isServerSide
                            isClientSide = $isClientSide
                            screenId = $screenId
                            rawLine = $line.Trim()
                        }
                        
                        $apiCalls += $apiCall
                    }
                }
            }
        } catch {
            # Skip files that can't be read
        }
    }
    
    Write-Host "  Found $($apiCalls.Count) API calls" -ForegroundColor Green
    
    # Step 4: Group by surface
    $bySurface = $apiCalls | Group-Object surfaceId
    
    Write-Host "`n  API calls by surface:" -ForegroundColor Gray
    foreach ($surfaceGroup in $bySurface) {
        $serverCount = ($surfaceGroup.Group | Where-Object { $_.isServerSide }).Count
        $clientCount = ($surfaceGroup.Group | Where-Object { $_.isClientSide }).Count
        Write-Host "    $($surfaceGroup.Name): $($surfaceGroup.Count) (Server: $serverCount, Client: $clientCount)" -ForegroundColor White
    }
    
    # Step 5: Generate report
    $report = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalFiles = $fsWebFiles.Count
        totalApiCalls = $apiCalls.Count
        surfaces = $bySurface | ForEach-Object {
            [PSCustomObject]@{
                surfaceId = $_.Name
                filesCount = ($fsWebFiles | Where-Object { $_.SurfaceId -eq $_.Name }).Count
                apiCallsCount = $_.Count
                serverSideCount = ($_.Group | Where-Object { $_.isServerSide }).Count
                clientSideCount = ($_.Group | Where-Object { $_.isClientSide }).Count
                apiCalls = $_.Group
            }
        }
        allApiCalls = $apiCalls
    }
    
    $reportPath = Join-Path $ReportsDir "frontend-web-discovery.json"
    $report | ConvertTo-Json -Depth 10 | Out-File $reportPath -Encoding UTF8
    
    Write-Host "`n✅ Frontend web discovery report saved to: $reportPath" -ForegroundColor Green
    
    Write-Host "`n=== Summary ===" -ForegroundColor Cyan
    Write-Host "  Total Files: $($report.totalFiles)" -ForegroundColor White
    Write-Host "  Total API Calls: $($report.totalApiCalls)" -ForegroundColor White
    Write-Host "  Surfaces: $($bySurface.Count)" -ForegroundColor White
    
    return $report
}
