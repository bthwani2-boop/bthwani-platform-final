#!/usr/bin/env pwsh
<#
    run-verify-extraction.ps1
    التحقق من نجاح استخراج الشاشات والـ Traceability
#>

$RepoRoot = $PSScriptRoot
while ($RepoRoot -and $RepoRoot -ne (Split-Path $RepoRoot)) {
    $hasGit = Test-Path (Join-Path $RepoRoot ".git")
    if ($hasGit) { break }
    $RepoRoot = Split-Path $RepoRoot
}

Set-Location $RepoRoot

$scriptPath = Join-Path $PSScriptRoot "analysis" "verify-extraction.ps1"
if (-not (Test-Path $scriptPath)) {
    Write-Host "ERROR: Script not found: $scriptPath" -ForegroundColor Red
    exit 1
}

. $scriptPath
