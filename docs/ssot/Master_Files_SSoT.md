# 🏆 Master Files - Single Source of Truth (SSoT)

## 📋 **القاعدة الأساسية:**

**جميع ملفات Master يجب أن تكون في `registry/master/` فقط كمصدر رسمي وحيد للحقيقة.**

## 📁 **الملفات الرسمية المعتمدة (SSoT Core):**

| الملف | المسار الرسمي | الاستخدام |
|-------|---------------|-----------|
| **Master_OPERATIONS_UNIVERSE.csv** | `registry/master/Master_OPERATIONS_UNIVERSE.csv` | الكون الرئيسي للعمليات |
| **Master_OPERATIONS_UNIVERSE_normalized.csv** | `registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv` | الكون المطبوع والمنظم |
| **Master_OPERATIONS_UNIVERSE_surfaces_normalized.csv** | `registry/master/Master_OPERATIONS_UNIVERSE_surfaces_normalized.csv` | الكون للأسطح والواجهات |
| **Master_OpenAPI.yaml** | `registry/master/Master_OpenAPI.yaml` | مواصفات OpenAPI الرسمية |
| **Master_OAS_OPERATIONS.csv** | `registry/master/Master_OAS_OPERATIONS.csv` | عمليات OpenAPI المستخرجة |
| **Master_TRACEABILITY.csv** | `registry/master/Master_TRACEABILITY.csv` | جدول التتبع الرسمي |
| **IA_MAP.json** | `registry/ia/IA_MAP.json` | معمارية المعلومات الرسمية |

## 🚫 **الملفات الممنوع استخدامها كمصدر للحقيقة:**

### **Legacy Archive (أرشيف فقط):**
```
legacy/
├── openapi/Master_OpenAPI*.yaml           ❌ أرشيف تاريخي
├── operations/Master_OAS_OPERATIONS.csv   ❌ أرشيف تاريخي
├── operations/Master_TRACEABILITY.csv     ❌ أرشيف تاريخي
├── dashboards/Master_*.csv                ❌ أرشيف تاريخي
├── ia_archive/IA_MAP*.json                ❌ أرشيف IA تاريخي
└── scripts/*                              ❌ سكريبتات قديمة
```

### **ملفات التقارير/التشغيل (ليس SSoT):**
```
registry/master-ops/
├── Master_OAS_OPERATIONS.csv              ⚠️ تقارير/تشغيلي فقط
└── Master_TRACEABILITY.csv                ⚠️ تقارير/تشغيلي فقط
```

## 🔒 **قواعد الاستخدام:**

### ✅ **المسموح:**
- **قراءة من `registry/master/`** فقط للحصول على البيانات الرسمية
- **الكتابة إلى `registry/master/`** فقط للتحديثات الرسمية
- **استخدام ملفات `registry/master-ops/`** للتقارير والتشخيص فقط

### ❌ **الممنوع:**
- استخدام أي ملف من `legacy/` كمصدر للحقيقة
- الكتابة إلى أي ملف خارج `registry/master/`
- الاعتماد على ملفات `registry/master-ops/` في عمليات SSoT

## 🔧 **تحديث السكريبتات:**

تم تحديث جميع السكريبتات لتستخدم `registry/master/` فقط:
- ✅ `check-ssot-gaps-full.ps1`
- ✅ `check-master-global-consistency.ps1`
- ✅ جميع سكريبتات التحليل والفحص

## 📊 **التحقق من الامتثال:**

### **فحص الملفات المستخدمة:**
```bash
# يجب أن تظهر فقط ملفات registry/master/
find . -name "*Master_*.csv" -o -name "*Master_*.yaml" | grep -v legacy
```

### **فحص السكريبتات:**
```bash
# يجب أن تستخدم registry/master/ فقط
grep -r "registry/master" scripts/
```

## 🎯 **الغرض:**

هذا الملف يوضح بوضوح:
- **ما هو SSoT** (registry/master/ فقط)
- **ما هو أرشيف** (legacy/ فقط)
- **ما هو تقارير** (registry/master-ops/ فقط)

**يمنع أي لبس أو ارتباك مستقبلي في مصادر البيانات.** 🔒
