#!/usr/bin/env pwsh
<#
    VERIFY_EXTRACTION.ps1
    أمر فحص نجاح استخراج الشاشات والـ Traceability
    Run: .\VERIFY_EXTRACTION.ps1
#>

# تحديد جذر المستودع
$RepoRoot = $PSScriptRoot
while ($RepoRoot -and $RepoRoot -ne (Split-Path $RepoRoot)) {
    $hasGit = Test-Path (Join-Path $RepoRoot ".git")
    if ($hasGit) { break }
    $RepoRoot = Split-Path $RepoRoot
}

Set-Location $RepoRoot

# تحميل سكربت التحقق
$scriptPath = Join-Path $RepoRoot "scripts" "orchestrator" "analysis" "verify-extraction.ps1"
if (-not (Test-Path $scriptPath)) {
    Write-Host "ERROR: Verification script not found: $scriptPath" -ForegroundColor Red
    exit 1
}

. $scriptPath
