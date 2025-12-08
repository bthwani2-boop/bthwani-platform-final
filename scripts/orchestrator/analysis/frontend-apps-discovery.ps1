# ======================================================
# Frontend Apps Discovery - Task 1.3.1
# Scan Mobile Apps (React Native)
# ======================================================

function Invoke-FrontendAppsDiscovery {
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
    
    Write-Host "=== Frontend Apps Discovery ===" -ForegroundColor Cyan
    Write-Host "Task 1.3.1: Scan Mobile Apps (React Native)" -ForegroundColor Yellow
    
    # Step 1: Load from FILE_INVENTORY_COMPLETE.json
    $inventoryPath = Join-Path $RepoRoot "registry" "FILE_INVENTORY_COMPLETE.json"
    $appFiles = @()
    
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
            
            # Filter for mobile apps (apps/app-*)
            $appFiles = $allFiles | Where-Object {
                $filePath = if ($_.filePath) { $_.filePath } else { $_ }
                $filePath -match '^apps[/\\]app-' -and ($filePath -match '\.ts$' -or $filePath -match '\.tsx$')
            }
            
            Write-Host "  Found $($appFiles.Count) TypeScript files in mobile apps" -ForegroundColor Gray
        } catch {
            Write-Warning "  Error loading inventory: $_"
        }
    }
    
    # Step 2: Filesystem cross-check
    Write-Host "  Performing filesystem cross-check..." -ForegroundColor Gray
    $fsAppFiles = @()
    
    $appsDir = Join-Path $RepoRoot "apps"
    if (Test-Path $appsDir) {
        $appDirs = Get-ChildItem -Path $appsDir -Directory -ErrorAction SilentlyContinue | Where-Object {
            $_.Name -match '^app-'
        }
        
        foreach ($appDir in $appDirs) {
            $appId = $appDir.Name
            Write-Host "    Scanning $appId..." -ForegroundColor Gray
            
            $tsFiles = Get-ChildItem -Path $appDir.FullName -Filter "*.ts" -Recurse -ErrorAction SilentlyContinue | Where-Object {
                $_.FullName -notmatch '\.spec\.ts$' -and 
                $_.FullName -notmatch '\.test\.ts$' -and 
                $_.FullName -notmatch '__tests__' -and 
                $_.FullName -notmatch 'node_modules' -and 
                $_.FullName -notmatch 'dist' -and
                $_.FullName -notmatch '\.d\.ts$'
            }
            
            $tsxFiles = Get-ChildItem -Path $appDir.FullName -Filter "*.tsx" -Recurse -ErrorAction SilentlyContinue | Where-Object {
                $_.FullName -notmatch '\.spec\.tsx$' -and 
                $_.FullName -notmatch '\.test\.tsx$' -and 
                $_.FullName -notmatch '__tests__' -and 
                $_.FullName -notmatch 'node_modules' -and 
                $_.FullName -notmatch 'dist'
            }
            
            $fsAppFiles += $tsFiles
            $fsAppFiles += $tsxFiles
        }
    }
    
    # Merge and deduplicate
    $allAppFiles = @()
    $seenPaths = @{}
    
    foreach ($file in $fsAppFiles) {
        $normalizedPath = $file.FullName.Replace('\', '/').ToLower()
        if (-not $seenPaths.ContainsKey($normalizedPath)) {
            $relativePath = $file.FullName.Replace($RepoRoot, '').TrimStart('\', '/').Replace('\', '/')
            $allAppFiles += [PSCustomObject]@{
                FilePath = $relativePath
                FullPath = $file.FullName
                FileName = $file.Name
                AppId = if ($relativePath -match '^apps[/\\](app-\w+)') { $Matches[1] } else { "unknown" }
            }
            $seenPaths[$normalizedPath] = $true
        }
    }
    
    Write-Host "  Total unique app files: $($allAppFiles.Count)" -ForegroundColor Green
    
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
    
    foreach ($fileInfo in $allAppFiles) {
        $filePath = $fileInfo.FullPath
        $appId = $fileInfo.AppId
        
        try {
            $content = Get-Content $filePath -Raw -ErrorAction SilentlyContinue
            if (-not $content) { continue }
            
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
                            # Extract path from full URL
                            if ($normalizedPath -match 'https?://[^/]+(/.*)') {
                                $normalizedPath = $Matches[1]
                            }
                        }
                        
                        # Remove trailing slash
                        $normalizedPath = $normalizedPath.TrimEnd('/')
                        
                        # Add leading slash if missing
                        if ($normalizedPath -and $normalizedPath -notmatch '^/') {
                            $normalizedPath = "/$normalizedPath"
                        }
                        
                        # Try to extract screenId from file path
                        $screenId = ""
                        if ($fileInfo.FilePath -match 'screens[/\\]([^/\\]+)') {
                            $screenId = $Matches[1]
                        } elseif ($fileInfo.FilePath -match '([^/\\]+)\.(tsx?)$') {
                            $screenId = $Matches[1]
                        }
                        
                        $apiCall = [PSCustomObject]@{
                            appId = $appId
                            filePath = $fileInfo.FilePath
                            fileName = $fileInfo.FileName
                            lineNumber = $lineNumber
                            httpMethod = $httpMethod
                            path = $path
                            normalizedPath = $normalizedPath
                            callType = $apiPattern.name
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
    
    # Step 4: Group by app
    $byApp = $apiCalls | Group-Object appId
    
    Write-Host "`n  API calls by app:" -ForegroundColor Gray
    foreach ($appGroup in $byApp) {
        Write-Host "    $($appGroup.Name): $($appGroup.Count)" -ForegroundColor White
    }
    
    # Step 5: Generate report
    $report = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalFiles = $allAppFiles.Count
        totalApiCalls = $apiCalls.Count
        apps = $byApp | ForEach-Object {
            [PSCustomObject]@{
                appId = $_.Name
                filesCount = ($allAppFiles | Where-Object { $_.AppId -eq $_.Name }).Count
                apiCallsCount = $_.Count
                apiCalls = $_.Group
            }
        }
        allApiCalls = $apiCalls
    }
    
    $reportPath = Join-Path $ReportsDir "frontend-apps-discovery.json"
    $report | ConvertTo-Json -Depth 10 | Out-File $reportPath -Encoding UTF8
    
    Write-Host "`n✅ Frontend apps discovery report saved to: $reportPath" -ForegroundColor Green
    
    Write-Host "`n=== Summary ===" -ForegroundColor Cyan
    Write-Host "  Total Files: $($report.totalFiles)" -ForegroundColor White
    Write-Host "  Total API Calls: $($report.totalApiCalls)" -ForegroundColor White
    Write-Host "  Apps: $($byApp.Count)" -ForegroundColor White
    
    return $report
}
