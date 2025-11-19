# Quick Test Script for Meta Guards
# استخدم: .\guards\META_GUARDS\QUICK_TEST.ps1

Write-Host "`n🔍 اختبار حراس حكام - فحص دقيق 100%`n" -ForegroundColor Cyan

$exitCode = 0

# 1. فحص TypeScript
Write-Host "1️⃣  فحص TypeScript..." -ForegroundColor Yellow
npx tsc --noEmit guards/META_GUARDS/*.ts
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ فشل فحص TypeScript`n" -ForegroundColor Red
    $exitCode = 1
} else {
    Write-Host "✅ نجح فحص TypeScript`n" -ForegroundColor Green
}

# 2. اختبار G-GUARDS-COVERAGE
Write-Host "2️⃣  اختبار G-GUARDS-COVERAGE..." -ForegroundColor Yellow
$coverage = npx tsx guards/META_GUARDS/guard-guards-coverage.ts 2>&1 | ConvertFrom-Json
if ($coverage.summary.errors -gt 0) {
    Write-Host "  ❌ $($coverage.summary.errors) أخطاء" -ForegroundColor Red
    $exitCode = 1
} else {
    Write-Host "  ✅ نجح ($($coverage.summary.total) مشاكل، $($coverage.execution_time_ms)ms)" -ForegroundColor Green
}

# 3. اختبار G-GUARDS-REGISTRY
Write-Host "3️⃣  اختبار G-GUARDS-REGISTRY..." -ForegroundColor Yellow
$registry = npx tsx guards/META_GUARDS/guard-guards-registry.ts 2>&1 | ConvertFrom-Json
if ($registry.summary.errors -gt 0) {
    Write-Host "  ❌ $($registry.summary.errors) أخطاء" -ForegroundColor Red
    $exitCode = 1
} else {
    Write-Host "  ✅ نجح ($($registry.summary.total) مشاكل، $($registry.execution_time_ms)ms)" -ForegroundColor Green
}

# 4. اختبار G-GUARDS-DUPLICATION
Write-Host "4️⃣  اختبار G-GUARDS-DUPLICATION..." -ForegroundColor Yellow
$duplication = npx tsx guards/META_GUARDS/guard-guards-duplication.ts 2>&1 | ConvertFrom-Json
if ($duplication.summary.errors -gt 0) {
    Write-Host "  ❌ $($duplication.summary.errors) أخطاء" -ForegroundColor Red
    $exitCode = 1
} else {
    Write-Host "  ✅ نجح ($($duplication.summary.total) مشاكل، $($duplication.execution_time_ms)ms)" -ForegroundColor Green
}

# 5. اختبار G-GUARDS-HEALTH
Write-Host "5️⃣  اختبار G-GUARDS-HEALTH..." -ForegroundColor Yellow
$health = npx tsx guards/META_GUARDS/guard-guards-health.ts 2>&1 | ConvertFrom-Json
if ($health.summary.errors -gt 0) {
    Write-Host "  ❌ $($health.summary.errors) أخطاء" -ForegroundColor Red
    $exitCode = 1
} else {
    Write-Host "  ✅ نجح ($($health.summary.total) مشاكل، $($health.execution_time_ms)ms)" -ForegroundColor Green
}

# 6. اختبار G-GUARDS-INVENTORY
Write-Host "6️⃣  اختبار G-GUARDS-INVENTORY..." -ForegroundColor Yellow
$inventory = npx tsx guards/META_GUARDS/guard-guards-inventory.ts 2>&1 | ConvertFrom-Json
if ($inventory.summary.errors -gt 0) {
    Write-Host "  ❌ $($inventory.summary.errors) أخطاء" -ForegroundColor Red
    $exitCode = 1
} else {
    Write-Host "  ✅ نجح ($($inventory.summary.total) مشاكل، $($inventory.execution_time_ms)ms)" -ForegroundColor Green
}

# 7. تشغيل جميع حراس حكام
Write-Host "`n7️⃣  تشغيل جميع حراس حكام..." -ForegroundColor Yellow
$allResults = npx tsx guards/META_GUARDS/run_meta_guards.ts 2>&1 | ConvertFrom-Json
$totalErrors = ($allResults | ForEach-Object { $_.summary.errors } | Measure-Object -Sum).Sum
$totalWarnings = ($allResults | ForEach-Object { $_.summary.warnings } | Measure-Object -Sum).Sum

if ($totalErrors -gt 0) {
    Write-Host "  ❌ إجمالي الأخطاء: $totalErrors" -ForegroundColor Red
    $exitCode = 1
} else {
    Write-Host "  ✅ لا توجد أخطاء" -ForegroundColor Green
}
Write-Host "  📊 إجمالي التحذيرات: $totalWarnings`n" -ForegroundColor Cyan

# الملخص النهائي
Write-Host "📊 الملخص النهائي:" -ForegroundColor Cyan
$allResults | ForEach-Object {
    $status = if ($_.summary.errors -eq 0) { "✅" } else { "❌" }
    Write-Host "  $status $($_.guard_id): $($_.summary.errors) errors, $($_.summary.warnings) warnings, $($_.execution_time_ms)ms"
}

Write-Host "`n"

if ($exitCode -eq 0) {
    Write-Host "✅ جميع الاختبارات نجحت!" -ForegroundColor Green
} else {
    Write-Host "❌ بعض الاختبارات فشلت" -ForegroundColor Red
}

exit $exitCode

