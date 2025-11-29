# Apply Universe-only fixes - Add ADD_TO_OAS operations to Master_OpenAPI.yaml

Write-Host "============================================================="
Write-Host "  BThwani - Apply Universe-only Fixes"
Write-Host "  Adding ADD_TO_OAS operations to Master_OpenAPI.yaml"
Write-Host "  Time: $(Get-Date)"
Write-Host "============================================================="

$repoRoot = "C:\Users\b\Documents\GitHub\bthwani-platform"
$mappingFile = "$repoRoot\reports\gaps\parity_universe_only_mapping_template.csv"
$operationsFile = "$repoRoot\reports\gaps\parity_universe_only.csv"
$openApiFile = "$repoRoot\registry\master\Master_OpenAPI.yaml"

Write-Host "[1] Reading mapping template..."
$mapping = Import-Csv $mappingFile

Write-Host "[2] Reading operations details..."
$operations = Import-Csv $operationsFile

Write-Host "[3] Filtering ADD_TO_OAS operations..."
$addToOasMappings = $mapping | Where-Object { $_.action_decision -eq "ADD_TO_OAS" }

Write-Host "Found $($addToOasMappings.Count) groups to add to OAS"

$totalOperationsToAdd = 0
foreach ($group in $addToOasMappings) {
    $serviceCode = $group.service_code
    $surfaceId = $group.surface_id
    $count = [int]$group.count

    Write-Host "Processing $serviceCode-$surfaceId ($count operations)..."

    # Filter operations that match this group
    $matchingOps = $operations | Where-Object {
        ($_.service_code -eq $serviceCode -or [string]::IsNullOrEmpty($_.service_code)) -and
        $_.surface_id -eq $surfaceId
    }

    Write-Host "  Found $($matchingOps.Count) matching operations"

    $totalOperationsToAdd += $matchingOps.Count
}

Write-Host "[4] Total operations to add to OAS: $totalOperationsToAdd"

# For now, just report - we'll implement the actual addition in the next step
Write-Host "[5] Operations ready for addition to Master_OpenAPI.yaml"
Write-Host "Next step: Implement YAML operations addition logic"

Write-Host "============================================================="
Write-Host " Universe-only fixes analysis complete"
Write-Host " Ready to proceed with OpenAPI additions"
Write-Host "============================================================="
