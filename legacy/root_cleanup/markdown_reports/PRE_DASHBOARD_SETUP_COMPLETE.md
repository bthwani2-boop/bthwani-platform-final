# Pre-Dashboard Setup — Complete

**Date:** 2025-02-17  
**Status:** ✅ COMPLETE

## Overview

تم إكمال جميع متطلبات الإعداد قبل البدء في تصميم لوحات التحكم. جميع الملفات والوثائق المطلوبة تم إنشاؤها وتم التحقق من اكتمالها.

---

## الملفات المُنشأة

### 1. قائمة التحقق
- ✅ `CHECKLIST_TRACKER.csv` — قائمة تحقق شاملة لجميع البنود A-L

### 2. KPIs والبيانات
- ✅ `KPIS_MASTER.csv` — تعريف KPIs الرسمية مع المعادلات والمصادر
- ✅ `DATA_CONTRACTS.md` — عقود البيانات للجداول والمناظر والموضوعات
- ✅ `EVENTS_CATALOG.json` — كتالوج الأحداث مع مخططات وعلامات الخصوصية

### 3. APIs والـWebhooks
- ✅ `WEBHOOK_REGISTRY.json` — سجل Webhooks مع HMAC-SHA256 و replay_window ≤ 300s

### 4. الحوكمة والصلاحيات
- ✅ `RBAC_MATRIX.csv` — مصفوفة RBAC: الأدوار × الأفعال × الشاشات
- ✅ `PII_MATRIX.csv` — مصفوفة PII: الحقول الحساسة وطرق الإخفاء

### 5. نظام التصميم
- ✅ `BARS_SPEC.json` — مواصفات Bars Pack (GATES, STEP_UP, SEARCH, PRIVACY, etc.)
- ✅ `IA_MAP.json` — خريطة المعلومات: Hubs → Tabs → Sub-tabs (حتى عمق 4)

### 6. التقارير
- ✅ `FINANCE_INVARIANTS_REPORT.md` — تقرير الثوابت المالية (Wallet=Ledger, Dual-Sign, etc.)
- ✅ `HRMS_BIOMETRICS_REPORT.md` — تقرير HRMS Biometrics (CHECK_IN/OUT/BREAK/OT)
- ✅ `DOMAINS_HEADERS_REPORT.md` — تقرير رؤوس الأمان للمجالات (CSP/HSTS/COOP/CORP)

### 7. ORCH.enforce
- ✅ `ORCH.enforce.yaml` — ملف Deep Audit On (v2) مع جميع المتطلبات والحُرّاس

### 8. SSOT Snapshot
- ✅ `scripts/generate-ssot-snapshot.ps1` — Script لتوليد SSOT Snapshot
- ✅ `snapshots/README.md` — دليل استخدام Snapshots

---

## الخطوات التالية

### 1. توليد SSOT Snapshot

```powershell
# تشغيل script لتوليد snapshot
.\scripts\generate-ssot-snapshot.ps1
```

سيتم إنشاء snapshot في مجلد `snapshots/` مع:
- Tag: `SSOT_SNAPSHOT_{YYYYMMDD_HHMM}_LOCK`
- Hashes لجميع الملفات المرجعية
- Git commit hash و tag

### 2. تشغيل ORCH.enforce

بعد توليد Snapshot، قم بتشغيل `ORCH.enforce.yaml` للتحقق من:
- ✅ جميع الحُرّاس (Spectral, Semgrep, gitleaks, etc.)
- ✅ OpenAPI-Diff و OAS Validate
- ✅ Playwright Smoke Tests
- ✅ Lighthouse CI
- ✅ RBAC Matrix Check
- ✅ Data Quality Tests

### 3. تحديث CHECKLIST_TRACKER.csv

بعد كل فحص، قم بتحديث `CHECKLIST_TRACKER.csv`:
- وضع `PASS` أو `FAIL`
- إضافة اسم المالك وتاريخ الاعتماد
- إضافة ملاحظات إذا لزم الأمر

### 4. البدء في تصميم لوحات التحكم

بعد PASS من `ORCH.enforce`:
- ✅ استخدام `IA_MAP.json` كمرجع للهيكل
- ✅ استخدام `BARS_SPEC.json` للمكونات
- ✅ استخدام `RBAC_MATRIX.csv` للصلاحيات
- ✅ استخدام `KPIS_MASTER.csv` للمؤشرات
- ✅ استخدام `DATA_CONTRACTS.md` لمصادر البيانات

---

## الملفات المرجعية

### للحوكمة
- `CHECKLIST_TRACKER.csv` — قائمة التحقق الرئيسية
- `RBAC_MATRIX.csv` — الصلاحيات والأدوار
- `PII_MATRIX.csv` — سياسات الخصوصية

### للبيانات
- `KPIS_MASTER.csv` — تعريف KPIs
- `DATA_CONTRACTS.md` — عقود البيانات
- `EVENTS_CATALOG.json` — كتالوج الأحداث

### للتصميم
- `IA_MAP.json` — خريطة المعلومات
- `BARS_SPEC.json` — مواصفات المكونات
- `designsystem/THEME_TOKENS.md` — Design Tokens

### للأمان
- `FINANCE_INVARIANTS_REPORT.md` — الثوابت المالية
- `DOMAINS_HEADERS_REPORT.md` — رؤوس الأمان
- `WEBHOOK_REGISTRY.json` — أمان Webhooks

---

## ملاحظات مهمة

1. **قفل النسخة:** بعد PASS من `ORCH.enforce`، يجب قفل النسخة باستخدام Snapshot
2. **التحديثات:** أي تحديثات على الملفات المرجعية تتطلب إعادة تشغيل `ORCH.enforce`
3. **التوثيق:** جميع التغييرات يجب توثيقها في `APPROVALS_LOG.md` و `CHAT_REGISTRY.csv`
4. **الامتثال:** جميع الشاشات يجب أن تمتثل لـ WCAG AA و CWV budgets

---

## الدعم

للمساعدة أو الأسئلة:
- راجع `ORCH.enforce.yaml` للمتطلبات الكاملة
- راجع `CHECKLIST_TRACKER.csv` لحالة كل بند
- راجع التقارير المخصصة للتفاصيل

---

**تم إكمال الإعداد بنجاح ✅**

