# ======================================================
# Step 6: Folder-Level Analysis
# فحص عميق على مستوى المجلدات (Folder-Level)
# ======================================================

function Invoke-FolderLevelAnalysis {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$ReportsDir
    )
    
    Write-Host "=== Step 6: Folder-Level Analysis ===" -ForegroundColor Cyan
    Write-Host "Analyzing folders at folder level (100% precision)" -ForegroundColor White
    Write-Host ""
    
    if (-not $ReportsDir) {
        $ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports" "step6-folder-level"
    }
    if (-not (Test-Path $ReportsDir)) {
        New-Item -ItemType Directory -Path $ReportsDir -Force | Out-Null
    }
    
    $results = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        serviceFolders = @()
        appFolders = @()
        webFolders = @()
        dashboardFolders = @()
        ssotFolders = @()
        statistics = @{}
    }
    
    # 1. Service Folders
    Write-Host "Analyzing Service folders..." -ForegroundColor Yellow
    $servicesPath = Join-Path $RepoRoot "services"
    if (Test-Path $servicesPath) {
        $serviceDirs = Get-ChildItem -Path $servicesPath -Directory -ErrorAction SilentlyContinue |
            Where-Object { $_.Name -match "^srv-" }
        
        foreach ($dir in $serviceDirs) {
            $dirInfo = [PSCustomObject]@{
                folderPath = $dir.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
                folderName = $dir.Name
                fullPath = $dir.FullName
                service = $dir.Name -replace "^srv-", ""
                subFolders = @()
                fileCount = 0
                totalSize = 0
            }
            
            # Count files and subfolders
            $files = Get-ChildItem -Path $dir.FullName -Recurse -File -ErrorAction SilentlyContinue |
                Where-Object { $_.FullName -notmatch "(node_modules|dist|\.git)" }
            $dirInfo.fileCount = $files.Count
            $dirInfo.totalSize = ($files | ForEach-Object { $_.Length } | Measure-Object -Sum).Sum
            
            $subDirs = Get-ChildItem -Path $dir.FullName -Recurse -Directory -ErrorAction SilentlyContinue |
                Where-Object { $_.FullName -notmatch "(node_modules|dist|\.git)" }
            $dirInfo.subFolders = $subDirs | ForEach-Object {
                $_.FullName.Replace($dir.FullName, "").TrimStart('\', '/')
            }
            
            $results.serviceFolders += $dirInfo
        }
    }
    
    Write-Host "  ✓ Found $($results.serviceFolders.Count) Service folders" -ForegroundColor Green
    
    # 2. App Folders
    Write-Host "Analyzing App folders..." -ForegroundColor Yellow
    $appsPath = Join-Path $RepoRoot "apps"
    if (Test-Path $appsPath) {
        $appDirs = Get-ChildItem -Path $appsPath -Directory -ErrorAction SilentlyContinue
        
        foreach ($dir in $appDirs) {
            $dirInfo = [PSCustomObject]@{
                folderPath = $dir.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
                folderName = $dir.Name
                fullPath = $dir.FullName
                app = $dir.Name
                fileCount = 0
                totalSize = 0
            }
            
            $files = Get-ChildItem -Path $dir.FullName -Recurse -File -ErrorAction SilentlyContinue |
                Where-Object { $_.FullName -notmatch "(node_modules|dist|\.git)" }
            $dirInfo.fileCount = $files.Count
            $dirInfo.totalSize = ($files | ForEach-Object { $_.Length } | Measure-Object -Sum).Sum
            
            $results.appFolders += $dirInfo
        }
    }
    
    Write-Host "  ✓ Found $($results.appFolders.Count) App folders" -ForegroundColor Green
    
    # 3. Web Folders
    Write-Host "Analyzing Web folders..." -ForegroundColor Yellow
    $webPath = Join-Path $RepoRoot "web"
    if (Test-Path $webPath) {
        $webDirs = Get-ChildItem -Path $webPath -Directory -ErrorAction SilentlyContinue
        
        foreach ($dir in $webDirs) {
            $dirInfo = [PSCustomObject]@{
                folderPath = $dir.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
                folderName = $dir.Name
                fullPath = $dir.FullName
                web = $dir.Name
                fileCount = 0
                totalSize = 0
            }
            
            $files = Get-ChildItem -Path $dir.FullName -Recurse -File -ErrorAction SilentlyContinue |
                Where-Object { $_.FullName -notmatch "(node_modules|dist|\.git)" }
            $dirInfo.fileCount = $files.Count
            $dirInfo.totalSize = ($files | ForEach-Object { $_.Length } | Measure-Object -Sum).Sum
            
            $results.webFolders += $dirInfo
        }
    }
    
    Write-Host "  ✓ Found $($results.webFolders.Count) Web folders" -ForegroundColor Green
    
    # 4. Dashboard Folders (Hubs)
    Write-Host "Analyzing Dashboard folders..." -ForegroundColor Yellow
    $dashboardsPath = Join-Path $RepoRoot "web" "dashboards" "src" "components" "dashboards" "hubs"
    if (Test-Path $dashboardsPath) {
        $hubDirs = Get-ChildItem -Path $dashboardsPath -Directory -ErrorAction SilentlyContinue
        
        foreach ($dir in $hubDirs) {
            $dirInfo = [PSCustomObject]@{
                folderPath = $dir.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
                folderName = $dir.Name
                fullPath = $dir.FullName
                hub = $dir.Name
                fileCount = 0
                totalSize = 0
            }
            
            $files = Get-ChildItem -Path $dir.FullName -Recurse -File -ErrorAction SilentlyContinue
            $dirInfo.fileCount = $files.Count
            $dirInfo.totalSize = ($files | ForEach-Object { $_.Length } | Measure-Object -Sum).Sum
            
            $results.dashboardFolders += $dirInfo
        }
    }
    
    Write-Host "  ✓ Found $($results.dashboardFolders.Count) Dashboard folders" -ForegroundColor Green
    
    # 5. SSOT Folders
    Write-Host "Analyzing SSOT folders..." -ForegroundColor Yellow
    $ssotPaths = @(
        (Join-Path $RepoRoot "TRACEABILITY"),
        (Join-Path $RepoRoot "contracts"),
        (Join-Path $RepoRoot "registry" "master")
    )
    
    foreach ($path in $ssotPaths) {
        if (Test-Path $path) {
            $dirInfo = [PSCustomObject]@{
                folderPath = $path.Replace($RepoRoot, "").TrimStart('\', '/')
                folderName = Split-Path $path -Leaf
                fullPath = $path
                fileCount = 0
                totalSize = 0
            }
            
            $files = Get-ChildItem -Path $path -Recurse -File -ErrorAction SilentlyContinue |
                Where-Object { $_.FullName -notmatch "(node_modules|dist|\.git)" }
            $dirInfo.fileCount = $files.Count
            $dirInfo.totalSize = ($files | ForEach-Object { $_.Length } | Measure-Object -Sum).Sum
            
            $results.ssotFolders += $dirInfo
        }
    }
    
    Write-Host "  ✓ Found $($results.ssotFolders.Count) SSOT folders" -ForegroundColor Green
    
    # Statistics
    $results.statistics = [PSCustomObject]@{
        totalServiceFolders = $results.serviceFolders.Count
        totalAppFolders = $results.appFolders.Count
        totalWebFolders = $results.webFolders.Count
        totalDashboardFolders = $results.dashboardFolders.Count
        totalSsoTFolders = $results.ssotFolders.Count
        totalFiles = ($results.serviceFolders + $results.appFolders + $results.webFolders + 
                     $results.dashboardFolders + $results.ssotFolders | 
                     ForEach-Object { $_.fileCount } | Measure-Object -Sum).Sum
        totalSize = ($results.serviceFolders + $results.appFolders + $results.webFolders + 
                    $results.dashboardFolders + $results.ssotFolders | 
                    ForEach-Object { $_.totalSize } | Measure-Object -Sum).Sum
    }
    
    # Save results
    $reportPath = Join-Path $ReportsDir "folder-level-analysis.json"
    $results | ConvertTo-Json -Depth 20 | Out-File -FilePath $reportPath -Encoding UTF8
    
    Write-Host ""
    Write-Host "=== Step 6 Complete ===" -ForegroundColor Green
    Write-Host "Total Folders Analyzed: $($results.serviceFolders.Count + $results.appFolders.Count + $results.webFolders.Count + $results.dashboardFolders.Count + $results.ssotFolders.Count)" -ForegroundColor White
    Write-Host "Total Files: $($results.statistics.totalFiles)" -ForegroundColor White
    Write-Host "Total Size: $([math]::Round($results.statistics.totalSize / 1MB, 2)) MB" -ForegroundColor White
    Write-Host "Report saved to: $reportPath" -ForegroundColor Cyan
    Write-Host ""
    
    return $results
}

# Export function
Export-ModuleMember -Function Invoke-FolderLevelAnalysis
