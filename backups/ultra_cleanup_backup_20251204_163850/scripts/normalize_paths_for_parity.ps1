# Normalize paths for parity comparison

Write-Host "============================================================="
Write-Host "  BThwani - Normalize Paths for Parity"
Write-Host "  Standardizing path formats for accurate comparison"
Write-Host "  Time: $(Get-Date)"
Write-Host "============================================================="

$repoRoot = "C:\Users\b\Documents\GitHub\bthwani-platform"
$universeFile = "$repoRoot\registry\master\Master_OPERATIONS_UNIVERSE_surfaces_normalized.csv"
$oasFile = "$repoRoot\registry\master\Master_OAS_OPERATIONS.csv"

Write-Host "[1] Reading universe and OAS files..."
$universe = Import-Csv $universeFile
$oasOperations = Import-Csv $oasFile

Write-Host "[2] Normalizing paths..."

# Function to normalize path
function Normalize-Path {
    param([string]$path)
    # Convert {param} to :param
    $normalized = $path -replace '\{([^}]+)\}', ':$1'
    # Remove trailing slashes except for root
    if ($normalized -ne "/" -and $normalized.EndsWith("/")) {
        $normalized = $normalized.TrimEnd("/")
    }
    return $normalized
}

# Normalize universe paths
foreach ($op in $universe) {
    $original = $op.path_or_route
    $normalized = Normalize-Path $original
    if ($normalized -ne $original) {
        Write-Host "  Universe normalized: $original -> $normalized"
        $op.path_or_route = $normalized
    }
}

# Normalize OAS paths
foreach ($op in $oasOperations) {
    $original = $op.path
    $normalized = Normalize-Path $original
    if ($normalized -ne $original) {
        Write-Host "  OAS normalized: $original -> $normalized"
        $op.path = $normalized
    }
}

Write-Host "[3] Saving normalized files..."

# Save updated universe
$universe | Export-Csv -Path "$universeFile.tmp" -NoTypeInformation -Encoding UTF8
Copy-Item $universeFile "$universeFile.backup.$(Get-Date -Format 'yyyyMMdd_HHmmss')"
Move-Item "$universeFile.tmp" $universeFile -Force

# Save updated OAS
$oasOperations | Export-Csv -Path "$oasFile.tmp" -NoTypeInformation -Encoding UTF8
Copy-Item $oasFile "$oasFile.backup.$(Get-Date -Format 'yyyyMMdd_HHmmss')"
Move-Item "$oasFile.tmp" $oasFile -Force

Write-Host "[4] Path normalization completed"

Write-Host "============================================================="
Write-Host " Path normalization completed"
Write-Host "============================================================="
