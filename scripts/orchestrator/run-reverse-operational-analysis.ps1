#!/usr/bin/env pwsh
<#
    run-reverse-operational-analysis.ps1
    Reverse Operational Analysis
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
Write-Host " Reverse Operational Analysis" -ForegroundColor Cyan
Write-Host " تحليل عكسي ومنطقي وتشغيلي وتجريبي وتقني شامل" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "Repo Root: $RepoRoot" -ForegroundColor White
Write-Host ""

# تحميل السكريبت
$scriptPath = Join-Path $PSScriptRoot "analysis" "reverse-operational-analysis.ps1"
if (-not (Test-Path $scriptPath)) {
    Write-Host "ERROR: Script not found: $scriptPath" -ForegroundColor Red
    exit 1
}

. $scriptPath

# تنفيذ التحليل
try {
    $result = Invoke-ReverseOperationalAnalysis -RepoRoot $RepoRoot
    
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host " ✅ Analysis Completed" -ForegroundColor Green
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Reports generated:" -ForegroundColor Yellow
    Write-Host "  - reverse-operational-analysis.json" -ForegroundColor White
    Write-Host "  - reverse-operational-analysis-summary.md" -ForegroundColor White
    Write-Host ""
    Write-Host "Summary:" -ForegroundColor Yellow
    Write-Host "  Total Operations: $($result.summary.totalOperations)" -ForegroundColor White
    Write-Host "  Complete: $($result.summary.completeOperations)" -ForegroundColor Green
    Write-Host "  Partial: $($result.summary.partialOperations)" -ForegroundColor Yellow
    Write-Host "  Missing: $($result.summary.missingOperations)" -ForegroundColor Red
    Write-Host "  Deviations: $($result.summary.totalDeviations)" -ForegroundColor $(if ($result.summary.totalDeviations -eq 0) { "Green" } else { "Yellow" })
    Write-Host "  Test Scenarios: $($result.summary.totalTestScenarios)" -ForegroundColor White
    Write-Host ""
    exit 0
} catch {
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host " ❌ Analysis Failed" -ForegroundColor Red
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host "Error: $_" -ForegroundColor Red
    Write-Host ""
    exit 1
}
