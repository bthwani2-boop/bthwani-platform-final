# Enrichment Scripts

Scripts لإثراء ملفات Master SSoT بشكل آمن وتلقائي.

## Scripts المتاحة

### 1. deduplicate-screens-catalog.ts
**الغرض:** إزالة التكرارات الضخمة من Master_SCREENS_CATALOG.csv

**Input:** `registry/master-ops/Master_SCREENS_CATALOG.csv` (38,728 سطر)  
**Output:** `registry/master-ops/Master_SCREENS_CATALOG_deduplicated.csv`

**الاستخدام:**
```bash
pnpm tsx scripts/enrich/deduplicate-screens-catalog.ts
```

**ما يفعله:**
- يقرأ جميع الأسطر
- يجمع حسب `ScreenId` (المفتاح)
- لكل مجموعة، يأخذ الصف الأكثر اكتمالاً
- ينتج CSV منقّى بدون تكرارات

---

### 2. enrich-runtime-vars.ts
**الغرض:** استبدال DRAFT_VALUE بقيم حقيقية وتحسين الأوصاف

**Input:** `runtime/RUNTIME_VARS_CATALOG.csv` (636 متغير)  
**Output:** `runtime/RUNTIME_VARS_CATALOG_enriched.csv`

**الاستخدام:**
```bash
pnpm tsx scripts/enrich/enrich-runtime-vars.ts
```

**ما يفعله:**
- يمسح `services/*/src/config/*.ts`
- لكل متغير له `DRAFT_VALUE`:
  - يبحث عن `process.env.VAR_NAME || defaultValue`
  - يستخرج القيمة الافتراضية
- يولّد وصف ذكي من اسم المتغير

---

## Scripts المخططة (لم تُنشأ بعد)

### 3. enrich-traceability-methods.ts
**الغرض:** ملء Method و Path الفارغة في Master_TRACEABILITY

### 4. fill-empty-surfaceids.ts
**الغرض:** ملء SurfaceId الفارغة من SourceFile

### 5. add-documented-operations.ts
**الغرض:** إضافة operations موثقة لكن غير موجودة في Master_OPERATIONS

---

## متطلبات التشغيل

```bash
# تثبيت dependencies إضافية إذا لزم الأمر
pnpm add -D csv-parse csv-stringify glob

# تشغيل script معين
pnpm tsx scripts/enrich/SCRIPT_NAME.ts
```

---

## Workflow آمن

1. **Backup أولاً:**
   ```bash
   mkdir -p registry_backup_$(date +%Y%m%d_%H%M%S)
   cp -r registry/master-ops registry_backup_$(date +%Y%m%d_%H%M%S)/
   ```

2. **تشغيل Script:**
   ```bash
   pnpm tsx scripts/enrich/deduplicate-screens-catalog.ts
   ```

3. **مراجعة النتائج:**
   ```bash
   # Compare original vs enriched
   wc -l registry/master-ops/Master_SCREENS_CATALOG.csv
   wc -l registry/master-ops/Master_SCREENS_CATALOG_deduplicated.csv
   ```

4. **إذا كانت النتائج جيدة، استبدل:**
   ```bash
   cp registry/master-ops/Master_SCREENS_CATALOG.csv registry/master-ops/Master_SCREENS_CATALOG.csv.backup
   mv registry/master-ops/Master_SCREENS_CATALOG_deduplicated.csv registry/master-ops/Master_SCREENS_CATALOG.csv
   ```

5. **تشغيل parity checks:**
   ```bash
   pnpm run build:openapi
   pnpm run check:parity
   ```

---

## ملاحظات مهمة

- ⚠️ **لا تشغل scripts مباشرة على الملفات الأصلية**
- ✅ **دائمًا راجع output files قبل الاستبدال**
- ✅ **احتفظ بـ backup قبل أي استبدال**
- ⚠️ **Scripts تنتج ملفات جديدة بـ suffix (`_deduplicated`, `_enriched`)**





























