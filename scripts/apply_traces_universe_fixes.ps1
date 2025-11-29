# Apply traces_not_in_universe fixes - Add ADD_TO_UNIVERSE operations to Master_OPERATIONS_UNIVERSE

Write-Host "============================================================="
Write-Host "  BThwani - Apply Traces Universe Fixes"
Write-Host "  Adding ADD_TO_UNIVERSE operations to Master_OPERATIONS_UNIVERSE"
Write-Host "  Time: $(Get-Date)"
Write-Host "============================================================="

$repoRoot = "C:\Users\b\Documents\GitHub\bthwani-platform"
$mappingFile = "$repoRoot\reports\gaps\traces_not_in_universe_mapping_template.csv"
$tracesFile = "$repoRoot\reports\gaps\traces_not_in_universe.csv"
$universeFile = "$repoRoot\registry\master\Master_OPERATIONS_UNIVERSE_normalized.csv"

Write-Host "[1] Reading mapping template..."
$mapping = Import-Csv $mappingFile

Write-Host "[2] Reading traces details..."
$traces = Import-Csv $tracesFile

Write-Host "[3] Reading current universe..."
$universe = Import-Csv $universeFile

Write-Host "[4] Filtering ADD_TO_UNIVERSE operations..."
$addToUniverseMappings = $mapping | Where-Object { $_.action_decision -eq "ADD_TO_UNIVERSE" }

Write-Host "Found $($addToUniverseMappings.Count) groups to add to universe"

$totalOperationsToAdd = 0
$newOperations = @()

foreach ($group in $addToUniverseMappings) {
    $surfaceId = $group.surface_id
    $prefix = $group.prefix
    $targetService = $group.target_service
    $count = [int]$group.count

    Write-Host "Processing $surfaceId-$prefix ($count operations) -> $targetService..."

    # Filter traces that match this group
    $matchingTraces = $traces | Where-Object {
        $_.surface_id -eq $surfaceId -and
        $_.path -like "$prefix*"
    }

    Write-Host "  Found $($matchingTraces.Count) matching traces"

    # Convert traces to universe format
    foreach ($trace in $matchingTraces) {
        # Generate op_uid
        $opUid = "$($trace.surface_id):$($trace.method):$($trace.path)"

        # Create universe operation object
        $universeOp = [PSCustomObject]@{
            "op_uid" = $opUid
            "op_type" = "api"
            "service_code" = $targetService
            "http_method" = $trace.method
            "path_or_route" = $trace.path
            "surface_id" = $trace.surface_id
            "dashboard_tab_id" = ""
            "action_id" = $trace.action_id
            "source_file" = $trace.source_file
            "is_from_openapi" = "false"
            "is_from_code" = "true"
            "is_from_ui" = "true"
            "extracted_at" = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss.fffffff")
            "consolidated_at" = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss.fffffff")
            "priority_score" = "80"
            "duplicate_group" = ""
            "conflict_resolved" = "false"
            "category" = "backend_implementation"
            "complexity_score" = "3"
            "service_domain" = $targetService
        }

        $newOperations += $universeOp
    }

    $totalOperationsToAdd += $matchingTraces.Count
}

Write-Host "[5] Total operations to add to universe: $totalOperationsToAdd"

# Combine existing universe with new operations
$updatedUniverse = $universe + $newOperations

Write-Host "[6] New universe size: $($updatedUniverse.Count) operations"

# Export updated universe
$updatedUniverse | Export-Csv -Path "$universeFile.tmp" -NoTypeInformation -Encoding UTF8

# Backup original and replace
Copy-Item $universeFile "$universeFile.backup.$(Get-Date -Format 'yyyyMMdd_HHmmss')"
Move-Item "$universeFile.tmp" $universeFile -Force

Write-Host "[7] Universe updated successfully!"
Write-Host "Original backed up, new file contains $($updatedUniverse.Count) operations"

Write-Host "============================================================="
Write-Host " Traces universe fixes applied successfully"
Write-Host " Universe now contains $($updatedUniverse.Count) operations"
Write-Host "============================================================="
