# ======================================================
# PHASE_4: Duplicates Expansion
# Wave 8.1: Analyze duplicate types in detail
# ======================================================
# Purpose: Expand duplicates report into detailed groups
# Output: duplicates-expanded.json
# ======================================================

param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot = "",
    
    [Parameter(Mandatory = $false)]
    [string]$DuplicatesReportPath = "registry\orchestrator\reports\phase-4-task-4.2-duplicates.json",
    
    [Parameter(Mandatory = $false)]
    [string]$OutputPath = "registry\ssot\remediation\duplicates-expanded.json"
)

# Navigate to repo root
if ([string]::IsNullOrEmpty($RepoRoot)) {
    $currentPath = $PSScriptRoot
    while ($currentPath -and -not (Test-Path (Join-Path $currentPath ".git"))) {
        $parent = Split-Path $currentPath -Parent
        if ($parent -eq $currentPath) { break }
        $currentPath = $parent
    }
    if ($currentPath -and (Test-Path (Join-Path $currentPath ".git"))) {
        $RepoRoot = $currentPath
    } else {
        $RepoRoot = Split-Path (Split-Path (Split-Path $PSScriptRoot -Parent) -Parent) -Parent
    }
}

$RepoRoot = Resolve-Path $RepoRoot
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "PHASE_4: Duplicates Expansion" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Repository Root: $RepoRoot" -ForegroundColor Cyan
Write-Host ""

# Load duplicates report
$duplicatesReportFile = Join-Path $RepoRoot $DuplicatesReportPath
if (-not (Test-Path $duplicatesReportFile)) {
    Write-Error "Duplicates report not found: $duplicatesReportFile"
    exit 1
}

Write-Host "Loading duplicates report..." -ForegroundColor Cyan
try {
    $duplicatesReport = Get-Content $duplicatesReportFile -Raw | ConvertFrom-Json
} catch {
    Write-Error "Failed to parse duplicates report: $_"
    exit 1
}

# Ensure output directory exists
$OutputDir = Split-Path (Join-Path $RepoRoot $OutputPath) -Parent
if (-not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
}

$OutputFile = Join-Path $RepoRoot $OutputPath

# Function to read CSV row
function Get-CSVRow {
    param(
        [string]$FilePath,
        [int]$RowNumber
    )
    
    try {
        $lines = Get-Content $FilePath -Encoding UTF8 -ErrorAction SilentlyContinue
        if ($lines -and $lines.Count -gt $RowNumber) {
            $headers = ($lines[0] -split ',').ForEach({ $_.Trim() })
            $dataRow = ($lines[$RowNumber] -split ',').ForEach({ $_.Trim() })
            
            $rowData = @{}
            for ($i = 0; $i -lt [Math]::Min($headers.Count, $dataRow.Count); $i++) {
                $rowData[$headers[$i]] = $dataRow[$i]
            }
            
            return $rowData
        }
    } catch {
        Write-Warning "Failed to read row $RowNumber from $FilePath : $_"
    }
    
    return $null
}

# Function to get row key
function Get-RowKey {
    param(
        [hashtable]$RowData,
        [string]$KeyType
    )
    
    # Try common key columns based on key type
    $keyColumns = switch ($KeyType) {
        "operationId" { @("operationId", "operation_id", "op_uid") }
        "path" { @("operationId", "operation_id", "path") }
        "screen_id" { @("ScreenId", "screen_id") }
        default { @("operationId", "operation_id", "ScreenId", "screen_id", "path") }
    }
    
    foreach ($keyCol in $keyColumns) {
        if ($RowData.ContainsKey($keyCol) -and $RowData[$keyCol] -and $RowData[$keyCol].Trim() -ne '') {
            return $RowData[$keyCol]
        }
    }
    
    return "ROW_UNKNOWN"
}

# Expand duplicates
Write-Host "Expanding duplicates..." -ForegroundColor Cyan
$expandedGroups = @()
$groupCounter = 0

# Process all duplicate types
foreach ($duplicateType in $duplicatesReport.duplicatesByType.PSObject.Properties) {
    $typeName = $duplicateType.Name
    $duplicates = $duplicateType.Value
    
    Write-Host "  Processing type: $typeName ($($duplicates.Count) groups)" -ForegroundColor Gray
    
    foreach ($duplicate in $duplicates) {
        $groupCounter++
        $groupId = "DUP-GROUP-$groupCounter"
        
        $filePath = Join-Path $RepoRoot $duplicate.file
        $relativePath = $duplicate.file.Replace('\', '/')
        
        # Read all rows in this duplicate group
        $rows = @()
        foreach ($rowNum in $duplicate.rowNumbers) {
            $rowData = Get-CSVRow -FilePath $filePath -RowNumber $rowNum
            
            if ($null -ne $rowData) {
                $rowKey = Get-RowKey -RowData $rowData -KeyType $duplicate.type
                
                $rows += [PSCustomObject]@{
                    row_number = $rowNum
                    row_key = $rowKey
                    data = $rowData
                }
            } else {
                Write-Warning "Cannot read row $rowNum from $relativePath"
            }
        }
        
        # Determine severity (CRITICAL if blocks phase completion)
        $isCritical = $duplicate.severity -eq "CRITICAL" -or $duplicate.blocksPhaseCompletion
        
        $expandedGroups += [PSCustomObject]@{
            duplicate_group_id = $groupId
            file = $relativePath
            key_type = $duplicate.type
            key_field = $duplicate.field
            key_value = $duplicate.value
            severity = $duplicate.severity
            is_critical = $isCritical
            occurrences = $duplicate.occurrences
            description = $duplicate.description
            resolution_required = $duplicate.resolutionRequired
            blocks_phase_completion = $duplicate.blocksPhaseCompletion
            row_numbers = $duplicate.rowNumbers
            rows = $rows
        }
    }
}

# Build summary
$summary = [PSCustomObject]@{
    totalGroups = $expandedGroups.Count
    groupsByType = @{}
    groupsBySeverity = @{}
    groupsByFile = @{}
    criticalGroups = 0
    nonCriticalGroups = 0
    totalRowsAffected = 0
}

foreach ($group in $expandedGroups) {
    # Count by type
    if (-not $summary.groupsByType.ContainsKey($group.key_type)) {
        $summary.groupsByType[$group.key_type] = 0
    }
    $summary.groupsByType[$group.key_type]++
    
    # Count by severity
    if (-not $summary.groupsBySeverity.ContainsKey($group.severity)) {
        $summary.groupsBySeverity[$group.severity] = 0
    }
    $summary.groupsBySeverity[$group.severity]++
    
    # Count by file
    if (-not $summary.groupsByFile.ContainsKey($group.file)) {
        $summary.groupsByFile[$group.file] = 0
    }
    $summary.groupsByFile[$group.file]++
    
    # Count critical vs non-critical
    if ($group.is_critical) {
        $summary.criticalGroups++
    } else {
        $summary.nonCriticalGroups++
    }
    
    # Count total rows
    $summary.totalRowsAffected += $group.occurrences
}

# Build final report
$report = [PSCustomObject]@{
    timestamp = (Get-Date).ToString("o")
    phase = "PHASE_4"
    task = "8.1"
    taskName = "Duplicates Expanded"
    repoRoot = $RepoRoot
    sourceReport = $DuplicatesReportPath
    summary = $summary
    duplicate_groups = $expandedGroups
}

# Save report
Write-Host ""
Write-Host "Saving expanded duplicates report..." -ForegroundColor Cyan
try {
    $json = $report | ConvertTo-Json -Depth 10
    [System.IO.File]::WriteAllText($OutputFile, $json, [System.Text.Encoding]::UTF8)
    Write-Host "Report saved to: $OutputFile" -ForegroundColor Green
} catch {
    Write-Error "Failed to save report: $_"
    exit 1
}

# Display summary
Write-Host ""
Write-Host "=== SUMMARY ===" -ForegroundColor Cyan
Write-Host "Total Duplicate Groups: $($summary.totalGroups)" -ForegroundColor $(if ($summary.totalGroups -eq 0) { 'Green' } else { 'Yellow' })
Write-Host "Critical Groups: $($summary.criticalGroups)" -ForegroundColor $(if ($summary.criticalGroups -eq 0) { 'Green' } else { 'Red' })
Write-Host "Non-Critical Groups: $($summary.nonCriticalGroups)" -ForegroundColor Gray
Write-Host "Total Rows Affected: $($summary.totalRowsAffected)" -ForegroundColor Gray
Write-Host ""
Write-Host "By Type:" -ForegroundColor Gray
foreach ($type in $summary.groupsByType.Keys | Sort-Object) {
    Write-Host "  $type : $($summary.groupsByType[$type])" -ForegroundColor Gray
}
Write-Host ""
Write-Host "By Severity:" -ForegroundColor Gray
foreach ($severity in $summary.groupsBySeverity.Keys | Sort-Object) {
    Write-Host "  $severity : $($summary.groupsBySeverity[$severity])" -ForegroundColor Gray
}
Write-Host ""
Write-Host "By File:" -ForegroundColor Gray
foreach ($file in $summary.groupsByFile.Keys | Sort-Object) {
    Write-Host "  $file : $($summary.groupsByFile[$file])" -ForegroundColor Gray
}

Write-Host ""
Write-Host "✅ Expansion complete!" -ForegroundColor Green

