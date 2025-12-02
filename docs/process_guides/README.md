# Process Guides - دليل العمليات

## نظرة عامة

هذا المجلد يحتوي على أدلة عمليات مفصلة للمهام الشائعة في تطوير وصيانة BThwani Platform. كل دليل يغطي عملية محددة بالتفصيل مع أمثلة عملية وأفضل الممارسات.

This directory contains detailed process guides for common tasks in BThwani Platform development and maintenance. Each guide covers a specific process in detail with practical examples and best practices.

---

## 📋 **الأدلة المتاحة / Available Guides**

### 🏗️ **دليل الهيكل والتنظيم**
- [`repository_structure_guide.md`](repository_structure_guide.md) - دليل شامل لفهم واستخدام هيكل المستودع
- [`file_naming_conventions.md`](file_naming_conventions.md) - قواعد تسمية الملفات والمجلدات
- [`directory_purpose_guide.md`](directory_purpose_guide.md) - شرح غرض كل مجلد في المستودع

### 📋 **دليل SSoT والعقود**
- [`ssot_update_process.md`](ssot_update_process.md) - كيفية تحديث مصادر الحقيقة الوحيدة
- [`contract_validation_guide.md`](contract_validation_guide.md) - التحقق من صحة العقود
- [`openapi_maintenance.md`](openapi_maintenance.md) - صيانة ملفات OpenAPI

### 🔍 **دليل الحراس والجودة**
- [`guards_usage_guide.md`](guards_usage_guide.md) - كيفية استخدام وفهم نظام الحراس
- [`troubleshooting_guards.md`](troubleshooting_guards.md) - حل مشاكل الحراس الشائعة
- [`guard_failure_resolution.md`](guard_failure_resolution.md) - إصلاح فشل الحراس

### 🚀 **دليل التطوير اليومي**
- [`daily_development_workflow.md`](daily_development_workflow.md) - سير العمل اليومي للمطور
- [`code_review_checklist.md`](code_review_checklist.md) - قائمة فحص مراجعة الكود
- [`testing_best_practices.md`](testing_best_practices.md) - أفضل الممارسات في الاختبار

### 📊 **دليل التقارير والتحليل**
- [`reports_generation_guide.md`](reports_generation_guide.md) - كيفية إنشاء التقارير
- [`parity_analysis_guide.md`](parity_analysis_guide.md) - تحليل التوافق بين المكونات
- [`coverage_metrics_guide.md`](coverage_metrics_guide.md) - فهم مقاييس التغطية

### 🏛️ **دليل الحوكمة والموافقات**
- [`governance_approval_process.md`](governance_approval_process.md) - عملية الموافقة على التغييرات
- [`change_request_process.md`](change_request_process.md) - طلب تغييرات SSoT
- [`audit_trail_guide.md`](audit_trail_guide.md) - تتبع التغييرات والتدقيق

---

## 🎯 **كيفية استخدام الأدلة / How to Use the Guides**

### 📖 **للمبتدئين:**
1. ابدأ بقراءة `repository_structure_guide.md`
2. تعرف على `file_naming_conventions.md`
3. جرب `daily_development_workflow.md`

### 🔧 **للمطورين المتمرسين:**
1. راجع `guards_usage_guide.md`
2. تعمق في `ssot_update_process.md`
3. استخدم `troubleshooting_guards.md` عند الحاجة

### 👔 **لمديري المشاريع:**
1. اقرأ `governance_approval_process.md`
2. راجع `audit_trail_guide.md`
3. استخدم `parity_analysis_guide.md` للتقارير

---

## 📝 **المساهمة في الأدلة / Contributing to Guides**

### إضافة دليل جديد:
1. أنشئ ملف markdown في `docs/process_guides/`
2. اتبع التنسيق الموحد (انظر القالب أدناه)
3. أضف الدليل للقائمة في `README.md`
4. أرسل pull request

### قالب الدليل / Guide Template:
```markdown
# [عنوان الدليل] / [Guide Title]

## نظرة عامة / Overview

[وصف مختصر للغرض من الدليل]

## المتطلبات المسبقة / Prerequisites

[ما يحتاجه المستخدم لفهم الدليل]

## الخطوات التفصيلية / Detailed Steps

### الخطوة 1: [عنوان الخطوة]
[تفاصيل الخطوة مع أمثلة]

### الخطوة 2: [عنوان الخطوة]
[تفاصيل الخطوة مع أمثلة]

## أمثلة عملية / Practical Examples

[أمثلة حقيقية من المشروع]

## استكشاف الأخطاء / Troubleshooting

[المشاكل الشائعة وحلولها]

## أفضل الممارسات / Best Practices

[نصائح وتوصيات]

## المراجع / References

[روابط للوثائق ذات الصلة]
```

---

## 🔄 **تحديث الأدلة / Guide Updates**

### الجدول الزمني:
- **أسبوعي**: فحص الحاجة لتحديثات
- **شهري**: تحديث الأمثلة والإجراءات
- **ربع سنوي**: مراجعة شاملة وتحديث

### كيفية اقتراح تحديث:
1. أنشئ issue على GitHub
2. حدد الدليل والتغيير المطلوب
3. قدم المحتوى المقترح
4. انتظر المراجعة والدمج

---

## 📞 **الدعم والمساعدة / Support & Help**

### قنوات الدعم:
- **Technical Questions**: Create GitHub issue
- **Process Clarification**: architecture@bthwani.com
- **Training Requests**: hr@bthwani.com

### الموارد الإضافية:
- [`training/team_training_guide.md`](../../training/team_training_guide.md) - دليل التدريب الشامل
- [`scripts/guards/README.md`](../../scripts/guards/README.md) - وثائق الحراس
- [`docs/REPO_STRUCTURE_AND_SSOT.md`](../REPO_STRUCTURE_AND_SSOT.md) - دليل الهيكل العام

---

**Process Guides - Version 1.0**
**Last Updated:** November 30, 2025
**Guides Count:** 15 guides available** 📚
