# ======================================================
# Step 5: File-Level Analysis
# فحص عميق على مستوى الملفات (File-Level)
# ======================================================

function Invoke-FileLevelAnalysis {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$ReportsDir
    )
    
    Write-Host "=== Step 5: File-Level Analysis ===" -ForegroundColor Cyan
    Write-Host "Analyzing files at file level (100% precision)" -ForegroundColor White
    Write-Host ""
    
    if (-not $ReportsDir) {
        $ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports" "step5-file-level"
    }
    if (-not (Test-Path $ReportsDir)) {
        New-Item -ItemType Directory -Path $ReportsDir -Force | Out-Null
    }
    
    $results = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        openapiFiles = @()
        controllerFiles = @()
        frontendFiles = @()
        ssotFiles = @()
        statistics = @{}
    }
    
    # 1. OpenAPI Files Analysis
    Write-Host "Analyzing OpenAPI files..." -ForegroundColor Yellow
    $openApiFiles = @()
    $paths = @(
        (Join-Path $RepoRoot "contracts" "services"),
        (Join-Path $RepoRoot "contracts" "master"),
        (Join-Path $RepoRoot "registry" "master")
    )
    
    foreach ($path in $paths) {
        if (Test-Path $path) {
            $openApiFiles += Get-ChildItem -Path $path -Include "*.yaml", "*.yml" -ErrorAction SilentlyContinue
        }
    }
    
    foreach ($file in $openApiFiles) {
        $fileInfo = [PSCustomObject]@{
            filePath = $file.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
            fileName = $file.Name
            fullPath = $file.FullName
            size = $file.Length
            lastModified = $file.LastWriteTime
            extension = $file.Extension
            directory = $file.DirectoryName.Replace($RepoRoot, "").TrimStart('\', '/')
            service = $null
        }
        
        if ($file.FullName -match "contracts[/\\]services[/\\]([^/\\]+)\.openapi") {
            $fileInfo.service = $Matches[1].ToUpper()
        }
        
        $results.openapiFiles += $fileInfo
    }
    
    Write-Host "  ✓ Found $($results.openapiFiles.Count) OpenAPI files" -ForegroundColor Green
    
    # 2. Controller Files Analysis
    Write-Host "Analyzing Controller files..." -ForegroundColor Yellow
    $controllerFiles = @()
    $paths = @(
        (Join-Path $RepoRoot "services"),
        (Join-Path $RepoRoot "src" "core" "controllers"),
        (Join-Path $RepoRoot "src" "config" "controllers"),
        (Join-Path $RepoRoot "src" "modules"),
        (Join-Path $RepoRoot "src" "shared" "controllers")
    )
    
    foreach ($path in $paths) {
        if (Test-Path $path) {
            $controllerFiles += Get-ChildItem -Path $path -Recurse -Include "*.controller.ts", "*.ts" -ErrorAction SilentlyContinue |
                Where-Object { 
                    ($_.FullName -match "controllers[/\\]" -or $_.FullName -match "\.controller\.ts$") -and
                    $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" 
                }
        }
    }
    
    $controllerFiles = $controllerFiles | Sort-Object FullName -Unique
    
    foreach ($file in $controllerFiles) {
        $fileInfo = [PSCustomObject]@{
            filePath = $file.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
            fileName = $file.Name
            fullPath = $file.FullName
            size = $file.Length
            lastModified = $file.LastWriteTime
            extension = $file.Extension
            directory = $file.DirectoryName.Replace($RepoRoot, "").TrimStart('\', '/')
            service = $null
        }
        
        if ($file.FullName -match "srv-(\w+)") {
            $fileInfo.service = $Matches[1].ToUpper()
        } elseif ($file.FullName -match "src[/\\]modules[/\\]([^/\\]+)") {
            $fileInfo.service = $Matches[1].ToUpper()
        }
        
        $results.controllerFiles += $fileInfo
    }
    
    Write-Host "  ✓ Found $($results.controllerFiles.Count) Controller files" -ForegroundColor Green
    
    # 3. Frontend Files Analysis
    Write-Host "Analyzing Frontend files..." -ForegroundColor Yellow
    $frontendFiles = @()
    $paths = @(
        (Join-Path $RepoRoot "apps"),
        (Join-Path $RepoRoot "web"),
        (Join-Path $RepoRoot "libs" "api-clients")
    )
    
    foreach ($path in $paths) {
        if (Test-Path $path) {
            $frontendFiles += Get-ChildItem -Path $path -Recurse -Include "*.ts", "*.tsx" -ErrorAction SilentlyContinue |
                Where-Object { $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" }
        }
    }
    
    $frontendFiles = $frontendFiles | Sort-Object FullName -Unique
    
    foreach ($file in $frontendFiles) {
        $surface = $null
        if ($file.FullName -match "apps[/\\]([^/\\]+)") {
            $surface = "app-$($Matches[1])"
        } elseif ($file.FullName -match "web[/\\]([^/\\]+)") {
            $surface = $Matches[1]
        } elseif ($file.FullName -match "libs[/\\]api-clients") {
            $surface = "api-clients"
        }
        
        $fileInfo = [PSCustomObject]@{
            filePath = $file.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
            fileName = $file.Name
            fullPath = $file.FullName
            size = $file.Length
            lastModified = $file.LastWriteTime
            extension = $file.Extension
            directory = $file.DirectoryName.Replace($RepoRoot, "").TrimStart('\', '/')
            surface = $surface
        }
        
        $results.frontendFiles += $fileInfo
    }
    
    Write-Host "  ✓ Found $($results.frontendFiles.Count) Frontend files" -ForegroundColor Green
    
    # 4. SSOT Files Analysis
    Write-Host "Analyzing SSOT files..." -ForegroundColor Yellow
    $ssotFiles = @()
    
    # TRACEABILITY
    $tracePath = Join-Path $RepoRoot "TRACEABILITY"
    if (Test-Path $tracePath) {
        $ssotFiles += Get-ChildItem -Path $tracePath -Recurse -Include "*.json" -ErrorAction SilentlyContinue
    }
    
    # SCREENS_CATALOG
    $ssotFiles += Get-ChildItem -Path $RepoRoot -Recurse -Include "SCREENS_CATALOG.csv" -ErrorAction SilentlyContinue |
        Where-Object { $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" }
    
    # Master files
    $ssotFiles += Get-ChildItem -Path $RepoRoot -Recurse -Include "Master_*.yaml", "Master_*.json", "Master_*.csv" -ErrorAction SilentlyContinue |
        Where-Object { $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" }
    
    $ssotFiles = $ssotFiles | Sort-Object FullName -Unique
    
    foreach ($file in $ssotFiles) {
        $fileInfo = [PSCustomObject]@{
            filePath = $file.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
            fileName = $file.Name
            fullPath = $file.FullName
            size = $file.Length
            lastModified = $file.LastWriteTime
            extension = $file.Extension
            directory = $file.DirectoryName.Replace($RepoRoot, "").TrimStart('\', '/')
            fileType = if ($file.Name -match "TRACEABILITY") { "TRACEABILITY" }
                      elseif ($file.Name -match "SCREENS_CATALOG") { "SCREENS_CATALOG" }
                      elseif ($file.Name -match "Master_") { "Master" }
                      else { "Other" }
        }
        
        $results.ssotFiles += $fileInfo
    }
    
    Write-Host "  ✓ Found $($results.ssotFiles.Count) SSOT files" -ForegroundColor Green
    
    # Statistics
    $results.statistics = [PSCustomObject]@{
        totalOpenApiFiles = $results.openapiFiles.Count
        totalControllerFiles = $results.controllerFiles.Count
        totalFrontendFiles = $results.frontendFiles.Count
        totalSsoTFiles = $results.ssotFiles.Count
        totalSize = ($results.openapiFiles + $results.controllerFiles + $results.frontendFiles + $results.ssotFiles | 
                    ForEach-Object { $_.size } | Measure-Object -Sum).Sum
        filesByService = ($results.openapiFiles + $results.controllerFiles | 
                         Where-Object { $_.service } | 
                         Group-Object -Property service | 
                         ForEach-Object {
                             [PSCustomObject]@{
                                 service = $_.Name
                                 count = $_.Count
                             }
                         })
        filesBySurface = ($results.frontendFiles | 
                         Where-Object { $_.surface } | 
                         Group-Object -Property surface | 
                         ForEach-Object {
                             [PSCustomObject]@{
                                 surface = $_.Name
                                 count = $_.Count
                             }
                         })
    }
    
    # Save results
    $reportPath = Join-Path $ReportsDir "file-level-analysis.json"
    $results | ConvertTo-Json -Depth 20 | Out-File -FilePath $reportPath -Encoding UTF8
    
    Write-Host ""
    Write-Host "=== Step 5 Complete ===" -ForegroundColor Green
    Write-Host "Total Files Analyzed: $($results.openapiFiles.Count + $results.controllerFiles.Count + $results.frontendFiles.Count + $results.ssotFiles.Count)" -ForegroundColor White
    Write-Host "Total Size: $([math]::Round($results.statistics.totalSize / 1MB, 2)) MB" -ForegroundColor White
    Write-Host "Report saved to: $reportPath" -ForegroundColor Cyan
    Write-Host ""
    
    return $results
}

# Export function
Export-ModuleMember -Function Invoke-FileLevelAnalysis
