# Phase 6 - Universe Analysis Script
# Analysis and validation of Master_OPERATIONS_UNIVERSE_normalized.csv

Write-Host "Phase 6 - Universe Analysis" -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Yellow

$universeFile = "registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv"

if (-not (Test-Path $universeFile)) {
    Write-Host "ERROR: Universe file not found: $universeFile" -ForegroundColor Red
    exit 1
}

Write-Host "Loading Universe file: $universeFile" -ForegroundColor Cyan

$data = Import-Csv $universeFile
Write-Host "Loaded $($data.Count) rows" -ForegroundColor Green

# Check conflict_resolved column
$resolvedCount = ($data | Where-Object { $_.conflict_resolved -eq "true" }).Count
$unresolvedCount = ($data | Where-Object { $_.conflict_resolved -eq "false" }).Count
$nullCount = ($data | Where-Object { [string]::IsNullOrEmpty($_.conflict_resolved) }).Count

Write-Host ""
Write-Host "Conflict Resolution Status:" -ForegroundColor Yellow
Write-Host "  Resolved (true): $resolvedCount" -ForegroundColor Green
Write-Host "  Unresolved (false): $unresolvedCount" -ForegroundColor Red
Write-Host "  Null/Empty: $nullCount" -ForegroundColor Yellow

# Check for duplicate op_uid
$duplicates = $data | Group-Object op_uid | Where-Object { $_.Count -gt 1 }
Write-Host ""
Write-Host "Duplicate op_uid Check:" -ForegroundColor Yellow
Write-Host "  Found $($duplicates.Count) duplicate groups" -ForegroundColor $(if ($duplicates.Count -eq 0) { "Green" } else { "Red" })

if ($duplicates.Count -gt 0) {
    Write-Host "  Duplicate op_uid entries:" -ForegroundColor Red
    $duplicates | ForEach-Object {
        Write-Host "    - $($_.Name): $($_.Count) occurrences" -ForegroundColor Red
    }
}

# Check for required columns
$requiredColumns = @("op_uid", "service_code", "http_method", "path_or_route", "conflict_resolved")
$missingColumns = @()
$existingColumns = $data[0].PSObject.Properties.Name

foreach ($col in $requiredColumns) {
    if ($col -notin $existingColumns) {
        $missingColumns += $col
    }
}

Write-Host ""
Write-Host "Column Structure:" -ForegroundColor Yellow
Write-Host "  Total columns: $($existingColumns.Count)" -ForegroundColor White
Write-Host "  Missing required columns: $($missingColumns.Count)" -ForegroundColor $(if ($missingColumns.Count -eq 0) { "Green" } else { "Red" })

if ($missingColumns.Count -gt 0) {
    Write-Host "  Missing columns:" -ForegroundColor Red
    $missingColumns | ForEach-Object { Write-Host "    - $_" -ForegroundColor Red }
}

# Check for oas_key and trace_key columns
$hasOasKey = "oas_key" -in $existingColumns
$hasTraceKey = "trace_key" -in $existingColumns

Write-Host ""
Write-Host "Integration Keys:" -ForegroundColor Yellow
Write-Host "  oas_key column: $(if ($hasOasKey) { 'EXISTS' } else { 'MISSING' })" -ForegroundColor $(if ($hasOasKey) { "Green" } else { "Red" })
Write-Host "  trace_key column: $(if ($hasTraceKey) { 'EXISTS' } else { 'MISSING' })" -ForegroundColor $(if ($hasTraceKey) { "Green" } else { "Yellow" })

# Summary
Write-Host ""
Write-Host "SUMMARY" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Yellow

$issues = 0
if ($unresolvedCount -gt 0) { $issues++ }
if ($duplicates.Count -gt 0) { $issues++ }
if ($missingColumns.Count -gt 0) { $issues++ }
if (-not $hasOasKey) { $issues++ }

if ($issues -eq 0) {
    Write-Host "SUCCESS: Universe file is HEALTHY and ready for Phase 6!" -ForegroundColor Green
} else {
    Write-Host "WARNING: Found $issues issues that need to be addressed" -ForegroundColor Yellow
}

# Recommendations
Write-Host ""
Write-Host "RECOMMENDATIONS:" -ForegroundColor Blue
if (-not $hasOasKey) {
    Write-Host "  - Add oas_key column: method + path (e.g., GET /api/users)" -ForegroundColor Blue
}
if (-not $hasTraceKey) {
    Write-Host "  - Consider adding trace_key column for TRACE integration" -ForegroundColor Blue
}
if ($unresolvedCount -gt 0) {
    Write-Host "  - Resolve $unresolvedCount unresolved conflicts" -ForegroundColor Blue
}
if ($duplicates.Count -gt 0) {
    Write-Host "  - Fix $($duplicates.Count) duplicate op_uid entries" -ForegroundColor Blue
}
