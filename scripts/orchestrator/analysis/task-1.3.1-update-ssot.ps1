# Task 1.3.1: Update SSOT Files for Mobile API Calls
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
$mobileReport = Get-Content (Join-Path $ReportsDir "mobile-api-calls-discovery.json") -Raw | ConvertFrom-Json

# ============================================================================
# 1. Create Master_ROUTES_FRONTEND_MOBILE.csv
# ============================================================================

$csvRoutes = @("call_uid,type,url,path,pathLower,method,app,sourceFile,serviceHint,operationId,normalized")

foreach ($call in $mobileReport.apiCalls) {
    $callUid = "$($call.app):$($call.method):$($call.path)"
    $url = if ($call.url) { $call.url } else { "" }
    $path = if ($call.path) { $call.path } else { "UNKNOWN" }
    $pathLower = if ($call.pathLower) { $call.pathLower } else { "UNKNOWN" }
    $operationId = if ($call.operationId) { $call.operationId } else { "" }
    
    $csvRoutes += "$callUid,$($call.type),$url,$path,$pathLower,$($call.method),$($call.app),$($call.sourceFile),$($call.serviceHint),$operationId,$($call.normalized)"
}

$csvRoutesData = foreach ($call in $mobileReport.apiCalls) {
    $callUid = "$($call.app):$($call.method):$($call.path)"
    $url = if ($call.url) { $call.url } else { "" }
    $path = if ($call.path) { $call.path } else { "UNKNOWN" }
    $pathLower = if ($call.pathLower) { $call.pathLower } else { "UNKNOWN" }
    $operationId = if ($call.operationId) { $call.operationId } else { "" }
    
    [PSCustomObject]@{
        call_uid = $callUid
        type = $call.type
        url = $url
        path = $path
        pathLower = $pathLower
        method = $call.method
        app = $call.app
        sourceFile = $call.sourceFile
        serviceHint = $call.serviceHint
        operationId = $operationId
        normalized = $call.normalized
    }
}

$csvRoutesData | Export-Csv -Path (Join-Path $SSOTDir "Master_ROUTES_FRONTEND_MOBILE.csv") -NoTypeInformation -Encoding UTF8

# ============================================================================
# 2. Update SSOT_INDEX.json
# ============================================================================

$ssotIndex = Get-Content $SSOTIndexPath -Raw | ConvertFrom-Json
$ssotIndex.updated_at = (Get-Date).ToUniversalTime().ToString("o")

# Add/Update FRONTEND-MOBILE entry
$frontendMobileEntry = $ssotIndex.services | Where-Object { $_.code -eq "FRONTEND-MOBILE" }
if (-not $frontendMobileEntry) {
    $frontendMobileEntry = @{
        code = "FRONTEND-MOBILE"
        name = "Frontend Mobile API Calls Discovery"
        status = "ACTIVE"
        artifacts = @{}
    }
    $ssotIndex.services += $frontendMobileEntry
}

$frontendMobileEntry.artifacts.routes = "registry/master/Master_ROUTES_FRONTEND_MOBILE.csv"
$frontendMobileEntry.artifacts.discovery_report = "registry/orchestrator/reports/mobile-api-calls-discovery.json"
$frontendMobileEntry.statistics = @{
    totalApiCalls = $mobileReport.statistics.totalApiCalls
    totalFiles = $mobileReport.statistics.totalFiles
    byApp = $mobileReport.statistics.byApp
    byMethod = $mobileReport.statistics.byMethod
    byService = $mobileReport.statistics.byService
    byType = $mobileReport.statistics.byType
}

$ssotIndexJson = ($ssotIndex | ConvertTo-Json -Depth 10)
[System.IO.File]::WriteAllText($SSOTIndexPath, $ssotIndexJson, [System.Text.Encoding]::UTF8)

Write-Host "✅ SSOT files updated successfully" -ForegroundColor Green
Write-Host "  - Master_ROUTES_FRONTEND_MOBILE.csv: $($mobileReport.statistics.totalApiCalls) API calls" -ForegroundColor White
Write-Host "  - SSOT_INDEX.json: Updated" -ForegroundColor White

