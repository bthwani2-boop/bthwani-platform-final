# Check httpCode values in specific rows
$csv = Import-Csv 'registry\master\Master_ROUTES_BACKEND.csv'
$rows = @(31, 32, 104, 420, 534)
foreach ($r in $rows) {
    $idx = $r - 1
    if ($idx -lt $csv.Count) {
        Write-Host "Row $r : httpCode = '$($csv[$idx].httpCode)'" -ForegroundColor Cyan
        Write-Host "  Full row: $($csv[$idx] | ConvertTo-Json -Compress)" -ForegroundColor Gray
    }
}


