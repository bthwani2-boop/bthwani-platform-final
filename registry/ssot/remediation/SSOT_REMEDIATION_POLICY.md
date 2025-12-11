# SSOT Remediation Policy - سياسة إصلاح SSOT

**Version:** 1.0.0  
**Date:** 2025-12-11  
**Status:** ACTIVE

---

## المبدأ الأساسي: Clean Without Loss (No Deletions Ever)

**قاعدة ذهبية:** ممنوع حذف أي صفّ من أي ملف SSOT رئيسي.

كل إصلاح يتم عبر:
- تصحيح القيم/الأعمدة/الأنواع
- توحيد المعرفات IDs
- نقل الصفوف إلى ملفات LEGACY أو TO_BE_REMOVED
- حفظ نسخ ARCHIVE كاملة قبل أي تعديل
- تسجيل كل تعديل في Remediation Log مركزي

---

## 1. No Deletion Rule

### 1.1 القاعدة

**لا يُسمح بحذف أي صف من أي ملف SSOT رئيسي.**

### 1.2 الاستثناءات

لا توجد استثناءات. هذه القاعدة مطلقة.

### 1.3 البدائل

بدلاً من الحذف، استخدم:
- **LEGACY**: للصفوف القديمة/المنتهية
- **TO_BE_REMOVED**: للصفوف التي تبدو خطأ أو زائدة
- **NORMALIZE**: لتوحيد المعرفات والقيم

---

## 2. ARCHIVE Strategy

### 2.1 متى نُنشئ Archive؟

قبل **أي تعديل** على ملف SSOT رئيسي:
- نسخ كامل للملف الأصلي
- حفظ في: `registry/ssot/archive/{timestamp}/`
- Timestamp format: `yyyyMMdd-HHmmss`

### 2.2 محتوى Archive

كل مجلد archive يحتوي:
- نسخة كاملة من الملف الأصلي قبل التعديل
- ملف metadata (اختياري): `archive-metadata.json`

### 2.3 مثال

```
registry/ssot/archive/20251211-143022/
  ├── Master_SCREENS_CATALOG.csv
  ├── Master_OAS_OPERATIONS.csv
  └── archive-metadata.json
```

---

## 3. LEGACY Strategy

### 3.1 متى نستخدم LEGACY؟

الصفوف التي:
- قديمة/منتهية
- تم استبدالها بصفوف أحدث
- لا تزال مهمة للتاريخ/التوثيق

### 3.2 آلية الترحيل

1. نسخ الصف من الملف الرئيسي
2. إضافة إلى: `registry/ssot/legacy/{OriginalFileName}_legacy.csv`
3. تعيين `record_status = "LEGACY"` أو `"LEGACY_CANDIDATE"`
4. إزالة الصف من الملف الرئيسي (بعد النسخ)
5. تسجيل العملية في Remediation Log

### 3.3 بنية ملف LEGACY

- نفس الأعمدة الأصلية
- عمود إضافي: `record_status`
- عمود إضافي: `moved_to_legacy_at` (timestamp)
- عمود إضافي: `legacy_reason` (نص مختصر)

---

## 4. TO_BE_REMOVED Strategy

### 4.1 متى نستخدم TO_BE_REMOVED?

الصفوف التي:
- تبدو خطأ واضحًا
- زائدة أو مكررة بشكل واضح
- لا نريد حذفها نهائيًا (للأمان)

### 4.2 آلية الترحيل

1. نسخ الصف من الملف الرئيسي
2. إضافة إلى: `registry/ssot/to_be_removed/{OriginalFileName}_toberemoved.csv`
3. تعيين `record_status = "TO_BE_REMOVED_CANDIDATE"`
4. إضافة `removal_reason` (نص مختصر)
5. إزالة الصف من الملف الرئيسي (بعد النسخ)
6. تسجيل العملية في Remediation Log

### 4.3 بنية ملف TO_BE_REMOVED

- نفس الأعمدة الأصلية
- عمود إضافي: `record_status`
- عمود إضافي: `removal_reason`
- عمود إضافي: `moved_to_toberemoved_at` (timestamp)

---

## 5. Logging Strategy

### 5.1 Remediation Log

كل عملية نقل/تعديل تُسجَّل في:
- `registry/ssot/remediation/ssot-remediation-log.csv`

### 5.2 حقول Log

| Field | Type | Description |
|-------|------|-------------|
| `timestamp` | ISO 8601 | وقت العملية |
| `file` | String | اسم الملف المستهدف |
| `row_key` | String | معرف الصف (operationId / screen_id / route_key…) |
| `action` | Enum | نوع العملية (MOVED_TO_LEGACY / MOVED_TO_TOBEREMOVED / NORMALIZED / FIXED_SCHEMA / …) |
| `old_values_hash` | String | Hash للقيم القديمة (للتحقق) |
| `new_values_hash` | String | Hash للقيم الجديدة (للتحقق) |
| `reason` | String | سبب العملية |
| `operator` | String | من قام بالعملية (user/system) |
| `batch_id` | String | معرف الدفعة (إن وجد) |

### 5.3 أمثلة Actions

- `MOVED_TO_LEGACY`: نقل إلى LEGACY
- `MOVED_TO_TOBEREMOVED`: نقل إلى TO_BE_REMOVED
- `NORMALIZED`: توحيد المعرفات
- `FIXED_SCHEMA`: إصلاح انتهاك Schema
- `DUPLICATE_RESOLVED`: حل ازدواجية
- `VALUE_CORRECTED`: تصحيح قيمة

---

## 6. الصفوف المتبقية في الملفات الرئيسية

### 6.1 المتطلبات

الصفوف المتبقية داخل ملفات SSOT الرئيسية يجب أن تكون:
- **schema-compliant 100%**
- **بدون critical duplicates**
- **ACTIVE** أو `DUPLICATE_NORMALIZED`

### 6.2 أعمدة إضافية مسموحة

- `record_status`: ACTIVE / DUPLICATE_NORMALIZED / LEGACY / …
- `remediation_note`: ملاحظة عن الإصلاح
- `last_remediated_at`: آخر تاريخ إصلاح

---

## 7. عملية Remediation الكاملة

### 7.1 الخطوات

1. **تحليل**: قراءة التقارير (duplicates, schema-compliance)
2. **تخطيط**: إنشاء Fix Plans (CSV/JSON)
3. **Preview**: توليد Preview (قبل/بعد) بدون تطبيق
4. **مراجعة**: مراجعة يدوية للـ Preview
5. **Archive**: إنشاء نسخة ARCHIVE كاملة
6. **تطبيق**: تطبيق الإصلاحات (في وضع SAFE APPLY)
7. **Logging**: تسجيل كل عملية في Remediation Log
8. **تحقق**: إعادة تشغيل Quality Gates

### 7.2 وضع PREPARE ONLY

في وضع PREPARE ONLY:
- لا يتم تطبيق أي تعديلات
- يتم فقط إنشاء:
  - Fix Plans
  - Previews
  - Documentation

### 7.3 وضع SAFE APPLY

في وضع SAFE APPLY (بعد الموافقة):
- يتم تطبيق التعديلات
- مع ضمان:
  - Archive كامل قبل كل تعديل
  - Logging لكل عملية
  - Rollback capability (من Archive)

---

## 8. بنية المجلدات

```
registry/
  ssot/
    archive/
      {yyyyMMdd-HHmmss}/
        Master_SCREENS_CATALOG.csv
        Master_OAS_OPERATIONS.csv
        ...
        archive-metadata.json
    legacy/
      Master_SCREENS_CATALOG_legacy.csv
      Master_OAS_OPERATIONS_legacy.csv
      ...
    to_be_removed/
      Master_SCREENS_CATALOG_toberemoved.csv
      Master_OAS_OPERATIONS_toberemoved.csv
      ...
    remediation/
      ssot-remediation-log.csv
      ssot-remediation-rules.csv
      ssot-remediation-preview.json
      ssot-remediation-summary.md
      SSOT_REMEDIATION_POLICY.md (هذا الملف)
```

---

## 9. أمثلة عملية

### 9.1 مثال: نقل صف إلى LEGACY

```csv
# في ssot-remediation-log.csv
timestamp,file,row_key,action,old_values_hash,new_values_hash,reason,operator,batch_id
2025-12-11T14:30:22Z,Master_SCREENS_CATALOG.csv,SCREEN-OLD-001,MOVED_TO_LEGACY,abc123...,def456...,Screen replaced by SCREEN-NEW-001,system,batch-20251211-001
```

### 9.2 مثال: إصلاح Schema Violation

```csv
# في ssot-remediation-log.csv
timestamp,file,row_key,action,old_values_hash,new_values_hash,reason,operator,batch_id
2025-12-11T14:30:22Z,Master_OAS_OPERATIONS.csv,OP-001,FIXED_SCHEMA,abc123...,def456...,Fixed empty required field 'method',system,batch-20251211-001
```

---

## 10. التحقق والجودة

### 10.1 قبل أي Remediation

- ✅ Archive كامل موجود
- ✅ Fix Plan مراجع ومُوافق عليه
- ✅ Preview تمت مراجعته

### 10.2 بعد أي Remediation

- ✅ Remediation Log محدث
- ✅ Quality Gates تم إعادة تشغيلها
- ✅ Schema Compliance = 100%
- ✅ Critical Duplicates = 0

---

## 11. Rollback Strategy

### 11.1 متى نستخدم Rollback؟

- عند اكتشاف خطأ في Remediation
- عند فشل Quality Gates بعد Remediation
- عند طلب صريح من Governance

### 11.2 آلية Rollback

1. قراءة آخر Archive
2. استعادة الملف الأصلي من Archive
3. تسجيل Rollback في Remediation Log
4. إعادة تشغيل Quality Gates

---

## 12. التوثيق والشفافية

### 12.1 ملفات مطلوبة

- `SSOT_REMEDIATION_POLICY.md` (هذا الملف)
- `ssot-remediation-rules.csv`
- `ssot-remediation-log.csv`
- `ssot-remediation-summary.md` (بعد كل Remediation)

### 12.2 التقارير

- تقرير قبل Remediation
- تقرير بعد Remediation
- مقارنة Quality Gates (قبل/بعد)

---

**End of SSOT Remediation Policy**

