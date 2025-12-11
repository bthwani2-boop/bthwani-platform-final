# ======================================================
# PHASE_4: Schema Remediation Preview
# Wave 7.3: Generate Patch Preview (PREPARE ONLY)
# ======================================================
# Purpose: Generate before/after preview without modifying files
# Output: schema-fix-preview.json
# ======================================================

param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot = "",
    
    [Parameter(Mandatory = $false)]
    [string]$FixPlanPath = "registry\ssot\remediation\schema-fix-plan.csv",
    
    [Parameter(Mandatory = $false)]
    [string]$OutputPath = "registry\ssot\remediation\schema-fix-preview.json"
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
Write-Host "PHASE_4: Schema Remediation Preview" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Repository Root: $RepoRoot" -ForegroundColor Cyan
Write-Host ""

# Load fix plan
$fixPlanFile = Join-Path $RepoRoot $FixPlanPath
if (-not (Test-Path $fixPlanFile)) {
    Write-Error "Fix plan not found: $fixPlanFile"
    exit 1
}

Write-Host "Loading fix plan..." -ForegroundColor Cyan
try {
    $fixPlanContent = Get-Content $fixPlanFile -Encoding UTF8
    $fixPlanRows = @()
    
    # Skip header
    for ($i = 1; $i -lt $fixPlanContent.Count; $i++) {
        $line = $fixPlanContent[$i]
        if ([string]::IsNullOrWhiteSpace($line)) { continue }
        
        # Parse CSV line (handle quoted values)
        $fields = @()
        $currentField = ""
        $inQuotes = $false
        
        for ($j = 0; $j -lt $line.Length; $j++) {
            $char = $line[$j]
            if ($char -eq '"') {
                $inQuotes = -not $inQuotes
            } elseif ($char -eq ',' -and -not $inQuotes) {
                $fields += $currentField
                $currentField = ""
            } else {
                $currentField += $char
            }
        }
        $fields += $currentField
        
        if ($fields.Count -ge 6) {
            $fixPlanRows += [PSCustomObject]@{
                file = $fields[0]
                row_key = $fields[1]
                row_number = [int]$fields[2]
                column = $fields[3]
                action_type = $fields[4]
                new_value = $fields[5]
                reason = if ($fields.Count -gt 6) { $fields[6].Trim('"') } else { "" }
                violation_type = if ($fields.Count -gt 7) { $fields[7] } else { "" }
                current_value = if ($fields.Count -gt 8) { $fields[8].Trim('"') } else { "" }
                expected_rule = if ($fields.Count -gt 9) { $fields[9].Trim('"') } else { "" }
            }
        }
    }
} catch {
    Write-Error "Failed to parse fix plan: $_"
    exit 1
}

Write-Host "Found $($fixPlanRows.Count) fix actions" -ForegroundColor Gray
Write-Host ""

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

# Generate preview
Write-Host "Generating preview..." -ForegroundColor Cyan
$previewItems = @()
$processedFiles = @{}

foreach ($fixAction in $fixPlanRows) {
    $filePath = Join-Path $RepoRoot $fixAction.file
    
    if (-not (Test-Path $filePath)) {
        Write-Warning "File not found: $($fixAction.file)"
        continue
    }
    
    # Read current row
    $currentRow = Get-CSVRow -FilePath $filePath -RowNumber $fixAction.row_number
    
    if ($null -eq $currentRow) {
        Write-Warning "Cannot read row $($fixAction.row_number) from $($fixAction.file)"
        continue
    }
    
    # Create preview item
    $beforeValue = if ($currentRow.ContainsKey($fixAction.column)) { $currentRow[$fixAction.column] } else { "" }
    $afterValue = $fixAction.new_value
    
    # Create modified row (for preview)
    $modifiedRow = $currentRow.Clone()
    if ($fixAction.action_type -eq "SET_VALUE") {
        $modifiedRow[$fixAction.column] = $afterValue
    } elseif ($fixAction.action_type -eq "NORMALIZE") {
        $modifiedRow[$fixAction.column] = $afterValue
    }
    # For MOVE_TO_LEGACY/TOBEREMOVED, we don't modify the row, just mark it
    
    $previewItems += [PSCustomObject]@{
        file = $fixAction.file
        row_key = $fixAction.row_key
        row_number = $fixAction.row_number
        column = $fixAction.column
        action_type = $fixAction.action_type
        before = [PSCustomObject]@{
            value = $beforeValue
            full_row = $currentRow
        }
        after = [PSCustomObject]@{
            value = $afterValue
            full_row = if ($fixAction.action_type -in @("SET_VALUE", "NORMALIZE")) { $modifiedRow } else { $currentRow }
        }
        reason = $fixAction.reason
        violation_type = $fixAction.violation_type
        expected_rule = $fixAction.expected_rule
    }
    
    # Track processed files
    if (-not $processedFiles.ContainsKey($fixAction.file)) {
        $processedFiles[$fixAction.file] = @()
    }
    $processedFiles[$fixAction.file] += $fixAction.row_number
}

# Build summary
$summary = [PSCustomObject]@{
    totalActions = $previewItems.Count
    actionsByType = @{}
    actionsByFile = @{}
    filesAffected = $processedFiles.Keys.Count
}

foreach ($item in $previewItems) {
    # Count by action type
    if (-not $summary.actionsByType.ContainsKey($item.action_type)) {
        $summary.actionsByType[$item.action_type] = 0
    }
    $summary.actionsByType[$item.action_type]++
    
    # Count by file
    if (-not $summary.actionsByFile.ContainsKey($item.file)) {
        $summary.actionsByFile[$item.file] = 0
    }
    $summary.actionsByFile[$item.file]++
}

# Build final report
$report = [PSCustomObject]@{
    timestamp = (Get-Date).ToString("o")
    phase = "PHASE_4"
    task = "7.3"
    taskName = "Schema Fix Preview"
    repoRoot = $RepoRoot
    sourcePlan = $FixPlanPath
    summary = $summary
    preview = $previewItems
    note = "This is PREPARE ONLY mode. No actual changes have been made to SSOT files."
}

# Save report
Write-Host "Saving preview report..." -ForegroundColor Cyan
try {
    $json = $report | ConvertTo-Json -Depth 10
    [System.IO.File]::WriteAllText($OutputFile, $json, [System.Text.Encoding]::UTF8)
    Write-Host "Preview saved to: $OutputFile" -ForegroundColor Green
} catch {
    Write-Error "Failed to save preview: $_"
    exit 1
}

# Display summary
Write-Host ""
Write-Host "=== PREVIEW SUMMARY ===" -ForegroundColor Cyan
Write-Host "Total Actions: $($summary.totalActions)" -ForegroundColor Gray
Write-Host "Files Affected: $($summary.filesAffected)" -ForegroundColor Gray
Write-Host ""
Write-Host "Actions by Type:" -ForegroundColor Gray
foreach ($type in $summary.actionsByType.Keys | Sort-Object) {
    Write-Host "  $type : $($summary.actionsByType[$type])" -ForegroundColor Gray
}
Write-Host ""
Write-Host "Actions by File:" -ForegroundColor Gray
foreach ($file in $summary.actionsByFile.Keys | Sort-Object) {
    Write-Host "  $file : $($summary.actionsByFile[$file])" -ForegroundColor Gray
}

Write-Host ""
Write-Host "✅ Preview generated!" -ForegroundColor Green
Write-Host ""
Write-Host "Note: This is PREPARE ONLY mode. No actual changes have been made." -ForegroundColor Yellow
Write-Host "Review the preview before applying any changes." -ForegroundColor Yellow

