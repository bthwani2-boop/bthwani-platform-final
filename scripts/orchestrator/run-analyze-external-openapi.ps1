#!/usr/bin/env pwsh
<#
    run-analyze-external-openapi.ps1
    تحليل مصدر OpenAPI الخارجي
#>

param(
    [Parameter(Mandatory = $false)]
    [string]$SourcePath,
    
    [Parameter(Mandatory = $false)]
    [string]$OutputPath
)

# اكتشاف جذر الريبو
$RepoRoot = $PSScriptRoot
while ($RepoRoot -and $RepoRoot -ne (Split-Path $RepoRoot)) {
    $hasGit = Test-Path (Join-Path $RepoRoot ".git")
    $hasPackageJson = Test-Path (Join-Path $RepoRoot "package.json")
    if ($hasGit -or $hasPackageJson) {
        break
    }
    $RepoRoot = Split-Path $RepoRoot
}

if (-not $SourcePath) {
    $SourcePath = Join-Path $RepoRoot "ىىىىىىىىىىىىىىىىىىىىىىىىىىى"
}

if (-not $OutputPath) {
    $OutputPath = Join-Path $RepoRoot "registry" "orchestrator" "reports"
}

Set-Location $RepoRoot

Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host " External OpenAPI Source Analysis" -ForegroundColor Cyan
Write-Host " تحليل مصدر OpenAPI الخارجي" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "Source: $SourcePath" -ForegroundColor White
Write-Host "Output: $OutputPath" -ForegroundColor White
Write-Host ""

# تحميل السكريبت
$scriptPath = Join-Path $PSScriptRoot "analysis" "analyze-external-openapi-source.ps1"
if (-not (Test-Path $scriptPath)) {
    Write-Host "ERROR: Script not found: $scriptPath" -ForegroundColor Red
    exit 1
}

. $scriptPath

# تنفيذ التحليل
try {
    $result = Invoke-AnalyzeExternalOpenAPISource -SourcePath $SourcePath -OutputPath $OutputPath
    
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host " ✅ Analysis Completed" -ForegroundColor Green
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Report saved to:" -ForegroundColor Yellow
    Write-Host "  $OutputPath\external-openapi-analysis.json" -ForegroundColor White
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
