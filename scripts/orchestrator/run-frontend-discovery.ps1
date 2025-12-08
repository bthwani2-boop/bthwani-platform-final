#!/usr/bin/env pwsh
<#
    run-frontend-discovery.ps1
    Run all Frontend Discovery tasks (Batch 1.3)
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
Write-Host " Frontend Discovery - Batch 1.3" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "Repo Root: $RepoRoot" -ForegroundColor White
Write-Host ""

# Task 1.3.1: Mobile Apps
Write-Host "Task 1.3.1: Scan Mobile Apps (React Native)" -ForegroundColor Yellow
$appsScript = Join-Path $PSScriptRoot "analysis" "frontend-apps-discovery.ps1"
if (Test-Path $appsScript) {
    . $appsScript
    $appsResult = Invoke-FrontendAppsDiscovery -RepoRoot $RepoRoot
    Write-Host "✅ Task 1.3.1 completed" -ForegroundColor Green
} else {
    Write-Host "❌ Script not found: $appsScript" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Task 1.3.2: Web Apps
Write-Host "Task 1.3.2: Scan Web Apps (Next.js)" -ForegroundColor Yellow
$webScript = Join-Path $PSScriptRoot "analysis" "frontend-web-discovery.ps1"
if (Test-Path $webScript) {
    . $webScript
    $webResult = Invoke-FrontendWebDiscovery -RepoRoot $RepoRoot
    Write-Host "✅ Task 1.3.2 completed" -ForegroundColor Green
} else {
    Write-Host "❌ Script not found: $webScript" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Task 1.3.3: API Clients
Write-Host "Task 1.3.3: Scan API Client Libraries" -ForegroundColor Yellow
$clientsScript = Join-Path $PSScriptRoot "analysis" "api-clients-discovery.ps1"
if (Test-Path $clientsScript) {
    . $clientsScript
    $clientsResult = Invoke-APIClientsDiscovery -RepoRoot $RepoRoot
    Write-Host "✅ Task 1.3.3 completed" -ForegroundColor Green
} else {
    Write-Host "❌ Script not found: $clientsScript" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "==================================================" -ForegroundColor Green
Write-Host " ✅ Batch 1.3: Frontend Discovery Completed" -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Green
Write-Host ""
Write-Host "Reports generated:" -ForegroundColor Yellow
Write-Host "  - frontend-apps-discovery.json" -ForegroundColor White
Write-Host "  - frontend-web-discovery.json" -ForegroundColor White
Write-Host "  - api-clients-discovery.json" -ForegroundColor White
Write-Host ""
exit 0
