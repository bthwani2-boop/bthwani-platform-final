# ======================================================
# PHASE_4: Duplicates Fix Plan Generator
# Wave 8.2: Design Strategy for Each Duplicate Group
# ======================================================
# Purpose: Generate duplicates-fix-plan.csv from expanded duplicates
# Output: duplicates-fix-plan.csv
# ======================================================

param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot = "",
    
    [Parameter(Mandatory = $false)]
    [string]$DuplicatesReportPath = "registry\ssot\remediation\duplicates-expanded.json",
    
    [Parameter(Mandatory = $false)]
    [string]$OutputPath = "registry\ssot\remediation\duplicates-fix-plan.csv"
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
Write-Host "PHASE_4: Duplicates Fix Plan Generator" -ForegroundColor Cyan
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

Write-Host "Found $($duplicatesReport.summary.totalGroups) duplicate groups" -ForegroundColor Gray
Write-Host "  Critical: $($duplicatesReport.summary.criticalGroups)" -ForegroundColor $(if ($duplicatesReport.summary.criticalGroups -eq 0) { 'Green' } else { 'Red' })
Write-Host "  Non-Critical: $($duplicatesReport.summary.nonCriticalGroups)" -ForegroundColor Gray
Write-Host ""

# Ensure output directory exists
$OutputDir = Split-Path (Join-Path $RepoRoot $OutputPath) -Parent
if (-not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
}

$OutputFile = Join-Path $RepoRoot $OutputPath

# Function to determine canonical row (the one to keep)
function Select-CanonicalRow {
    param(
        [array]$Rows,
        [string]$KeyType
    )
    
    if ($Rows.Count -eq 0) { return $null }
    if ($Rows.Count -eq 1) { return $Rows[0] }
    
    # Scoring criteria (higher is better)
    $scores = @()
    foreach ($row in $Rows) {
        $score = 0
        $data = $row.data
        
        # Prefer rows with more complete data
        $nonEmptyFields = 0
        foreach ($key in $data.PSObject.Properties.Name) {
            $value = $data.$key
            if ($value -and $value.ToString().Trim() -ne '') {
                $nonEmptyFields++
            }
        }
        $score += $nonEmptyFields * 10
        
        # Prefer rows with operationId/operation_id filled
        if ($data.operationId -and $data.operationId.ToString().Trim() -ne '') {
            $score += 100
        }
        if ($data.operation_id -and $data.operation_id.ToString().Trim() -ne '') {
            $score += 100
        }
        
        # Prefer rows with summary/description
        if ($data.summary -and $data.summary.ToString().Trim() -ne '') {
            $score += 50
        }
        if ($data.description -and $data.description.ToString().Trim() -ne '') {
            $score += 50
        }
        
        # Prefer rows with service_code/service filled
        if ($data.service_code -and $data.service_code.ToString().Trim() -ne '') {
            $score += 30
        }
        if ($data.service -and $data.service.ToString().Trim() -ne '') {
            $score += 30
        }
        
        # Prefer rows that are not deprecated
        if ($data.deprecated -and $data.deprecated.ToString().ToLower() -eq 'false') {
            $score += 20
        } elseif (-not $data.deprecated -or $data.deprecated.ToString().Trim() -eq '') {
            $score += 20
        }
        
        # Prefer rows with method filled (for path duplicates)
        if ($data.method -and $data.method.ToString().Trim() -ne '') {
            $score += 25
        }
        
        # Prefer rows with path filled (for operationId duplicates)
        if ($data.path -and $data.path.ToString().Trim() -ne '') {
            $score += 25
        }
        
        $scores += [PSCustomObject]@{
            row = $row
            score = $score
        }
    }
    
    # Return row with highest score
    $best = $scores | Sort-Object -Property score -Descending | Select-Object -First 1
    return $best.row
}

# Function to determine action for duplicate rows
function Get-DuplicateAction {
    param(
        [PSCustomObject]$Group,
        [PSCustomObject]$Row,
        [PSCustomObject]$CanonicalRow
    )
    
    # If this is the canonical row, keep it active
    if ($Row.row_number -eq $CanonicalRow.row_number) {
        return @{
            action_type = "KEEP_ACTIVE"
            canonical_row_key = $CanonicalRow.row_key
            record_status_after = "ACTIVE"
            reason = "Selected as canonical row (most complete data)"
        }
    }
    
    # For critical duplicates, move non-canonical rows to legacy or to_be_removed
    if ($Group.is_critical) {
        # Check if row has meaningful data that differs from canonical
        $hasUniqueData = $false
        $data = $Row.data
        $canonicalData = $CanonicalRow.data
        
        # Compare key fields
        $keyFields = @('operationId', 'operation_id', 'path', 'method', 'summary', 'description', 'service_code', 'service')
        foreach ($field in $keyFields) {
            if ($data.$field -and $canonicalData.$field) {
                if ($data.$field.ToString().Trim() -ne $canonicalData.$field.ToString().Trim()) {
                    $hasUniqueData = $true
                    break
                }
            } elseif ($data.$field -and -not $canonicalData.$field) {
                $hasUniqueData = $true
                break
            }
        }
        
        if ($hasUniqueData) {
            # Has unique data, move to legacy (might be needed for reference)
            return @{
                action_type = "MOVE_TO_LEGACY"
                canonical_row_key = $CanonicalRow.row_key
                record_status_after = "LEGACY"
                reason = "Duplicate with unique data - moved to legacy for reference"
            }
        } else {
            # No unique data, move to to_be_removed
            return @{
                action_type = "MOVE_TO_TOBEREMOVED"
                canonical_row_key = $CanonicalRow.row_key
                record_status_after = "TO_BE_REMOVED_CANDIDATE"
                reason = "Duplicate with no unique data - redundant entry"
            }
        }
    } else {
        # Non-critical duplicates - mark as normalized but keep
        return @{
            action_type = "DUPLICATE_NORMALIZED"
            canonical_row_key = $CanonicalRow.row_key
            record_status_after = "DUPLICATE_NORMALIZED"
            reason = "Non-critical duplicate - normalized, kept for reference"
        }
    }
}

# Generate fix plan
Write-Host "Generating fix plan..." -ForegroundColor Cyan
$fixPlanRows = @()
$processedGroups = 0
$totalGroups = $duplicatesReport.duplicate_groups.Count

foreach ($group in $duplicatesReport.duplicate_groups) {
    $processedGroups++
    if ($processedGroups % 100 -eq 0) {
        Write-Host "  Processed $processedGroups / $totalGroups groups..." -ForegroundColor Gray
    }
    
    # Select canonical row
    $canonicalRow = Select-CanonicalRow -Rows $group.rows -KeyType $group.key_type
    
    if ($null -eq $canonicalRow) {
        Write-Warning "Cannot select canonical row for group $($group.duplicate_group_id)"
        continue
    }
    
    # Process each row in the group
    foreach ($row in $group.rows) {
        $action = Get-DuplicateAction -Group $group -Row $row -CanonicalRow $canonicalRow
        
        $fixPlanRows += [PSCustomObject]@{
            duplicate_group_id = $group.duplicate_group_id
            file = $group.file
            row_key = $row.row_key
            row_number = $row.row_number
            key_type = $group.key_type
            key_value = $group.key_value
            severity = $group.severity
            is_critical = $group.is_critical
            action_type = $action.action_type
            canonical_row_key = $action.canonical_row_key
            record_status_after = $action.record_status_after
            reason = $action.reason
        }
    }
}

# Save to CSV
Write-Host "Saving fix plan..." -ForegroundColor Cyan
$csvContent = @()
$csvContent += "duplicate_group_id,file,row_key,row_number,key_type,key_value,severity,is_critical,action_type,canonical_row_key,record_status_after,reason"

foreach ($row in $fixPlanRows) {
    $line = "$($row.duplicate_group_id),$($row.file),$($row.row_key),$($row.row_number),$($row.key_type),`"$($row.key_value)`",$($row.severity),$($row.is_critical),$($row.action_type),$($row.canonical_row_key),$($row.record_status_after),`"$($row.reason)`""
    $csvContent += $line
}

try {
    $csvContent | Out-File -FilePath $OutputFile -Encoding UTF8
    Write-Host "Fix plan saved to: $OutputFile" -ForegroundColor Green
} catch {
    Write-Error "Failed to save fix plan: $_"
    exit 1
}

# Display summary
Write-Host ""
Write-Host "=== SUMMARY ===" -ForegroundColor Cyan
$totalActions = $fixPlanRows.Count
$keepActiveCount = ($fixPlanRows | Where-Object { $_.action_type -eq "KEEP_ACTIVE" }).Count
$moveToLegacyCount = ($fixPlanRows | Where-Object { $_.action_type -eq "MOVE_TO_LEGACY" }).Count
$moveToToBeRemovedCount = ($fixPlanRows | Where-Object { $_.action_type -eq "MOVE_TO_TOBEREMOVED" }).Count
$normalizedCount = ($fixPlanRows | Where-Object { $_.action_type -eq "DUPLICATE_NORMALIZED" }).Count

Write-Host "Total Fix Actions: $totalActions" -ForegroundColor Gray
Write-Host "  KEEP_ACTIVE: $keepActiveCount" -ForegroundColor Gray
Write-Host "  MOVE_TO_LEGACY: $moveToLegacyCount" -ForegroundColor Gray
Write-Host "  MOVE_TO_TOBEREMOVED: $moveToToBeRemovedCount" -ForegroundColor Gray
Write-Host "  DUPLICATE_NORMALIZED: $normalizedCount" -ForegroundColor Gray

Write-Host ""
Write-Host "Critical Duplicates:" -ForegroundColor Yellow
$criticalActions = $fixPlanRows | Where-Object { $_.is_critical -eq $true }
$criticalKeep = ($criticalActions | Where-Object { $_.action_type -eq "KEEP_ACTIVE" }).Count
$criticalMove = ($criticalActions | Where-Object { $_.action_type -in @("MOVE_TO_LEGACY", "MOVE_TO_TOBEREMOVED") }).Count
Write-Host "  Total: $($criticalActions.Count)" -ForegroundColor Gray
Write-Host "  Keep Active: $criticalKeep" -ForegroundColor Gray
Write-Host "  Move to Legacy/ToBeRemoved: $criticalMove" -ForegroundColor Gray

Write-Host ""
Write-Host "✅ Fix plan generated!" -ForegroundColor Green
Write-Host ""
Write-Host "Note: This is PREPARE ONLY mode. No actual changes have been made." -ForegroundColor Yellow
Write-Host "Review the fix plan before applying any changes." -ForegroundColor Yellow

