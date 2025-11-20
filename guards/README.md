# مجلد الحراس الرئيسي (Guards Directory)

**تاريخ الإنشاء:** 2025-01-XX  
**الحالة:** المجلد الرئيسي لجميع الحراس  
**النطاق:** جميع الحراس في المنصة

---

## 📋 نظرة عامة

هذا المجلد هو **المجلد الرئيسي** الذي يجمع كل الحراس في منصة BThwani. يحتوي على:

1. **حراس حكام (Meta Guards)** - حراس تدير الحراس الأخرى
2. **سجل الحراس (Guards Inventory)** - قائمة بجميع الحراس
3. **الحراس الحرجة (Critical Guards)** - قائمة بالحراس التي لا يمكن تعطيلها
4. **تقارير الحراس (Guards Reports)** - تقارير عن حالة الحراس

---

## 📁 هيكل المجلد

```
guards/
├── README.md (هذا الملف)
├── GUARDS_INVENTORY.csv (سجل جميع الحراس)
├── CRITICAL_GUARDS.json (الحراس الحرجة)
├── META_GUARDS/ (حراس حكام)
│   ├── README.md
│   ├── guard-guards-coverage.ts
│   ├── guard-guards-duplication.ts
│   ├── guard-guards-health.ts
│   ├── guard-guards-inventory.ts
│   ├── guard-guards-registry.ts
│   ├── guard-platform-completeness.ts
│   ├── guard-code-quality.ts
│   ├── guard-integration-complete.ts
│   └── guard-routes-parity.ts ⭐ جديد
├── REPORTS/ (تقارير الحراس)
│   ├── guards-health-report.json
│   ├── guards-coverage-report.json
│   └── guards-duplication-report.json
└── TYPES/ (أنواع الحراس)
    └── guard-issue.types.ts
```

---

## 🎯 حراس حكام (Meta Guards)

حراس حكام هي حراس خاصة تدير الحراس الأخرى:

### 1. G-GUARDS-COVERAGE
**الدور:** التأكد من تغطية 100% لجميع الحراس المطلوبة

**الهدف:** ضمان عدم وجود حراس مفقودة

### 2. G-GUARDS-DUPLICATION
**الدور:** كشف الحراس المكررة أو المتداخلة

**الهدف:** تقليل عدد الحراس مع الحفاظ على التغطية

### 3. G-GUARDS-HEALTH
**الدور:** مراقبة صحة الحراس وأدائها

**الهدف:** كشف الحراس المعطلة أو البطيئة

### 4. G-GUARDS-INVENTORY
**الدور:** التأكد من تسجيل جميع الحراس في GUARDS_INVENTORY.csv

**الهدف:** ضمان السجل الكامل

### 5. G-GUARDS-REGISTRY
**الدور:** التأكد من تطابق GUARDS_INVENTORY.csv مع GUARDS_REGISTRY.json

**الهدف:** ضمان التزامن بين السجلات

### 6. G-PLATFORM-COMPLETENESS
**الدور:** التحقق من اكتمال المنصة (جميع الخدمات)

**الهدف:** ضمان عدم وجود خدمات مفقودة

### 7. G-CODE-QUALITY
**الدور:** التحقق من جودة الكود (TypeScript strict mode, ESLint, Prettier)

**الهدف:** ضمان جودة الكود

### 8. G-INTEGRATION-COMPLETE
**الدور:** التحقق من اكتمال التكامل (خدمة-خدمة والتكاملات الخارجية)

**الهدف:** ضمان اكتمال التكامل

### 9. G-ROUTES-PARITY ⭐ جديد
**الدور:** التحقق من تطابق المسارات بين Backend (OpenAPI) و Frontend (Traceability)

**الهدف:** ضمان تطابق Routes & Traceability

**المرجع:** `traces/DEC_ROUTES_PARITY.md`

---

## 📊 GUARDS_INVENTORY.csv

سجل شامل لجميع الحراس يتضمن:

- `guard_id` - معرف الحارس
- `name` - اسم الحارس
- `category` - الفئة
- `priority` - الأولوية
- `status` - الحالة (active, deprecated, disabled)
- `layer` - الطبقة (local, openapi, ssot, ci)
- `scope` - النطاق
- `owner` - المالك
- `decision_ref` - مرجع القرار
- `auto_activate` - تفعيل تلقائي
- `critical` - حرج

---

## 🔒 CRITICAL_GUARDS.json

قائمة بالحراس الحرجة التي لا يمكن تعطيلها أو حذفها:

```json
{
  "critical_guards": [
    "G-LEDGER-INVARIANTS",
    "G-IDEMPOTENCY",
    "G-WEBHOOK-HMAC",
    "G-PRIVACY-EXPORT",
    "G-NO-SECRETS",
    "G-RBAC",
    "G-ABAC",
    "G-STEPUP-GUARD"
  ]
}
```

---

## 🚀 الاستخدام

### تشغيل جميع الحراس

```bash
# تشغيل جميع الحراس
pnpm tsx scripts/guards/run_all_guards.ts

# تشغيل حراس حكام فقط
pnpm tsx guards/META_GUARDS/run_meta_guards.ts
```

### إضافة حارس جديد

1. أضف الحارس إلى `GUARDS_INVENTORY.csv`
2. أضف الحارس إلى `scripts/guards/run_all_guards.ts`
3. شغّل حراس حكام للتحقق

### تعطيل حارس

1. غيّر `status` إلى `deprecated` أو `disabled` في `GUARDS_INVENTORY.csv`
2. أزل استدعاء الحارس من `run_all_guards.ts`
3. شغّل حراس حكام للتحقق

---

## 📚 المراجع

- **`docs/guards/`** - التوثيق الشامل للحراس
- **`scripts/guards/`** - سكربتات الحراس
- **`registry/GUARDS_REGISTRY.json`** - سجل الحراس في Registry
- **`docs/guards/GUARDS_GUIDE.md`** - الدليل الإرشادي الشامل

---

**آخر تحديث:** 2025-01-XX  
**المسؤول:** فريق الحوكمة والأمان

