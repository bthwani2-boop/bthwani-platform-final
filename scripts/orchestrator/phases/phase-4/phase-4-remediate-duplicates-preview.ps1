# ======================================================
# PHASE_4: Duplicates Remediation Preview
# Wave 8.3: Generate Duplicate Fix Preview (PREPARE ONLY)
# ======================================================
# Purpose: Generate before/after preview without modifying files
# Output: duplicates-fix-preview.json
# ======================================================

param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot = "",
    
    [Parameter(Mandatory = $false)]
    [string]$FixPlanPath = "registry\ssot\remediation\duplicates-fix-plan.csv",
    
    [Parameter(Mandatory = $false)]
    [string]$OutputPath = "registry\ssot\remediation\duplicates-fix-preview.json"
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
Write-Host "PHASE_4: Duplicates Remediation Preview" -ForegroundColor Cyan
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
        
        if ($fields.Count -ge 11) {
            $fixPlanRows += [PSCustomObject]@{
                duplicate_group_id = $fields[0]
                file = $fields[1]
                row_key = $fields[2]
                row_number = [int]$fields[3]
                key_type = $fields[4]
                key_value = $fields[5]
                severity = $fields[6]
                is_critical = $fields[7] -eq "True"
                action_type = $fields[8]
                canonical_row_key = $fields[9]
                record_status_after = $fields[10]
                reason = if ($fields.Count -gt 11) { $fields[11].Trim('"') } else { "" }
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

# Group by duplicate_group_id for better preview
Write-Host "Generating preview..." -ForegroundColor Cyan
$previewGroups = @{}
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
    
    # Initialize group if needed
    if (-not $previewGroups.ContainsKey($fixAction.duplicate_group_id)) {
        $previewGroups[$fixAction.duplicate_group_id] = @{
            duplicate_group_id = $fixAction.duplicate_group_id
            file = $fixAction.file
            key_type = $fixAction.key_type
            key_value = $fixAction.key_value
            severity = $fixAction.severity
            is_critical = $fixAction.is_critical
            rows = @()
        }
    }
    
    # Create preview item
    $beforeValue = $currentRow
    $afterValue = $currentRow.Clone()
    
    # Apply action (for preview only)
    if ($fixAction.action_type -eq "KEEP_ACTIVE") {
        # Keep as is, but mark status
        if (-not $afterValue.ContainsKey("record_status")) {
            $afterValue["record_status"] = "ACTIVE"
        } else {
            $afterValue["record_status"] = "ACTIVE"
        }
    } elseif ($fixAction.action_type -in @("MOVE_TO_LEGACY", "MOVE_TO_TOBEREMOVED")) {
        # Mark for move, but don't actually move in preview
        if (-not $afterValue.ContainsKey("record_status")) {
            $afterValue["record_status"] = $fixAction.record_status_after
        } else {
            $afterValue["record_status"] = $fixAction.record_status_after
        }
    } elseif ($fixAction.action_type -eq "DUPLICATE_NORMALIZED") {
        # Mark as normalized
        if (-not $afterValue.ContainsKey("record_status")) {
            $afterValue["record_status"] = "DUPLICATE_NORMALIZED"
        } else {
            $afterValue["record_status"] = "DUPLICATE_NORMALIZED"
        }
    }
    
    $previewGroups[$fixAction.duplicate_group_id].rows += [PSCustomObject]@{
        row_key = $fixAction.row_key
        row_number = $fixAction.row_number
        action_type = $fixAction.action_type
        canonical_row_key = $fixAction.canonical_row_key
        record_status_after = $fixAction.record_status_after
        reason = $fixAction.reason
        before = [PSCustomObject]@{
            full_row = $beforeValue
        }
        after = [PSCustomObject]@{
            full_row = $afterValue
            action_note = if ($fixAction.action_type -in @("MOVE_TO_LEGACY", "MOVE_TO_TOBEREMOVED")) { 
                "Will be moved to $($fixAction.action_type -replace 'MOVE_TO_', '' -replace '_', ' ')"
            } else {
                "Will remain in file with status: $($fixAction.record_status_after)"
            }
        }
    }
    
    # Track processed files
    if (-not $processedFiles.ContainsKey($fixAction.file)) {
        $processedFiles[$fixAction.file] = @()
    }
    $processedFiles[$fixAction.file] += $fixAction.row_number
}

# Convert groups to array
$previewItems = $previewGroups.Values | ForEach-Object { $_ }

# Build summary
$summary = [PSCustomObject]@{
    totalActions = $fixPlanRows.Count
    actionsByType = @{}
    actionsByFile = @{}
    groupsBySeverity = @{
        CRITICAL = 0
        LOW = 0
    }
    filesAffected = $processedFiles.Keys.Count
}

foreach ($item in $fixPlanRows) {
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
    
    # Count by severity
    if ($item.is_critical) {
        $summary.groupsBySeverity.CRITICAL++
    } else {
        $summary.groupsBySeverity.LOW++
    }
}

# Build final report
$report = [PSCustomObject]@{
    timestamp = (Get-Date).ToString("o")
    phase = "PHASE_4"
    task = "8.3"
    taskName = "Duplicates Fix Preview"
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
Write-Host "Total Groups: $($previewItems.Count)" -ForegroundColor Gray
Write-Host "Files Affected: $($summary.filesAffected)" -ForegroundColor Gray
Write-Host ""
Write-Host "Actions by Type:" -ForegroundColor Gray
foreach ($type in $summary.actionsByType.Keys | Sort-Object) {
    Write-Host "  $type : $($summary.actionsByType[$type])" -ForegroundColor Gray
}
Write-Host ""
Write-Host "Groups by Severity:" -ForegroundColor Gray
Write-Host "  CRITICAL: $($summary.groupsBySeverity.CRITICAL)" -ForegroundColor $(if ($summary.groupsBySeverity.CRITICAL -eq 0) { 'Green' } else { 'Red' })
Write-Host "  LOW: $($summary.groupsBySeverity.LOW)" -ForegroundColor Gray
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

