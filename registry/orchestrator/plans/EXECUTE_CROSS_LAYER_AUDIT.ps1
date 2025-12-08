#!/usr/bin/env pwsh
<#
    EXECUTE_CROSS_LAYER_AUDIT.ps1
    أمر جاهز للتنفيذ - Cross-Layer Deep Audit
    
    هذا الأمر ينفّذ فحص عميق متعدد الطبقات للكود الحي في منصة BThwani
    وفقًا لخطة CROSS_LAYER_DEEP_AUDIT_EXECUTION_PLAN.md
    
    الاستخدام:
        pwsh registry/orchestrator/plans/EXECUTE_CROSS_LAYER_AUDIT.ps1
#>

# اكتشاف جذر الريبو
$ScriptPath = $PSScriptRoot
$RepoRoot = (Resolve-Path (Join-Path $ScriptPath ".." ".." "..")).Path

Set-Location $RepoRoot

Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host " Cross-Layer Deep Audit - بدء التنفيذ" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "Repo Root: $RepoRoot" -ForegroundColor White
Write-Host "Mode: Analyze Only (no code modifications)" -ForegroundColor White
Write-Host ""

# التحقق من وجود السكريبت
$auditScript = Join-Path $RepoRoot "scripts" "orchestrator" "run-cross-layer-audit.ps1"

if (-not (Test-Path $auditScript)) {
    Write-Host "ERROR: Audit script not found: $auditScript" -ForegroundColor Red
    exit 1
}

# تشغيل الفحص
Write-Host "Starting Cross-Layer Deep Audit..." -ForegroundColor Cyan
Write-Host ""

& pwsh -NoProfile -ExecutionPolicy Bypass -File $auditScript -RepoRoot $RepoRoot

$exitCode = $LASTEXITCODE

if ($exitCode -eq 0) {
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host " ✅ Audit Completed Successfully" -ForegroundColor Green
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next Steps:" -ForegroundColor Yellow
    Write-Host "1. Review reports in: registry/orchestrator/reports/" -ForegroundColor White
    Write-Host "2. Review action plan: registry/orchestrator/plans/CROSS_LAYER_AUDIT_ACTION_PLAN.json" -ForegroundColor White
    Write-Host "3. Review migration plan: registry/orchestrator/plans/CROSS_LAYER_AUDIT_MIGRATION_PLAN.json" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host " ❌ Audit Failed" -ForegroundColor Red
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host "Exit Code: $exitCode" -ForegroundColor Red
    Write-Host ""
}

exit $exitCode
