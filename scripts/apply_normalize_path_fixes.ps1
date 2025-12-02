# Apply NORMALIZE_PATH fixes - Normalize path formats in Master_OPERATIONS_UNIVERSE

Write-Host "============================================================="
Write-Host "  BThwani - Apply NORMALIZE_PATH Fixes"
Write-Host "  Normalizing path formats in Master_OPERATIONS_UNIVERSE"
Write-Host "  Time: $(Get-Date)"
Write-Host "============================================================="

$repoRoot = "C:\Users\b\Documents\GitHub\bthwani-platform"
$mappingFile = "$repoRoot\reports\gaps\traces_not_in_universe_mapping_template.csv"
$universeFile = "$repoRoot\registry\master\Master_OPERATIONS_UNIVERSE_normalized.csv"

Write-Host "[1] Reading mapping template..."
$mapping = Import-Csv $mappingFile

Write-Host "[2] Reading current universe..."
$universe = Import-Csv $universeFile

Write-Host "[3] Filtering NORMALIZE_PATH operations..."
$normalizePathMappings = $mapping | Where-Object { $_.action_decision -eq "NORMALIZE_PATH" }

Write-Host "Found $($normalizePathMappings.Count) groups to normalize"

$changesMade = 0

foreach ($group in $normalizePathMappings) {
    $surfaceId = $group.surface_id
    $prefix = $group.prefix
    $targetService = $group.target_service

    Write-Host "Processing $surfaceId-$prefix -> normalize for $targetService..."

    # Define normalization rules based on prefix
    $normalizedPrefix = switch ($prefix) {
        "/fin/settlements" { "/api/fin/settlements" }
        "/fin/budget" { "/api/fin/budget" }
        "/fin/export" { "/api/fin/export" }
        "/fin/ledger" { "/api/fin/ledger" }
        "/fin/taxes" { "/api/fin/taxes" }
        "/fin/exports" { "/api/fin/exports" }
        "/fin/journal" { "/api/fin/journal" }
        "/fin/analytics" { "/api/fin/analytics" }
        "/fin/parties" { "/api/fin/parties" }
        "/fin/audit" { "/api/fin/audit" }
        "/fin/risk" { "/api/fin/risk" }
        "/fin/forecasting" { "/api/fin/forecasting" }
        "/fin/reconcile" { "/api/fin/reconcile" }
        "/fin/cod" { "/api/fin/cod" }
        "/fin/compliance" { "/api/fin/compliance" }
        "/fin/reports" { "/api/fin/reports" }
        "/fin/exchange" { "/api/fin/exchange" }
        "/fin/payouts" { "/api/fin/payouts" }
        "/fin/currency" { "/api/fin/currency" }
        "/api/partner" { "/api/partner" } # Keep as is, but ensure consistent
        "/api/fin" { "/api/fin" } # Keep as is
        default { $prefix }
    }

    # Find operations to normalize
    $operationsToNormalize = $universe | Where-Object {
        $_.surface_id -eq $surfaceId -and
        $_.path_or_route -like "$prefix*"
    }

    Write-Host "  Found $($operationsToNormalize.Count) operations to normalize"

    # Apply normalization
    foreach ($op in $operationsToNormalize) {
        $originalPath = $op.path_or_route
        if ($originalPath -like "$prefix*") {
            $op.path_or_route = $originalPath -replace "^$prefix", $normalizedPrefix
            $changesMade++
            Write-Host "    Normalized: $originalPath -> $($op.path_or_route)"
        }
    }
}

Write-Host "[4] Total path normalizations applied: $changesMade"

if ($changesMade -gt 0) {
    # Export updated universe
    $universe | Export-Csv -Path "$universeFile.tmp" -NoTypeInformation -Encoding UTF8

    # Backup original and replace
    Copy-Item $universeFile "$universeFile.backup.$(Get-Date -Format 'yyyyMMdd_HHmmss')"
    Move-Item "$universeFile.tmp" $universeFile -Force

    Write-Host "[5] Universe updated with normalized paths!"
} else {
    Write-Host "[5] No path normalizations were needed"
}

Write-Host "============================================================="
Write-Host " NORMALIZE_PATH fixes completed"
Write-Host " Total changes: $changesMade"
Write-Host "============================================================="
