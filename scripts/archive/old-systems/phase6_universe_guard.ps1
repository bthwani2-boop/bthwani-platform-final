# Phase 6 - Universe Guard Script
# Guards that fail if Universe integrity is compromised

Write-Host "Phase 6 - Universe Integrity Guards" -ForegroundColor Green
Write-Host "======================================" -ForegroundColor Yellow

$universeFile = "registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv"

if (-not (Test-Path $universeFile)) {
    Write-Host "CRITICAL ERROR: Universe file not found: $universeFile" -ForegroundColor Red
    exit 1
}

Write-Host "Checking Universe integrity: $universeFile" -ForegroundColor Cyan

$data = Import-Csv $universeFile
Write-Host "Loaded $($data.Count) rows" -ForegroundColor White

# GUARD 1: Check conflict_resolved = true for all rows
Write-Host ""
Write-Host "GUARD 1: All conflicts must be resolved" -ForegroundColor Yellow

$unresolved = $data | Where-Object { $_.conflict_resolved -ne "true" }
$unresolvedCount = $unresolved.Count

if ($unresolvedCount -gt 0) {
    Write-Host "CRITICAL FAILURE: Found $unresolvedCount unresolved conflicts!" -ForegroundColor Red
    Write-Host "First 5 unresolved conflicts:" -ForegroundColor Red
    $unresolved | Select-Object -First 5 | ForEach-Object {
        Write-Host "  op_uid: $($_.op_uid), conflict_resolved: $($_.conflict_resolved)" -ForegroundColor Red
    }
    Write-Host ""
    Write-Host "UNIVERSE INTEGRITY COMPROMISED - ABORTING" -ForegroundColor Red
    exit 1
} else {
    Write-Host "SUCCESS: All $unresolvedCount conflicts are resolved" -ForegroundColor Green
}

# GUARD 2: Check for duplicate op_uid
Write-Host ""
Write-Host "GUARD 2: No duplicate op_uid allowed" -ForegroundColor Yellow

$duplicates = $data | Group-Object op_uid | Where-Object { $_.Count -gt 1 }
$duplicateCount = $duplicates.Count

if ($duplicateCount -gt 0) {
    Write-Host "CRITICAL FAILURE: Found $duplicateCount duplicate op_uid entries!" -ForegroundColor Red
    Write-Host "Duplicate op_uid entries:" -ForegroundColor Red
    $duplicates | ForEach-Object {
        Write-Host "  op_uid: $($_.Name) appears $($_.Count) times" -ForegroundColor Red
    }
    Write-Host ""
    Write-Host "UNIVERSE INTEGRITY COMPROMISED - ABORTING" -ForegroundColor Red
    exit 1
} else {
    Write-Host "SUCCESS: No duplicate op_uid entries found" -ForegroundColor Green
}

# GUARD 3: Check required columns exist
Write-Host ""
Write-Host "GUARD 3: Required columns must exist" -ForegroundColor Yellow

$requiredColumns = @("op_uid", "service_code", "http_method", "path_or_route", "conflict_resolved", "oas_key", "trace_key")
$existingColumns = $data[0].PSObject.Properties.Name
$missingColumns = @()

foreach ($col in $requiredColumns) {
    if ($col -notin $existingColumns) {
        $missingColumns += $col
    }
}

if ($missingColumns.Count -gt 0) {
    Write-Host "CRITICAL FAILURE: Missing required columns!" -ForegroundColor Red
    Write-Host "Missing columns:" -ForegroundColor Red
    $missingColumns | ForEach-Object { Write-Host "  - $_" -ForegroundColor Red }
    Write-Host ""
    Write-Host "UNIVERSE INTEGRITY COMPROMISED - ABORTING" -ForegroundColor Red
    exit 1
} else {
    Write-Host "SUCCESS: All required columns present" -ForegroundColor Green
}

# GUARD 4: Check oas_key and trace_key are populated for API operations
Write-Host ""
Write-Host "GUARD 4: Integration keys must be populated for API operations" -ForegroundColor Yellow

# Only check oas_key and trace_key for rows that have http_method (API operations)
$apiOperations = $data | Where-Object { -not [string]::IsNullOrEmpty($_.http_method) }
$nonApiOperations = $data | Where-Object { [string]::IsNullOrEmpty($_.http_method) }

Write-Host "API operations: $($apiOperations.Count)" -ForegroundColor White
Write-Host "Non-API operations (routes/screens): $($nonApiOperations.Count)" -ForegroundColor White

$emptyOasKeys = $apiOperations | Where-Object { [string]::IsNullOrEmpty($_.oas_key) }
$emptyTraceKeys = $apiOperations | Where-Object { [string]::IsNullOrEmpty($_.trace_key) }

if ($emptyOasKeys.Count -gt 0) {
    Write-Host "CRITICAL FAILURE: Found $($emptyOasKeys.Count) API operations with empty oas_key!" -ForegroundColor Red
    Write-Host "First 5:" -ForegroundColor Red
    $emptyOasKeys | Select-Object -First 5 | ForEach-Object {
        Write-Host "  op_uid: $($_.op_uid), method: $($_.http_method), path: $($_.path_or_route)" -ForegroundColor Red
    }
    Write-Host ""
    Write-Host "UNIVERSE INTEGRITY COMPROMISED - ABORTING" -ForegroundColor Red
    exit 1
}

if ($emptyTraceKeys.Count -gt 0) {
    Write-Host "CRITICAL FAILURE: Found $($emptyTraceKeys.Count) API operations with empty trace_key!" -ForegroundColor Red
    Write-Host "First 5:" -ForegroundColor Red
    $emptyTraceKeys | Select-Object -First 5 | ForEach-Object {
        Write-Host "  op_uid: $($_.op_uid), method: $($_.http_method), path: $($_.path_or_route)" -ForegroundColor Red
    }
    Write-Host ""
    Write-Host "UNIVERSE INTEGRITY COMPROMISED - ABORTING" -ForegroundColor Red
    exit 1
}

Write-Host "SUCCESS: All API operations have integration keys populated" -ForegroundColor Green

# SUCCESS
Write-Host ""
Write-Host "ALL GUARDS PASSED - UNIVERSE INTEGRITY VERIFIED" -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Green
Write-Host "Phase 6 Guards Status: HEALTHY" -ForegroundColor Green
exit 0
