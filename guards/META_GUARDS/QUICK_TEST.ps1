# Quick Test Script for Meta Guards
# استخدم: .\guards\META_GUARDS\QUICK_TEST.ps1

Write-Host "`n🔍 اختبار حراس حكام - فحص دقيق 100%`n" -ForegroundColor Cyan

$exitCode = 0

# 1. فحص TypeScript
Write-Host "1️⃣  فحص TypeScript..." -ForegroundColor Yellow
$tsFiles = Get-ChildItem -Path "guards\META_GUARDS\*.ts" -File | ForEach-Object { $_.FullName }
if ($tsFiles.Count -gt 0) {
    npx tsc --noEmit $tsFiles
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ فشل فحص TypeScript`n" -ForegroundColor Red
        $exitCode = 1
    } else {
        Write-Host "✅ نجح فحص TypeScript`n" -ForegroundColor Green
    }
} else {
    Write-Host "⚠️  لم يتم العثور على ملفات TypeScript`n" -ForegroundColor Yellow
}

# 2. اختبار G-GUARDS-COVERAGE
Write-Host "2️⃣  اختبار G-GUARDS-COVERAGE..." -ForegroundColor Yellow
$coverageOutput = npx tsx guards/META_GUARDS/guard-guards-coverage.ts 2>&1 | Out-String
$coverageJson = ($coverageOutput | Select-String -Pattern '\{[\s\S]*\}' | Select-Object -Last 1).Matches.Value
if ($coverageJson) {
    $coverage = $coverageJson | ConvertFrom-Json
    if ($coverage.summary.errors -gt 0) {
        Write-Host "  ❌ $($coverage.summary.errors) أخطاء" -ForegroundColor Red
        $exitCode = 1
    } else {
        Write-Host "  ✅ نجح ($($coverage.summary.total) مشاكل، $($coverage.execution_time_ms)ms)" -ForegroundColor Green
    }
} else {
    Write-Host "  ❌ فشل في قراءة النتيجة" -ForegroundColor Red
    $exitCode = 1
}

# 3. اختبار G-GUARDS-REGISTRY
Write-Host "3️⃣  اختبار G-GUARDS-REGISTRY..." -ForegroundColor Yellow
$registryOutput = npx tsx guards/META_GUARDS/guard-guards-registry.ts 2>&1 | Out-String
$registryJson = ($registryOutput | Select-String -Pattern '\{[\s\S]*\}' | Select-Object -Last 1).Matches.Value
if ($registryJson) {
    $registry = $registryJson | ConvertFrom-Json
    if ($registry.summary.errors -gt 0) {
        Write-Host "  ❌ $($registry.summary.errors) أخطاء" -ForegroundColor Red
        $exitCode = 1
    } else {
        Write-Host "  ✅ نجح ($($registry.summary.total) مشاكل، $($registry.execution_time_ms)ms)" -ForegroundColor Green
    }
} else {
    Write-Host "  ❌ فشل في قراءة النتيجة" -ForegroundColor Red
    $exitCode = 1
}

# 4. اختبار G-GUARDS-DUPLICATION
Write-Host "4️⃣  اختبار G-GUARDS-DUPLICATION..." -ForegroundColor Yellow
$duplicationOutput = npx tsx guards/META_GUARDS/guard-guards-duplication.ts 2>&1 | Out-String
$duplicationJson = ($duplicationOutput | Select-String -Pattern '\{[\s\S]*\}' | Select-Object -Last 1).Matches.Value
if ($duplicationJson) {
    $duplication = $duplicationJson | ConvertFrom-Json
    if ($duplication.summary.errors -gt 0) {
        Write-Host "  ❌ $($duplication.summary.errors) أخطاء" -ForegroundColor Red
        $exitCode = 1
    } else {
        Write-Host "  ✅ نجح ($($duplication.summary.total) مشاكل، $($duplication.execution_time_ms)ms)" -ForegroundColor Green
    }
} else {
    Write-Host "  ❌ فشل في قراءة النتيجة" -ForegroundColor Red
    $exitCode = 1
}

# 5. اختبار G-GUARDS-HEALTH
Write-Host "5️⃣  اختبار G-GUARDS-HEALTH..." -ForegroundColor Yellow
$healthOutput = npx tsx guards/META_GUARDS/guard-guards-health.ts 2>&1 | Out-String
$healthJson = ($healthOutput | Select-String -Pattern '\{[\s\S]*\}' | Select-Object -Last 1).Matches.Value
if ($healthJson) {
    $health = $healthJson | ConvertFrom-Json
    if ($health.summary.errors -gt 0) {
        Write-Host "  ❌ $($health.summary.errors) أخطاء" -ForegroundColor Red
        $exitCode = 1
    } else {
        Write-Host "  ✅ نجح ($($health.summary.total) مشاكل، $($health.execution_time_ms)ms)" -ForegroundColor Green
    }
} else {
    Write-Host "  ❌ فشل في قراءة النتيجة" -ForegroundColor Red
    $exitCode = 1
}

# 6. اختبار G-GUARDS-INVENTORY
Write-Host "6️⃣  اختبار G-GUARDS-INVENTORY..." -ForegroundColor Yellow
$inventoryOutput = npx tsx guards/META_GUARDS/guard-guards-inventory.ts 2>&1 | Out-String
$inventoryJson = ($inventoryOutput | Select-String -Pattern '\{[\s\S]*\}' | Select-Object -Last 1).Matches.Value
if ($inventoryJson) {
    $inventory = $inventoryJson | ConvertFrom-Json
    if ($inventory.summary.errors -gt 0) {
        Write-Host "  ❌ $($inventory.summary.errors) أخطاء" -ForegroundColor Red
        $exitCode = 1
    } else {
        Write-Host "  ✅ نجح ($($inventory.summary.total) مشاكل، $($inventory.execution_time_ms)ms)" -ForegroundColor Green
    }
} else {
    Write-Host "  ❌ فشل في قراءة النتيجة" -ForegroundColor Red
    $exitCode = 1
}

# 7. تشغيل جميع حراس حكام
Write-Host "`n7️⃣  تشغيل جميع حراس حكام..." -ForegroundColor Yellow
$allOutput = npx tsx guards/META_GUARDS/run_meta_guards.ts 2>&1 | Out-String
# استخراج JSON من المخرجات (ابحث عن أول [ أو {)
$jsonMatch = $allOutput | Select-String -Pattern '\[[\s\S]*\]' | Select-Object -First 1
if ($jsonMatch) {
    $jsonText = $jsonMatch.Matches.Value
    try {
        $allResults = $jsonText | ConvertFrom-Json
        if ($allResults) {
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
                if ($_ -and $_.summary) {
                    $status = if ($_.summary.errors -eq 0) { "✅" } else { "❌" }
                    Write-Host "  $status $($_.guard_id): $($_.summary.errors) errors, $($_.summary.warnings) warnings, $($_.execution_time_ms)ms"
                }
            }
        } else {
            Write-Host "  ❌ فشل في قراءة النتائج" -ForegroundColor Red
            $exitCode = 1
        }
    } catch {
        Write-Host "  ❌ خطأ في تحليل JSON: $_" -ForegroundColor Red
        Write-Host "  📄 آخر 10 سطور من المخرجات:" -ForegroundColor Yellow
        $allOutput -split "`n" | Select-Object -Last 10 | ForEach-Object { Write-Host "    $_" }
        $exitCode = 1
    }
} else {
    Write-Host "  ❌ لم يتم العثور على JSON في المخرجات" -ForegroundColor Red
    Write-Host "  📄 آخر 10 سطور من المخرجات:" -ForegroundColor Yellow
    $allOutput -split "`n" | Select-Object -Last 10 | ForEach-Object { Write-Host "    $_" }
    $exitCode = 1
}

Write-Host "`n"

if ($exitCode -eq 0) {
    Write-Host "✅ جميع الاختبارات نجحت!" -ForegroundColor Green
} else {
    Write-Host "❌ بعض الاختبارات فشلت" -ForegroundColor Red
}

exit $exitCode
