#!/usr/bin/env pwsh
<#
    verify-orc.ps1
    التحقق من حالة ORC function
#>

Write-Host ""
Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  التحقق من ORC Function" -ForegroundColor Cyan
Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$orc = Get-Command ORC -ErrorAction SilentlyContinue

if (-not $orc) {
    Write-Host "❌ ORC function غير موجودة!" -ForegroundColor Red
    Write-Host ""
    Write-Host "الحل:" -ForegroundColor Yellow
    Write-Host "  . `$PROFILE" -ForegroundColor White
    Write-Host ""
    exit 1
}

Write-Host "✅ ORC function محملة" -ForegroundColor Green
Write-Host ""

Write-Host "المعاملات المتاحة:" -ForegroundColor Cyan
$orc.Parameters.Keys | ForEach-Object {
    Write-Host "  - $_" -ForegroundColor White
}
Write-Host ""

$hasReactivate = $orc.Parameters.ContainsKey('Reactivate')
$hasFullAnalysis = $orc.Parameters.ContainsKey('FullAnalysis')

if ($hasReactivate -and $hasFullAnalysis) {
    Write-Host "✅ جميع المعاملات متاحة!" -ForegroundColor Green
    Write-Host ""
    Write-Host "الأوامر المتاحة:" -ForegroundColor Cyan
    Write-Host "  ORC                 - Status & Pulse View" -ForegroundColor White
    Write-Host "  ORC -FullAnalysis   - Status + Full Analysis suggestion" -ForegroundColor White
    Write-Host "  ORC -Reactivate     - Full Orchestrator Reactivation" -ForegroundColor White
    Write-Host ""
    Write-Host "🎉 كل شيء جاهز!" -ForegroundColor Green
} else {
    Write-Host "⚠️  بعض المعاملات مفقودة:" -ForegroundColor Yellow
    if (-not $hasReactivate) {
        Write-Host "  ❌ -Reactivate" -ForegroundColor Red
    }
    if (-not $hasFullAnalysis) {
        Write-Host "  ❌ -FullAnalysis" -ForegroundColor Red
    }
    Write-Host ""
    Write-Host "الحل:" -ForegroundColor Yellow
    Write-Host "  Remove-Item Function:ORC -ErrorAction SilentlyContinue" -ForegroundColor White
    Write-Host "  . `$PROFILE" -ForegroundColor White
}

Write-Host ""
