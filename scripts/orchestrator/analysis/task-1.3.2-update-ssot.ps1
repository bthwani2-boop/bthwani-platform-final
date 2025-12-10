# Task 1.3.2: Update SSOT Files for Web API Calls
# APPLY MODE - Direct execution

param(
    [string]$RepoRoot = (Get-Location).Path
)

$ErrorActionPreference = "Stop"

# Paths
$ReportsDir = Join-Path $RepoRoot "registry\orchestrator\reports"
$SSOTDir = Join-Path $RepoRoot "registry\master"
$SSOTIndexPath = Join-Path $RepoRoot "registry\SSOT_INDEX.json"

# Load discovery report
$webReport = Get-Content (Join-Path $ReportsDir "web-api-calls-discovery.json") -Raw | ConvertFrom-Json

# ============================================================================
# 1. Create Master_ROUTES_FRONTEND_WEB.csv
# ============================================================================

$csvRoutesData = foreach ($call in $webReport.apiCalls) {
    $callUid = "$($call.surface):$($call.method):$($call.path)"
    $url = if ($call.url) { $call.url } else { "" }
    $path = if ($call.path) { $call.path } else { "UNKNOWN" }
    $pathLower = if ($call.pathLower) { $call.pathLower } else { "UNKNOWN" }
    $operationId = if ($call.operationId) { $call.operationId } else { "" }
    $hubName = if ($call.hubName) { $call.hubName } else { "" }
    
    [PSCustomObject]@{
        call_uid = $callUid
        type = $call.type
        url = $url
        path = $path
        pathLower = $pathLower
        method = $call.method
        surface = $call.surface
        sourceFile = $call.sourceFile
        serviceHint = $call.serviceHint
        operationId = $operationId
        hubName = $hubName
        normalized = $call.normalized
    }
}

$csvRoutesData | Export-Csv -Path (Join-Path $SSOTDir "Master_ROUTES_FRONTEND_WEB.csv") -NoTypeInformation -Encoding UTF8

# ============================================================================
# 2. Update SSOT_INDEX.json
# ============================================================================

$ssotIndex = Get-Content $SSOTIndexPath -Raw | ConvertFrom-Json
$ssotIndex.updated_at = (Get-Date).ToUniversalTime().ToString("o")

# Add/Update FRONTEND-WEB entry
$frontendWebEntry = $ssotIndex.services | Where-Object { $_.code -eq "FRONTEND-WEB" }
if (-not $frontendWebEntry) {
    $frontendWebEntry = @{
        code = "FRONTEND-WEB"
        name = "Frontend Web API Calls Discovery"
        status = "ACTIVE"
        artifacts = @{}
    }
    $ssotIndex.services += $frontendWebEntry
}

$frontendWebEntry.artifacts.routes = "registry/master/Master_ROUTES_FRONTEND_WEB.csv"
$frontendWebEntry.artifacts.discovery_report = "registry/orchestrator/reports/web-api-calls-discovery.json"
$frontendWebEntry.statistics = @{
    totalApiCalls = $webReport.statistics.totalApiCalls
    totalFiles = $webReport.statistics.totalFiles
    bySurface = $webReport.statistics.bySurface
    byMethod = $webReport.statistics.byMethod
    byService = $webReport.statistics.byService
    byType = $webReport.statistics.byType
    byHub = $webReport.statistics.byHub
}

$ssotIndexJson = ($ssotIndex | ConvertTo-Json -Depth 10)
[System.IO.File]::WriteAllText($SSOTIndexPath, $ssotIndexJson, [System.Text.Encoding]::UTF8)

Write-Host "✅ SSOT files updated successfully" -ForegroundColor Green
Write-Host "  - Master_ROUTES_FRONTEND_WEB.csv: $($webReport.statistics.totalApiCalls) API calls" -ForegroundColor White
Write-Host "  - SSOT_INDEX.json: Updated" -ForegroundColor White

