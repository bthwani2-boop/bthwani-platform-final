#!/usr/bin/env pwsh
<#
    run-consolidate-to-ssot.ps1
    Consolidate Discoveries to SSOT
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
Write-Host " Consolidate Discoveries to SSOT" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "Repo Root: $RepoRoot" -ForegroundColor White
Write-Host ""

# تحميل السكريبت
$scriptPath = Join-Path $PSScriptRoot "analysis" "consolidate-to-ssot.ps1"
if (-not (Test-Path $scriptPath)) {
    Write-Host "ERROR: Script not found: $scriptPath" -ForegroundColor Red
    exit 1
}

. $scriptPath

# تنفيذ الدمج
try {
    $result = Invoke-ConsolidateToSSOT -RepoRoot $RepoRoot
    
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host " ✅ Consolidation Completed" -ForegroundColor Green
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Master SSOT Updated:" -ForegroundColor Yellow
    Write-Host "  - Master_OPERATIONS_UNIVERSE.csv" -ForegroundColor White
    Write-Host ""
    Write-Host "Summary:" -ForegroundColor Yellow
    Write-Host "  - Total: $($result.totalOperations)" -ForegroundColor White
    Write-Host "  - New: $($result.newOperations)" -ForegroundColor Green
    Write-Host "  - Updated: $($result.updatedOperations)" -ForegroundColor Yellow
    Write-Host ""
    exit 0
} catch {
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host " ❌ Consolidation Failed" -ForegroundColor Red
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host "Error: $_" -ForegroundColor Red
    Write-Host ""
    exit 1
}
