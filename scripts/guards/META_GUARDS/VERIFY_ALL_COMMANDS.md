# أوامر التحقق الشاملة والعميقة 100%

## Comprehensive Verification Commands (100% Deep & Accurate)

---

## الطريقة السريعة (سكربت واحد شامل):

```powershell
powershell -ExecutionPolicy Bypass -File guards/META_GUARDS/COMPREHENSIVE_VERIFY.ps1
```

---

## الأوامر اليدوية (واحداً تلو الآخر):

### 1. فحص Prettier (التنسيق)

```powershell
npx prettier --check guards/META_GUARDS/**/*.ts
```

**إذا كان هناك أخطاء:**

```powershell
npx prettier --write guards/META_GUARDS/**/*.ts
```

---

### 2. فحص ESLint (جودة الكود)

```powershell
npx eslint guards/META_GUARDS/*.ts --max-warnings=0
```

**للحصول على تفاصيل:**

```powershell
npx eslint guards/META_GUARDS/*.ts --max-warnings=0 --format stylish
```

---

### 3. فحص TypeScript (الأنواع - تجاهل node_modules)

```powershell
npx tsc --noEmit guards/META_GUARDS/guard-guards-coverage.ts guards/META_GUARDS/guard-guards-duplication.ts guards/META_GUARDS/guard-guards-health.ts guards/META_GUARDS/guard-guards-inventory.ts guards/META_GUARDS/guard-guards-registry.ts guards/META_GUARDS/guard-code-quality.ts guards/META_GUARDS/guard-integration-complete.ts guards/META_GUARDS/guard-platform-completeness.ts guards/META_GUARDS/run_meta_guards.ts 2>&1 | Select-String -Pattern "guards/META_GUARDS" -Context 0,2
```

---

### 4. إحصائيات الحراس التفصيلية

```powershell
$csv = Import-Csv guards/GUARDS_INVENTORY.csv; $total = $csv.Count; $active = ($csv | Where-Object {$_.status -eq 'active' -or $_.status -eq 'enforced'}).Count; $pending = ($csv | Where-Object {$_.status -eq 'pending'}).Count; $disabled = ($csv | Where-Object {$_.status -eq 'disabled' -or $_.status -eq 'deprecated'}).Count; $critical = ($csv | Where-Object {$_.critical -eq 'true' -or $_.critical -eq 'True'}).Count; $percentage = [math]::Round(($active / $total) * 100, 2); Write-Host "Total: $total | Active: $active | Pending: $pending | Disabled: $disabled | Critical: $critical | Rate: $percentage%"
```

---

### 5. فحص الحراس الحرجة (Critical Guards)

```powershell
$critical = Get-Content guards/CRITICAL_GUARDS.json | ConvertFrom-Json; $csv = Import-Csv guards/GUARDS_INVENTORY.csv; foreach ($g in $critical.critical_guards) { $found = $csv | Where-Object {$_.guard_id -eq $g}; if ($found) { $s = $found.status; if ($s -eq 'active' -or $s -eq 'enforced') { Write-Host "✓ $g : $s" -ForegroundColor Green } else { Write-Host "✗ $g : $s (should be active)" -ForegroundColor Red } } else { Write-Host "✗ $g : NOT FOUND in inventory" -ForegroundColor Red } }
```

---

### 6. فحص التزامن مع Registry

```powershell
npx tsx guards/META_GUARDS/guard-guards-registry.ts
```

**للتحقق من النتيجة فقط:**

```powershell
$result = npx tsx guards/META_GUARDS/guard-guards-registry.ts 2>&1 | ConvertFrom-Json; if ($result.summary.errors -eq 0) { Write-Host "✓ Registry synchronized" -ForegroundColor Green } else { Write-Host "✗ Registry sync issues: $($result.summary.errors) errors" -ForegroundColor Red }
```

---

### 7. فحص التغطية (Coverage)

```powershell
npx tsx guards/META_GUARDS/guard-guards-coverage.ts
```

**للتحقق من النتيجة فقط:**

```powershell
$result = npx tsx guards/META_GUARDS/guard-guards-coverage.ts 2>&1 | ConvertFrom-Json; if ($result.summary.errors -eq 0) { Write-Host "✓ Coverage check passed" -ForegroundColor Green } else { Write-Host "✗ Coverage issues: $($result.summary.errors) errors" -ForegroundColor Red; $result.issues | Where-Object {$_.severity -match 'error'} | ForEach-Object { Write-Host "  - $($_.problem)" -ForegroundColor Red } }
```

---

### 8. فحص السجل (Inventory)

```powershell
npx tsx guards/META_GUARDS/guard-guards-inventory.ts
```

**للتحقق من النتيجة فقط:**

```powershell
$result = npx tsx guards/META_GUARDS/guard-guards-inventory.ts 2>&1 | ConvertFrom-Json; Write-Host "Errors: $($result.summary.errors) | Warnings: $($result.summary.warnings)"
```

---

### 9. فحص الصحة (Health)

```powershell
npx tsx guards/META_GUARDS/guard-guards-health.ts
```

---

### 10. فحص التكرار (Duplication)

```powershell
npx tsx guards/META_GUARDS/guard-guards-duplication.ts
```

---

### 11. تشغيل جميع حراس حكام

```powershell
npx tsx guards/META_GUARDS/run_meta_guards.ts
```

**للتحقق من النتيجة:**

```powershell
$results = npx tsx guards/META_GUARDS/run_meta_guards.ts 2>&1 | ConvertFrom-Json; $totalErrors = ($results | Measure-Object -Property summary.errors -Sum).Sum; if ($totalErrors -eq 0) { Write-Host "✓ All meta guards passed" -ForegroundColor Green } else { Write-Host "✗ Total errors: $totalErrors" -ForegroundColor Red }
```

---

### 12. حالة Git

```powershell
git status --short guards/META_GUARDS/
```

**ملخص التغييرات:**

```powershell
git diff --stat guards/META_GUARDS/
```

**لرؤية التغييرات التفصيلية:**

```powershell
git diff guards/META_GUARDS/
```

---

### 13. التحقق من الملفات المطلوبة

```powershell
$files = @("guards/GUARDS_INVENTORY.csv", "guards/CRITICAL_GUARDS.json", "registry/GUARDS_REGISTRY.json", "guards/META_GUARDS/guard-guards-coverage.ts", "guards/META_GUARDS/guard-guards-duplication.ts", "guards/META_GUARDS/guard-guards-health.ts", "guards/META_GUARDS/guard-guards-inventory.ts", "guards/META_GUARDS/guard-guards-registry.ts", "guards/META_GUARDS/run_meta_guards.ts"); foreach ($f in $files) { if (Test-Path $f) { Write-Host "✓ $f" -ForegroundColor Green } else { Write-Host "✗ $f (missing)" -ForegroundColor Red } }
```

---

### 14. التحقق من اتباع الآلية الإرشادية

**التحقق من أن جميع الحراس في Inventory تتبع naming convention:**

```powershell
$csv = Import-Csv guards/GUARDS_INVENTORY.csv; $invalid = $csv | Where-Object {-not $_.guard_id.StartsWith("G-")}; if ($invalid.Count -eq 0) { Write-Host "✓ All guards follow G-XXX naming" -ForegroundColor Green } else { Write-Host "✗ Invalid names: $($invalid.guard_id -join ', ')" -ForegroundColor Red }
```

**التحقق من الحقول المطلوبة:**

```powershell
$csv = Import-Csv guards/GUARDS_INVENTORY.csv; $required = @('guard_id','name','category','priority','status','layer','scope'); $missing = @(); foreach ($g in $csv) { foreach ($f in $required) { if (-not $g.$f -or $g.$f -eq '') { $missing += "$($g.guard_id).$f" } } }; if ($missing.Count -eq 0) { Write-Host "✓ All guards have required fields" -ForegroundColor Green } else { Write-Host "✗ Missing fields: $($missing.Count)" -ForegroundColor Red }
```

**التحقق من صحة قيم status:**

```powershell
$csv = Import-Csv guards/GUARDS_INVENTORY.csv; $valid = @('active','deprecated','disabled','pending','enforced'); $invalid = $csv | Where-Object {$_.status -and $valid -notcontains $_.status.ToLower()}; if ($invalid.Count -eq 0) { Write-Host "✓ All guards have valid status" -ForegroundColor Green } else { Write-Host "✗ Invalid status: $($invalid.guard_id -join ', ')" -ForegroundColor Red }
```

---

## النتيجة المتوقعة

### ✅ فحص ناجح:

- Prettier: `All matched files use Prettier code style!`
- ESLint: `0 errors, 0 warnings`
- TypeScript: لا أخطاء في ملفات guards/META_GUARDS/
- Coverage: `"errors": 0`
- Registry: `"errors": 0`
- Inventory: `"errors": 0`
- جميع الحراس الحرجة موجودة ومفعلة
- نسبة التفعيل ≥95%

### 📊 الإحصائيات المتوقعة:

- **المجموع الكلي:** ~262 حارس
- **المفعلة (active/enforced):** ~257 حارس
- **في الانتظار (pending):** ~5 حراس
- **المعطلة (disabled/deprecated):** ~0 حراس
- **الحراس الحرجة:** ~13 حارس
- **نسبة التفعيل:** ~98%

---

## ملاحظات مهمة

1. **أخطاء node_modules**: أخطاء `@types/eslint` في `node_modules` يمكن تجاهلها - ليست في كودنا
2. **التشفير**: تأكد من `git config core.autocrlf false` و `git config core.eol lf`
3. **المكتبات**: تأكد من وجود `tsx` مثبت: `pnpm add -D tsx`

---

**تاريخ الإنشاء:** 2025-01-XX  
**آخر تحديث:** 2025-01-XX
