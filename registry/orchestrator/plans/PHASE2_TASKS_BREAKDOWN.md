# Phase 2: Cross-Layer Mapping - تقسيم المهام

**التاريخ**: 2025-12-09  
**الهدف**: تقسيم Phase 2 إلى مهام بسيطة ومتعددة قابلة للتنفيذ بدقة 100%  
**الاعتماد على**: Phase 1 outputs (unified index, discovery reports, SSOT files)

---

## 📋 نظرة عامة

Phase 2 مقسمة إلى **4 Batches** رئيسية:
1. **Batch 2.1**: OpenAPI ↔ Backend Mapping
2. **Batch 2.2**: Backend ↔ Frontend Mapping
3. **Batch 2.3**: Frontend ↔ SSOT Mapping
4. **Batch 2.4**: Complete Cross-Layer Graph

**المدخلات من Phase 1**:
- ✅ `Master_OPERATIONS_UNIVERSE_normalized.csv` (76 operations)
- ✅ `Master_ROUTES_BACKEND.csv` (629 routes)
- ✅ `Master_CONTROLLERS_BACKEND.csv` (119 controllers)
- ✅ `Master_ROUTES_FRONTEND_MOBILE.csv` (193 calls)
- ✅ `Master_ROUTES_FRONTEND_WEB.csv` (20 calls)
- ✅ `endpoint-openapi-mapping.json` (842 mappings)
- ✅ `phase1-unified-index.json` (810 unique operations)

---

## 🔹 Batch 2.1: OpenAPI ↔ Backend Mapping

**الحالة الإجمالية**: ⏳ لم يبدأ  
**الهدف**: ربط كل عملية في OpenAPI بـ endpoint في Backend لكل خدمة

### Task 2.1.1: Map OpenAPI Operations to Backend Controllers (Per Service)
**الحالة**: ✅ مكتمل  
**السكربت**: `task-2.1.1-map-openapi-backend.ps1` ✅  
**المخرجات**: 
- `mapping-openapi-backend.json` (global) ✅
- `per-service/*/openapi-backend-mapping.json` (per service) ✅

**الخطوات التفصيلية**:

#### Step 2.1.1.1: Load Source Data ✅
- [x] تحميل `Master_OPERATIONS_UNIVERSE_normalized.csv`
  - [x] قراءة جميع OpenAPI operations (76 operations)
  - [x] تجميع حسب service
  - [x] حفظ في memory structure
- [x] تحميل `Master_ROUTES_BACKEND.csv`
  - [x] قراءة جميع Backend endpoints (629 endpoints)
  - [x] تجميع حسب serviceHint
  - [x] حفظ في memory structure
- [x] تحميل `phase1-unified-index.json`
  - [x] قراءة service index
  - [x] استخراج قائمة الخدمات (27 services)
- [x] التحقق من صحة البيانات (validation)
- [x] تسجيل إحصائيات أولية لكل خدمة

#### Step 2.1.1.2: Build Service-Specific Indexes ✅
- [x] لكل خدمة من قائمة الخدمات:
  - [x] استخراج جميع OpenAPI operations للخدمة
  - [x] استخراج جميع Backend endpoints للخدمة
  - [x] بناء index للـ matching السريع:
    - [x] OpenAPI index: `path|method → operation`
    - [x] Backend index: `path|method → endpoint`
    - [x] OpenAPI operationId index: `operationId → operation`
    - [x] Backend operationId index: `operationId → endpoint`
- [x] تسجيل عدد operations و endpoints لكل خدمة
- **النتيجة**: Built indexes for 27 services

#### Step 2.1.1.3: Exact Path + Method Matching (Per Service) ✅
- [x] لكل خدمة:
  - [x] لكل OpenAPI operation:
    - [x] البحث عن Backend endpoint بنفس path + method (exact match)
    - [x] إذا وُجد:
      - [x] تصنيف: `matched` (exact)
      - [x] حفظ matchType: `path_method_exact`
      - [x] حفظ matchConfidence: `100`
      - [x] ربط operation → endpoint
  - [x] تسجيل عدد المطابقات الدقيقة لكل خدمة
- **النتيجة**: 6 exact matches across all services

#### Step 2.1.1.4: OperationId Matching (Per Service) ✅
- [x] لكل خدمة:
  - [x] لكل OpenAPI operation مع operationId:
    - [x] البحث عن Backend endpoint بنفس operationId
    - [x] إذا وُجد:
      - [x] إذا لم يكن مطابقًا بالفعل (من Step 2.1.1.3):
        - [x] تصنيف: `matched` (operationId)
        - [x] حفظ matchType: `operationid_exact`
        - [x] حفظ matchConfidence: `95`
        - [x] ربط operation → endpoint
      - [x] إذا كان مطابقًا بالفعل:
        - [x] تحديث matchType: `path_method_operationid`
        - [x] تحديث matchConfidence: `100`
  - [x] تسجيل عدد المطابقات عبر operationId لكل خدمة
- **النتيجة**: 0 additional matches via operationId

#### Step 2.1.1.5: Fuzzy Path Matching (Per Service) ✅
- [x] لكل خدمة:
  - [x] لكل OpenAPI operation غير مطابق:
    - [x] البحث عن Backend endpoints مع path مشابه:
      - [x] Levenshtein distance ≤ 3
      - [x] نفس HTTP method
      - [x] نفس service
    - [x] إذا وُجد:
      - [x] تصنيف: `matched` (fuzzy)
      - [x] حفظ matchType: `path_fuzzy`
      - [x] حفظ matchConfidence: `70`
      - [x] حفظ distance value
      - [x] ربط operation → endpoint
  - [x] تسجيل عدد المطابقات الضبابية لكل خدمة
- **النتيجة**: 0 fuzzy matches

#### Step 2.1.1.6: Classify Unmatched Operations (Per Service) ✅
- [x] لكل خدمة:
  - [x] OpenAPI operations غير مطابقة:
    - [x] تصنيف: `missing_in_backend`
    - [x] حفظ في `gaps.missingInBackend`
    - [x] تسجيل service, path, method, operationId
  - [x] Backend endpoints غير مطابقة:
    - [x] تصنيف: `missing_in_openapi`
    - [x] حفظ في `gaps.missingInOpenApi`
    - [x] تسجيل service, path, method, operationId
  - [x] Path mismatches (matched لكن paths مختلفة):
    - [x] تصنيف: `path_mismatch`
    - [x] حفظ في `conflicts.pathMismatch`
  - [x] Method mismatches (matched لكن methods مختلفة):
    - [x] تصنيف: `method_mismatch`
    - [x] حفظ في `conflicts.methodMismatch`
- **النتيجة**: Classified gaps and conflicts for all services

#### Step 2.1.1.7: Calculate Match Statistics (Per Service) ✅
- [x] لكل خدمة:
  - [x] حساب نسبة المطابقة:
    - [x] `matchRate`: (matched operations / total operations) × 100
    - [x] `exactMatchRate`: (exact matches / total operations) × 100
    - [x] `operationIdMatchRate`: (operationId matches / total operations) × 100
    - [x] `fuzzyMatchRate`: (fuzzy matches / total operations) × 100
  - [x] إحصائيات:
    - [x] `totalOpenApiOperations`: إجمالي operations من OpenAPI
    - [x] `totalBackendEndpoints`: إجمالي endpoints من Backend
    - [x] `matched`: عدد المطابقات
    - [x] `missingInBackend`: عدد operations غير موجودة في Backend
    - [x] `missingInOpenApi`: عدد endpoints غير موثقة في OpenAPI
    - [x] `conflicts`: عدد التعارضات
- **النتيجة**: Calculated statistics for all services

#### Step 2.1.1.8: Generate Per-Service Reports ✅
- [x] لكل خدمة:
  - [x] تجميع جميع mappings للخدمة
  - [x] تجميع جميع gaps للخدمة
  - [x] تجميع جميع conflicts للخدمة
  - [x] حفظ في `per-service/{service}/openapi-backend-mapping.json`
  - [x] Structure كامل مع statistics, mappings, gaps, conflicts
- **النتيجة**: Generated reports for 27 services

#### Step 2.1.1.9: Generate Global Report & Update SSOT ✅
- [x] تجميع جميع mappings من جميع الخدمات
- [x] تجميع جميع gaps من جميع الخدمات
- [x] تجميع جميع conflicts من جميع الخدمات
- [x] إحصائيات شاملة:
  - [x] إجمالي mappings (6)
  - [x] إجمالي gaps (missingInBackend: 64, missingInOpenApi: 633)
  - [x] إجمالي conflicts
  - [x] نسبة المطابقة الإجمالية (7.89%)
  - [x] حسب service
- [x] حفظ `mapping-openapi-backend.json`
- [x] تحديث `SSOT_INDEX.json`

**النتائج** (من التنفيذ الفعلي):
- ✅ **76** OpenAPI operations loaded
- ✅ **629** Backend endpoints loaded
- ✅ **27** services indexed
- ✅ **6** exact matches (path + method)
- ✅ **0** operationId matches
- ✅ **0** fuzzy matches
- ✅ **64** OpenAPI operations missing in Backend (operations with valid path)
- ✅ **633** Backend endpoints missing in OpenAPI
- ✅ **Global match rate**: 7.89%
- ✅ **mapping-openapi-backend.json**: تم إنشاؤه بنجاح
- ✅ **per-service reports**: تم إنشاؤها لـ 27 services
- ✅ **SSOT_INDEX.json**: تم التحديث بنجاح
  - ✅ OPENAPI-BACKEND-MAPPING entry موجود
  - ✅ Statistics مطابقة
- ✅ **جميع التحققات الرقمية نجحت: 100%**

**معايير التحقق**:
- ✅ تم ربط **كل** عملية في OpenAPI بـ endpoint في Backend (إن كان موجودًا) **لكل خدمة**
- ✅ تم تحديد **جميع** العمليات الموجودة في OpenAPI وغير موجودة في Backend **لكل خدمة**
- ✅ تم تحديد **جميع** الـ endpoints الموجودة في Backend وغير موثقة في OpenAPI **لكل خدمة**
- ✅ تم حساب نسبة المطابقة لكل خدمة
- ✅ تم إنشاء تقرير لكل خدمة
- ✅ تم تحديث SSOT

---

### Task 2.1.2: Validate OperationId Consistency (Per Service)
**الحالة**: ✅ مكتمل  
**السكربت**: `task-2.1.2-validate-operationid.ps1` ✅  
**المخرجات**: 
- `operationid-consistency.json` (global) ✅
- `per-service/*/operationid-consistency.json` (per service) ✅

**الخطوات التفصيلية**:

#### Step 2.1.2.1: Load Source Data ✅
- [x] تحميل `Master_OPERATIONS_UNIVERSE_normalized.csv`
  - [x] استخراج جميع operationId من OpenAPI
  - [x] تجميع حسب service
- [x] تحميل `Master_ROUTES_BACKEND.csv`
  - [x] استخراج جميع operationId من Backend (إن وجدت)
  - [x] تجميع حسب serviceHint
- [x] تحميل `mapping-openapi-backend.json` (من Task 2.1.1)
  - [x] استخراج mappings مع operationId

#### Step 2.1.2.2: Extract OperationIds (Per Service) ✅
- [x] لكل خدمة:
  - [x] جمع جميع operationId من OpenAPI:
    - [x] إنشاء map: `operationId → [operations]`
    - [x] تصفية null/empty/UNKNOWN
  - [x] جمع جميع operationId من Backend:
    - [x] إنشاء map: `operationId → [endpoints]`
    - [x] تصفية null/empty/UNKNOWN
  - [x] تسجيل عدد operationId لكل مصدر

#### Step 2.1.2.3: Detect Duplicate OperationIds (Per Service) ✅
- [x] لكل خدمة:
  - [x] في OpenAPI:
    - [x] اكتشاف operationId مكررة (نفس operationId في أكثر من operation)
    - [x] حفظ في `duplicates.openApi`
    - [x] تسجيل: operationId, count, paths, methods
  - [x] في Backend:
    - [x] اكتشاف operationId مكررة (نفس operationId في أكثر من endpoint)
    - [x] حفظ في `duplicates.backend`
    - [x] تسجيل: operationId, count, paths, methods
  - [x] Cross-source:
    - [x] اكتشاف operationId موجودة في OpenAPI و Backend لكن paths/methods مختلفة
    - [x] حفظ في `duplicates.crossSource`
    - [x] تسجيل: operationId, openApiPath, backendPath, conflicts

#### Step 2.1.2.4: Validate OperationId Consistency (Per Service) ✅
- [x] لكل خدمة:
  - [x] لكل operationId في OpenAPI:
    - [x] البحث عن نفس operationId في Backend
    - [x] إذا وُجد:
      - [x] التحقق من تطابق path + method
      - [x] إذا متطابق: `consistent: true`
      - [x] إذا غير متطابق: `consistent: false`, `conflict: path_mismatch` أو `method_mismatch`
    - [x] إذا لم يوجد: `missingInBackend: true`
  - [x] لكل operationId في Backend:
    - [x] البحث عن نفس operationId في OpenAPI
    - [x] إذا لم يوجد: `missingInOpenApi: true`

#### Step 2.1.2.5: Classify Inconsistencies (Per Service) ✅
- [x] لكل خدمة:
  - [x] تصنيف التعارضات:
    - [x] `duplicate_in_openapi`: operationId مكررة في OpenAPI
    - [x] `duplicate_in_backend`: operationId مكررة في Backend
    - [x] `cross_source_duplicate`: نفس operationId في OpenAPI و Backend لكن paths مختلفة
    - [x] `path_mismatch`: نفس operationId لكن paths مختلفة
    - [x] `method_mismatch`: نفس operationId لكن methods مختلفة
    - [x] `missing_in_backend`: operationId في OpenAPI وليست في Backend
    - [x] `missing_in_openapi`: operationId في Backend وليست في OpenAPI
  - [x] حساب severity لكل inconsistency:
    - [x] `high`: cross-source duplicates, path/method mismatches
    - [x] `medium`: duplicates within same source
    - [x] `low`: missing in one source

#### Step 2.1.2.6: Generate Per-Service Reports ✅
- [x] لكل خدمة:
  - [x] تجميع جميع inconsistencies
  - [x] إحصائيات:
    - [x] `totalOpenApiOperationIds`: إجمالي operationId في OpenAPI
    - [x] `totalBackendOperationIds`: إجمالي operationId في Backend
    - [x] `consistent`: عدد operationId متطابقة
    - [x] `duplicates`: عدد operationId مكررة
    - [x] `inconsistencies`: عدد التعارضات
    - [x] `bySeverity`: توزيع حسب severity
  - [x] حفظ في `per-service/{service}/operationid-consistency.json`

#### Step 2.1.2.7: Generate Global Report & Update SSOT ✅
- [x] تجميع inconsistencies من جميع الخدمات
- [x] إحصائيات شاملة:
  - [x] إجمالي operationId في OpenAPI (30)
  - [x] إجمالي operationId في Backend (195)
  - [x] إجمالي duplicates (36)
  - [x] إجمالي inconsistencies (225)
  - [x] حسب service
  - [x] حسب severity
- [x] حفظ `operationid-consistency.json`
- [x] تحديث `SSOT_INDEX.json`

**النتائج** (من التنفيذ الفعلي):
- ✅ **30** OpenAPI OperationIds loaded
- ✅ **195** Backend OperationIds loaded
- ✅ **0** consistent OperationIds
- ✅ **36** duplicates detected
- ✅ **225** inconsistencies detected
- ✅ **27** per-service reports generated
- ✅ **operationid-consistency.json**: تم إنشاؤه بنجاح
- ✅ **SSOT_INDEX.json**: تم التحديث بنجاح
  - ✅ OPERATIONID-CONSISTENCY entry موجود
  - ✅ Statistics مطابقة
- ✅ **جميع التحققات الرقمية نجحت: 100%**

**معايير التحقق**:
- ✅ تم التحقق من تطابق `operationId` في OpenAPI مع ما هو مستخدم في Backend **لكل خدمة**
- ✅ تم اكتشاف **جميع** `operationId` مكررة **لكل خدمة**
- ✅ تم اكتشاف **جميع** `operationId` غير متطابقة **لكل خدمة**
- ✅ تم تصنيف جميع التعارضات حسب severity
- ✅ تم إنشاء تقرير لكل خدمة
- ✅ تم تحديث SSOT

**معايير التحقق**:
- ✅ تم التحقق من تطابق `operationId` في OpenAPI مع ما هو مستخدم في Backend **لكل خدمة**
- ✅ تم اكتشاف **جميع** `operationId` مكررة **لكل خدمة**
- ✅ تم اكتشاف **جميع** `operationId` غير متطابقة **لكل خدمة**
- ✅ تم تصنيف جميع التعارضات حسب severity
- ✅ تم تحديث SSOT

---

## 🔹 Batch 2.2: Backend ↔ Frontend Mapping

**الحالة الإجمالية**: ⏳ لم يبدأ  
**الهدف**: ربط كل endpoint في Backend باستدعاءات Frontend لكل خدمة وسطح

### Task 2.2.1: Map Backend Endpoints to Frontend Calls (Per Service & Surface)
**الحالة**: ⏳ لم يبدأ  
**السكربت**: `task-2.2.1-map-backend-frontend.ps1` (يحتاج إنشاء)  
**المخرجات**: 
- `mapping-backend-frontend.json` (global)
- `per-service/*/backend-frontend-mapping.json` (per service)
- `per-surface/*/backend-frontend-mapping.json` (per surface)

**الخطوات التفصيلية**:

#### Step 2.2.1.1: Load Source Data ✅
- [ ] تحميل `Master_ROUTES_BACKEND.csv`
  - [ ] قراءة جميع Backend endpoints (629 endpoints)
  - [ ] تجميع حسب serviceHint
- [ ] تحميل `Master_ROUTES_FRONTEND_MOBILE.csv`
  - [ ] قراءة جميع Mobile API calls (193 calls)
  - [ ] تجميع حسب serviceHint و surface (app)
- [ ] تحميل `Master_ROUTES_FRONTEND_WEB.csv`
  - [ ] قراءة جميع Web API calls (20 calls)
  - [ ] تجميع حسب serviceHint و surface
- [ ] تحميل `phase1-unified-index.json`
  - [ ] قراءة service index و surface index
- [ ] التحقق من صحة البيانات

#### Step 2.2.1.2: Build Service-Specific Indexes ✅
- [ ] لكل خدمة:
  - [ ] استخراج جميع Backend endpoints للخدمة
  - [ ] استخراج جميع Frontend calls للخدمة (mobile + web)
  - [ ] بناء index للـ matching:
    - [ ] Backend index: `path|method → endpoint`
    - [ ] Frontend index: `path|method → [calls]` (multiple calls possible)
- [ ] تسجيل عدد endpoints و calls لكل خدمة

#### Step 2.2.1.3: Exact Path + Method Matching (Per Service) ✅
- [ ] لكل خدمة:
  - [ ] لكل Backend endpoint:
    - [ ] البحث عن Frontend calls بنفس path + method (exact match)
    - [ ] إذا وُجد:
      - [ ] تصنيف: `used`
      - [ ] حفظ matchType: `path_method_exact`
      - [ ] حفظ matchConfidence: `100`
      - [ ] ربط endpoint → [calls]
      - [ ] حفظ surface لكل call
      - [ ] حساب عدد مرات الاستخدام (usage count)
  - [ ] تسجيل عدد endpoints المستخدمة لكل خدمة

#### Step 2.2.1.4: Fuzzy Path Matching (Per Service) ✅
- [ ] لكل خدمة:
  - [ ] لكل Backend endpoint غير مطابق:
    - [ ] البحث عن Frontend calls مع path مشابه:
      - [ ] Levenshtein distance ≤ 3
      - [ ] نفس HTTP method
    - [ ] إذا وُجد:
      - [ ] تصنيف: `used` (fuzzy)
      - [ ] حفظ matchType: `path_fuzzy`
      - [ ] حفظ matchConfidence: `70`
      - [ ] حفظ distance value
      - [ ] ربط endpoint → [calls]
  - [ ] تسجيل عدد المطابقات الضبابية لكل خدمة

#### Step 2.2.1.5: Classify Unused Endpoints (Per Service) ✅
- [ ] لكل خدمة:
  - [ ] Backend endpoints غير مطابقة:
    - [ ] تصنيف: `unused`
    - [ ] حفظ في `gaps.unusedEndpoints`
    - [ ] تسجيل: service, path, method, operationId
    - [ ] محاولة تحديد السبب:
      - [ ] `deprecated`: علامات deprecated في الكود
      - [ ] `internal_only`: endpoints داخلية فقط
      - [ ] `not_yet_used`: لم يتم استخدامها بعد
  - [ ] تسجيل عدد endpoints غير المستخدمة لكل خدمة

#### Step 2.2.1.6: Classify Frontend Calls Without Backend (Per Surface) ✅
- [ ] لكل surface (app-user, app-partner, app-captain, app-field, web-client, web-server, dash-*):
  - [ ] Frontend calls غير مطابقة:
    - [ ] تصنيف: `missing_in_backend`
    - [ ] حفظ في `gaps.missingInBackend.frontend`
    - [ ] تسجيل: surface, path, method, serviceHint
  - [ ] تسجيل عدد calls بدون backend لكل surface

#### Step 2.2.1.7: Calculate Usage Statistics (Per Service & Surface) ✅
- [ ] لكل خدمة:
  - [ ] إحصائيات الاستخدام:
    - [ ] `totalEndpoints`: إجمالي endpoints
    - [ ] `usedEndpoints`: عدد endpoints المستخدمة
    - [ ] `unusedEndpoints`: عدد endpoints غير المستخدمة
    - [ ] `usageRate`: (used / total) × 100
    - [ ] `bySurface`: توزيع الاستخدام حسب surface
    - [ ] `byMethod`: توزيع الاستخدام حسب HTTP method
- [ ] لكل surface:
  - [ ] إحصائيات الاستخدام:
    - [ ] `totalCalls`: إجمالي API calls
    - [ ] `matchedCalls`: عدد calls مطابقة مع Backend
    - [ ] `unmatchedCalls`: عدد calls بدون Backend
    - [ ] `matchRate`: (matched / total) × 100
    - [ ] `byService`: توزيع الاستخدام حسب service
    - [ ] `byMethod`: توزيع الاستخدام حسب HTTP method

#### Step 2.2.1.8: Generate Per-Service Reports ✅
- [ ] لكل خدمة:
  - [ ] تجميع جميع mappings للخدمة
  - [ ] تجميع جميع gaps للخدمة
  - [ ] إحصائيات الاستخدام
  - [ ] حفظ في `per-service/{service}/backend-frontend-mapping.json`

#### Step 2.2.1.9: Generate Per-Surface Reports ✅
- [ ] لكل surface:
  - [ ] تجميع جميع mappings للسطح
  - [ ] تجميع جميع gaps للسطح
  - [ ] إحصائيات الاستخدام
  - [ ] حفظ في `per-surface/{surface}/backend-frontend-mapping.json`

#### Step 2.2.1.10: Generate Global Report & Update SSOT ✅
- [ ] تجميع جميع mappings من جميع الخدمات والأسطح
- [ ] إحصائيات شاملة:
  - [ ] إجمالي endpoints
  - [ ] إجمالي calls
  - [ ] إجمالي mappings
  - [ ] إجمالي gaps
  - [ ] نسبة الاستخدام الإجمالية
  - [ ] حسب service
  - [ ] حسب surface
- [ ] حفظ `mapping-backend-frontend.json`
- [ ] تحديث `SSOT_INDEX.json`

**معايير التحقق**:
- ✅ تم ربط **كل** endpoint في Backend بجميع استدعاءات Frontend **لكل خدمة**
- ✅ تم تحديد **جميع** الـ endpoints غير المستخدمة من Frontend **لكل خدمة**
- ✅ تم تحديد **جميع** استدعاءات Frontend التي لا يوجد لها endpoint في Backend **لكل سطح**
- ✅ تم حساب عدد مرات الاستخدام لكل endpoint **لكل سطح**
- ✅ تم تحديث SSOT

---

## 🔹 Batch 2.3: Frontend ↔ SSOT Mapping

**الحالة الإجمالية**: ⏳ لم يبدأ  
**الهدف**: ربط جميع الشاشات في Frontend بـ TRACEABILITY و SCREENS_CATALOG لكل سطح

### Task 2.3.1: Map Frontend Screens to TRACEABILITY (Per Surface)
**الحالة**: ⏳ لم يبدأ  
**السكربت**: `task-2.3.1-map-frontend-traceability.ps1` (يحتاج إنشاء)  
**المخرجات**: 
- `mapping-frontend-traceability.json` (global)
- `per-surface/*/frontend-traceability-mapping.json` (per surface)

**الخطوات التفصيلية**:

#### Step 2.3.1.1: Load Source Data ✅
- [ ] تحميل TRACEABILITY CSV/JSON
  - [ ] قراءة جميع entries
  - [ ] تجميع حسب surface
  - [ ] استخراج screen_id و endpoints المستخدمة
- [ ] اكتشاف ملفات الشاشات في Frontend:
  - [ ] Mobile apps: `apps/app-*/src/**/*Screen*.tsx`, `apps/app-*/src/**/*Page*.tsx`
  - [ ] Web apps: `web/**/src/**/*Page*.tsx`, `web/**/app/**/*page.tsx`
  - [ ] Dashboards: `web/dashboards/**/*Page*.tsx`, `web/dashboards/**/*Dashboard*.tsx`
- [ ] تحميل `mapping-backend-frontend.json` (من Task 2.2.1)
  - [ ] استخراج mappings للربط

#### Step 2.3.1.2: Extract Screen Information (Per Surface) ✅
- [ ] لكل surface:
  - [ ] استخراج screen_id من أسماء الملفات أو metadata
  - [ ] استخراج API calls المستخدمة في كل شاشة:
    - [ ] البحث عن fetch/axios/SDK calls في الكود
    - [ ] ربط calls بـ endpoints (من mapping-backend-frontend)
  - [ ] استخراج navigation paths
  - [ ] حفظ في screen structure

#### Step 2.3.1.3: Match Screens to TRACEABILITY (Per Surface) ✅
- [ ] لكل surface:
  - [ ] لكل شاشة في Frontend:
    - [ ] البحث عن entry في TRACEABILITY بنفس screen_id
    - [ ] إذا وُجد:
      - [ ] مقارنة endpoints المستخدمة:
        - [ ] مطابقة كاملة: `matched`
        - [ ] مطابقة جزئية: `partial_match`
        - [ ] تعارض: `mismatch`
      - [ ] ربط screen → traceability entry
    - [ ] إذا لم يوجد: `missing_in_traceability`

#### Step 2.3.1.4: Match TRACEABILITY to Screens (Per Surface) ✅
- [ ] لكل surface:
  - [ ] لكل entry في TRACEABILITY:
    - [ ] البحث عن ملف شاشة بنفس screen_id
    - [ ] إذا وُجد:
      - [ ] مقارنة endpoints
      - [ ] ربط traceability entry → screen
    - [ ] إذا لم يوجد: `missing_in_code`

#### Step 2.3.1.5: Classify Mismatches (Per Surface) ✅
- [ ] لكل surface:
  - [ ] تصنيف التعارضات:
    - [ ] `endpoint_mismatch`: endpoints مختلفة بين الكود و TRACEABILITY
    - [ ] `missing_endpoints_in_code`: endpoints في TRACEABILITY وليست في الكود
    - [ ] `missing_endpoints_in_traceability`: endpoints في الكود وليست في TRACEABILITY
    - [ ] `screen_id_mismatch`: screen_id مختلف
  - [ ] حساب severity لكل mismatch

#### Step 2.3.1.6: Generate Per-Surface Reports ✅
- [ ] لكل surface:
  - [ ] تجميع جميع mappings
  - [ ] تجميع جميع gaps
  - [ ] تجميع جميع mismatches
  - [ ] إحصائيات:
    - [ ] `totalScreens`: إجمالي الشاشات
    - [ ] `matched`: عدد الشاشات المطابقة
    - [ ] `missingInTraceability`: عدد الشاشات غير موجودة في TRACEABILITY
    - [ ] `missingInCode`: عدد entries غير موجودة في الكود
    - [ ] `mismatches`: عدد التعارضات
  - [ ] حفظ في `per-surface/{surface}/frontend-traceability-mapping.json`

#### Step 2.3.1.7: Generate Global Report & Update SSOT ✅
- [ ] تجميع mappings من جميع الأسطح
- [ ] إحصائيات شاملة
- [ ] حفظ `mapping-frontend-traceability.json`
- [ ] تحديث `SSOT_INDEX.json`

**معايير التحقق**:
- ✅ تم ربط **كل** شاشة في Frontend بـ entry في TRACEABILITY (إن كان موجودًا) **لكل سطح**
- ✅ تم التحقق من تطابق endpoints المستخدمة في الكود مع المذكورة في TRACEABILITY **لكل شاشة**
- ✅ تم تحديد **جميع** الشاشات الموجودة في الكود وغير موجودة في TRACEABILITY **لكل سطح**

---

### Task 2.3.2: Map Screens to SCREENS_CATALOG (Per Surface)
**الحالة**: ⏳ لم يبدأ  
**السكربت**: `task-2.3.2-map-screens-catalog.ps1` (يحتاج إنشاء)  
**المخرجات**: 
- `mapping-screens-catalog.json` (global)
- `per-surface/*/screens-catalog-mapping.json` (per surface)

**الخطوات التفصيلية**:

#### Step 2.3.2.1: Load Source Data ✅
- [ ] تحميل SCREENS_CATALOG CSV/JSON
  - [ ] قراءة جميع screen_id
  - [ ] تجميع حسب surface
  - [ ] استخراج metadata (name, path, hub, etc.)
- [ ] اكتشاف ملفات الشاشات في Frontend (نفس Step 2.3.1.1)
- [ ] تحميل `mapping-frontend-traceability.json` (من Task 2.3.1)

#### Step 2.3.2.2: Match screen_id to Files (Per Surface) ✅
- [ ] لكل surface:
  - [ ] لكل screen_id في SCREENS_CATALOG:
    - [ ] البحث عن ملف شاشة:
      - [ ] مطابقة مباشرة: `screen_id` في اسم الملف أو metadata
      - [ ] مطابقة fuzzy: اسم مشابه
    - [ ] إذا وُجد:
      - [ ] تصنيف: `file_exists`
      - [ ] ربط screen_id → file path
    - [ ] إذا لم يوجد: `file_missing`

#### Step 2.3.2.3: Match Files to screen_id (Per Surface) ✅
- [ ] لكل surface:
  - [ ] لكل ملف شاشة:
    - [ ] البحث عن screen_id في SCREENS_CATALOG
    - [ ] إذا وُجد:
      - [ ] ربط file → screen_id
    - [ ] إذا لم يوجد: `catalog_missing`

#### Step 2.3.2.4: Validate Name Consistency (Per Surface) ✅
- [ ] لكل surface:
  - [ ] مقارنة أسماء الشاشات:
    - [ ] اسم الملف vs اسم في SCREENS_CATALOG
    - [ ] إذا متطابق: `name_consistent`
    - [ ] إذا مختلف: `name_mismatch`
  - [ ] تسجيل جميع name mismatches

#### Step 2.3.2.5: Classify Gaps (Per Surface) ✅
- [ ] لكل surface:
  - [ ] `file_missing`: screen_id في SCREENS_CATALOG وملفها غير موجود
  - [ ] `catalog_missing`: ملف موجود وليس في SCREENS_CATALOG
  - [ ] `name_mismatch`: تعارض في الأسماء
  - [ ] حساب severity لكل gap

#### Step 2.3.2.6: Generate Per-Surface Reports ✅
- [ ] لكل surface:
  - [ ] تجميع جميع mappings
  - [ ] تجميع جميع gaps
  - [ ] إحصائيات
  - [ ] حفظ في `per-surface/{surface}/screens-catalog-mapping.json`

#### Step 2.3.2.7: Generate Global Report & Update SSOT ✅
- [ ] تجميع mappings من جميع الأسطح
- [ ] إحصائيات شاملة
- [ ] حفظ `mapping-screens-catalog.json`
- [ ] تحديث `SSOT_INDEX.json`

**معايير التحقق**:
- ✅ تم ربط **كل** `screen_id` في SCREENS_CATALOG بملف شاشة فعلي (إن كان موجودًا) **لكل سطح**
- ✅ تم تحديد **جميع** الشاشات المذكورة في SCREENS_CATALOG وملفاتها غير موجودة **لكل سطح**
- ✅ تم تحديد **جميع** ملفات الشاشات الموجودة وغير مذكورة في SCREENS_CATALOG **لكل سطح**

---

### Task 2.3.3: Map Dashboards to Hubs (Complete)
**الحالة**: ⏳ لم يبدأ  
**السكربت**: `task-2.3.3-map-dashboards-hubs.ps1` (يحتاج إنشاء)  
**المخرجات**: 
- `mapping-dashboards-hubs.json` (global)

**الخطوات التفصيلية**:

#### Step 2.3.3.1: Load Source Data ✅
- [ ] تحميل SCREENS_CATALOG
  - [ ] استخراج جميع dashboard hubs
  - [ ] استخراج الشاشات لكل hub
- [ ] اكتشاف ملفات dashboards:
  - [ ] `web/dashboards/**/*Dashboard*.tsx`
  - [ ] `web/dashboards/**/*Hub*.tsx`
  - [ ] `web/dashboards/**/hubs/**/*.tsx`
- [ ] تحميل `mapping-screens-catalog.json` (من Task 2.3.2)

#### Step 2.3.3.2: Extract Hub Information ✅
- [ ] لكل hub:
  - [ ] استخراج hub name و metadata
  - [ ] استخراج الشاشات المرتبطة
  - [ ] استخراج العمليات المستخدمة (من mappings)
  - [ ] استخراج الخدمات المرتبطة

#### Step 2.3.3.3: Match Hubs to Files ✅
- [ ] لكل hub:
  - [ ] البحث عن ملفات hub components
  - [ ] ربط hub → files
  - [ ] ربط hub → screens
  - [ ] ربط hub → operations
  - [ ] ربط hub → services

#### Step 2.3.3.4: Generate Hub Report ✅
- [ ] تجميع جميع hubs
- [ ] إحصائيات:
  - [ ] `totalHubs`: إجمالي hubs
  - [ ] `totalScreens`: إجمالي الشاشات
  - [ ] `totalOperations`: إجمالي العمليات
  - [ ] `byService`: توزيع حسب service
- [ ] حفظ `mapping-dashboards-hubs.json`
- [ ] تحديث `SSOT_INDEX.json`

**معايير التحقق**:
- ✅ تم ربط **كل** dashboard hub بالملفات المناسبة
- ✅ تم تحديد **جميع** الشاشات في كل hub
- ✅ تم تحديد **جميع** العمليات المستخدمة في كل hub
- ✅ تم ربط **كل** hub بالخدمات المناسبة

---

## 🔹 Batch 2.4: Complete Cross-Layer Graph

**الحالة الإجمالية**: ⏳ لم يبدأ  
**الهدف**: بناء رسم بياني كامل وشامل يربط جميع الطبقات

### Task 2.4.1: Build Complete Operation Graph (Exhaustive)
**الحالة**: ⏳ لم يبدأ  
**السكربت**: `task-2.4.1-build-operation-graph.ps1` (يحتاج إنشاء)  
**المخرجات**: 
- `complete-operation-graph.json` (global)
- `per-operation/*/operation-graph.json` (per operation - optional)

**الخطوات التفصيلية**:

#### Step 2.4.1.1: Load All Mappings ✅
- [ ] تحميل `mapping-openapi-backend.json` (من Task 2.1.1)
- [ ] تحميل `mapping-backend-frontend.json` (من Task 2.2.1)
- [ ] تحميل `mapping-frontend-traceability.json` (من Task 2.3.1)
- [ ] تحميل `mapping-screens-catalog.json` (من Task 2.3.2)
- [ ] تحميل `mapping-dashboards-hubs.json` (من Task 2.3.3)
- [ ] تحميل `Master_OPERATIONS_UNIVERSE_normalized.csv`

#### Step 2.4.1.2: Build Operation Nodes ✅
- [ ] لكل عملية في OpenAPI:
  - [ ] إنشاء node:
    - [ ] `operationId`
    - [ ] `path`
    - [ ] `method`
    - [ ] `service`
    - [ ] `source`: "OpenAPI"
  - [ ] ربط بـ Backend endpoint (من mapping-openapi-backend)
  - [ ] ربط بـ Frontend calls (من mapping-backend-frontend)
  - [ ] ربط بـ Screens (من mapping-frontend-traceability)
  - [ ] ربط بـ TRACEABILITY (من mapping-frontend-traceability)
  - [ ] ربط بـ SCREENS_CATALOG (من mapping-screens-catalog)
  - [ ] ربط بـ Dashboard Hub (من mapping-dashboards-hubs)

#### Step 2.4.1.3: Build Complete Paths ✅
- [ ] لكل عملية:
  - [ ] بناء complete path:
    - [ ] OpenAPI operation → Backend endpoint
    - [ ] Backend endpoint → Frontend calls
    - [ ] Frontend calls → Screens
    - [ ] Screens → TRACEABILITY
    - [ ] Screens → SCREENS_CATALOG
    - [ ] Screens → Dashboard Hub
  - [ ] حساب completeness:
    - [ ] `complete`: جميع الروابط موجودة
    - [ ] `partial`: بعض الروابط موجودة
    - [ ] `missing`: معظم الروابط مفقودة

#### Step 2.4.1.4: Detect Missing Links ✅
- [ ] لكل عملية:
  - [ ] اكتشاف الروابط المفقودة:
    - [ ] `missing_backend`: OpenAPI operation بدون Backend endpoint
    - [ ] `missing_frontend`: Backend endpoint بدون Frontend calls
    - [ ] `missing_screen`: Frontend call بدون Screen
    - [ ] `missing_traceability`: Screen بدون TRACEABILITY entry
    - [ ] `missing_catalog`: Screen بدون SCREENS_CATALOG entry
    - [ ] `missing_hub`: Screen بدون Dashboard Hub
  - [ ] تصنيف حسب severity

#### Step 2.4.1.5: Calculate Completeness Metrics ✅
- [ ] لكل عملية:
  - [ ] حساب نسبة الاكتمال:
    - [ ] `completenessRate`: (existing links / total possible links) × 100
    - [ ] `layerCoverage`: توزيع حسب الطبقة
  - [ ] تصنيف:
    - [ ] `complete`: completenessRate ≥ 90%
    - [ ] `partial`: 50% ≤ completenessRate < 90%
    - [ ] `missing`: completenessRate < 50%

#### Step 2.4.1.6: Generate Operation Graphs ✅
- [ ] لكل عملية:
  - [ ] إنشاء graph structure:
    - [ ] `operation`: معلومات العملية
    - [ ] `paths`: جميع المسارات الكاملة
    - [ ] `links`: جميع الروابط
    - [ ] `missingLinks`: الروابط المفقودة
    - [ ] `completeness`: نسبة الاكتمال
  - [ ] حفظ (اختياري): `per-operation/{operationId}/operation-graph.json`

#### Step 2.4.1.7: Generate Global Graph Report ✅
- [ ] تجميع جميع operation graphs
- [ ] إحصائيات شاملة:
  - [ ] `totalOperations`: إجمالي العمليات
  - [ ] `completeOperations`: عدد العمليات الكاملة
  - [ ] `partialOperations`: عدد العمليات الجزئية
  - [ ] `missingOperations`: عدد العمليات المفقودة
  - [ ] `averageCompleteness`: متوسط نسبة الاكتمال
  - [ ] `byService`: توزيع حسب service
  - [ ] `bySurface`: توزيع حسب surface
- [ ] حفظ `complete-operation-graph.json`
- [ ] تحديث `SSOT_INDEX.json`

**معايير التحقق**:
- ✅ تم ربط **كل** عملية من OpenAPI بجميع الطبقات الأخرى (بدون استثناء)
- ✅ تم تحديد **جميع** المسارات الكاملة (full paths) لكل عملية
- ✅ تم اكتشاف **جميع** الروابط المفقودة (missing links)
- ✅ تم حساب نسبة الاكتمال لكل عملية

---

## 📊 ملخص الحالة

| Batch | Task | الحالة | النسبة | Steps |
|-------|------|--------|--------|-------|
| 2.1 | 2.1.1 | ⏳ لم يبدأ | 0% | 0/9 |
| 2.1 | 2.1.2 | ⏳ لم يبدأ | 0% | 0/7 |
| 2.2 | 2.2.1 | ⏳ لم يبدأ | 0% | 0/10 |
| 2.3 | 2.3.1 | ⏳ لم يبدأ | 0% | 0/7 |
| 2.3 | 2.3.2 | ⏳ لم يبدأ | 0% | 0/7 |
| 2.3 | 2.3.3 | ⏳ لم يبدأ | 0% | 0/4 |
| 2.4 | 2.4.1 | ⏳ لم يبدأ | 0% | 0/7 |

**الإجمالي**: 0/7 مهام مكتملة = **0%** (0/51 steps مكتملة)

---

## 🎯 الأولويات

### الأولوية 1: إكمال Batch 2.1
1. ⏳ Task 2.1.1: Map OpenAPI Operations to Backend Controllers (Per Service)
2. ⏳ Task 2.1.2: Validate OperationId Consistency (Per Service)

### الأولوية 2: إكمال Batch 2.2
3. ⏳ Task 2.2.1: Map Backend Endpoints to Frontend Calls (Per Service & Surface)

### الأولوية 3: إكمال Batch 2.3
4. ⏳ Task 2.3.1: Map Frontend Screens to TRACEABILITY (Per Surface)
5. ⏳ Task 2.3.2: Map Screens to SCREENS_CATALOG (Per Surface)
6. ⏳ Task 2.3.3: Map Dashboards to Hubs (Complete)

### الأولوية 4: إكمال Batch 2.4
7. ⏳ Task 2.4.1: Build Complete Operation Graph (Exhaustive)

---

## 📝 ملاحظات

- كل task مقسم إلى steps صغيرة قابلة للتنفيذ
- كل step له output واضح
- يمكن تنفيذ كل step بشكل مستقل
- يمكن التحقق من كل step قبل الانتقال للخطوة التالية
- جميع المهام تعتمد على outputs من Phase 1
- جميع التقارير تُحفظ في `registry/orchestrator/reports/`
- جميع التقارير per-service تُحفظ في `registry/orchestrator/reports/per-service/{service}/`
- جميع التقارير per-surface تُحفظ في `registry/orchestrator/reports/per-surface/{surface}/`

