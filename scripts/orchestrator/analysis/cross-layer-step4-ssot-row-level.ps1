# ======================================================
# Step 4: SSOT Row-Level Analysis
# فحص عميق على مستوى الصفوف لملفات SSOT
# ======================================================

function Invoke-SSOTRowLevelAnalysis {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$ReportsDir
    )
    
    Write-Host "=== Step 4: SSOT Row-Level Analysis ===" -ForegroundColor Cyan
    Write-Host "Analyzing SSOT files at row level (100% precision)" -ForegroundColor White
    Write-Host ""
    
    if (-not $ReportsDir) {
        $ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports" "step4-ssot"
    }
    if (-not (Test-Path $ReportsDir)) {
        New-Item -ItemType Directory -Path $ReportsDir -Force | Out-Null
    }
    
    $results = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        traceabilityFiles = @()
        screensCatalogFiles = @()
        masterFiles = @()
        totalRows = 0
        statistics = @{}
    }
    
    # 1. TRACEABILITY files
    Write-Host "Scanning TRACEABILITY files..." -ForegroundColor Yellow
    $traceabilityPath = Join-Path $RepoRoot "TRACEABILITY"
    if (Test-Path $traceabilityPath) {
        $traceFiles = Get-ChildItem -Path $traceabilityPath -Recurse -Include "*.json" -ErrorAction SilentlyContinue
        
        foreach ($file in $traceFiles) {
            try {
                $content = Get-Content $file.FullName -Raw | ConvertFrom-Json
                $lines = Get-Content $file.FullName
                
                $fileResult = [PSCustomObject]@{
                    filePath = $file.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
                    fileName = $file.Name
                    fullPath = $file.FullName
                    lineCount = $lines.Count
                    surface = $content.meta.entity_code
                    entries = @()
                    rowLevelAnalysis = @()
                }
                
                if ($content.traceability_map) {
                    foreach ($entry in $content.traceability_map) {
                        $fileResult.entries += [PSCustomObject]@{
                            screen_id = $entry.screen_id
                            endpoints = $entry.endpoints
                        }
                    }
                }
                
                # Row-by-row analysis
                $lineNumber = 0
                foreach ($line in $lines) {
                    $lineNumber++
                    $rowAnalysis = [PSCustomObject]@{
                        lineNumber = $lineNumber
                        hasScreenId = $line -match '"screen_id"'
                        hasEndpoints = $line -match '"endpoints"'
                        isEmpty = [string]::IsNullOrWhiteSpace($line.Trim())
                    }
                    $fileResult.rowLevelAnalysis += $rowAnalysis
                }
                
                $results.traceabilityFiles += $fileResult
                $results.totalRows += $fileResult.lineCount
                
                Write-Host "  ✓ $($file.Name): $($fileResult.entries.Count) entries" -ForegroundColor Green
            } catch {
                Write-Host "  ✗ Error: $($file.Name) - $_" -ForegroundColor Red
            }
        }
    }
    
    # 2. SCREENS_CATALOG files
    Write-Host "Scanning SCREENS_CATALOG files..." -ForegroundColor Yellow
    $catalogFiles = Get-ChildItem -Path $RepoRoot -Recurse -Include "SCREENS_CATALOG.csv" -ErrorAction SilentlyContinue |
        Where-Object { $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" }
    
    foreach ($file in $catalogFiles) {
        try {
            $lines = Get-Content $file.FullName
            $lineCount = $lines.Count
            
            # Extract surface from path
            $surface = $null
            if ($file.FullName -match "apps[/\\]([^/\\]+)") {
                $surface = "app-$($Matches[1])"
            } elseif ($file.FullName -match "web[/\\]([^/\\]+)") {
                $surface = $Matches[1]
            }
            
            $fileResult = [PSCustomObject]@{
                filePath = $file.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
                fileName = $file.Name
                fullPath = $file.FullName
                lineCount = $lineCount
                surface = $surface
                screens = @()
                rowLevelAnalysis = @()
            }
            
            # Parse CSV row-by-row
            $lineNumber = 0
            foreach ($line in $lines) {
                $lineNumber++
                $trimmedLine = $line.Trim()
                
                if ($lineNumber -eq 1) {
                    # Header row
                    continue
                }
                
                if ($trimmedLine -and -not ($trimmedLine -match '^\s*#')) {
                    $fields = $trimmedLine -split ','
                    if ($fields.Count -gt 0) {
                        $screenId = $fields[0].Trim()
                        if ($screenId) {
                            $fileResult.screens += [PSCustomObject]@{
                                screen_id = $screenId
                                rowNumber = $lineNumber
                            }
                        }
                    }
                }
                
                $rowAnalysis = [PSCustomObject]@{
                    lineNumber = $lineNumber
                    isHeader = $lineNumber -eq 1
                    hasScreenId = $trimmedLine -match '^[^,]+'
                    isEmpty = [string]::IsNullOrWhiteSpace($trimmedLine)
                    isComment = $trimmedLine -match '^\s*#'
                }
                $fileResult.rowLevelAnalysis += $rowAnalysis
            }
            
            $results.screensCatalogFiles += $fileResult
            $results.totalRows += $fileResult.lineCount
            
            Write-Host "  ✓ $($file.Name): $($fileResult.screens.Count) screens" -ForegroundColor Green
        } catch {
            Write-Host "  ✗ Error: $($file.Name) - $_" -ForegroundColor Red
        }
    }
    
    # 3. Master files
    Write-Host "Scanning Master files..." -ForegroundColor Yellow
    $masterFiles = Get-ChildItem -Path $RepoRoot -Recurse -Include "Master_*.yaml", "Master_*.json", "Master_*.csv" -ErrorAction SilentlyContinue |
        Where-Object { $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" }
    
    foreach ($file in $masterFiles) {
        try {
            $lines = Get-Content $file.FullName
            $lineCount = $lines.Count
            
            $fileResult = [PSCustomObject]@{
                filePath = $file.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
                fileName = $file.Name
                fullPath = $file.FullName
                lineCount = $lineCount
                fileType = $file.Extension
            }
            
            $results.masterFiles += $fileResult
            $results.totalRows += $fileResult.lineCount
            
            Write-Host "  ✓ $($file.Name): $lineCount lines" -ForegroundColor Green
        } catch {
            Write-Host "  ✗ Error: $($file.Name) - $_" -ForegroundColor Red
        }
    }
    
    # Statistics
    $results.statistics = [PSCustomObject]@{
        totalTraceabilityFiles = $results.traceabilityFiles.Count
        totalScreensCatalogFiles = $results.screensCatalogFiles.Count
        totalMasterFiles = $results.masterFiles.Count
        totalTraceabilityEntries = ($results.traceabilityFiles | ForEach-Object { $_.entries.Count } | Measure-Object -Sum).Sum
        totalScreens = ($results.screensCatalogFiles | ForEach-Object { $_.screens.Count } | Measure-Object -Sum).Sum
    }
    
    # Save results
    $reportPath = Join-Path $ReportsDir "ssot-row-level-analysis.json"
    $results | ConvertTo-Json -Depth 20 | Out-File -FilePath $reportPath -Encoding UTF8
    
    Write-Host ""
    Write-Host "=== Step 4 Complete ===" -ForegroundColor Green
    Write-Host "TRACEABILITY Files: $($results.traceabilityFiles.Count)" -ForegroundColor White
    Write-Host "SCREENS_CATALOG Files: $($results.screensCatalogFiles.Count)" -ForegroundColor White
    Write-Host "Master Files: $($results.masterFiles.Count)" -ForegroundColor White
    Write-Host "Total Rows: $($results.totalRows)" -ForegroundColor White
    Write-Host "Report saved to: $reportPath" -ForegroundColor Cyan
    Write-Host ""
    
    return $results
}

# Export function
Export-ModuleMember -Function Invoke-SSOTRowLevelAnalysis
