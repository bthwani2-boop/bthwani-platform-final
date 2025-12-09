#!/usr/bin/env pwsh
<#
    RUN_FULL_ACTIVATION.ps1
    تشغيل كامل للأوركسترا لتحديث Mode وتنشيط جميع المكونات
#>

Write-Host ""
Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  تشغيل كامل للأوركسترا" -ForegroundColor Cyan
Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$repoRoot = $PWD
$orchestratorPath = Join-Path $repoRoot "scripts\orchestrator\universal-agent-orchestrator.ps1"

if (-not (Test-Path $orchestratorPath)) {
    Write-Host "❌ Orchestrator script not found at: $orchestratorPath" -ForegroundColor Red
    exit 1
}

Write-Host "سيتم تشغيل:" -ForegroundColor Yellow
Write-Host "  • Rule 0 (Repo State Assessment & Mode Selection)" -ForegroundColor White
Write-Host "  • Global Guards (Rule G.1)" -ForegroundColor White
Write-Host "  • Self-Healing Pre-Check" -ForegroundColor White
Write-Host "  • Full-Root Deep Analysis" -ForegroundColor White
Write-Host "  • Layer-by-Layer Analysis" -ForegroundColor White
Write-Host "  • جميع المكونات والضوابط" -ForegroundColor White
Write-Host ""
Write-Host "الوضع: ANALYZE ONLY (لا تعديلات على الكود)" -ForegroundColor Green
Write-Host ""

$confirm = Read-Host "متابعة؟ (y/N)"
if ($confirm -ne "y" -and $confirm -ne "Y") {
    Write-Host "تم الإلغاء." -ForegroundColor Yellow
    exit 0
}

Write-Host ""
Write-Host "بدء التشغيل..." -ForegroundColor Cyan
Write-Host ""

try {
    Push-Location $repoRoot
    & pwsh $orchestratorPath -Task "full-analysis" -Mode "analyze"
    $exitCode = $LASTEXITCODE
    Pop-Location
    
    Write-Host ""
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
    if ($exitCode -eq 0) {
        Write-Host "  ✅ اكتمل التشغيل بنجاح!" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️  اكتمل التشغيل مع أخطاء (Exit Code: $exitCode)" -ForegroundColor Yellow
    }
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "الآن جرب:" -ForegroundColor Cyan
    Write-Host "  ORC  (لعرض الحالة المحدثة)" -ForegroundColor White
    Write-Host ""
    
    exit $exitCode
} catch {
    Write-Host "❌ خطأ في التشغيل: $_" -ForegroundColor Red
    Pop-Location -ErrorAction SilentlyContinue
    exit 1
}
