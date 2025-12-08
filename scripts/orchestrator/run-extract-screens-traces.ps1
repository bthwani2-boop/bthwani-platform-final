#!/usr/bin/env pwsh
<#
    run-extract-screens-traces.ps1
    استخراج الشاشات والـ Traceability من المصدر الخارجي
#>

param(
    [Parameter(Mandatory = $false)]
    [string]$ExternalSourcePath
)

# تحديد جذر المستودع
$RepoRoot = $PSScriptRoot
while ($RepoRoot -and $RepoRoot -ne (Split-Path $RepoRoot)) {
    $hasGit = Test-Path (Join-Path $RepoRoot ".git")
    if ($hasGit) { break }
    $RepoRoot = Split-Path $RepoRoot
}

if (-not $ExternalSourcePath) {
    $ExternalSourcePath = Join-Path $RepoRoot "bthwani-platform-semi-organized" "bthwani-platform-semi-organized"
}

Set-Location $RepoRoot

Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host " External Screens & Traceability Extraction" -ForegroundColor Cyan
Write-Host " استخراج الشاشات والـ Traceability" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "Repo Root: $RepoRoot" -ForegroundColor White
Write-Host "External Source: $ExternalSourcePath" -ForegroundColor White
Write-Host ""

# تحميل السكريبت
$scriptPath = Join-Path $PSScriptRoot "analysis" "extract-screens-traces.ps1"
if (-not (Test-Path $scriptPath)) {
    Write-Host "ERROR: Script not found: $scriptPath" -ForegroundColor Red
    exit 1
}

. $scriptPath

# تحديد مسارات المخرجات
$outputDir = Join-Path $RepoRoot "registry" "orchestrator" "extracted"
New-Item -ItemType Directory -Force -Path $outputDir | Out-Null

$outputJson = Join-Path $outputDir "screens_traces_full.json"
$outputCsv = Join-Path $outputDir "screens_traces_full.csv"

# تنفيذ الاستخراج
try {
    $result = Invoke-ExternalScreensTraceExtraction `
        -RepoRoot $RepoRoot `
        -ExternalSourcePath $ExternalSourcePath `
        -IncludeApps @("APP-USER", "APP-PARTNER", "APP-CAPTAIN", "APP-FIELD") `
        -IncludeWeb @("web", "webapp", "partner-portal", "website") `
        -IncludeDashboards @("DASH-OPS", "DASH-FINANCE", "DASH-HR", "DASH-ADMIN", "DASH-SSOT", "DASH-FLEET", "DASH-BI", "DASH-MKT", "DASH-SEC", "DASH-PARTNER") `
        -ExtractScreens $true `
        -ExtractTraceability $true `
        -ExtractTraces $true `
        -OutputJson $outputJson `
        -OutputCsv $outputCsv `
        -Verbose:$true
    
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host " ✅ Extraction Completed Successfully" -ForegroundColor Green
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Output files:" -ForegroundColor Yellow
    Write-Host "  - JSON: $outputJson" -ForegroundColor White
    Write-Host "  - CSV: $outputCsv" -ForegroundColor White
    Write-Host ""
    
    exit 0
} catch {
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host " ❌ Extraction Failed" -ForegroundColor Red
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host "Error: $_" -ForegroundColor Red
    Write-Host ""
    exit 1
}
