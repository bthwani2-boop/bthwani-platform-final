# حراس حكام (Meta Guards)

**تاريخ الإنشاء:** 2025-01-XX  
**الحالة:** حراس خاصة لإدارة الحراس الأخرى  
**النطاق:** جميع الحراس في المنصة

---

## 📋 نظرة عامة

حراس حكام هي حراس خاصة تدير الحراس الأخرى. تقوم بـ:

1. **مراقبة صحة الحراس** - كشف الحراس المعطلة أو البطيئة
2. **كشف التكرار** - كشف الحراس المكررة أو المتداخلة
3. **التحقق من التغطية** - التأكد من تغطية 100% لجميع الحراس المطلوبة
4. **التحقق من السجل** - التأكد من تسجيل جميع الحراس في GUARDS_INVENTORY.csv
5. **التحقق من التزامن** - التأكد من تطابق GUARDS_INVENTORY.csv مع GUARDS_REGISTRY.json

---

## 🎯 الحراس المتوفرة

### 1. G-GUARDS-COVERAGE

**الدور:** التأكد من تغطية 100% لجميع الحراس المطلوبة

**الهدف:** ضمان عدم وجود حراس مفقودة

**الملف:** `guard-guards-coverage.ts`

**الفحوصات:**
- مقارنة `GUARDS_INVENTORY.csv` مع `GUARDS_REGISTRY.json`
- التحقق من وجود جميع الحراس الحرجة
- التحقق من تغطية جميع الفئات

---

### 2. G-GUARDS-DUPLICATION

**الدور:** كشف الحراس المكررة أو المتداخلة

**الهدف:** تقليل عدد الحراس مع الحفاظ على التغطية

**الملف:** `guard-guards-duplication.ts`

**الفحوصات:**
- كشف الحراس التي تفحص نفس الشيء
- كشف الحراس المتداخلة
- اقتراح دمج الحراس المكررة

---

### 3. G-GUARDS-HEALTH

**الدور:** مراقبة صحة الحراس وأدائها

**الهدف:** كشف الحراس المعطلة أو البطيئة

**الملف:** `guard-guards-health.ts`

**الفحوصات:**
- قياس وقت تنفيذ كل حارس
- كشف الحراس التي تفشل باستمرار
- كشف الحراس التي لا تنتج أي نتائج

---

### 4. G-GUARDS-INVENTORY

**الدور:** التأكد من تسجيل جميع الحراس في GUARDS_INVENTORY.csv

**الهدف:** ضمان السجل الكامل

**الملف:** `guard-guards-inventory.ts`

**الفحوصات:**
- التحقق من وجود جميع الحراس في GUARDS_INVENTORY.csv
- التحقق من صحة البيانات
- التحقق من الحقول المطلوبة

---

### 5. G-GUARDS-REGISTRY

**الدور:** التأكد من تطابق GUARDS_INVENTORY.csv مع GUARDS_REGISTRY.json

**الهدف:** ضمان التزامن بين السجلات

**الملف:** `guard-guards-registry.ts`

**الفحوصات:**
- مقارنة GUARDS_INVENTORY.csv مع GUARDS_REGISTRY.json
- كشف التناقضات
- اقتراح التصحيحات

---

## 🚀 الاستخدام

### تشغيل حراس حكام

```bash
# تشغيل جميع حراس حكام
pnpm tsx guards/META_GUARDS/run_meta_guards.ts

# تشغيل حارس محدد
pnpm tsx guards/META_GUARDS/guard-guards-coverage.ts
```

### التكامل مع run_all_guards

```typescript
// scripts/guards/run_all_guards.ts
import { runMetaGuards } from '../../guards/META_GUARDS/run_meta_guards';

// تشغيل حراس حكام في النهاية
const metaResults = await runMetaGuards();
```

---

## 📊 التقارير

التقارير تُحفظ في `guards/REPORTS/`:

- `guards-health-report.json` - تقرير صحة الحراس
- `guards-coverage-report.json` - تقرير التغطية
- `guards-duplication-report.json` - تقرير التكرار

---

## 🔗 المراجع

- **`docs/guards/GUARDS_GUIDE.md`** - الدليل الإرشادي الشامل
- **`guards/GUARDS_INVENTORY.csv`** - سجل الحراس
- **`registry/GUARDS_REGISTRY.json`** - سجل الحراس في Registry

---

**آخر تحديث:** 2025-01-XX  
**المسؤول:** فريق الحوكمة والأمان

