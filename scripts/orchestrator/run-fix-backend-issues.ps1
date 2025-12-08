#!/usr/bin/env pwsh
<#
    run-fix-backend-issues.ps1
    Fix Backend Endpoints Issues
#>

param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot,
    
    [Parameter(Mandatory = $false)]
    [switch]$FixServiceCode,
    
    [Parameter(Mandatory = $false)]
    [switch]$GenerateOperationIdReport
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
Write-Host " Fix Backend Endpoints Issues" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "Repo Root: $RepoRoot" -ForegroundColor White
Write-Host ""

# تحميل السكريبت
$scriptPath = Join-Path $PSScriptRoot "analysis" "fix-backend-issues.ps1"
if (-not (Test-Path $scriptPath)) {
    Write-Host "ERROR: Script not found: $scriptPath" -ForegroundColor Red
    exit 1
}

. $scriptPath

# تنفيذ الإصلاح
try {
    $result = Invoke-FixBackendIssues -RepoRoot $RepoRoot -FixServiceCode:$FixServiceCode -GenerateOperationIdReport:$GenerateOperationIdReport
    
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host " ✅ Fix Completed" -ForegroundColor Green
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host ""
    
    if ($FixServiceCode) {
        Write-Host "Fixed ServiceCodes: $($result.fixedServiceCodes)" -ForegroundColor White
    }
    
    if ($GenerateOperationIdReport) {
        Write-Host "OperationId Report: Generated" -ForegroundColor White
    }
    
    Write-Host ""
    exit 0
} catch {
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host " ❌ Fix Failed" -ForegroundColor Red
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host "Error: $_" -ForegroundColor Red
    Write-Host ""
    exit 1
}
