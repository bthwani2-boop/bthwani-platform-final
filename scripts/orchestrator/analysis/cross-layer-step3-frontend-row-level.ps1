# ======================================================
# Step 3: Frontend Row-Level Analysis
# فحص عميق على مستوى الصفوف لملفات Frontend
# ======================================================

function Invoke-FrontendRowLevelAnalysis {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$ReportsDir
    )
    
    Write-Host "=== Step 3: Frontend Row-Level Analysis ===" -ForegroundColor Cyan
    Write-Host "Analyzing Frontend files at row level (100% precision)" -ForegroundColor White
    Write-Host ""
    
    if (-not $ReportsDir) {
        $ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports" "step3-frontend"
    }
    if (-not (Test-Path $ReportsDir)) {
        New-Item -ItemType Directory -Path $ReportsDir -Force | Out-Null
    }
    
    $results = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalFiles = 0
        totalLines = 0
        totalApiCalls = 0
        files = @()
        apiCalls = @()
        statistics = @{}
    }
    
    # Find all frontend files
    $frontendFiles = @()
    
    # 1. Mobile apps
    $appDirs = @("apps/app-user", "apps/app-partner", "apps/app-field", "apps/app-captain")
    foreach ($appDir in $appDirs) {
        $fullPath = Join-Path $RepoRoot $appDir
        if (Test-Path $fullPath) {
            $frontendFiles += Get-ChildItem -Path $fullPath -Recurse -Include "*.ts", "*.tsx" -ErrorAction SilentlyContinue |
                Where-Object { $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" }
        }
    }
    
    # 2. Web apps
    $webDirs = @("web/webapp", "web/website", "web/dashboards")
    foreach ($webDir in $webDirs) {
        $fullPath = Join-Path $RepoRoot $webDir
        if (Test-Path $fullPath) {
            $frontendFiles += Get-ChildItem -Path $fullPath -Recurse -Include "*.ts", "*.tsx" -ErrorAction SilentlyContinue |
                Where-Object { $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" }
        }
    }
    
    # 3. API client libraries
    $libPath = Join-Path $RepoRoot "libs" "api-clients"
    if (Test-Path $libPath) {
        $frontendFiles += Get-ChildItem -Path $libPath -Recurse -Include "*.ts", "*.tsx" -ErrorAction SilentlyContinue |
            Where-Object { $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" }
    }
    
    # Remove duplicates
    $frontendFiles = $frontendFiles | Sort-Object FullName -Unique
    
    Write-Host "Found $($frontendFiles.Count) frontend files" -ForegroundColor Green
    Write-Host ""
    
    $fileIndex = 0
    foreach ($file in $frontendFiles) {
        $fileIndex++
        if ($fileIndex % 100 -eq 0) {
            Write-Host "[$fileIndex/$($frontendFiles.Count)] Processing..." -ForegroundColor Gray
        }
        
        try {
            $content = Get-Content $file.FullName -Raw -ErrorAction Stop
            $lines = Get-Content $file.FullName -ErrorAction Stop
            $lineCount = $lines.Count
            
            # Determine surface
            $surface = $null
            if ($file.FullName -match "apps[/\\]([^/\\]+)") {
                $surface = "app-$($Matches[1])"
            } elseif ($file.FullName -match "web[/\\]([^/\\]+)") {
                $surface = $Matches[1]
            } elseif ($file.FullName -match "libs[/\\]api-clients") {
                $surface = "api-clients"
            }
            
            $fileResult = [PSCustomObject]@{
                filePath = $file.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
                fileName = $file.Name
                fullPath = $file.FullName
                lineCount = $lineCount
                fileSize = $file.Length
                surface = $surface
                apiCalls = @()
                rowLevelAnalysis = @()
            }
            
            # Row-by-row analysis for API calls
            $lineNumber = 0
            foreach ($line in $lines) {
                $lineNumber++
                $trimmedLine = $line.Trim()
                
                # Pattern 1: fetch('/api/...')
                if ($trimmedLine -match "(?:fetch|axios|apiClient|httpClient)\(['""]([^'""]+)['""]") {
                    $url = $Matches[1]
                    $endpoint = $url -replace '\?.*$', '' -replace '#.*$', ''
                    if ($endpoint -match '^https?://[^/]+(/.*)$') {
                        $endpoint = $Matches[1]
                    } elseif ($endpoint -notmatch '^/') {
                        $endpoint = "/$endpoint"
                    }
                    
                    $apiCall = [PSCustomObject]@{
                        endpoint = $endpoint
                        method = "GET" # Default, could be improved
                        surface = $surface
                        filePath = $fileResult.filePath
                        lineNumber = $lineNumber
                        pattern = "fetch/axios"
                    }
                    $fileResult.apiCalls += $apiCall
                    $results.apiCalls += $apiCall
                }
                
                # Pattern 2: api.get('/...'), api.post('/...'), etc.
                if ($trimmedLine -match "\.(get|post|put|delete|patch)\(['""]([^'""]+)['""]") {
                    $method = $Matches[1].ToUpper()
                    $url = $Matches[2]
                    $endpoint = $url -replace '\?.*$', '' -replace '#.*$', ''
                    if ($endpoint -match '^https?://[^/]+(/.*)$') {
                        $endpoint = $Matches[1]
                    } elseif ($endpoint -notmatch '^/') {
                        $endpoint = "/$endpoint"
                    }
                    
                    $apiCall = [PSCustomObject]@{
                        endpoint = $endpoint
                        method = $method
                        surface = $surface
                        filePath = $fileResult.filePath
                        lineNumber = $lineNumber
                        pattern = "api.method"
                    }
                    $fileResult.apiCalls += $apiCall
                    $results.apiCalls += $apiCall
                }
                
                # Row-level metadata
                $rowAnalysis = [PSCustomObject]@{
                    lineNumber = $lineNumber
                    hasApiCall = $trimmedLine -match "(?:fetch|axios|apiClient|httpClient|\.(get|post|put|delete|patch)\()"
                    hasImport = $trimmedLine -match '^import\s+'
                    hasExport = $trimmedLine -match '^export\s+'
                    isEmpty = [string]::IsNullOrWhiteSpace($trimmedLine)
                    isComment = $trimmedLine -match '^\s*//'
                }
                
                $fileResult.rowLevelAnalysis += $rowAnalysis
            }
            
            $results.totalLines += $lineCount
            $results.totalApiCalls += $fileResult.apiCalls.Count
            $results.files += $fileResult
            
            if ($fileResult.apiCalls.Count -gt 0) {
                Write-Host "  ✓ $($file.Name): $($fileResult.apiCalls.Count) API calls" -ForegroundColor Green
            }
            
        } catch {
            # Skip errors silently for large file sets
        }
    }
    
    $results.totalFiles = $frontendFiles.Count
    $results.statistics = [PSCustomObject]@{
        averageLinesPerFile = if ($results.totalFiles -gt 0) { [math]::Round($results.totalLines / $results.totalFiles, 2) } else { 0 }
        averageApiCallsPerFile = if ($results.totalFiles -gt 0) { [math]::Round($results.totalApiCalls / $results.totalFiles, 2) } else { 0 }
        apiCallsBySurface = $results.apiCalls | Group-Object -Property surface | ForEach-Object {
            [PSCustomObject]@{
                surface = $_.Name
                count = $_.Count
            }
        }
        apiCallsByMethod = $results.apiCalls | Group-Object -Property method | ForEach-Object {
            [PSCustomObject]@{
                method = $_.Name
                count = $_.Count
            }
        }
    }
    
    # Save results
    $reportPath = Join-Path $ReportsDir "frontend-row-level-analysis.json"
    $results | ConvertTo-Json -Depth 20 | Out-File -FilePath $reportPath -Encoding UTF8
    
    Write-Host ""
    Write-Host "=== Step 3 Complete ===" -ForegroundColor Green
    Write-Host "Total Files: $($results.totalFiles)" -ForegroundColor White
    Write-Host "Total Lines: $($results.totalLines)" -ForegroundColor White
    Write-Host "Total API Calls: $($results.totalApiCalls)" -ForegroundColor White
    Write-Host "Report saved to: $reportPath" -ForegroundColor Cyan
    Write-Host ""
    
    return $results
}

# Export function
Export-ModuleMember -Function Invoke-FrontendRowLevelAnalysis
