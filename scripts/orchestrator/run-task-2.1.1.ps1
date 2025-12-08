#!/usr/bin/env pwsh
<#
    run-task-2.1.1.ps1
    Task 2.1.1: Load & Validate All OpenAPI Operations (Per Service)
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
Write-Host " Task 2.1.1: Load & Validate OpenAPI Operations" -ForegroundColor Cyan
Write-Host " Phase 2: Cross-Layer Mapping" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "Repo Root: $RepoRoot" -ForegroundColor White
Write-Host ""

# Load and execute task
$taskScript = Join-Path $PSScriptRoot "analysis" "task-2.1.1-load-validate-openapi-operations.ps1"
if (Test-Path $taskScript) {
    . $taskScript
    $result = Invoke-Task211LoadValidateOpenAPIOperations -RepoRoot $RepoRoot
    
    if ($result) {
        Write-Host ""
        Write-Host "==================================================" -ForegroundColor Green
        Write-Host " ✅ Task 2.1.1 Completed Successfully" -ForegroundColor Green
        Write-Host "==================================================" -ForegroundColor Green
        Write-Host ""
        exit 0
    } else {
        Write-Host ""
        Write-Host "==================================================" -ForegroundColor Red
        Write-Host " ❌ Task 2.1.1 Failed" -ForegroundColor Red
        Write-Host "==================================================" -ForegroundColor Red
        Write-Host ""
        exit 1
    }
} else {
    Write-Host "❌ Task script not found: $taskScript" -ForegroundColor Red
    exit 1
}
