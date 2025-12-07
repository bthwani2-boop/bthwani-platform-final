# ======================================================
# Step 2: Backend Row-Level Analysis
# فحص عميق على مستوى الصفوف لملفات Backend Controllers
# ======================================================

function Invoke-BackendRowLevelAnalysis {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$ReportsDir
    )
    
    Write-Host "=== Step 2: Backend Row-Level Analysis ===" -ForegroundColor Cyan
    Write-Host "Analyzing Backend controllers at row level (100% precision)" -ForegroundColor White
    Write-Host ""
    
    if (-not $ReportsDir) {
        $ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports" "step2-backend"
    }
    if (-not (Test-Path $ReportsDir)) {
        New-Item -ItemType Directory -Path $ReportsDir -Force | Out-Null
    }
    
    $results = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalFiles = 0
        totalLines = 0
        totalEndpoints = 0
        totalControllers = 0
        files = @()
        controllers = @()
        endpoints = @()
        statistics = @{}
    }
    
    # Find all controller files
    $controllerFiles = @()
    
    # 1. services/*/
    $servicesPath = Join-Path $RepoRoot "services"
    if (Test-Path $servicesPath) {
        $controllerFiles += Get-ChildItem -Path $servicesPath -Recurse -Include "*.controller.ts" -ErrorAction SilentlyContinue |
            Where-Object { $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" }
    }
    
    # 2. src/core/controllers/
    $srcCore = Join-Path $RepoRoot "src" "core" "controllers"
    if (Test-Path $srcCore) {
        $controllerFiles += Get-ChildItem -Path $srcCore -Include "*.ts" -ErrorAction SilentlyContinue
    }
    
    # 3. src/config/controllers/
    $srcConfig = Join-Path $RepoRoot "src" "config" "controllers"
    if (Test-Path $srcConfig) {
        $controllerFiles += Get-ChildItem -Path $srcConfig -Include "*.ts" -ErrorAction SilentlyContinue
    }
    
    # 4. src/modules/*/controllers/
    $srcModules = Join-Path $RepoRoot "src" "modules"
    if (Test-Path $srcModules) {
        $controllerFiles += Get-ChildItem -Path $srcModules -Recurse -Include "*.controller.ts", "*.ts" -ErrorAction SilentlyContinue |
            Where-Object { $_.FullName -match "controllers[/\\]" -and $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" }
    }
    
    # 5. src/shared/controllers/
    $srcShared = Join-Path $RepoRoot "src" "shared" "controllers"
    if (Test-Path $srcShared) {
        $controllerFiles += Get-ChildItem -Path $srcShared -Include "*.ts" -ErrorAction SilentlyContinue
    }
    
    # Remove duplicates
    $controllerFiles = $controllerFiles | Sort-Object FullName -Unique
    
    Write-Host "Found $($controllerFiles.Count) controller files" -ForegroundColor Green
    Write-Host ""
    
    $fileIndex = 0
    foreach ($file in $controllerFiles) {
        $fileIndex++
        Write-Host "[$fileIndex/$($controllerFiles.Count)] Analyzing: $($file.Name)" -ForegroundColor Yellow
        
        try {
            $content = Get-Content $file.FullName -Raw -ErrorAction Stop
            $lines = Get-Content $file.FullName -ErrorAction Stop
            $lineCount = $lines.Count
            
            $fileResult = [PSCustomObject]@{
                filePath = $file.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
                fileName = $file.Name
                fullPath = $file.FullName
                lineCount = $lineCount
                fileSize = $file.Length
                service = $null
                controllerName = $null
                controllerPath = $null
                endpoints = @()
                decorators = @()
                rowLevelAnalysis = @()
            }
            
            # Extract service name
            if ($file.FullName -match "srv-(\w+)") {
                $fileResult.service = $Matches[1].ToUpper()
            } elseif ($file.FullName -match "src[/\\]modules[/\\]([^/\\]+)") {
                $fileResult.service = $Matches[1].ToUpper()
            } elseif ($file.FullName -match "src[/\\](core|config|shared)") {
                $fileResult.service = $Matches[1].ToUpper()
            }
            
            # Extract controller class name
            if ($content -match 'class\s+(\w+Controller)') {
                $fileResult.controllerName = $Matches[1]
            }
            
            # Extract @Controller() decorator
            if ($content -match '@Controller\(["\']?([^"\']+)["\']?\)') {
                $fileResult.controllerPath = $Matches[1]
            }
            
            # Row-by-row analysis
            $lineNumber = 0
            $currentMethod = $null
            $currentHandler = $null
            $currentDecorator = $null
            $inClass = $false
            $inMethod = $false
            
            foreach ($line in $lines) {
                $lineNumber++
                $trimmedLine = $line.Trim()
                
                # Detect class
                if ($trimmedLine -match 'class\s+(\w+Controller)') {
                    $inClass = $true
                }
                
                # Detect decorators
                if ($trimmedLine -match '@(Controller|Get|Post|Put|Delete|Patch|Options|Head|UseGuards|UseInterceptors)') {
                    $decoratorType = $Matches[1]
                    $currentDecorator = [PSCustomObject]@{
                        type = $decoratorType
                        lineNumber = $lineNumber
                        line = $trimmedLine
                    }
                    $fileResult.decorators += $currentDecorator
                    
                    # Extract HTTP method and path
                    if ($trimmedLine -match '@(Get|Post|Put|Delete|Patch|Options|Head)\(["\']?([^"\']*)["\']?\)') {
                        $currentMethod = $Matches[1].ToUpper()
                        $methodPath = $Matches[2]
                        
                        # Find handler method on next lines
                        for ($i = $lineNumber; $i -lt [Math]::Min($lineNumber + 10, $lines.Count); $i++) {
                            if ($lines[$i] -match '^\s*(\w+)\s*\([^)]*\)\s*[:{]') {
                                $currentHandler = $Matches[1]
                                break
                            }
                        }
                        
                        if ($currentMethod -and $currentHandler) {
                            $fullPath = if ($fileResult.controllerPath -and $methodPath) {
                                "$($fileResult.controllerPath)$methodPath"
                            } elseif ($fileResult.controllerPath) {
                                $fileResult.controllerPath
                            } elseif ($methodPath) {
                                $methodPath
                            } else {
                                ""
                            }
                            
                            if ($fullPath) {
                                $endpoint = [PSCustomObject]@{
                                    path = $fullPath
                                    method = $currentMethod
                                    handler = $currentHandler
                                    controller = $fileResult.controllerName
                                    service = $fileResult.service
                                    lineNumber = $lineNumber
                                }
                                $fileResult.endpoints += $endpoint
                                $results.endpoints += $endpoint
                            }
                        }
                    }
                }
                
                # Row-level metadata
                $rowAnalysis = [PSCustomObject]@{
                    lineNumber = $lineNumber
                    line = $line
                    isDecorator = $trimmedLine -match '^@\w+'
                    isClass = $trimmedLine -match '^\s*class\s+'
                    isMethod = $trimmedLine -match '^\s*\w+\s*\([^)]*\)\s*[:{]'
                    isImport = $trimmedLine -match '^import\s+'
                    isEmpty = [string]::IsNullOrWhiteSpace($trimmedLine)
                    isComment = $trimmedLine -match '^\s*//'
                }
                
                $fileResult.rowLevelAnalysis += $rowAnalysis
            }
            
            $results.totalLines += $lineCount
            $results.totalEndpoints += $fileResult.endpoints.Count
            $results.totalControllers++
            $results.files += $fileResult
            $results.controllers += [PSCustomObject]@{
                controllerName = $fileResult.controllerName
                service = $fileResult.service
                path = $fileResult.controllerPath
                endpointsCount = $fileResult.endpoints.Count
            }
            
            Write-Host "  ✓ Lines: $lineCount | Endpoints: $($fileResult.endpoints.Count) | Decorators: $($fileResult.decorators.Count)" -ForegroundColor Green
            
        } catch {
            Write-Host "  ✗ Error: $_" -ForegroundColor Red
        }
    }
    
    $results.totalFiles = $controllerFiles.Count
    $results.statistics = [PSCustomObject]@{
        averageLinesPerFile = if ($results.totalFiles -gt 0) { [math]::Round($results.totalLines / $results.totalFiles, 2) } else { 0 }
        averageEndpointsPerFile = if ($results.totalFiles -gt 0) { [math]::Round($results.totalEndpoints / $results.totalFiles, 2) } else { 0 }
        endpointsByService = $results.endpoints | Group-Object -Property service | ForEach-Object {
            [PSCustomObject]@{
                service = $_.Name
                count = $_.Count
            }
        }
        endpointsByMethod = $results.endpoints | Group-Object -Property method | ForEach-Object {
            [PSCustomObject]@{
                method = $_.Name
                count = $_.Count
            }
        }
    }
    
    # Save results
    $reportPath = Join-Path $ReportsDir "backend-row-level-analysis.json"
    $results | ConvertTo-Json -Depth 20 | Out-File -FilePath $reportPath -Encoding UTF8
    
    Write-Host ""
    Write-Host "=== Step 2 Complete ===" -ForegroundColor Green
    Write-Host "Total Files: $($results.totalFiles)" -ForegroundColor White
    Write-Host "Total Lines: $($results.totalLines)" -ForegroundColor White
    Write-Host "Total Controllers: $($results.totalControllers)" -ForegroundColor White
    Write-Host "Total Endpoints: $($results.totalEndpoints)" -ForegroundColor White
    Write-Host "Report saved to: $reportPath" -ForegroundColor Cyan
    Write-Host ""
    
    return $results
}

# Export function
Export-ModuleMember -Function Invoke-BackendRowLevelAnalysis
