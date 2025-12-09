#!/usr/bin/env pwsh
<#
    reload-orc-now.ps1
    إعادة تحميل ORC في التيرمنال الحالي
#>

Write-Host ""
Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  إعادة تحميل ORC" -ForegroundColor Cyan
Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Step 1: Remove old function
Write-Host "[1/3] إزالة الـ function القديمة من الذاكرة..." -ForegroundColor Yellow
Remove-Item Function:ORC -ErrorAction SilentlyContinue
Remove-Item Alias:ORC -ErrorAction SilentlyContinue
Write-Host "✅ تمت الإزالة" -ForegroundColor Green
Write-Host ""

# Step 2: Reload profile
Write-Host "[2/3] إعادة تحميل الـ Profile..." -ForegroundColor Yellow
try {
    . $PROFILE
    Write-Host "✅ تم التحميل" -ForegroundColor Green
} catch {
    Write-Host "❌ خطأ في تحميل الـ Profile: $_" -ForegroundColor Red
    Write-Host "السطر: $($_.InvocationInfo.ScriptLineNumber)" -ForegroundColor Yellow
    exit 1
}
Write-Host ""

# Step 3: Verify
Write-Host "[3/3] التحقق من ORC function..." -ForegroundColor Yellow
$orcCmd = Get-Command ORC -ErrorAction SilentlyContinue

if ($orcCmd) {
    $hasReactivate = $orcCmd.Parameters.ContainsKey('Reactivate')
    $hasFullAnalysis = $orcCmd.Parameters.ContainsKey('FullAnalysis')
    
    Write-Host ""
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host "  ✅ النجاح!" -ForegroundColor Green
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "ORC function محملة بنجاح!" -ForegroundColor Green
    Write-Host ""
    Write-Host "المعاملات المتاحة:" -ForegroundColor Cyan
    if ($hasReactivate) {
        Write-Host "  ✅ -Reactivate" -ForegroundColor Green
    } else {
        Write-Host "  ❌ -Reactivate (MISSING)" -ForegroundColor Red
    }
    if ($hasFullAnalysis) {
        Write-Host "  ✅ -FullAnalysis" -ForegroundColor Green
    } else {
        Write-Host "  ❌ -FullAnalysis (MISSING)" -ForegroundColor Red
    }
    Write-Host ""
    
    if ($hasReactivate -and $hasFullAnalysis) {
        Write-Host "🎉 جميع الأوامر جاهزة الآن!" -ForegroundColor Green
        Write-Host ""
        Write-Host "جرب:" -ForegroundColor Cyan
        Write-Host "  ORC                 - Status & Pulse View" -ForegroundColor White
        Write-Host "  ORC -FullAnalysis   - Status + Full Analysis suggestion" -ForegroundColor White
        Write-Host "  ORC -Reactivate     - Full Orchestrator Reactivation" -ForegroundColor White
        Write-Host ""
    } else {
        Write-Host "⚠️  بعض المعاملات مفقودة" -ForegroundColor Yellow
    }
} else {
    Write-Host "❌ ORC function غير موجودة!" -ForegroundColor Red
    Write-Host ""
    Write-Host "الحل:" -ForegroundColor Yellow
    Write-Host "  1. أغلق التيرمنال وافتحه من جديد" -ForegroundColor White
    Write-Host "  2. أو تحقق من الـ Profile: Get-Content `$PROFILE" -ForegroundColor White
}

Write-Host ""
