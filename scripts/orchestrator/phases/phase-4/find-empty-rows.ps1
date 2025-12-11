# Find rows with empty required fields
$repoRoot = $PSScriptRoot | Split-Path -Parent | Split-Path -Parent | Split-Path -Parent | Split-Path -Parent
$csvFile = Join-Path $repoRoot "registry\master\Master_ROUTES_BACKEND.csv"

$rows = Import-Csv -Path $csvFile
Write-Host "Total rows: $($rows.Count)" -ForegroundColor Cyan
Write-Host ""

$emptyRows = @()
for ($i = 0; $i -lt $rows.Count; $i++) {
    $row = $rows[$i]
    $hasEmpty = $false
    $reasons = @()
    
    if ([string]::IsNullOrWhiteSpace($row.path)) {
        $hasEmpty = $true
        $reasons += "empty_path"
    }
    if ([string]::IsNullOrWhiteSpace($row.method)) {
        $hasEmpty = $true
        $reasons += "empty_method"
    }
    if ([string]::IsNullOrWhiteSpace($row.route_uid)) {
        $hasEmpty = $true
        $reasons += "empty_route_uid"
    }
    if ($row.httpCode -eq "ACTIVE") {
        $hasEmpty = $true
        $reasons += "httpCode_ACTIVE"
    }
    
    if ($hasEmpty) {
        $emptyRows += [PSCustomObject]@{
            RowNumber = $i + 1
            Index = $i
            route_uid = $row.route_uid
            path = $row.path
            method = $row.method
            httpCode = $row.httpCode
            Reasons = ($reasons -join ", ")
        }
    }
}

if ($emptyRows.Count -gt 0) {
    Write-Host "Found $($emptyRows.Count) rows with empty required fields or violations:" -ForegroundColor Yellow
    $emptyRows | Format-Table -AutoSize
} else {
    Write-Host "✅ No rows with empty required fields found!" -ForegroundColor Green
}

