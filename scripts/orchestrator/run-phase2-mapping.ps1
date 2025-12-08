#!/usr/bin/env pwsh
<#
    run-phase2-mapping.ps1
    Phase 2: Cross-Layer Mapping - Complete Execution
#>

param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot
)

# اكتشاف جذر الريبو
if (-not $RepoRoot) {
    $currentPath = $PSScriptRoot
    while ($currentPath -and $currentPath -ne (Split-Path $currentPath)) {
        $hasGit = Test-Path (Join-Path $currentPath ".git")
        $hasPackageJson = Test-Path (Join-Path $currentPath "package.json")
        if ($hasGit -or $hasPackageJson) {
            $RepoRoot = $currentPath
            break
        }
        $currentPath = Split-Path $currentPath
    }
    
    if (-not $RepoRoot) {
        $ScriptPath = $PSScriptRoot
        $RepoRoot = (Resolve-Path (Join-Path $ScriptPath ".." ".." "..")).Path
    }
}

Set-Location $RepoRoot

Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host " Phase 2: Cross-Layer Mapping" -ForegroundColor Cyan
Write-Host " تحليل عكسي وتشغيلي وتجريبي شامل" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "Repo Root: $RepoRoot" -ForegroundColor White
Write-Host ""

# Batch 2.1: Already completed (OpenAPI ↔ Backend)
Write-Host "[Batch 2.1] OpenAPI ↔ Backend Mapping" -ForegroundColor Yellow
Write-Host "  ✅ Already completed" -ForegroundColor Green
Write-Host ""

# Batch 2.2: Backend ↔ Frontend Mapping
Write-Host "[Batch 2.2] Backend ↔ Frontend Mapping" -ForegroundColor Yellow
$backendFrontendScript = Join-Path $PSScriptRoot "analysis" "map-backend-frontend.ps1"
if (Test-Path $backendFrontendScript) {
    . $backendFrontendScript
    $backendFrontendResult = Invoke-MapBackendToFrontend -RepoRoot $RepoRoot
    Write-Host "  ✅ Batch 2.2 completed" -ForegroundColor Green
} else {
    Write-Host "  ❌ Script not found" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Batch 2.3: Frontend ↔ SSOT Mapping
Write-Host "[Batch 2.3] Frontend ↔ SSOT Mapping" -ForegroundColor Yellow
$frontendSSOTScript = Join-Path $PSScriptRoot "analysis" "map-frontend-ssot.ps1"
if (Test-Path $frontendSSOTScript) {
    . $frontendSSOTScript
    $frontendSSOTResult = Invoke-MapFrontendToSSOT -RepoRoot $RepoRoot
    Write-Host "  ✅ Batch 2.3 completed" -ForegroundColor Green
} else {
    Write-Host "  ❌ Script not found" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Batch 2.4: Complete Cross-Layer Graph
Write-Host "[Batch 2.4] Complete Cross-Layer Graph" -ForegroundColor Yellow
$graphScript = Join-Path $PSScriptRoot "analysis" "build-complete-operation-graph.ps1"
if (Test-Path $graphScript) {
    . $graphScript
    $graphResult = Invoke-BuildCompleteOperationGraph -RepoRoot $RepoRoot
    Write-Host "  ✅ Batch 2.4 completed" -ForegroundColor Green
} else {
    Write-Host "  ❌ Script not found" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Reverse Operational Analysis
Write-Host "[Reverse Analysis] Reverse Operational Analysis" -ForegroundColor Yellow
$reverseScript = Join-Path $PSScriptRoot "analysis" "reverse-operational-analysis.ps1"
if (Test-Path $reverseScript) {
    . $reverseScript
    $reverseResult = Invoke-ReverseOperationalAnalysis -RepoRoot $RepoRoot
    Write-Host "  ✅ Reverse analysis completed" -ForegroundColor Green
} else {
    Write-Host "  ❌ Script not found" -ForegroundColor Red
    exit 1
}
Write-Host ""

Write-Host "==================================================" -ForegroundColor Green
Write-Host " ✅ Phase 2: Cross-Layer Mapping Completed" -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Green
Write-Host ""
Write-Host "Reports generated:" -ForegroundColor Yellow
Write-Host "  - mapping-backend-frontend.json" -ForegroundColor White
Write-Host "  - mapping-frontend-traceability.json" -ForegroundColor White
Write-Host "  - mapping-screens-catalog.json" -ForegroundColor White
Write-Host "  - mapping-dashboards-hubs.json" -ForegroundColor White
Write-Host "  - complete-operation-graph.json" -ForegroundColor White
Write-Host "  - reverse-operational-analysis.json" -ForegroundColor White
Write-Host "  - reverse-operational-action-plan.json" -ForegroundColor White
Write-Host ""
exit 0
