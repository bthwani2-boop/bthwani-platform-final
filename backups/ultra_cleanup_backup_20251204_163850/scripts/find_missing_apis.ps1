# Find APIs in Universe missing from OAS

Write-Host "Finding APIs in Universe missing from OAS..."

$repoRoot = "C:\Users\b\Documents\GitHub\bthwani-platform"
$universe = Import-Csv "$repoRoot\registry\master\Master_OPERATIONS_UNIVERSE_surfaces_normalized.csv"
$oas = Import-Csv "$repoRoot\registry\master\Master_OAS_OPERATIONS.csv"

# Get API operations only
$universeApis = $universe | Where-Object { $_.op_type -eq "api" }
$oasApis = $oas

# Create lookup for OAS APIs
$oasLookup = @{}
foreach ($op in $oasApis) {
    $key = "$($op.method) $($op.path)"
    $oasLookup[$key] = $true
}

# Find missing APIs
$missingCount = 0
$missingApis = @()

foreach ($op in $universeApis) {
    $key = "$($op.http_method) $($op.path_or_route)"
    if (-not $oasLookup.ContainsKey($key)) {
        $missingApis += $key
        Write-Host "Missing API: $key ($($op.service_code))"
        $missingCount++
    }
}

Write-Host "Total missing APIs: $missingCount"

# Save missing APIs to file
$missingApis | Out-File -FilePath "missing_apis.txt" -Encoding UTF8
