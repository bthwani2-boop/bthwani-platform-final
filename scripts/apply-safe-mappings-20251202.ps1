# Safe Mappings Application Script
# Purpose: Apply HIGH confidence mappings to Master_TRACEABILITY.csv
# Date: 2025-12-02
# Safety: Only updates TODO_OP_FOR placeholders with verified operations

param(
    [switch]$DryRun = $false,
    [switch]$Backup = $true
)

$ErrorActionPreference = "Stop"

# Configuration
$traceFile = "registry\master-ops\Master_TRACEABILITY.csv"
$mappingsFile = "patches\SAFE_MAPPINGS_CORE_SCREENS_20251202.csv"
$backupSuffix = "_backup_before_mapping_$(Get-Date -Format 'yyyyMMdd_HHmmss')"

# Colors
function Write-ColorOutput($ForegroundColor) {
    $fc = $host.UI.RawUI.ForegroundColor
    $host.UI.RawUI.ForegroundColor = $ForegroundColor
    if ($args) {
        Write-Output $args
    }
    $host.UI.RawUI.ForegroundColor = $fc
}

Write-ColorOutput Yellow "="*80
Write-ColorOutput Yellow "Safe Mappings Application Script"
Write-ColorOutput Yellow "="*80

# Step 1: Backup
if ($Backup -and -not $DryRun) {
    Write-ColorOutput Cyan "`n[1/5] Creating backup..."
    $backupFile = $traceFile + $backupSuffix + ".csv"
    Copy-Item $traceFile $backupFile
    Write-ColorOutput Green "  ✓ Backup created: $backupFile"
}

# Step 2: Load mappings
Write-ColorOutput Cyan "`n[2/5] Loading safe mappings..."
$mappings = Import-Csv $mappingsFile -Encoding UTF8 | Where-Object { $_.status -eq "READY_TO_APPLY" -and $_.confidence -eq "HIGH" }
Write-ColorOutput Green "  ✓ Loaded $($mappings.Count) HIGH confidence mappings"

# Step 3: Load traceability
Write-ColorOutput Cyan "`n[3/5] Loading Master_TRACEABILITY.csv..."
$trace = Get-Content $traceFile -Encoding UTF8 -Raw
$traceLines = $trace -split "`r`n|`n"
Write-ColorOutput Green "  ✓ Loaded $($traceLines.Count) lines"

# Step 4: Apply mappings
Write-ColorOutput Cyan "`n[4/5] Applying mappings..."
$updatedCount = 0
$updatedLines = @()

foreach ($line in $traceLines) {
    $updatedLine = $line
    $wasUpdated = $false
    
    foreach ($mapping in $mappings) {
        $oldOp = $mapping.old_opId
        
        # Check if this line contains the TODO operation
        if ($line -match [regex]::Escape($oldOp)) {
            # Extract current values
            if ($line -match '^([^,]*),([^,]*),([^,]*),([^,]*),([^,]*),([^,]*),([^,]*),([^,]*),(.*)$') {
                $sourceFile = $matches[1]
                $sourceType = $matches[2]
                $surface = $matches[3]  # currently: system:unknown
                $screenId = $matches[4]  # currently: system:unknown
                $operationId = $matches[5]  # currently: TODO_OP_FOR_*
                $method = $matches[6]
                $path = $matches[7]  # currently: /todo/op/for/...
                $interaction = $matches[8]
                $surfaceId = $matches[9]  # currently: system:unknown
                
                # Prepare new values
                $newSurface = $mapping.new_surfaceId
                $newScreenId = $mapping.screenId
                $newOpId = $mapping.new_opId
                $newPath = if ($newOpId -eq "UI_ONLY") { "/ui-only/$newScreenId" } else { "/api/*" }  # Simplified
                $newSurfaceId = $mapping.new_surfaceId
                
                # Build updated line
                $updatedLine = "$sourceFile,$sourceType,$newSurface,$newScreenId,$newOpId,$method,$newPath,$interaction,$newSurfaceId"
                
                $wasUpdated = $true
                $updatedCount++
                
                Write-ColorOutput Yellow "    [$updatedCount] Updated: $($mapping.screenId)"
                Write-ColorOutput Gray "        Old: $operationId"
                Write-ColorOutput Green "        New: $newOpId (surface: $newSurface)"
            }
        }
    }
    
    $updatedLines += $updatedLine
}

Write-ColorOutput Green "`n  ✓ Updated $updatedCount lines"

# Step 5: Save or report
Write-ColorOutput Cyan "`n[5/5] Finalizing..."

if ($DryRun) {
    Write-ColorOutput Yellow "`n*** DRY RUN MODE ***"
    Write-ColorOutput Yellow "No changes were made to the file."
    Write-ColorOutput Yellow "Summary:"
    Write-ColorOutput Green "  - Would update: $updatedCount lines"
    Write-ColorOutput Green "  - Mappings applied: $($mappings.Count)"
} else {
    # Save updated content - preserve line endings
    $updatedContent = $updatedLines -join "`n"
    [System.IO.File]::WriteAllText($traceFile, $updatedContent, [System.Text.UTF8Encoding]::new($true))
    Write-ColorOutput Green "`n  ✓ File updated successfully!"
    Write-ColorOutput Green "  ✓ Updated $updatedCount lines in Master_TRACEABILITY.csv"
}

# Summary
Write-ColorOutput Yellow "`n" + "="*80
Write-ColorOutput Yellow "Summary"
Write-ColorOutput Yellow "="*80
Write-ColorOutput Cyan "Mappings loaded: $($mappings.Count)"
Write-ColorOutput Cyan "Lines updated: $updatedCount"
if ($Backup -and -not $DryRun) {
    Write-ColorOutput Cyan "Backup: $backupFile"
}
Write-ColorOutput Yellow "="*80

# Exit
exit 0

