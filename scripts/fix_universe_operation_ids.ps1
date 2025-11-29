# Fix operation IDs in universe to match OAS format

Write-Host "============================================================="
Write-Host "  BThwani - Fix Universe Operation IDs"
Write-Host "  Updating op_uid to match OAS operation_id format"
Write-Host "  Time: $(Get-Date)"
Write-Host "============================================================="

$repoRoot = "C:\Users\b\Documents\GitHub\bthwani-platform"
$universeFile = "$repoRoot\registry\master\Master_OPERATIONS_UNIVERSE_normalized.csv"
$oasFile = "$repoRoot\registry\master\Master_OAS_OPERATIONS.csv"

Write-Host "[1] Reading universe and OAS files..."
$universe = Import-Csv $universeFile
$oasOperations = Import-Csv $oasFile

Write-Host "[2] Creating OAS operation lookup..."
$oasLookup = @{}
foreach ($op in $oasOperations) {
    $key = "$($op.method):$($op.path)"
    $oasLookup[$key] = $op.operation_id
}

Write-Host "[3] Updating universe operation IDs..."
$changes = 0

foreach ($op in $universe) {
    $key = "$($op.http_method):$($op.path_or_route)"
    if ($oasLookup.ContainsKey($key)) {
        $correctOpId = $oasLookup[$key]
        if ($op.op_uid -ne $correctOpId) {
            Write-Host "  Updating: $($op.op_uid) -> $correctOpId"
            $op.op_uid = $correctOpId
            $changes++
        }
    }
}

Write-Host "[4] Applied $changes operation ID updates"

if ($changes -gt 0) {
    # Save updated universe
    $universe | Export-Csv -Path "$universeFile.tmp" -NoTypeInformation -Encoding UTF8

    # Backup and replace
    Copy-Item $universeFile "$universeFile.backup.$(Get-Date -Format 'yyyyMMdd_HHmmss')"
    Move-Item "$universeFile.tmp" $universeFile -Force

    Write-Host "[5] Universe updated with correct operation IDs"
}

Write-Host "============================================================="
Write-Host " Operation ID fixes completed"
Write-Host " Total changes: $changes"
Write-Host "============================================================="
