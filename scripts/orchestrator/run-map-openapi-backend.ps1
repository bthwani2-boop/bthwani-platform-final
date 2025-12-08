#!/usr/bin/env pwsh
<#
    run-map-openapi-backend.ps1
    Map OpenAPI Operations to Backend Controllers
    Task 2.1.1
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
Write-Host " Map OpenAPI Operations to Backend Controllers" -ForegroundColor Cyan
Write-Host " Task 2.1.1" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "Repo Root: $RepoRoot" -ForegroundColor White
Write-Host ""

# تحميل السكريبت
$scriptPath = Join-Path $PSScriptRoot "analysis" "map-openapi-backend.ps1"
if (-not (Test-Path $scriptPath)) {
    Write-Host "ERROR: Script not found: $scriptPath" -ForegroundColor Red
    exit 1
}

. $scriptPath

# تنفيذ الربط
try {
    $result = Invoke-MapOpenAPIToBackend -RepoRoot $RepoRoot
    
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host " ✅ Mapping Completed" -ForegroundColor Green
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Reports:" -ForegroundColor Yellow
    Write-Host "  - mapping-openapi-backend.json" -ForegroundColor White
    Write-Host "  - per-service/*/openapi-backend-mapping.json" -ForegroundColor White
    Write-Host ""
    exit 0
} catch {
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host " ❌ Mapping Failed" -ForegroundColor Red
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host "Error: $_" -ForegroundColor Red
    Write-Host ""
    exit 1
}
