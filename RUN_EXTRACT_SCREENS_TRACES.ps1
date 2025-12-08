#!/usr/bin/env pwsh
<#
    RUN_EXTRACT_SCREENS_TRACES.ps1
    أمر تشغيل استخراج الشاشات والـ Traceability
    Run: .\RUN_EXTRACT_SCREENS_TRACES.ps1
#>

# تحديد جذر المستودع
$RepoRoot = $PSScriptRoot
while ($RepoRoot -and $RepoRoot -ne (Split-Path $RepoRoot)) {
    $hasGit = Test-Path (Join-Path $RepoRoot ".git")
    if ($hasGit) { break }
    $RepoRoot = Split-Path $RepoRoot
}

Set-Location $RepoRoot

Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host " External Screens & Traceability Extraction" -ForegroundColor Cyan
Write-Host " استخراج الشاشات والـ Traceability" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

# تحميل السكريبت
$scriptPath = Join-Path $RepoRoot "scripts" "orchestrator" "analysis" "extract-screens-traces.ps1"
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

$externalSource = Join-Path $RepoRoot "bthwani-platform-semi-organized" "bthwani-platform-semi-organized"

Write-Host "Repo Root: $RepoRoot" -ForegroundColor White
Write-Host "External Source: $externalSource" -ForegroundColor White
Write-Host "Output JSON: $outputJson" -ForegroundColor White
Write-Host "Output CSV: $outputCsv" -ForegroundColor White
Write-Host ""

# تنفيذ الاستخراج
try {
    $result = Invoke-ExternalScreensTraceExtraction `
        -RepoRoot $RepoRoot `
        -ExternalSourcePath $externalSource `
        -IncludeApps @("APP-USER", "APP-PARTNER", "APP-CAPTAIN", "APP-FIELD") `
        -IncludeWeb @("web", "webapp", "partner-portal", "website") `
        -IncludeDashboards @("DASH-OPS", "DASH-FINANCE", "DASH-HR", "DASH-ADMIN", "DASH-SSOT", "DASH-FLEET", "DASH-BI", "DASH-MKT", "DASH-SEC", "DASH-PARTNER") `
        -ExtractScreens `
        -ExtractTraceability `
        -ExtractTraces `
        -OutputJson $outputJson `
        -OutputCsv $outputCsv `
        -Verbose
    
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host " ✅ Extraction Completed Successfully" -ForegroundColor Green
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Output files:" -ForegroundColor Yellow
    Write-Host "  - JSON: $outputJson" -ForegroundColor White
    Write-Host "  - CSV: $outputCsv" -ForegroundColor White
    Write-Host ""
    Write-Host "Next step: Run verification script" -ForegroundColor Cyan
    Write-Host "  .\VERIFY_EXTRACTION.ps1" -ForegroundColor White
    Write-Host ""
    
    exit 0
} catch {
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host " ❌ Extraction Failed" -ForegroundColor Red
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host "Error: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "Stack Trace:" -ForegroundColor Yellow
    Write-Host $_.ScriptStackTrace -ForegroundColor Gray
    Write-Host ""
    exit 1
}
