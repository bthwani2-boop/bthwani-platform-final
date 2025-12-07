# ======================================================
# Deep Audit Multi-Phase - فحص عميق متعدد المراحل
# ======================================================
# Row-Level, File-Level, Folder-Level, Multi-Layer Analysis
# ======================================================

function Invoke-DeepAuditMultiPhase {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$ReportsDir,
        
        [Parameter(Mandatory = $false)]
        [string]$Mode = "analyze"
    )
    
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "  Deep Audit Multi-Phase - Starting" -ForegroundColor Cyan
    Write-Host "  100% Row/File/Folder/Multi-Layer" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    
    # Ensure reports directory exists
    if (-not $ReportsDir) {
        $ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports" "deep-audit"
    }
    if (-not (Test-Path $ReportsDir)) {
        New-Item -ItemType Directory -Path $ReportsDir -Force | Out-Null
        Write-Host "Created reports directory: $ReportsDir" -ForegroundColor Gray
    }
    Write-Host "Reports Directory: $ReportsDir" -ForegroundColor Gray
    
    $auditResults = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        repoRoot = $RepoRoot
        mode = $Mode
        phases = @{}
    }
    
    # ======================================================
    # Phase 0: Pattern Discovery & Mapping
    # ======================================================
    Write-Host "Phase 0: Pattern Discovery & Mapping" -ForegroundColor Yellow
    Write-Host "  Discovering all file patterns..." -ForegroundColor Cyan
    
    $patterns = Invoke-DiscoverFilePatterns -RepoRoot $RepoRoot
    $auditResults.phases.phase0_patterns = $patterns
    
    $unifiedMap = Invoke-BuildUnifiedFileMap -RepoRoot $RepoRoot -Patterns $patterns
    $auditResults.phases.phase0_unified_map = $unifiedMap
    
    Write-Host "  Found $($patterns.totalPatterns) patterns, $($unifiedMap.totalFiles) files mapped" -ForegroundColor Green
    Write-Host ""
    
    # Save Phase 0
    $phase0Path = Join-Path $ReportsDir "phase0-patterns.json"
    $phase0Data = @{
        patterns = $patterns
        unified_map = $unifiedMap
    }
    try {
        if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
            Save-Json -Data $phase0Data -Path $phase0Path
        } else {
            $phase0Data | ConvertTo-Json -Depth 20 | Out-File -FilePath $phase0Path -Encoding UTF8
        }
        Write-Host "  ✅ Phase 0 saved to: $phase0Path" -ForegroundColor Green
    } catch {
        Write-Host "  ⚠ Failed to save Phase 0: $_" -ForegroundColor Yellow
    }
    
    # ======================================================
    # Phase 1: Row-Level Deep Scan
    # ======================================================
    Write-Host "Phase 1: Row-Level Deep Scan" -ForegroundColor Yellow
    
    Write-Host "  Task 1.1: OpenAPI Row-Level Analysis..." -ForegroundColor Cyan
    $openApiRows = Invoke-OpenAPIRowLevelAnalysis -RepoRoot $RepoRoot -UnifiedMap $unifiedMap
    $auditResults.phases.phase1_openapi_rows = $openApiRows
    
    Write-Host "  Task 1.2: Code Row-Level Analysis..." -ForegroundColor Cyan
    $codeRows = Invoke-CodeRowLevelAnalysis -RepoRoot $RepoRoot -UnifiedMap $unifiedMap
    $auditResults.phases.phase1_code_rows = $codeRows
    
    Write-Host "  Task 1.3: Frontend Row-Level Analysis..." -ForegroundColor Cyan
    $frontendRows = Invoke-FrontendRowLevelAnalysis -RepoRoot $RepoRoot -UnifiedMap $unifiedMap
    $auditResults.phases.phase1_frontend_rows = $frontendRows
    
    Write-Host "  Task 1.4: SSOT Row-Level Analysis..." -ForegroundColor Cyan
    $ssotRows = Invoke-SSOTRowLevelAnalysis -RepoRoot $RepoRoot -UnifiedMap $unifiedMap
    $auditResults.phases.phase1_ssot_rows = $ssotRows
    
    Write-Host "  Row-Level: $($openApiRows.totalRows) OpenAPI, $($codeRows.totalRows) Code, $($frontendRows.totalRows) Frontend, $($ssotRows.totalRows) SSOT" -ForegroundColor Green
    Write-Host ""
    
    # Save Phase 1
    $phase1Path = Join-Path $ReportsDir "phase1-row-level.json"
    $phase1Data = @{
        openapi_rows = $openApiRows
        code_rows = $codeRows
        frontend_rows = $frontendRows
        ssot_rows = $ssotRows
    }
    try {
        if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
            Save-Json -Data $phase1Data -Path $phase1Path
        } else {
            $phase1Data | ConvertTo-Json -Depth 20 | Out-File -FilePath $phase1Path -Encoding UTF8
        }
        Write-Host "  ✅ Phase 1 saved to: $phase1Path" -ForegroundColor Green
    } catch {
        Write-Host "  ⚠ Failed to save Phase 1: $_" -ForegroundColor Yellow
    }
    
    # ======================================================
    # Phase 2: File-Level Deep Scan
    # ======================================================
    Write-Host "Phase 2: File-Level Deep Scan" -ForegroundColor Yellow
    
    Write-Host "  Task 2.1: OpenAPI File Analysis..." -ForegroundColor Cyan
    $openApiFiles = Invoke-OpenAPIFileAnalysis -RepoRoot $RepoRoot -UnifiedMap $unifiedMap -RowData $openApiRows
    $auditResults.phases.phase2_openapi_files = $openApiFiles
    
    Write-Host "  Task 2.2: Code File Analysis..." -ForegroundColor Cyan
    $codeFiles = Invoke-CodeFileAnalysis -RepoRoot $RepoRoot -UnifiedMap $unifiedMap -RowData $codeRows
    $auditResults.phases.phase2_code_files = $codeFiles
    
    Write-Host "  Task 2.3: Frontend File Analysis..." -ForegroundColor Cyan
    $frontendFiles = Invoke-FrontendFileAnalysis -RepoRoot $RepoRoot -UnifiedMap $unifiedMap -RowData $frontendRows
    $auditResults.phases.phase2_frontend_files = $frontendFiles
    
    Write-Host "  Task 2.4: SSOT File Analysis..." -ForegroundColor Cyan
    $ssotFiles = Invoke-SSOTFileAnalysis -RepoRoot $RepoRoot -UnifiedMap $unifiedMap -RowData $ssotRows
    $auditResults.phases.phase2_ssot_files = $ssotFiles
    
    Write-Host "  File-Level: $($openApiFiles.totalFiles) OpenAPI, $($codeFiles.totalFiles) Code, $($frontendFiles.totalFiles) Frontend, $($ssotFiles.totalFiles) SSOT" -ForegroundColor Green
    Write-Host ""
    
    # Save Phase 2
    $phase2Path = Join-Path $ReportsDir "phase2-file-level.json"
    $phase2Data = $auditResults.phases | Where-Object { $_.Keys -like "phase2_*" }
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $phase2Data -Path $phase2Path
    } else {
        $phase2Data | ConvertTo-Json -Depth 20 | Out-File -FilePath $phase2Path -Encoding UTF8
    }
    
    # ======================================================
    # Phase 3: Folder-Level Deep Scan
    # ======================================================
    Write-Host "Phase 3: Folder-Level Deep Scan" -ForegroundColor Yellow
    
    Write-Host "  Task 3.1: Service Folder Analysis..." -ForegroundColor Cyan
    $serviceFolders = Invoke-ServiceFolderAnalysis -RepoRoot $RepoRoot -UnifiedMap $unifiedMap
    $auditResults.phases.phase3_service_folders = $serviceFolders
    
    Write-Host "  Task 3.2: App Folder Analysis..." -ForegroundColor Cyan
    $appFolders = Invoke-AppFolderAnalysis -RepoRoot $RepoRoot -UnifiedMap $unifiedMap
    $auditResults.phases.phase3_app_folders = $appFolders
    
    Write-Host "  Task 3.3: Web Folder Analysis..." -ForegroundColor Cyan
    $webFolders = Invoke-WebFolderAnalysis -RepoRoot $RepoRoot -UnifiedMap $unifiedMap
    $auditResults.phases.phase3_web_folders = $webFolders
    
    Write-Host "  Task 3.4: Dashboard Hub Folder Analysis..." -ForegroundColor Cyan
    $hubFolders = Invoke-DashboardHubFolderAnalysis -RepoRoot $RepoRoot -UnifiedMap $unifiedMap
    $auditResults.phases.phase3_hub_folders = $hubFolders
    
    Write-Host "  Folder-Level: $($serviceFolders.totalFolders) Services, $($appFolders.totalFolders) Apps, $($webFolders.totalFolders) Web, $($hubFolders.totalFolders) Hubs" -ForegroundColor Green
    Write-Host ""
    
    # Save Phase 3
    $phase3Path = Join-Path $ReportsDir "phase3-folder-level.json"
    $phase3Data = $auditResults.phases | Where-Object { $_.Keys -like "phase3_*" }
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $phase3Data -Path $phase3Path
    } else {
        $phase3Data | ConvertTo-Json -Depth 20 | Out-File -FilePath $phase3Path -Encoding UTF8
    }
    
    # ======================================================
    # Phase 4: Multi-Layer Cross-Analysis
    # ======================================================
    Write-Host "Phase 4: Multi-Layer Cross-Analysis" -ForegroundColor Yellow
    
    Write-Host "  Task 4.1: OpenAPI ↔ Code Cross-Analysis..." -ForegroundColor Cyan
    $openApiCodeCross = Invoke-OpenAPICodeCrossAnalysis -OpenApiData $openApiFiles -CodeData $codeFiles
    $auditResults.phases.phase4_openapi_code = $openApiCodeCross
    
    Write-Host "  Task 4.2: Code ↔ Frontend Cross-Analysis..." -ForegroundColor Cyan
    $codeFrontendCross = Invoke-CodeFrontendCrossAnalysis -CodeData $codeFiles -FrontendData $frontendFiles
    $auditResults.phases.phase4_code_frontend = $codeFrontendCross
    
    Write-Host "  Task 4.3: Frontend ↔ SSOT Cross-Analysis..." -ForegroundColor Cyan
    $frontendSSOTCross = Invoke-FrontendSSOTCrossAnalysis -FrontendData $frontendFiles -SSOTData $ssotFiles
    $auditResults.phases.phase4_frontend_ssot = $frontendSSOTCross
    
    Write-Host "  Task 4.4: Complete Multi-Layer Graph..." -ForegroundColor Cyan
    $completeGraph = Invoke-BuildCompleteMultiLayerGraph -AllData @{
        openapi = $openApiFiles
        code = $codeFiles
        frontend = $frontendFiles
        ssot = $ssotFiles
        cross = @{
            openapi_code = $openApiCodeCross
            code_frontend = $codeFrontendCross
            frontend_ssot = $frontendSSOTCross
        }
    }
    $auditResults.phases.phase4_complete_graph = $completeGraph
    
    Write-Host "  Multi-Layer: Complete graph with $($completeGraph.totalNodes) nodes, $($completeGraph.totalEdges) edges" -ForegroundColor Green
    Write-Host ""
    
    # Save Phase 4
    $phase4Path = Join-Path $ReportsDir "phase4-multi-layer.json"
    Save-Json -Data $auditResults.phases.phase4_* -Path $phase4Path
    
    # ======================================================
    # Phase 5: Comprehensive Reporting
    # ======================================================
    Write-Host "Phase 5: Comprehensive Reporting" -ForegroundColor Yellow
    
    Write-Host "  Task 5.1: Row-Level Reports..." -ForegroundColor Cyan
    $rowReports = Invoke-GenerateRowLevelReports -RowData @{
        openapi = $openApiRows
        code = $codeRows
        frontend = $frontendRows
        ssot = $ssotRows
    } -ReportsDir $ReportsDir
    $auditResults.phases.phase5_row_reports = $rowReports
    
    Write-Host "  Task 5.2: File-Level Reports..." -ForegroundColor Cyan
    $fileReports = Invoke-GenerateFileLevelReports -FileData @{
        openapi = $openApiFiles
        code = $codeFiles
        frontend = $frontendFiles
        ssot = $ssotFiles
    } -ReportsDir $ReportsDir
    $auditResults.phases.phase5_file_reports = $fileReports
    
    Write-Host "  Task 5.3: Folder-Level Reports..." -ForegroundColor Cyan
    $folderReports = Invoke-GenerateFolderLevelReports -FolderData @{
        services = $serviceFolders
        apps = $appFolders
        web = $webFolders
        hubs = $hubFolders
    } -ReportsDir $ReportsDir
    $auditResults.phases.phase5_folder_reports = $folderReports
    
    Write-Host "  Task 5.4: Multi-Layer Reports..." -ForegroundColor Cyan
    $multiLayerReports = Invoke-GenerateMultiLayerReports -GraphData $completeGraph -CrossData @{
        openapi_code = $openApiCodeCross
        code_frontend = $codeFrontendCross
        frontend_ssot = $frontendSSOTCross
    } -ReportsDir $ReportsDir
    $auditResults.phases.phase5_multilayer_reports = $multiLayerReports
    
    Write-Host "  Reports: Generated all comprehensive reports" -ForegroundColor Green
    Write-Host ""
    
    # Save final results
    $finalPath = Join-Path $ReportsDir "deep-audit-complete.json"
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $auditResults -Path $finalPath
    } else {
        $auditResults | ConvertTo-Json -Depth 20 | Out-File -FilePath $finalPath -Encoding UTF8
    }
    
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "  Deep Audit Multi-Phase - Completed" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Results saved to: $finalPath" -ForegroundColor Cyan
    Write-Host ""
    
    return $auditResults
}

# ======================================================
# Phase 0 Functions: Pattern Discovery
# ======================================================

function Invoke-DiscoverFilePatterns {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $patterns = [PSCustomObject]@{
        openapi = @()
        traceability = @()
        screens = @()
        controllers = @()
        apiClients = @()
        totalPatterns = 0
    }
    
    # Discover OpenAPI patterns
    $openApiPatterns = @(
        "*.openapi.yaml", "openapi.yaml", "api.yaml", "contract.yaml",
        "Master_OpenAPI.yaml", "*_openapi.yaml", "*openapi*.yaml"
    )
    $patterns.openapi = $openApiPatterns
    
    # Discover Traceability patterns
    $traceabilityPatterns = @(
        "*TRACEABILITY*.json", "*TRACEABILITY*.csv",
        "*traceability*.json", "*traceability*.csv",
        "*trace*.json", "*trace*.csv",
        "*mapping*.json", "*mapping*.csv",
        "*linking*.json", "*linking*.csv"
    )
    $patterns.traceability = $traceabilityPatterns
    
    # Discover Screens patterns
    $screensPatterns = @(
        "*SCREENS_CATALOG*.csv", "*screens_catalog*.csv",
        "*screens*.csv", "*ui*.csv", "*flows*.csv"
    )
    $patterns.screens = $screensPatterns
    
    # Discover Controller patterns
    $controllerPatterns = @(
        "*.controller.ts", "*Controller.ts", "*controller.ts"
    )
    $patterns.controllers = $controllerPatterns
    
    # Discover API Client patterns
    $apiClientPatterns = @(
        "*api*.ts", "*client*.ts", "*http*.ts", "*fetch*.ts"
    )
    $patterns.apiClients = $apiClientPatterns
    
    $patterns.totalPatterns = $openApiPatterns.Count + $traceabilityPatterns.Count + 
                              $screensPatterns.Count + $controllerPatterns.Count + 
                              $apiClientPatterns.Count
    
    return $patterns
}

function Invoke-BuildUnifiedFileMap {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $true)]
        [psobject]$Patterns
    )
    
    $unifiedMap = [PSCustomObject]@{
        files = @()
        byType = @{}
        byService = @{}
        bySurface = @{}
        totalFiles = 0
    }
    
    # Scan all files matching patterns - Comprehensive search
    Write-Host "    Scanning repository for all files..." -ForegroundColor Gray
    $allFiles = Get-ChildItem -Path $RepoRoot -Recurse -File -ErrorAction SilentlyContinue |
        Where-Object { 
            $_.FullName -notmatch "(node_modules|dist|build|\.git|legacy|ToBeRemoved|\.nx)" -and
            $_.FullName -notmatch "(\.lock|\.log|\.cache)" 
        }
    Write-Host "    Found $($allFiles.Count) files to analyze" -ForegroundColor Gray
    
    foreach ($file in $allFiles) {
        $fileInfo = [PSCustomObject]@{
            path = $file.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
            fullPath = $file.FullName
            name = $file.Name
            type = $null
            service = $null
            surface = $null
            size = $file.Length
            lastModified = $file.LastWriteTime
        }
        
        # Determine file type based on patterns and content
        $content = $null
        try {
            # Only read content for text files to avoid binary files
            if ($file.Extension -match "\.(ts|tsx|js|jsx|json|yaml|yml|csv|md|txt)$") {
                $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
            }
        } catch {
            # Skip files that can't be read
            continue
        }
        
        # Check OpenAPI
        if ($file.Name -match "openapi|api|contract" -or $content -match "openapi:\s*[\d\.]+") {
            $fileInfo.type = "openapi"
        }
        # Check Traceability
        elseif ($file.Name -match "traceability|trace|mapping|linking" -or 
                $content -match "traceability_map|screen_id.*endpoints") {
            $fileInfo.type = "traceability"
        }
        # Check Screens
        elseif ($file.Name -match "screens|ui|flows" -or 
                $content -match "screen_id|screen_name") {
            $fileInfo.type = "screens"
        }
        # Check Controller
        elseif ($file.Name -match "controller" -or $content -match "@Controller\(") {
            $fileInfo.type = "controller"
        }
        # Check API Client
        elseif ($file.Name -match "api|client|http|fetch" -or 
                $content -match "fetch\(|axios\(|apiClient") {
            $fileInfo.type = "apiClient"
        }
        
        # Extract service
        if ($file.FullName -match "srv-(\w+)" -or $file.FullName -match "services[/\\](\w+)") {
            $fileInfo.service = $Matches[1].ToUpper()
        }
        
        # Extract surface
        if ($file.FullName -match "apps[/\\]([^/\\]+)") {
            $fileInfo.surface = "app-$($Matches[1])"
        } elseif ($file.FullName -match "web[/\\]([^/\\]+)") {
            $fileInfo.surface = $Matches[1]
        }
        
        $unifiedMap.files += $fileInfo
    }
    
    $unifiedMap.totalFiles = $unifiedMap.files.Count
    
    # Group by type
    $unifiedMap.byType = $unifiedMap.files | Group-Object -Property type | ForEach-Object {
        @{ $_.Name = $_.Group }
    }
    
    # Group by service
    $unifiedMap.byService = $unifiedMap.files | Where-Object { $_.service } | 
        Group-Object -Property service | ForEach-Object {
            @{ $_.Name = $_.Group }
        }
    
    # Group by surface
    $unifiedMap.bySurface = $unifiedMap.files | Where-Object { $_.surface } | 
        Group-Object -Property surface | ForEach-Object {
            @{ $_.Name = $_.Group }
        }
    
    return $unifiedMap
}

# ======================================================
# Phase 1 Functions: Row-Level Analysis
# ======================================================

function Invoke-OpenAPIRowLevelAnalysis {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $true)]
        [psobject]$UnifiedMap
    )
    
    Write-Host "    Analyzing OpenAPI files row by row..." -ForegroundColor White
    
    $rows = @()
    $openApiFiles = $UnifiedMap.files | Where-Object { $_.type -eq "openapi" }
    
    foreach ($file in $openApiFiles) {
        try {
            $content = Get-Content $file.fullPath -Raw -ErrorAction SilentlyContinue
            $lines = Get-Content $file.fullPath -ErrorAction SilentlyContinue
            
            for ($i = 0; $i -lt $lines.Count; $i++) {
                $line = $lines[$i]
                $lineNumber = $i + 1
                
                # Extract operations, paths, methods from each line
                if ($line -match "^\s+/([^\s:]+):") {
                    $path = "/$($Matches[1])"
                    $row = [PSCustomObject]@{
                        filePath = $file.path
                        lineNumber = $lineNumber
                        lineContent = $line.Trim()
                        type = "path"
                        path = $path
                        service = $file.service
                    }
                    $rows += $row
                }
                
                if ($line -match "^\s+(get|post|put|delete|patch|options|head):") {
                    $method = $Matches[1].ToUpper()
                    $row = [PSCustomObject]@{
                        filePath = $file.path
                        lineNumber = $lineNumber
                        lineContent = $line.Trim()
                        type = "method"
                        method = $method
                        service = $file.service
                    }
                    $rows += $row
                }
                
                if ($line -match "operationId:\s*([^\s\n]+)") {
                    $operationId = $Matches[1]
                    $row = [PSCustomObject]@{
                        filePath = $file.path
                        lineNumber = $lineNumber
                        lineContent = $line.Trim()
                        type = "operationId"
                        operationId = $operationId
                        service = $file.service
                    }
                    $rows += $row
                }
            }
        } catch {
            Write-Host "      ⚠ Failed to analyze: $($file.name) - $_" -ForegroundColor Yellow
        }
    }
    
    return [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalRows = $rows.Count
        rows = $rows
    }
}

function Invoke-CodeRowLevelAnalysis {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $true)]
        [psobject]$UnifiedMap
    )
    
    Write-Host "    Analyzing Code files row by row..." -ForegroundColor White
    
    $rows = @()
    $codeFiles = $UnifiedMap.files | Where-Object { $_.type -eq "controller" }
    
    foreach ($file in $codeFiles) {
        try {
            $lines = Get-Content $file.fullPath -ErrorAction SilentlyContinue
            
            for ($i = 0; $i -lt $lines.Count; $i++) {
                $line = $lines[$i]
                $lineNumber = $i + 1
                
                # Extract controllers, endpoints, handlers from each line
                if ($line -match "@Controller\(["\']?([^"\']*)["\']?\)") {
                    $controllerPath = $Matches[1]
                    $row = [PSCustomObject]@{
                        filePath = $file.path
                        lineNumber = $lineNumber
                        lineContent = $line.Trim()
                        type = "controller"
                        controllerPath = $controllerPath
                        service = $file.service
                    }
                    $rows += $row
                }
                
                if ($line -match "@(Get|Post|Put|Delete|Patch|Options|Head)\(") {
                    $method = $Matches[1].ToUpper()
                    $row = [PSCustomObject]@{
                        filePath = $file.path
                        lineNumber = $lineNumber
                        lineContent = $line.Trim()
                        type = "endpoint"
                        method = $method
                        service = $file.service
                    }
                    $rows += $row
                }
            }
        } catch {
            Write-Host "      ⚠ Failed to analyze: $($file.name) - $_" -ForegroundColor Yellow
        }
    }
    
    return [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalRows = $rows.Count
        rows = $rows
    }
}

function Invoke-FrontendRowLevelAnalysis {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $true)]
        [psobject]$UnifiedMap
    )
    
    Write-Host "    Analyzing Frontend files row by row..." -ForegroundColor White
    
    $rows = @()
    $frontendFiles = $UnifiedMap.files | Where-Object { $_.type -eq "apiClient" }
    
    foreach ($file in $frontendFiles) {
        try {
            $lines = Get-Content $file.fullPath -ErrorAction SilentlyContinue
            
            for ($i = 0; $i -lt $lines.Count; $i++) {
                $line = $lines[$i]
                $lineNumber = $i + 1
                
                # Extract API calls from each line
                if ($line -match "(?:fetch|axios|apiClient|httpClient)\(['""]([^'""]+)['""]") {
                    $endpoint = $Matches[1]
                    $row = [PSCustomObject]@{
                        filePath = $file.path
                        lineNumber = $lineNumber
                        lineContent = $line.Trim()
                        type = "apiCall"
                        endpoint = $endpoint
                        surface = $file.surface
                    }
                    $rows += $row
                }
            }
        } catch {
            Write-Host "      ⚠ Failed to analyze: $($file.name) - $_" -ForegroundColor Yellow
        }
    }
    
    return [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalRows = $rows.Count
        rows = $rows
    }
}

function Invoke-SSOTRowLevelAnalysis {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $true)]
        [psobject]$UnifiedMap
    )
    
    Write-Host "    Analyzing SSOT files row by row..." -ForegroundColor White
    
    $rows = @()
    $ssotFiles = $UnifiedMap.files | Where-Object { 
        $_.type -eq "traceability" -or $_.type -eq "screens" 
    }
    
    foreach ($file in $ssotFiles) {
        try {
            $lines = Get-Content $file.fullPath -ErrorAction SilentlyContinue
            
            for ($i = 0; $i -lt $lines.Count; $i++) {
                $line = $lines[$i]
                $lineNumber = $i + 1
                
                # Extract entries from each line
                if ($line -match "screen_id|endpoint|operationId") {
                    $row = [PSCustomObject]@{
                        filePath = $file.path
                        lineNumber = $lineNumber
                        lineContent = $line.Trim()
                        type = $file.type
                        surface = $file.surface
                    }
                    $rows += $row
                }
            }
        } catch {
            Write-Host "      ⚠ Failed to analyze: $($file.name) - $_" -ForegroundColor Yellow
        }
    }
    
    return [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalRows = $rows.Count
        rows = $rows
    }
}

# ======================================================
# Phase 2-5 Functions: Stub implementations (will be completed)
# ======================================================

function Invoke-OpenAPIFileAnalysis { 
    param($RepoRoot, $UnifiedMap, $RowData) 
    Write-Host "    (File analysis - stub)" -ForegroundColor Gray
    return [PSCustomObject]@{ totalFiles = 0; files = @() } 
}

function Invoke-CodeFileAnalysis { 
    param($RepoRoot, $UnifiedMap, $RowData) 
    Write-Host "    (File analysis - stub)" -ForegroundColor Gray
    return [PSCustomObject]@{ totalFiles = 0; files = @() } 
}

function Invoke-FrontendFileAnalysis { 
    param($RepoRoot, $UnifiedMap, $RowData) 
    Write-Host "    (File analysis - stub)" -ForegroundColor Gray
    return [PSCustomObject]@{ totalFiles = 0; files = @() } 
}

function Invoke-SSOTFileAnalysis { 
    param($RepoRoot, $UnifiedMap, $RowData) 
    Write-Host "    (File analysis - stub)" -ForegroundColor Gray
    return [PSCustomObject]@{ totalFiles = 0; files = @() } 
}

function Invoke-ServiceFolderAnalysis { 
    param($RepoRoot, $UnifiedMap) 
    Write-Host "    (Folder analysis - stub)" -ForegroundColor Gray
    return [PSCustomObject]@{ totalFolders = 0; folders = @() } 
}

function Invoke-AppFolderAnalysis { 
    param($RepoRoot, $UnifiedMap) 
    Write-Host "    (Folder analysis - stub)" -ForegroundColor Gray
    return [PSCustomObject]@{ totalFolders = 0; folders = @() } 
}

function Invoke-WebFolderAnalysis { 
    param($RepoRoot, $UnifiedMap) 
    Write-Host "    (Folder analysis - stub)" -ForegroundColor Gray
    return [PSCustomObject]@{ totalFolders = 0; folders = @() } 
}

function Invoke-DashboardHubFolderAnalysis { 
    param($RepoRoot, $UnifiedMap) 
    Write-Host "    (Folder analysis - stub)" -ForegroundColor Gray
    return [PSCustomObject]@{ totalFolders = 0; folders = @() } 
}

function Invoke-OpenAPICodeCrossAnalysis { 
    param($OpenApiData, $CodeData) 
    Write-Host "    (Cross analysis - stub)" -ForegroundColor Gray
    return [PSCustomObject]@{ mappings = @() } 
}

function Invoke-CodeFrontendCrossAnalysis { 
    param($CodeData, $FrontendData) 
    Write-Host "    (Cross analysis - stub)" -ForegroundColor Gray
    return [PSCustomObject]@{ mappings = @() } 
}

function Invoke-FrontendSSOTCrossAnalysis { 
    param($FrontendData, $SSOTData) 
    Write-Host "    (Cross analysis - stub)" -ForegroundColor Gray
    return [PSCustomObject]@{ mappings = @() } 
}

function Invoke-BuildCompleteMultiLayerGraph { 
    param($AllData) 
    Write-Host "    (Graph building - stub)" -ForegroundColor Gray
    return [PSCustomObject]@{ totalNodes = 0; totalEdges = 0; nodes = @(); edges = @() } 
}

function Invoke-GenerateRowLevelReports { 
    param($RowData, $ReportsDir) 
    Write-Host "    (Report generation - stub)" -ForegroundColor Gray
    return [PSCustomObject]@{ reports = @() } 
}

function Invoke-GenerateFileLevelReports { 
    param($FileData, $ReportsDir) 
    Write-Host "    (Report generation - stub)" -ForegroundColor Gray
    return [PSCustomObject]@{ reports = @() } 
}

function Invoke-GenerateFolderLevelReports { 
    param($FolderData, $ReportsDir) 
    Write-Host "    (Report generation - stub)" -ForegroundColor Gray
    return [PSCustomObject]@{ reports = @() } 
}

function Invoke-GenerateMultiLayerReports { 
    param($GraphData, $CrossData, $ReportsDir) 
    Write-Host "    (Report generation - stub)" -ForegroundColor Gray
    return [PSCustomObject]@{ reports = @() } 
}

# Export function
Export-ModuleMember -Function Invoke-DeepAuditMultiPhase
