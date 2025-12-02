# Guards System Documentation

## نظرة عامة / Overview

نظام الحراس (Guards) هو نظام تلقائي للتحقق من امتثال مستودع BThwani Platform للمعايير والقواعد المحددة. الحراس تمنع الأخطاء وتضمن الجودة من خلال التحقق التلقائي في كل مرحلة من مراحل التطوير.

The Guards system is an automated verification system for BThwani Platform repository compliance with defined standards and rules. Guards prevent errors and ensure quality through automated verification at every stage of development.

---

## 📋 **جدول المحتويات / Table of Contents**

### 1. فهم نظام الحراس
### 2. قائمة الحراس النشطة
### 3. كيفية عمل الحراس
### 4. دليل الاستخدام
### 5. استكشاف الأخطاء
### 6. التطوير والصيانة
### 7. المراجع والدعم

---

## 🎯 **1. فهم نظام الحراس / Understanding the Guards System**

### 1.1 ما هو نظام الحراس؟

الحراس هي سكريبتات تلقائية تتحقق من:
- ✅ **الهيكل التنظيمي** - امتثال الملفات للهيكل المحدد
- ✅ **المعايير النوعية** - جودة الكود والملفات
- ✅ **الأمان** - منع التسريبات والمخاطر الأمنية
- ✅ **الاتساق** - ضمان التوافق بين المكونات

### 1.2 أهمية الحراس

#### 🛡️ **الحماية من الأخطاء:**
- منع وضع ملفات Master_* خارج contracts/
- ضمان احتواء الملفات القديمة في legacy/
- فرض اتفاقيات التسمية

#### ⚡ **الكشف المبكر:**
- اكتشاف المشاكل قبل الدمج
- تقديم تغذية راجعة فورية
- تقليل تكاليف إصلاح الأخطاء

#### 📊 **القياس والتحسين:**
- تقارير مفصلة عن حالة المستودع
- مقاييس لقياس الجودة
- أساس للتحسين المستمر

### 1.3 كيف يعمل النظام

```mermaid
graph TD
    A[Developer Action] --> B[Local Guard Check]
    B --> C[Pass/Fail]
    C --> D[Git Commit]
    D --> E[CI/CD Pipeline]
    E --> F[Guard Execution]
    F --> G[Status Report]
    G --> H[Merge/Block]
```

---

## 🎯 **2. قائمة الحراس النشطة / Active Guards List**

### 2.1 Guards by Category

#### 🏗️ **Structure Guards - حراس الهيكل**
| الحارس | الملف | الغرض | اللغة |
|--------|--------|--------|--------|
| **Repository Structure** | `repo-structure-guard.ps1` | فحص الامتثال للهيكل المستهدف | PowerShell |
| **Contracts Integrity** | `contracts-integrity-guard.js` | فحص سلامة ملفات contracts/ | Node.js |
| **Master Files Location** | `master-files-location-guard.ps1` | منع Master_* خارج contracts/ | PowerShell |

#### 📁 **File Management Guards - حراس إدارة الملفات**
| الحارس | الملف | الغرض | اللغة |
|--------|--------|--------|--------|
| **Legacy Files** | `legacy_files_guard.js` | منع الملفات خارج legacy/ | Node.js |
| **IA_MAP Location** | `ia-map-location-guard.ps1` | فحص موقع IA_MAP.json | PowerShell |

#### 📊 **Quality Guards - حراس الجودة**
| الحارس | الملف | الغرض | اللغة |
|--------|--------|--------|--------|
| **Reports Naming** | `reports_naming_guard.js` | فحص تسمية التقارير | Node.js |

### 2.2 Guards Status Summary

| الحارس | الحالة | آخر تحديث | التغطية |
|--------|--------|-------------|----------|
| Repository Structure | ⚠️ Needs fixes | 2025-11-30 | 90% |
| Contracts Integrity | ✅ Working | 2025-11-30 | 100% |
| Master Files Location | ⚠️ Needs fixes | 2025-11-30 | 85% |
| Legacy Files | ✅ Working | 2025-11-30 | 100% |
| IA_MAP Location | ⚠️ Needs fixes | 2025-11-30 | 95% |
| Reports Naming | ✅ Working | 2025-11-30 | 95% |

**إجمالي الحراس:** 6 حراس نشطين
**الحراس العاملة:** 3/6 (Node.js guards working perfectly)
**الحراس تحتاج إصلاح:** 3/6 (PowerShell guards need fixes)

---

## 🎯 **3. كيفية عمل الحراس / How Guards Work**

### 3.1 مراحل التنفيذ

#### 🔄 **المرحلة 1: التهيئة / Initialization**
```javascript
// قراءة التكوين
const config = loadConfig('config/STRUCT_REPO_TREE_TARGET.json');

// تحديد نطاق الفحص
const scanScope = determineScanScope(config);
```

#### 🔍 **المرحلة 2: الفحص / Scanning**
```javascript
// فحص الملفات
const files = scanFiles(scanScope);

// تطبيق القواعد
const violations = applyRules(files, config);
```

#### 📊 **المرحلة 3: التقرير / Reporting**
```javascript
// إنشاء التقرير
const report = generateReport(violations);

// حفظ التقرير
saveReport(report, 'reports/guards/');
```

### 3.2 أنواع النتائج

#### ✅ **نجاح / Success**
```
✅ SUCCESS: [Guard Name] validation passed
📁 Repository compliant with [standard]
```

#### ❌ **فشل / Failure**
```
❌ FAILURE: Found [X] violations in [Guard Name]
🔍 Check reports/guards/[guard]_report_[timestamp].txt
```

#### ⚠️ **تحذير / Warning**
```
⚠️ WARNING: [X] potential issues detected
📋 Review reports/guards/[guard]_report_[timestamp].txt
```

### 3.3 تكامل CI/CD

#### 🚀 **في GitHub Actions:**
```yaml
- name: Run Guards
  run: |
    node scripts/guards/contracts-integrity-guard.js
    node scripts/guards/legacy-files-guard.js
    node scripts/guards/reports-naming-guard.js
```

#### 📈 **Status Checks:**
- **Required**: Guards must pass for PR merge
- **Blocking**: Failed guards prevent deployment
- **Reporting**: Results posted as PR comments

---

## 🎯 **4. دليل الاستخدام / Usage Guide**

### 4.1 الاستخدام المحلي

#### 🚀 **تشغيل حارس واحد:**
```bash
# Node.js guards
node scripts/guards/contracts-integrity-guard.js
node scripts/guards/legacy-files-guard.js
node scripts/guards/reports-naming-guard.js

# PowerShell guards
powershell scripts/guards/repo-structure-guard.ps1
powershell scripts/guards/master-files-location-guard.ps1
powershell scripts/guards/ia-map-location-guard.ps1
```

#### 🔄 **تشغيل جميع الحراس:**
```bash
# استخدام script شامل
node scripts/run_all_guards.ts

# أو يدوياً
npm run guards:all
```

### 4.2 قراءة التقارير

#### 📊 **موقع التقارير:**
```
reports/guards/
├── contracts_integrity_guard_report_20251130.txt
├── legacy_files_guard_report_20251130.txt
├── reports_naming_guard_report_20251130.txt
└── ...
```

#### 📖 **فهم محتوى التقرير:**
```text
📊 Report Header
- Date/time of execution
- Guard version
- Scan parameters

📋 Violations List
- File path
- Violation type
- Expected vs actual
- Severity level

📈 Summary Statistics
- Total files scanned
- Violations found
- Compliance percentage
```

### 4.3 إصلاح المخالفات

#### 🔧 **للملفات المفقودة:**
```bash
# إنشاء الملف المطلوب
touch contracts/master/Master_OpenAPI.yaml

# أو نسخ من المصدر الصحيح
cp registry/master/Master_OAS_OPERATIONS.csv contracts/master/Master_OpenAPI.yaml
```

#### 📝 **للتسمية الخاطئة:**
```bash
# إعادة تسمية الملف
mv "Old-Name.csv" "old_name_20251130.csv"

# فحص النتيجة
node scripts/guards/reports-naming-guard.js
```

#### 📁 **للموقع الخاطئ:**
```bash
# نقل الملف للمكان الصحيح
mv apps/old_file.txt legacy/apps/

# فحص النتيجة
node scripts/guards/legacy-files-guard.js
```

---

## 🎯 **5. استكشاف الأخطاء / Troubleshooting**

### 5.1 أخطاء شائعة

#### ❌ **Module Not Found:**
```
Error: Cannot find module 'fs'
Solution: npm install fs
```

#### ❌ **Permission Denied:**
```
Error: EACCES: permission denied
Solution: chmod +x scripts/guards/*.js
```

#### ❌ **Config File Missing:**
```
Error: Cannot find config file
Solution: Verify config/STRUCT_REPO_TREE_TARGET.json exists
```

### 5.2 تشخيص المشاكل

#### 🔍 **فحص البيئة:**
```bash
# التحقق من Node.js
node --version

# التحقق من npm
npm --version

# التحقق من الملفات المطلوبة
ls -la scripts/guards/
ls -la config/
```

#### 📊 **فحص السجلات:**
```bash
# قراءة آخر تقرير
cat reports/guards/$(ls -t reports/guards/ | head -1)

# فحص تفاصيل الخطأ
tail -20 reports/guards/*report*.txt
```

#### 🔄 **إعادة التشغيل:**
```bash
# مسح الـ cache
rm -rf node_modules/.cache

# إعادة تثبيت التبعيات
npm ci

# تشغيل الحارس مرة أخرى
node scripts/guards/contracts-integrity-guard.js
```

### 5.3 الدعم الفني

#### 📞 **قنوات الدعم:**
- **Technical Issues**: Create GitHub issue with "guards" label
- **Configuration Help**: architecture@bthwani.com
- **Training**: hr@bthwani.com

#### 📚 **الموارد:**
- `docs/REPO_STRUCTURE_AND_SSOT.md` - دليل الهيكل
- `training/team_training_guide.md` - دليل التدريب
- `config/STRUCT_REPO_TREE_TARGET.json` - التكوين

---

## 🎯 **6. التطوير والصيانة / Development & Maintenance**

### 6.1 إضافة حارس جديد

#### 📝 **الخطوات:**
1. **تحديد الغرض**: ما الذي سيتحقق منه الحارس؟
2. **كتابة الكود**: إنشاء script في scripts/guards/
3. **إضافة التكوين**: تحديث config/STRUCT_REPO_TREE_TARGET.json
4. **كتابة الاختبارات**: إنشاء unit tests
5. **تحديث الوثائق**: إضافة للدليل
6. **تكامل CI/CD**: إضافة للـ pipelines

#### 🏗️ **قالب الحارس:**
```javascript
#!/usr/bin/env node

/**
 * [Guard Name] Guard
 * Purpose: [Brief description]
 */

const fs = require('fs');
const path = require('path');

class [GuardName]Guard {
  constructor() {
    this.name = '[Guard Name]';
    this.config = this.loadConfig();
  }

  loadConfig() {
    // Load configuration
  }

  scan() {
    // Perform scanning logic
  }

  validate() {
    // Apply validation rules
  }

  report() {
    // Generate report
  }

  run() {
    console.log(`🔍 ${this.name} Guard - Starting scan...`);

    try {
      const results = this.scan();
      const violations = this.validate(results);

      if (violations.length === 0) {
        console.log(`✅ SUCCESS: ${this.name} validation passed`);
        return true;
      } else {
        console.log(`❌ FAILURE: Found ${violations.length} violations`);
        this.report(violations);
        return false;
      }
    } catch (error) {
      console.error(`💥 ERROR: ${error.message}`);
      return false;
    }
  }
}

// Run the guard
if (require.main === module) {
  const guard = new [GuardName]Guard();
  process.exit(guard.run() ? 0 : 1);
}

module.exports = [GuardName]Guard;
```

### 6.2 صيانة الحراس

#### 📅 **الجدول الزمني:**
- **يومي**: فحص سجلات الأخطاء
- **أسبوعي**: مراجعة تقارير الأداء
- **شهري**: تحديث التكوين حسب الحاجة
- **ربع سنوي**: تقييم فعالية الحراس

#### 🔧 **التحسينات المخططة:**
- **Performance**: تحسين سرعة الفحص
- **Accuracy**: زيادة دقة الكشف
- **User Experience**: رسائل خطأ أوضح
- **Integration**: دعم أكبر للغات والأطر

---

## 🎯 **7. المراجع والدعم / References & Support**

### 7.1 المراجع الأساسية

#### 📖 **الوثائق:**
- `docs/REPO_STRUCTURE_AND_SSOT.md` - دليل الهيكل والـ SSoT
- `docs/README.md` - دليل الوثائق العام
- `training/team_training_guide.md` - دليل التدريب

#### 🛠️ **الأدوات:**
- `scripts/guards/` - جميع سكريبتات الحراس
- `config/STRUCT_REPO_TREE_TARGET.json` - ملف التكوين
- `reports/guards/` - تقارير الحراس

#### 📊 **المقاييس:**
- `artifacts/final-build/FINAL_SUMMARY.md` - الملخص النهائي
- `registry/SSoT_INDEX.json` - فهرس SSoT
- `registry/APPROVALS_LOG.md` - سجل الموافقات

### 7.2 قائمة المراجع

#### 🔗 **روابط مفيدة:**
- [Repository Structure Guide](docs/REPO_STRUCTURE_AND_SSOT.md)
- [Team Training Guide](training/team_training_guide.md)
- [CI/CD Workflows](.github/workflows/)
- [Quality Metrics](artifacts/final-build/FINAL_SUMMARY.md)

#### 👥 **نقاط الاتصال:**
- **Platform Governance**: platform-governance@bthwani.com
- **Architecture Team**: architecture@bthwani.com
- **Quality Assurance**: qa@bthwani.com
- **DevOps Team**: devops@bthwani.com

### 7.3 المساهمة

#### 🤝 **كيفية المساهمة:**
1. اقرأ دليل المساهمة
2. أنشئ issue للمشكلة أو الميزة
3. قدم pull request مع التغييرات
4. انتظر المراجعة والموافقة

#### 📝 **معايير الكود:**
- استخدم ESLint و Prettier
- اكتب اختبارات للكود الجديد
- حدث الوثائق حسب الحاجة
- اتبع اتفاقيات التسمية

---

## 📊 **الملحقات / Appendices**

### الملحق أ: أمثلة على الحراس
### الملحق ب: تنسيق التقارير
### الملحق ج: استكشاف الأخطاء التفصيلي

---

**Guards Documentation - Version 2.0**
**Last Updated:** November 30, 2025
**Status:** Active and Comprehensive** 🛡️
