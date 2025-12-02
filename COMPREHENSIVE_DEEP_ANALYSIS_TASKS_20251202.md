# تحليل شامل وعكسي لمشروع BThwani Platform
## تقرير التحليل العميق - 2 ديسمبر 2025

**الحالة:** مرحلة التحليل فقط (Analysis-Only Phase)  
**الهدف:** الوصول إلى ترابط وتطابق ~100% بين Master Files ↔ OpenAPI ↔ Backend Code ↔ Frontend (Apps/Web/Dashboards)  
**المنهجية:** Top-Down + Bottom-Up + Reverse Engineering + Multi-Directional Analysis

---

## 📊 Part 1: فهم بنية المشروع الكاملة

### 1.1 إحصائيات عامة

#### الملفات الرئيسية (Master Files)
| الملف | عدد الأسطر | الحجم (KB) | الوصف |
|------|-----------|-----------|--------|
| `Master_OPERATIONS_UNIVERSE_normalized.csv` | 2,779 | 701 KB | **2,778 عملية** (op_uid فريد) |
| `Master_SCREENS_CATALOG.csv` | 38,777 | 4,093 KB | **38,776 شاشة/سطح** (screen definitions) |
| `Master_TRACEABILITY.csv` | 55,815 | 2,177 KB | **55,814 ربط** (operation ↔ screen) |
| `Master_RUNTIME_VARS_CATALOG.csv` | 634 | 22 KB | **633 متغير تشغيلي** |
| `Master_OpenAPI.yaml` | 31,441 | 890 KB | **Aggregated OpenAPI** (17 services) |

#### البنية التحتية
- **Services (Backend):** ~12 خدمة نشطة في `services/srv-*`
- **Mobile Apps:** 4 تطبيقات (`app-user`, `app-partner`, `app-captain`, `app-field`)
- **Web Apps:** 5 تطبيقات (`webapp`, `website`, `partner-portal`, `dashboards`, `examples`)
- **Dashboards:** 17+ لوحة تحكم في `dashboards/dash-*` و `dashboards/HUB_*`
- **Controllers:** 94+ controller في Backend
- **OpenAPI Specs:** 17 service-level specs في `oas/services/*/openapi.yaml`

---

## 📋 Part 2: تحليل Master Files وعلاقاتها

### 2.1 Master_OPERATIONS_UNIVERSE_normalized.csv

**المفتاح الأساسي:** `op_uid` (مثال: `AMN:GET:/api/amn/trips`)

**الأعمدة الرئيسية:**
- `op_uid`, `op_type`, `service_code`, `http_method`, `path_or_route`
- `surface_id`, `dashboard_tab_id`, `action_id`
- `source_file`, `is_from_openapi`, `is_from_code`, `is_from_ui`
- `priority_score`, `duplicate_group`, `conflict_resolved`
- `category`, `complexity_score`, `service_domain`

**الملاحظات:**
1. ✅ **service_code مكتمل 100%** (حسب `SSOT_STATUS_CURRENT.md`)
2. ✅ **2,778 عملية** موثقة
3. ⚠️ **surface_id** موجود لكن قد يحتاج إثراء (بعض الصفوف قد تكون فارغة)
4. ⚠️ **dashboard_tab_id** و **action_id** قد تحتاج إثراء من ملفات Dashboards

**الفجوات المحتملة (تحتاج تحقق):**
- هل كل عملية في Backend (controllers) موجودة في هذا الملف؟
- هل كل عملية في service-level OpenAPI موجودة هنا؟
- هل الأعمدة الفارغة (`surface_id`, `dashboard_tab_id`) تحتاج ملء؟

### 2.2 Master_SCREENS_CATALOG.csv

**المفتاح الأساسي:** `ScreenId` (مثال: `AMN_CAPTAIN_TRIP_DETAILS`)

**الأعمدة الرئيسية:**
- `SourceFile`, `SurfaceId`, `ScreenId`, `ScreenTitle`
- `RelatedService`, `MainEndpoint`, `Role`, `Status`

**الملاحظات:**
1. ⚠️ **38,776 سطر** - حجم كبير جدًا! قد يحتوي على تكرارات أو بيانات غير منظمة
2. ✅ يغطي `app-captain`, `app-field`, `app-partner`, `app-user` screens
3. ⚠️ **Status** column: معظمها `DRAFT` - قد يحتاج تحديث
4. ⚠️ **ScreenTitle** يحتوي على نصوص عربية مشوهة (encoding issue)

**الفجوات المحتملة:**
- هل كل screen في `apps/*/src/screens/*.tsx` موجود هنا؟
- هل كل page في `web/*/src/**/*.tsx` موجود هنا؟
- هل الـ 38K سطر يحتوي duplicates؟ (يحتاج تنظيف)

### 2.3 Master_TRACEABILITY.csv

**المفتاح المركب:** `OperationId` + `ScreenId` + `Surface`

**الأعمدة الرئيسية:**
- `SourceFile`, `SourceType`, `Surface`, `ScreenId`, `OperationId`
- `Method`, `Path`, `Interaction`, `surfaceId`

**الملاحظات:**
1. ⚠️ **55,814 سطر** - حجم ضخم جدًا!
2. ✅ يربط Operations بـ Screens
3. ⚠️ **OperationId** format غير موحد (بعضها `amn_trip_get`, بعضها `AMN:GET:/api/amn/trips`)
4. ⚠️ **Surface** column: قيم مختلطة (`app-captain:amn/trip-details`, `medium`, `low`, `APP-APP-USER`)

**الفجوات المحتملة:**
- هل كل عملية في Master_OPERATIONS لها trace في هذا الملف؟
- هل كل screen في Master_SCREENS مربوط بعملية واحدة على الأقل؟
- هل الـ 55K سطر يحتوي duplicates؟

### 2.4 Master_RUNTIME_VARS_CATALOG.csv

**المفتاح الأساسي:** `key` (مثال: `VAR_AMN_ALLOWED_REGIONS`)

**الملاحظات:**
1. ✅ **633 متغير** موثق
2. ✅ يغطي جميع الخدمات (AMN, ARB, DSH, ESF, KNZ, KWD, MRF, SND, WLT, etc.)
3. ⚠️ الملف يحتوي فقط على `key` - **لا يوجد أعمدة إضافية** (description, default_value, service, etc.)

**الفجوات المحتملة:**
- هل كل متغير في `.env.example` موجود هنا؟
- هل كل متغير في `config/*.ts` موجود هنا؟
- هل كل `process.env.*` في الكود موجود هنا؟
- **يحتاج إثراء:** إضافة أعمدة (description, type, default_value, service, required, etc.)

### 2.5 Master_OpenAPI.yaml

**الوصف:** Aggregated OpenAPI spec لكل الخدمات

**الملاحظات:**
1. ✅ **31,441 سطر** - spec كبير ومفصل
2. ✅ يجمع 17 service-level specs
3. ✅ OpenAPI 3.0.3 compliant
4. ✅ Tags محددة لكل surface (APP-USER, APP-CAPTAIN, DASH-ADMIN, etc.)
5. ⚠️ حسب `SSOT_STATUS_CURRENT.md`: **2,215 عملية** في OAS vs **2,904 عملية** في Universe
   - **Gap:** 689 عملية في Universe لكن ليست في OAS (backend-only)

**الفجوات المحتملة:**
- هل كل operation في service-level OpenAPI موجود في Master؟
- هل كل controller endpoint في Backend موجود في Master؟
- هل الـ 689 backend-only operations يجب أن تُضاف إلى OAS؟

---

## 🔍 Part 3: مقارنة Top-Down (Master → Reality)

### 3.1 Master_OpenAPI.yaml → Service-Level OpenAPI

**المنهجية:**
1. قراءة `oas/Master_OpenAPI.yaml` واستخراج كل `operationId`
2. قراءة كل `oas/services/*/openapi.yaml` واستخراج كل `operationId`
3. مقارنة: ما الموجود في Master وليس في service-level؟

**النتائج المتوقعة:**
- ✅ **Matched:** operations موجودة في الاثنين
- ⚠️ **Master-only:** operations في Master لكن ليست في أي service-level spec
- ⚠️ **Service-only:** operations في service-level لكن ليست في Master

**الإجراء المقترح:**
- **Master-only:** تحقق إذا كانت deprecated أو خطأ → حذف أو تصحيح
- **Service-only:** إضافة إلى Master (مهمة [ADD])

### 3.2 Master_OPERATIONS → Backend Controllers

**المنهجية:**
1. قراءة `Master_OPERATIONS_UNIVERSE_normalized.csv` واستخراج كل `op_uid`
2. قراءة كل `services/*/src/interfaces/controllers/*.controller.ts`
3. استخراج كل `@Get()`, `@Post()`, `@Put()`, `@Patch()`, `@Delete()` decorators
4. بناء `op_uid` من `@Controller()` path + decorator path + method
5. مقارنة

**النتائج المتوقعة:**
- ✅ **Matched:** operations موجودة في الاثنين
- ⚠️ **Master-only:** operations في Master لكن ليست في أي controller
- ⚠️ **Controller-only:** operations في controllers لكن ليست في Master

**الإجراء المقترح:**
- **Master-only:** تحقق إذا كانت deprecated → حذف أو تصحيح
- **Controller-only:** إضافة إلى Master (مهمة [ADD])

### 3.3 Master_SCREENS → Frontend Screens

**المنهجية:**
1. قراءة `Master_SCREENS_CATALOG.csv` واستخراج كل `ScreenId`
2. قراءة كل `apps/*/src/screens/**/*.tsx`
3. قراءة كل `web/*/src/**/*.tsx` (pages/components)
4. استخراج أسماء الملفات/Components
5. مقارنة

**النتائج المتوقعة:**
- ✅ **Matched:** screens موجودة في الاثنين
- ⚠️ **Master-only:** screens في Master لكن ليست في أي ملف فعلي
- ⚠️ **Code-only:** screens في الكود لكن ليست في Master

**الإجراء المقترح:**
- **Master-only:** تحقق إذا كانت deprecated → حذف أو تصحيح
- **Code-only:** إضافة إلى Master (مهمة [ADD])

### 3.4 Master_TRACEABILITY → Operations + Screens

**المنهجية:**
1. قراءة `Master_TRACEABILITY.csv` واستخراج كل `(OperationId, ScreenId)` pairs
2. التحقق من أن كل `OperationId` موجود في `Master_OPERATIONS`
3. التحقق من أن كل `ScreenId` موجود في `Master_SCREENS`
4. البحث عن operations بدون traces
5. البحث عن screens بدون traces

**النتائج المتوقعة:**
- ✅ **Valid traces:** operations + screens موجودة
- ⚠️ **Orphan operations:** operations بدون أي trace
- ⚠️ **Orphan screens:** screens بدون أي trace
- ⚠️ **Invalid traces:** traces تشير إلى operations/screens غير موجودة

**الإجراء المقترح:**
- **Orphan operations:** إضافة traces (مهمة [ADD])
- **Orphan screens:** إضافة traces (مهمة [ADD])
- **Invalid traces:** تصحيح أو حذف (مهمة [REFINE])

---

## 🔄 Part 4: مقارنة Bottom-Up (Reality → Master)

### 4.1 Backend Controllers → Master_OPERATIONS

**الخطوات:**
1. استخراج كل endpoints من 94+ controllers
2. بناء `op_uid` لكل endpoint
3. البحث في `Master_OPERATIONS` عن كل `op_uid`
4. تحديد الـ missing operations

**مثال استخراج:**
```typescript
// services/srv-dsh/src/interfaces/controllers/dsh-captain-tiers.controller.ts
@Controller('api/captain')  // base path
export class DshCaptainTiersController {
  @Get('profile')  // → GET /api/captain/profile
  @Get('performance')  // → GET /api/captain/performance
  @Get('ratings')  // → GET /api/captain/ratings
  @Post('ratings')  // → POST /api/captain/ratings
  // ...
}
```

**النتيجة المتوقعة:**
- قائمة بكل operations الموجودة في Backend لكن ليست في Master
- تصنيف: (service_code, http_method, path, controller_file)

**الإجراء المقترح:**
- إضافة كل missing operation إلى Master (مهمة [ADD])

### 4.2 Service-Level OpenAPI → Master_OpenAPI

**الخطوات:**
1. قراءة كل `oas/services/*/openapi.yaml`
2. استخراج كل `paths` و `operationId`
3. البحث في `Master_OpenAPI.yaml`
4. تحديد الـ missing operations

**النتيجة المتوقعة:**
- قائمة بكل operations الموجودة في service-level لكن ليست في Master
- تصنيف: (service, operationId, method, path)

**الإجراء المقترح:**
- إضافة كل missing operation إلى Master_OpenAPI (مهمة [ADD])

### 4.3 Frontend Screens → Master_SCREENS

**الخطوات:**
1. استخراج كل screens من:
   - `apps/app-user/src/screens/**/*.tsx` (109 files)
   - `apps/app-partner/src/screens/**/*.tsx`
   - `apps/app-captain/src/screens/**/*.tsx`
   - `apps/app-field/src/screens/**/*.tsx`
   - `web/webapp/src/app/**/page.tsx` (27 files)
   - `web/partner-portal/src/**/*.tsx`
   - `web/dashboards/src/**/*.tsx`
2. استخراج أسماء Components/Screens
3. البحث في `Master_SCREENS_CATALOG.csv`
4. تحديد الـ missing screens

**مثال استخراج:**
```typescript
// apps/app-user/src/screens/dsh/DshOrdersScreen.tsx
export const DshOrdersScreen = () => { ... }
// → ScreenId: DSH_ORDERS أو APP_USER_DSH_ORDERS
```

**النتيجة المتوقعة:**
- قائمة بكل screens الموجودة في Frontend لكن ليست في Master
- تصنيف: (surface, screen_id, file_path, related_service)

**الإجراء المقترح:**
- إضافة كل missing screen إلى Master_SCREENS (مهمة [ADD])

### 4.4 Runtime Configs → Master_RUNTIME_VARS

**الخطوات:**
1. استخراج كل `process.env.*` من الكود (Backend + Frontend)
2. استخراج كل متغير من `.env.example`
3. استخراج كل config key من `services/*/src/config/*.ts`
4. البحث في `Master_RUNTIME_VARS_CATALOG.csv`
5. تحديد الـ missing vars

**مثال استخراج:**
```typescript
// services/srv-amn/src/config/amn.config.ts
export const amnConfig = {
  allowedRegions: process.env.AMN_ALLOWED_REGIONS?.split(',') || [],
  baseFare: parseInt(process.env.AMN_BASE_FARE_YER || '1000'),
  // ...
};
```

**النتيجة المتوقعة:**
- قائمة بكل runtime vars الموجودة في الكود لكن ليست في Master
- تصنيف: (var_key, service, file_path, type, default_value)

**الإجراء المقترح:**
- إضافة كل missing var إلى Master_RUNTIME_VARS (مهمة [ADD])
- إثراء الملف بأعمدة إضافية (مهمة [ENRICH])

---

## 🔗 Part 5: تحليل Traceability Gaps

### 5.1 Operations بدون Traces

**الخطوات:**
1. قراءة كل `op_uid` من `Master_OPERATIONS`
2. قراءة كل `OperationId` من `Master_TRACEABILITY`
3. تحديد operations الموجودة في OPERATIONS لكن ليست في TRACEABILITY

**النتيجة المتوقعة:**
- قائمة بكل operations بدون traces
- تصنيف: (service, op_uid, surface_id, is_user_facing)

**الإجراء المقترح:**
- إذا كانت user-facing → إضافة trace (مهمة [ADD])
- إذا كانت backend-only/system → إضافة إلى `traces/TRACE_EXCEPTIONS.yaml` (مهمة [REFINE])

### 5.2 Screens بدون Traces

**الخطوات:**
1. قراءة كل `ScreenId` من `Master_SCREENS`
2. قراءة كل `ScreenId` من `Master_TRACEABILITY`
3. تحديد screens الموجودة في SCREENS لكن ليست في TRACEABILITY

**النتيجة المتوقعة:**
- قائمة بكل screens بدون traces
- تصنيف: (surface, screen_id, related_service)

**الإجراء المقترح:**
- إذا كانت active screen → إضافة trace (مهمة [ADD])
- إذا كانت deprecated → حذف من Master_SCREENS (مهمة [REFINE])

### 5.3 Traces غير صالحة

**الخطوات:**
1. قراءة كل `(OperationId, ScreenId)` من `Master_TRACEABILITY`
2. التحقق من وجود `OperationId` في `Master_OPERATIONS`
3. التحقق من وجود `ScreenId` في `Master_SCREENS`
4. تحديد traces التي تشير إلى operations/screens غير موجودة

**النتيجة المتوقعة:**
- قائمة بكل traces غير صالحة
- تصنيف: (trace_row, issue_type, missing_entity)

**الإجراء المقترح:**
- تصحيح الـ OperationId/ScreenId (مهمة [REFINE])
- أو حذف الـ trace إذا كانت deprecated (مهمة [REFINE])

---

## 🏗️ Part 6: تحليل IA & Navigation

### 6.1 IA_MAP.json

**الموقع:** `contracts/ia/IA_MAP.json`

**المحتوى:**
- **8 hubs** (HUB_ORDERS, HUB_SERVICES, HUB_MARKETPLACE, etc.)
- كل hub يحتوي على **tabs** و **screens**
- مثال:
  ```json
  {
    "hub_id": "HUB_ORDERS",
    "tabs": [
      {
        "tab_id": "TAB_ORDERS_DSH",
        "screens": ["APP_USER_DSH_ORDERS", "APP_USER_DSH_ORDER_DETAILS", ...]
      }
    ]
  }
  ```

**الفجوات المحتملة:**
- هل كل screen في IA_MAP موجود في Master_SCREENS؟
- هل كل screen في Master_SCREENS مربوط بـ hub/tab في IA_MAP؟
- هل الـ navigation في `apps/*/src/navigation/*.tsx` متطابق مع IA_MAP؟

**الإجراء المقترح:**
- مقارنة IA_MAP مع Master_SCREENS (مهمة [ENRICH])
- مقارنة IA_MAP مع actual navigation code (مهمة [ADD]/[REFINE])

### 6.2 Navigation Code

**الموقع:**
- `apps/app-user/src/navigation/DshNavigator.tsx` (23 screens)
- `apps/app-user/src/navigation/MainNavigator.tsx`
- `apps/app-partner/src/navigation/MainNavigator.tsx`
- `apps/app-captain/src/navigation/MainNavigator.tsx`
- `apps/app-field/src/navigation/MainNavigator.tsx`

**الفجوات المحتملة:**
- هل كل screen في Navigator موجود في Master_SCREENS؟
- هل كل screen في Navigator موجود في IA_MAP؟

**الإجراء المقترح:**
- استخراج كل screens من Navigators (مهمة [ADD])
- مقارنة مع Master_SCREENS و IA_MAP (مهمة [ENRICH])

---

## 🔍 Part 7: تحديد Duplicates & Conflicts

### 7.1 Duplicates في Master_OPERATIONS

**الخطوات:**
1. قراءة `Master_OPERATIONS_UNIVERSE_normalized.csv`
2. تجميع حسب `op_uid`
3. تحديد `op_uid` المكررة (count > 1)

**الإجراء المقترح:**
- إذا كانت duplicates حقيقية → دمج (مهمة [REFINE])
- إذا كانت variants مختلفة → توحيد المفتاح (مهمة [REFINE])

### 7.2 Duplicates في Master_SCREENS

**الخطوات:**
1. قراءة `Master_SCREENS_CATALOG.csv`
2. تجميع حسب `ScreenId`
3. تحديد `ScreenId` المكررة (count > 1)

**الملاحظة:** الملف يحتوي على **38,776 سطر** - احتمال كبير لوجود duplicates!

**الإجراء المقترح:**
- تنظيف الـ duplicates (مهمة [REFINE] - High Priority)
- توحيد الـ ScreenId format (مهمة [REFINE])

### 7.3 Conflicts في Master_TRACEABILITY

**الخطوات:**
1. قراءة `Master_TRACEABILITY.csv`
2. تحديد traces المتعارضة:
   - نفس `OperationId` مربوط بـ screens مختلفة
   - نفس `ScreenId` مربوط بـ operations مختلفة (هذا طبيعي)

**الإجراء المقترح:**
- مراجعة الـ conflicts (مهمة [TBD] - يحتاج قرار يدوي)

### 7.4 Encoding Issues

**الملاحظة:** `Master_SCREENS_CATALOG.csv` يحتوي على نصوص عربية مشوهة:
```
ScreenTitle: "Ù‚Ø§Ø¦Ù…Ø© Ø§Ù„Ø·Ù„Ø¨Ø§Øª"
```

**الإجراء المقترح:**
- إصلاح encoding (UTF-8) (مهمة [REFINE] - Medium Priority)

---

## 📝 Part 8: قائمة المهام المقترحة (Categorized)

### 8.1 مهام [ENRICH] - إثراء صفوف موجودة

#### ENRICH-01: إثراء Master_OPERATIONS [Low Risk]
**الهدف:** ملء الأعمدة الفارغة في `Master_OPERATIONS_UNIVERSE_normalized.csv`

**الخطوات:**
1. قراءة الملف وتحديد الصفوف التي فيها:
   - `surface_id` فارغ
   - `dashboard_tab_id` فارغ
   - `action_id` فارغ
2. استخراج القيم من:
   - `Master_TRACEABILITY.csv` (Surface, ScreenId)
   - `IA_MAP.json` (tab_id)
   - Service-level OpenAPI (x-action-id, x-entity-code)
3. ملء الأعمدة الفارغة فقط (لا تعديل للقيم الموجودة)

**الملفات المتأثرة:**
- `registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv`

**التصنيف:** [ENRICH], Low Risk, Safe to Execute

---

#### ENRICH-02: إثراء Master_RUNTIME_VARS [Low Risk]
**الهدف:** إضافة أعمدة إلى `Master_RUNTIME_VARS_CATALOG.csv`

**الخطوات:**
1. إضافة أعمدة جديدة:
   - `description` (وصف المتغير)
   - `service` (الخدمة المرتبطة)
   - `type` (string, number, boolean, array)
   - `default_value` (القيمة الافتراضية)
   - `required` (true/false)
   - `source_file` (ملف الاستخدام)
2. استخراج القيم من:
   - `services/*/src/config/*.ts`
   - `.env.example`
   - الكود (process.env.*)

**الملفات المتأثرة:**
- `registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv`

**التصنيف:** [ENRICH], Low Risk, Safe to Execute

---

#### ENRICH-03: إثراء Master_SCREENS [Medium Risk]
**الهدف:** ملء الأعمدة الفارغة في `Master_SCREENS_CATALOG.csv`

**الخطوات:**
1. قراءة الملف وتحديد الصفوف التي فيها:
   - `ScreenTitle` فارغ أو مشوه
   - `RelatedService` فارغ
   - `MainEndpoint` فارغ
   - `Status` = `DRAFT`
2. استخراج القيم من:
   - الكود الفعلي (`apps/*/src/screens/**/*.tsx`)
   - `Master_TRACEABILITY.csv` (OperationId → MainEndpoint)
   - `IA_MAP.json` (screen titles)
3. ملء الأعمدة الفارغة فقط

**الملفات المتأثرة:**
- `registry/master-ops/Master_SCREENS_CATALOG.csv`

**التصنيف:** [ENRICH], Medium Risk (حجم كبير 38K سطر)

---

#### ENRICH-04: إثراء Master_TRACEABILITY [Medium Risk]
**الهدف:** ملء الأعمدة الفارغة في `Master_TRACEABILITY.csv`

**الخطوات:**
1. قراءة الملف وتحديد الصفوف التي فيها:
   - `Method` فارغ
   - `Path` فارغ
   - `surfaceId` فارغ أو غير موحد
2. استخراج القيم من:
   - `Master_OPERATIONS` (method, path)
   - `Master_SCREENS` (SurfaceId)
3. توحيد format الـ `surfaceId`

**الملفات المتأثرة:**
- `registry/master-ops/Master_TRACEABILITY.csv`

**التصنيف:** [ENRICH], Medium Risk (حجم كبير 55K سطر)

---

### 8.2 مهام [ADD] - إضافة صفوف/كيانات جديدة

#### ADD-01: إضافة Backend-Only Operations إلى Master_OPERATIONS [Low Risk]
**الهدف:** إضافة العمليات الموجودة في Backend controllers لكن ليست في Master

**الخطوات:**
1. استخراج كل endpoints من 94+ controllers
2. بناء `op_uid` لكل endpoint
3. البحث في `Master_OPERATIONS` عن كل `op_uid`
4. تحديد الـ missing operations
5. إضافة صفوف جديدة بالمفاتيح الجديدة

**الملفات المتأثرة:**
- `registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv`

**التصنيف:** [ADD], Low Risk, Safe to Execute

**العدد المتوقع:** ~50-100 عملية (تقدير)

---

#### ADD-02: إضافة Service-Level Operations إلى Master_OpenAPI [Low Risk]
**الهدف:** إضافة العمليات الموجودة في service-level OpenAPI لكن ليست في Master

**الخطوات:**
1. قراءة كل `oas/services/*/openapi.yaml`
2. استخراج كل `paths` و `operationId`
3. البحث في `Master_OpenAPI.yaml`
4. تحديد الـ missing operations
5. إضافة paths جديدة إلى Master_OpenAPI

**الملفات المتأثرة:**
- `oas/Master_OpenAPI.yaml`

**التصنيف:** [ADD], Low Risk, Safe to Execute

**العدد المتوقع:** ~20-50 عملية (تقدير)

---

#### ADD-03: إضافة Frontend Screens إلى Master_SCREENS [Low Risk]
**الهدف:** إضافة الشاشات الموجودة في Frontend لكن ليست في Master

**الخطوات:**
1. استخراج كل screens من `apps/*/src/screens/**/*.tsx` (109+ files)
2. استخراج كل pages من `web/*/src/**/*.tsx` (27+ files)
3. بناء `ScreenId` لكل screen
4. البحث في `Master_SCREENS` عن كل `ScreenId`
5. تحديد الـ missing screens
6. إضافة صفوف جديدة بالمفاتيح الجديدة

**الملفات المتأثرة:**
- `registry/master-ops/Master_SCREENS_CATALOG.csv`

**التصنيف:** [ADD], Low Risk, Safe to Execute

**العدد المتوقع:** ~30-60 شاشة (تقدير)

---

#### ADD-04: إضافة Runtime Vars إلى Master_RUNTIME_VARS [Low Risk]
**الهدف:** إضافة المتغيرات الموجودة في الكود لكن ليست في Master

**الخطوات:**
1. استخراج كل `process.env.*` من الكود
2. استخراج كل متغير من `.env.example`
3. البحث في `Master_RUNTIME_VARS` عن كل `key`
4. تحديد الـ missing vars
5. إضافة صفوف جديدة بالمفاتيح الجديدة

**الملفات المتأثرة:**
- `registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv`

**التصنيف:** [ADD], Low Risk, Safe to Execute

**العدد المتوقع:** ~50-100 متغير (تقدير)

---

#### ADD-05: إضافة Traces للـ Orphan Operations [Medium Risk]
**الهدف:** إضافة traces للعمليات الموجودة في Master_OPERATIONS لكن ليست في Master_TRACEABILITY

**الخطوات:**
1. قراءة كل `op_uid` من `Master_OPERATIONS`
2. قراءة كل `OperationId` من `Master_TRACEABILITY`
3. تحديد operations بدون traces
4. تحديد الـ `ScreenId` المناسب لكل operation (من IA_MAP أو استنتاج)
5. إضافة صفوف جديدة إلى Master_TRACEABILITY

**الملفات المتأثرة:**
- `registry/master-ops/Master_TRACEABILITY.csv`

**التصنيف:** [ADD], Medium Risk (يحتاج استنتاج ذكي)

**العدد المتوقع:** ~200-500 trace (تقدير)

---

#### ADD-06: إضافة Traces للـ Orphan Screens [Medium Risk]
**الهدف:** إضافة traces للشاشات الموجودة في Master_SCREENS لكن ليست في Master_TRACEABILITY

**الخطوات:**
1. قراءة كل `ScreenId` من `Master_SCREENS`
2. قراءة كل `ScreenId` من `Master_TRACEABILITY`
3. تحديد screens بدون traces
4. تحديد الـ `OperationId` المناسب لكل screen (من الكود أو استنتاج)
5. إضافة صفوف جديدة إلى Master_TRACEABILITY

**الملفات المتأثرة:**
- `registry/master-ops/Master_TRACEABILITY.csv`

**التصنيف:** [ADD], Medium Risk (يحتاج استنتاج ذكي)

**العدد المتوقع:** ~100-300 trace (تقدير)

---

### 8.3 مهام [REFINE] - تحسين وتنظيف

#### REFINE-01: تنظيف Duplicates في Master_SCREENS [High Risk]
**الهدف:** حذف/دمج الصفوف المكررة في `Master_SCREENS_CATALOG.csv`

**الخطوات:**
1. قراءة الملف (38,776 سطر)
2. تجميع حسب `ScreenId`
3. تحديد `ScreenId` المكررة (count > 1)
4. لكل duplicate group:
   - إذا كانت الصفوف متطابقة → حذف الزائد
   - إذا كانت مختلفة → دمج في صف واحد (أخذ القيم غير الفارغة)

**الملفات المتأثرة:**
- `registry/master-ops/Master_SCREENS_CATALOG.csv`

**التصنيف:** [REFINE], High Risk (حجم كبير + تعديل بيانات)

**التحذير:** يجب عمل backup قبل التنفيذ!

---

#### REFINE-02: إصلاح Encoding في Master_SCREENS [Medium Risk]
**الهدف:** إصلاح النصوص العربية المشوهة في `Master_SCREENS_CATALOG.csv`

**الخطوات:**
1. قراءة الملف بـ encoding صحيح (UTF-8)
2. تحديد الأعمدة التي فيها نصوص مشوهة (`ScreenTitle`)
3. إصلاح الـ encoding
4. حفظ الملف بـ UTF-8

**الملفات المتأثرة:**
- `registry/master-ops/Master_SCREENS_CATALOG.csv`

**التصنيف:** [REFINE], Medium Risk

---

#### REFINE-03: توحيد OperationId Format في Master_TRACEABILITY [Medium Risk]
**الهدف:** توحيد format الـ `OperationId` في `Master_TRACEABILITY.csv`

**الملاحظة:** حاليًا format مختلط:
- بعضها: `amn_trip_get`
- بعضها: `AMN:GET:/api/amn/trips`

**الخطوات:**
1. قراءة الملف
2. تحديد format موحد (مثلًا: `amn_trip_get`)
3. تحويل كل الصفوف إلى format موحد
4. التحقق من أن الـ `OperationId` موجود في `Master_OPERATIONS`

**الملفات المتأثرة:**
- `registry/master-ops/Master_TRACEABILITY.csv`

**التصنيف:** [REFINE], Medium Risk

---

#### REFINE-04: توحيد Surface Format في Master_TRACEABILITY [Medium Risk]
**الهدف:** توحيد format الـ `Surface` في `Master_TRACEABILITY.csv`

**الملاحظة:** حاليًا format مختلط:
- بعضها: `app-captain:amn/trip-details`
- بعضها: `medium`, `low`
- بعضها: `APP-APP-USER`

**الخطوات:**
1. قراءة الملف
2. تحديد format موحد (مثلًا: `APP-USER`, `APP-CAPTAIN`, `DASH-ADMIN`)
3. تحويل كل الصفوف إلى format موحد

**الملفات المتأثرة:**
- `registry/master-ops/Master_TRACEABILITY.csv`

**التصنيف:** [REFINE], Medium Risk

---

#### REFINE-05: تحديث Status في Master_SCREENS [Low Risk]
**الهدف:** تحديث `Status` column في `Master_SCREENS_CATALOG.csv`

**الملاحظة:** معظم الصفوف `Status = DRAFT`

**الخطوات:**
1. قراءة الملف
2. لكل screen:
   - إذا كان الملف موجود في الكود → `Status = ACTIVE`
   - إذا كان الملف غير موجود → `Status = DEPRECATED`
3. تحديث الـ `Status`

**الملفات المتأثرة:**
- `registry/master-ops/Master_SCREENS_CATALOG.csv`

**التصنيف:** [REFINE], Low Risk

---

#### REFINE-06: حذف Invalid Traces [Medium Risk]
**الهدف:** حذف traces التي تشير إلى operations/screens غير موجودة

**الخطوات:**
1. قراءة `Master_TRACEABILITY.csv`
2. لكل trace:
   - التحقق من وجود `OperationId` في `Master_OPERATIONS`
   - التحقق من وجود `ScreenId` في `Master_SCREENS`
3. تحديد traces غير صالحة
4. حذف الصفوف غير الصالحة

**الملفات المتأثرة:**
- `registry/master-ops/Master_TRACEABILITY.csv`

**التصنيف:** [REFINE], Medium Risk

---

### 8.4 مهام [TBD] - تحتاج قرار يدوي

#### TBD-01: مراجعة Backend-Only Operations (689 عملية)
**الوصف:** حسب `SSOT_STATUS_CURRENT.md`، هناك **689 عملية** في Universe لكن ليست في OAS

**السؤال:** هل يجب إضافتها إلى Master_OpenAPI؟

**الخيارات:**
1. إضافة الكل إلى Master_OpenAPI (إذا كانت user-facing)
2. إضافة بعضها فقط (حسب التصنيف)
3. إضافتها إلى `traces/TRACE_EXCEPTIONS.yaml` (إذا كانت system/internal)

**التصنيف:** [TBD], High Priority

---

#### TBD-02: مراجعة Duplicates في Master_SCREENS (38K سطر)
**الوصف:** الملف يحتوي على **38,776 سطر** - احتمال كبير لوجود duplicates

**السؤال:** هل الحجم الكبير طبيعي أم يحتوي على duplicates؟

**الخيارات:**
1. تنظيف الـ duplicates (REFINE-01)
2. الإبقاء على الكل (إذا كانت variants مختلفة)

**التصنيف:** [TBD], High Priority

---

#### TBD-03: مراجعة Traceability Conflicts
**الوصف:** قد توجد traces متعارضة (نفس OperationId مربوط بـ screens مختلفة)

**السؤال:** هل التعارضات طبيعية (operation واحد يظهر في عدة screens) أم خطأ؟

**الخيارات:**
1. الإبقاء على الكل (إذا كانت طبيعية)
2. حذف/تصحيح (إذا كانت خطأ)

**التصنيف:** [TBD], Medium Priority

---

## 📊 Part 9: ملخص الإحصائيات

### 9.1 Master Files
| الملف | الأسطر | الحجم | الحالة |
|------|--------|-------|--------|
| Master_OPERATIONS | 2,779 | 701 KB | ✅ جيد (service_code 100%) |
| Master_SCREENS | 38,777 | 4,093 KB | ⚠️ كبير جدًا (duplicates؟) |
| Master_TRACEABILITY | 55,815 | 2,177 KB | ⚠️ كبير جدًا (duplicates؟) |
| Master_RUNTIME_VARS | 634 | 22 KB | ⚠️ يحتاج إثراء (أعمدة) |
| Master_OpenAPI | 31,441 | 890 KB | ✅ جيد |

### 9.2 Backend
- **Services:** 12 خدمة نشطة
- **Controllers:** 94+ controller
- **Endpoints:** ~2,904 operation (حسب Universe)
- **OpenAPI Specs:** 17 service-level specs

### 9.3 Frontend
- **Mobile Apps:** 4 تطبيقات
- **Web Apps:** 5 تطبيقات
- **Dashboards:** 17+ لوحة
- **Screens (app-user):** 109 files
- **Pages (webapp):** 27 files

### 9.4 Parity Status (حسب SSOT_STATUS_CURRENT.md)
| المقياس | العدد | النسبة |
|---------|-------|--------|
| Total Operations | 2,904 | 100% |
| Matched | 2,009 | 69.2% |
| Backend-only | 689 | 23.7% |
| Documented-only | 0 | 0.0% |
| Mismatch | 0 | 0.0% |
| **Parity Ratio** | **1.0000** | **100%** |

---

## 🎯 Part 10: خطة التنفيذ المقترحة (Phased Approach)

### Phase 1: Low Risk Tasks (آمنة للتنفيذ المباشر)
1. **ENRICH-01:** إثراء Master_OPERATIONS (surface_id, dashboard_tab_id, action_id)
2. **ENRICH-02:** إثراء Master_RUNTIME_VARS (إضافة أعمدة)
3. **ADD-01:** إضافة Backend-Only Operations إلى Master_OPERATIONS
4. **ADD-02:** إضافة Service-Level Operations إلى Master_OpenAPI
5. **ADD-03:** إضافة Frontend Screens إلى Master_SCREENS
6. **ADD-04:** إضافة Runtime Vars إلى Master_RUNTIME_VARS
7. **REFINE-05:** تحديث Status في Master_SCREENS

**العدد المتوقع:** ~200-400 تعديل/إضافة  
**المدة المتوقعة:** 2-4 ساعات  
**الخطورة:** Low  

---

### Phase 2: Medium Risk Tasks (تحتاج مراجعة)
1. **ENRICH-03:** إثراء Master_SCREENS (ScreenTitle, RelatedService, MainEndpoint)
2. **ENRICH-04:** إثراء Master_TRACEABILITY (Method, Path, surfaceId)
3. **ADD-05:** إضافة Traces للـ Orphan Operations
4. **ADD-06:** إضافة Traces للـ Orphan Screens
5. **REFINE-02:** إصلاح Encoding في Master_SCREENS
6. **REFINE-03:** توحيد OperationId Format في Master_TRACEABILITY
7. **REFINE-04:** توحيد Surface Format في Master_TRACEABILITY
8. **REFINE-06:** حذف Invalid Traces

**العدد المتوقع:** ~500-1000 تعديل/إضافة  
**المدة المتوقعة:** 4-8 ساعات  
**الخطورة:** Medium  

---

### Phase 3: High Risk Tasks (تحتاج قرار يدوي + backup)
1. **REFINE-01:** تنظيف Duplicates في Master_SCREENS (38K → ؟)
2. **TBD-01:** مراجعة Backend-Only Operations (689 عملية)
3. **TBD-02:** مراجعة Duplicates في Master_SCREENS
4. **TBD-03:** مراجعة Traceability Conflicts

**العدد المتوقع:** ~10,000-20,000 تعديل/حذف  
**المدة المتوقعة:** 8-16 ساعات  
**الخطورة:** High  
**التحذير:** يجب عمل backup قبل التنفيذ!

---

## ✅ Part 11: معايير النجاح (Exit Criteria)

### 11.1 Master_OPERATIONS
- ✅ كل عملية في Backend موجودة في Master
- ✅ كل عملية في service-level OpenAPI موجودة في Master
- ✅ جميع الأعمدة مملوءة (surface_id, dashboard_tab_id, action_id)
- ✅ لا duplicates

### 11.2 Master_SCREENS
- ✅ كل screen في Frontend موجود في Master
- ✅ كل screen في IA_MAP موجود في Master
- ✅ جميع الأعمدة مملوءة (ScreenTitle, RelatedService, MainEndpoint, Status)
- ✅ لا duplicates
- ✅ Encoding صحيح (UTF-8)

### 11.3 Master_TRACEABILITY
- ✅ كل عملية user-facing لها trace واحد على الأقل
- ✅ كل screen active لها trace واحد على الأقل
- ✅ جميع traces صالحة (OperationId + ScreenId موجودين)
- ✅ Format موحد (OperationId, Surface)
- ✅ لا duplicates

### 11.4 Master_RUNTIME_VARS
- ✅ كل متغير في الكود موجود في Master
- ✅ جميع الأعمدة مملوءة (description, service, type, default_value, required)
- ✅ لا duplicates

### 11.5 Master_OpenAPI
- ✅ كل عملية في service-level OpenAPI موجودة في Master
- ✅ كل عملية user-facing في Backend موجودة في Master
- ✅ Parity Ratio = 1.0000 (100%)

### 11.6 Overall Metrics
- ✅ **Parity Ratio:** 1.0000 (100%)
- ✅ **Traceability Coverage:** 100%
- ✅ **Backend-only operations:** < 5% (أو مبررة في TRACE_EXCEPTIONS.yaml)
- ✅ **Documented-only operations:** 0%
- ✅ **Mismatch operations:** 0%
- ✅ **Duplicates:** 0 في جميع Master files
- ✅ **Invalid traces:** 0
- ✅ **Orphan operations:** 0 (user-facing)
- ✅ **Orphan screens:** 0 (active)

---

## 🚨 Part 12: نقاط حساسة (Critical Warnings)

### 12.1 لا تمس هذه الـ Invariants
- ❌ **Wallet = Ledger** (لا تعديل على منطق المحفظة/الدفتر)
- ❌ **Idempotency-Key** (لا تعديل على آلية Idempotency)
- ❌ **Webhook HMAC** (لا تعديل على آلية التوقيع)
- ❌ **Privacy/Traceability** (لا تعديل على قواعد الخصوصية)

### 12.2 عمل Backup قبل التنفيذ
- ✅ قبل أي مهمة High Risk، عمل backup:
  ```bash
  cp registry/master-ops/Master_SCREENS_CATALOG.csv registry/master-ops/Master_SCREENS_CATALOG.csv.backup_$(date +%Y%m%d_%H%M%S)
  ```

### 12.3 اختبارات بعد التنفيذ
- ✅ بعد كل دفعة تنفيذ:
  ```bash
  pnpm run build:openapi
  pnpm run check:parity
  pnpm lint
  pnpm test
  ```

---

## 📝 Part 13: ملخص المهام (Summary)

### إجمالي المهام المقترحة
- **[ENRICH]:** 4 مهام (إثراء صفوف موجودة)
- **[ADD]:** 6 مهام (إضافة صفوف/كيانات جديدة)
- **[REFINE]:** 6 مهام (تحسين وتنظيف)
- **[TBD]:** 3 مهام (تحتاج قرار يدوي)
- **إجمالي:** 19 مهمة

### توزيع الخطورة
- **Low Risk:** 7 مهام (آمنة للتنفيذ المباشر)
- **Medium Risk:** 9 مهام (تحتاج مراجعة)
- **High Risk:** 3 مهام (تحتاج قرار يدوي + backup)

### العدد المتوقع للتعديلات
- **Phase 1 (Low):** ~200-400 تعديل/إضافة
- **Phase 2 (Medium):** ~500-1000 تعديل/إضافة
- **Phase 3 (High):** ~10,000-20,000 تعديل/حذف
- **إجمالي:** ~10,700-21,400 تعديل

---

## 🎯 Part 14: الخطوة التالية (Next Steps)

### للمستخدم:
1. **مراجعة هذا التقرير** والموافقة على المنهجية
2. **تحديد الأولويات:** أي Phase تريد البدء بها؟
3. **الموافقة على المهام Low Risk** للتنفيذ المباشر
4. **مراجعة المهام Medium/High Risk** وتحديد القرارات

### للـ AI (عند الحصول على موافقة):
1. تنفيذ **Phase 1 (Low Risk)** مباشرة
2. إنشاء تقرير تفصيلي بعد كل Phase
3. انتظار موافقة المستخدم قبل Phase 2 و Phase 3

---

## 📊 Part 15: ملحق - أمثلة من التحليل

### مثال 1: Controller Endpoint → Master_OPERATIONS
```typescript
// services/srv-dsh/src/interfaces/controllers/dsh-captain-tiers.controller.ts
@Controller('api/captain')
export class DshCaptainTiersController {
  @Get('profile')  // → DSH:GET:/api/captain/profile
  async getProfile(@Request() req): Promise<any> { ... }
}
```

**البحث في Master_OPERATIONS:**
```csv
op_uid: DSH:GET:/api/captain/profile
```

**النتيجة:**
- ✅ موجود → OK
- ❌ غير موجود → [ADD] إلى Master_OPERATIONS

---

### مثال 2: Screen Component → Master_SCREENS
```typescript
// apps/app-user/src/screens/dsh/DshOrdersScreen.tsx
export const DshOrdersScreen = () => { ... }
```

**البحث في Master_SCREENS:**
```csv
ScreenId: DSH_ORDERS أو APP_USER_DSH_ORDERS
```

**النتيجة:**
- ✅ موجود → OK
- ❌ غير موجود → [ADD] إلى Master_SCREENS

---

### مثال 3: Runtime Var → Master_RUNTIME_VARS
```typescript
// services/srv-amn/src/config/amn.config.ts
export const amnConfig = {
  allowedRegions: process.env.AMN_ALLOWED_REGIONS?.split(',') || [],
};
```

**البحث في Master_RUNTIME_VARS:**
```csv
key: VAR_AMN_ALLOWED_REGIONS
```

**النتيجة:**
- ✅ موجود → OK (لكن قد يحتاج [ENRICH] لإضافة description, type, etc.)
- ❌ غير موجود → [ADD] إلى Master_RUNTIME_VARS

---

## 🏁 الخلاصة النهائية

**الحالة الحالية:**
- ✅ **SSOT موجود ومكتمل 100%** (حسب `SSOT_STATUS_CURRENT.md`)
- ✅ **Parity Ratio = 1.0000** (جميع APIs موثقة)
- ⚠️ **لكن:** يوجد فجوات في الترابط بين Master Files والكود الفعلي

**الهدف:**
- 🎯 الوصول إلى **ترابط وتطابق ~100%** بين:
  - Master Files ↔ OpenAPI ↔ Backend Code ↔ Frontend (Apps/Web/Dashboards)

**المنهجية:**
- ✅ **Top-Down:** Master → Reality
- ✅ **Bottom-Up:** Reality → Master
- ✅ **Reverse Engineering:** استنتاج العلاقات من الكود
- ✅ **Multi-Directional:** مقارنة من عدة اتجاهات

**المهام:**
- 📝 **19 مهمة** مصنفة ومفصلة
- 🟢 **7 مهام Low Risk** (آمنة للتنفيذ المباشر)
- 🟡 **9 مهام Medium Risk** (تحتاج مراجعة)
- 🔴 **3 مهام High Risk** (تحتاج قرار يدوي)

**التوقعات:**
- 📊 **~10,700-21,400 تعديل** في المجموع
- ⏱️ **14-28 ساعة** عمل (موزعة على 3 Phases)
- ✅ **النتيجة النهائية:** ترابط وتطابق ~100%

---

**تاريخ التحليل:** 2 ديسمبر 2025  
**المحلل:** API Parity & Traceability Guardian (AI Assistant)  
**الحالة:** ✅ **تحليل مكتمل - في انتظار موافقة المستخدم للتنفيذ**

