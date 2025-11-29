# Improve service codes for GENERAL operations
Write-Host "Analyzing GENERAL operations for service code improvement..." -ForegroundColor Green

# Load uncovered operations
$uncoveredPath = "reports/uncovered_operations_2025-11-29.csv"
if (!(Test-Path $uncoveredPath)) {
    Write-Host "Uncovered operations file not found. Run analyze_uncovered_operations.ps1 first." -ForegroundColor Red
    exit 1
}

$uncoveredOps = Import-Csv $uncoveredPath
Write-Host "Loaded $($uncoveredOps.Count) uncovered operations" -ForegroundColor Cyan

# Analyze operation_id patterns to extract service codes
$serviceMappings = @{}
$improvements = 0

foreach ($op in $uncoveredOps) {
    if ($op.operation_id -match "^([^:]+):") {
        $extractedService = $matches[1]
        $currentService = $op.service_code

        if ($currentService -eq "GENERAL" -and $extractedService -ne "GENERAL") {
            $serviceMappings[$op.operation_id] = $extractedService
            $improvements++
        }
    }
}

Write-Host "Found $improvements operations that can be improved" -ForegroundColor Green

# Show service distribution after improvement
$improvedServices = $serviceMappings.Values | Group-Object | Sort-Object Count -Descending
Write-Host "`nImproved service distribution (top 10):" -ForegroundColor Blue

foreach ($group in $improvedServices | Select-Object -First 10) {
    $percentage = [math]::Round(($group.Count / $improvements) * 100, 1)
    Write-Host "  $($group.Name): $($group.Count) ops ($percentage%)" -ForegroundColor White
}

# Generate improvement report
if ($improvements -gt 0) {
    Write-Host "`n📋 Potential improvements found!" -ForegroundColor Green
    Write-Host "Operations that can be improved: $improvements" -ForegroundColor Cyan

    # Export operations that need updating
    $updateListPath = "reports/operations_to_update_$(Get-Date -Format 'yyyy-MM-dd').csv"
    $serviceMappings.GetEnumerator() | Select-Object @{Name="operation_id"; Expression={$_.Key}}, @{Name="new_service_code"; Expression={$_.Value}} | Export-Csv -Path $updateListPath -NoTypeInformation -Encoding UTF8
    Write-Host "Update list exported: $updateListPath" -ForegroundColor Green

    Write-Host "`nImpact: This will improve service classification accuracy" -ForegroundColor Blue
} else {
    Write-Host "No improvements identified - all operations properly classified" -ForegroundColor Yellow
}

Write-Host "`nAnalysis complete." -ForegroundColor Green
