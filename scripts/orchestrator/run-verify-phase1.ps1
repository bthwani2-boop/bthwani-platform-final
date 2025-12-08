#!/usr/bin/env pwsh
<#
    run-verify-phase1.ps1
    Phase 1 Completion Verification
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
Write-Host " Phase 1 Completion Verification" -ForegroundColor Cyan
Write-Host " فحص شامل للتأكد من تنفيذ Phase 1 بدقة 100%" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "Repo Root: $RepoRoot" -ForegroundColor White
Write-Host ""

# تحميل السكريبت
$scriptPath = Join-Path $PSScriptRoot "analysis" "verify-phase1-completion.ps1"
if (-not (Test-Path $scriptPath)) {
    Write-Host "ERROR: Script not found: $scriptPath" -ForegroundColor Red
    exit 1
}

. $scriptPath

# تنفيذ الفحص
try {
    $result = Invoke-VerifyPhase1Completion -RepoRoot $RepoRoot
    
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor $(if ($result.overall.allCriteriaMet) { "Green" } else { "Yellow" })
    if ($result.overall.allCriteriaMet) {
        Write-Host " ✅ Phase 1: 100% Complete" -ForegroundColor Green
        Write-Host " All batches and tasks completed successfully" -ForegroundColor Green
    } else {
        Write-Host " ⚠️  Phase 1: Incomplete" -ForegroundColor Yellow
        Write-Host " Some tasks are missing or have errors" -ForegroundColor Yellow
    }
    Write-Host "==================================================" -ForegroundColor $(if ($result.overall.allCriteriaMet) { "Green" } else { "Yellow" })
    Write-Host ""
    Write-Host "Report saved:" -ForegroundColor Yellow
    Write-Host "  - phase1-verification.json" -ForegroundColor White
    Write-Host ""
    
    if (-not $result.overall.allCriteriaMet) {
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
