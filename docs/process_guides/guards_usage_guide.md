# دليل استخدام الحراس / Guards Usage Guide

## نظرة عامة / Overview

الحراس هي نظام تلقائي للتحقق من جودة وامتثال مستودع BThwani Platform. هذا الدليل يشرح كيفية استخدام الحراس في التطوير اليومي واستكشاف المشاكل.

Guards are an automated system for verifying BThwani Platform repository quality and compliance. This guide explains how to use guards in daily development and troubleshoot issues.

---

## 🎯 **أساسيات الحراس / Guards Basics**

### ما هي الحراس؟
الحراس هي سكريبتات تتحقق من:
- ✅ **هيكل المستودع** - امتثال الملفات للتنظيم المحدد
- ✅ **جودة البيانات** - سلامة contracts و SSoT
- ✅ **معايير التسمية** - اتباع قواعد التسمية
- ✅ **الأمان** - منع التسريبات والمخاطر

### فوائد الحراس
- **الكشف المبكر** للأخطاء
- **ضمان الجودة** التلقائي
- **تسريع المراجعة** للكود
- **منع الأخطاء** في الإنتاج

---

## 📋 **قائمة الحراس النشطة / Active Guards List**

### 1. Contracts Integrity Guard
```bash
node scripts/guards/contracts-integrity-guard.js
```

**الغرض:** فحص سلامة ملفات contracts/
**المدة:** ~2 ثواني
**التكرار:** PR + Push

**ما يتحقق منه:**
- وجود جميع ملفات Master_* في contracts/
- عدم وجود ملفات Master_* خارج contracts/
- سلامة البيانات في contracts/

### 2. Legacy Files Guard
```bash
node scripts/guards/legacy-files-guard.js
```

**الغرض:** منع الملفات خارج مجلد legacy/
**المدة:** ~1 ثانية
**التكرار:** PR + Push

**ما يتحقق منه:**
- عدم وجود ملفات في مجلدات خاطئة
- احتواء جميع الملفات القديمة في legacy/

### 3. Reports Naming Guard
```bash
node scripts/guards/reports-naming-guard.js
```

**الغرض:** فحص تسمية ملفات reports/
**المدة:** ~3 ثواني
**التكرار:** PR + Push

**ما يتحقق منه:**
- اتباع نمط التسمية: `category_subcategory_description_YYYYMMDD.ext`
- عدم استخدام hyphens (-) بدلاً من underscores (_)

### 4. Master Files Location Guard (PowerShell)
```powershell
powershell scripts/guards/master-files-location-guard.ps1
```

**الغرض:** منع Master_* خارج contracts/
**الحالة:** ⚠️ يحتاج إصلاح
**البديل:** استخدم Contracts Integrity Guard

### 5. IA_MAP Location Guard (PowerShell)
```powershell
powershell scripts/guards/ia-map-location-guard.ps1
```

**الغرض:** فحص موقع IA_MAP.json
**الحالة:** ⚠️ يحتاج إصلاح
**البديل:** جزء من Contracts Integrity Guard

### 6. Repository Structure Guard (PowerShell)
```powershell
powershell scripts/guards/repo-structure-guard.ps1
```

**الغرض:** فحص الامتثال لهيكل المستودع
**الحالة:** ⚠️ يحتاج إصلاح
**البديل:** استخدم repo-structure-guard-simple.ps1

---

## 🚀 **الاستخدام اليومي / Daily Usage**

### سير العمل الأساسي

#### 1. قبل الكتابة للكود
```bash
# فهم الهيكل
cat docs/REPO_STRUCTURE_AND_SSOT.md
```

#### 2. أثناء التطوير
```bash
# شغل الحراس المحلية
node scripts/guards/contracts-integrity-guard.js
node scripts/guards/legacy-files-guard.js
node scripts/guards/reports-naming-guard.js
```

#### 3. قبل الالتزام
```bash
# فحص شامل
npm run guards:check  # إذا كان متوفر

# أو يدوياً
node scripts/guards/contracts-integrity-guard.js
```

#### 4. في PR
```bash
# الحراس تُشغل تلقائياً
# فشل أي حارس يمنع الدمج
```

### أوامر سريعة

#### فحص سريع
```bash
# فحص جميع الحراس العاملة
node scripts/guards/contracts-integrity-guard.js && \
node scripts/guards/legacy-files-guard.js && \
node scripts/guards/reports-naming-guard.js && \
echo "✅ All guards passed"
```

#### فحص مع تقارير
```bash
# تشغيل مع حفظ التقارير
node scripts/guards/contracts-integrity-guard.js > guard_check_$(date +%Y%m%d_%H%M%S).txt 2>&1
```

---

## 📊 **فهم نتائج الحراس / Understanding Guard Results**

### ✅ نتيجة ناجحة
```
🔍 Contracts Integrity Guard - Directory Structure
===============================================

✅ SUCCESS: [Guard Name] validation passed
📁 Repository compliant with [standard]
```

**ما يعنيه:** المستودع يمتثل للمعايير

### ❌ نتيجة فاشلة
```
❌ FAILURE: Found [X] violations in [Guard Name]
🔍 Check reports/guards/[guard]_report_[timestamp].txt
```

**ما يجب فعله:**
1. اقرأ التقرير التفصيلي
2. فهم نوع المخالفة
3. أصلح المشاكل
4. أعد تشغيل الحارس

### 📋 محتوى التقرير التفصيلي
```text
📊 Report Header
Date/time of execution
Guard version and config

📋 Violations List
1. File: [path/to/file]
   Expected: [correct format]
   Current: [actual format]
   Severity: [HIGH/MEDIUM/LOW]

📈 Summary Statistics
Total files scanned: X
Violations found: Y
Compliance rate: Z%
```

---

## 🔧 **إصلاح المخالفات / Fixing Violations**

### نوع 1: ملفات Master_* خارج contracts/

#### المشكلة
```
❌ Found Master_* files outside contracts/
📍 Location: registry/master/Master_OAS_OPERATIONS.csv
```

#### الحل
```bash
# انقل الملف للمكان الصحيح
mv registry/master/Master_OAS_OPERATIONS.csv contracts/master/

# أو انسخ وأعد التسمية
cp registry/master/Master_OAS_OPERATIONS.csv contracts/master/Master_OpenAPI.yaml

# أعد تشغيل الحارس
node scripts/guards/contracts-integrity-guard.js
```

### نوع 2: تسمية خاطئة في reports/

#### المشكلة
```
❌ Invalid naming: app-captain_api_endpoints.csv
📍 Expected: app_captain_api_endpoints_YYYYMMDD.csv
```

#### الحل
```bash
# أعد التسمية
mv "app-captain_api_endpoints.csv" "app_captain_api_endpoints_20251130.csv"

# أعد تشغيل الحارس
node scripts/guards/reports-naming-guard.js
```

### نوع 3: ملفات خارج legacy/

#### المشكلة
```
❌ Unauthorized legacy files outside legacy/
📍 Location: apps/old_feature.js
```

#### الحل
```bash
# انقل لـ legacy
mv apps/old_feature.js legacy/apps/

# أضف توثيق في legacy/README.md
echo "- old_feature.js: Deprecated feature, kept for reference" >> legacy/README.md

# أعد تشغيل الحارس
node scripts/guards/legacy-files-guard.js
```

---

## 🔍 **استكشاف الأخطاء المتقدم / Advanced Troubleshooting**

### مشكلة: الحارس لا يعمل

#### أعراض
```
node:internal/modules/cjs/loader:1051
Error: Cannot find module 'fs'
```

#### حلول
```bash
# 1. فحص التثبيت
npm list fs

# 2. إعادة تثبيت
rm -rf node_modules package-lock.json
npm install

# 3. فحص الإصدار
node --version
npm --version
```

### مشكلة: تقارير فارغة

#### أعراض
```
✅ SUCCESS but no violations reported
```

#### حلول
```bash
# 1. فحص وجود الملفات
find . -name "*.csv" -o -name "*.yaml" | head -10

# 2. فحص config
cat config/STRUCT_REPO_TREE_TARGET.json | jq '.ssotLocations'

# 3. تشغيل مع debug
DEBUG=* node scripts/guards/contracts-integrity-guard.js
```

### مشكلة: تعارض في CI/CD

#### أعراض
```
Guards pass locally but fail in CI
```

#### حلول
```bash
# 1. فحص البيئة
echo $NODE_ENV
echo $CI

# 2. مقارنة الإصدارات
node --version  # local vs CI

# 3. فحص config في CI
cat .github/workflows/*.yml | grep -A5 -B5 guards
```

---

## ⚙️ **التكوين والإعدادات / Configuration & Settings**

### ملف التكوين الرئيسي
```json
// config/STRUCT_REPO_TREE_TARGET.json
{
  "title": "BThwani Repository Structure Target (SSoT)",
  "version": "1.0.0",
  "ssotLocations": {
    "apiContracts": {
      "master": "contracts/master/Master_OpenAPI.yaml"
    },
    "uiScreens": {
      "master": "contracts/ui/Master_SCREENS_CATALOG.csv"
    }
    // ... more SSoT locations
  },
  "forbiddenPatterns": {
    "globalForbidden": [
      "Master_*.csv",
      "Master_*.yaml"
    ]
  }
}
```

### تخصيص الحراس
```javascript
// في سكريبت الحارس
const config = {
  severity: 'HIGH',  // HIGH, MEDIUM, LOW
  exclude: ['node_modules/**', '.git/**'],
  timeout: 30000  // 30 seconds
};
```

---

## 📈 **المقاييس والتحليلات / Metrics & Analytics**

### مقاييس الأداء
- **Execution Time:** متوسط وقت التشغيل
- **Pass Rate:** نسبة النجاح
- **Violation Types:** أنواع المخالفات الأكثر شيوعاً
- **Resolution Time:** متوسط وقت إصلاح المخالفات

### تقارير التحليلات
```bash
# تقرير أسبوعي
node scripts/generate_guards_weekly_report.js

# تحليل الاتجاهات
node scripts/analyze_guard_trends.js
```

### لوحة المراقبة
- **Grafana Dashboard:** مراقبة أداء الحراس
- **Alert Manager:** تنبيهات لفشل الحراس
- **Trend Analysis:** تحليل الاتجاهات الزمنية

---

## 🚀 **أتمتة الحراس / Guards Automation**

### Git Hooks
```bash
# .git/hooks/pre-commit
#!/bin/sh
echo "Running guards..."
node scripts/guards/contracts-integrity-guard.js
node scripts/guards/legacy-files-guard.js

if [ $? -ne 0 ]; then
    echo "❌ Guards failed. Fix issues before committing."
    exit 1
fi

echo "✅ Guards passed. Proceeding with commit."
```

### CI/CD Integration
```yaml
# .github/workflows/pr-checks.yml
name: PR Quality Checks
on: [pull_request]

jobs:
  guards:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: node scripts/guards/contracts-integrity-guard.js
      - run: node scripts/guards/legacy-files-guard.js
      - run: node scripts/guards/reports-naming-guard.js
```

### Scheduled Runs
```yaml
# .github/workflows/daily-guards.yml
name: Daily Guards Check
on:
  schedule:
    - cron: '0 2 * * *'  # Daily at 2 AM

jobs:
  daily-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: node scripts/guards/contracts-integrity-guard.js
      - run: |
          if [ failure ]; then
            # Send notification
          fi
```

---

## 🎯 **أفضل الممارسات / Best Practices**

### للمطورين
1. **شغل الحراس محلياً** قبل كل commit
2. **اقرأ رسائل الخطأ** بعناية
3. **أصلح المشاكل فوراً** لا تؤجلها
4. **تعلم من الأخطاء** الشائعة

### للفرق
1. **تدريب منتظم** على استخدام الحراس
2. **وثائق محدثة** للعمليات الجديدة
3. **مشاركة الحلول** للمشاكل الشائعة
4. **مراجعة دورية** لفعالية الحراس

### للنظام
1. **تحديث منتظم** للقواعد والمعايير
2. **إضافة حراس جديدة** حسب الحاجة
3. **تحسين الأداء** وتقليل الأوقات
4. **نظام تغذية راجعة** من المطورين

---

## 📞 **الدعم والمساعدة / Support & Help**

### قنوات الدعم
- **Technical Issues:** Create GitHub issue with "guards" label
- **Configuration Help:** architecture@bthwani.com
- **Training Requests:** hr@bthwani.com

### الموارد
- [`scripts/guards/README.md`](../../scripts/guards/README.md) - وثائق فنية
- [`training/team_training_guide.md`](../../training/team_training_guide.md) - تدريب الفريق
- [`docs/REPO_STRUCTURE_AND_SSOT.md`](../REPO_STRUCTURE_AND_SSOT.md) - هيكل المستودع

### تطوير الحراس
- **Repository:** `scripts/guards/`
- **Contributing:** See individual guard files for contribution guidelines
- **Testing:** Run `npm test` in guards directory

---

**Guards Usage Guide - Version 2.0**
**Last Updated:** November 30, 2025
**Guards Status:** 3/6 Operational** 🛡️
