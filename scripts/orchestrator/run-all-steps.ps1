#!/usr/bin/env pwsh
<#
    run-all-steps.ps1
    Execute all cross-layer analysis steps sequentially
    Each step performs row-level, file-level, and folder-level analysis
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot = $PSScriptRoot + "\..\.."
)

# Resolve repo root
try {
    $RepoRoot = (Resolve-Path $RepoRoot).Path
} catch {
    Write-Host "Error resolving repo root: $_" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Cross-Layer Deep Audit - All Steps" -ForegroundColor Cyan
Write-Host "  100% Row-Level Precision Analysis" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Repo Root: $RepoRoot" -ForegroundColor White
Write-Host ""

$startTime = Get-Date
$allResults = @{}

# Import all step scripts
$analysisDir = Join-Path $PSScriptRoot "analysis"

# Step 1: OpenAPI Row-Level
Write-Host "Loading Step 1..." -ForegroundColor Yellow
. (Join-Path $analysisDir "cross-layer-step1-openapi-row-level.ps1")
Write-Host "Executing Step 1: OpenAPI Row-Level Analysis..." -ForegroundColor Cyan
$allResults.step1 = Invoke-OpenAPIRowLevelAnalysis -RepoRoot $RepoRoot

# Step 2: Backend Row-Level
Write-Host "Loading Step 2..." -ForegroundColor Yellow
. (Join-Path $analysisDir "cross-layer-step2-backend-row-level.ps1")
Write-Host "Executing Step 2: Backend Row-Level Analysis..." -ForegroundColor Cyan
$allResults.step2 = Invoke-BackendRowLevelAnalysis -RepoRoot $RepoRoot

# Step 3: Frontend Row-Level
Write-Host "Loading Step 3..." -ForegroundColor Yellow
. (Join-Path $analysisDir "cross-layer-step3-frontend-row-level.ps1")
Write-Host "Executing Step 3: Frontend Row-Level Analysis..." -ForegroundColor Cyan
$allResults.step3 = Invoke-FrontendRowLevelAnalysis -RepoRoot $RepoRoot

# Step 4: SSOT Row-Level
Write-Host "Loading Step 4..." -ForegroundColor Yellow
. (Join-Path $analysisDir "cross-layer-step4-ssot-row-level.ps1")
Write-Host "Executing Step 4: SSOT Row-Level Analysis..." -ForegroundColor Cyan
$allResults.step4 = Invoke-SSOTRowLevelAnalysis -RepoRoot $RepoRoot

# Step 5: File-Level
Write-Host "Loading Step 5..." -ForegroundColor Yellow
. (Join-Path $analysisDir "cross-layer-step5-file-level.ps1")
Write-Host "Executing Step 5: File-Level Analysis..." -ForegroundColor Cyan
$allResults.step5 = Invoke-FileLevelAnalysis -RepoRoot $RepoRoot

# Step 6: Folder-Level
Write-Host "Loading Step 6..." -ForegroundColor Yellow
. (Join-Path $analysisDir "cross-layer-step6-folder-level.ps1")
Write-Host "Executing Step 6: Folder-Level Analysis..." -ForegroundColor Cyan
$allResults.step6 = Invoke-FolderLevelAnalysis -RepoRoot $RepoRoot

# Save combined results
$reportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports"
$combinedReport = Join-Path $reportsDir "all-steps-combined.json"
$allResults | ConvertTo-Json -Depth 20 | Out-File -FilePath $combinedReport -Encoding UTF8

$endTime = Get-Date
$duration = $endTime - $startTime

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  All Steps Completed Successfully" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Duration: $($duration.ToString('hh\:mm\:ss'))" -ForegroundColor White
Write-Host ""
Write-Host "Summary:" -ForegroundColor Yellow
Write-Host "  Step 1 (OpenAPI Row-Level): $($allResults.step1.totalFiles) files, $($allResults.step1.totalOperations) operations" -ForegroundColor White
Write-Host "  Step 2 (Backend Row-Level): $($allResults.step2.totalFiles) files, $($allResults.step2.totalEndpoints) endpoints" -ForegroundColor White
Write-Host "  Step 3 (Frontend Row-Level): $($allResults.step3.totalFiles) files, $($allResults.step3.totalApiCalls) API calls" -ForegroundColor White
Write-Host "  Step 4 (SSOT Row-Level): $($allResults.step4.traceabilityFiles.Count + $allResults.step4.screensCatalogFiles.Count + $allResults.step4.masterFiles.Count) files" -ForegroundColor White
Write-Host "  Step 5 (File-Level): $($allResults.step5.openapiFiles.Count + $allResults.step5.controllerFiles.Count + $allResults.step5.frontendFiles.Count + $allResults.step5.ssotFiles.Count) files" -ForegroundColor White
Write-Host "  Step 6 (Folder-Level): $($allResults.step6.serviceFolders.Count + $allResults.step6.appFolders.Count + $allResults.step6.webFolders.Count + $allResults.step6.dashboardFolders.Count + $allResults.step6.ssotFolders.Count) folders" -ForegroundColor White
Write-Host ""
Write-Host "Combined report: $combinedReport" -ForegroundColor Cyan
Write-Host ""

exit 0
