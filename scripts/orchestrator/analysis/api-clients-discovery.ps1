# ======================================================
# API Clients Discovery - Task 1.3.3
# Scan API Client Libraries
# ======================================================

function Invoke-APIClientsDiscovery {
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
    
    Write-Host "=== API Clients Discovery ===" -ForegroundColor Cyan
    Write-Host "Task 1.3.3: Scan API Client Libraries" -ForegroundColor Yellow
    
    # Step 1: Load from FILE_INVENTORY_COMPLETE.json
    $inventoryPath = Join-Path $RepoRoot "registry" "FILE_INVENTORY_COMPLETE.json"
    $clientFiles = @()
    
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
            
            # Filter for API client files
            $clientFiles = $allFiles | Where-Object {
                $filePath = if ($_.filePath) { $_.filePath } else { $_ }
                ($filePath -match 'libs[/\\]api-clients' -or 
                 $filePath -match 'libs[/\\]api-types' -or
                 $filePath -match 'shared[/\\].*api.*\.ts$') -and
                $filePath -match '\.ts$'
            }
            
            Write-Host "  Found $($clientFiles.Count) API client files" -ForegroundColor Gray
        } catch {
            Write-Warning "  Error loading inventory: $_"
        }
    }
    
    # Step 2: Filesystem cross-check
    Write-Host "  Performing filesystem cross-check..." -ForegroundColor Gray
    $fsClientFiles = @()
    
    $searchPaths = @(
        (Join-Path $RepoRoot "libs" "api-clients" "**" "*.ts"),
        (Join-Path $RepoRoot "libs" "api-types" "**" "*.ts")
    )
    
    foreach ($pattern in $searchPaths) {
        $found = Get-ChildItem -Path $pattern -Recurse -ErrorAction SilentlyContinue | Where-Object {
            $_.FullName -notmatch '\.spec\.ts$' -and 
            $_.FullName -notmatch '\.test\.ts$' -and 
            $_.FullName -notmatch '__tests__' -and 
            $_.FullName -notmatch 'node_modules' -and 
            $_.FullName -notmatch 'dist' -and
            $_.FullName -notmatch '\.d\.ts$'
        }
        $fsClientFiles += $found
    }
    
    # Merge and deduplicate
    $allClientFiles = @()
    $seenPaths = @{}
    
    foreach ($file in $fsClientFiles) {
        $normalizedPath = $file.FullName.Replace('\', '/').ToLower()
        if (-not $seenPaths.ContainsKey($normalizedPath)) {
            $relativePath = $file.FullName.Replace($RepoRoot, '').TrimStart('\', '/').Replace('\', '/')
            
            # Determine client module
            $clientModule = ""
            if ($relativePath -match 'libs[/\\]api-clients[/\\]src[/\\]([^/\\]+)\.client\.ts$') {
                $clientModule = $Matches[1]
            } elseif ($relativePath -match 'libs[/\\]api-clients[/\\]src[/\\]([^/\\]+)') {
                $clientModule = $Matches[1]
            } elseif ($relativePath -match 'libs[/\\]api-types') {
                $clientModule = "api-types"
            }
            
            $allClientFiles += [PSCustomObject]@{
                FilePath = $relativePath
                FullPath = $file.FullName
                FileName = $file.Name
                ClientModule = $clientModule
            }
            $seenPaths[$normalizedPath] = $true
        }
    }
    
    Write-Host "  Total unique client files: $($allClientFiles.Count)" -ForegroundColor Green
    
    # Step 3: Scan for endpoint definitions
    Write-Host "`n  Scanning for endpoint definitions..." -ForegroundColor Gray
    $endpoints = @()
    
    foreach ($fileInfo in $allClientFiles) {
        $filePath = $fileInfo.FullPath
        $clientModule = $fileInfo.ClientModule
        
        try {
            $content = Get-Content $filePath -Raw -ErrorAction SilentlyContinue
            if (-not $content) { continue }
            
            # Patterns to search for endpoint definitions
            # Pattern 1: function getOrder(...) { return httpClient.get(...); }
            $functionPattern = '(?:export\s+)?(?:async\s+)?function\s+(\w+)\s*\([^)]*\)\s*\{[^}]*\.(get|post|put|delete|patch)\s*\([^)]*[''"]\s*([^''"]+)[''"]'
            $functionMatches = [regex]::Matches($content, $functionPattern, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase -bor [System.Text.RegularExpressions.RegexOptions]::Singleline)
            
            foreach ($match in $functionMatches) {
                $functionName = $match.Groups[1].Value
                $httpMethod = $match.Groups[2].Value.ToUpper()
                $path = $match.Groups[3].Value
                
                # Normalize path
                $normalizedPath = $path.Trim().TrimEnd('/')
                if ($normalizedPath -and $normalizedPath -notmatch '^/') {
                    $normalizedPath = "/$normalizedPath"
                }
                
                # Infer serviceCode from path
                $serviceCode = ""
                if ($normalizedPath -match '^/api/(\w+)') {
                    $serviceCode = $Matches[1].ToUpper()
                } elseif ($normalizedPath -match '^/(\w+)') {
                    $serviceCode = $Matches[1].ToUpper()
                } elseif ($clientModule -match '^(\w+)\.client$') {
                    $serviceCode = $Matches[1].ToUpper()
                }
                
                $endpoint = [PSCustomObject]@{
                    serviceCode = $serviceCode
                    clientModule = $clientModule
                    filePath = $fileInfo.FilePath
                    fileName = $fileInfo.FileName
                    functionName = $functionName
                    httpMethod = $httpMethod
                    path = $path
                    normalizedPath = $normalizedPath
                    definitionType = "function"
                }
                
                $endpoints += $endpoint
            }
            
            # Pattern 2: Direct method calls with paths
            $directPattern = '\.(get|post|put|delete|patch)\s*\([^)]*[''"]\s*([^''"]+)[''"]'
            $directMatches = [regex]::Matches($content, $directPattern, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
            
            foreach ($match in $directMatches) {
                $httpMethod = $match.Groups[1].Value.ToUpper()
                $path = $match.Groups[2].Value
                
                # Skip if already captured in function pattern
                $alreadyCaptured = $false
                foreach ($existingEndpoint in $endpoints) {
                    if ($existingEndpoint.path -eq $path -and $existingEndpoint.httpMethod -eq $httpMethod -and $existingEndpoint.filePath -eq $fileInfo.FilePath) {
                        $alreadyCaptured = $true
                        break
                    }
                }
                
                if ($alreadyCaptured) { continue }
                
                # Normalize path
                $normalizedPath = $path.Trim().TrimEnd('/')
                if ($normalizedPath -and $normalizedPath -notmatch '^/') {
                    $normalizedPath = "/$normalizedPath"
                }
                
                # Infer serviceCode
                $serviceCode = ""
                if ($normalizedPath -match '^/api/(\w+)') {
                    $serviceCode = $Matches[1].ToUpper()
                } elseif ($normalizedPath -match '^/(\w+)') {
                    $serviceCode = $Matches[1].ToUpper()
                } elseif ($clientModule -match '^(\w+)\.client$') {
                    $serviceCode = $Matches[1].ToUpper()
                }
                
                $endpoint = [PSCustomObject]@{
                    serviceCode = $serviceCode
                    clientModule = $clientModule
                    filePath = $fileInfo.FilePath
                    fileName = $fileInfo.FileName
                    functionName = ""
                    httpMethod = $httpMethod
                    path = $path
                    normalizedPath = $normalizedPath
                    definitionType = "direct"
                }
                
                $endpoints += $endpoint
            }
        } catch {
            # Skip files that can't be read
        }
    }
    
    Write-Host "  Found $($endpoints.Count) endpoint definitions" -ForegroundColor Green
    
    # Step 4: Group by service
    $byService = $endpoints | Group-Object serviceCode
    
    Write-Host "`n  Endpoints by service:" -ForegroundColor Gray
    foreach ($serviceGroup in $byService) {
        Write-Host "    $($serviceGroup.Name): $($serviceGroup.Count)" -ForegroundColor White
    }
    
    # Step 5: Generate report
    $report = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalFiles = $allClientFiles.Count
        totalEndpoints = $endpoints.Count
        services = $byService | ForEach-Object {
            [PSCustomObject]@{
                serviceCode = $_.Name
                endpointsCount = $_.Count
                endpoints = $_.Group
            }
        }
        allEndpoints = $endpoints
    }
    
    $reportPath = Join-Path $ReportsDir "api-clients-discovery.json"
    $report | ConvertTo-Json -Depth 10 | Out-File $reportPath -Encoding UTF8
    
    Write-Host "`n✅ API clients discovery report saved to: $reportPath" -ForegroundColor Green
    
    Write-Host "`n=== Summary ===" -ForegroundColor Cyan
    Write-Host "  Total Files: $($report.totalFiles)" -ForegroundColor White
    Write-Host "  Total Endpoints: $($report.totalEndpoints)" -ForegroundColor White
    Write-Host "  Services: $($byService.Count)" -ForegroundColor White
    
    return $report
}
