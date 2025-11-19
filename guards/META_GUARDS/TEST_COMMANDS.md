# أوامر اختبار حراس حكام (Meta Guards)

## 📋 نظرة عامة
هذا الملف يحتوي على جميع أوامر الاختبار لحراس حكام بعد إصلاحات الفحص الدقيق 100%.

---

## 🔍 1. اختبارات TypeScript (التحقق من الأخطاء)

### فحص جميع الملفات بدون أخطاء:
```powershell
# فحص TypeScript لجميع ملفات حراس حكام
npx tsc --noEmit guards/META_GUARDS/*.ts
```

### فحص ملف محدد:
```powershell
# فحص ملف واحد
npx tsc --noEmit guards/META_GUARDS/guard-guards-coverage.ts
npx tsc --noEmit guards/META_GUARDS/guard-guards-registry.ts
npx tsc --noEmit guards/META_GUARDS/guard-guards-duplication.ts
npx tsc --noEmit guards/META_GUARDS/guard-guards-inventory.ts
npx tsc --noEmit guards/META_GUARDS/guard-guards-health.ts
```

---

## 🧪 2. اختبارات تشغيل الحراس الفردية

### اختبار G-GUARDS-COVERAGE:
```powershell
# استخدام npm script
npm run guards:coverage

# أو مباشرة
npx tsx guards/META_GUARDS/guard-guards-coverage.ts

# حفظ النتيجة في ملف
npx tsx guards/META_GUARDS/guard-guards-coverage.ts | Out-File -FilePath "reports/guards-coverage-result.json" -Encoding utf8
```

### اختبار G-GUARDS-REGISTRY:
```powershell
# استخدام npm script
npm run guards:registry

# أو مباشرة
npx tsx guards/META_GUARDS/guard-guards-registry.ts

# حفظ النتيجة
npx tsx guards/META_GUARDS/guard-guards-registry.ts | Out-File -FilePath "reports/guards-registry-result.json" -Encoding utf8
```

### اختبار G-GUARDS-DUPLICATION:
```powershell
# استخدام npm script
npm run guards:duplication

# أو مباشرة
npx tsx guards/META_GUARDS/guard-guards-duplication.ts

# حفظ النتيجة
npx tsx guards/META_GUARDS/guard-guards-duplication.ts | Out-File -FilePath "reports/guards-duplication-result.json" -Encoding utf8
```

### اختبار G-GUARDS-HEALTH:
```powershell
# استخدام npm script
npm run guards:health

# أو مباشرة
npx tsx guards/META_GUARDS/guard-guards-health.ts

# حفظ النتيجة
npx tsx guards/META_GUARDS/guard-guards-health.ts | Out-File -FilePath "reports/guards-health-result.json" -Encoding utf8
```

### اختبار G-GUARDS-INVENTORY:
```powershell
# استخدام npm script
npm run guards:inventory

# أو مباشرة
npx tsx guards/META_GUARDS/guard-guards-inventory.ts

# حفظ النتيجة
npx tsx guards/META_GUARDS/guard-guards-inventory.ts | Out-File -FilePath "reports/guards-inventory-result.json" -Encoding utf8
```

---

## 🚀 3. اختبار تشغيل جميع حراس حكام

### تشغيل جميع الحراس:
```powershell
# استخدام npm script
npm run guards:meta

# أو مباشرة
npx tsx guards/META_GUARDS/run_meta_guards.ts

# حفظ النتيجة في ملف
npx tsx guards/META_GUARDS/run_meta_guards.ts | Out-File -FilePath "reports/all-meta-guards-result.json" -Encoding utf8
```

### تشغيل مع عرض تفصيلي:
```powershell
# عرض JSON بشكل منسق
npx tsx guards/META_GUARDS/run_meta_guards.ts | ConvertFrom-Json | ConvertTo-Json -Depth 10
```

---

## 🔬 4. اختبارات معالجة الأخطاء

### اختبار قراءة ملف CSV غير موجود:
```powershell
# نقل الملف مؤقتاً
$originalPath = "guards/GUARDS_INVENTORY.csv"
$backupPath = "guards/GUARDS_INVENTORY.csv.backup"
Move-Item -Path $originalPath -Destination $backupPath

# تشغيل الحارس (يجب أن يعيد [] بدون أخطاء)
npx tsx guards/META_GUARDS/guard-guards-coverage.ts

# إعادة الملف
Move-Item -Path $backupPath -Destination $originalPath
```

### اختبار قراءة JSON غير صحيح:
```powershell
# إنشاء ملف JSON غير صحيح مؤقتاً
$registryPath = "registry/GUARDS_REGISTRY.json"
$backupPath = "registry/GUARDS_REGISTRY.json.backup"
Copy-Item -Path $registryPath -Destination $backupPath

# كتابة JSON غير صحيح
'{ invalid json }' | Out-File -FilePath $registryPath -Encoding utf8

# تشغيل الحارس (يجب أن يعيد null بدون crash)
npx tsx guards/META_GUARDS/guard-guards-registry.ts

# إعادة الملف الأصلي
Move-Item -Path $backupPath -Destination $registryPath -Force
```

### اختبار CSV فارغ:
```powershell
# إنشاء CSV فارغ مؤقتاً
$inventoryPath = "guards/GUARDS_INVENTORY.csv"
$backupPath = "guards/GUARDS_INVENTORY.csv.backup"
Copy-Item -Path $inventoryPath -Destination $backupPath

# كتابة CSV فارغ
'' | Out-File -FilePath $inventoryPath -Encoding utf8

# تشغيل الحارس (يجب أن يعيد [] بدون أخطاء)
npx tsx guards/META_GUARDS/guard-guards-coverage.ts

# إعادة الملف الأصلي
Move-Item -Path $backupPath -Destination $inventoryPath -Force
```

---

## 📊 5. اختبارات الأداء والوقت

### قياس وقت التنفيذ:
```powershell
# قياس وقت تنفيذ حارس واحد
Measure-Command { npx tsx guards/META_GUARDS/guard-guards-coverage.ts }

# قياس وقت تنفيذ جميع الحراس
Measure-Command { npx tsx guards/META_GUARDS/run_meta_guards.ts }
```

---

## ✅ 6. اختبارات التحقق من النتائج

### التحقق من وجود errors:
```powershell
# تشغيل والتحقق من وجود errors
$result = npx tsx guards/META_GUARDS/run_meta_guards.ts | ConvertFrom-Json
$totalErrors = ($result | ForEach-Object { $_.summary.errors } | Measure-Object -Sum).Sum

if ($totalErrors -gt 0) {
    Write-Host "❌ يوجد $totalErrors أخطاء" -ForegroundColor Red
    exit 1
} else {
    Write-Host "✅ لا توجد أخطاء" -ForegroundColor Green
    exit 0
}
```

### عرض ملخص النتائج:
```powershell
# عرض ملخص لجميع الحراس
$result = npx tsx guards/META_GUARDS/run_meta_guards.ts | ConvertFrom-Json

Write-Host "`n📊 ملخص نتائج حراس حكام:`n" -ForegroundColor Cyan
foreach ($guard in $result) {
    Write-Host "  $($guard.guard_id):" -ForegroundColor Yellow
    Write-Host "    - إجمالي المشاكل: $($guard.summary.total)"
    Write-Host "    - الأخطاء: $($guard.summary.errors)"
    Write-Host "    - التحذيرات: $($guard.summary.warnings)"
    Write-Host "    - وقت التنفيذ: $($guard.execution_time_ms)ms`n"
}
```

---

## 🧹 7. اختبارات تنظيف البيانات

### التحقق من عدم وجود حراس بدون guard_id:
```powershell
# قراءة CSV والتحقق
$csv = Import-Csv -Path "guards/GUARDS_INVENTORY.csv"
$emptyGuards = $csv | Where-Object { [string]::IsNullOrWhiteSpace($_.guard_id) }

if ($emptyGuards) {
    Write-Host "❌ يوجد حراس بدون guard_id" -ForegroundColor Red
    $emptyGuards | Format-Table
} else {
    Write-Host "✅ جميع الحراس لها guard_id" -ForegroundColor Green
}
```

---

## 🔄 8. اختبارات التكامل

### تشغيل جميع الحراس مع run_all_guards:
```powershell
# تشغيل جميع الحراس (بما في ذلك حراس حكام)
npm run guards:run

# أو مباشرة
npx tsx scripts/guards/run_all_guards.ts
```

---

## 📝 9. اختبارات سريعة (Quick Tests)

### اختبار سريع لجميع الحراس:
```powershell
# اختبار سريع - تشغيل جميع الحراس مع عرض ملخص فقط
$results = @()
$guards = @(
    "guard-guards-coverage",
    "guard-guards-registry",
    "guard-guards-duplication",
    "guard-guards-inventory",
    "guard-guards-health"
)

foreach ($guard in $guards) {
    Write-Host "Testing $guard..." -ForegroundColor Cyan
    $output = npx tsx "guards/META_GUARDS/$guard.ts" 2>&1
    $json = $output | ConvertFrom-Json
    $results += [PSCustomObject]@{
        Guard = $guard
        Errors = $json.summary.errors
        Warnings = $json.summary.warnings
        Time = "$($json.execution_time_ms)ms"
    }
}

$results | Format-Table -AutoSize
```

---

## 🎯 10. اختبارات CI/CD (للتحقق من الجاهزية)

### اختبار كامل للـ CI:
```powershell
# سكربت اختبار كامل
$exitCode = 0

Write-Host "🔍 بدء اختبارات حراس حكام...`n" -ForegroundColor Cyan

# 1. فحص TypeScript
Write-Host "1. فحص TypeScript..." -ForegroundColor Yellow
npx tsc --noEmit guards/META_GUARDS/*.ts
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ فشل فحص TypeScript" -ForegroundColor Red
    $exitCode = 1
} else {
    Write-Host "✅ نجح فحص TypeScript`n" -ForegroundColor Green
}

# 2. تشغيل جميع الحراس
Write-Host "2. تشغيل جميع الحراس..." -ForegroundColor Yellow
$result = npx tsx guards/META_GUARDS/run_meta_guards.ts | ConvertFrom-Json
$totalErrors = ($result | ForEach-Object { $_.summary.errors } | Measure-Object -Sum).Sum

if ($totalErrors -gt 0) {
    Write-Host "❌ يوجد $totalErrors أخطاء`n" -ForegroundColor Red
    $exitCode = 1
} else {
    Write-Host "✅ لا توجد أخطاء`n" -ForegroundColor Green
}

# 3. عرض الملخص
Write-Host "📊 الملخص النهائي:" -ForegroundColor Cyan
$result | ForEach-Object {
    Write-Host "  $($_.guard_id): $($_.summary.errors) errors, $($_.summary.warnings) warnings"
}

exit $exitCode
```

---

## 📌 ملاحظات مهمة

1. **قبل التشغيل**: تأكد من وجود الملفات المطلوبة:
   - `guards/GUARDS_INVENTORY.csv`
   - `guards/CRITICAL_GUARDS.json` (اختياري)
   - `registry/GUARDS_REGISTRY.json` (اختياري)

2. **في حالة الأخطاء**: تحقق من:
   - وجود `tsx` مثبت: `npm install -g tsx` أو `pnpm add -D tsx`
   - وجود جميع dependencies في `package.json`

3. **حفظ النتائج**: استخدم `Out-File` مع `-Encoding utf8` للحفاظ على الترميز الصحيح

4. **التحقق من النتائج**: استخدم `ConvertFrom-Json` لتحليل JSON في PowerShell

---

## 🚀 أوامر سريعة للنسخ واللصق

```powershell
# اختبار سريع شامل
npx tsc --noEmit guards/META_GUARDS/*.ts && npm run guards:meta
```

```powershell
# اختبار مع حفظ النتائج
npm run guards:meta | Out-File -FilePath "reports/meta-guards-$(Get-Date -Format 'yyyy-MM-dd-HHmmss').json" -Encoding utf8
```

```powershell
# اختبار جميع الحراس الفردية
npm run guards:coverage; npm run guards:registry; npm run guards:duplication; npm run guards:health; npm run guards:inventory
```

---

**آخر تحديث**: 2025-01-XX
**المسؤول**: فريق الحوكمة والأمان

