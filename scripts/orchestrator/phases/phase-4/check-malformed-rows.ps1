# Check if rows are malformed (code fragments instead of proper CSV data)
$csv = Import-Csv 'registry\master\Master_ROUTES_BACKEND.csv'
$rows = @(31, 32, 104, 420, 534)
foreach ($r in $rows) {
    $idx = $r - 1
    if ($idx -lt $csv.Count) {
        $row = $csv[$idx]
        Write-Host "Row $r - route_uid: '$($row.route_uid)'" -ForegroundColor Yellow
        if ($row.route_uid -notmatch '^[A-Z]+:') {
            Write-Host "  ⚠️  This row looks malformed (doesn't start with service code)!" -ForegroundColor Red
        } else {
            Write-Host "  ✓ Row looks OK" -ForegroundColor Green
        }
    }
}


