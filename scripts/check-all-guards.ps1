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

# ===== حارس البنية - يستخدم config/STRUCT_REPO_TREE_TARGET.json =====
Invoke-Guard "Repository Structure (config/STRUCT_REPO_TREE_TARGET.json)" {
    & "$scriptDir\guards\repo-structure-guard.ps1"
}

# ===== حارس العقود - يقرأ من contracts/** =====
Invoke-Guard "Contracts Integrity (contracts/**)" {
    & "$scriptDir\guards\contracts-integrity-guard.js"
}

# ===== حارس Legacy - يبحث خارج legacy فقط =====
Invoke-Guard "Legacy Files (outside legacy/)" {
    & "$scriptDir\guards\legacy-files-guard.js"
}

# ===== حارس جديد - عدم إضافة Master_* جديد خارج contracts/** =====
Invoke-Guard "Master Files Location (no Master_* outside contracts/)" {
    & "$scriptDir\guards\master-files-location-guard.ps1"
}

# ===== حارس جديد - عدم وجود IA_MAP خارج المسارات المسموحة =====
Invoke-Guard "IA_MAP Files Location (only in allowed paths)" {
    & "$scriptDir\guards\ia-map-location-guard.ps1"
}

Write-Host ""
Write-Host "✅ All guards passed." -ForegroundColor Green
exit 0
