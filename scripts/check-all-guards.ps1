$ErrorActionPreference = "Stop"

Write-Host "=== [GUARD] Running all main guards ===" -ForegroundColor Cyan

# scripts/ directory
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
# repo root = parent of scripts
$repoRoot = Split-Path -Parent $scriptDir
Set-Location $repoRoot

function Invoke-Guard {
    param(
        [string]$Label,
        [ScriptBlock]$Action
    )

    Write-Host ""
    Write-Host "------------------------------------------------------------"
    Write-Host "[GUARD] $Label"
    Write-Host "------------------------------------------------------------"

    & $Action
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Guard failed: $Label" -ForegroundColor Red
        exit 1
    } else {
        Write-Host "✅ Guard passed: $Label" -ForegroundColor Green
    }
}

Invoke-Guard "Lock files" {
    & "$scriptDir\guard-lock-files.ps1"
}

Invoke-Guard "package.json versions" {
    & "$scriptDir\check-versions.ps1"
}

Invoke-Guard "SSOT package versions" {
    & "$scriptDir\check-ssot-package-versions.ps1"
}

Invoke-Guard "Routes parity (pnpm run check:parity)" {
    pnpm run check:parity
}

# ===== حارس Legacy dirs (نسخة واحدة فقط) =====
Write-Host "------------------------------------------------------------"
Write-Host "[GUARD] Legacy dirs (analyze + policy)" -ForegroundColor Yellow
Write-Host "------------------------------------------------------------"

powershell -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot "guard-legacy-dirs.ps1")
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Guard FAILED: Legacy dirs (exit code = $LASTEXITCODE)" -ForegroundColor Red
    exit $LASTEXITCODE
} else {
    Write-Host "✅ Guard passed: Legacy dirs" -ForegroundColor Green
}

Write-Host ""
Write-Host "✅ All guards passed." -ForegroundColor Green
exit 0
