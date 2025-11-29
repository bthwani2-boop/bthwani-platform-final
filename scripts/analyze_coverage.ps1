# Analyze OAS to TRACE coverage
Write-Host "Analyzing OAS to TRACE coverage..." -ForegroundColor Green

# Load data
$oasData = Import-Csv "contracts/master/Master_OAS_OPERATIONS.csv"
$traceData = Import-Csv "contracts/trace/Master_TRACEABILITY.csv"

Write-Host "OAS Operations: $($oasData.Count)" -ForegroundColor Cyan
Write-Host "TRACE Records: $($traceData.Count)" -ForegroundColor Cyan

# Check TRACE records with method/path
$traceWithMethod = $traceData | Where-Object { $_.Method -and $_.Method -ne "" }
$traceWithPath = $traceData | Where-Object { $_.Path -and $_.Path -ne "" }
$traceWithBoth = $traceData | Where-Object { $_.Method -and $_.Path -and $_.Method -ne "" -and $_.Path -ne "" }

Write-Host "TRACE with Method: $($traceWithMethod.Count)" -ForegroundColor Yellow
Write-Host "TRACE with Path: $($traceWithPath.Count)" -ForegroundColor Yellow
Write-Host "TRACE with both Method+Path: $($traceWithBoth.Count)" -ForegroundColor Yellow

# Calculate coverage if we consider only TRACE records with both method and path
if ($traceWithBoth.Count -gt 0) {
    $coverage = [math]::Round(($oasData.Count / $traceWithBoth.Count) * 100, 2)
    Write-Host "Coverage (OAS / TRACE with Method+Path): $coverage%" -ForegroundColor Green
} else {
    Write-Host "No TRACE records with both Method and Path found" -ForegroundColor Red
}

# Check for potential matches
Write-Host "`nAnalyzing potential for improvement..." -ForegroundColor Blue

$oasEndpoints = $oasData | ForEach-Object { "$($_.method) $($_.path)" } | Sort-Object | Get-Unique
$traceEndpoints = $traceWithBoth | ForEach-Object { "$($_.Method) $($_.Path)" } | Sort-Object | Get-Unique

Write-Host "Unique OAS endpoints: $($oasEndpoints.Count)" -ForegroundColor Cyan
Write-Host "Unique TRACE endpoints: $($traceEndpoints.Count)" -ForegroundColor Cyan

$matches = Compare-Object -ReferenceObject $oasEndpoints -DifferenceObject $traceEndpoints -IncludeEqual | Where-Object { $_.SideIndicator -eq "==" }
Write-Host "Matching endpoints: $($matches.Count)" -ForegroundColor Green

if ($matches.Count -gt 0) {
    $matchPercentage = [math]::Round(($matches.Count / $oasEndpoints.Count) * 100, 2)
    Write-Host "Match percentage: $matchPercentage%" -ForegroundColor Green
}
