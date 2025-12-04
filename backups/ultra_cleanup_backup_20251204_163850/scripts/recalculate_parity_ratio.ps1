# Recalculate correct Parity Ratio

Write-Host "============================================================="
Write-Host "  BThwani - Recalculate Parity Ratio"
Write-Host "  Computing correct Parity Ratio for APIs only"
Write-Host "  Time: $(Get-Date)"
Write-Host "============================================================="

$repoRoot = "C:\Users\b\Documents\GitHub\bthwani-platform"

Write-Host "[1] Reading current data..."
$universe = Import-Csv "$repoRoot\registry\master\Master_OPERATIONS_UNIVERSE_surfaces_normalized.csv"
$oas = Import-Csv "$repoRoot\registry\master\Master_OAS_OPERATIONS.csv"

Write-Host "[2] Counting APIs only (excluding routes and actions)..."

# APIs in Universe (exclude routes and actions)
$universeApis = $universe | Where-Object { $_.op_type -eq "api" }
$universeApiCount = $universeApis.Count

# APIs in OAS (all are APIs)
$oasApiCount = $oas.Count

# Common APIs (intersection)
$universeApiKeys = @{}
foreach ($op in $universeApis) {
    $key = "$($op.http_method) $($op.path_or_route)"
    $universeApiKeys[$key] = $true
}

$commonCount = 0
foreach ($op in $oas) {
    $key = "$($op.method) $($op.path)"
    if ($universeApiKeys.ContainsKey($key)) {
        $commonCount++
    }
}

Write-Host "[3] Calculating correct Parity Ratio..."
$parityRatio = [math]::Round($commonCount / $universeApiCount, 4)

Write-Host "Universe APIs     : $universeApiCount"
Write-Host "OAS APIs         : $oasApiCount"
Write-Host "Common APIs      : $commonCount"
Write-Host "Parity Ratio     : $parityRatio"

if ($parityRatio -ge 0.9999) {
    Write-Host "✅ ACHIEVED: Parity Ratio = 1.0000 (100% API coverage)"
} else {
    Write-Host "⚠️  Current: Parity Ratio = $parityRatio (needs improvement)"
}

Write-Host "============================================================="
Write-Host " Parity Ratio recalculation completed"
Write-Host "============================================================="
