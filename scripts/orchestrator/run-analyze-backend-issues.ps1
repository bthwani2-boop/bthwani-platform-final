#!/usr/bin/env pwsh
<#
    run-analyze-backend-issues.ps1
    Analyze Backend Endpoints Issues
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
Write-Host " Analyze Backend Endpoints Issues" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "Repo Root: $RepoRoot" -ForegroundColor White
Write-Host ""

# تحميل السكريبت
$scriptPath = Join-Path $PSScriptRoot "analysis" "analyze-backend-issues.ps1"
if (-not (Test-Path $scriptPath)) {
    Write-Host "ERROR: Script not found: $scriptPath" -ForegroundColor Red
    exit 1
}

. $scriptPath

# تنفيذ التحليل
try {
    $result = Invoke-AnalyzeBackendIssues -RepoRoot $RepoRoot
    
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host " ✅ Analysis Completed" -ForegroundColor Green
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Reports:" -ForegroundColor Yellow
    Write-Host "  - backend-endpoints-issues-analysis.json" -ForegroundColor White
    Write-Host "  - backend-endpoints-issues.csv" -ForegroundColor White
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
