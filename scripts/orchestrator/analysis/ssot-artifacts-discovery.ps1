# ======================================================
# SSOT Artifacts Discovery - Batch 1.4
# ======================================================
# Task 1.4.1: Load TRACEABILITY Files
# Task 1.4.2: Load SCREENS_CATALOG Files
# Task 1.4.3: Load Master Files
# Task 1.4.4: Load RUNTIME_VARS_CATALOG
# ======================================================

function Invoke-SSOTArtifactsDiscovery {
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
    
    Write-Host "=== SSOT Artifacts Discovery ===" -ForegroundColor Cyan
    Write-Host "Batch 1.4: Load SSOT Artifacts" -ForegroundColor Yellow
    
    # ======================================================
    # Task 1.4.1: Load TRACEABILITY Files
    # ======================================================
    Write-Host "`n[Task 1.4.1] Loading TRACEABILITY files..." -ForegroundColor Cyan
    
    $traceabilityFiles = @()
    $traceabilityIndex = @()
    
    # Search patterns
    $traceabilityPatterns = @(
        (Join-Path $RepoRoot "TRACEABILITY" "apps" "*.json"),
        (Join-Path $RepoRoot "TRACEABILITY" "apps" "*.csv"),
        (Join-Path $RepoRoot "TRACEABILITY" "web" "*.json"),
        (Join-Path $RepoRoot "TRACEABILITY" "web" "*.csv"),
        (Join-Path $RepoRoot "registry" "master" "Master_TRACEABILITY.csv"),
        (Join-Path $RepoRoot "artifacts" "**" "Master_TRACEABILITY.csv")
    )
    
    foreach ($pattern in $traceabilityPatterns) {
        $found = Get-ChildItem -Path $pattern -Recurse -ErrorAction SilentlyContinue
        $traceabilityFiles += $found
    }
    
    # Also search by name
    $allFiles = Get-ChildItem -Path $RepoRoot -Recurse -ErrorAction SilentlyContinue | Where-Object {
        $_.Name -match 'traceability' -or $_.Name -match 'screen_id'
    }
    $traceabilityFiles += $allFiles
    
    $traceabilityFiles = $traceabilityFiles | Select-Object -Unique
    
    Write-Host "  Found $($traceabilityFiles.Count) TRACEABILITY files" -ForegroundColor Gray
    
    foreach ($file in $traceabilityFiles) {
        $relativePath = $file.FullName.Replace($RepoRoot, '').TrimStart('\', '/').Replace('\', '/')
        
        try {
            $entries = @()
            
            if ($file.Extension -eq ".json") {
                $jsonData = Get-Content $file.FullName -Raw | ConvertFrom-Json
                
                # Handle different JSON structures
                if ($jsonData -is [Array]) {
                    $entries = $jsonData
                } elseif ($jsonData.PSObject.Properties.Name -contains "screens" -or $jsonData.PSObject.Properties.Name -contains "entries") {
                    $entries = if ($jsonData.screens) { $jsonData.screens } else { $jsonData.entries }
                } else {
                    $entries = @($jsonData)
                }
                
                foreach ($entry in $entries) {
                    $traceabilityEntry = [PSCustomObject]@{
                        surfaceId = if ($entry.surfaceId) { $entry.surfaceId } elseif ($entry.surface_id) { $entry.surface_id } else { "" }
                        screenId = if ($entry.screenId) { $entry.screenId } elseif ($entry.screen_id) { $entry.screen_id } else { "" }
                        operationId = if ($entry.operationId) { $entry.operationId } elseif ($entry.operation_id) { $entry.operation_id } else { "" }
                        endpoint = if ($entry.endpoint) { $entry.endpoint } elseif ($entry.path) { $entry.path } else { "" }
                        httpMethod = if ($entry.httpMethod) { $entry.httpMethod } elseif ($entry.method) { $entry.method } else { "" }
                        sourceFile = $relativePath
                        rawEntry = $entry
                    }
                    $traceabilityIndex += $traceabilityEntry
                }
            } elseif ($file.Extension -eq ".csv") {
                $csvData = Import-Csv $file.FullName -Encoding UTF8
                
                foreach ($row in $csvData) {
                    $traceabilityEntry = [PSCustomObject]@{
                        surfaceId = if ($row.surfaceId) { $row.surfaceId } elseif ($row.surface_id) { $row.surface_id } else { "" }
                        screenId = if ($row.screenId) { $row.screenId } elseif ($row.screen_id) { $row.screen_id } else { "" }
                        operationId = if ($row.operationId) { $row.operationId } elseif ($row.operation_id) { $row.operation_id } else { "" }
                        endpoint = if ($row.endpoint) { $row.endpoint } elseif ($row.path) { $row.path } else { "" }
                        httpMethod = if ($row.httpMethod) { $row.httpMethod } elseif ($row.method) { $row.method } else { "" }
                        sourceFile = $relativePath
                        rawEntry = $row
                    }
                    $traceabilityIndex += $traceabilityEntry
                }
            }
        } catch {
            Write-Warning "  Error loading $relativePath : $_"
        }
    }
    
    Write-Host "  Loaded $($traceabilityIndex.Count) TRACEABILITY entries" -ForegroundColor Green
    
    # Detect conflicts
    $conflicts = @()
    $byScreen = $traceabilityIndex | Group-Object { "$($_.surfaceId):$($_.screenId)" }
    foreach ($group in $byScreen) {
        if ($group.Count -gt 1) {
            $uniqueEndpoints = ($group.Group | Where-Object { $_.endpoint } | Select-Object -ExpandProperty endpoint -Unique)
            if ($uniqueEndpoints.Count -gt 1) {
                $conflicts += [PSCustomObject]@{
                    key = $group.Name
                    entries = $group.Group
                    conflictType = "different_endpoints"
                }
            }
        }
    }
    
    Write-Host "  Found $($conflicts.Count) conflicts" -ForegroundColor $(if ($conflicts.Count -eq 0) { "Green" } else { "Yellow" })
    
    # ======================================================
    # Task 1.4.2: Load SCREENS_CATALOG Files
    # ======================================================
    Write-Host "`n[Task 1.4.2] Loading SCREENS_CATALOG files..." -ForegroundColor Cyan
    
    $screensCatalogFiles = @()
    $screensCatalogIndex = @()
    
    # Search patterns
    $screensPatterns = @(
        (Join-Path $RepoRoot "apps" "*" "SCREENS_CATALOG.csv"),
        (Join-Path $RepoRoot "dashboards" "**" "SCREENS_CATALOG.csv"),
        (Join-Path $RepoRoot "registry" "master" "Master_SCREENS_CATALOG.csv"),
        (Join-Path $RepoRoot "artifacts" "**" "Master_SCREENS_CATALOG.csv"),
        (Join-Path $RepoRoot "contracts" "ui" "Master_SCREENS_CATALOG.csv")
    )
    
    foreach ($pattern in $screensPatterns) {
        $found = Get-ChildItem -Path $pattern -Recurse -ErrorAction SilentlyContinue
        $screensCatalogFiles += $found
    }
    
    # Also search by name
    $allScreensFiles = Get-ChildItem -Path $RepoRoot -Recurse -ErrorAction SilentlyContinue | Where-Object {
        $_.Name -match 'screens_catalog' -or $_.Name -match 'screen_id'
    }
    $screensCatalogFiles += $allScreensFiles
    
    $screensCatalogFiles = $screensCatalogFiles | Select-Object -Unique
    
    Write-Host "  Found $($screensCatalogFiles.Count) SCREENS_CATALOG files" -ForegroundColor Gray
    
    foreach ($file in $screensCatalogFiles) {
        $relativePath = $file.FullName.Replace($RepoRoot, '').TrimStart('\', '/').Replace('\', '/')
        
        try {
            if ($file.Extension -eq ".csv") {
                $csvData = Import-Csv $file.FullName -Encoding UTF8
                
                foreach ($row in $csvData) {
                    $screenEntry = [PSCustomObject]@{
                        surfaceId = if ($row.surfaceId) { $row.surfaceId } elseif ($row.surface_id) { $row.surface_id } else { "" }
                        screenId = if ($row.screenId) { $row.screenId } elseif ($row.screen_id) { $row.screen_id } else { "" }
                        screenName = if ($row.screenName) { $row.screenName } elseif ($row.screen_name) { $row.screen_name } else { "" }
                        hubId = if ($row.hubId) { $row.hubId } elseif ($row.hub_id) { $row.hub_id } else { "" }
                        route = if ($row.route) { $row.route } elseif ($row.path) { $row.path } else { "" }
                        sourceFile = $relativePath
                        rawEntry = $row
                    }
                    $screensCatalogIndex += $screenEntry
                }
            }
        } catch {
            Write-Warning "  Error loading $relativePath : $_"
        }
    }
    
    Write-Host "  Loaded $($screensCatalogIndex.Count) screen entries" -ForegroundColor Green
    
    # Try to link screens to actual files
    $screensWithFiles = 0
    foreach ($screen in $screensCatalogIndex) {
        $screenFile = $null
        
        # Try to find screen file based on screenId
        if ($screen.screenId) {
            $possiblePaths = @(
                (Join-Path $RepoRoot "apps" "*" "src" "screens" "*" "$($screen.screenId)*.tsx"),
                (Join-Path $RepoRoot "apps" "*" "src" "screens" "*" "$($screen.screenId)*.ts"),
                (Join-Path $RepoRoot "web" "*" "src" "app" "*" "$($screen.screenId)*.tsx"),
                (Join-Path $RepoRoot "web" "*" "src" "pages" "*" "$($screen.screenId)*.tsx")
            )
            
            foreach ($pathPattern in $possiblePaths) {
                $found = Get-ChildItem -Path $pathPattern -ErrorAction SilentlyContinue | Select-Object -First 1
                if ($found) {
                    $screen | Add-Member -NotePropertyName "filePath" -NotePropertyValue ($found.FullName.Replace($RepoRoot, '').TrimStart('\', '/').Replace('\', '/')) -Force
                    $screensWithFiles++
                    break
                }
            }
        }
    }
    
    Write-Host "  Linked $screensWithFiles screens to actual files" -ForegroundColor Gray
    
    # ======================================================
    # Task 1.4.3: Load Master Files
    # ======================================================
    Write-Host "`n[Task 1.4.3] Loading Master files..." -ForegroundColor Cyan
    
    $masterFiles = @()
    $masterFilesIndex = @()
    
    # Search patterns
    $masterPatterns = @(
        (Join-Path $RepoRoot "contracts" "master" "Master_OpenAPI.yaml"),
        (Join-Path $RepoRoot "registry" "master" "Master_*.csv"),
        (Join-Path $RepoRoot "registry" "master" "Master_*.json"),
        (Join-Path $RepoRoot "artifacts" "**" "Master_*.yaml"),
        (Join-Path $RepoRoot "artifacts" "**" "Master_*.csv")
    )
    
    foreach ($pattern in $masterPatterns) {
        $found = Get-ChildItem -Path $pattern -Recurse -ErrorAction SilentlyContinue
        $masterFiles += $found
    }
    
    # Also search by name
    $allMasterFiles = Get-ChildItem -Path $RepoRoot -Recurse -ErrorAction SilentlyContinue | Where-Object {
        $_.Name -match '^Master_'
    }
    $masterFiles += $allMasterFiles
    
    $masterFiles = $masterFiles | Select-Object -Unique
    
    Write-Host "  Found $($masterFiles.Count) Master files" -ForegroundColor Gray
    
    foreach ($file in $masterFiles) {
        $relativePath = $file.FullName.Replace($RepoRoot, '').TrimStart('\', '/').Replace('\', '/')
        
        $fileType = "unknown"
        $description = ""
        
        if ($file.Name -match 'Master_OpenAPI') {
            $fileType = "OpenAPI"
            $description = "Master OpenAPI contract with all operations"
        } elseif ($file.Name -match 'Master_SCREENS') {
            $fileType = "Screens"
            $description = "Master screens catalog"
        } elseif ($file.Name -match 'Master_OPERATIONS') {
            $fileType = "Operations"
            $description = "Master operations catalog"
        } elseif ($file.Name -match 'Master_TRACEABILITY') {
            $fileType = "Traceability"
            $description = "Master traceability mapping"
        } elseif ($file.Name -match 'Master_RUNTIME_VARS') {
            $fileType = "RuntimeVars"
            $description = "Master runtime variables catalog"
        } elseif ($file.Name -match 'Master_SERVICES') {
            $fileType = "Services"
            $description = "Master services classification"
        } elseif ($file.Name -match 'Master_ROUTES') {
            $fileType = "Routes"
            $description = "Master routes catalog"
        }
        
        $masterEntry = [PSCustomObject]@{
            filePath = $relativePath
            fileName = $file.Name
            fileType = $fileType
            description = $description
            sizeBytes = $file.Length
            lastModified = $file.LastWriteTime.ToString("o")
        }
        
        $masterFilesIndex += $masterEntry
    }
    
    Write-Host "  Indexed $($masterFilesIndex.Count) Master files" -ForegroundColor Green
    
    # ======================================================
    # Task 1.4.4: Load RUNTIME_VARS_CATALOG
    # ======================================================
    Write-Host "`n[Task 1.4.4] Loading RUNTIME_VARS_CATALOG..." -ForegroundColor Cyan
    
    $runtimeVarsFiles = @()
    $runtimeVarsIndex = @()
    
    # Search patterns
    $runtimePatterns = @(
        (Join-Path $RepoRoot "runtime" "RUNTIME_VARS_CATALOG.csv"),
        (Join-Path $RepoRoot "registry" "master" "Master_RUNTIME_VARS_CATALOG.csv"),
        (Join-Path $RepoRoot "artifacts" "**" "Master_RUNTIME_VARS_CATALOG.csv"),
        (Join-Path $RepoRoot "contracts" "runtime" "Master_RUNTIME_VARS_CATALOG.csv")
    )
    
    foreach ($pattern in $runtimePatterns) {
        $found = Get-ChildItem -Path $pattern -Recurse -ErrorAction SilentlyContinue
        $runtimeVarsFiles += $found
    }
    
    $runtimeVarsFiles = $runtimeVarsFiles | Select-Object -Unique
    
    Write-Host "  Found $($runtimeVarsFiles.Count) RUNTIME_VARS_CATALOG files" -ForegroundColor Gray
    
    foreach ($file in $runtimeVarsFiles) {
        $relativePath = $file.FullName.Replace($RepoRoot, '').TrimStart('\', '/').Replace('\', '/')
        
        try {
            if ($file.Extension -eq ".csv") {
                $csvData = Import-Csv $file.FullName -Encoding UTF8
                
                foreach ($row in $csvData) {
                    $varKey = if ($row.varKey) { $row.varKey } elseif ($row.var_key) { $row.var_key } elseif ($row.key) { $row.key } else { "" }
                    $scope = if ($row.scope) { $row.scope } else { "" }
                    $serviceCode = if ($row.serviceCode) { $row.serviceCode } elseif ($row.service_code) { $row.service_code } else { "" }
                    $surfaceId = if ($row.surfaceId) { $row.surfaceId } elseif ($row.surface_id) { $row.surface_id } else { "" }
                    
                    $varEntry = [PSCustomObject]@{
                        varKey = $varKey
                        scope = $scope
                        serviceCode = $serviceCode
                        surfaceId = $surfaceId
                        defaultValue = if ($row.defaultValue) { $row.defaultValue } elseif ($row.default) { $row.default } else { "" }
                        description = if ($row.description) { $row.description } else { "" }
                        type = if ($row.type) { $row.type } else { "" }
                        sourceFile = $relativePath
                        rawEntry = $row
                    }
                    $runtimeVarsIndex += $varEntry
                }
            }
        } catch {
            Write-Warning "  Error loading $relativePath : $_"
        }
    }
    
    Write-Host "  Loaded $($runtimeVarsIndex.Count) runtime variables" -ForegroundColor Green
    
    # ======================================================
    # Generate Reports
    # ======================================================
    
    # Task 1.4.1 Report
    $traceabilityReport = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalFiles = $traceabilityFiles.Count
        totalEntries = $traceabilityIndex.Count
        conflicts = $conflicts
        entries = $traceabilityIndex
    }
    
    $traceabilityReportPath = Join-Path $ReportsDir "traceability-index.json"
    $traceabilityReport | ConvertTo-Json -Depth 10 | Out-File $traceabilityReportPath -Encoding UTF8
    Write-Host "`n✅ TRACEABILITY index saved to: $traceabilityReportPath" -ForegroundColor Green
    
    # Task 1.4.2 Report
    $screensReport = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalFiles = $screensCatalogFiles.Count
        totalScreens = $screensCatalogIndex.Count
        screensWithFiles = $screensWithFiles
        screens = $screensCatalogIndex
    }
    
    $screensReportPath = Join-Path $ReportsDir "screens-catalog-index.json"
    $screensReport | ConvertTo-Json -Depth 10 | Out-File $screensReportPath -Encoding UTF8
    Write-Host "✅ SCREENS_CATALOG index saved to: $screensReportPath" -ForegroundColor Green
    
    # Task 1.4.3 Report
    $masterReport = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalFiles = $masterFilesIndex.Count
        files = $masterFilesIndex
    }
    
    $masterReportPath = Join-Path $ReportsDir "master-files-index.json"
    $masterReport | ConvertTo-Json -Depth 10 | Out-File $masterReportPath -Encoding UTF8
    Write-Host "✅ Master files index saved to: $masterReportPath" -ForegroundColor Green
    
    # Task 1.4.4 Report
    $runtimeVarsReport = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalFiles = $runtimeVarsFiles.Count
        totalVars = $runtimeVarsIndex.Count
        variables = $runtimeVarsIndex
    }
    
    $runtimeVarsReportPath = Join-Path $ReportsDir "runtime-vars-index.json"
    $runtimeVarsReport | ConvertTo-Json -Depth 10 | Out-File $runtimeVarsReportPath -Encoding UTF8
    Write-Host "✅ RUNTIME_VARS index saved to: $runtimeVarsReportPath" -ForegroundColor Green
    
    # Overall summary
    Write-Host "`n=== Summary ===" -ForegroundColor Cyan
    Write-Host "  TRACEABILITY: $($traceabilityIndex.Count) entries from $($traceabilityFiles.Count) files" -ForegroundColor White
    Write-Host "  SCREENS_CATALOG: $($screensCatalogIndex.Count) screens from $($screensCatalogFiles.Count) files" -ForegroundColor White
    Write-Host "  Master Files: $($masterFilesIndex.Count) files" -ForegroundColor White
    Write-Host "  RUNTIME_VARS: $($runtimeVarsIndex.Count) variables from $($runtimeVarsFiles.Count) files" -ForegroundColor White
    
    return [PSCustomObject]@{
        traceability = $traceabilityReport
        screens = $screensReport
        masterFiles = $masterReport
        runtimeVars = $runtimeVarsReport
    }
}
