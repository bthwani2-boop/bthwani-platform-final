# دليل تدريب الفريق - BThwani Platform Repository Standards

## نظرة عامة / Overview

هذا الدليل التدريبي مصمم لتدريب جميع أعضاء الفريق على المعايير والقواعد الجديدة لمستودع BThwani Platform بعد التنظيم الشامل.

This training guide is designed to train all team members on the new standards and rules for the BThwani Platform repository after comprehensive reorganization.

---

## 📋 **المحتويات / Table of Contents**

### الوحدة 1: فهم الهيكل الجديد
### الوحدة 2: مصادر الحقيقة الوحيدة (SSoT)
### الوحدة 3: الحراس والتحقق التلقائي
### الوحدة 4: قواعد التسمية والتنظيم
### الوحدة 5: عمليات التطوير اليومية
### الوحدة 6: استكشاف الأخطاء وإصلاحها
### الوحدة 7: الموارد والدعم

---

## 🎯 **الوحدة 1: فهم الهيكل الجديد / Understanding the New Structure**

### 1.1 نظرة عامة على الهيكل

BThwani Platform منظم الآن وفقاً لفلسفة **Repository as Code** مع فصل واضح بين الأدوار:

#### 🏗️ **الفئات الرئيسية / Main Categories**

```text
├── Live Code (4 مجلدات): كود نشط قابل للتطوير
├── SSoT (3 مجلدات): مصادر الحقيقة الوحيدة
├── Derived (4 مجلدات): ملفات مُولدة تلقائياً
├── Control (4 مجلدات): أدوات التحكم والأتمتة
└── Archive (1 مجلد): ملفات تاريخية
```

#### 📂 **تفصيل المجلدات / Directory Details**

| الفئة | المجلدات | الغرض | صلاحيات الكتابة |
|-------|----------|--------|------------------|
| **Live Code** | `apps/`, `services/`, `web/`, `libs/` | كود التطبيقات النشط | ✅ كاملة |
| **SSoT** | `contracts/`, `registry/`, `config/` | العقود والمعايير | ⚠️ محكومة |
| **Derived** | `artifacts/`, `reports/`, `TRACEABILITY/` | مخرجات تلقائية | ❌ محمية |
| **Control** | `scripts/`, `tools/`, `.github/`, `.cursor/` | أدوات التطوير | 🛠️ محدودة |
| **Archive** | `legacy/` | ملفات تاريخية | 🔒 مقفلة |

### 1.2 قواعد الاستخدام

#### ✅ **ما يجب فعله:**
- قراءة `docs/REPO_STRUCTURE_AND_SSOT.md` قبل أي تغيير
- استخدام الحراس للتحقق من التغييرات
- اتباع اتفاقيات التسمية
- الحصول على موافقة لتغييرات SSoT

#### ❌ **ما لا يجب فعله:**
- تعديل ملفات في `artifacts/` أو `reports/` يدوياً
- إضافة ملفات Master_* خارج `contracts/`
- تجاهل تحذيرات الحراس
- تخزين ملفات في أماكن خاطئة

---

## 🎯 **الوحدة 2: مصادر الحقيقة الوحيدة (SSoT)**

### 2.1 تعريف SSoT

**SSoT = Single Source of Truth** - مصدر وحيد موثوق لكل نوع من البيانات.

### 2.2 خريطة SSoT الحالية

#### 📋 **API Contracts**
- **الموقع:** `contracts/master/Master_OpenAPI.yaml`
- **المحتوى:** جميع عمليات API الموثقة
- **الصلاحية:** Platform Governance Committee
- **التحديث:** موافقة مطلوبة

#### 📱 **UI Screens Catalog**
- **الموقع:** `contracts/ui/Master_SCREENS_CATALOG.csv`
- **المحتوى:** جميع شاشات التطبيقات
- **الصلاحية:** UI/UX Team
- **التحديث:** مع كل إضافة شاشة

#### 🔍 **Traceability Matrix**
- **الموقع:** `contracts/trace/Master_TRACEABILITY.csv`
- **المحتوى:** ربط API ↔ UI ↔ User Flows
- **الصلاحية:** Product Team
- **التحديث:** مع تغييرات التدفقات

#### ⚙️ **Runtime Variables**
- **الموقع:** `contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv`
- **المحتوى:** إعدادات التطبيق والخوارزميات
- **الصلاحية:** DevOps/Security Team
- **التحديث:** موافقة أمنية مطلوبة

#### 🗺️ **Information Architecture**
- **الموقع:** `contracts/ia/IA_MAP.json`
- **المحتوى:** هيكل لوحات التحكم
- **الصلاحية:** UX Architecture Team
- **التحديث:** مع تغييرات UX

#### 🏛️ **Repository Structure**
- **الموقع:** `config/STRUCT_REPO_TREE_TARGET.json`
- **المحتوى:** تعريف هيكل المستودع
- **الصلاحية:** Architecture Committee
- **التحديث:** موافقة معمارية

#### 📚 **Governance Registry**
- **الموقع:** `registry/SSoT_INDEX.json`
- **المحتوى:** فهرس جميع SSoT
- **الصلاحية:** Platform Governance
- **التحديث:** تلقائي مع تغييرات SSoT

### 2.3 عملية تحديث SSoT

```mermaid
graph TD
    A[طلب تغيير] --> B[مراجعة الفريق المسؤول]
    B --> C[تقييم التأثير]
    C --> D[موافقة Governance]
    D --> E[تحديث SSoT]
    E --> F[تشغيل الحراس]
    F --> G[تحديث المشتقات]
    G --> H[نشر التغييرات]
```

---

## 🎯 **الوحدة 3: الحراس والتحقق التلقائي**

### 3.1 ما هي الحراس؟

الحراس هي سكريبتات تلقائية تتحقق من امتثال المستودع للمعايير.

### 3.2 قائمة الحراس النشطة

| الحارس | الملف | الغرض | التكرار |
|--------|--------|--------|----------|
| **Contracts Integrity** | `contracts-integrity-guard.js` | فحص سلامة العقود | PR + Push |
| **Legacy Files** | `legacy_files_guard.js` | منع الملفات خارج legacy/ | PR + Push |
| **Reports Naming** | `reports_naming_guard.js` | فحص تسمية التقارير | PR + Push |
| **Master Files Location** | `master-files-location-guard.ps1` | منع Master_* خارج contracts/ | PR + Push |
| **IA_MAP Location** | `ia-map-location-guard.ps1` | فحص موقع IA_MAP | PR + Push |
| **Repository Structure** | `repo-structure-guard.ps1` | فحص هيكل المستودع | PR + Push |

### 3.3 كيفية عمل الحراس

#### 🔄 **في Pull Requests:**
```bash
# يتم تشغيل تلقائياً
✅ Contracts Integrity Guard
✅ Legacy Files Guard
✅ Reports Naming Guard
✅ Master Files Location Guard
✅ IA_MAP Location Guard
✅ Repository Structure Guard
```

#### 📊 **إنتاج التقارير:**
- تقارير مفصلة في `reports/guards/`
- رسائل خطأ واضحة
- اقتراحات للإصلاح

### 3.4 فهم رسائل الحراس

#### ✅ **نجح الحارس:**
```
✅ SUCCESS: No issues found
📁 Repository compliant with standards
```

#### ❌ **فشل الحارس:**
```
❌ FAILURE: Found X issues
🔍 Check reports/guards/[guard_name]_report_[timestamp].txt
```

### 3.5 إصلاح مشاكل الحراس

#### خطوة 1: قراءة التقرير
```bash
cat reports/guards/contracts_integrity_guard_report_*.txt
```

#### خطوة 2: تحليل المشكلة
- فهم نوع المخالفة
- تحديد الملفات المتأثرة
- معرفة الحل المطلوب

#### خطوة 3: تطبيق الإصلاح
- نقل الملفات للأماكن الصحيحة
- إعادة تسمية الملفات
- تحديث المراجع

#### خطوة 4: إعادة التشغيل
```bash
# إعادة تشغيل الحارس محلياً
node scripts/guards/[guard_name].js

# أو الالتزام ودفع لـ CI/CD
git commit -m "fix: [description]"
git push
```

---

## 🎯 **الوحدة 4: قواعد التسمية والتنظيم**

### 4.1 اتفاقيات التسمية العامة

#### 📁 **الملفات:**
- **Lowercase with underscores:** `my_file_name.ext`
- **No hyphens:** ❌ `my-file-name.ext` ✅ `my_file_name.ext`
- **Descriptive names:** ❌ `temp.txt` ✅ `user_authentication_config.yaml`

#### 📂 **المجلدات:**
- **Lowercase with underscores:** `user_management/`
- **Descriptive names:** `api_clients/` not `clients/`
- **No abbreviations:** `information_architecture/` not `ia/`

### 4.2 قواعد خاصة بالتقارير

#### 📊 **Reports Naming Convention:**
```
[category]_[subcategory]_[description]_[date].[ext]
```

#### أمثلة صحيحة:
```
✅ parity_oas_trace_analysis_20251130.csv
✅ guards_contracts_integrity_report_20251130.txt
✅ coverage_api_surface_metrics_20251130.md
```

#### أمثلة خاطئة:
```
❌ OAS-TRACE-Analysis.csv (hyphens, uppercase)
❌ report_123.txt (غير وصفي)
❌ analysis.xlsx (بدون تاريخ)
```

### 4.3 قواعد Master Files

#### 🚫 **ممنوع خارج contracts/:**
- ❌ `registry/master/Master_OAS_OPERATIONS.csv`
- ❌ `reports/Master_TRACEABILITY.csv`
- ❌ `anywhere/Master_RUNTIME_VARS_CATALOG.json`

#### ✅ **مسموح فقط في contracts/:**
- ✅ `contracts/master/Master_OpenAPI.yaml`
- ✅ `contracts/ui/Master_SCREENS_CATALOG.csv`
- ✅ `contracts/trace/Master_TRACEABILITY.csv`
- ✅ `contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv`

### 4.4 قواعد Legacy Files

#### 📦 **Legacy Containment:**
- جميع الملفات القديمة في `legacy/` فقط
- `legacy/` للقراءة فقط (read-only)
- لا تعديل للملفات في `legacy/`
- استخدام للمراجع التاريخية فقط

---

## 🎯 **الوحدة 5: عمليات التطوير اليومية**

### 5.1 سير عمل التطوير

#### 🚀 **للمطور الجديد:**
```bash
# 1. Clone المستودع
git clone [repository-url]
cd bthwani-platform

# 2. قراءة الدليل
cat docs/REPO_STRUCTURE_AND_SSOT.md

# 3. إعداد البيئة
pnpm install

# 4. فحص الحالة
node scripts/guards/contracts-integrity-guard.js
```

#### 🔄 **للتطوير اليومي:**
```bash
# 1. إنشاء فرع جديد
git checkout -b feature/new-feature

# 2. تطوير الكود (في apps/, services/, web/)

# 3. فحص الحراس محلياً
node scripts/guards/contracts-integrity-guard.js
node scripts/guards/legacy-files-guard.js

# 4. الالتزام والدفع
git add .
git commit -m "feat: [description]"
git push origin feature/new-feature

# 5. إنشاء PR (الحراس تُشغل تلقائياً)
```

### 5.2 التعامل مع SSoT

#### ⚠️ **تحديث SSoT:**
1. فهم التأثير على النظام
2. مراجعة الفريق المسؤول
3. الحصول على موافقة Governance
4. تحديث SSoT الرئيسي
5. تشغيل الحراس
6. تحديث الملفات المشتقة

#### 📝 **مثال: إضافة API جديد**
```bash
# 1. تحديث OpenAPI spec
edit contracts/master/Master_OpenAPI.yaml

# 2. تشغيل الحراس
node scripts/guards/contracts-integrity-guard.js

# 3. توليد العقود
pnpm oas:all

# 4. فحص النتائج
git diff libs/api-types/ libs/api-clients/
```

### 5.3 التعامل مع التقارير

#### 📊 **إنشاء تقرير جديد:**
```bash
# في scripts/ أو docs/
# اتباع naming convention
# تشغيل reports guard للتحقق
node scripts/guards/reports_naming_guard.js
```

#### 📈 **قراءة التقارير:**
- `reports/parity/` - تقارير التوافق
- `reports/guards/` - تقارير الحراس
- `artifacts/final-build/` - التقارير النهائية

---

## 🎯 **الوحدة 6: استكشاف الأخطاء وإصلاحها**

### 6.1 أخطاء شائعة وحلولها

#### ❌ **خطأ: Master file خارج contracts/**
```
❌ FAILURE: Found Master_* files outside contracts/
🔍 3 files found in registry/master/
```

**الحل:**
```bash
# نقل الملفات
mv registry/master/Master_*.csv contracts/master/

# تحديث المراجع في الكود
# تشغيل الحراس
node scripts/guards/master-files-location-guard.ps1
```

#### ❌ **خطأ: تسمية تقارير خاطئة**
```
❌ FAILURE: Found reports with invalid naming
🔍 15 files with hyphens or uppercase
```

**الحل:**
```bash
# إعادة تسمية الملفات
mv "Old-Name.csv" "old_name_20251130.csv"

# تشغيل guard التحقق
node scripts/guards/reports_naming_guard.js
```

#### ❌ **خطأ: ملفات في أماكن خاطئة**
```
❌ FAILURE: Files found outside designated areas
🔍 legacy files in apps/
```

**الحل:**
```bash
# نقل لـ legacy/
mv apps/old_file.txt legacy/apps/

# فحص النتيجة
node scripts/guards/legacy-files-guard.js
```

### 6.2 أدوات التشخيص

#### 🔍 **فحص شامل:**
```bash
# تشغيل جميع الحراس
node scripts/guards/contracts-integrity-guard.js
node scripts/guards/legacy-files-guard.js
node scripts/guards/reports-naming-guard.js
node scripts/guards/master-files-location-guard.ps1
node scripts/guards/ia-map-location-guard.ps1
node scripts/guards/repo-structure-guard.ps1
```

#### 📊 **قراءة التقارير:**
```bash
# آخر تقرير لكل حارس
ls -la reports/guards/ | tail -10

# فحص تفاصيل معينة
cat reports/guards/contracts_integrity_guard_report_*.txt | head -20
```

#### 🔄 **إعادة تعيين الحالة:**
```bash
# حذف الملفات المؤقتة
rm -rf reports/temp/
rm test_pr_file.txt

# إعادة فحص
node scripts/guards/contracts-integrity-guard.js
```

### 6.3 الدعم والمساعدة

#### 📞 **قنوات الدعم:**
- **Technical Issues:** Create GitHub issue with "quality" label
- **Process Questions:** architecture@bthwani.com
- **Training Requests:** hr@bthwani.com

#### 📚 **الموارد:**
- `docs/REPO_STRUCTURE_AND_SSOT.md` - الدليل الرئيسي
- `scripts/guards/README.md` - وثائق الحراس
- `training/team_training_guide.md` - هذا الدليل

---

## 🎯 **الوحدة 7: الموارد والدعم**

### 7.1 المراجع الأساسية

#### 📖 **الوثائق الرسمية:**
- `docs/REPO_STRUCTURE_AND_SSOT.md` - دليل الهيكل والـ SSoT
- `docs/README.md` - دليل الوثائق العام
- `registry/APPROVALS_LOG.md` - سجل الموافقات

#### 🛠️ **أدوات التطوير:**
- `scripts/guards/` - جميع الحراس
- `scripts/` - سكريبتات الأتمتة
- `.github/workflows/` - CI/CD pipelines

#### 📊 **التقارير والمقاييس:**
- `reports/parity/` - تقارير التوافق
- `reports/guards/` - تقارير الحراس
- `artifacts/final-build/` - المخرجات النهائية

### 7.2 جدول الصيانة

#### 📅 **الأنشطة الأسبوعية:**
- قراءة تقارير الحراس الأسبوعية
- فحص تغييرات SSoT
- تحديث المعرفة بالمعايير الجديدة

#### 📅 **الأنشطة الشهرية:**
- مراجعة تقارير Coverage
- فحص Parity Reports
- تحديث التدريب حسب الحاجة

#### 📅 **الأنشطة الربع سنوية:**
- تقييم فعالية الحراس
- مراجعة معايير التسمية
- تحديث الوثائق

### 7.3 قائمة المراجع

#### 🔗 **روابط مفيدة:**
- [Repository Structure Guide](docs/REPO_STRUCTURE_AND_SSOT.md)
- [Guards Documentation](scripts/guards/README.md)
- [CI/CD Workflows](.github/workflows/)
- [Quality Metrics](artifacts/final-build/FINAL_SUMMARY.md)

#### 👥 **نقاط الاتصال:**
- **Platform Governance:** platform-governance@bthwani.com
- **Architecture Team:** architecture@bthwani.com
- **Quality Assurance:** qa@bthwani.com
- **DevOps Team:** devops@bthwani.com

### 7.4 اختبار الفهم

#### ✅ **أسئلة التحقق:**
1. ما هي الفئات الخمس للمجلدات؟
2. أين يجب وضع ملفات Master_*؟
3. كيف تتحقق من عمل الحراس؟
4. ما هو SSoT ولماذا مهم؟
5. كيف تُحدث ملف في contracts/؟

#### 🎯 **الخطوات التالية:**
- قراءة الدليل الرئيسي
- تجربة الحراس محلياً
- إنشاء PR تجريبي
- المشاركة في تدريب الفريق

---

## 📚 **الملحقات / Appendices**

### الملحق أ: قاموس المصطلحات
### الملحق ب: أمثلة عملية
### الملحق ج: استكشاف الأخطاء التفصيلي

---

**دليل التدريب - إصدار 1.0**
**تاريخ الإنشاء:** نوفمبر 2025
**الحالة:** نهائي ومُعتمد** 🎓