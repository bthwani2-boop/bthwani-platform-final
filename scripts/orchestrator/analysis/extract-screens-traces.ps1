# ======================================================
# External Screens & Traceability Extraction Script
# ======================================================
# استخراج الشاشات والـ Traceability من المصدر الخارجي
# ======================================================

function Invoke-ExternalScreensTraceExtraction {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$ExternalSourcePath,
        
        [Parameter(Mandatory = $false)]
        [string[]]$IncludeApps = @("APP-USER", "APP-PARTNER", "APP-CAPTAIN", "APP-FIELD"),
        
        [Parameter(Mandatory = $false)]
        [string[]]$IncludeWeb = @("web", "webapp", "partner-portal", "website"),
        
        [Parameter(Mandatory = $false)]
        [string[]]$IncludeDashboards = @("DASH-OPS", "DASH-FINANCE", "DASH-HR", "DASH-ADMIN", "DASH-SSOT", "DASH-FLEET", "DASH-BI", "DASH-MKT", "DASH-SEC", "DASH-PARTNER"),
        
        [Parameter(Mandatory = $false)]
        [switch]$ExtractScreens,
        
        [Parameter(Mandatory = $false)]
        [switch]$ExtractTraceability,
        
        [Parameter(Mandatory = $false)]
        [switch]$ExtractTraces,
        
        [Parameter(Mandatory = $false)]
        [string]$OutputJson,
        
        [Parameter(Mandatory = $false)]
        [string]$OutputCsv
    )
    
    if (-not $ExternalSourcePath) {
        $ExternalSourcePath = Join-Path $RepoRoot "bthwani-platform-semi-organized" "bthwani-platform-semi-organized"
    }
    
    # القيم الافتراضية للمعاملات switch
    if (-not $PSBoundParameters.ContainsKey('ExtractScreens')) {
        $ExtractScreens = $true
    }
    if (-not $PSBoundParameters.ContainsKey('ExtractTraceability')) {
        $ExtractTraceability = $true
    }
    if (-not $PSBoundParameters.ContainsKey('ExtractTraces')) {
        $ExtractTraces = $true
    }
    
    if (-not (Test-Path $ExternalSourcePath)) {
        Write-Host "ERROR: External source path not found: $ExternalSourcePath" -ForegroundColor Red
        return $null
    }
    
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Cyan
    Write-Host " External Screens & Traceability Extraction" -ForegroundColor Cyan
    Write-Host " استخراج الشاشات والـ Traceability" -ForegroundColor Cyan
    Write-Host "==================================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Source: $ExternalSourcePath" -ForegroundColor White
    Write-Host ""
    
    $extraction = @{
        timestamp = (Get-Date).ToString("o")
        sourcePath = $ExternalSourcePath
        screens = @{}
        traceability = @{}
        traces = @{}
        summary = @{}
    }
    
    # القيم الافتراضية للمعاملات switch
    if (-not $PSBoundParameters.ContainsKey('ExtractScreens')) {
        $ExtractScreens = $true
    }
    if (-not $PSBoundParameters.ContainsKey('ExtractTraceability')) {
        $ExtractTraceability = $true
    }
    if (-not $PSBoundParameters.ContainsKey('ExtractTraces')) {
        $ExtractTraces = $true
    }
    
    # ======================================================
    # 1. استخراج SCREENS_CATALOG
    # ======================================================
    if ($ExtractScreens) {
        Write-Host "[1] Extracting SCREENS_CATALOG files..." -ForegroundColor Cyan
        
        $screensPatterns = @(
            "**\SCREENS_CATALOG.csv",
            "**\Master_SCREENS_CATALOG.csv",
            "**\*SCREENS*.csv"
        )
        
        # البحث عن جميع ملفات SCREENS_CATALOG
        $allScreensFiles = Get-ChildItem -Path $ExternalSourcePath -Filter "SCREENS_CATALOG.csv" -Recurse -ErrorAction SilentlyContinue
        
        # البحث عن Master_SCREENS_CATALOG
        $masterFiles = Get-ChildItem -Path $ExternalSourcePath -Filter "Master_SCREENS_CATALOG.csv" -Recurse -ErrorAction SilentlyContinue
        $allScreensFiles += $masterFiles
        
        # إزالة التكرارات
        $allScreensFiles = $allScreensFiles | Select-Object -Unique FullName
        
        Write-Host "  Found $($allScreensFiles.Count) SCREENS_CATALOG files" -ForegroundColor Gray
        
        foreach ($file in $allScreensFiles) {
            $relativePath = $file.FullName.Replace($ExternalSourcePath, "").TrimStart('\', '/')
            $surfaceId = $null
            $appId = $null
            
            # تحديد surfaceId من المسار
            if ($relativePath -match 'apps[\\/]([^\\/]+)') {
                $appId = $matches[1]
                $surfaceId = "APP-$($appId.ToUpper().Replace('APP-', ''))"
            } elseif ($relativePath -match 'web[\\/]([^\\/]+)') {
                $webId = $matches[1]
                $surfaceId = "WEB-$($webId.ToUpper())"
            } elseif ($relativePath -match 'dashboards[\\/]dash-([^\\/]+)') {
                $dashId = $matches[1]
                $surfaceId = "DASH-$($dashId.ToUpper())"
            } elseif ($relativePath -match 'registry[\\/]master') {
                $surfaceId = "MASTER"
            }
            
            try {
                $csvContent = Import-Csv -Path $file.FullName -Encoding UTF8 -ErrorAction Stop
                
                # التأكد من أن Count هو رقم
                $screensCount = if ($csvContent -is [Array]) { $csvContent.Count } else { if ($csvContent) { 1 } else { 0 } }
                
                $extraction.screens[$relativePath] = @{
                    filePath = $relativePath
                    fullPath = $file.FullName
                    surfaceId = $surfaceId
                    appId = $appId
                    screensCount = [int]$screensCount
                    screens = $csvContent
                    columns = if ($screensCount -gt 0 -and $csvContent[0]) { $csvContent[0].PSObject.Properties.Name } else { @() }
                }
                
                if ($VerbosePreference -eq 'Continue') {
                    Write-Host "    ✅ $relativePath : $($csvContent.Count) screens" -ForegroundColor Green
                }
            } catch {
                Write-Host "    ⚠️  Error reading $relativePath : $_" -ForegroundColor Yellow
            }
        }
        
        Write-Host "  ✅ Extracted $($extraction.screens.Keys.Count) SCREENS_CATALOG files" -ForegroundColor Green
        Write-Host ""
    }
    
    # ======================================================
    # 2. استخراج TRACEABILITY (JSON)
    # ======================================================
    if ($ExtractTraceability) {
        Write-Host "[2] Extracting TRACEABILITY JSON files..." -ForegroundColor Cyan
        
        $traceabilityJsonFiles = Get-ChildItem -Path $ExternalSourcePath -Filter "TRACEABILITY.json" -Recurse -ErrorAction SilentlyContinue
        
        Write-Host "  Found $($traceabilityJsonFiles.Count) TRACEABILITY.json files" -ForegroundColor Gray
        
        foreach ($file in $traceabilityJsonFiles) {
            $relativePath = $file.FullName.Replace($ExternalSourcePath, "").TrimStart('\', '/')
            $surfaceId = $null
            
            # تحديد surfaceId من المسار
            if ($relativePath -match 'apps[\\/]([^\\/]+)') {
                $appId = $matches[1]
                $surfaceId = "APP-$($appId.ToUpper().Replace('APP-', ''))"
            } elseif ($relativePath -match 'web[\\/]([^\\/]+)') {
                $webId = $matches[1]
                $surfaceId = "WEB-$($webId.ToUpper())"
            }
            
            try {
                $jsonContent = Get-Content -Path $file.FullName -Raw -Encoding UTF8 | ConvertFrom-Json
                
                # حساب عدد الـ entries
                $entriesCount = 0
                if ($jsonContent -is [Array]) {
                    $entriesCount = $jsonContent.Count
                } elseif ($jsonContent.PSObject.Properties) {
                    # إذا كان object، نحاول حساب من traceability_map أو أي خاصية array
                    if ($jsonContent.traceability_map -is [Array]) {
                        $entriesCount = $jsonContent.traceability_map.Count
                    } elseif ($jsonContent.PSObject.Properties.Count -gt 0) {
                        $entriesCount = 1
                    }
                }
                
                $extraction.traceability[$relativePath] = @{
                    filePath = $relativePath
                    fullPath = $file.FullName
                    surfaceId = $surfaceId
                    entriesCount = $entriesCount
                    entries = $jsonContent
                }
                
                if ($VerbosePreference -eq 'Continue') {
                    Write-Host "    ✅ $relativePath : $($extraction.traceability[$relativePath].entriesCount) entries" -ForegroundColor Green
                }
            } catch {
                Write-Host "    ⚠️  Error reading $relativePath : $_" -ForegroundColor Yellow
            }
        }
        
        Write-Host "  ✅ Extracted $($extraction.traceability.Keys.Count) TRACEABILITY.json files" -ForegroundColor Green
        Write-Host ""
    }
    
    # ======================================================
    # 3. استخراج TRACEABILITY (CSV)
    # ======================================================
    if ($ExtractTraces) {
        Write-Host "[3] Extracting TRACEABILITY CSV files..." -ForegroundColor Cyan
        
        $traceabilityCsvFiles = Get-ChildItem -Path $ExternalSourcePath -Filter "*TRACEABILITY*.csv" -Recurse -ErrorAction SilentlyContinue
        
        Write-Host "  Found $($traceabilityCsvFiles.Count) TRACEABILITY CSV files" -ForegroundColor Gray
        
        foreach ($file in $traceabilityCsvFiles) {
            $relativePath = $file.FullName.Replace($ExternalSourcePath, "").TrimStart('\', '/')
            $surfaceId = $null
            $serviceCode = $null
            
            # تحديد surfaceId و serviceCode من المسار
            if ($relativePath -match 'apps[\\/]([^\\/]+)') {
                $appId = $matches[1]
                $surfaceId = "APP-$($appId.ToUpper().Replace('APP-', ''))"
            } elseif ($relativePath -match 'TRACEABILITY_APIS_([A-Z]+)') {
                $serviceCode = $matches[1]
            }
            
            try {
                $csvContent = Import-Csv -Path $file.FullName -Encoding UTF8 -ErrorAction Stop
                
                # التأكد من أن Count هو رقم
                $entriesCount = if ($csvContent -is [Array]) { $csvContent.Count } else { if ($csvContent) { 1 } else { 0 } }
                
                $extraction.traces[$relativePath] = @{
                    filePath = $relativePath
                    fullPath = $file.FullName
                    surfaceId = $surfaceId
                    serviceCode = $serviceCode
                    entriesCount = [int]$entriesCount
                    entries = $csvContent
                    columns = if ($entriesCount -gt 0 -and $csvContent[0]) { $csvContent[0].PSObject.Properties.Name } else { @() }
                }
                
                if ($VerbosePreference -eq 'Continue') {
                    Write-Host "    ✅ $relativePath : $($csvContent.Count) entries" -ForegroundColor Green
                }
            } catch {
                Write-Host "    ⚠️  Error reading $relativePath : $_" -ForegroundColor Yellow
            }
        }
        
        Write-Host "  ✅ Extracted $($extraction.traces.Keys.Count) TRACEABILITY CSV files" -ForegroundColor Green
        Write-Host ""
    }
    
    # ======================================================
    # 4. توليد الملخص
    # ======================================================
    Write-Host "[4] Generating Summary..." -ForegroundColor Cyan
    
    $totalScreens = 0
    $totalTraceabilityEntries = 0
    $totalTraceEntries = 0
    
    foreach ($screenFile in $extraction.screens.Values) {
        $count = if ($screenFile.screensCount -is [int]) { $screenFile.screensCount } else { 0 }
        $totalScreens += $count
    }
    
    foreach ($traceFile in $extraction.traceability.Values) {
        $count = if ($traceFile.entriesCount -is [int]) { $traceFile.entriesCount } else { 0 }
        $totalTraceabilityEntries += $count
    }
    
    foreach ($traceFile in $extraction.traces.Values) {
        $count = if ($traceFile.entriesCount -is [int]) { $traceFile.entriesCount } else { 0 }
        $totalTraceEntries += $count
    }
    
    $extraction.summary = @{
        screensFilesCount = $extraction.screens.Keys.Count
        totalScreens = $totalScreens
        traceabilityFilesCount = $extraction.traceability.Keys.Count
        totalTraceabilityEntries = $totalTraceabilityEntries
        tracesFilesCount = $extraction.traces.Keys.Count
        totalTraceEntries = $totalTraceEntries
        surfaces = @{
            apps = ($extraction.screens.Values | Where-Object { $_.surfaceId -like "APP-*" } | Select-Object -ExpandProperty surfaceId -Unique)
            web = ($extraction.screens.Values | Where-Object { $_.surfaceId -like "WEB-*" } | Select-Object -ExpandProperty surfaceId -Unique)
            dashboards = ($extraction.screens.Values | Where-Object { $_.surfaceId -like "DASH-*" } | Select-Object -ExpandProperty surfaceId -Unique)
        }
    }
    
    Write-Host "  ✅ Summary generated" -ForegroundColor Green
    Write-Host ""
    
    # ======================================================
    # 5. حفظ المخرجات
    # ======================================================
    if ($OutputJson) {
        Write-Host "[5] Saving JSON output..." -ForegroundColor Cyan
        $extraction | ConvertTo-Json -Depth 20 | Out-File -FilePath $OutputJson -Encoding UTF8
        Write-Host "  ✅ Saved to: $OutputJson" -ForegroundColor Green
        Write-Host ""
    }
    
    if ($OutputCsv) {
        Write-Host "[6] Saving CSV output..." -ForegroundColor Cyan
        
        $csvRows = @()
        
        # إضافة الشاشات
        foreach ($screenFile in $extraction.screens.Values) {
            foreach ($screen in $screenFile.screens) {
                $row = [PSCustomObject]@{
                    Type = "SCREEN"
                    FilePath = $screenFile.filePath
                    SurfaceId = $screenFile.surfaceId
                    ScreenId = $screen.screen_id
                    ScreenName = $screen.screen_name
                    Route = $screen.route
                    HubId = $screen.hub_id
                }
                $csvRows += $row
            }
        }
        
        # إضافة Traceability entries
        foreach ($traceFile in $extraction.traceability.Values) {
            if ($traceFile.entries -is [Array]) {
                foreach ($entry in $traceFile.entries) {
                    $row = [PSCustomObject]@{
                        Type = "TRACEABILITY"
                        FilePath = $traceFile.filePath
                        SurfaceId = $traceFile.surfaceId
                        ScreenId = $entry.screen_id
                        OperationId = $entry.operation_id
                        Endpoint = $entry.endpoint
                    }
                    $csvRows += $row
                }
            }
        }
        
        # إضافة Trace entries
        foreach ($traceFile in $extraction.traces.Values) {
            foreach ($entry in $traceFile.entries) {
                $row = [PSCustomObject]@{
                    Type = "TRACE"
                    FilePath = $traceFile.filePath
                    SurfaceId = $traceFile.surfaceId
                    ServiceCode = $traceFile.serviceCode
                    ScreenId = $entry.screen_id
                    OperationId = $entry.operation_id
                }
                $csvRows += $row
            }
        }
        
        $csvRows | Export-Csv -Path $OutputCsv -Encoding UTF8 -NoTypeInformation
        Write-Host "  ✅ Saved to: $OutputCsv" -ForegroundColor Green
        Write-Host ""
    }
    
    # ======================================================
    # 6. عرض الملخص النهائي
    # ======================================================
    Write-Host "==================================================" -ForegroundColor Cyan
    Write-Host " Extraction Summary" -ForegroundColor Cyan
    Write-Host "==================================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Screens:" -ForegroundColor White
    Write-Host "  - Files: $($extraction.summary.screensFilesCount)" -ForegroundColor Gray
    Write-Host "  - Total Screens: $($extraction.summary.totalScreens)" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Traceability:" -ForegroundColor White
    Write-Host "  - JSON Files: $($extraction.summary.traceabilityFilesCount)" -ForegroundColor Gray
    Write-Host "  - Total Entries: $($extraction.summary.totalTraceabilityEntries)" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Traces:" -ForegroundColor White
    Write-Host "  - CSV Files: $($extraction.summary.tracesFilesCount)" -ForegroundColor Gray
    Write-Host "  - Total Entries: $($extraction.summary.totalTraceEntries)" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Surfaces:" -ForegroundColor White
    Write-Host "  - Apps: $($extraction.summary.surfaces.apps.Count)" -ForegroundColor Gray
    Write-Host "  - Web: $($extraction.summary.surfaces.web.Count)" -ForegroundColor Gray
    Write-Host "  - Dashboards: $($extraction.summary.surfaces.dashboards.Count)" -ForegroundColor Gray
    Write-Host ""
    
    return $extraction
}
