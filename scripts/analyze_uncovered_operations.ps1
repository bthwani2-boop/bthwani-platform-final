# Analyze uncovered OAS operations to identify improvement opportunities
Write-Host "Analyzing uncovered OAS operations..." -ForegroundColor Green

# Load data
$oasData = Import-Csv "contracts/master/Master_OAS_OPERATIONS.csv"
$traceData = Import-Csv "contracts/trace/Master_TRACEABILITY.csv"

Write-Host "Loaded $($oasData.Count) OAS operations and $($traceData.Count) TRACE records" -ForegroundColor Cyan

# Get TRACE records with both method and path
$traceWithBoth = $traceData | Where-Object { $_.Method -and $_.Path -and $_.Method -ne "" -and $_.Path -ne "" }

# Create lookup for TRACE endpoints
$traceEndpoints = @{}
foreach ($trace in $traceWithBoth) {
    $key = "$($trace.Method) $($trace.Path)"
    $traceEndpoints[$key] = $trace
}

# Analyze uncovered operations
$uncovered = @()
$covered = @()

foreach ($oas in $oasData) {
    $key = "$($oas.method) $($oas.path)"
    if ($traceEndpoints.ContainsKey($key)) {
        $covered += $oas
    } else {
        $uncovered += $oas
    }
}

Write-Host "Covered operations: $($covered.Count)" -ForegroundColor Green
Write-Host "Uncovered operations: $($uncovered.Count)" -ForegroundColor Yellow

$coveragePercent = [math]::Round(($covered.Count / $oasData.Count) * 100, 2)
Write-Host "Coverage: $coveragePercent%" -ForegroundColor Cyan

# Analyze uncovered operations by service
Write-Host "`nUncovered operations by service (top 10):" -ForegroundColor Blue
$uncoveredByService = $uncovered | Group-Object service_code | Sort-Object Count -Descending | Select-Object -First 10

foreach ($group in $uncoveredByService) {
    $percentage = [math]::Round(($group.Count / $uncovered.Count) * 100, 1)
    Write-Host "  $($group.Name): $($group.Count) ops ($percentage%)" -ForegroundColor White
}

# Analyze by operation type
Write-Host "`nUncovered operations by method:" -ForegroundColor Blue
$uncoveredByMethod = $uncovered | Group-Object method | Sort-Object Count -Descending

foreach ($group in $uncoveredByMethod) {
    $percentage = [math]::Round(($group.Count / $uncovered.Count) * 100, 1)
    Write-Host "  $($group.Name): $($group.Count) ops ($percentage%)" -ForegroundColor White
}

# Check for patterns in uncovered operations
Write-Host "`nAnalyzing uncovered operation patterns..." -ForegroundColor Blue

# Check if they are internal/admin operations
$internalPaths = $uncovered | Where-Object { $_.path -like "*admin*" -or $_.path -like "*internal*" -or $_.path -like "*system*" }
Write-Host "Potentially internal operations: $($internalPaths.Count)" -ForegroundColor Yellow

# Check if they are API operations that might need tracing
$apiPaths = $uncovered | Where-Object { $_.path -like "/api/*" }
Write-Host "API operations without traces: $($apiPaths.Count)" -ForegroundColor Yellow

# Check service distribution of uncovered operations
$servicesWithUncovered = ($uncovered | Group-Object service_code).Count
$totalServices = ($oasData | Group-Object service_code).Count
Write-Host "Services with uncovered operations: $servicesWithUncovered / $totalServices" -ForegroundColor Yellow

# Recommendations
Write-Host "`n💡 Recommendations for coverage improvement:" -ForegroundColor Green

if ($uncovered.Count -gt 0) {
    Write-Host "1. Review $($uncovered.Count) uncovered operations for tracing potential" -ForegroundColor White
    Write-Host "2. Focus on $($apiPaths.Count) API operations that may need user-facing traces" -ForegroundColor White
    Write-Host "3. Consider if $($internalPaths.Count) internal operations need tracing" -ForegroundColor White

    # Export uncovered operations for review
    $exportPath = "reports/uncovered_operations_$(Get-Date -Format 'yyyy-MM-dd').csv"
    $uncovered | Export-Csv -Path $exportPath -NoTypeInformation -Encoding UTF8
    Write-Host "4. Exported uncovered operations to: $exportPath" -ForegroundColor White
} else {
    Write-Host "✅ All operations are covered - no improvements needed!" -ForegroundColor Green
}

Write-Host "`nAnalysis complete." -ForegroundColor Green
