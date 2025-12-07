# دليل هيكل المستودع / Repository Structure Guide

## نظرة عامة / Overview

هذا الدليل يشرح بالتفصيل هيكل BThwani Platform repository وكيفية استخدامه بشكل صحيح. يغطي الدليل تصنيف المجلدات، قواعد الاستخدام، وأمثلة عملية.

This guide provides detailed explanation of the BThwani Platform repository structure and how to use it correctly. It covers directory classification, usage rules, and practical examples.

---

## 🏗️ **تصنيف المجلدات / Directory Classification**

### 1. Live Code - كود حي قابل للتطوير

#### `apps/` - تطبيقات الموبايل
**المحتوى:** تطبيقات React Native/Expo
```
apps/
├── app-user/          # تطبيق المستخدم
├── app-partner/       # تطبيق التاجر
├── app-captain/       # تطبيق الكابتن
└── app-field/         # تطبيق المندوب
```

**قواعد الاستخدام:**
- ✅ يحتوي على كود التطبيق النشط
- ✅ قابل للتعديل من قبل المطورين
- ✅ يتبع عمليات CI/CD العادية

#### `services/` - خدمات الخلفية
**المحتوى:** خدمات NestJS
```
services/
├── srv-dsh/           # Delivery & Shopping
├── srv-amn/           # Safe Taxi
├── srv-wlt/           # Wallet
└── ...
```

#### `web/` - تطبيقات الويب
**المحتوى:** تطبيقات Next.js
```
web/
├── website/           # الموقع العام
├── webapp/            # تطبيق المستخدم
├── dashboards/        # لوحات التحكم
└── partner-portal/    # بوابة الشريك
```

#### `libs/` - المكتبات المشتركة
**المحتوى:** مكتبات TypeScript مشتركة
```
libs/
├── api-types/         # أنواع API (مولدة)
├── api-clients/       # عملاء API (مولدة)
├── core/              # Guards و interceptors
├── design-system/     # نظام التصميم
├── ui-kit/            # مكونات UI
└── shared/            # helpers و utils
```

### 2. SSoT - مصادر الحقيقة الوحيدة

#### `contracts/` - العقود والمعايير
**المحتوى:** جميع العقود الرسمية
```
contracts/
├── master/            # عقود API الرئيسية
│   └── Master_OpenAPI.yaml
├── ui/                # كتالوج الشاشات
│   └── Master_SCREENS_CATALOG.csv
├── trace/             # مصفوفة التتبع
│   └── Master_TRACEABILITY.csv
├── runtime/           # متغيرات التشغيل
│   └── Master_RUNTIME_VARS_CATALOG.csv
└── ia/                # معمارية المعلومات
    └── IA_MAP.json
```

**قواعد الاستخدام:**
- ⚠️ **محمي**: يتطلب موافقة governance
- 📝 **محدود الكتابة**: فقط الفرق المسؤولة
- 🔍 **مراجعة إلزامية**: جميع التغييرات تُراجع

#### `registry/` - سجل الحوكمة
```
registry/
├── SSoT_INDEX.json          # فهرس SSoT
├── CHAT_REGISTRY.csv        # سجل المحادثات
└── APPROVALS_LOG.md         # سجل الموافقات
```

#### `config/` - التكوينات المركزية
```
config/
└── STRUCT_REPO_TREE_TARGET.json  # تعريف الهيكل
```

### 3. Derived - ملفات مُولدة تلقائياً

#### `artifacts/` - المخرجات النهائية
**المحتوى:** ملفات البناء النهائية
```
artifacts/
└── final-build/
    ├── Master_OpenAPI.yaml
    ├── Master_SCREENS_CATALOG.csv
    ├── FINAL_PARITY_REPORT.md
    └── FINAL_SUMMARY.md
```

**قواعد الاستخدام:**
- ❌ **لا تعديل يدوي**: ملفات مُولدة
- 🔄 **إعادة توليد**: عبر scripts
- 📦 **نهائية**: للنشر والتوزيع

#### `reports/` - التقارير والتحليلات
**المحتوى:** تقارير الجودة والتحليل
```
reports/
├── guards/            # تقارير الحراس
├── parity/            # تقارير التوافق
├── ops-full/          # تقارير العمليات
└── ...
```

**قواعد التسمية:**
```
[category]_[subcategory]_[description]_[YYYYMMDD].[ext]
```
**أمثلة:**
- ✅ `parity_oas_trace_analysis_20251130.csv`
- ✅ `guards_contracts_integrity_report_20251130.txt`

#### `TRACEABILITY/` - جداول التتبع
**المحتوى:** جداول traceability مُشتقة

#### `traces/` - سجلات الأداء
**المحتوى:** logs الأداء والتتبع

### 4. Control - التحكم والأتمتة

#### `scripts/` - السكريبتات والأتمتة
```
scripts/
├── guards/            # حراس الجودة
├── automate_*.ps1     # سكريبتات الأتمتة
└── generate_*.py      # مولدات التقارير
```

#### `tools/` - الأدوات المساعدة
**المحتوى:** أدوات تطوير إضافية

#### `.github/` - CI/CD
```
.github/
├── workflows/         # GitHub Actions
└── ...
```

### 5. Archive - الأرشيف التاريخي

#### `legacy/` - الملفات القديمة
**المحتوى:** ملفات تاريخية محفوظة
```
legacy/
├── apps/              # تطبيقات قديمة
├── services/          # خدمات قديمة
├── contracts/         # عقود قديمة
└── README.md          # دليل الأرشيف
```

**قواعد الاستخدام:**
- 🔒 **قراءة فقط**: لا تعديل
- 📚 **مرجع تاريخي**: للمقارنة فقط
- 🗑️ **محدود الوصول**: حسب الحاجة

---

## 🎯 **قواعد الاستخدام العامة / General Usage Rules**

### ✅ **ما يجب فعله:**

1. **فهم الهيكل قبل التطوير**
   ```bash
   cat docs/REPO_STRUCTURE_AND_SSOT.md
   ```

2. **فحص الحراس محلياً**
   ```bash
   node scripts/guards/contracts-integrity-guard.js
   ```

3. **اتباع اتفاقيات التسمية**
   ```bash
   # صحيح
   my_feature_update_20251130.md

   # خاطئ
   my-feature-update.md
   ```

4. **الحصول على موافقة لتغييرات SSoT**
   ```bash
   # أنشئ change request في APPROVALS_LOG.md
   ```

### ❌ **ما لا يجب فعله:**

1. **وضع Master_* خارج contracts/**
   ```bash
   # ❌ خاطئ
   mv contracts/master/Master_OAS_OPERATIONS.csv reports/

   # ✅ صحيح
   # ابقِ الملف في contracts/master/
   ```

2. **تعديل ملفات derived يدوياً**
   ```bash
   # ❌ لا تعديل
   edit artifacts/final-build/Master_OpenAPI.yaml

   # ✅ أعد التوليد
   pnpm oas:all
   ```

3. **تجاهل تحذيرات الحراس**
   ```bash
   # ❌ تجاهل الأخطاء
   git commit -m "fix later"

   # ✅ أصلح أولاً
   # [fix issues]
   git commit -m "fix: guard violations"
   ```

---

## 🔍 **أمثلة عملية / Practical Examples**

### مثال 1: إضافة ميزة جديدة

```bash
# 1. فهم الهيكل
cat docs/process_guides/repository_structure_guide.md

# 2. تطوير في المكان الصحيح
# كود التطبيق → apps/app-user/
# كود الخدمة → services/srv-dsh/

# 3. تحديث SSoT حسب الحاجة
edit contracts/ui/Master_SCREENS_CATALOG.csv  # شاشة جديدة
edit contracts/trace/Master_TRACEABILITY.csv  # تتبع جديد

# 4. فحص الحراس
node scripts/guards/contracts-integrity-guard.js
node scripts/guards/reports-naming-guard.js

# 5. الالتزام والدفع
git add .
git commit -m "feat: add new feature with UI and API"
git push
```

### مثال 2: إصلاح مشكلة guard

```bash
# 1. تشغيل الحارس
node scripts/guards/reports-naming-guard.js
# → FAILURE: Found 5 naming violations

# 2. قراءة التقرير
cat reports/guards/reports_naming_guard_report_*.txt

# 3. إصلاح الملفات
mv "old-name.csv" "old_name_20251130.csv"
mv "Another-File.md" "another_file_20251130.md"

# 4. إعادة الفحص
node scripts/guards/reports-naming-guard.js
# → SUCCESS: No issues found

# 5. المتابعة
git add .
git commit -m "fix: naming violations in reports"
```

### مثال 3: تحديث SSoT

```bash
# 1. فهم التأثير
# قراءة docs/process_guides/ssot_update_process.md

# 2. إنشاء change request
edit registry/APPROVALS_LOG.md
# أضف إدخال جديد للطلب

# 3. انتظار الموافقة
# governance review...

# 4. تطبيق التغيير
edit contracts/master/Master_OpenAPI.yaml

# 5. تشغيل الحراس
node scripts/guards/contracts-integrity-guard.js

# 6. تحديث المشتقات
pnpm oas:all  # توليد types و clients

# 7. إنشاء تقرير تغيير
node scripts/generate_final_summary.js

# 8. الالتزام مع تفاصيل
git add .
git commit -m "feat: update API contract - add new endpoint

- Added GET /api/new-endpoint
- Updated request/response schemas
- Generated new types and clients
- Guards passed: ✅"
```

---

## 🔧 **استكشاف الأخطاء / Troubleshooting**

### مشكلة: "Permission denied"
```
Error: EACCES: permission denied
```
**الحل:**
```bash
chmod +x scripts/guards/*.js
```

### مشكلة: "Module not found"
```
Error: Cannot find module 'fs'
```
**الحل:**
```bash
npm install fs
# أو
npm ci
```

### مشكلة: "Config file missing"
```
Error: Cannot find STRUCT_REPO_TREE_TARGET.json
```
**الحل:**
```bash
ls -la config/
# تأكد من وجود الملف
```

---

## 📚 **أفضل الممارسات / Best Practices**

### 1. فهم قبل التطوير
- اقرأ هذا الدليل قبل البدء
- فهم تصنيف المجلدات
- معرفة قواعد كل منطقة

### 2. عمليات يومية
- شغل الحراس محلياً قبل الدفع
- اتبع اتفاقيات التسمية
- احصل على موافقة لتغييرات SSoT

### 3. التعامل مع الأخطاء
- اقرأ رسائل الخطأ بعناية
- تحقق من التقارير التفصيلية
- أصلح المشاكل قبل الدفع

### 4. التوثيق
- وثق التغييرات الكبيرة
- حدث الـ SSoT حسب الحاجة
- شارك المعرفة مع الفريق

---

## 📞 **الدعم / Support**

### قنوات المساعدة:
- **Technical Issues**: GitHub issues
- **Process Questions**: architecture@bthwani.com
- **Training**: hr@bthwani.com

### مراجع إضافية:
- [`docs/REPO_STRUCTURE_AND_SSOT.md`](../REPO_STRUCTURE_AND_SSOT.md)
- [`training/team_training_guide.md`](../../training/team_training_guide.md)
- [`scripts/guards/README.md`](../../scripts/guards/README.md)

---

**Repository Structure Guide - Version 1.0**
**Last Updated:** November 30, 2025
**Status:** Active and Comprehensive** 🗂️
