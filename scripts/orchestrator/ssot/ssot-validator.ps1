# ======================================================
# Layer 2: SSoT Validator
# ======================================================
# Orchestrator Charter v1.0 - SSoT & Master Artifacts Layer
# ======================================================

# Logging functions (if not already defined)
if (-not (Get-Command Write-Info -ErrorAction SilentlyContinue)) {
    function Write-Info { param([string]$Message) Write-Host "[INFO] $Message" -ForegroundColor Cyan }
}
if (-not (Get-Command Write-Warn -ErrorAction SilentlyContinue)) {
    function Write-Warn { param([string]$Message) Write-Host "[WARN] $Message" -ForegroundColor Yellow }
}
if (-not (Get-Command Write-Error -ErrorAction SilentlyContinue)) {
    function Write-Error { param([string]$Message) Write-Host "[ERROR] $Message" -ForegroundColor Red }
}

function Test-SSoTPresence {
    param(
        [Parameter(Mandatory = $true)]
        [string[]]$CanonicalFiles,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $results = @{
        present = @()
        missing = @()
        stale = @()
    }
    
    $staleThreshold = (Get-Date).AddDays(-30)
    
    foreach ($file in $CanonicalFiles) {
        $fullPath = if ([System.IO.Path]::IsPathRooted($file)) {
            $file
        } else {
            Join-Path $RepoRoot $file
        }
        
        if (Test-Path $fullPath) {
            $item = Get-Item $fullPath
            $relPath = $fullPath.Replace($RepoRoot, "").TrimStart('\','/')
            
            $fileInfo = [PSCustomObject]@{
                path = $relPath
                exists = $true
                lastWrite = $item.LastWriteTimeUtc
                sizeBytes = if ($item.PSIsContainer) { 0 } else { $item.Length }
                isStale = $item.LastWriteTimeUtc -lt $staleThreshold
            }
            
            $results.present += $fileInfo
            
            if ($fileInfo.isStale) {
                $results.stale += $relPath
            }
        } else {
            $relPath = $fullPath.Replace($RepoRoot, "").TrimStart('\','/')
            $results.missing += [PSCustomObject]@{
                path = $relPath
                exists = $false
            }
        }
    }
    
    return $results
}

function Test-SSoTIntegrity {
    param(
        [Parameter(Mandatory = $true)]
        [string]$SSoTIndexPath,
        [Parameter(Mandatory = $true)]
        [string[]]$CanonicalFiles,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    if (-not (Test-Path $SSoTIndexPath)) {
        Write-Warn "SSOT_INDEX.json not found."
        return $null
    }
    
    try {
        $index = Get-Content $SSoTIndexPath -Raw | ConvertFrom-Json
        
        $issues = @{
            entriesInIndex = 0
            entriesExist = 0
            entriesMissing = @()
            masterFilesMissing = @()
        }
        
        if ($index.entries) {
            $issues.entriesInIndex = $index.entries.Count
            foreach ($entry in $index.entries) {
                if ($entry.path) {
                    $fullPath = Join-Path $RepoRoot $entry.path
                    if (Test-Path $fullPath) {
                        $issues.entriesExist++
                    } else {
                        $issues.entriesMissing += [PSCustomObject]@{
                            path = $entry.path
                            type = $entry.type
                        }
                    }
                }
            }
        }
        
        # Check canonical files
        foreach ($canonical in $CanonicalFiles) {
            $fullPath = if ([System.IO.Path]::IsPathRooted($canonical)) {
                $canonical
            } else {
                Join-Path $RepoRoot $canonical
            }
            
            if (-not (Test-Path $fullPath)) {
                $rel = $fullPath.Replace($RepoRoot, "").TrimStart('\','/')
                $issues.masterFilesMissing += $rel
            }
        }
        
        return $issues
    } catch {
        Write-Warn "Failed to parse SSOT_INDEX: $_"
        return $null
    }
}

function Invoke-TaskFindGaps {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $true)]
        [psobject]$Snapshot,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir,
        [Parameter(Mandatory = $true)]
        [psobject]$OrchestratorConfig
    )
    
    if ($Mode -eq "apply") {
        Write-Warn "Task=find-gaps only supports Mode=analyze."
        return
    }
    
    Write-Info "Running SSoT presence / drift skeleton (contracts, docs, registry)."
    
    $gapResults = [PSCustomObject]@{
        notes = @(
            "This is a generic scaffold. It checks presence of common SSoT-like locations.",
            "Deeper parity checks (API vs backend vs frontend vs dashboards vs runtime) ",
            "should be implemented per-project using domain-specific scripts."
        )
        presence = @{}
    }
    
    # Start from canonical SSoT files if configured
    $pathsToCheck = @()
    
    foreach ($full in $OrchestratorConfig.canonicalSSoTFiles) {
        $rel = $full.Replace($RepoRoot, "").TrimStart('\','/')
        $pathsToCheck += $rel
    }
    
    # Add some common defaults if none provided
    if (-not $pathsToCheck -or $pathsToCheck.Count -eq 0) {
        $pathsToCheck = @(
            "contracts/master/Master_OpenAPI.yaml",
            "contracts/ui/Master_SCREENS_CATALOG.csv",
            "contracts/trace/Master_TRACEABILITY.csv",
            "contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv",
            "contracts/ia/IA_MAP.json",
            "registry/SSOT_INDEX.json",
            "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
        )
    }
    
    foreach ($rel in $pathsToCheck | Select-Object -Unique) {
        $full = Join-Path $RepoRoot $rel
        if (Test-Path $full) {
            $item = Get-Item $full -ErrorAction SilentlyContinue
            $gapResults.presence[$rel] = [PSCustomObject]@{
                exists    = $true
                isDir     = $item.PSIsContainer
                sizeBytes = (if ($item.PSIsContainer) { 0 } else { $item.Length })
                lastWrite = $item.LastWriteTimeUtc
            }
        } else {
            $gapResults.presence[$rel] = [PSCustomObject]@{
                exists    = $false
                isDir     = $null
                sizeBytes = 0
                lastWrite = $null
            }
        }
    }
    
    return $gapResults
}

function Calculate-SSoTCoverageMetrics {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$SSoTPresence,
        [Parameter(Mandatory = $true)]
        [psobject]$OperationsUniverse,
        [Parameter(Mandatory = $true)]
        [psobject]$Traceability,
        [Parameter(Mandatory = $true)]
        [psobject]$OpenAPI
    )
    
    # Point 28: SSoT Coverage Metrics
    $metrics = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        coverage = @{
            ssoTFilePresence = 0
            operationsDocumented = 0
            screensLinked = 0
            runtimeVarsCatalogued = 0
        }
        percentages = @{}
    }
    
    # SSoT File Presence Percentage
    $totalSSoTFiles = $SSoTPresence.present.Count + $SSoTPresence.missing.Count
    if ($totalSSoTFiles -gt 0) {
        $metrics.coverage.ssoTFilePresence = [Math]::Round(($SSoTPresence.present.Count / $totalSSoTFiles) * 100, 1)
    }
    
    # Operations Documentation Percentage
    $totalOps = $OperationsUniverse.operations.Count
    $opsInOpenAPI = 0
    foreach ($op in $OperationsUniverse.operations) {
        $inOpenAPI = $OpenAPI.operations | Where-Object { 
            $_.operationId -eq $op.operation_key 
        } | Select-Object -First 1
        if ($inOpenAPI) { $opsInOpenAPI++ }
    }
    if ($totalOps -gt 0) {
        $metrics.coverage.operationsDocumented = [Math]::Round(($opsInOpenAPI / $totalOps) * 100, 1)
    }
    
    # Screens Linked Percentage
    $totalScreens = ($Traceability.entries | Select-Object -ExpandProperty screen_id -Unique).Count
    $screensWithOps = ($Traceability.entries | Where-Object { $_.operation_key } | Select-Object -ExpandProperty screen_id -Unique).Count
    if ($totalScreens -gt 0) {
        $metrics.coverage.screensLinked = [Math]::Round(($screensWithOps / $totalScreens) * 100, 1)
    }
    
    $metrics.percentages = [PSCustomObject]@{
        ssoTFilePresence = "$($metrics.coverage.ssoTFilePresence)%"
        operationsDocumented = "$($metrics.coverage.operationsDocumented)%"
        screensLinked = "$($metrics.coverage.screensLinked)%"
    }
    
    return $metrics
}

function Test-SSoTColumnCoverage {
    <#
    .SYNOPSIS
    Validates column coverage for SSOT CSV files against their schema definitions.
    
    .DESCRIPTION
    Reads schema definitions from the schemas directory and validates that CSV files
    contain all required columns and optionally checks for optional columns.
    
    .PARAMETER CsvFilePath
    Path to the CSV file to validate (relative to RepoRoot or absolute path).
    
    .PARAMETER SchemaFilePath
    Path to the schema JSON file (relative to RepoRoot or absolute path).
    If not provided, will attempt to find schema file based on CSV filename.
    
    .PARAMETER RepoRoot
    Root directory of the repository.
    
    .PARAMETER SchemasDirectory
    Directory containing schema definitions (default: registry/orchestrator/schemas).
    
    .EXAMPLE
    Test-SSoTColumnCoverage -CsvFilePath "contracts/ui/Master_SCREENS_CATALOG.csv" -RepoRoot $RepoRoot
    
    .OUTPUTS
    PSCustomObject with coverage results including:
    - file: CSV file path
    - schema: Schema file path
    - requiredColumns: List of required columns from schema
    - presentColumns: List of columns found in CSV
    - missingColumns: List of required columns missing from CSV
    - optionalColumns: List of optional columns from schema
    - presentOptionalColumns: List of optional columns found in CSV
    - coveragePercentage: Percentage of required columns present (0-100)
    - isCompliant: Boolean indicating if all required columns are present
    - totalColumns: Total number of columns in CSV
    - schemaColumns: Total number of columns defined in schema
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$CsvFilePath,
        
        [Parameter(Mandatory = $false)]
        [string]$SchemaFilePath = "",
        
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$SchemasDirectory = "registry/orchestrator/schemas"
    )
    
    # Resolve paths
    $csvFullPath = if ([System.IO.Path]::IsPathRooted($CsvFilePath)) {
        $CsvFilePath
    } else {
        Join-Path $RepoRoot $CsvFilePath
    }
    
    if (-not (Test-Path $csvFullPath)) {
        Write-Warn "CSV file not found: $csvFullPath"
        return $null
    }
    
    # Determine schema file path
    if ([string]::IsNullOrEmpty($SchemaFilePath)) {
        # Try to find schema file based on CSV filename
        $csvFileName = [System.IO.Path]::GetFileNameWithoutExtension($csvFullPath)
        $csvFileName = $csvFileName -replace "_", "-" -replace "Master-", "" -replace "normalized", "normalized"
        
        # Map CSV filenames to schema filenames
        $schemaMapping = @{
            "Master_SCREENS_CATALOG" = "screens-catalog-schema.json"
            "Master_TRACEABILITY" = "traceability-schema.json"
            "Master_RUNTIME_VARS_CATALOG" = "runtime-vars-schema.json"
            "Master_OPERATIONS_UNIVERSE_normalized" = "operations-universe-schema.json"
            "Master_OAS_OPERATIONS" = "oas-operations-schema.json"
            "Master_ENDPOINT_OPENAPI_MAPPING" = "endpoint-openapi-mapping-schema.json"
            "Master_ROUTES_FRONTEND_WEB" = "routes-frontend-web-schema.json"
            "Master_ROUTES_FRONTEND_MOBILE" = "routes-frontend-mobile-schema.json"
            "Master_CONTROLLERS_BACKEND" = "controllers-backend-schema.json"
            "Master_ROUTES_BACKEND" = "routes-backend-schema.json"
            "Master_DASH_ACTIONS" = "dash-actions-schema.json"
        }
        
        # Also try with full filename including extension
        $csvBaseName = [System.IO.Path]::GetFileNameWithoutExtension($csvFullPath)
        if (-not $schemaFileName) {
            $schemaFileName = $schemaMapping[$csvBaseName]
        }
        
        $schemaFileName = $schemaMapping[$csvFileName]
        if (-not $schemaFileName) {
            # Try alternative mapping with normalized name
            $normalizedName = $csvFileName -replace "Master_", "" -replace "_", "-" -replace "-normalized", "-normalized"
            $normalizedName = $normalizedName.ToLower()
            # Remove common suffixes that don't match schema names
            $normalizedName = $normalizedName -replace "-catalog$", "" -replace "-operations$", ""
            $schemaFileName = "$normalizedName-schema.json"
        }
        
        # Final fallback: try exact filename match
        if (-not $schemaFileName -or -not (Test-Path (Join-Path $RepoRoot $SchemasDirectory $schemaFileName))) {
            # List all schema files and try to match
            $allSchemas = Get-ChildItem -Path (Join-Path $RepoRoot $SchemasDirectory) -Filter "*-schema.json"
            $csvNameLower = $csvFileName.ToLower() -replace "_", "-" -replace "master-", ""
            foreach ($schemaFile in $allSchemas) {
                $schemaNameLower = $schemaFile.Name.ToLower() -replace "-schema.json", ""
                if ($schemaNameLower -like "*$csvNameLower*" -or $csvNameLower -like "*$schemaNameLower*") {
                    $schemaFileName = $schemaFile.Name
                    break
                }
            }
        }
        
        $schemaFullPath = Join-Path $RepoRoot $SchemasDirectory $schemaFileName
    } else {
        $schemaFullPath = if ([System.IO.Path]::IsPathRooted($SchemaFilePath)) {
            $SchemaFilePath
        } else {
            Join-Path $RepoRoot $SchemaFilePath
        }
    }
    
    if (-not (Test-Path $schemaFullPath)) {
        Write-Warn "Schema file not found: $schemaFullPath"
        return $null
    }
    
    # Load schema
    try {
        # Use -AsHashtable for traceability schema to handle duplicate keys
        if ($schemaFullPath -like "*traceability*") {
            $schema = Get-Content $schemaFullPath -Raw | ConvertFrom-Json -AsHashtable
            # Convert hashtable to PSCustomObject for consistency
            $schemaObj = [PSCustomObject]@{
                schemaVersion = $schema.schemaVersion
                file = $schema.file
                path = $schema.path
                description = $schema.description
                columns = $schema.columns
                requiredColumns = if ($schema.requiredColumns -is [Array]) { $schema.requiredColumns } else { @() }
                optionalColumns = if ($schema.optionalColumns -is [Array]) { $schema.optionalColumns } else { @() }
            }
            $schema = $schemaObj
        } else {
            $schema = Get-Content $schemaFullPath -Raw | ConvertFrom-Json
        }
    } catch {
        Write-Warn "Failed to load schema from $schemaFullPath : $_"
        return $null
    }
    
    if (-not $schema.columns) {
        Write-Warn "Schema file is missing 'columns' field"
        return $null
    }
    
    if ($null -eq $schema.requiredColumns) {
        $schema.requiredColumns = @()
    }
    
    if ($null -eq $schema.optionalColumns) {
        $schema.optionalColumns = @()
    }
    
    # Ensure arrays are arrays
    if ($schema.requiredColumns -isnot [Array]) {
        $schema.requiredColumns = @()
    }
    if ($schema.optionalColumns -isnot [Array]) {
        $schema.optionalColumns = @()
    }
    
    # Extract CSV headers
    try {
        $headerLine = Get-Content $csvFullPath -TotalCount 1 -Encoding UTF8
        $headerLine = $headerLine.TrimStart([char]0xFEFF)
        
        # Parse CSV header
        $csvHeaders = @()
        $currentField = ""
        $inQuotes = $false
        
        for ($i = 0; $i -lt $headerLine.Length; $i++) {
            $char = $headerLine[$i]
            
            if ($char -eq '"') {
                $inQuotes = -not $inQuotes
            }
            elseif ($char -eq ',' -and -not $inQuotes) {
                $csvHeaders += $currentField.Trim()
                $currentField = ""
            }
            else {
                $currentField += $char
            }
        }
        
        # Add last field
        if ($currentField.Length -gt 0) {
            $csvHeaders += $currentField.Trim()
        }
        
        # Clean up headers (remove quotes)
        $csvHeaders = $csvHeaders | ForEach-Object { $_.Trim('"') }
    } catch {
        Write-Warn "Failed to read CSV headers from $csvFullPath : $_"
        return $null
    }
    
    # Get schema columns (handle csvColumnName mapping for traceability)
    $schemaColumnNames = @()
    foreach ($colName in $schema.columns.PSObject.Properties.Name) {
        $colDef = $schema.columns.$colName
        if ($colDef.PSObject.Properties.Name -contains "csvColumnName") {
            $schemaColumnNames += $colDef.csvColumnName
        } else {
            $schemaColumnNames += $colName
        }
    }
    
    # Get required and optional columns from schema
    $requiredColumns = @()
    foreach ($reqCol in $schema.requiredColumns) {
        # Check if it's a mapped column
        $colDef = $schema.columns.$reqCol
        if ($colDef -and $colDef.PSObject.Properties.Name -contains "csvColumnName") {
            $requiredColumns += $colDef.csvColumnName
        } else {
            $requiredColumns += $reqCol
        }
    }
    
    $optionalColumns = @()
    foreach ($optCol in $schema.optionalColumns) {
        $colDef = $schema.columns.$optCol
        if ($colDef -and $colDef.PSObject.Properties.Name -contains "csvColumnName") {
            $optionalColumns += $colDef.csvColumnName
        } else {
            $optionalColumns += $optCol
        }
    }
    
    # Find missing required columns
    $missingColumns = @()
    foreach ($reqCol in $requiredColumns) {
        if ($reqCol -notin $csvHeaders) {
            $missingColumns += $reqCol
        }
    }
    
    # Find present optional columns
    $presentOptionalColumns = $optionalColumns | Where-Object { $_ -in $csvHeaders }
    
    # Calculate coverage percentage
    $coveragePercentage = 0
    if ($requiredColumns.Count -gt 0) {
        $presentRequiredCount = $requiredColumns.Count - $missingColumns.Count
        $coveragePercentage = [Math]::Round(($presentRequiredCount / $requiredColumns.Count) * 100, 2)
    } else {
        # If no required columns, consider 100% if file has any columns
        $coveragePercentage = if ($csvHeaders.Count -gt 0) { 100 } else { 0 }
    }
    
    $isCompliant = $missingColumns.Count -eq 0
    
    # Build result object
    $result = [PSCustomObject]@{
        file = $CsvFilePath
        schema = if ([System.IO.Path]::IsPathRooted($SchemaFilePath)) { $SchemaFilePath } else { Join-Path $SchemasDirectory ([System.IO.Path]::GetFileName($schemaFullPath)) }
        requiredColumns = $requiredColumns
        presentColumns = $csvHeaders
        missingColumns = $missingColumns
        optionalColumns = $optionalColumns
        presentOptionalColumns = $presentOptionalColumns
        coveragePercentage = $coveragePercentage
        isCompliant = $isCompliant
        totalColumns = $csvHeaders.Count
        schemaColumns = $schemaColumnNames.Count
        requiredColumnsCount = $requiredColumns.Count
        optionalColumnsCount = $optionalColumns.Count
        presentRequiredCount = $requiredColumns.Count - $missingColumns.Count
        timestamp = (Get-Date).ToString("o")
    }
    
    return $result
}

function Find-SSoTDuplicates {
    <#
    .SYNOPSIS
    Detects and classifies duplicates in SSOT CSV files according to duplicate-types-spec.json
    
    .DESCRIPTION
    This function reads the duplicate types specification and scans SSOT CSV files to detect
    duplicates. It classifies duplicates as CRITICAL or non-critical based on the specification
    rules and file-specific constraints.
    
    .PARAMETER RepoRoot
    Root directory of the repository
    
    .PARAMETER SpecFilePath
    Path to duplicate-types-spec.json (optional, will use default if not provided)
    
    .PARAMETER CsvFilePath
    Optional: Specific CSV file to scan. If not provided, scans all files mentioned in spec.
    
    .OUTPUTS
    PSCustomObject with duplicate detection results
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$SpecFilePath,
        
        [Parameter(Mandatory = $false)]
        [string]$CsvFilePath
    )
    
    # Default spec path
    if (-not $SpecFilePath) {
        $SpecFilePath = Join-Path $RepoRoot "registry\orchestrator\specs\duplicate-types-spec.json"
    }
    
    # Resolve paths
    if (-not [System.IO.Path]::IsPathRooted($SpecFilePath)) {
        $SpecFilePath = Join-Path $RepoRoot $SpecFilePath
    }
    
    # Load specification
    if (-not (Test-Path $SpecFilePath)) {
        Write-Error "Duplicate types specification not found: $SpecFilePath"
        return $null
    }
    
    try {
        $spec = Get-Content $SpecFilePath -Raw -Encoding UTF8 | ConvertFrom-Json
    } catch {
        Write-Error "Failed to parse duplicate-types-spec.json: $_"
        return $null
    }
    
    $allDuplicates = @()
    $filesProcessed = @()
    $filesSkipped = @()
    
    # Collect all files to process
    $filesToProcess = @()
    
    if ($CsvFilePath) {
        # Process single file
        if (-not [System.IO.Path]::IsPathRooted($CsvFilePath)) {
            $CsvFilePath = Join-Path $RepoRoot $CsvFilePath
        }
        if (Test-Path $CsvFilePath) {
            $filesToProcess += @{
                path = $CsvFilePath
                relativePath = $CsvFilePath.Replace($RepoRoot, "").TrimStart('\','/')
            }
        }
    } else {
        # Process all files from spec
        $allAffectedFiles = @()
        foreach ($criticalType in $spec.criticalDuplicateTypes) {
            foreach ($file in $criticalType.affectedFiles) {
                if ($file -notin $allAffectedFiles) {
                    $allAffectedFiles += $file
                }
            }
        }
        foreach ($nonCriticalType in $spec.nonCriticalDuplicateTypes) {
            foreach ($file in $nonCriticalType.affectedFiles) {
                if ($file -notin $allAffectedFiles) {
                    $allAffectedFiles += $file
                }
            }
        }
        
        foreach ($file in $allAffectedFiles) {
            $fullPath = Join-Path $RepoRoot $file
            if (Test-Path $fullPath) {
                $filesToProcess += @{
                    path = $fullPath
                    relativePath = $file
                }
            } else {
                $filesSkipped += @{
                    path = $file
                    reason = "File not found"
                }
            }
        }
    }
    
    # Process each file
    foreach ($fileInfo in $filesToProcess) {
        $csvPath = $fileInfo.path
        $relativePath = $fileInfo.relativePath
        $fileName = Split-Path $relativePath -Leaf
        
        Write-Info "Processing: $relativePath"
        
        try {
            # Read CSV file
            $csvContent = Get-Content $csvPath -Raw -Encoding UTF8
            
            # Remove BOM if present
            if ($csvContent.StartsWith([char]0xFEFF)) {
                $csvContent = $csvContent.Substring(1)
            }
            
            # Parse CSV
            $csvLines = $csvContent -split "`r?`n" | Where-Object { $_.Trim() -ne "" }
            if ($csvLines.Count -lt 2) {
                Write-Warn "Skipping ${relativePath}: insufficient data (less than 2 lines)"
                $filesSkipped += @{
                    path = $relativePath
                    reason = "Insufficient data"
                }
                continue
            }
            
            $headerLine = $csvLines[0]
            $headers = @()
            if ($headerLine -match ',') {
                $headers = ($headerLine -split ',').ForEach({ if ($_ -is [string]) { $_.Trim('"').Trim() } else { $_.ToString().Trim('"').Trim() } })
            } else {
                $headers = @($headerLine.Trim('"').Trim())
            }
            $dataRows = $csvLines[1..($csvLines.Count-1)]
            
            # Get file-specific rules
            $fileRules = $null
            if ($spec.fileSpecificRules.PSObject.Properties.Name -contains $fileName) {
                $fileRules = $spec.fileSpecificRules.$fileName
            }
            
            # Detect duplicates for each duplicate type
            $fileDuplicates = @()
            
            # Check critical types
            foreach ($criticalType in $spec.criticalDuplicateTypes) {
                if ($criticalType.affectedFiles -contains $relativePath) {
                    $duplicateType = $criticalType.type
                    $fieldName = $duplicateType
                    
                    # Map field names based on type
                    switch ($duplicateType) {
                        "operationId" {
                            $fieldName = if ($headers -contains "operationId") { "operationId" }
                                        elseif ($headers -contains "operation_id") { "operation_id" }
                                        else { $null }
                        }
                        "path" {
                            $fieldName = if ($headers -contains "path") { "path" }
                                        elseif ($headers -contains "Path") { "Path" }
                                        else { $null }
                        }
                        "screen_id" {
                            $fieldName = if ($headers -contains "ScreenId") { "ScreenId" }
                                        elseif ($headers -contains "screen_id") { "screen_id" }
                                        else { $null }
                        }
                    }
                    
                    if (-not $fieldName -or $fieldName -notin $headers) {
                        continue
                    }
                    
                    $fieldIndex = [array]::IndexOf($headers, $fieldName)
                    
                    # Group by field value
                    $valueGroups = @{}
                    $rowIndex = 0
                    foreach ($row in $dataRows) {
                        $rowIndex++
                        $values = @()
                        if ($row -match ',') {
                            $values = ($row -split ',').ForEach({ if ($_ -is [string]) { $_.Trim('"').Trim() } else { $_.ToString().Trim('"').Trim() } })
                        } else {
                            $values = @($row.Trim('"').Trim())
                        }
                        if ($values.Count -gt $fieldIndex) {
                            $value = $values[$fieldIndex]
                            if ($value -and $value.ToString().Trim() -ne "") {
                                $valueStr = $value.ToString().Trim()
                                if (-not $valueGroups.ContainsKey($valueStr)) {
                                    $valueGroups[$valueStr] = @()
                                }
                                $valueGroups[$valueStr] += $rowIndex
                            }
                        }
                    }
                    
                    # Find duplicates (count > 1)
                    foreach ($value in $valueGroups.Keys) {
                        $occurrences = $valueGroups[$value]
                        if ($occurrences.Count -gt 1) {
                            # Check if it's a path+method duplicate
                            if ($duplicateType -eq "path" -and $fileRules) {
                                $methodIndex = -1
                                if ($headers -contains "method") {
                                    $methodIndex = [array]::IndexOf($headers, "method")
                                } elseif ($headers -contains "Method") {
                                    $methodIndex = [array]::IndexOf($headers, "Method")
                                }
                                
                                if ($methodIndex -ge 0) {
                                    # Group by path+method combination
                                    $pathMethodGroups = @{}
                                    foreach ($rowNum in $occurrences) {
                                        $row = $dataRows[$rowNum - 1]
                                        $values = @()
                                        if ($row -match ',') {
                                            $values = ($row -split ',').ForEach({ if ($_ -is [string]) { $_.Trim('"').Trim() } else { $_.ToString().Trim('"').Trim() } })
                                        } else {
                                            $values = @($row.Trim('"').Trim())
                                        }
                                        if ($values.Count -gt $methodIndex) {
                                            $method = $values[$methodIndex]
                                            $key = "$value|$method"
                                            if (-not $pathMethodGroups.ContainsKey($key)) {
                                                $pathMethodGroups[$key] = @()
                                            }
                                            $pathMethodGroups[$key] += $rowNum
                                        }
                                    }
                                    
                                    foreach ($key in $pathMethodGroups.Keys) {
                                        $pathMethodOccurrences = $pathMethodGroups[$key]
                                        if ($pathMethodOccurrences.Count -gt 1) {
                                            $fileDuplicates += [PSCustomObject]@{
                                                type = $duplicateType
                                                severity = "CRITICAL"
                                                field = $fieldName
                                                value = $key
                                                occurrences = $pathMethodOccurrences.Count
                                                rowNumbers = $pathMethodOccurrences
                                                file = $relativePath
                                                description = $criticalType.description
                                                resolutionRequired = $criticalType.resolutionRequired
                                                blocksPhaseCompletion = $criticalType.blocksPhaseCompletion
                                            }
                                        }
                                    }
                                } else {
                                    # Simple path duplicate
                                    $fileDuplicates += [PSCustomObject]@{
                                        type = $duplicateType
                                        severity = "CRITICAL"
                                        field = $fieldName
                                        value = $value
                                        occurrences = $occurrences.Count
                                        rowNumbers = $occurrences
                                        file = $relativePath
                                        description = $criticalType.description
                                        resolutionRequired = $criticalType.resolutionRequired
                                        blocksPhaseCompletion = $criticalType.blocksPhaseCompletion
                                    }
                                }
                            } else {
                                # Simple duplicate
                                $fileDuplicates += [PSCustomObject]@{
                                    type = $duplicateType
                                    severity = "CRITICAL"
                                    field = $fieldName
                                    value = $value
                                    occurrences = $occurrences.Count
                                    rowNumbers = $occurrences
                                    file = $relativePath
                                    description = $criticalType.description
                                    resolutionRequired = $criticalType.resolutionRequired
                                    blocksPhaseCompletion = $criticalType.blocksPhaseCompletion
                                }
                            }
                        }
                    }
                }
            }
            
            # Check non-critical types
            foreach ($nonCriticalType in $spec.nonCriticalDuplicateTypes) {
                if ($nonCriticalType.affectedFiles -contains $relativePath) {
                    $duplicateType = $nonCriticalType.type
                    $fieldName = $duplicateType
                    
                    # Try to find field in headers
                    if ($fieldName -notin $headers) {
                        # Try variations
                        $possibleNames = @($fieldName, $fieldName.Replace("_", ""), $fieldName.Replace("_", "-"))
                        $fieldName = $null
                        foreach ($possible in $possibleNames) {
                            if ($possible -in $headers) {
                                $fieldName = $possible
                                break
                            }
                        }
                    }
                    
                    if (-not $fieldName -or $fieldName -notin $headers) {
                        continue
                    }
                    
                    $fieldIndex = [array]::IndexOf($headers, $fieldName)
                    
                    # Group by field value
                    $valueGroups = @{}
                    $rowIndex = 0
                    foreach ($row in $dataRows) {
                        $rowIndex++
                        $values = @()
                        if ($row -match ',') {
                            $values = ($row -split ',').ForEach({ if ($_ -is [string]) { $_.Trim('"').Trim() } else { $_.ToString().Trim('"').Trim() } })
                        } else {
                            $values = @($row.Trim('"').Trim())
                        }
                        if ($values.Count -gt $fieldIndex) {
                            $value = $values[$fieldIndex]
                            if ($value -and $value.ToString().Trim() -ne "") {
                                $valueStr = $value.ToString().Trim()
                                if (-not $valueGroups.ContainsKey($valueStr)) {
                                    $valueGroups[$valueStr] = @()
                                }
                                $valueGroups[$valueStr] += $rowIndex
                            }
                        }
                    }
                    
                    # Find duplicates (count > 1)
                    foreach ($value in $valueGroups.Keys) {
                        $occurrences = $valueGroups[$value]
                        if ($occurrences.Count -gt 1) {
                            $fileDuplicates += [PSCustomObject]@{
                                type = $duplicateType
                                severity = $nonCriticalType.severity
                                field = $fieldName
                                value = $value
                                occurrences = $occurrences.Count
                                rowNumbers = $occurrences
                                file = $relativePath
                                description = $nonCriticalType.description
                                resolutionRequired = $nonCriticalType.resolutionRequired
                                blocksPhaseCompletion = $nonCriticalType.blocksPhaseCompletion
                            }
                        }
                    }
                }
            }
            
            $allDuplicates += $fileDuplicates
            $filesProcessed += @{
                path = $relativePath
                duplicatesFound = $fileDuplicates.Count
            }
            
        } catch {
            Write-Error "Error processing $relativePath : $_"
            $filesSkipped += @{
                path = $relativePath
                reason = "Error: $_"
            }
        }
    }
    
    # Classify duplicates
    $criticalDuplicates = $allDuplicates | Where-Object { $_.severity -eq "CRITICAL" }
    $nonCriticalDuplicates = $allDuplicates | Where-Object { $_.severity -ne "CRITICAL" }
    
    # Build result
    $result = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        repoRoot = $RepoRoot
        specVersion = $spec.specVersion
        summary = [PSCustomObject]@{
            totalDuplicates = $allDuplicates.Count
            criticalDuplicates = $criticalDuplicates.Count
            nonCriticalDuplicates = $nonCriticalDuplicates.Count
            filesProcessed = $filesProcessed.Count
            filesSkipped = $filesSkipped.Count
            zeroCriticalUnclassified = ($criticalDuplicates.Count -eq 0)
            allDuplicatesClassified = ($allDuplicates.Count -gt 0 -and ($criticalDuplicates.Count + $nonCriticalDuplicates.Count) -eq $allDuplicates.Count)
        }
        duplicates = $allDuplicates
        criticalDuplicates = $criticalDuplicates
        nonCriticalDuplicates = $nonCriticalDuplicates
        filesProcessed = $filesProcessed
        filesSkipped = $filesSkipped
    }
    
    return $result
}

function Test-SSoTCSVSchema {
    <#
    .SYNOPSIS
    Validates CSV files against their JSON schema definitions
    
    .DESCRIPTION
    This function validates CSV files against their schema definitions, checking:
    - Column types (string, number, date, boolean)
    - Required fields are not empty
    - Data format constraints (email, URL, enum values)
    
    .PARAMETER RepoRoot
    Root directory of the repository
    
    .PARAMETER CsvFilePath
    Path to the CSV file to validate (relative to RepoRoot)
    
    .PARAMETER SchemaFilePath
    Optional: Path to the schema JSON file. If not provided, will try to infer from CsvFilePath
    
    .PARAMETER SchemasDirectory
    Directory where schema files are stored (default: registry/orchestrator/schemas)
    
    .OUTPUTS
    PSCustomObject with validation results
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $true)]
        [string]$CsvFilePath,
        
        [Parameter(Mandatory = $false)]
        [string]$SchemaFilePath,
        
        [Parameter(Mandatory = $false)]
        [string]$SchemasDirectory = "registry\orchestrator\schemas"
    )
    
    # Resolve paths
    if (-not [System.IO.Path]::IsPathRooted($CsvFilePath)) {
        $CsvFilePath = Join-Path $RepoRoot $CsvFilePath
    }
    
    if (-not (Test-Path $CsvFilePath)) {
        Write-Error "CSV file not found: $CsvFilePath"
        return $null
    }
    
    # Load schema
    if (-not $SchemaFilePath) {
        # Infer schema file name from CSV file name
        $csvFileName = Split-Path $CsvFilePath -Leaf
        $csvBaseName = $csvFileName -replace '\.csv$', ''
        
        # Map CSV file names to schema file names
        $schemaMapping = @{
            "Master_SCREENS_CATALOG" = "screens-catalog-schema.json"
            "Master_TRACEABILITY" = "traceability-schema.json"
            "Master_RUNTIME_VARS_CATALOG" = "runtime-vars-schema.json"
            "Master_OPERATIONS_UNIVERSE_normalized" = "operations-universe-schema.json"
            "Master_OAS_OPERATIONS" = "oas-operations-schema.json"
            "Master_ROUTES_BACKEND" = "routes-backend-schema.json"
            "Master_ROUTES_FRONTEND_WEB" = "routes-frontend-web-schema.json"
            "Master_ROUTES_FRONTEND_MOBILE" = "routes-frontend-mobile-schema.json"
            "Master_DASH_ACTIONS" = "dash-actions-schema.json"
            "Master_CONTROLLERS_BACKEND" = "controllers-backend-schema.json"
            "Master_ENDPOINT_OPENAPI_MAPPING" = "endpoint-openapi-mapping-schema.json"
        }
        
        $schemaFileName = $schemaMapping[$csvBaseName]
        if (-not $schemaFileName) {
            Write-Error "Could not infer schema file name for: $csvBaseName"
            return $null
        }
        
        $SchemaFilePath = Join-Path $RepoRoot $SchemasDirectory $schemaFileName
    } else {
        if (-not [System.IO.Path]::IsPathRooted($SchemaFilePath)) {
            $SchemaFilePath = Join-Path $RepoRoot $SchemaFilePath
        }
    }
    
    if (-not (Test-Path $SchemaFilePath)) {
        Write-Error "Schema file not found: $SchemaFilePath"
        return $null
    }
    
    try {
        $schema = Get-Content $SchemaFilePath -Raw -Encoding UTF8 | ConvertFrom-Json
    } catch {
        Write-Error "Failed to parse schema file: $_"
        return $null
    }
    
    # Read CSV file
    try {
        $csvContent = Get-Content $CsvFilePath -Raw -Encoding UTF8
        
        # Remove BOM if present
        if ($csvContent.StartsWith([char]0xFEFF)) {
            $csvContent = $csvContent.Substring(1)
        }
        
        $csvLines = $csvContent -split "`r?`n" | Where-Object { $_.Trim() -ne "" }
        if ($csvLines.Count -lt 2) {
            Write-Warn "CSV file has insufficient data (less than 2 lines)"
            return [PSCustomObject]@{
                timestamp = (Get-Date).ToString("o")
                file = $CsvFilePath
                schema = $SchemaFilePath
                isValid = $false
                errors = @("Insufficient data in CSV file")
                warnings = @()
            }
        }
        
        # Parse headers
        $headerLine = $csvLines[0]
        $headers = @()
        if ($headerLine -match ',') {
            $headers = ($headerLine -split ',').ForEach({ 
                $val = $_
                if ($val -is [string]) { 
                    $val.Trim('"').Trim() 
                } else { 
                    $val.ToString().Trim('"').Trim() 
                } 
            })
        } else {
            $headers = @($headerLine.Trim('"').Trim())
        }
        
        $dataRows = $csvLines[1..($csvLines.Count-1)]
        
    } catch {
        Write-Error "Failed to read CSV file: $_"
        return $null
    }
    
    # Validation results
    $errors = @()
    $warnings = @()
    $typeViolations = @()
    $requiredFieldViolations = @()
    $formatViolations = @()
    
    # Build column mapping (schema column name -> CSV column name)
    $columnMapping = @{}
    foreach ($colName in $schema.columns.PSObject.Properties.Name) {
        $colDef = $schema.columns.$colName
        $csvColName = $colName
        if ($colDef.PSObject.Properties.Name -contains "csvColumnName") {
            $csvColName = $colDef.csvColumnName
        }
        $columnMapping[$colName] = $csvColName
    }
    
    # Validate required fields
    foreach ($reqCol in $schema.requiredColumns) {
        $csvColName = if ($columnMapping.ContainsKey($reqCol)) { $columnMapping[$reqCol] } else { $reqCol }
        $colIndex = [array]::IndexOf($headers, $csvColName)
        
        if ($colIndex -lt 0) {
            $errors += "Required column '$reqCol' (CSV: '$csvColName') not found in CSV headers"
            continue
        }
        
        # Check for empty values in required columns
        $emptyCount = 0
        $rowNum = 1
        foreach ($row in $dataRows) {
            $rowNum++
            $values = @()
            if ($row -match ',') {
                $values = ($row -split ',').ForEach({ 
                    $val = $_
                    if ($val -is [string]) { 
                        $val.Trim('"').Trim() 
                    } else { 
                        $val.ToString().Trim('"').Trim() 
                    } 
                })
            } else {
                $values = @($row.Trim('"').Trim())
            }
            
            if ($values.Count -gt $colIndex) {
                $value = $values[$colIndex]
                if ([string]::IsNullOrWhiteSpace($value)) {
                    $emptyCount++
                    $requiredFieldViolations += [PSCustomObject]@{
                        column = $reqCol
                        csvColumn = $csvColName
                        rowNumber = $rowNum
                        value = $value
                        error = "Required field is empty"
                    }
                }
            }
        }
        
        if ($emptyCount -gt 0) {
            $warnings += "Required column '$reqCol' has $emptyCount empty value(s)"
        }
    }
    
    # Validate column types and formats
    $rowNum = 1
    foreach ($row in $dataRows) {
        $rowNum++
        $values = @()
        if ($row -match ',') {
            $values = ($row -split ',').ForEach({ 
                $val = $_
                if ($val -is [string]) { 
                    $val.Trim('"').Trim() 
                } else { 
                    $val.ToString().Trim('"').Trim() 
                } 
            })
        } else {
            $values = @($row.Trim('"').Trim())
        }
        
        foreach ($colName in $schema.columns.PSObject.Properties.Name) {
            $colDef = $schema.columns.$colName
            $csvColName = if ($columnMapping.ContainsKey($colName)) { $columnMapping[$colName] } else { $colName }
            $colIndex = [array]::IndexOf($headers, $csvColName)
            
            if ($colIndex -lt 0) {
                continue
            }
            
            if ($values.Count -le $colIndex) {
                continue
            }
            
            $value = $values[$colIndex]
            
            # Skip empty values for optional fields
            if ([string]::IsNullOrWhiteSpace($value)) {
                if (-not $colDef.required) {
                    continue
                }
            }
            
            # Type validation
            $expectedType = $colDef.type
            $typeValid = $true
            $typeError = $null
            
            switch ($expectedType.ToLower()) {
                "string" {
                    # String is always valid (everything is a string in CSV)
                    $typeValid = $true
                }
                "number" {
                    $numValue = $null
                    if ([double]::TryParse($value, [ref]$numValue)) {
                        $typeValid = $true
                    } else {
                        $typeValid = $false
                        $typeError = "Expected number, got: '$value'"
                    }
                }
                "integer" {
                    $intValue = $null
                    if ([int]::TryParse($value, [ref]$intValue)) {
                        $typeValid = $true
                    } else {
                        $typeValid = $false
                        $typeError = "Expected integer, got: '$value'"
                    }
                }
                "boolean" {
                    $boolValue = $null
                    $boolStr = $value.ToLower()
                    if ($boolStr -in @("true", "false", "1", "0", "yes", "no", "y", "n")) {
                        $typeValid = $true
                    } else {
                        $typeValid = $false
                        $typeError = "Expected boolean, got: '$value'"
                    }
                }
                "date" {
                    $dateValue = $null
                    if ([DateTime]::TryParse($value, [ref]$dateValue)) {
                        $typeValid = $true
                    } else {
                        $typeValid = $false
                        $typeError = "Expected date, got: '$value'"
                    }
                }
                default {
                    # Unknown type, treat as valid
                    $typeValid = $true
                }
            }
            
            if (-not $typeValid) {
                $typeViolations += [PSCustomObject]@{
                    column = $colName
                    csvColumn = $csvColName
                    rowNumber = $rowNum
                    value = $value
                    expectedType = $expectedType
                    error = $typeError
                }
            }
            
            # Format validation
            if ($colDef.PSObject.Properties.Name -contains "format") {
                $format = $colDef.format
                $formatValid = $true
                $formatError = $null
                
                switch ($format.ToLower()) {
                    "email" {
                        $emailRegex = '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
                        if ($value -notmatch $emailRegex) {
                            $formatValid = $false
                            $formatError = "Invalid email format: '$value'"
                        }
                    }
                    "url" {
                        $urlRegex = '^https?://[^\s/$.?#].[^\s]*$'
                        if ($value -notmatch $urlRegex) {
                            $formatValid = $false
                            $formatError = "Invalid URL format: '$value'"
                        }
                    }
                    "enum" {
                        if ($colDef.PSObject.Properties.Name -contains "enumValues") {
                            $enumValues = $colDef.enumValues
                            if ($value -notin $enumValues) {
                                $formatValid = $false
                                $formatError = "Value '$value' not in allowed enum values: $($enumValues -join ', ')"
                            }
                        }
                    }
                }
                
                if (-not $formatValid) {
                    $formatViolations += [PSCustomObject]@{
                        column = $colName
                        csvColumn = $csvColName
                        rowNumber = $rowNum
                        value = $value
                        expectedFormat = $format
                        error = $formatError
                    }
                }
            }
        }
    }
    
    # Build result
    $totalErrors = $errors.Count + $requiredFieldViolations.Count + $typeViolations.Count + $formatViolations.Count
    $isValid = ($totalErrors -eq 0)
    
    $result = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        file = $CsvFilePath
        schema = $SchemaFilePath
        schemaVersion = $schema.schemaVersion
        isValid = $isValid
        totalRows = $dataRows.Count
        totalColumns = $headers.Count
        errors = $errors
        warnings = $warnings
        violations = [PSCustomObject]@{
            requiredFields = $requiredFieldViolations
            typeViolations = $typeViolations
            formatViolations = $formatViolations
        }
        summary = [PSCustomObject]@{
            totalErrors = $totalErrors
            totalWarnings = $warnings.Count
            requiredFieldErrors = $requiredFieldViolations.Count
            typeErrors = $typeViolations.Count
            formatErrors = $formatViolations.Count
        }
    }
    
    return $result
}

function Generate-SSoTQualityReport {
    <#
    .SYNOPSIS
    Generates a comprehensive SSOT quality report consolidating all validation results
    
    .DESCRIPTION
    This function consolidates column coverage, duplicate detection, and schema compliance
    reports into a single master quality report with overall quality score and quality gates status.
    
    .PARAMETER RepoRoot
    Root directory of the repository
    
    .PARAMETER ColumnCoverageReportPath
    Path to column coverage report (default: registry/orchestrator/reports/phase-4-task-4.1-column-coverage.json)
    
    .PARAMETER DuplicateReportPath
    Path to duplicate detection report (default: registry/orchestrator/reports/phase-4-task-4.2-duplicates.json)
    
    .PARAMETER OutputPath
    Path where the quality report will be saved (default: registry/orchestrator/reports/ssot-quality-report.json)
    
    .PARAMETER RunSchemaValidation
    If true, runs schema validation on all SSOT files and includes results in report
    
    .OUTPUTS
    PSCustomObject with quality report data
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$ColumnCoverageReportPath = "registry\orchestrator\reports\phase-4-task-4.1-column-coverage.json",
        
        [Parameter(Mandatory = $false)]
        [string]$DuplicateReportPath = "registry\orchestrator\reports\phase-4-task-4.2-duplicates.json",
        
        [Parameter(Mandatory = $false)]
        [string]$OutputPath = "registry\orchestrator\reports\ssot-quality-report.json",
        
        [Parameter(Mandatory = $false)]
        [switch]$RunSchemaValidation
    )
    
    Write-Info "Generating SSOT Quality Report..."
    
    # Resolve paths
    $columnCoverageFullPath = Join-Path $RepoRoot $ColumnCoverageReportPath
    $duplicateFullPath = Join-Path $RepoRoot $DuplicateReportPath
    $outputFullPath = Join-Path $RepoRoot $OutputPath
    
    # Ensure output directory exists
    $outputDir = Split-Path $outputFullPath -Parent
    if (-not (Test-Path $outputDir)) {
        New-Item -ItemType Directory -Force -Path $outputDir | Out-Null
    }
    
    # Read column coverage report
    $columnCoverageData = $null
    if (Test-Path $columnCoverageFullPath) {
        try {
            $columnCoverageData = Get-Content $columnCoverageFullPath -Raw -Encoding UTF8 | ConvertFrom-Json
            Write-Info "Loaded column coverage report: $ColumnCoverageReportPath"
        } catch {
            Write-Warn "Failed to load column coverage report: $_"
        }
    } else {
        Write-Warn "Column coverage report not found: $columnCoverageFullPath"
    }
    
    # Read duplicate detection report
    $duplicateData = $null
    if (Test-Path $duplicateFullPath) {
        try {
            $duplicateData = Get-Content $duplicateFullPath -Raw -Encoding UTF8 | ConvertFrom-Json
            Write-Info "Loaded duplicate detection report: $DuplicateReportPath"
        } catch {
            Write-Warn "Failed to load duplicate detection report: $_"
        }
    } else {
        Write-Warn "Duplicate detection report not found: $duplicateFullPath"
    }
    
    # Run schema validation if requested
    $schemaComplianceData = $null
    if ($RunSchemaValidation) {
        Write-Info "Running schema validation on all SSOT files..."
        $schemaResults = @()
        
        # Get list of SSOT CSV files from column coverage report or duplicate report
        $ssotFiles = @()
        if ($columnCoverageData -and $columnCoverageData.files) {
            foreach ($file in $columnCoverageData.files) {
                if ($file.path) {
                    $ssotFiles += $file.path
                } elseif ($file.file) {
                    $ssotFiles += $file.file
                }
            }
        } elseif ($duplicateData -and $duplicateData.filesProcessed) {
            foreach ($file in $duplicateData.filesProcessed) {
                if ($file.path) {
                    $ssotFiles += $file.path
                }
            }
        }
        
        # Run schema validation on each file
        foreach ($file in $ssotFiles) {
            try {
                $schemaResult = Test-SSoTCSVSchema -RepoRoot $RepoRoot -CsvFilePath $file -ErrorAction SilentlyContinue
                if ($schemaResult) {
                    $schemaResults += $schemaResult
                }
            } catch {
                Write-Warn "Failed to validate schema for $file : $_"
            }
        }
        
        $schemaComplianceData = [PSCustomObject]@{
            timestamp = (Get-Date).ToString("o")
            filesValidated = $schemaResults.Count
            results = $schemaResults
            summary = [PSCustomObject]@{
                totalFiles = $schemaResults.Count
                validFiles = ($schemaResults | Where-Object { $_.isValid -eq $true }).Count
                invalidFiles = ($schemaResults | Where-Object { $_.isValid -eq $false }).Count
                totalErrors = ($schemaResults | Measure-Object -Property { $_.summary.totalErrors } -Sum).Sum
                totalWarnings = ($schemaResults | Measure-Object -Property { $_.summary.totalWarnings } -Sum).Sum
            }
        }
    }
    
    # Calculate quality scores
    $columnCoverageScore = 0.0
    $duplicateScore = 0.0
    $schemaComplianceScore = 0.0
    
    # Column Coverage Score (0-100)
    if ($columnCoverageData -and $columnCoverageData.summary) {
        if ($columnCoverageData.summary.overallCoverage) {
            $columnCoverageScore = $columnCoverageData.summary.overallCoverage
        } elseif ($columnCoverageData.summary.overallCoveragePercentage) {
            $columnCoverageScore = $columnCoverageData.summary.overallCoveragePercentage
        } else {
            $columnCoverageScore = 0.0
        }
    }
    
    # Duplicate Score (0-100, lower duplicates = higher score)
    if ($duplicateData -and $duplicateData.summary) {
        $totalDuplicates = $duplicateData.summary.totalDuplicates
        $criticalDuplicates = $duplicateData.summary.criticalDuplicates
        
        # Score based on: zero critical duplicates = 100, each critical duplicate = -1 point
        # Non-critical duplicates have less impact
        $duplicateScore = 100.0
        if ($criticalDuplicates -gt 0) {
            $duplicateScore = [Math]::Max(0, 100 - ($criticalDuplicates * 2))
        }
        # Non-critical duplicates reduce score by 0.1 each
        $nonCriticalDuplicates = $duplicateData.summary.nonCriticalDuplicates
        if ($nonCriticalDuplicates -gt 0) {
            $duplicateScore = [Math]::Max(0, $duplicateScore - ($nonCriticalDuplicates * 0.1))
        }
    }
    
    # Schema Compliance Score (0-100)
    if ($schemaComplianceData -and $schemaComplianceData.summary) {
        $totalFiles = $schemaComplianceData.summary.totalFiles
        $validFiles = $schemaComplianceData.summary.validFiles
        if ($totalFiles -gt 0) {
            $schemaComplianceScore = ($validFiles / $totalFiles) * 100.0
        }
    }
    
    # Overall Quality Score (weighted average)
    $overallQualityScore = 0.0
    $weights = @{
        columnCoverage = 0.3
        duplicates = 0.4
        schemaCompliance = 0.3
    }
    
    if ($columnCoverageData) {
        $overallQualityScore += $columnCoverageScore * $weights.columnCoverage
    }
    if ($duplicateData) {
        $overallQualityScore += $duplicateScore * $weights.duplicates
    }
    if ($schemaComplianceData) {
        $overallQualityScore += $schemaComplianceScore * $weights.schemaCompliance
    }
    
    # Quality Gates Status
    $qualityGates = [PSCustomObject]@{
        columnCoverage = [PSCustomObject]@{
            passed = ($columnCoverageScore -ge 100.0)
            threshold = 100.0
            actual = $columnCoverageScore
            status = if ($columnCoverageScore -ge 100.0) { "PASS" } else { "FAIL" }
        }
        zeroCriticalDuplicates = [PSCustomObject]@{
            passed = if ($duplicateData) { ($duplicateData.summary.criticalDuplicates -eq 0) } else { $false }
            threshold = 0
            actual = if ($duplicateData) { $duplicateData.summary.criticalDuplicates } else { -1 }
            status = if ($duplicateData -and $duplicateData.summary.criticalDuplicates -eq 0) { "PASS" } else { "FAIL" }
        }
        allDuplicatesClassified = [PSCustomObject]@{
            passed = if ($duplicateData) { $duplicateData.summary.allDuplicatesClassified } else { $false }
            threshold = $true
            actual = if ($duplicateData) { $duplicateData.summary.allDuplicatesClassified } else { $false }
            status = if ($duplicateData -and $duplicateData.summary.allDuplicatesClassified) { "PASS" } else { "FAIL" }
        }
        schemaCompliance = [PSCustomObject]@{
            passed = ($schemaComplianceScore -ge 100.0)
            threshold = 100.0
            actual = $schemaComplianceScore
            status = if ($schemaComplianceScore -ge 100.0) { "PASS" } else { "FAIL" }
        }
    }
    
    $allGatesPassed = $qualityGates.columnCoverage.passed -and 
                     $qualityGates.zeroCriticalDuplicates.passed -and 
                     $qualityGates.allDuplicatesClassified.passed -and 
                     $qualityGates.schemaCompliance.passed
    
    # Build quality report
    $qualityReport = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        phase = "PHASE_4"
        reportType = "SSOT_QUALITY_REPORT"
        repoRoot = $RepoRoot
        overallQualityScore = [Math]::Round($overallQualityScore, 2)
        qualityGates = $qualityGates
        allGatesPassed = $allGatesPassed
        columnCoverage = if ($columnCoverageData) {
            [PSCustomObject]@{
                score = [Math]::Round($columnCoverageScore, 2)
                summary = $columnCoverageData.summary
                reportPath = $ColumnCoverageReportPath
            }
        } else {
            $null
        }
        duplicates = if ($duplicateData) {
            [PSCustomObject]@{
                score = [Math]::Round($duplicateScore, 2)
                summary = $duplicateData.summary
                reportPath = $DuplicateReportPath
            }
        } else {
            $null
        }
        schemaCompliance = if ($schemaComplianceData) {
            [PSCustomObject]@{
                score = [Math]::Round($schemaComplianceScore, 2)
                summary = $schemaComplianceData.summary
            }
        } else {
            $null
        }
        recommendations = @()
    }
    
    # Add recommendations
    if ($overallQualityScore -lt 80) {
        $qualityReport.recommendations += "Overall quality score is below 80%. Review and fix issues in column coverage, duplicates, and schema compliance."
    }
    if (-not $qualityGates.columnCoverage.passed) {
        $qualityReport.recommendations += "Column coverage is below 100%. Ensure all required columns are present in SSOT files."
    }
    if (-not $qualityGates.zeroCriticalDuplicates.passed) {
        $qualityReport.recommendations += "Critical duplicates found. Resolve all critical duplicates before proceeding."
    }
    if (-not $qualityGates.allDuplicatesClassified.passed) {
        $qualityReport.recommendations += "Not all duplicates are classified. Ensure all duplicates are properly classified."
    }
    if (-not $qualityGates.schemaCompliance.passed) {
        $qualityReport.recommendations += "Schema compliance is below 100%. Fix schema violations in SSOT files."
    }
    
    # Save report
    try {
        $json = $qualityReport | ConvertTo-Json -Depth 20
        [System.IO.File]::WriteAllText($outputFullPath, $json, [System.Text.Encoding]::UTF8)
        Write-Info "Quality report saved to: $outputFullPath"
    } catch {
        Write-Error "Failed to save quality report: $_"
        return $null
    }
    
    return $qualityReport
}

function Test-SSoTOpenAPISchema {
    <#
    .SYNOPSIS
    Validates OpenAPI YAML file against OpenAPI 3.0 schema
    
    .DESCRIPTION
    This function validates OpenAPI YAML files to ensure they conform to OpenAPI 3.0 specification.
    It checks for required fields (info, paths, components) and validates the overall structure.
    
    .PARAMETER RepoRoot
    Root directory of the repository
    
    .PARAMETER OpenAPIFilePath
    Path to the OpenAPI YAML file (relative to RepoRoot)
    
    .OUTPUTS
    PSCustomObject with validation results
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $true)]
        [string]$OpenAPIFilePath
    )
    
    # Resolve path
    if (-not [System.IO.Path]::IsPathRooted($OpenAPIFilePath)) {
        $OpenAPIFilePath = Join-Path $RepoRoot $OpenAPIFilePath
    }
    
    if (-not (Test-Path $OpenAPIFilePath)) {
        Write-Error "OpenAPI file not found: $OpenAPIFilePath"
        return $null
    }
    
    $errors = @()
    $warnings = @()
    $isValid = $true
    
    try {
        # Read YAML file
        $yamlContent = Get-Content $OpenAPIFilePath -Raw -Encoding UTF8
        
        # Basic YAML parsing (simple validation)
        # Check for required OpenAPI 3.0 fields
        if ($yamlContent -notmatch 'openapi:\s*["'']?3\.') {
            $errors += "Missing or invalid 'openapi' field. Must be version 3.0 or higher."
            $isValid = $false
        }
        
        if ($yamlContent -notmatch 'info:') {
            $errors += "Missing required 'info' section."
            $isValid = $false
        } else {
            if ($yamlContent -notmatch 'info:\s*\n\s*title:') {
                $errors += "Missing required 'info.title' field."
                $isValid = $false
            }
            if ($yamlContent -notmatch 'info:\s*\n[^\n]*\n[^\n]*version:') {
                $errors += "Missing required 'info.version' field."
                $isValid = $false
            }
        }
        
        if ($yamlContent -notmatch 'paths:') {
            $errors += "Missing required 'paths' section."
            $isValid = $false
        }
        
        # Check for components section (optional but recommended)
        if ($yamlContent -notmatch 'components:') {
            $warnings += "Missing 'components' section (optional but recommended)."
        }
        
        # Check for servers section (optional)
        if ($yamlContent -notmatch 'servers:') {
            $warnings += "Missing 'servers' section (optional)."
        }
        
    } catch {
        Write-Error "Failed to validate OpenAPI file: $_"
        return $null
    }
    
    $result = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        file = $OpenAPIFilePath
        isValid = $isValid
        errors = $errors
        warnings = $warnings
        summary = [PSCustomObject]@{
            totalErrors = $errors.Count
            totalWarnings = $warnings.Count
        }
    }
    
    return $result
}

function Test-SSoTJSONSchema {
    <#
    .SYNOPSIS
    Validates JSON files (SSOT_INDEX.json, IA_MAP.json) against their schemas
    
    .DESCRIPTION
    This function validates JSON SSOT files to ensure they conform to expected structures.
    It checks for required fields and validates the overall structure.
    
    .PARAMETER RepoRoot
    Root directory of the repository
    
    .PARAMETER JsonFilePath
    Path to the JSON file (relative to RepoRoot)
    
    .PARAMETER SchemaType
    Type of schema to validate against: "SSOT_INDEX" or "IA_MAP"
    
    .OUTPUTS
    PSCustomObject with validation results
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $true)]
        [string]$JsonFilePath,
        
        [Parameter(Mandatory = $false)]
        [ValidateSet("SSOT_INDEX", "IA_MAP", "AUTO")]
        [string]$SchemaType = "AUTO"
    )
    
    # Resolve path
    if (-not [System.IO.Path]::IsPathRooted($JsonFilePath)) {
        $JsonFilePath = Join-Path $RepoRoot $JsonFilePath
    }
    
    if (-not (Test-Path $JsonFilePath)) {
        Write-Error "JSON file not found: $JsonFilePath"
        return $null
    }
    
    # Auto-detect schema type from filename
    if ($SchemaType -eq "AUTO") {
        $fileName = Split-Path $JsonFilePath -Leaf
        if ($fileName -eq "SSOT_INDEX.json") {
            $SchemaType = "SSOT_INDEX"
        } elseif ($fileName -eq "IA_MAP.json") {
            $SchemaType = "IA_MAP"
        } else {
            Write-Warn "Could not auto-detect schema type for: $fileName. Using generic validation."
            $SchemaType = "GENERIC"
        }
    }
    
    $errors = @()
    $warnings = @()
    $isValid = $true
    
    try {
        # Read and parse JSON
        $jsonContent = Get-Content $JsonFilePath -Raw -Encoding UTF8
        $jsonObject = $jsonContent | ConvertFrom-Json
        
        # Validate based on schema type
        switch ($SchemaType) {
            "SSOT_INDEX" {
                # SSOT_INDEX.json expected structure
                if (-not $jsonObject.version) {
                    $errors += "Missing required 'version' field."
                    $isValid = $false
                }
                if (-not ($jsonObject.PSObject.Properties.Name -contains 'entries')) {
                    $errors += "Missing required 'entries' field."
                    $isValid = $false
                } elseif ($jsonObject.entries -isnot [Array]) {
                    $errors += "'entries' must be an array."
                    $isValid = $false
                } else {
                    # Validate each entry
                    foreach ($entry in $jsonObject.entries) {
                        if (-not $entry.path) {
                            $errors += "Entry missing required 'path' field."
                            $isValid = $false
                        }
                        if (-not $entry.type) {
                            $warnings += "Entry missing 'type' field (optional but recommended)."
                        }
                    }
                }
            }
            "IA_MAP" {
                # IA_MAP.json expected structure
                if (-not $jsonObject.version) {
                    $errors += "Missing required 'version' field."
                    $isValid = $false
                }
                # IA_MAP structure is flexible, so we do basic validation
                if ($jsonObject.PSObject.Properties.Count -eq 0) {
                    $errors += "IA_MAP file appears to be empty."
                    $isValid = $false
                }
            }
            default {
                # Generic JSON validation
                if ($null -eq $jsonObject) {
                    $errors += "JSON file is invalid or empty."
                    $isValid = $false
                }
            }
        }
        
    } catch {
        $errors += "Failed to parse JSON: $_"
        $isValid = $false
    }
    
    $result = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        file = $JsonFilePath
        schemaType = $SchemaType
        isValid = $isValid
        errors = $errors
        warnings = $warnings
        summary = [PSCustomObject]@{
            totalErrors = $errors.Count
            totalWarnings = $warnings.Count
        }
    }
    
    return $result
}

