#!/usr/bin/env pwsh
<#
    FIX_ORC_NOW.ps1
    الحل النهائي لمشكلة ORC - Reactivate و FullAnalysis
#>

Write-Host ""
Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  FIX ORC COMMAND - الحل النهائي" -ForegroundColor Cyan
Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Step 1: Remove old function
Write-Host "[1/4] إزالة الـ function القديمة من الذاكرة..." -ForegroundColor Yellow
Remove-Item Function:ORC -ErrorAction SilentlyContinue
Remove-Item Alias:ORC -ErrorAction SilentlyContinue
Write-Host "✅ تمت الإزالة" -ForegroundColor Green
Write-Host ""

# Step 2: Update profile
Write-Host "[2/4] تحديث الـ Profile..." -ForegroundColor Yellow
$updateScript = Join-Path $PSScriptRoot "update-orc-profile.ps1"
if (Test-Path $updateScript) {
    & $updateScript 2>&1 | Out-Null
    Write-Host "✅ تم التحديث" -ForegroundColor Green
} else {
    Write-Host "❌ ملف update-orc-profile.ps1 غير موجود!" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Step 3: Reload profile
Write-Host "[3/4] إعادة تحميل الـ Profile..." -ForegroundColor Yellow
try {
    . $PROFILE 2>&1 | Out-Null
    Write-Host "✅ تم التحميل" -ForegroundColor Green
} catch {
    Write-Host "⚠️  تحذير: $($_.Exception.Message)" -ForegroundColor Yellow
}
Write-Host ""

# Step 4: Verify
Write-Host "[4/4] التحقق من ORC function..." -ForegroundColor Yellow
$orcCmd = Get-Command ORC -ErrorAction SilentlyContinue
if ($orcCmd) {
    $hasReactivate = $orcCmd.Parameters.ContainsKey('Reactivate')
    $hasFullAnalysis = $orcCmd.Parameters.ContainsKey('FullAnalysis')
    
    Write-Host ""
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host "  النتيجة" -ForegroundColor Cyan
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host ""
    
    if ($hasReactivate -and $hasFullAnalysis) {
        Write-Host "✅ نجح! جميع الأوامر متاحة الآن:" -ForegroundColor Green
        Write-Host ""
        Write-Host "  ORC                 - عرض الحالة (Status)" -ForegroundColor White
        Write-Host "  ORC -FullAnalysis   - عرض الحالة + اقتراح Full Analysis" -ForegroundColor White
        Write-Host "  ORC -Reactivate     - إعادة التنشيط الكاملة" -ForegroundColor White
        Write-Host ""
        Write-Host "🎉 جرب الآن:" -ForegroundColor Green
        Write-Host "   ORC" -ForegroundColor Yellow
        Write-Host "   ORC -FullAnalysis" -ForegroundColor Yellow
        Write-Host "   ORC -Reactivate" -ForegroundColor Yellow
        Write-Host ""
    } else {
        Write-Host "⚠️  بعض المعاملات لا تزال مفقودة:" -ForegroundColor Yellow
        if (-not $hasReactivate) {
            Write-Host "  ❌ -Reactivate" -ForegroundColor Red
        }
        if (-not $hasFullAnalysis) {
            Write-Host "  ❌ -FullAnalysis" -ForegroundColor Red
        }
        Write-Host ""
        Write-Host "الحل:" -ForegroundColor Yellow
        Write-Host "  1. أغلق التيرمنال الحالي" -ForegroundColor White
        Write-Host "  2. افتح تيرمنال جديد" -ForegroundColor White
        Write-Host "  3. جرب: ORC -Reactivate" -ForegroundColor White
        Write-Host ""
    }
} else {
    Write-Host "❌ ORC function غير موجود!" -ForegroundColor Red
    Write-Host ""
    Write-Host "الحل:" -ForegroundColor Yellow
    Write-Host "  pwsh scripts/orchestrator/setup-orc-command.ps1" -ForegroundColor White
    Write-Host "  . `$PROFILE" -ForegroundColor White
    Write-Host ""
}
