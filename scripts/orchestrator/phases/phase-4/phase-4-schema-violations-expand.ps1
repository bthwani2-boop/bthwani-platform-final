# ======================================================
# PHASE_4: Schema Violations Expansion
# Wave 7.1: Analyze violations in detail
# ======================================================
# Purpose: Expand schema-compliance report into detailed violations list
# Output: schema-violations-expanded.json
# ======================================================

param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot = "",
    
    [Parameter(Mandatory = $false)]
    [string]$ComplianceReportPath = "registry\orchestrator\reports\phase-4-task-4.3-schema-compliance.json",
    
    [Parameter(Mandatory = $false)]
    [string]$OutputPath = "registry\ssot\remediation\schema-violations-expanded.json"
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
Write-Host "PHASE_4: Schema Violations Expansion" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Repository Root: $RepoRoot" -ForegroundColor Cyan
Write-Host ""

# Load compliance report
$complianceReportFile = Join-Path $RepoRoot $ComplianceReportPath
if (-not (Test-Path $complianceReportFile)) {
    Write-Error "Compliance report not found: $complianceReportFile"
    exit 1
}

Write-Host "Loading compliance report..." -ForegroundColor Cyan
try {
    $complianceReport = Get-Content $complianceReportFile -Raw | ConvertFrom-Json
} catch {
    Write-Error "Failed to parse compliance report: $_"
    exit 1
}

# Ensure output directory exists
$OutputDir = Split-Path (Join-Path $RepoRoot $OutputPath) -Parent
if (-not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
}

$OutputFile = Join-Path $RepoRoot $OutputPath

# Function to extract row key from file path and row number
function Get-RowKey {
    param(
        [string]$FilePath,
        [int]$RowNumber
    )
    
    $fileName = Split-Path $FilePath -Leaf
    $baseName = $fileName -replace '\.csv$', '' -replace '\.json$', '' -replace '\.yaml$', ''
    
    # Try to read the actual row to get a better key
    try {
        if ($FilePath -like "*.csv") {
            $lines = Get-Content $FilePath -TotalCount ($RowNumber + 1) -ErrorAction SilentlyContinue
            if ($lines -and $lines.Count -gt 1) {
                $headers = $lines[0] -split ','
                $dataRow = $lines[$RowNumber] -split ','
                
                # Try common key columns
                $keyColumns = @('ScreenId', 'operationId', 'operation_id', 'op_uid', 'route_uid', 'mapping_uid', 'action_id')
                foreach ($keyCol in $keyColumns) {
                    $idx = [array]::IndexOf($headers, $keyCol)
                    if ($idx -ge 0 -and $idx -lt $dataRow.Count) {
                        $keyValue = $dataRow[$idx]
                        if ($keyValue -and $keyValue.Trim() -ne '') {
                            return "$keyValue"
                        }
                    }
                }
            }
        }
    } catch {
        # Ignore errors, fall back to row number
    }
    
    return "ROW-$RowNumber"
}

# Expand violations
Write-Host "Expanding violations..." -ForegroundColor Cyan
$expandedViolations = @()

# Process CSV files
foreach ($csvFile in $complianceReport.csvFiles) {
    if (-not $csvFile.isValid) {
        $filePath = $csvFile.file
        $relativePath = $filePath.Replace($RepoRoot + '\', '').Replace('\', '/')
        
        Write-Host "  Processing: $relativePath" -ForegroundColor Gray
        
        # Process required field violations
        if ($csvFile.violations.requiredFields) {
            foreach ($violation in $csvFile.violations.requiredFields) {
                $rowKey = Get-RowKey -FilePath $filePath -RowNumber $violation.rowNumber
                
                $expandedViolations += [PSCustomObject]@{
                    file = $relativePath
                    row_key = $rowKey
                    row_number = $violation.rowNumber
                    column = $violation.column
                    violation_type = "RequiredEmpty"
                    current_value = $violation.value
                    expected_rule = "Required field must not be empty"
                    error_message = $violation.error
                    severity = "ERROR"
                }
            }
        }
        
        # Process type violations
        if ($csvFile.violations.typeViolations) {
            foreach ($violation in $csvFile.violations.typeViolations) {
                $rowKey = Get-RowKey -FilePath $filePath -RowNumber $violation.rowNumber
                
                $expandedViolations += [PSCustomObject]@{
                    file = $relativePath
                    row_key = $rowKey
                    row_number = $violation.rowNumber
                    column = $violation.column
                    violation_type = "WrongType"
                    current_value = $violation.value
                    expected_rule = "Expected type: $($violation.expectedType)"
                    error_message = $violation.error
                    severity = "ERROR"
                }
            }
        }
        
        # Process format violations
        if ($csvFile.violations.formatViolations) {
            foreach ($violation in $csvFile.violations.formatViolations) {
                $rowKey = Get-RowKey -FilePath $filePath -RowNumber $violation.rowNumber
                
                $expandedViolations += [PSCustomObject]@{
                    file = $relativePath
                    row_key = $rowKey
                    row_number = $violation.rowNumber
                    column = $violation.column
                    violation_type = "InvalidFormat"
                    current_value = $violation.value
                    expected_rule = if ($violation.expectedFormat) { "Expected format: $($violation.expectedFormat)" } else { "Invalid format" }
                    error_message = $violation.error
                    severity = "ERROR"
                }
            }
        }
    }
}

# Process YAML files
foreach ($yamlFile in $complianceReport.yamlFiles) {
    if (-not $yamlFile.isValid) {
        $filePath = $yamlFile.file
        $relativePath = $filePath.Replace($RepoRoot + '\', '').Replace('\', '/')
        
        Write-Host "  Processing: $relativePath" -ForegroundColor Gray
        
        foreach ($err in $yamlFile.errors) {
            $expandedViolations += [PSCustomObject]@{
                file = $relativePath
                row_key = "YAML_FILE"
                row_number = 0
                column = "STRUCTURE"
                violation_type = "StructureError"
                current_value = ""
                expected_rule = "Valid YAML/OpenAPI structure"
                error_message = $err
                severity = "ERROR"
            }
        }
    }
}

# Process JSON files
foreach ($jsonFile in $complianceReport.jsonFiles) {
    if (-not $jsonFile.isValid) {
        $filePath = $jsonFile.file
        $relativePath = $filePath.Replace($RepoRoot + '\', '').Replace('\', '/')
        
        Write-Host "  Processing: $relativePath" -ForegroundColor Gray
        
        foreach ($err in $jsonFile.errors) {
            $expandedViolations += [PSCustomObject]@{
                file = $relativePath
                row_key = "JSON_FILE"
                row_number = 0
                column = "STRUCTURE"
                violation_type = "StructureError"
                current_value = ""
                expected_rule = "Valid JSON structure"
                error_message = $err
                severity = "ERROR"
            }
        }
    }
}

# Build summary
$summary = [PSCustomObject]@{
    totalViolations = $expandedViolations.Count
    violationsByType = @{}
    violationsByFile = @{}
    violationsBySeverity = @{
        ERROR = 0
        WARNING = 0
    }
}

foreach ($violation in $expandedViolations) {
    # Count by type
    if (-not $summary.violationsByType.ContainsKey($violation.violation_type)) {
        $summary.violationsByType[$violation.violation_type] = 0
    }
    $summary.violationsByType[$violation.violation_type]++
    
    # Count by file
    if (-not $summary.violationsByFile.ContainsKey($violation.file)) {
        $summary.violationsByFile[$violation.file] = 0
    }
    $summary.violationsByFile[$violation.file]++
    
    # Count by severity
    if ($summary.violationsBySeverity.ContainsKey($violation.severity)) {
        $summary.violationsBySeverity[$violation.severity]++
    }
}

# Build final report
$report = [PSCustomObject]@{
    timestamp = (Get-Date).ToString("o")
    phase = "PHASE_4"
    task = "7.1"
    taskName = "Schema Violations Expanded"
    repoRoot = $RepoRoot
    sourceReport = $ComplianceReportPath
    summary = $summary
    violations = $expandedViolations
}

# Save report
Write-Host ""
Write-Host "Saving expanded violations report..." -ForegroundColor Cyan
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
Write-Host "Total Violations: $($summary.totalViolations)" -ForegroundColor $(if ($summary.totalViolations -eq 0) { 'Green' } else { 'Yellow' })
Write-Host ""
Write-Host "By Type:" -ForegroundColor Gray
foreach ($type in $summary.violationsByType.Keys | Sort-Object) {
    Write-Host "  $type : $($summary.violationsByType[$type])" -ForegroundColor Gray
}
Write-Host ""
Write-Host "By File:" -ForegroundColor Gray
foreach ($file in $summary.violationsByFile.Keys | Sort-Object) {
    Write-Host "  $file : $($summary.violationsByFile[$file])" -ForegroundColor Gray
}
Write-Host ""
Write-Host "By Severity:" -ForegroundColor Gray
Write-Host "  ERROR: $($summary.violationsBySeverity.ERROR)" -ForegroundColor $(if ($summary.violationsBySeverity.ERROR -eq 0) { 'Green' } else { 'Red' })
Write-Host "  WARNING: $($summary.violationsBySeverity.WARNING)" -ForegroundColor $(if ($summary.violationsBySeverity.WARNING -eq 0) { 'Green' } else { 'Yellow' })

Write-Host ""
Write-Host "✅ Expansion complete!" -ForegroundColor Green

