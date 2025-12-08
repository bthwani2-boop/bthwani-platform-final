# Phase 2: Cross-Layer Mapping - خطة التنفيذ التفصيلية (40 مهمة)

**تاريخ الإنشاء**: 2025-12-08  
**الهدف**: تنفيذ تحليل عكسي وتشغيلي وتجريبي شامل لكل عملية ومسار وشاشة في النظام

---

## 📋 نظرة عامة

### المكونات الشاملة

#### الخدمات (15 خدمة)
- **8 خدمات رأسية (Vertical Customer-Facing)**: AMN, ARB, DSH, ESF, KNZ, KWD, MRF, SND
- **1 خدمة هجينة (Hybrid)**: WLT (جزء رأسي: Wallet operations + جزء أفقي: Ledger operations)
- **2 خدمات أفقية أساسية (Horizontal Core Platform)**: CONTROLPLANE, SHARED
- **4 خدمات أفقية داعمة (Horizontal Support Ops)**: FIN, HR, ASSETS, PARTNER

#### الأسطح
- **4 تطبيقات محمولة**: app-user, app-partner, app-field, app-captain
- **3 أسطح ويب**: webapp, website, dashboards
- **14+ لوحة تحكم**: admin, ops, finance, fleet, hr, marketing, observability, partner, platform, products, repository, security, services, ssot, support, tech-xp

#### ملاحظة خاصة: WLT (Wallet & Ledger)
**WLT** هي خدمة **هجينة (Hybrid)**:
- **الجزء الرأسي**: Wallet operations (Balance, Transactions, Payment Methods, Payment Intents) - تظهر للعميل في APP-USER, APP-PARTNER, APP-CAPTAIN
- **الجزء الأفقي**: Ledger operations (Settlements, Config, Exports, Support) - للبنية التحتية المالية في DASH-FINANCE, DASH-SSOT

**يجب معالجة WLT بشكل خاص**:
- فصل العمليات الرأسية عن الأفقية في التقارير
- ربط العمليات الرأسية بالشاشات والـ TRACEABILITY
- ربط العمليات الأفقية بالـ dashboards فقط

### المبادئ الأساسية
1. **100% تغطية**: كل خدمة، كل سطح، كل عملية، كل مسار
2. **تحليل عكسي**: من OpenAPI → Backend → Frontend → Screens → SSOT
3. **تحليل تشغيلي**: سيناريوهات استخدام حقيقية، حالات حدية
4. **تحليل تجريبي**: اختبارات محاكاة، request/response، edge cases
5. **توثيق شامل**: stakeholders، dependencies، side effects، test scenarios

---

## 🎯 Batch 2.1: OpenAPI ↔ Backend Mapping (10 مهام)

### Task 2.1.1: Load & Validate All OpenAPI Operations (Per Service)
**الوصف**: تحميل وتدقيق جميع عمليات OpenAPI لكل خدمة من الـ 15 خدمة  
**المدخلات**: `openapi-normalized.json`, `contracts/services/*.yaml`  
**المخرجات**: `per-service/{serviceCode}/openapi-operations-validated.json`  
**التحقق**: ✅ كل خدمة لديها قائمة عمليات OpenAPI كاملة

### Task 2.1.2: Load & Validate All Backend Endpoints (Per Service)
**الوصف**: تحميل وتدقيق جميع endpoints من Backend controllers لكل خدمة  
**المدخلات**: `backend-endpoints-index.json`  
**المخرجات**: `per-service/{serviceCode}/backend-endpoints-validated.json`  
**التحقق**: ✅ كل خدمة لديها قائمة endpoints Backend كاملة

### Task 2.1.3: Map OpenAPI → Backend (Exact Match) - Per Service
**الوصف**: مطابقة مباشرة (path + method) لكل خدمة  
**الخوارزمية**: 
- لكل عملية OpenAPI: البحث عن endpoint Backend بنفس path + method
- تصنيف: `exact_match`, `no_match`
**المخرجات**: `per-service/{serviceCode}/mapping-exact.json`  
**التحقق**: ✅ كل عملية OpenAPI تم فحصها

### Task 2.1.4: Map OpenAPI → Backend (Fuzzy Match) - Per Service
**الوصف**: مطابقة fuzzy (path متشابه + method) لكل خدمة  
**الخوارزمية**: 
- تطبيع المسارات (إزالة trailing slash، توحيد parameters)
- مقارنة similarity score
- تصنيف: `fuzzy_match`, `no_match`
**المخرجات**: `per-service/{serviceCode}/mapping-fuzzy.json`  
**التحقق**: ✅ كل عملية OpenAPI تم فحصها بـ fuzzy matching

### Task 2.1.5: Map OpenAPI → Backend (OperationId Match) - Per Service
**الوصف**: مطابقة operationId بين OpenAPI و Backend لكل خدمة  
**الخوارزمية**: 
- جمع operationId من OpenAPI
- جمع operationId من Backend (@ApiOperation decorator)
- مقارنة وتصنيف: `operationid_match`, `operationid_mismatch`, `operationid_missing`
**المخرجات**: `per-service/{serviceCode}/mapping-operationid.json`  
**التحقق**: ✅ كل operationId تم فحصه

### Task 2.1.6: Classify OpenAPI-Backend Gaps (Per Service)
**الوصف**: تصنيف الفجوات بين OpenAPI و Backend لكل خدمة  
**التصنيفات**:
- `missing_in_backend`: موجودة في OpenAPI وغير موجودة في Backend
- `missing_in_openapi`: موجودة في Backend وغير موثقة في OpenAPI
- `path_mismatch`: مسارات مختلفة
- `method_mismatch`: طرق مختلفة
- `parameter_mismatch`: معاملات مختلفة
**المخرجات**: `per-service/{serviceCode}/gaps-classified.json`  
**التحقق**: ✅ كل فجوة تم تصنيفها

### Task 2.1.7: Validate OperationId Consistency (Per Service)
**الوصف**: التحقق من تطابق operationId بين OpenAPI و Backend لكل خدمة  
**التحقق**:
- operationId مكررة في نفس الخدمة
- operationId غير متطابقة (نفس ID، مسارات مختلفة)
- operationId مفقودة في Backend
- operationId مفقودة في OpenAPI
**المخرجات**: `per-service/{serviceCode}/operationid-consistency.json`  
**التحقق**: ✅ كل operationId تم فحصه

### Task 2.1.8: Calculate Match Statistics (Per Service)
**الوصف**: حساب إحصائيات المطابقة لكل خدمة  
**الإحصائيات**:
- `totalOpenAPIOperations`
- `totalBackendEndpoints`
- `exactMatches`, `fuzzyMatches`, `operationIdMatches`
- `missingInBackend`, `missingInOpenAPI`
- `matchPercentage`
**المخرجات**: `per-service/{serviceCode}/match-statistics.json`  
**التحقق**: ✅ كل خدمة لديها إحصائيات كاملة

### Task 2.1.9: Generate Consolidated OpenAPI-Backend Mapping Report
**الوصف**: توليد تقرير موحد لجميع الخدمات  
**المخرجات**: `mapping-openapi-backend.json`  
**المحتوى**: 
- overallStatistics (جميع الخدمات)
- perServiceStatistics (لكل خدمة)
- gapsSummary
- recommendations
**التحقق**: ✅ التقرير شامل لجميع الخدمات

### Task 2.1.10: Generate Code Snippets for OpenAPI-Backend Fixes
**الوصف**: توليد code snippets لإصلاح الفجوات  
**المخرجات**: `code-snippets/openapi-backend-fixes.json`, `code-snippets/openapi-backend-fixes.txt`  
**المحتوى**: 
- snippets لإضافة operationId في Backend
- snippets لإضافة endpoints في OpenAPI
- snippets لتصحيح المسارات
**التحقق**: ✅ كل فجوة لديها snippet للإصلاح

---

## 🎯 Batch 2.2: Backend ↔ Frontend Mapping (10 مهام)

### Task 2.2.1: Load All Frontend API Calls (Mobile Apps)
**الوصف**: تحميل جميع استدعاءات API من التطبيقات المحمولة (4 تطبيقات)  
**المدخلات**: `frontend-apps-discovery.json`  
**المخرجات**: `frontend-calls-mobile-indexed.json`  
**التحقق**: ✅ كل تطبيق محمول تم فحصه

### Task 2.2.2: Load All Frontend API Calls (Web Surfaces)
**الوصف**: تحميل جميع استدعاءات API من أسطح الويب (webapp, website, dashboards)  
**المدخلات**: `frontend-web-discovery.json`  
**المخرجات**: `frontend-calls-web-indexed.json`  
**التحقق**: ✅ كل سطح ويب تم فحصه

### Task 2.2.3: Load All Frontend API Calls (API Clients)
**الوصف**: تحميل جميع تعريفات endpoints من API client libraries  
**المدخلات**: `api-clients-discovery.json`  
**المخرجات**: `frontend-calls-clients-indexed.json`  
**التحقق**: ✅ كل API client تم فحصه

### Task 2.2.4: Map Backend → Frontend (Exact Match) - Per Service
**الوصف**: مطابقة مباشرة بين Backend endpoints و Frontend calls لكل خدمة  
**الخوارزمية**: 
- لكل endpoint Backend: البحث عن Frontend calls بنفس path + method
- تصنيف: `exact_match`, `no_match`
**المخرجات**: `per-service/{serviceCode}/backend-frontend-exact.json`  
**التحقق**: ✅ كل endpoint Backend تم فحصه

### Task 2.2.5: Map Backend → Frontend (Fuzzy Match) - Per Service
**الوصف**: مطابقة fuzzy بين Backend endpoints و Frontend calls لكل خدمة  
**الخوارزمية**: 
- تطبيع المسارات
- مقارنة similarity score
- تصنيف: `fuzzy_match`, `no_match`
**المخرجات**: `per-service/{serviceCode}/backend-frontend-fuzzy.json`  
**التحقق**: ✅ كل endpoint Backend تم فحصه بـ fuzzy matching

### Task 2.2.6: Classify Backend Endpoint Usage (Per Service)
**الوصف**: تصنيف استخدام endpoints Backend لكل خدمة  
**التصنيفات**:
- `used`: مستخدمة من Frontend (exact أو fuzzy match)
- `unused`: غير مستخدمة من Frontend
- `partially_used`: مستخدمة جزئيًا (من بعض الأسطح فقط)
- `deprecated`: قديمة (مستخدمة في legacy code فقط)
**المخرجات**: `per-service/{serviceCode}/endpoint-usage-classified.json`  
**التحقق**: ✅ كل endpoint تم تصنيفه

### Task 2.2.7: Map Backend → Frontend (Per Surface)
**الوصف**: ربط Backend endpoints بالأسطح التي تستخدمها  
**الأسطح**: 
- Mobile: app-user, app-partner, app-field, app-captain
- Web: webapp, website
- Dashboards: admin, ops, finance, fleet, hr, marketing, partner, platform, products, services, support, tech-xp
**المخرجات**: `per-surface/{surfaceId}/backend-endpoints-used.json`  
**التحقق**: ✅ كل سطح تم فحصه

### Task 2.2.8: Calculate Usage Statistics (Per Service)
**الوصف**: حساب إحصائيات الاستخدام لكل خدمة  
**الإحصائيات**:
- `totalBackendEndpoints`
- `totalFrontendCalls`
- `usedEndpoints`, `unusedEndpoints`, `partiallyUsedEndpoints`
- `usagePercentage`
- `surfacesUsingService` (قائمة الأسطح)
**المخرجات**: `per-service/{serviceCode}/usage-statistics.json`  
**التحقق**: ✅ كل خدمة لديها إحصائيات كاملة

### Task 2.2.9: Calculate Usage Statistics (Per Surface)
**الوصف**: حساب إحصائيات الاستخدام لكل سطح  
**الإحصائيات**:
- `totalFrontendCalls`
- `totalBackendEndpointsUsed`
- `servicesUsed` (قائمة الخدمات)
- `endpointsPerService` (عدد endpoints لكل خدمة)
**المخرجات**: `per-surface/{surfaceId}/usage-statistics.json`  
**التحقق**: ✅ كل سطح لديه إحصائيات كاملة

### Task 2.2.10: Generate Consolidated Backend-Frontend Mapping Report
**الوصف**: توليد تقرير موحد لجميع الخدمات والأسطح  
**المخرجات**: `mapping-backend-frontend.json`  
**المحتوى**: 
- overallStatistics
- perServiceStatistics
- perSurfaceStatistics
- unusedEndpointsSummary
- recommendations
**التحقق**: ✅ التقرير شامل لجميع الخدمات والأسطح

---

## 🎯 Batch 2.3: Frontend ↔ SSOT Mapping (10 مهام)

### Task 2.3.1: Load All TRACEABILITY Entries (Per Surface)
**الوصف**: تحميل جميع entries من TRACEABILITY لكل سطح  
**المدخلات**: `traceability-index.json`  
**المخرجات**: `per-surface/{surfaceId}/traceability-entries.json`  
**التحقق**: ✅ كل سطح لديه قائمة TRACEABILITY كاملة

### Task 2.3.2: Load All Frontend Screens (Per Surface)
**الوصف**: تحميل جميع الشاشات من Frontend discovery لكل سطح  
**المدخلات**: `frontend-apps-discovery.json`, `frontend-web-discovery.json`  
**المخرجات**: `per-surface/{surfaceId}/frontend-screens.json`  
**التحقق**: ✅ كل سطح لديه قائمة شاشات كاملة

### Task 2.3.3: Map Frontend Screens → TRACEABILITY (ScreenId Match)
**الوصف**: مطابقة screen_id بين Frontend Screens و TRACEABILITY لكل سطح  
**الخوارزمية**: 
- مطابقة screen_id مباشرة
- تصنيف: `matched`, `missing_in_traceability`, `missing_in_code`
**المخرجات**: `per-surface/{surfaceId}/screens-traceability-mapping.json`  
**التحقق**: ✅ كل شاشة تم فحصها

### Task 2.3.4: Map Frontend Screens → TRACEABILITY (Endpoints Match)
**الوصف**: مطابقة endpoints المستخدمة بين Frontend Screens و TRACEABILITY  
**الخوارزمية**: 
- مقارنة endpoints المستخدمة في الكود مع المذكورة في TRACEABILITY
- تصنيف: `endpoints_match`, `endpoints_mismatch`, `endpoints_partial_match`
**المخرجات**: `per-surface/{surfaceId}/screens-traceability-endpoints.json`  
**التحقق**: ✅ كل شاشة تم فحص endpoints لها

### Task 2.3.5: Load All SCREENS_CATALOG Entries (Per Surface)
**الوصف**: تحميل جميع entries من SCREENS_CATALOG لكل سطح  
**المدخلات**: `screens-catalog-index.json`  
**المخرجات**: `per-surface/{surfaceId}/screens-catalog-entries.json`  
**التحقق**: ✅ كل سطح لديه قائمة SCREENS_CATALOG كاملة

### Task 2.3.6: Map Screens → SCREENS_CATALOG (ScreenId Match)
**الوصف**: مطابقة screen_id بين Frontend Screens و SCREENS_CATALOG  
**الخوارزمية**: 
- مطابقة screen_id مباشرة
- تصنيف: `matched`, `catalog_missing`, `screen_missing`
**المخرجات**: `per-surface/{surfaceId}/screens-catalog-mapping.json`  
**التحقق**: ✅ كل screen_id تم فحصه

### Task 2.3.7: Map Screens → SCREENS_CATALOG (File Existence)
**الوصف**: التحقق من وجود ملفات الشاشات المذكورة في SCREENS_CATALOG  
**الخوارزمية**: 
- البحث عن ملفات الشاشات في نظام الملفات
- تصنيف: `file_exists`, `file_missing`, `name_mismatch`
**المخرجات**: `per-surface/{surfaceId}/screens-files-mapping.json`  
**التحقق**: ✅ كل ملف تم فحصه

### Task 2.3.8: Map Dashboards → Hubs (Load Hubs)
**الوصف**: تحميل جميع dashboard hubs من SCREENS_CATALOG  
**المدخلات**: `screens-catalog-index.json`  
**المخرجات**: `dashboards-hubs-indexed.json`  
**التحقق**: ✅ كل hub تم فحصه

### Task 2.3.9: Map Dashboards → Hubs (Link Screens & Operations)
**الوصف**: ربط الشاشات والعمليات بكل hub  
**الخوارزمية**: 
- لكل hub: البحث عن الشاشات المرتبطة
- لكل hub: البحث عن العمليات المستخدمة
- لكل hub: ربط بالخدمات المناسبة
**المخرجات**: `per-hub/{hubId}/screens-operations-mapping.json`  
**التحقق**: ✅ كل hub تم ربطه بالشاشات والعمليات

### Task 2.3.10: Generate Consolidated Frontend-SSOT Mapping Report
**الوصف**: توليد تقرير موحد لجميع الأسطح  
**المخرجات**: 
- `mapping-frontend-traceability.json`
- `mapping-screens-catalog.json`
- `mapping-dashboards-hubs.json`
**المحتوى**: 
- overallStatistics
- perSurfaceStatistics
- perHubStatistics
- gapsSummary
- recommendations
**التحقق**: ✅ التقارير شاملة لجميع الأسطح

---

## 🎯 Batch 2.4: Complete Cross-Layer Graph & Reverse Analysis (10 مهام)

### Task 2.4.1: Build Operation Graph (OpenAPI → Backend)
**الوصف**: بناء رسم بياني يربط OpenAPI operations مع Backend endpoints  
**الخوارزمية**: 
- لكل عملية OpenAPI: البحث عن endpoint Backend المطابق
- ربط: `openapiOperation → backendEndpoint`
**المخرجات**: `operation-graph-openapi-backend.json`  
**التحقق**: ✅ كل عملية OpenAPI تم ربطها

### Task 2.4.2: Build Operation Graph (Backend → Frontend)
**الوصف**: بناء رسم بياني يربط Backend endpoints مع Frontend calls  
**الخوارزمية**: 
- لكل endpoint Backend: البحث عن Frontend calls المطابقة
- ربط: `backendEndpoint → frontendCalls[]`
**المخرجات**: `operation-graph-backend-frontend.json`  
**التحقق**: ✅ كل endpoint Backend تم ربطه

### Task 2.4.3: Build Operation Graph (Frontend → Screens)
**الوصف**: بناء رسم بياني يربط Frontend calls مع Screens  
**الخوارزمية**: 
- لكل Frontend call: البحث عن Screens التي تستخدمه
- ربط: `frontendCall → screens[]`
**المخرجات**: `operation-graph-frontend-screens.json`  
**التحقق**: ✅ كل Frontend call تم ربطه

### Task 2.4.4: Build Operation Graph (Screens → TRACEABILITY)
**الوصف**: بناء رسم بياني يربط Screens مع TRACEABILITY  
**الخوارزمية**: 
- لكل Screen: البحث عن TRACEABILITY entry المطابق
- ربط: `screen → traceabilityEntry`
**المخرجات**: `operation-graph-screens-traceability.json`  
**التحقق**: ✅ كل Screen تم ربطه

### Task 2.4.5: Build Operation Graph (Screens → SCREENS_CATALOG)
**الوصف**: بناء رسم بياني يربط Screens مع SCREENS_CATALOG  
**الخوارزمية**: 
- لكل Screen: البحث عن SCREENS_CATALOG entry المطابق
- ربط: `screen → screensCatalogEntry`
**المخرجات**: `operation-graph-screens-catalog.json`  
**التحقق**: ✅ كل Screen تم ربطه

### Task 2.4.6: Build Operation Graph (Screens → Dashboard Hubs)
**الوصف**: بناء رسم بياني يربط Screens مع Dashboard Hubs  
**الخوارزمية**: 
- لكل Screen: البحث عن Dashboard Hub المطابق
- ربط: `screen → dashboardHub`
**المخرجات**: `operation-graph-screens-hubs.json`  
**التحقق**: ✅ كل Screen تم ربطه

### Task 2.4.7: Build Complete Operation Graph (All Layers)
**الوصف**: بناء رسم بياني كامل يربط جميع الطبقات  
**الخوارزمية**: 
- دمج جميع الرسوم البيانية السابقة
- لكل عملية: بناء مسار كامل من OpenAPI → Backend → Frontend → Screens → TRACEABILITY → SCREENS_CATALOG → Dashboard Hub
- حساب نسبة الاكتمال لكل عملية
**المخرجات**: `complete-operation-graph.json`  
**التحقق**: ✅ كل عملية تم ربطها بجميع الطبقات

### Task 2.4.8: Calculate Completeness Score (Per Operation)
**الوصف**: حساب نسبة الاكتمال لكل عملية  
**المقياس**: 
- `complete`: جميع الطبقات مرتبطة (100%)
- `partial`: بعض الطبقات مرتبطة (50-99%)
- `missing`: معظم الطبقات مفقودة (<50%)
**المخرجات**: `operation-completeness-scores.json`  
**التحقق**: ✅ كل عملية لديها completeness score

### Task 2.4.9: Identify Missing Links (Per Operation)
**الوصف**: تحديد الروابط المفقودة لكل عملية  
**الروابط المفقودة**:
- `missing_backend`: لا يوجد endpoint Backend
- `missing_frontend`: لا يوجد Frontend call
- `missing_screen`: لا يوجد Screen
- `missing_traceability`: لا يوجد TRACEABILITY entry
- `missing_catalog`: لا يوجد SCREENS_CATALOG entry
- `missing_hub`: لا يوجد Dashboard Hub
**المخرجات**: `operation-missing-links.json`  
**التحقق**: ✅ كل رابط مفقود تم تحديده

### Task 2.4.10: Generate Reverse Operational Analysis Report
**الوصف**: توليد تحليل عكسي وتشغيلي شامل لكل عملية  
**المحتوى**: 
- لكل عملية:
  - `stakeholders`: من يتأثر (مستخدمين، شركاء، كباتن، إداريين)
  - `affectedSurfaces`: أي أسطح تتأثر (موبايل، ويب، داشبورد)
  - `dependencies`: التبعيات (خدمات، قواعد بيانات، APIs خارجية)
  - `edgeCases`: حالات حدية (قيم غير متوقعة، أخطاء، timeouts)
  - `testScenarios`: سيناريوهات اختبار مفصلة
  - `sideEffects`: آثار جانبية (إشعارات، تحديثات، logs)
**المخرجات**: `reverse-operational-analysis.json`  
**التحقق**: ✅ كل عملية لديها تحليل عكسي كامل

---

## 📊 معايير التحقق الشاملة

### لكل مهمة:
- ✅ **100% تغطية**: كل خدمة، كل سطح، كل عملية، كل مسار
- ✅ **توثيق كامل**: جميع النتائج موثقة في JSON
- ✅ **إحصائيات دقيقة**: أرقام صحيحة 100%
- ✅ **تصنيف واضح**: كل عنصر مصنف بشكل صحيح
- ✅ **توصيات عملية**: code snippets جاهزة للاستخدام

### للتقارير الموحدة:
- ✅ **Overall Statistics**: إحصائيات شاملة لجميع المكونات
- ✅ **Per-Service Statistics**: إحصائيات لكل خدمة من الـ 15
- ✅ **Per-Surface Statistics**: إحصائيات لكل سطح (4 apps + 3 web + 14+ dashboards)
- ✅ **Gaps Summary**: ملخص شامل للفجوات
- ✅ **Recommendations**: توصيات قابلة للتنفيذ

---

## 🚀 خطة التنفيذ

### المرحلة 1: Batch 2.1 (10 مهام)
**المدة المتوقعة**: 2-3 ساعات  
**الأولوية**: عالية (أساسي للربط)

### المرحلة 2: Batch 2.2 (10 مهام)
**المدة المتوقعة**: 2-3 ساعات  
**الأولوية**: عالية (أساسي للربط)

### المرحلة 3: Batch 2.3 (10 مهام)
**المدة المتوقعة**: 2-3 ساعات  
**الأولوية**: عالية (أساسي للربط)

### المرحلة 4: Batch 2.4 (10 مهام)
**المدة المتوقعة**: 3-4 ساعات  
**الأولوية**: عالية (تحليل عكسي شامل)

**المدة الإجمالية**: 9-13 ساعة

---

## ✅ قائمة التحقق النهائية

- [ ] Batch 2.1: جميع المهام الـ 10 مكتملة
- [ ] Batch 2.2: جميع المهام الـ 10 مكتملة
- [ ] Batch 2.3: جميع المهام الـ 10 مكتملة
- [ ] Batch 2.4: جميع المهام الـ 10 مكتملة
- [ ] جميع التقارير موجودة ومكتملة
- [ ] جميع Per-Service reports موجودة (15 خدمة)
- [ ] جميع Per-Surface reports موجودة (4 apps + 3 web + 14+ dashboards)
- [ ] جميع Per-Hub reports موجودة (14+ hubs)
- [ ] التحليل العكسي مكتمل لكل عملية
- [ ] Test scenarios مكتملة لكل عملية
- [ ] Code snippets جاهزة للإصلاحات

---

**Phase 2: 40 مهمة - جاهزة للتنفيذ** ✅
