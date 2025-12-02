# قائمة المهام التفصيلية للتنفيذ
## BThwani Platform - Comprehensive Analysis Tasks

**تاريخ الإنشاء:** 2 ديسمبر 2025  
**الحالة:** جاهزة للمراجعة والموافقة  
**المرجع:** `COMPREHENSIVE_DEEP_ANALYSIS_TASKS_20251202.md`

---

## 📋 جدول المحتويات

1. [مهام Phase 1 - Low Risk (آمنة للتنفيذ المباشر)](#phase-1-low-risk)
2. [مهام Phase 2 - Medium Risk (تحتاج مراجعة)](#phase-2-medium-risk)
3. [مهام Phase 3 - High Risk (تحتاج قرار يدوي)](#phase-3-high-risk)
4. [بروتوكول التنفيذ](#execution-protocol)
5. [معايير القبول](#acceptance-criteria)

---

## <a name="phase-1-low-risk"></a>Phase 1: Low Risk Tasks (آمنة للتنفيذ المباشر)

### Task-01 [ENRICH] [Low Risk] ✅ Safe to Execute
**العنوان:** إثراء Master_OPERATIONS - ملء الأعمدة الفارغة

**الهدف:** ملء `surface_id`, `dashboard_tab_id`, `action_id` في `Master_OPERATIONS_UNIVERSE_normalized.csv`

**المصادر:**
- `registry/master-ops/Master_TRACEABILITY.csv` (Surface, ScreenId)
- `contracts/ia/IA_MAP.json` (tab_id)
- `oas/services/*/openapi.yaml` (x-action-id, x-entity-code)

**الخطوات:**
1. قراءة `Master_OPERATIONS_UNIVERSE_normalized.csv`
2. تحديد الصفوف التي فيها:
   - `surface_id` فارغ أو `USER`
   - `dashboard_tab_id` فارغ
   - `action_id` فارغ
3. لكل صف:
   - البحث عن `op_uid` في `Master_TRACEABILITY` → استخراج `Surface`
   - البحث عن `Surface` في `IA_MAP` → استخراج `tab_id`
   - البحث عن `path` في service-level OpenAPI → استخراج `x-action-id`
4. ملء الأعمدة الفارغة فقط (لا تعديل للقيم الموجودة)
5. حفظ الملف

**الملفات المتأثرة:**
- `registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv` (تحديث)

**العدد المتوقع:** ~500-1000 صف

**الوقت المتوقع:** 30-60 دقيقة

**معايير القبول:**
- ✅ جميع الصفوف user-facing لها `surface_id` صحيح
- ✅ جميع الصفوف dashboard لها `dashboard_tab_id` صحيح
- ✅ جميع الصفوف لها `action_id` صحيح (إن وجد في OpenAPI)
- ✅ لا تعديل على القيم الموجودة

**الأولوية:** High

---

### Task-02 [ENRICH] [Low Risk] ✅ Safe to Execute
**العنوان:** إثراء Master_RUNTIME_VARS - إضافة أعمدة

**الهدف:** إضافة أعمدة `description`, `service`, `type`, `default_value`, `required`, `source_file` إلى `Master_RUNTIME_VARS_CATALOG.csv`

**المصادر:**
- `services/*/src/config/*.ts` (config definitions)
- `.env.example` (var definitions + comments)
- الكود (process.env.* usage)

**الخطوات:**
1. قراءة `Master_RUNTIME_VARS_CATALOG.csv` (633 vars)
2. إنشاء أعمدة جديدة:
   ```csv
   key,description,service,type,default_value,required,source_file
   ```
3. لكل `key`:
   - البحث في `services/*/src/config/*.ts` → استخراج `description`, `type`, `default_value`
   - البحث في `.env.example` → استخراج `description` (من comments)
   - تحديد `service` من prefix (مثلًا: `VAR_AMN_*` → `AMN`)
   - تحديد `required` (true إذا لا يوجد default value)
4. ملء الأعمدة
5. حفظ الملف

**الملفات المتأثرة:**
- `registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv` (تحديث - إضافة أعمدة)

**العدد المتوقع:** 633 صف (جميع الصفوف)

**الوقت المتوقع:** 45-90 دقيقة

**معايير القبول:**
- ✅ جميع الصفوف لها `description` واضح
- ✅ جميع الصفوف لها `service` محدد
- ✅ جميع الصفوف لها `type` صحيح (string, number, boolean, array)
- ✅ جميع الصفوف لها `default_value` (إن وجد)
- ✅ جميع الصفوف لها `required` (true/false)

**الأولوية:** High

---

### Task-03 [ADD] [Low Risk] ✅ Safe to Execute
**العنوان:** إضافة Backend-Only Operations إلى Master_OPERATIONS

**الهدف:** إضافة العمليات الموجودة في Backend controllers لكن ليست في Master_OPERATIONS

**المصادر:**
- `services/*/src/interfaces/controllers/*.controller.ts` (94+ controllers)

**الخطوات:**
1. استخراج كل endpoints من controllers:
   ```typescript
   @Controller('api/captain')
   export class DshCaptainTiersController {
     @Get('profile')  // → DSH:GET:/api/captain/profile
     @Post('ratings')  // → DSH:POST:/api/captain/ratings
   }
   ```
2. بناء `op_uid` لكل endpoint: `{service}:{method}:{path}`
3. قراءة `Master_OPERATIONS_UNIVERSE_normalized.csv`
4. لكل `op_uid`:
   - البحث في Master_OPERATIONS
   - إذا غير موجود → إضافة صف جديد
5. ملء الأعمدة:
   ```csv
   op_uid,op_type,service_code,http_method,path_or_route,source_file,is_from_code,category,priority_score
   ```
6. حفظ الملف

**الملفات المتأثرة:**
- `registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv` (إضافة صفوف)

**العدد المتوقع:** ~50-100 عملية

**الوقت المتوقع:** 60-120 دقيقة

**معايير القبول:**
- ✅ كل endpoint في Backend موجود في Master_OPERATIONS
- ✅ جميع الصفوف الجديدة لها `op_uid` فريد
- ✅ جميع الصفوف الجديدة لها `service_code` صحيح
- ✅ `is_from_code = true` لجميع الصفوف الجديدة

**الأولوية:** High

---

### Task-04 [ADD] [Low Risk] ✅ Safe to Execute
**العنوان:** إضافة Service-Level Operations إلى Master_OpenAPI

**الهدف:** إضافة العمليات الموجودة في service-level OpenAPI لكن ليست في Master_OpenAPI

**المصادر:**
- `oas/services/*/openapi.yaml` (17 service specs)

**الخطوات:**
1. قراءة كل `oas/services/*/openapi.yaml`
2. استخراج كل `paths` و `operationId`
3. قراءة `oas/Master_OpenAPI.yaml`
4. لكل `operationId`:
   - البحث في Master_OpenAPI
   - إذا غير موجود → إضافة path جديد
5. نسخ التعريف الكامل من service-level إلى Master
6. حفظ الملف

**الملفات المتأثرة:**
- `oas/Master_OpenAPI.yaml` (إضافة paths)

**العدد المتوقع:** ~20-50 عملية

**الوقت المتوقع:** 30-60 دقيقة

**معايير القبول:**
- ✅ كل operation في service-level OpenAPI موجود في Master_OpenAPI
- ✅ جميع التعريفات كاملة (parameters, requestBody, responses)
- ✅ جميع الـ tags صحيحة
- ✅ OpenAPI validation يمر بنجاح (`pnpm run oas:lint:master`)

**الأولوية:** High

---

### Task-05 [ADD] [Low Risk] ✅ Safe to Execute
**العنوان:** إضافة Frontend Screens إلى Master_SCREENS

**الهدف:** إضافة الشاشات الموجودة في Frontend لكن ليست في Master_SCREENS

**المصادر:**
- `apps/*/src/screens/**/*.tsx` (109+ files في app-user فقط)
- `web/*/src/**/*.tsx` (27+ files في webapp فقط)

**الخطوات:**
1. استخراج كل screens من Frontend:
   ```typescript
   // apps/app-user/src/screens/dsh/DshOrdersScreen.tsx
   export const DshOrdersScreen = () => { ... }
   // → ScreenId: APP_USER_DSH_ORDERS
   ```
2. بناء `ScreenId` لكل screen:
   - Format: `{SURFACE}_{SERVICE}_{SCREEN_NAME}`
   - مثال: `APP_USER_DSH_ORDERS`, `WEB_PARTNER_ORDERS_LIST`
3. قراءة `Master_SCREENS_CATALOG.csv`
4. لكل `ScreenId`:
   - البحث في Master_SCREENS
   - إذا غير موجود → إضافة صف جديد
5. ملء الأعمدة:
   ```csv
   SourceFile,SurfaceId,ScreenId,ScreenTitle,RelatedService,MainEndpoint,Role,Status
   ```
6. حفظ الملف

**الملفات المتأثرة:**
- `registry/master-ops/Master_SCREENS_CATALOG.csv` (إضافة صفوف)

**العدد المتوقع:** ~30-60 شاشة

**الوقت المتوقع:** 60-120 دقيقة

**معايير القبول:**
- ✅ كل screen في Frontend موجود في Master_SCREENS
- ✅ جميع الصفوف الجديدة لها `ScreenId` فريد
- ✅ جميع الصفوف الجديدة لها `SurfaceId` صحيح
- ✅ `Status = ACTIVE` لجميع الصفوف الجديدة

**الأولوية:** High

---

### Task-06 [ADD] [Low Risk] ✅ Safe to Execute
**العنوان:** إضافة Runtime Vars إلى Master_RUNTIME_VARS

**الهدف:** إضافة المتغيرات الموجودة في الكود لكن ليست في Master_RUNTIME_VARS

**المصادر:**
- الكود (process.env.* usage)
- `.env.example`
- `services/*/src/config/*.ts`

**الخطوات:**
1. استخراج كل `process.env.*` من الكود:
   ```typescript
   const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
   // → key: NEXT_PUBLIC_API_URL
   ```
2. استخراج كل متغير من `.env.example`
3. قراءة `Master_RUNTIME_VARS_CATALOG.csv`
4. لكل `key`:
   - البحث في Master_RUNTIME_VARS
   - إذا غير موجود → إضافة صف جديد
5. ملء الأعمدة (من Task-02)
6. حفظ الملف

**الملفات المتأثرة:**
- `registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv` (إضافة صفوف)

**العدد المتوقع:** ~50-100 متغير

**الوقت المتوقع:** 45-90 دقيقة

**معايير القبول:**
- ✅ كل متغير في الكود موجود في Master_RUNTIME_VARS
- ✅ كل متغير في `.env.example` موجود في Master_RUNTIME_VARS
- ✅ جميع الصفوف الجديدة لها `key` فريد
- ✅ جميع الأعمدة مملوءة

**الأولوية:** Medium

---

### Task-07 [REFINE] [Low Risk] ✅ Safe to Execute
**العنوان:** تحديث Status في Master_SCREENS

**الهدف:** تحديث `Status` column في `Master_SCREENS_CATALOG.csv` من `DRAFT` إلى `ACTIVE` أو `DEPRECATED`

**المصادر:**
- الكود الفعلي (`apps/*/src/screens/**/*.tsx`, `web/*/src/**/*.tsx`)

**الخطوات:**
1. قراءة `Master_SCREENS_CATALOG.csv`
2. لكل صف:
   - استخراج `SourceFile`
   - التحقق من وجود الملف في الكود
   - إذا موجود → `Status = ACTIVE`
   - إذا غير موجود → `Status = DEPRECATED`
3. تحديث الـ `Status`
4. حفظ الملف

**الملفات المتأثرة:**
- `registry/master-ops/Master_SCREENS_CATALOG.csv` (تحديث `Status` column)

**العدد المتوقع:** ~38,776 صف (جميع الصفوف)

**الوقت المتوقع:** 30-60 دقيقة

**معايير القبول:**
- ✅ كل screen موجود في الكود → `Status = ACTIVE`
- ✅ كل screen غير موجود في الكود → `Status = DEPRECATED`
- ✅ لا صفوف بـ `Status = DRAFT`

**الأولوية:** Medium

---

## <a name="phase-2-medium-risk"></a>Phase 2: Medium Risk Tasks (تحتاج مراجعة)

### Task-08 [ENRICH] [Medium Risk] ⚠️ Needs Review
**العنوان:** إثراء Master_SCREENS - ملء الأعمدة الفارغة

**الهدف:** ملء `ScreenTitle`, `RelatedService`, `MainEndpoint` في `Master_SCREENS_CATALOG.csv`

**المصادر:**
- الكود الفعلي (`apps/*/src/screens/**/*.tsx`)
- `Master_TRACEABILITY.csv` (OperationId → MainEndpoint)
- `contracts/ia/IA_MAP.json` (screen titles)

**الخطوات:**
1. قراءة `Master_SCREENS_CATALOG.csv`
2. تحديد الصفوف التي فيها:
   - `ScreenTitle` فارغ أو مشوه (encoding issue)
   - `RelatedService` فارغ
   - `MainEndpoint` فارغ
3. لكل صف:
   - البحث عن `ScreenId` في الكود → استخراج title من component
   - البحث عن `ScreenId` في `IA_MAP` → استخراج `name_ar`
   - البحث عن `ScreenId` في `Master_TRACEABILITY` → استخراج `OperationId` → `MainEndpoint`
   - استنتاج `RelatedService` من `ScreenId` prefix أو `MainEndpoint`
4. ملء الأعمدة الفارغة فقط
5. حفظ الملف

**الملفات المتأثرة:**
- `registry/master-ops/Master_SCREENS_CATALOG.csv` (تحديث)

**العدد المتوقع:** ~10,000-20,000 صف

**الوقت المتوقع:** 120-180 دقيقة

**معايير القبول:**
- ✅ جميع الصفوف لها `ScreenTitle` واضح (عربي صحيح)
- ✅ جميع الصفوف لها `RelatedService` صحيح
- ✅ جميع الصفوف user-facing لها `MainEndpoint` صحيح
- ✅ لا تعديل على القيم الموجودة

**الأولوية:** High

**التحذير:** حجم كبير (38K سطر) - يحتاج مراجعة بعد التنفيذ

---

### Task-09 [ENRICH] [Medium Risk] ⚠️ Needs Review
**العنوان:** إثراء Master_TRACEABILITY - ملء الأعمدة الفارغة

**الهدف:** ملء `Method`, `Path`, `surfaceId` في `Master_TRACEABILITY.csv`

**المصادر:**
- `Master_OPERATIONS` (method, path)
- `Master_SCREENS` (SurfaceId)

**الخطوات:**
1. قراءة `Master_TRACEABILITY.csv`
2. تحديد الصفوف التي فيها:
   - `Method` فارغ
   - `Path` فارغ
   - `surfaceId` فارغ أو غير موحد
3. لكل صف:
   - البحث عن `OperationId` في `Master_OPERATIONS` → استخراج `http_method`, `path_or_route`
   - البحث عن `ScreenId` في `Master_SCREENS` → استخراج `SurfaceId`
4. ملء الأعمدة الفارغة فقط
5. توحيد format الـ `surfaceId` (مثلًا: `APP-USER`, `APP-CAPTAIN`, `DASH-ADMIN`)
6. حفظ الملف

**الملفات المتأثرة:**
- `registry/master-ops/Master_TRACEABILITY.csv` (تحديث)

**العدد المتوقع:** ~20,000-30,000 صف

**الوقت المتوقع:** 120-180 دقيقة

**معايير القبول:**
- ✅ جميع الصفوف لها `Method` صحيح
- ✅ جميع الصفوف لها `Path` صحيح
- ✅ جميع الصفوف لها `surfaceId` موحد
- ✅ لا تعديل على القيم الموجودة

**الأولوية:** High

**التحذير:** حجم كبير (55K سطر) - يحتاج مراجعة بعد التنفيذ

---

### Task-10 [ADD] [Medium Risk] ⚠️ Needs Review
**العنوان:** إضافة Traces للـ Orphan Operations

**الهدف:** إضافة traces للعمليات الموجودة في Master_OPERATIONS لكن ليست في Master_TRACEABILITY

**المصادر:**
- `Master_OPERATIONS` (operations)
- `Master_SCREENS` (screens)
- `contracts/ia/IA_MAP.json` (hubs/tabs/screens mapping)
- الكود (استنتاج من usage)

**الخطوات:**
1. قراءة `Master_OPERATIONS_UNIVERSE_normalized.csv`
2. قراءة `Master_TRACEABILITY.csv`
3. تحديد operations بدون traces:
   ```sql
   SELECT op_uid FROM Master_OPERATIONS
   WHERE op_uid NOT IN (SELECT OperationId FROM Master_TRACEABILITY)
   ```
4. لكل orphan operation:
   - تحديد `surface_id` من `Master_OPERATIONS`
   - البحث في `IA_MAP` عن screens مرتبطة بنفس الـ service
   - استنتاج `ScreenId` المناسب
   - إضافة صف جديد إلى `Master_TRACEABILITY`
5. حفظ الملف

**الملفات المتأثرة:**
- `registry/master-ops/Master_TRACEABILITY.csv` (إضافة صفوف)

**العدد المتوقع:** ~200-500 trace

**الوقت المتوقع:** 120-240 دقيقة

**معايير القبول:**
- ✅ كل operation user-facing لها trace واحد على الأقل
- ✅ جميع الـ traces الجديدة صالحة (OperationId + ScreenId موجودين)
- ✅ جميع الـ traces الجديدة لها `Surface` صحيح

**الأولوية:** High

**التحذير:** يحتاج استنتاج ذكي - قد يحتاج مراجعة يدوية

---

### Task-11 [ADD] [Medium Risk] ⚠️ Needs Review
**العنوان:** إضافة Traces للـ Orphan Screens

**الهدف:** إضافة traces للشاشات الموجودة في Master_SCREENS لكن ليست في Master_TRACEABILITY

**المصادر:**
- `Master_SCREENS` (screens)
- `Master_OPERATIONS` (operations)
- الكود (استنتاج من usage)

**الخطوات:**
1. قراءة `Master_SCREENS_CATALOG.csv`
2. قراءة `Master_TRACEABILITY.csv`
3. تحديد screens بدون traces:
   ```sql
   SELECT ScreenId FROM Master_SCREENS
   WHERE ScreenId NOT IN (SELECT ScreenId FROM Master_TRACEABILITY)
   AND Status = 'ACTIVE'
   ```
4. لكل orphan screen:
   - تحديد `RelatedService` من `Master_SCREENS`
   - البحث في `Master_OPERATIONS` عن operations مرتبطة بنفس الـ service
   - استنتاج `OperationId` المناسب (من `MainEndpoint` أو من الكود)
   - إضافة صف جديد إلى `Master_TRACEABILITY`
5. حفظ الملف

**الملفات المتأثرة:**
- `registry/master-ops/Master_TRACEABILITY.csv` (إضافة صفوف)

**العدد المتوقع:** ~100-300 trace

**الوقت المتوقع:** 90-180 دقيقة

**معايير القبول:**
- ✅ كل screen active لها trace واحد على الأقل
- ✅ جميع الـ traces الجديدة صالحة (OperationId + ScreenId موجودين)
- ✅ جميع الـ traces الجديدة لها `Surface` صحيح

**الأولوية:** High

**التحذير:** يحتاج استنتاج ذكي - قد يحتاج مراجعة يدوية

---

### Task-12 [REFINE] [Medium Risk] ⚠️ Needs Review
**العنوان:** إصلاح Encoding في Master_SCREENS

**الهدف:** إصلاح النصوص العربية المشوهة في `Master_SCREENS_CATALOG.csv`

**المصادر:**
- الملف الحالي (encoding خاطئ)

**الخطوات:**
1. قراءة `Master_SCREENS_CATALOG.csv` بـ encoding صحيح (UTF-8)
2. تحديد الأعمدة التي فيها نصوص مشوهة:
   - `ScreenTitle`: `"Ù‚Ø§Ø¦Ù…Ø© Ø§Ù„Ø·Ù„Ø¨Ø§Øª"` → `"قائمة الطلبات"`
3. إصلاح الـ encoding لكل نص مشوه
4. حفظ الملف بـ UTF-8 with BOM

**الملفات المتأثرة:**
- `registry/master-ops/Master_SCREENS_CATALOG.csv` (تحديث encoding)

**العدد المتوقع:** ~10,000-20,000 صف

**الوقت المتوقع:** 30-60 دقيقة

**معايير القبول:**
- ✅ جميع النصوص العربية واضحة وصحيحة
- ✅ الملف محفوظ بـ UTF-8 with BOM
- ✅ لا تغيير في البيانات (فقط encoding)

**الأولوية:** Medium

**التحذير:** يجب عمل backup قبل التنفيذ

---

### Task-13 [REFINE] [Medium Risk] ⚠️ Needs Review
**العنوان:** توحيد OperationId Format في Master_TRACEABILITY

**الهدف:** توحيد format الـ `OperationId` في `Master_TRACEABILITY.csv`

**المصادر:**
- `Master_TRACEABILITY` (format مختلط)
- `Master_OPERATIONS` (op_uid format)

**الخطوات:**
1. قراءة `Master_TRACEABILITY.csv`
2. تحديد format موحد: `{service}_{operation_name}` (مثلًا: `amn_trip_get`)
3. لكل صف:
   - إذا كان `OperationId` بـ format `AMN:GET:/api/amn/trips` → تحويل إلى `amn_trip_get`
   - التحقق من أن الـ `OperationId` الجديد موجود في `Master_OPERATIONS`
4. تحديث الـ `OperationId`
5. حفظ الملف

**الملفات المتأثرة:**
- `registry/master-ops/Master_TRACEABILITY.csv` (تحديث `OperationId` format)

**العدد المتوقع:** ~20,000-30,000 صف

**الوقت المتوقع:** 60-120 دقيقة

**معايير القبول:**
- ✅ جميع `OperationId` بـ format موحد
- ✅ جميع `OperationId` موجودة في `Master_OPERATIONS`
- ✅ لا traces مكسورة

**الأولوية:** Medium

**التحذير:** يجب عمل backup قبل التنفيذ

---

### Task-14 [REFINE] [Medium Risk] ⚠️ Needs Review
**العنوان:** توحيد Surface Format في Master_TRACEABILITY

**الهدف:** توحيد format الـ `Surface` في `Master_TRACEABILITY.csv`

**المصادر:**
- `Master_TRACEABILITY` (format مختلط)

**الخطوات:**
1. قراءة `Master_TRACEABILITY.csv`
2. تحديد format موحد: `APP-USER`, `APP-CAPTAIN`, `APP-PARTNER`, `APP-FIELD`, `DASH-ADMIN`, etc.
3. لكل صف:
   - إذا كان `Surface` = `app-captain:amn/trip-details` → تحويل إلى `APP-CAPTAIN`
   - إذا كان `Surface` = `medium` أو `low` → استنتاج من `ScreenId`
   - إذا كان `Surface` = `APP-APP-USER` → تحويل إلى `APP-USER`
4. تحديث الـ `Surface`
5. حفظ الملف

**الملفات المتأثرة:**
- `registry/master-ops/Master_TRACEABILITY.csv` (تحديث `Surface` format)

**العدد المتوقع:** ~20,000-30,000 صف

**الوقت المتوقع:** 60-120 دقيقة

**معايير القبول:**
- ✅ جميع `Surface` بـ format موحد
- ✅ جميع `Surface` صحيحة ومطابقة لـ `ScreenId`
- ✅ لا قيم غريبة (`medium`, `low`, `APP-APP-USER`)

**الأولوية:** Medium

**التحذير:** يجب عمل backup قبل التنفيذ

---

### Task-15 [REFINE] [Medium Risk] ⚠️ Needs Review
**العنوان:** حذف Invalid Traces

**الهدف:** حذف traces التي تشير إلى operations/screens غير موجودة

**المصادر:**
- `Master_TRACEABILITY` (traces)
- `Master_OPERATIONS` (operations)
- `Master_SCREENS` (screens)

**الخطوات:**
1. قراءة `Master_TRACEABILITY.csv`
2. لكل trace:
   - التحقق من وجود `OperationId` في `Master_OPERATIONS`
   - التحقق من وجود `ScreenId` في `Master_SCREENS`
3. تحديد traces غير صالحة:
   - `OperationId` غير موجود
   - `ScreenId` غير موجود
4. حذف الصفوف غير الصالحة
5. حفظ الملف

**الملفات المتأثرة:**
- `registry/master-ops/Master_TRACEABILITY.csv` (حذف صفوف)

**العدد المتوقع:** ~100-500 صف (للحذف)

**الوقت المتوقع:** 30-60 دقيقة

**معايير القبول:**
- ✅ جميع traces صالحة (OperationId + ScreenId موجودين)
- ✅ لا traces مكسورة

**الأولوية:** Medium

**التحذير:** يجب عمل backup قبل التنفيذ

---

## <a name="phase-3-high-risk"></a>Phase 3: High Risk Tasks (تحتاج قرار يدوي)

### Task-16 [REFINE] [High Risk] 🔴 Needs Manual Decision + Backup
**العنوان:** تنظيف Duplicates في Master_SCREENS

**الهدف:** حذف/دمج الصفوف المكررة في `Master_SCREENS_CATALOG.csv`

**المصادر:**
- `Master_SCREENS_CATALOG.csv` (38,776 سطر)

**الخطوات:**
1. **عمل backup أولاً:**
   ```bash
   cp registry/master-ops/Master_SCREENS_CATALOG.csv registry/master-ops/Master_SCREENS_CATALOG.csv.backup_$(date +%Y%m%d_%H%M%S)
   ```
2. قراءة الملف
3. تجميع حسب `ScreenId`
4. تحديد `ScreenId` المكررة (count > 1)
5. لكل duplicate group:
   - إذا كانت الصفوف متطابقة تمامًا → حذف الزائد (keep first)
   - إذا كانت مختلفة → دمج في صف واحد:
     - أخذ القيم غير الفارغة من كل صف
     - إذا كانت القيم متعارضة → إبقاء القيمة من الصف الأحدث (حسب `SourceFile`)
6. حفظ الملف

**الملفات المتأثرة:**
- `registry/master-ops/Master_SCREENS_CATALOG.csv` (حذف/دمج صفوف)

**العدد المتوقع:** ~10,000-20,000 صف (للحذف/دمج)

**الوقت المتوقع:** 180-360 دقيقة

**معايير القبول:**
- ✅ كل `ScreenId` فريد (count = 1)
- ✅ لا بيانات مفقودة بعد الدمج
- ✅ جميع الصفوف المدمجة لها أعمدة كاملة

**الأولوية:** High

**التحذير:** 
- ⚠️ **يجب عمل backup قبل التنفيذ!**
- ⚠️ **يجب مراجعة النتيجة يدويًا بعد التنفيذ!**
- ⚠️ **قد يؤثر على Master_TRACEABILITY (ScreenId references)**

---

### Task-17 [TBD] [High Risk] 🔴 Needs Manual Decision
**العنوان:** مراجعة Backend-Only Operations (689 عملية)

**الوصف:** حسب `SSOT_STATUS_CURRENT.md`، هناك **689 عملية** في Universe لكن ليست في OAS

**السؤال:** هل يجب إضافتها إلى Master_OpenAPI؟

**الخيارات:**
1. **إضافة الكل إلى Master_OpenAPI** (إذا كانت user-facing)
   - ✅ يحقق Parity 100%
   - ⚠️ قد يكون بعضها internal/system endpoints
2. **إضافة بعضها فقط** (حسب التصنيف)
   - ✅ يحافظ على نظافة OpenAPI
   - ⚠️ يحتاج تصنيف يدوي
3. **إضافتها إلى `traces/TRACE_EXCEPTIONS.yaml`** (إذا كانت system/internal)
   - ✅ يوثق السبب
   - ⚠️ لا يحسن Parity Ratio

**الخطوات المقترحة:**
1. استخراج قائمة الـ 689 عملية
2. تصنيفها حسب:
   - `surface_id` (APP-USER, APP-CAPTAIN, DASH-ADMIN, SYSTEM)
   - `category` (backend_implementation, system, internal)
   - `is_from_openapi` (false)
3. تحديد أي منها user-facing
4. اتخاذ قرار لكل فئة

**الملفات المتأثرة:**
- `oas/Master_OpenAPI.yaml` (إضافة paths)
- `traces/TRACE_EXCEPTIONS.yaml` (إضافة exceptions)

**الأولوية:** High

**التحذير:** يحتاج قرار يدوي من المستخدم

---

### Task-18 [TBD] [High Risk] 🔴 Needs Manual Decision
**العنوان:** مراجعة Duplicates في Master_SCREENS (38K سطر)

**الوصف:** الملف يحتوي على **38,776 سطر** - احتمال كبير لوجود duplicates

**السؤال:** هل الحجم الكبير طبيعي أم يحتوي على duplicates؟

**الخطوات المقترحة:**
1. تحليل الملف:
   ```bash
   # عدد الصفوف الفريدة حسب ScreenId
   cat Master_SCREENS_CATALOG.csv | cut -d',' -f3 | sort | uniq -c | sort -rn
   ```
2. تحديد نسبة الـ duplicates
3. إذا كانت > 50% → تنفيذ Task-16 (تنظيف)
4. إذا كانت < 50% → الإبقاء على الكل (variants مختلفة)

**الملفات المتأثرة:**
- `registry/master-ops/Master_SCREENS_CATALOG.csv`

**الأولوية:** High

**التحذير:** يحتاج تحليل أولاً قبل اتخاذ قرار

---

### Task-19 [TBD] [Medium Risk] 🔴 Needs Manual Decision
**العنوان:** مراجعة Traceability Conflicts

**الوصف:** قد توجد traces متعارضة (نفس OperationId مربوط بـ screens مختلفة)

**السؤال:** هل التعارضات طبيعية (operation واحد يظهر في عدة screens) أم خطأ؟

**الخطوات المقترحة:**
1. تحليل الملف:
   ```sql
   SELECT OperationId, COUNT(DISTINCT ScreenId) as screen_count
   FROM Master_TRACEABILITY
   GROUP BY OperationId
   HAVING screen_count > 1
   ORDER BY screen_count DESC
   ```
2. مراجعة الحالات التي فيها `screen_count > 3`
3. تحديد إذا كانت طبيعية أم خطأ
4. اتخاذ قرار لكل حالة

**الملفات المتأثرة:**
- `registry/master-ops/Master_TRACEABILITY.csv`

**الأولوية:** Medium

**التحذير:** يحتاج مراجعة يدوية

---

## <a name="execution-protocol"></a>بروتوكول التنفيذ

### قبل التنفيذ
1. ✅ عمل backup لجميع Master files:
   ```bash
   mkdir -p registry_backup_$(date +%Y%m%d_%H%M%S)
   cp -r registry/master* registry_backup_$(date +%Y%m%d_%H%M%S)/
   ```
2. ✅ التأكد من أن Git clean (لا تغييرات غير محفوظة)
3. ✅ إنشاء branch جديد:
   ```bash
   git checkout -b feat/master-files-enrichment-$(date +%Y%m%d)
   ```

### أثناء التنفيذ
1. ✅ تنفيذ المهام بالترتيب (Phase 1 → Phase 2 → Phase 3)
2. ✅ بعد كل مهمة:
   - عمل `git diff` ومراجعة التغييرات
   - تشغيل الاختبارات:
     ```bash
     pnpm run build:openapi
     pnpm run check:parity
     pnpm lint
     ```
3. ✅ إذا فشل أي اختبار → التراجع عن المهمة وإصلاح المشكلة

### بعد التنفيذ
1. ✅ مراجعة شاملة لجميع التغييرات
2. ✅ تشغيل جميع الاختبارات:
   ```bash
   pnpm test
   pnpm run build
   ```
3. ✅ إنشاء commit:
   ```bash
   git add .
   git commit -m "feat: enrich Master files - Phase 1 (Low Risk)"
   ```
4. ✅ إنشاء تقرير تنفيذ (Execution Report)

---

## <a name="acceptance-criteria"></a>معايير القبول (Overall)

### Phase 1 (Low Risk)
- ✅ جميع المهام منفذة بنجاح
- ✅ جميع الاختبارات تمر (`build:openapi`, `check:parity`, `lint`)
- ✅ لا أخطاء في Git diff
- ✅ Parity Ratio لا يقل (يبقى 1.0000 أو يزيد)

### Phase 2 (Medium Risk)
- ✅ جميع المهام منفذة بنجاح
- ✅ جميع الاختبارات تمر
- ✅ Traceability Coverage يزيد (يقترب من 100%)
- ✅ لا traces مكسورة

### Phase 3 (High Risk)
- ✅ جميع المهام منفذة بعد موافقة المستخدم
- ✅ جميع الاختبارات تمر
- ✅ Master_SCREENS منظف (لا duplicates)
- ✅ Backend-only operations مصنفة ومعالجة

### Overall Success Criteria
- ✅ **Parity Ratio:** 1.0000 (100%)
- ✅ **Traceability Coverage:** 100%
- ✅ **Backend-only operations:** < 5% أو مبررة
- ✅ **Documented-only operations:** 0%
- ✅ **Mismatch operations:** 0%
- ✅ **Duplicates:** 0 في جميع Master files
- ✅ **Invalid traces:** 0
- ✅ **Orphan operations:** 0 (user-facing)
- ✅ **Orphan screens:** 0 (active)

---

## 📊 ملخص سريع

| Phase | المهام | الخطورة | الوقت المتوقع | التنفيذ |
|-------|--------|---------|---------------|---------|
| **Phase 1** | 7 مهام | Low | 4-8 ساعات | ✅ آمن للتنفيذ المباشر |
| **Phase 2** | 8 مهام | Medium | 8-16 ساعات | ⚠️ يحتاج مراجعة بعد التنفيذ |
| **Phase 3** | 3 مهام | High | 4-8 ساعات | 🔴 يحتاج قرار يدوي + backup |
| **إجمالي** | **19 مهمة** | Mixed | **16-32 ساعة** | - |

---

**تاريخ الإنشاء:** 2 ديسمبر 2025  
**الحالة:** ✅ جاهزة للمراجعة والموافقة  
**المرجع:** `COMPREHENSIVE_DEEP_ANALYSIS_TASKS_20251202.md`  
**المحلل:** API Parity & Traceability Guardian (AI Assistant)

