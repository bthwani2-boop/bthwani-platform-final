#!/usr/bin/env pwsh
<#
    run-ssot-artifacts-discovery.ps1
    SSOT Artifacts Discovery - Batch 1.4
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
Write-Host " SSOT Artifacts Discovery - Batch 1.4" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "Repo Root: $RepoRoot" -ForegroundColor White
Write-Host ""

# تحميل السكريبت
$scriptPath = Join-Path $PSScriptRoot "analysis" "ssot-artifacts-discovery.ps1"
if (-not (Test-Path $scriptPath)) {
    Write-Host "ERROR: Script not found: $scriptPath" -ForegroundColor Red
    exit 1
}

. $scriptPath

# تنفيذ الاكتشاف
try {
    $result = Invoke-SSOTArtifactsDiscovery -RepoRoot $RepoRoot
    
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host " ✅ Batch 1.4: SSOT Artifacts Discovery Completed" -ForegroundColor Green
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Reports generated:" -ForegroundColor Yellow
    Write-Host "  - traceability-index.json" -ForegroundColor White
    Write-Host "  - screens-catalog-index.json" -ForegroundColor White
    Write-Host "  - master-files-index.json" -ForegroundColor White
    Write-Host "  - runtime-vars-index.json" -ForegroundColor White
    Write-Host ""
    exit 0
} catch {
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host " ❌ Discovery Failed" -ForegroundColor Red
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host "Error: $_" -ForegroundColor Red
    Write-Host ""
    exit 1
}
