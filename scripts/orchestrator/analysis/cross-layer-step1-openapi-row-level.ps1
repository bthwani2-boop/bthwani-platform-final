# ======================================================
# Step 1: OpenAPI Row-Level Analysis
# فحص عميق على مستوى الصفوف لملفات OpenAPI
# ======================================================

function Invoke-OpenAPIRowLevelAnalysis {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$ReportsDir
    )
    
    Write-Host "=== Step 1: OpenAPI Row-Level Analysis ===" -ForegroundColor Cyan
    Write-Host "Analyzing OpenAPI files at row level (100% precision)" -ForegroundColor White
    Write-Host ""
    
    if (-not $ReportsDir) {
        $ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports" "step1-openapi"
    }
    if (-not (Test-Path $ReportsDir)) {
        New-Item -ItemType Directory -Path $ReportsDir -Force | Out-Null
    }
    
    $results = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalFiles = 0
        totalLines = 0
        totalOperations = 0
        files = @()
        operations = @()
        statistics = @{}
    }
    
    # Find all OpenAPI files
    $openApiFiles = @()
    
    # 1. contracts/services/
    $contractsServices = Join-Path $RepoRoot "contracts" "services"
    if (Test-Path $contractsServices) {
        $openApiFiles += Get-ChildItem -Path $contractsServices -Include "*.openapi.yaml", "*.yaml" -ErrorAction SilentlyContinue
    }
    
    # 2. contracts/master/
    $contractsMaster = Join-Path $RepoRoot "contracts" "master"
    if (Test-Path $contractsMaster) {
        $openApiFiles += Get-ChildItem -Path $contractsMaster -Include "Master_OpenAPI.yaml", "*.yaml" -ErrorAction SilentlyContinue
    }
    
    # 3. registry/master/
    $registryMaster = Join-Path $RepoRoot "registry" "master"
    if (Test-Path $registryMaster) {
        $openApiFiles += Get-ChildItem -Path $registryMaster -Include "Master_*.yaml", "*.yaml" -ErrorAction SilentlyContinue
    }
    
    # Remove duplicates
    $openApiFiles = $openApiFiles | Sort-Object FullName -Unique
    
    Write-Host "Found $($openApiFiles.Count) OpenAPI files" -ForegroundColor Green
    Write-Host ""
    
    $fileIndex = 0
    foreach ($file in $openApiFiles) {
        $fileIndex++
        Write-Host "[$fileIndex/$($openApiFiles.Count)] Analyzing: $($file.Name)" -ForegroundColor Yellow
        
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
                operations = @()
                paths = @()
                schemas = @()
                rowLevelAnalysis = @()
            }
            
            # Extract service name
            if ($file.FullName -match "contracts[/\\]services[/\\]([^/\\]+)\.openapi") {
                $fileResult.service = $Matches[1].ToUpper()
            } elseif ($file.Name -match "^([a-z]+)\.openapi\.yaml$") {
                $fileResult.service = $Matches[1].ToUpper()
            }
            
            # Row-by-row analysis
            $lineNumber = 0
            $currentPath = $null
            $currentMethod = $null
            $currentOperationId = $null
            $inPath = $false
            $inOperation = $false
            $indentLevel = 0
            
            foreach ($line in $lines) {
                $lineNumber++
                $trimmedLine = $line.TrimStart()
                $indentLevel = ($line.Length - $trimmedLine.Length) / 2
                
                # Detect paths
                if ($trimmedLine -match '^\s*/([^\s:]+):\s*$') {
                    $currentPath = "/$($Matches[1])"
                    $inPath = $true
                    $fileResult.paths += [PSCustomObject]@{
                        path = $currentPath
                        lineNumber = $lineNumber
                    }
                }
                
                # Detect HTTP methods
                if ($trimmedLine -match '^\s+(get|post|put|delete|patch|options|head):\s*$') {
                    $currentMethod = $Matches[1].ToUpper()
                    $inOperation = $true
                }
                
                # Detect operationId
                if ($trimmedLine -match 'operationId:\s*(.+)') {
                    $currentOperationId = $Matches[1].Trim()
                    if ($currentPath -and $currentMethod) {
                        $operation = [PSCustomObject]@{
                            operationId = $currentOperationId
                            path = $currentPath
                            method = $currentMethod
                            lineNumber = $lineNumber
                            service = $fileResult.service
                        }
                        $fileResult.operations += $operation
                        $results.operations += $operation
                    }
                }
                
                # Row-level metadata
                $rowAnalysis = [PSCustomObject]@{
                    lineNumber = $lineNumber
                    line = $line
                    indentLevel = $indentLevel
                    isPath = $trimmedLine -match '^\s*/[^\s:]+:\s*$'
                    isMethod = $trimmedLine -match '^\s+(get|post|put|delete|patch|options|head):\s*$'
                    isOperationId = $trimmedLine -match 'operationId:'
                    isSchema = $trimmedLine -match '^\s*(components|schemas|parameters|responses):'
                    isEmpty = [string]::IsNullOrWhiteSpace($trimmedLine)
                    isComment = $trimmedLine -match '^\s*#'
                }
                
                $fileResult.rowLevelAnalysis += $rowAnalysis
            }
            
            $results.totalLines += $lineCount
            $results.totalOperations += $fileResult.operations.Count
            $results.files += $fileResult
            
            Write-Host "  ✓ Lines: $lineCount | Operations: $($fileResult.operations.Count) | Paths: $($fileResult.paths.Count)" -ForegroundColor Green
            
        } catch {
            Write-Host "  ✗ Error: $_" -ForegroundColor Red
        }
    }
    
    $results.totalFiles = $openApiFiles.Count
    $results.statistics = [PSCustomObject]@{
        averageLinesPerFile = if ($results.totalFiles -gt 0) { [math]::Round($results.totalLines / $results.totalFiles, 2) } else { 0 }
        averageOperationsPerFile = if ($results.totalFiles -gt 0) { [math]::Round($results.totalOperations / $results.totalFiles, 2) } else { 0 }
        operationsByService = $results.operations | Group-Object -Property service | ForEach-Object {
            [PSCustomObject]@{
                service = $_.Name
                count = $_.Count
            }
        }
    }
    
    # Save results
    $reportPath = Join-Path $ReportsDir "openapi-row-level-analysis.json"
    $results | ConvertTo-Json -Depth 20 | Out-File -FilePath $reportPath -Encoding UTF8
    
    Write-Host ""
    Write-Host "=== Step 1 Complete ===" -ForegroundColor Green
    Write-Host "Total Files: $($results.totalFiles)" -ForegroundColor White
    Write-Host "Total Lines: $($results.totalLines)" -ForegroundColor White
    Write-Host "Total Operations: $($results.totalOperations)" -ForegroundColor White
    Write-Host "Report saved to: $reportPath" -ForegroundColor Cyan
    Write-Host ""
    
    return $results
}

# Export function
Export-ModuleMember -Function Invoke-OpenAPIRowLevelAnalysis
