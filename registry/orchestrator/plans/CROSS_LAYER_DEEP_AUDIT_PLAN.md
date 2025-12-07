# Cross-Layer Deep Audit Plan - خطة الفحص العميق متعدد الطبقات

## نظرة عامة (Overview)

هذه خطة شاملة لفحص عميق متعدد الطبقات (Cross-Layer Deep Audit) للكود الحي في منصة BThwani، تهدف إلى:
- اكتشاف جميع العمليات (operations) ونقاط النهاية (endpoints) في جميع الطبقات
- مطابقة وترابط OpenAPI ↔ Backend ↔ Frontend ↔ Dashboards ↔ SSOT
- كشف الفجوات (Gaps)، الازدواجية (Duplication)، والتعارضات (Contradictions)
- تصنيف الملفات إلى: ACTIVE, LEGACY_CANDIDATE, TO_BE_REMOVED_CANDIDATE

---

## Phase 1: Discovery & Indexing - اكتشاف وفهرسة جميع المكونات

### Batch 1.1: OpenAPI Contracts Discovery

#### Task 1.1.1: Scan All OpenAPI Files
**الوصف**: فحص جميع ملفات OpenAPI في المشروع
**المدخلات**: 
- `contracts/master/Master_OpenAPI.yaml`
- `contracts/**/*.yaml`
- `services/**/openapi.yaml`
- `services/**/api.yaml`

**المخرجات**:
- `registry/orchestrator/reports/openapi-discovery.json`
- قائمة بجميع ملفات OpenAPI المكتشفة
- عدد العمليات (operations) في كل ملف
- عدد المسارات (paths) في كل ملف

**معايير التحقق**:
- ✅ تم فحص جميع المجلدات: `contracts/`, `services/*/`
- ✅ تم استخراج جميع `operationId` من كل ملف
- ✅ تم استخراج جميع `paths` و `methods` (GET, POST, PUT, DELETE, PATCH)
- ✅ تم استخراج جميع `tags` و `x-action-id` و `x-entity-code`
- ✅ تم توثيق جميع `surfaceId` و `screenId` المرتبطة (إن وجدت)
- ✅ تم إنشاء فهرس موحد لجميع العمليات مع metadata كاملة

#### Task 1.1.2: Normalize OpenAPI Operations
**الوصف**: توحيد وتطبيع جميع العمليات من ملفات OpenAPI المختلفة
**المدخلات**: نتائج Task 1.1.1

**المخرجات**:
- `registry/orchestrator/reports/openapi-normalized.json`
- قائمة موحدة بجميع العمليات مع:
  - `operationId` (معالج ومطابق)
  - `path` (معالج ومطابق)
  - `method` (HTTP method)
  - `service` (اسم الخدمة المستخرجة من المسار أو tag)
  - `tags`
  - `x-action-id`
  - `x-entity-code`
  - `summary` و `description`

**معايير التحقق**:
- ✅ لا توجد عمليات مكررة بنفس `operationId` و `path` و `method`
- ✅ جميع العمليات لها `operationId` فريد
- ✅ تم حل التعارضات في التسميات (naming conflicts)
- ✅ تم ربط كل عملية بخدمة محددة (service mapping)
- ✅ تم استخراج جميع الحقول المخصصة (x-*) بشكل صحيح

### Batch 1.2: Backend Controllers Discovery

#### Task 1.2.1: Scan All NestJS Controllers
**الوصف**: فحص جميع controllers في خدمات NestJS
**المدخلات**: 
- `services/**/interfaces/controllers/*.controller.ts`
- `services/**/src/**/*.controller.ts`

**المخرجات**:
- `registry/orchestrator/reports/backend-controllers-discovery.json`
- قائمة بجميع controllers مع:
  - مسار الملف
  - اسم الـ controller class
  - جميع الـ decorators (`@Get`, `@Post`, `@Put`, `@Delete`, `@Patch`)
  - المسارات (paths) المحددة في `@Controller()` و `@Get()/@Post()` إلخ
  - أسماء الـ methods

**معايير التحقق**:
- ✅ تم فحص جميع ملفات `*.controller.ts` في `services/`
- ✅ تم استخراج جميع decorators HTTP methods
- ✅ تم بناء المسار الكامل لكل endpoint (controller path + method path)
- ✅ تم استخراج أسماء الـ DTOs المستخدمة
- ✅ تم ربط كل controller بخدمة محددة

#### Task 1.2.2: Extract Backend Endpoints
**الوصف**: استخراج جميع نقاط النهاية من controllers
**المدخلات**: نتائج Task 1.2.1

**المخرجات**:
- `registry/orchestrator/reports/backend-endpoints-index.json`
- قائمة موحدة بجميع endpoints مع:
  - `path` (المسار الكامل)
  - `method` (HTTP method)
  - `controller` (اسم الـ controller class)
  - `handler` (اسم الـ method)
  - `service` (اسم الخدمة)
  - `filePath` (مسار الملف)

**معايير التحقق**:
- ✅ تم استخراج جميع endpoints من جميع controllers
- ✅ تم بناء المسارات الكاملة بشكل صحيح (مع prefix من `@Controller()`)
- ✅ تم ربط كل endpoint بخدمة محددة
- ✅ تم توثيق جميع الـ parameters و query strings
- ✅ لا توجد endpoints مكررة بنفس `path` و `method` في نفس الخدمة

### Batch 1.3: Frontend Clients Discovery

#### Task 1.3.1: Scan Mobile Apps (React Native)
**الوصف**: فحص جميع استدعاءات API في التطبيقات المحمولة
**المدخلات**:
- `apps/app-user/**/*.ts`, `apps/app-user/**/*.tsx`
- `apps/app-partner/**/*.ts`, `apps/app-partner/**/*.tsx`
- `apps/app-field/**/*.ts`, `apps/app-field/**/*.tsx`
- `apps/app-captain/**/*.ts`, `apps/app-captain/**/*.tsx`

**المخرجات**:
- `registry/orchestrator/reports/frontend-apps-discovery.json`
- قائمة بجميع استدعاءات API في التطبيقات مع:
  - `app` (اسم التطبيق)
  - `filePath` (مسار الملف)
  - `endpoint` (المسار المستدعى)
  - `method` (HTTP method المستخدم)
  - `service` (اسم الخدمة المستنتج من المسار)
  - `screen` (اسم الشاشة إن كان موجودًا في SCREENS_CATALOG)

**معايير التحقق**:
- ✅ تم فحص جميع ملفات `.ts` و `.tsx` في `apps/`
- ✅ تم اكتشاف جميع استدعاءات `fetch`, `axios`, `apiClient`, إلخ
- ✅ تم استخراج جميع المسارات (URLs) من الاستدعاءات
- ✅ تم ربط كل استدعاء بتطبيق محدد
- ✅ تم محاولة ربط الاستدعاءات بالشاشات من SCREENS_CATALOG

#### Task 1.3.2: Scan Web Apps (Next.js)
**الوصف**: فحص جميع استدعاءات API في تطبيقات الويب
**المدخلات**:
- `web/webapp/**/*.ts`, `web/webapp/**/*.tsx`
- `web/website/**/*.ts`, `web/website/**/*.tsx`
- `web/dashboards/**/*.ts`, `web/dashboards/**/*.tsx`

**المخرجات**:
- `registry/orchestrator/reports/frontend-web-discovery.json`
- قائمة بجميع استدعاءات API في تطبيقات الويب مع نفس الحقول مثل Task 1.3.1

**معايير التحقق**:
- ✅ تم فحص جميع ملفات `.ts` و `.tsx` في `web/`
- ✅ تم اكتشاف جميع استدعاءات API (server-side و client-side)
- ✅ تم استخراج جميع المسارات
- ✅ تم ربط كل استدعاء بسطح محدد (webapp, website, dashboard)
- ✅ تم محاولة ربط الاستدعاءات بالشاشات

#### Task 1.3.3: Scan API Client Libraries
**الوصف**: فحص مكتبات API clients المشتركة
**المدخلات**:
- `libs/api-clients/**/*.ts`
- `libs/api-types/**/*.ts`

**المخرجات**:
- `registry/orchestrator/reports/api-clients-discovery.json`
- قائمة بجميع endpoints المعرفة في مكتبات API clients

**معايير التحقق**:
- ✅ تم فحص جميع ملفات في `libs/api-clients/`
- ✅ تم استخراج جميع endpoints المعرفة
- ✅ تم ربط كل endpoint بخدمة محددة

### Batch 1.4: SSOT Artifacts Discovery

#### Task 1.4.1: Load TRACEABILITY Files
**الوصف**: تحميل وفهرسة جميع ملفات TRACEABILITY
**المدخلات**:
- `TRACEABILITY/apps/*.json`
- `TRACEABILITY/web/*.json`

**المخرجات**:
- `registry/orchestrator/reports/traceability-index.json`
- فهرس موحد لجميع TRACEABILITY مع:
  - `surface` (app-user, app-partner, webapp, dashboards, إلخ)
  - `screen_id` (معرّف الشاشة)
  - `endpoints` (قائمة endpoints المرتبطة)
  - `operationId` (إن كان موجودًا)

**معايير التحقق**:
- ✅ تم تحميل جميع ملفات TRACEABILITY
- ✅ تم استخراج جميع `screen_id`
- ✅ تم استخراج جميع `endpoints` المرتبطة بكل شاشة
- ✅ تم ربط كل entry بسطح محدد (surface)
- ✅ لا توجد `screen_id` مكررة في نفس السطح

#### Task 1.4.2: Load SCREENS_CATALOG Files
**الوصف**: تحميل وفهرسة جميع ملفات SCREENS_CATALOG
**المدخلات**:
- `apps/*/SCREENS_CATALOG.csv`
- `web/*/SCREENS_CATALOG.csv` (إن وجدت)

**المخرجات**:
- `registry/orchestrator/reports/screens-catalog-index.json`
- فهرس موحد لجميع الشاشات مع:
  - `screen_id`
  - `screen_name`
  - `surface` (app-user, app-partner, webapp, إلخ)
  - `file_path` (مسار ملف الشاشة إن كان موجودًا)
  - `operationId` (إن كان مرتبطًا)

**معايير التحقق**:
- ✅ تم تحميل جميع ملفات SCREENS_CATALOG
- ✅ تم استخراج جميع الشاشات
- ✅ تم ربط كل شاشة بسطح محدد
- ✅ تم التحقق من وجود ملفات الشاشات الفعلية
- ✅ تم ربط الشاشات بـ TRACEABILITY إن أمكن

#### Task 1.4.3: Load Master Files
**الوصف**: تحميل وفهرسة جميع ملفات Master_*
**المدخلات**:
- `contracts/master/Master_OpenAPI.yaml`
- أي ملفات `Master_*.yaml` أو `Master_*.json` أخرى

**المخرجات**:
- `registry/orchestrator/reports/master-files-index.json`
- فهرس بجميع ملفات Master مع محتواها

**معايير التحقق**:
- ✅ تم تحميل جميع ملفات Master_*
- ✅ تم استخراج جميع العمليات من Master_OpenAPI.yaml
- ✅ تم ربط العمليات بالخدمات

---

## Phase 2: Cross-Layer Mapping - ربط الطبقات مع بعضها

### Batch 2.1: OpenAPI ↔ Backend Mapping

#### Task 2.1.1: Map OpenAPI Operations to Backend Controllers
**الوصف**: ربط كل عملية في OpenAPI بـ controller method في Backend
**المدخلات**: 
- نتائج Phase 1 Batch 1.1 (OpenAPI normalized)
- نتائج Phase 1 Batch 1.2 (Backend endpoints)

**المخرجات**:
- `registry/orchestrator/reports/mapping-openapi-backend.json`
- قائمة بجميع العمليات مع:
  - `operationId` (من OpenAPI)
  - `openapi_path` و `openapi_method`
  - `backend_path` و `backend_method`
  - `match_status` (matched, missing_in_backend, missing_in_openapi, path_mismatch)
  - `controller` و `handler`
  - `service`

**معايير التحقق**:
- ✅ تم ربط كل عملية في OpenAPI بـ endpoint في Backend (إن كان موجودًا)
- ✅ تم تحديد العمليات الموجودة في OpenAPI وغير موجودة في Backend
- ✅ تم تحديد الـ endpoints الموجودة في Backend وغير موثقة في OpenAPI
- ✅ تم اكتشاف أي تعارضات في المسارات (path mismatches)
- ✅ تم ربط كل عملية بخدمة محددة

#### Task 2.1.2: Validate OperationId Consistency
**الوصف**: التحقق من تطابق `operationId` بين OpenAPI و Backend
**المدخلات**: نتائج Task 2.1.1

**المخرجات**:
- `registry/orchestrator/reports/operationid-consistency.json`
- قائمة بالتعارضات في `operationId`

**معايير التحقق**:
- ✅ تم التحقق من تطابق `operationId` في OpenAPI مع ما هو مستخدم في Backend (إن كان موجودًا)
- ✅ تم اكتشاف أي `operationId` مكررة
- ✅ تم اكتشاف أي `operationId` غير متطابقة

### Batch 2.2: Backend ↔ Frontend Mapping

#### Task 2.2.1: Map Backend Endpoints to Frontend Calls
**الوصف**: ربط كل endpoint في Backend باستدعاءات Frontend
**المدخلات**:
- نتائج Phase 1 Batch 1.2 (Backend endpoints)
- نتائج Phase 1 Batch 1.3 (Frontend clients)

**المخرجات**:
- `registry/orchestrator/reports/mapping-backend-frontend.json`
- قائمة بجميع endpoints مع:
  - `backend_path` و `backend_method`
  - `frontend_calls` (قائمة بجميع الاستدعاءات من Frontend)
  - `usage_count` (عدد مرات الاستخدام)
  - `surfaces` (قائمة الأسطح التي تستخدمه: app-user, webapp, إلخ)
  - `match_status` (used, unused, deprecated)

**معايير التحقق**:
- ✅ تم ربط كل endpoint في Backend بجميع استدعاءات Frontend
- ✅ تم تحديد الـ endpoints غير المستخدمة من Frontend
- ✅ تم تحديد استدعاءات Frontend التي لا يوجد لها endpoint في Backend
- ✅ تم حساب عدد مرات الاستخدام لكل endpoint
- ✅ تم ربط كل endpoint بالأسطح التي تستخدمه

### Batch 2.3: Frontend ↔ SSOT Mapping

#### Task 2.3.1: Map Frontend Screens to TRACEABILITY
**الوصف**: ربط الشاشات في Frontend بـ TRACEABILITY
**المدخلات**:
- نتائج Phase 1 Batch 1.3 (Frontend clients)
- نتائج Phase 1 Batch 1.4.1 (TRACEABILITY)

**المخرجات**:
- `registry/orchestrator/reports/mapping-frontend-traceability.json`
- قائمة بجميع الشاشات مع:
  - `screen_file` (مسار ملف الشاشة)
  - `screen_id` (من TRACEABILITY)
  - `endpoints_used` (قائمة endpoints المستخدمة في الشاشة)
  - `traceability_endpoints` (endpoints المذكورة في TRACEABILITY)
  - `match_status` (matched, missing_in_traceability, missing_in_code, mismatch)

**معايير التحقق**:
- ✅ تم ربط كل شاشة في Frontend بـ entry في TRACEABILITY (إن كان موجودًا)
- ✅ تم التحقق من تطابق endpoints المستخدمة في الكود مع المذكورة في TRACEABILITY
- ✅ تم تحديد الشاشات الموجودة في الكود وغير موجودة في TRACEABILITY
- ✅ تم تحديد الشاشات المذكورة في TRACEABILITY وغير موجودة في الكود
- ✅ تم اكتشاف أي تعارضات في endpoints

#### Task 2.3.2: Map Screens to SCREENS_CATALOG
**الوصف**: ربط الشاشات بـ SCREENS_CATALOG
**المدخلات**:
- نتائج Phase 1 Batch 1.3 (Frontend clients)
- نتائج Phase 1 Batch 1.4.2 (SCREENS_CATALOG)

**المخرجات**:
- `registry/orchestrator/reports/mapping-screens-catalog.json`
- قائمة بجميع الشاشات مع:
  - `screen_id` (من SCREENS_CATALOG)
  - `screen_file` (مسار ملف الشاشة الفعلي)
  - `surface` (app-user, app-partner, إلخ)
  - `match_status` (file_exists, file_missing, catalog_missing)

**معايير التحقق**:
- ✅ تم ربط كل `screen_id` في SCREENS_CATALOG بملف شاشة فعلي (إن كان موجودًا)
- ✅ تم تحديد الشاشات المذكورة في SCREENS_CATALOG وملفاتها غير موجودة
- ✅ تم تحديد ملفات الشاشات الموجودة وغير مذكورة في SCREENS_CATALOG
- ✅ تم ربط كل شاشة بسطح محدد

### Batch 2.4: Complete Cross-Layer Graph

#### Task 2.4.1: Build Complete Operation Graph
**الوصف**: بناء رسم بياني كامل يربط جميع الطبقات
**المدخلات**: جميع نتائج Phase 2

**المخرجات**:
- `registry/orchestrator/reports/complete-operation-graph.json`
- رسم بياني يربط:
  - OpenAPI operation → Backend endpoint → Frontend calls → Screens → TRACEABILITY → SCREENS_CATALOG

**معايير التحقق**:
- ✅ تم ربط كل عملية من OpenAPI بجميع الطبقات الأخرى
- ✅ تم تحديد جميع المسارات الكاملة (full paths) لكل عملية
- ✅ تم اكتشاف جميع الروابط المفقودة (missing links)
- ✅ تم بناء الرسم البياني بشكل كامل وموثق

---

## Phase 3: Gap & Duplication Analysis - تحليل الفجوات والازدواجية

### Batch 3.1: Gap Detection

#### Task 3.1.1: Detect OpenAPI Gaps
**الوصف**: اكتشاف الفجوات في OpenAPI
**المدخلات**: نتائج Phase 2

**المخرجات**:
- `registry/orchestrator/reports/gaps-openapi.json`
- قائمة بالفجوات:
  - `operations_in_backend_not_in_openapi` (عمليات موجودة في Backend وغير موثقة في OpenAPI)
  - `operations_in_frontend_not_in_openapi` (استدعاءات Frontend غير موثقة في OpenAPI)
  - `operations_in_traceability_not_in_openapi` (عمليات مذكورة في TRACEABILITY وغير موجودة في OpenAPI)

**معايير التحقق**:
- ✅ تم اكتشاف جميع العمليات الموجودة في Backend وغير موثقة في OpenAPI
- ✅ تم اكتشاف جميع استدعاءات Frontend غير موثقة في OpenAPI
- ✅ تم اكتشاف جميع العمليات المذكورة في TRACEABILITY وغير موجودة في OpenAPI
- ✅ تم تصنيف كل فجوة حسب الخدمة والسطح
- ✅ تم حساب عدد الفجوات لكل فئة

#### Task 3.1.2: Detect Backend Gaps
**الوصف**: اكتشاف الفجوات في Backend
**المدخلات**: نتائج Phase 2

**المخرجات**:
- `registry/orchestrator/reports/gaps-backend.json`
- قائمة بالفجوات:
  - `operations_in_openapi_not_in_backend` (عمليات موثقة في OpenAPI وغير موجودة في Backend)
  - `operations_in_frontend_not_in_backend` (استدعاءات Frontend لا يوجد لها endpoint في Backend)
  - `operations_in_traceability_not_in_backend` (عمليات مذكورة في TRACEABILITY وغير موجودة في Backend)

**معايير التحقق**:
- ✅ تم اكتشاف جميع العمليات الموثقة في OpenAPI وغير موجودة في Backend
- ✅ تم اكتشاف جميع استدعاءات Frontend التي لا يوجد لها endpoint في Backend
- ✅ تم اكتشاف جميع العمليات المذكورة في TRACEABILITY وغير موجودة في Backend
- ✅ تم تصنيف كل فجوة حسب الخدمة
- ✅ تم حساب عدد الفجوات لكل فئة

#### Task 3.1.3: Detect Frontend Gaps
**الوصف**: اكتشاف الفجوات في Frontend
**المدخلات**: نتائج Phase 2

**المخرجات**:
- `registry/orchestrator/reports/gaps-frontend.json`
- قائمة بالفجوات:
  - `operations_in_openapi_not_used_by_frontend` (عمليات موثقة في OpenAPI وغير مستخدمة من Frontend)
  - `operations_in_traceability_not_used_by_frontend` (عمليات مذكورة في TRACEABILITY وغير مستخدمة من Frontend)
  - `screens_in_catalog_not_in_code` (شاشات مذكورة في SCREENS_CATALOG وغير موجودة في الكود)
  - `screens_in_code_not_in_catalog` (شاشات موجودة في الكود وغير مذكورة في SCREENS_CATALOG)

**معايير التحقق**:
- ✅ تم اكتشاف جميع العمليات الموثقة في OpenAPI وغير مستخدمة من Frontend
- ✅ تم اكتشاف جميع العمليات المذكورة في TRACEABILITY وغير مستخدمة من Frontend
- ✅ تم اكتشاف جميع الشاشات المذكورة في SCREENS_CATALOG وغير موجودة في الكود
- ✅ تم اكتشاف جميع الشاشات الموجودة في الكود وغير مذكورة في SCREENS_CATALOG
- ✅ تم تصنيف كل فجوة حسب السطح (surface)

#### Task 3.1.4: Detect SSOT Gaps
**الوصف**: اكتشاف الفجوات في SSOT
**المدخلات**: نتائج Phase 2

**المخرجات**:
- `registry/orchestrator/reports/gaps-ssot.json`
- قائمة بالفجوات:
  - `operations_in_code_not_in_traceability` (عمليات موجودة في الكود وغير مذكورة في TRACEABILITY)
  - `screens_in_code_not_in_traceability` (شاشات موجودة في الكود وغير مذكورة في TRACEABILITY)
  - `operations_in_code_not_in_screens_catalog` (عمليات موجودة في الكود وغير مذكورة في SCREENS_CATALOG)

**معايير التحقق**:
- ✅ تم اكتشاف جميع العمليات الموجودة في الكود وغير مذكورة في TRACEABILITY
- ✅ تم اكتشاف جميع الشاشات الموجودة في الكود وغير مذكورة في TRACEABILITY
- ✅ تم اكتشاف جميع العمليات الموجودة في الكود وغير مذكورة في SCREENS_CATALOG
- ✅ تم تصنيف كل فجوة حسب السطح

### Batch 3.2: Duplication Detection

#### Task 3.2.1: Detect Duplicate Operations
**الوصف**: اكتشاف العمليات المكررة
**المدخلات**: نتائج Phase 1

**المخرجات**:
- `registry/orchestrator/reports/duplications-operations.json`
- قائمة بالازدواجيات:
  - `duplicate_operationIds` (نفس `operationId` مستخدم في أكثر من مكان)
  - `duplicate_paths` (نفس `path` و `method` في أكثر من خدمة)
  - `duplicate_endpoints` (نفس endpoint في أكثر من controller)

**معايير التحقق**:
- ✅ تم اكتشاف جميع `operationId` المكررة
- ✅ تم اكتشاف جميع المسارات المكررة
- ✅ تم اكتشاف جميع endpoints المكررة
- ✅ تم تصنيف كل ازدواجية حسب النوع والخدمة
- ✅ تم تحديد ما إذا كانت الازدواجية مقصودة (shared endpoints) أم خطأ

#### Task 3.2.2: Detect Duplicate Screens
**الوصف**: اكتشاف الشاشات المكررة
**المدخلات**: نتائج Phase 1

**المخرجات**:
- `registry/orchestrator/reports/duplications-screens.json`
- قائمة بالازدواجيات:
  - `duplicate_screen_ids` (نفس `screen_id` في أكثر من سطح)
  - `duplicate_screen_files` (نفس ملف الشاشة مذكور في أكثر من مكان)

**معايير التحقق**:
- ✅ تم اكتشاف جميع `screen_id` المكررة
- ✅ تم اكتشاف جميع ملفات الشاشات المكررة
- ✅ تم تصنيف كل ازدواجية حسب السطح

### Batch 3.3: Contradiction Detection

#### Task 3.3.1: Detect Naming Contradictions
**الوصف**: اكتشاف التعارضات في التسميات
**المدخلات**: نتائج Phase 2

**المخرجات**:
- `registry/orchestrator/reports/contradictions-naming.json`
- قائمة بالتعارضات:
  - `operationId_mismatches` (نفس العملية بأسماء مختلفة)
  - `path_mismatches` (نفس العملية بمسارات مختلفة)
  - `service_mismatches` (نفس العملية مرتبطة بخدمات مختلفة)

**معايير التحقق**:
- ✅ تم اكتشاف جميع التعارضات في `operationId`
- ✅ تم اكتشاف جميع التعارضات في المسارات
- ✅ تم اكتشاف جميع التعارضات في ربط الخدمات
- ✅ تم تصنيف كل تعارض حسب النوع

#### Task 3.3.2: Detect Data Contradictions
**الوصف**: اكتشاف التعارضات في البيانات
**المدخلات**: نتائج Phase 2

**المخرجات**:
- `registry/orchestrator/reports/contradictions-data.json`
- قائمة بالتعارضات:
  - `method_mismatches` (نفس المسار بطرق HTTP مختلفة)
  - `parameter_mismatches` (نفس العملية بمعاملات مختلفة)
  - `response_mismatches` (نفس العملية باستجابات مختلفة)

**معايير التحقق**:
- ✅ تم اكتشاف جميع التعارضات في طرق HTTP
- ✅ تم اكتشاف جميع التعارضات في المعاملات
- ✅ تم اكتشاف جميع التعارضات في الاستجابات
- ✅ تم تصنيف كل تعارض حسب النوع

---

## Phase 4: File Classification - تصنيف الملفات

### Batch 4.1: Active Files Classification

#### Task 4.1.1: Classify Active Files
**الوصف**: تصنيف الملفات الحيَّة والفعالة
**المدخلات**: جميع نتائج Phase 1, 2, 3

**المخرجات**:
- `registry/orchestrator/reports/classification-active.json`
- قائمة بالملفات المصنفة كـ ACTIVE:
  - `openapi_files` (ملفات OpenAPI المستخدمة)
  - `backend_files` (ملفات Backend المستخدمة)
  - `frontend_files` (ملفات Frontend المستخدمة)
  - `ssot_files` (ملفات SSOT المستخدمة)

**معايير التحقق**:
- ✅ تم تصنيف جميع الملفات المستخدمة فعليًا في الكود الحي
- ✅ تم التحقق من أن جميع الملفات المصنفة كـ ACTIVE موجودة في SSOT أو مرتبطة بعمليات حية
- ✅ تم ربط كل ملف بعمليات أو endpoints محددة
- ✅ تم التحقق من عدم وجود ملفات ACTIVE غير مستخدمة

### Batch 4.2: Legacy Candidate Classification

#### Task 4.2.1: Identify Legacy Candidates
**الوصف**: تحديد الملفات المرشحة للنقل إلى `/legacy`
**المدخلات**: جميع نتائج Phase 1, 2, 3

**المخرجات**:
- `registry/orchestrator/reports/classification-legacy-candidates.json`
- قائمة بالملفات المرشحة كـ LEGACY_CANDIDATE:
  - `unused_openapi_files` (ملفات OpenAPI غير مستخدمة لكن مفيدة كمرجع)
  - `unused_backend_files` (ملفات Backend قديمة لكن مفيدة كمرجع)
  - `unused_frontend_files` (ملفات Frontend قديمة لكن مفيدة كمرجع)
  - `deprecated_ssot_files` (ملفات SSOT قديمة لكن مفيدة كمرجع)

**معايير التحقق**:
- ✅ تم تحديد جميع الملفات غير المستخدمة لكن المفيدة كمرجع تاريخي
- ✅ تم التحقق من أن الملفات المرشحة لا تزال تحتوي على معلومات مفيدة
- ✅ تم تصنيف كل ملف حسب السبب (deprecated, replaced, historical)
- ✅ تم ربط كل ملف بالملفات التي حلت محلها (إن وجدت)

### Batch 4.3: To-Be-Removed Classification

#### Task 4.3.1: Identify To-Be-Removed Candidates
**الوصف**: تحديد الملفات المرشحة للنقل إلى `/toberemoved`
**المدخلات**: جميع نتائج Phase 1, 2, 3

**المخرجات**:
- `registry/orchestrator/reports/classification-tobe-removed-candidates.json`
- قائمة بالملفات المرشحة كـ TO_BE_REMOVED_CANDIDATE:
  - `unused_files` (ملفات غير مستخدمة وعديمة الفائدة)
  - `duplicate_files` (ملفات مكررة)
  - `orphaned_files` (ملفات معزولة بدون روابط)

**معايير التحقق**:
- ✅ تم تحديد جميع الملفات غير المستخدمة وعديمة الفائدة
- ✅ تم التحقق من أن الملفات المرشحة لا تحتوي على معلومات مفيدة
- ✅ تم تصنيف كل ملف حسب السبب (unused, duplicate, orphaned)
- ✅ تم التحقق من عدم وجود روابط لهذه الملفات من أي مكان

---

## Phase 5: Reporting & Action Plan - التقارير وخطة العمل

### Batch 5.1: Generate Detailed Reports

#### Task 5.1.1: Generate Summary Report
**الوصف**: إنشاء تقرير ملخص شامل
**المدخلات**: جميع نتائج Phase 1-4

**المخرجات**:
- `registry/orchestrator/reports/CROSS_LAYER_AUDIT_SUMMARY.md`
- تقرير ملخص يحتوي على:
  - إحصائيات عامة (عدد العمليات، endpoints، شاشات، إلخ)
  - ملخص الفجوات (Gaps)
  - ملخص الازدواجيات (Duplications)
  - ملخص التعارضات (Contradictions)
  - ملخص التصنيفات (Classifications)

**معايير التحقق**:
- ✅ تم إنشاء تقرير ملخص شامل وواضح
- ✅ تم تضمين جميع الإحصائيات المهمة
- ✅ تم تصنيف النتائج حسب الأولوية (critical, high, medium, low)
- ✅ تم تضمين أمثلة لكل نوع من المشاكل

#### Task 5.1.2: Generate Per-Service Reports
**الوصف**: إنشاء تقارير مفصلة لكل خدمة
**المدخلات**: جميع نتائج Phase 1-4

**المخرجات**:
- `registry/orchestrator/reports/per-service/AMN-report.json`
- `registry/orchestrator/reports/per-service/DSH-report.json`
- `registry/orchestrator/reports/per-service/KNZ-report.json`
- ... (تقرير لكل خدمة)

**معايير التحقق**:
- ✅ تم إنشاء تقرير منفصل لكل خدمة
- ✅ تم تضمين جميع العمليات والendpoints الخاصة بكل خدمة
- ✅ تم تضمين جميع الفجوات والازدواجيات والتعارضات الخاصة بكل خدمة
- ✅ تم تصنيف المشاكل حسب الأولوية

#### Task 5.1.3: Generate Per-Surface Reports
**الوصف**: إنشاء تقارير مفصلة لكل سطح (app, webapp, dashboard)
**المدخلات**: جميع نتائج Phase 1-4

**المخرجات**:
- `registry/orchestrator/reports/per-surface/app-user-report.json`
- `registry/orchestrator/reports/per-surface/webapp-report.json`
- `registry/orchestrator/reports/per-surface/dashboards-report.json`
- ... (تقرير لكل سطح)

**معايير التحقق**:
- ✅ تم إنشاء تقرير منفصل لكل سطح
- ✅ تم تضمين جميع الشاشات والاستدعاءات الخاصة بكل سطح
- ✅ تم تضمين جميع الفجوات والازدواجيات والتعارضات الخاصة بكل سطح
- ✅ تم تصنيف المشاكل حسب الأولوية

### Batch 5.2: Generate Action Plan

#### Task 5.2.1: Create Prioritized Action Plan
**الوصف**: إنشاء خطة عمل مُرتبة حسب الأولوية
**المدخلات**: جميع نتائج Phase 1-4

**المخرجات**:
- `registry/orchestrator/plans/CROSS_LAYER_AUDIT_ACTION_PLAN.json`
- خطة عمل تحتوي على:
  - `critical_actions` (إجراءات حرجة يجب تنفيذها فورًا)
  - `high_priority_actions` (إجراءات عالية الأولوية)
  - `medium_priority_actions` (إجراءات متوسطة الأولوية)
  - `low_priority_actions` (إجراءات منخفضة الأولوية)
  - لكل إجراء: الوصف، الملفات المتأثرة، الخطوات المطلوبة، التقدير الزمني

**معايير التحقق**:
- ✅ تم إنشاء خطة عمل شاملة ومرتبة حسب الأولوية
- ✅ تم تضمين جميع الإجراءات المطلوبة لإصلاح الفجوات والازدواجيات والتعارضات
- ✅ تم تقدير الوقت المطلوب لكل إجراء
- ✅ تم تحديد التبعيات بين الإجراءات
- ✅ تم تصنيف الإجراءات حسب الخدمة والسطح

#### Task 5.2.2: Create Migration Plan
**الوصف**: إنشاء خطة لنقل الملفات إلى `/legacy` و `/toberemoved`
**المدخلات**: نتائج Phase 4

**المخرجات**:
- `registry/orchestrator/plans/CROSS_LAYER_AUDIT_MIGRATION_PLAN.json`
- خطة نقل تحتوي على:
  - `files_to_legacy` (قائمة الملفات المرشحة للنقل إلى `/legacy`)
  - `files_to_remove` (قائمة الملفات المرشحة للنقل إلى `/toberemoved`)
  - لكل ملف: المسار الحالي، المسار المقترح، السبب، التأثير المتوقع

**معايير التحقق**:
- ✅ تم إنشاء خطة نقل شاملة
- ✅ تم تضمين جميع الملفات المرشحة للنقل
- ✅ تم توثيق السبب لكل ملف
- ✅ تم تقييم التأثير المتوقع لكل نقل
- ✅ تم ترتيب الملفات حسب الأولوية

---

## Execution Strategy - استراتيجية التنفيذ

### Mode: Analyze Only
جميع المهام في هذه الخطة تعمل في وضع `analyze` فقط - لا تعديل على الكود الحي، فقط:
- فحص
- تحليل
- تقارير
- خطط عمل

### Execution Order
1. **Phase 1**: يجب تنفيذ جميع Batches بالترتيب (1.1 → 1.2 → 1.3 → 1.4)
2. **Phase 2**: يمكن تنفيذ Batches بشكل متوازي بعد اكتمال Phase 1
3. **Phase 3**: يعتمد على نتائج Phase 2، يجب تنفيذ Batches بالترتيب
4. **Phase 4**: يعتمد على نتائج Phase 3
5. **Phase 5**: يعتمد على جميع النتائج السابقة

### Validation Checkpoints
بعد كل Phase، يجب التحقق من:
- ✅ اكتمال جميع المهام في Phase
- ✅ وجود جميع المخرجات المطلوبة
- ✅ صحة البيانات في المخرجات
- ✅ عدم وجود أخطاء حرجة

---

## Success Criteria - معايير النجاح

### Overall Success
- ✅ تم فحص 100% من ملفات OpenAPI
- ✅ تم فحص 100% من controllers في Backend
- ✅ تم فحص 100% من استدعاءات API في Frontend
- ✅ تم فحص 100% من ملفات SSOT
- ✅ تم ربط جميع الطبقات مع بعضها
- ✅ تم اكتشاف جميع الفجوات والازدواجيات والتعارضات
- ✅ تم تصنيف جميع الملفات
- ✅ تم إنشاء تقارير شاملة وخطة عمل

### Quality Metrics
- **Coverage**: ≥ 100% من الملفات الحيَّة
- **Accuracy**: ≥ 99% دقة في الربط والاكتشاف
- **Completeness**: جميع المخرجات موجودة ومكتملة
- **Consistency**: لا توجد تعارضات في البيانات

---

## Next Steps After Analysis
بعد اكتمال الفحص والتحليل:
1. مراجعة التقارير المولدة
2. الموافقة على خطة العمل
3. تنفيذ الإجراءات حسب الأولوية (في وضع `apply`)
4. نقل الملفات المرشحة إلى `/legacy` و `/toberemoved`
5. إصلاح الفجوات والازدواجيات والتعارضات
