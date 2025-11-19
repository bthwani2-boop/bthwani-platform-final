# أوامر التحقق النهائية للحراس (Meta Guards)

قم بتنفيذ هذه الأوامر في Terminal للتحقق من صحة الكود والتغييرات.

---

## طريقة التنفيذ السريعة

### PowerShell:
```powershell
powershell -ExecutionPolicy Bypass -File guards/META_GUARDS/VERIFY_COMMANDS.ps1
```

أو قم بتنفيذ الأوامر يدوياً:

---

## 1. فحص Prettier (التنسيق)

```powershell
npx prettier --check guards/META_GUARDS/**/*.ts
```

**إذا كان هناك أخطاء:**
```powershell
npx prettier --write guards/META_GUARDS/**/*.ts
```

---

## 2. فحص ESLint

```powershell
npx eslint guards/META_GUARDS/*.ts --max-warnings=0
```

---

## 3. فحص TypeScript

```powershell
npx tsc --noEmit guards/META_GUARDS/guard-guards-coverage.ts guards/META_GUARDS/guard-guards-duplication.ts guards/META_GUARDS/guard-guards-health.ts guards/META_GUARDS/guard-guards-inventory.ts guards/META_GUARDS/guard-guards-registry.ts guards/META_GUARDS/guard-code-quality.ts guards/META_GUARDS/guard-integration-complete.ts guards/META_GUARDS/guard-platform-completeness.ts guards/META_GUARDS/run_meta_guards.ts
```

---

## 4. إحصائيات الحراس

```powershell
$csv = Import-Csv guards/GUARDS_INVENTORY.csv
$total = $csv.Count
$active = ($csv | Where-Object {$_.status -eq 'active' -or $_.status -eq 'enforced'}).Count
$pending = ($csv | Where-Object {$_.status -eq 'pending'}).Count
$disabled = ($csv | Where-Object {$_.status -eq 'disabled' -or $_.status -eq 'deprecated'}).Count
$percentage = [math]::Round(($active / $total) * 100, 2)
Write-Host "Total: $total | Active: $active | Pending: $pending | Disabled: $disabled | Rate: $percentage%"
```

---

## 5. حالة Git

```powershell
git status --short guards/META_GUARDS/
```

**لمعرفة التغييرات التفصيلية:**
```powershell
git diff guards/META_GUARDS/
```

**ملخص التغييرات:**
```powershell
git diff --stat guards/META_GUARDS/
```

---

## 6. اختبار تشغيل الحراس (اختياري)

### اختبار حارس واحد:
```powershell
npx tsx guards/META_GUARDS/guard-guards-coverage.ts
```

### تشغيل جميع حراس حكام:
```powershell
npx tsx guards/META_GUARDS/run_meta_guards.ts
```

---

## 7. التحقق من التزامن مع Registry

```powershell
# التحقق من وجود ملف Registry
Test-Path registry/GUARDS_REGISTRY.json
```

```powershell
# التحقق من وجود ملف Critical Guards
Test-Path guards/CRITICAL_GUARDS.json
```

---

## 8. فحص جميع ملفات TypeScript في المشروع (اختياري)

```powershell
npx tsc --noEmit
```

---

## 9. فحص جميع ملفات Prettier في المشروع (اختياري)

```powershell
npx prettier --check "**/*.ts" "**/*.tsx"
```

---

## النتيجة المتوقعة

✅ **جميع الفحوصات يجب أن تمر بنجاح:**
- Prettier: `All matched files use Prettier code style!`
- ESLint: `0 errors, 0 warnings`
- TypeScript: لا توجد أخطاء
- Git: ملفات معدلة في `guards/META_GUARDS/`

---

## إحصائيات متوقعة

- **المجموع الكلي:** ~262 حارس
- **المفعلة (active/enforced):** ~257 حارس  
- **في الانتظار (pending):** ~5 حراس
- **المعطلة (disabled/deprecated):** ~0 حراس
- **نسبة التفعيل:** ~98%

---

## ملاحظات

1. تأكد من وجود `node_modules` (قم بتشغيل `pnpm install` إذا لزم الأمر)
2. تأكد من وجود `tsx` مثبت: `pnpm add -D tsx`
3. تأكد من إعدادات Git: `git config core.autocrlf false` و `git config core.eol lf`

