# DEC-ROUTES-PARITY
## Routes Parity & Traceability - Single Source of Truth Decision

**تاريخ القرار:** 2025-01-XX  
**الحالة:** ✅ **نافذ**  
**النطاق:** جميع الخدمات (DSH, AMN, WLT, ARB, KNZ, ESF, MRF, KWD, SND)  
**المسؤول:** Backend Routes & Contracts Governor

---

## القرار

### Single Source of Truth (SSoT) لـ Routes Parity & Traceability

المصادر التالية هي **SSoT** (Single Source of Truth) لحالة التطابق والتتبع بين Backend (OpenAPI) و Frontend (UI):

1. **`oas/master/Master_OpenAPI.yaml`** - المصدر الأساسي لجميع عمليات Backend API
   - يحتوي على جميع العمليات مع `operationId`, `tags`, `x-rbac-role`, `x-action-id`
   - يتم تحديثه تلقائياً من خلال `scripts/build-master-openapi.js`

2. **`traces/TRACE_TABLE.csv`** - السجل المركزي لربط العمليات بـ UI Flows
   - يحتوي على: `surface_id`, `screen_id`, `action_id`, `operation_id`, `method`, `path`, `rbac_role`, `trace_link_ok`, `notes`
   - يتم تحديثه يدوياً أو من خلال parity check scripts

3. **`**/TRACEABILITY.json`** - الملفات المحلية لكل تطبيق/لوحة تحكم
   - `apps/app-user/TRACEABILITY.json` - تطبيق المستخدم
   - `apps/app-partner/TRACEABILITY.json` - تطبيق الشريك
   - `apps/app-captain/TRACEABILITY.json` - تطبيق الكابتن
   - `apps/app-field/TRACEABILITY.json` - تطبيق الميدان
   - `dashboards/**/TRACEABILITY.json` - لوحات التحكم (إن وُجدت)
   - `web/**/TRACEABILITY.json` - واجهات الويب (إن وُجدت)

4. **`traces/TRACE_EXCEPTIONS.yaml`** - العمليات المستثناة من Traceability
   - `admin`: عمليات Admin فقط (غير متاحة للمستخدمين)
   - `webhook`: Webhooks (منصات خارجية)
   - `internal`: عمليات داخلية (خدمة-خدمة)
   - `needs_review`: عمليات تحتاج مراجعة

5. **`traces/ROUTES_MIGRATION_MAP.yaml`** - خريطة انتقال المسارات القديمة
   - `migrations`: المسارات القديمة → الجديدة
   - `orphans`: المسارات اليتيمة (تحتاج قرار منتج)

6. **`reports/routes_parity_report.csv`** - تقرير Parity (يتم توليده تلقائياً)
   - يتم إنشاؤه من خلال `scripts/check-routes-parity.ts`
   - يحتوي على: `operation_id`, `method`, `path`, `tags`, `classification`, `status`, `notes`

---

## السياق

### المشكلة

- عدم وجود SSoT واضح لربط Backend APIs بـ Frontend UI Flows
- صعوبة تتبع العمليات المفقودة أو اليتيمة
- عدم وجود آلية تلقائية للتحقق من التطابق
- صعوبة إدارة الاستثناءات (admin, webhook, internal)

### الحل

- توحيد جميع المصادر في SSoT موحد
- إنشاء آلية تلقائية للتحقق من Parity (`scripts/check-routes-parity.ts`)
- إنشاء Guard للحوكمة (`guards/META_GUARDS/guard-routes-parity.ts`)
- توثيق الاستثناءات في `TRACE_EXCEPTIONS.yaml`
- توثيق الانتقالات في `ROUTES_MIGRATION_MAP.yaml`

---

## التفاصيل

### 1. هيكل SSoT

```
oas/master/Master_OpenAPI.yaml          ← Backend API Contracts (SSoT)
traces/TRACE_TABLE.csv                   ← Central Traceability (SSoT)
**/TRACEABILITY.json                     ← Per-App Traceability (SSoT)
traces/TRACE_EXCEPTIONS.yaml             ← Exceptions (SSoT)
traces/ROUTES_MIGRATION_MAP.yaml         ← Migration Map (SSoT)
reports/routes_parity_report.csv         ← Generated Report (Read-only)
```

### 2. قواعد Parity

#### ✅ **Matched (موافق)**
- العملية موجودة في `Master_OpenAPI.yaml`
- العملية موثقة في `TRACE_TABLE.csv` أو `TRACEABILITY.json`
- الحالة: ✅ **OK**

#### ⚠️ **Backend-Only (يحتاج مراجعة)**
- العملية موجودة في `Master_OpenAPI.yaml`
- العملية **غير** موثقة في `TRACE_TABLE.csv` أو `TRACEABILITY.json`
- **إذا كانت user-facing (APP-*):** يجب إضافة traceability أو إضافتها إلى `TRACE_EXCEPTIONS.yaml`
- الحالة: ⚠️ **NEEDS_TRACEABILITY** أو **NEEDS_EXCEPTION**

#### 🔔 **Exception (مستثنى)**
- العملية موجودة في `TRACE_EXCEPTIONS.yaml`
- الحالة: 🔔 **OK** (مستثنى)

#### ❌ **Frontend-Only (يحتاج إصلاح)**
- العملية موجودة في Frontend Code
- العملية **غير** موجودة في `Master_OpenAPI.yaml`
- يجب إضافتها إلى OpenAPI أو إضافتها إلى `ROUTES_MIGRATION_MAP.yaml` كـ orphan
- الحالة: ❌ **NEEDS_BACKEND** أو **NEEDS_MIGRATION**

### 3. Guard Rules

#### **G-ROUTES-PARITY Guard**

- **Guard ID:** `G-ROUTES-PARITY`
- **المسؤول:** Backend Routes & Contracts Governor
- **الفحوصات:**
  1. ✅ كل عملية user-facing (APP-*) يجب أن تكون موثقة في TRACE_TABLE أو TRACEABILITY
  2. ⚠️ كل صف في TRACE_TABLE يجب أن يكون له تطابق في OpenAPI (إلا إذا كان في MIGRATION_MAP)
  3. 🔔 العمليات admin/webhook/internal يجب أن تكون في EXCEPTIONS

#### **Exit Codes**

- `0`: نجاح - لا توجد مشاكل حرجة
- `1`: فشل - توجد عمليات user-facing بدون traceability

### 4. Automation

#### **Parity Check Script**

- **الملف:** `scripts/check-routes-parity.ts`
- **الاستخدام:** `npm run check:routes-parity`
- **الإخراج:** `reports/routes_parity_report.csv`
- **الوظيفة:**
  - استخراج جميع العمليات من `Master_OpenAPI.yaml`
  - استخراج جميع الصفوف من `TRACE_TABLE.csv`
  - استخراج جميع الملفات من `**/TRACEABILITY.json`
  - استخراج الاستثناءات من `TRACE_EXCEPTIONS.yaml`
  - تصنيف تلقائي للعمليات (matched, backend-only, exception)
  - توليد تقرير CSV مفصل

#### **Routes Parity Guard**

- **الملف:** `guards/META_GUARDS/guard-routes-parity.ts`
- **الاستخدام:** `npm run guards:routes-parity` أو `npm run guards:meta`
- **الإخراج:** JSON GuardResult
- **الوظيفة:**
  - التحقق من وجود الملفات المطلوبة
  - التحقق من Traceability للعمليات user-facing
  - التحقق من تطابق TRACE_TABLE مع OpenAPI
  - إرجاع قائمة بالمشاكل (errors, warnings)

---

## العواقب

### ✅ **المزايا**

1. **وضوح SSoT:** مصدر واحد للحقيقة لجميع Routes & Traceability
2. **أتمتة:** آلية تلقائية للتحقق من Parity
3. **حوكمة:** Guard للحوكمة يمنع المشاكل قبل الدمج
4. **تتبع:** تقارير شاملة لجميع العمليات
5. **مرونة:** دعم الاستثناءات والانتقالات

### ⚠️ **المتطلبات**

1. **التزام:** يجب تحديث TRACE_TABLE و TRACEABILITY عند إضافة عمليات جديدة
2. **مراجعة:** مراجعة دورية للاستثناءات والانتقالات
3. **اختبار:** اختبار دوري لـ Parity Check Script و Guard
4. **توثيق:** توثيق أي تغييرات في SSoT

---

## التنفيذ

### المرحلة 1: ✅ الإعداد (مكتمل)
- ✅ إنشاء `TRACE_EXCEPTIONS.yaml`
- ✅ إنشاء `ROUTES_MIGRATION_MAP.yaml`
- ✅ إنشاء Parity Check Script
- ✅ إنشاء Routes Parity Guard

### المرحلة 2: ✅ التكامل (مكتمل)
- ✅ إضافة scripts إلى `package.json`
- ✅ تحديث `run_meta_guards.ts`

### المرحلة 3: ⏸️ التطبيق (قيد التنفيذ)
- ⏸️ تطبيق Fix Proposals من Phase 3
- ⏸️ تحديث TRACE_TABLE.csv
- ⏸️ تحديث TRACEABILITY.json files
- ⏸️ تحديث TRACE_EXCEPTIONS.yaml
- ⏸️ تحديث ROUTES_MIGRATION_MAP.yaml

### المرحلة 4: ⏸️ CI/CD Integration (قيد التنفيذ)
- ⏸️ إضافة Parity Check إلى CI/CD pipeline
- ⏸️ إضافة Guard إلى pre-commit hook (اختياري)

---

## المراجع

- `traces/REVIEW_REPORT_PRE_EXECUTION.md` - خطة التنفيذ الشاملة
- `traces/PHASE4_AUTOMATION_REPORT.md` - تقرير الأتمتة
- `traces/PHASE4_INTEGRATION_PROPOSALS.md` - اقتراحات التكامل
- `traces/PARITY_MODEL_DESIGN.md` - تصميم نموذج Parity
- `scripts/check-routes-parity.ts` - Parity Check Script
- `guards/META_GUARDS/guard-routes-parity.ts` - Routes Parity Guard

---

## الملاحظات

- هذا القرار يعتمد على المرحلة 4 (الأتمتة والحُرّاس) من `REVIEW_REPORT_PRE_EXECUTION.md`
- المرحلة 3 (Fix & Link) تنتظر الموافقة على Fix Proposals
- المرحلة 6 (Review & Testing) ستتبع بعد تطبيق Fix Proposals

---

**تم إنشاء القرار بواسطة:** AI Agent (Auto) - Backend Routes & Contracts Governor  
**تاريخ الإنشاء:** 2025-01-XX  
**الحالة:** ✅ **نافذ**  
**التحديث الأخير:** 2025-01-XX

