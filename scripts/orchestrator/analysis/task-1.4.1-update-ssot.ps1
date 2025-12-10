# Task 1.4.1: Update SSOT Files for Endpoint Mapping
# APPLY MODE - Direct execution

param(
    [string]$RepoRoot = (Get-Location).Path
)

$ErrorActionPreference = "Stop"

# Paths
$ReportsDir = Join-Path $RepoRoot "registry\orchestrator\reports"
$SSOTDir = Join-Path $RepoRoot "registry\master"
$SSOTIndexPath = Join-Path $RepoRoot "registry\SSOT_INDEX.json"

# Load mapping report
$mappingReport = Get-Content (Join-Path $ReportsDir "endpoint-openapi-mapping.json") -Raw | ConvertFrom-Json

# ============================================================================
# 1. Create Master_ENDPOINT_OPENAPI_MAPPING.csv
# ============================================================================

$csvData = @()
$index = 0

# Backend mappings
foreach ($mapping in $mappingReport.backendMappings) {
    $ep = $mapping.endpoint
    $index++
    $mappingUid = "backend-$index"
    $endpointUid = "$($ep.serviceHint):$($ep.method):$($ep.path)"
    
    $csvData += [PSCustomObject]@{
        mapping_uid = $mappingUid
        source = "backend"
        endpoint_uid = $endpointUid
        endpoint_path = $ep.path
        endpoint_method = $ep.method
        endpoint_operationId = if ($ep.operationId) { $ep.operationId } else { "" }
        matched = $mapping.matched
        openApiOperationId = if ($mapping.openApiOperationId) { $mapping.openApiOperationId } else { "" }
        openApiPath = if ($mapping.openApiPath) { $mapping.openApiPath } else { "" }
        matchType = $mapping.matchType
        matchConfidence = $mapping.matchConfidence
    }
}

# Frontend mappings
foreach ($mapping in $mappingReport.frontendMappings) {
    $call = $mapping.call
    $index++
    $mappingUid = "$($mapping.source)-$index"
    $endpointUid = if ($mapping.source -eq "mobile") {
        "$($call.app):$($call.method):$($call.path)"
    } else {
        "$($call.surface):$($call.method):$($call.path)"
    }
    
    $csvData += [PSCustomObject]@{
        mapping_uid = $mappingUid
        source = $mapping.source
        endpoint_uid = $endpointUid
        endpoint_path = $call.path
        endpoint_method = $call.method
        endpoint_operationId = if ($call.operationId) { $call.operationId } else { "" }
        matched = $mapping.matched
        openApiOperationId = if ($mapping.openApiOperationId) { $mapping.openApiOperationId } else { "" }
        openApiPath = if ($mapping.openApiPath) { $mapping.openApiPath } else { "" }
        matchType = $mapping.matchType
        matchConfidence = if ($mapping.matchConfidence) { $mapping.matchConfidence } else { 0 }
    }
}

$csvData | Export-Csv -Path (Join-Path $SSOTDir "Master_ENDPOINT_OPENAPI_MAPPING.csv") -NoTypeInformation -Encoding UTF8

# ============================================================================
# 2. Update SSOT_INDEX.json
# ============================================================================

$ssotIndex = Get-Content $SSOTIndexPath -Raw | ConvertFrom-Json
$ssotIndex.updated_at = (Get-Date).ToUniversalTime().ToString("o")

# Add/Update ENDPOINT-MAPPING entry
$mappingEntry = $ssotIndex.services | Where-Object { $_.code -eq "ENDPOINT-MAPPING" }
if (-not $mappingEntry) {
    $mappingEntry = @{
        code = "ENDPOINT-MAPPING"
        name = "Endpoint to OpenAPI Mapping"
        status = "ACTIVE"
        artifacts = @{}
    }
    $ssotIndex.services += $mappingEntry
}

$mappingEntry.artifacts.mapping = "registry/master/Master_ENDPOINT_OPENAPI_MAPPING.csv"
$mappingEntry.artifacts.mapping_report = "registry/orchestrator/reports/endpoint-openapi-mapping.json"
$mappingEntry.statistics = @{
    openApiOperations = $mappingReport.statistics.openApiOperations
    backendEndpoints = $mappingReport.statistics.backendEndpoints
    backendMatched = $mappingReport.statistics.backendMatched
    backendUnmatched = $mappingReport.statistics.backendUnmatched
    frontendCalls = $mappingReport.statistics.frontendCalls
    frontendMatched = $mappingReport.statistics.frontendMatched
    frontendUnmatched = $mappingReport.statistics.frontendUnmatched
    matchRate = $mappingReport.statistics.matchRate
}

$ssotIndexJson = ($ssotIndex | ConvertTo-Json -Depth 10)
[System.IO.File]::WriteAllText($SSOTIndexPath, $ssotIndexJson, [System.Text.Encoding]::UTF8)

Write-Host "✅ SSOT files updated successfully" -ForegroundColor Green
Write-Host "  - Master_ENDPOINT_OPENAPI_MAPPING.csv: $($csvData.Count) mappings" -ForegroundColor White
Write-Host "  - SSOT_INDEX.json: Updated" -ForegroundColor White

