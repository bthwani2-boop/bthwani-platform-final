# نظام GUARDS_MODE - تخفيف مؤقت للحُرّاس

## نظرة عامة

نظام `GUARDS_MODE` يسمح بتشغيل حُرّاس الجودة والتغطية في وضع **تقرير فقط** (WARN_ONLY) بدلاً من أن تكون خطوات إلزامية تمنع البناء. هذا مفيد أثناء مرحلة الربط الكامل للمنصة.

## القيم المتاحة

### `warn` (الافتراضي)
- تشغيل الحُرّاس وتوليد التقارير
- **لا تفشل البناء** عند وجود أخطاء
- تُسجّل الأخطاء كتحذيرات فقط
- مفيد أثناء التطوير والربط الكامل

### `enforce`
- تشغيل الحُرّاس بشكل إلزامي
- **تفشل البناء** عند وجود أخطاء
- يجب استخدامها في CI بعد استقرار الربط

### `off`
- تخطي تشغيل الحُرّاس بالكامل
- مفيد للاختبارات السريعة

## الاستخدام

### في PowerShell

```powershell
# وضع warn (الافتراضي)
$env:GUARDS_MODE = "warn"
.\scripts\pre-deployment-validation.ps1

# وضع enforce (إلزامي)
$env:GUARDS_MODE = "enforce"
.\scripts\pre-deployment-validation.ps1

# إيقاف الحُرّاس
$env:GUARDS_MODE = "off"
.\scripts\pre-deployment-validation.ps1
```

### في GitHub Actions

```yaml
- name: Run guards in warn mode
  env:
    GUARDS_MODE: warn
  run: |
    npm run guards:meta
    node scripts/guard_openapi.mjs
    node scripts/guard_routes_parity.mjs
  continue-on-error: true  # مؤقتًا

# لاحقًا بعد استقرار الربط:
- name: Run guards in enforce mode
  env:
    GUARDS_MODE: enforce
  run: |
    npm run guards:meta
    node scripts/guard_openapi.mjs
    node scripts/guard_routes_parity.mjs
  # continue-on-error: false (إزالة السطر)
```

### في سكربتات npm

```bash
# وضع warn
GUARDS_MODE=warn npm run guards:meta

# وضع enforce
GUARDS_MODE=enforce npm run guards:meta
```

## السكربتات المدعومة

### سكربتات JavaScript/TypeScript
- ✅ `scripts/guard_openapi.mjs`
- ✅ `scripts/guard_routes_parity.mjs`
- ✅ `scripts/check-routes-parity.ts`
- ✅ `guards/META_GUARDS/run_meta_guards.ts`

### سكربتات Python
- ✅ `scripts/guard_web_surfaces.py`

### سكربتات PowerShell
- ✅ `scripts/pre-deployment-validation.ps1` (يدعم GUARDS_MODE لجميع الحُرّاس)

## الحُرّاس المشمولة

### حُرّاس Parity/Reporting
- `G-ROUTES-PARITY`: تطابق المسارات بين Backend و Frontend
- `check-routes-parity.ts`: فحص تطابق المسارات
- `guard_routes_parity.mjs`: حارس تطابق المسارات
- `guard_openapi.mjs`: حارس OpenAPI
- `guard_web_surfaces.py`: حارس واجهات الويب

### حُرّاس الجودة/التغطية (Meta Guards)
- `G-PARITY>=0.90`: تغطية Parity
- `G-BAR-A11Y`: إمكانية الوصول
- `G-BAR-RBAC/ABAC`: التحكم في الوصول
- `G-BAR-PERF<=150ms`: الأداء
- `G-CODE-QUALITY`: جودة الكود
- `G-PLATFORM-COMPLETENESS`: اكتمال المنصة
- `G-INTEGRATION-COMPLETE`: اكتمال التكامل

## التوصيات

### أثناء التطوير (الآن)
```powershell
$env:GUARDS_MODE = "warn"
```

### في CI بعد استقرار الربط
```yaml
env:
  GUARDS_MODE: enforce
```

### للاختبارات السريعة
```powershell
$env:GUARDS_MODE = "off"
```

## أمثلة الإخراج

### وضع warn
```
⚠️  OpenAPI Validation Errors:
  - oas/services/dsh/openapi.yaml: Path /api/dls/users does not start with /api/dls
⚠️  Running in WARN mode - errors will not fail the build
✅ OpenAPI validation passed (with warnings)
```

### وضع enforce
```
❌ OpenAPI Validation Errors:
  - oas/services/dsh/openapi.yaml: Path /api/dls/users does not start with /api/dls
Process exited with code 1
```

## ملاحظات

1. **الافتراضي**: `warn` - هذا يضمن عدم فشل البناء أثناء الربط الكامل
2. **الانتقال**: بعد استقرار الربط، غيّر إلى `enforce` في CI فقط
3. **التطوير المحلي**: يمكن استخدام `warn` أو `off` حسب الحاجة
4. **التقارير**: جميع التقارير تُولّد بغض النظر عن الوضع

## التكامل مع pre-deployment-validation.ps1

السكربت `pre-deployment-validation.ps1` يدعم `GUARDS_MODE` تلقائياً:

```powershell
# تشغيل مع وضع warn (الافتراضي)
.\scripts\pre-deployment-validation.ps1

# تشغيل مع وضع enforce
$env:GUARDS_MODE = "enforce"
.\scripts\pre-deployment-validation.ps1

# تخطي الحُرّاس
$env:GUARDS_MODE = "off"
.\scripts\pre-deployment-validation.ps1
```

جميع الحُرّاس في PHASE 8 ستعمل وفقاً لـ `GUARDS_MODE`.

