#!/usr/bin/env pwsh
<#
    run-manual-verify-batch1.2.ps1
    Manual Verification for Batch 1.2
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
Write-Host " Manual Verification: Batch 1.2" -ForegroundColor Cyan
Write-Host " فحص يدوي شامل للتأكد من اكتشاف جميع controllers" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "Repo Root: $RepoRoot" -ForegroundColor White
Write-Host ""

# تحميل السكريبت
$scriptPath = Join-Path $PSScriptRoot "analysis" "manual-verify-batch1.2.ps1"
if (-not (Test-Path $scriptPath)) {
    Write-Host "ERROR: Script not found: $scriptPath" -ForegroundColor Red
    exit 1
}

. $scriptPath

# تنفيذ الفحص
try {
    $result = Invoke-ManualVerifyBatch12 -RepoRoot $RepoRoot
    
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor $(if ($result.missingControllers.Count -eq 0) { "Green" } else { "Yellow" })
    if ($result.missingControllers.Count -eq 0) {
        Write-Host " ✅ Verification Passed" -ForegroundColor Green
        Write-Host " All controllers are discovered!" -ForegroundColor Green
    } else {
        Write-Host " ⚠️  Verification Found Issues" -ForegroundColor Yellow
        Write-Host " $($result.missingControllers.Count) controllers are missing from discovery report" -ForegroundColor Yellow
    }
    Write-Host "==================================================" -ForegroundColor $(if ($result.missingControllers.Count -eq 0) { "Green" } else { "Yellow" })
    Write-Host ""
    Write-Host "Report saved:" -ForegroundColor Yellow
    Write-Host "  - batch1.2-manual-verification.json" -ForegroundColor White
    Write-Host ""
    
    if ($result.missingControllers.Count -gt 0) {
        Write-Host "Recommendation: Re-run backend-controllers-discovery.ps1" -ForegroundColor Yellow
        Write-Host ""
        exit 1
    }
    
    exit 0
} catch {
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host " ❌ Verification Failed" -ForegroundColor Red
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host "Error: $_" -ForegroundColor Red
    Write-Host ""
    exit 1
}
