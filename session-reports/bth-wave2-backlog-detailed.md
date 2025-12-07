# 🌊 WAVE-2 — Service Completion
## النسخة المُحسَّنة (موصى بها للاعتماد)

**تاريخ التحديث:** 2025-12-07  
**الحالة:** ✅ **محدث بناءً على الوضع الحالي**

---

## 📋 معلومات عامة

**المدة:** 2–3 أسابيع  
**الأولوية:** 3  
**المخاطر:** منخفضة  
**الخدمات المتأثرة:** ASSETS, CONTROLPLANE  
**الجهد المقدر:** 10–14 يوم

---

## 🎯 الأهداف

1. رفع خدمة **ASSETS** من ~40% إلى **100% جاهزية إنتاجية**.
2. رفع خدمة **CONTROLPLANE** من ~40% إلى **100% جاهزية إنتاجية**.
3. ضمان:
   * OpenAPI parity = 100% لكل خدمة ضمن النطاق.
   * تغطية اختبارات كافية للوحدات/التكامل على المسارات الحرجة.
   * وجود Migrations + Docker + Observability أساسية لكل خدمة.

> ملاحظة: الهدف هنا "إكمال الخدمات"، وليس تحسينات فوق ذلك (Enhancements)؛ أي شيء إضافي خارج النطاق يُرحَّل لـ WAVE لاحقة.

---

# EPIC-2.1 — إكمال خدمة ASSETS

**الوضع الحالي (من التحليل):**
* Completeness: ~40%
* OpenAPI Parity: ~30% (موجود في Master لكن غير كامل)
* Surface Coverage: ~25%
* Entities: ✅ 3 موجودة (Asset, AssetAssignment, DepreciationEntry)
* Repositories: ✅ 2 موجودة (AssetRepository, DepreciationEntryRepository)
* Services: ⚠️ 2 موجودة لكن ناقصة (DepreciationEngine, DepreciationFinIntegrationService)
* Controllers: ✅ 2 موجودة (AssetsAssetController, AssetsDepreciationController)
* Tests: ❌ 0% (لا توجد tests)
* Migrations: ❌ غير موجودة

---

### Task 2.1.1 — إغلاق طبقة الـ Domain (Entities + Value Objects)

**الحالة الحالية:**
- ✅ `AssetEntity` موجود (كامل)
- ✅ `AssetAssignmentEntity` موجود (كامل)
- ✅ `DepreciationEntryEntity` موجود (كامل)
- ✅ `AssetStatus` enum موجود
- ✅ `AssetCategory` enum موجود
- ✅ `AssignmentStatus` enum موجود

**Subtasks:**
- [x] ✅ حصر جميع الـ Entities اللازمة (3 entities موجودة)
- [x] ✅ التأكد من أن كل Entity تملك حقولًا مكتملة
- [x] ✅ تعريف Value Objects/Enums (موجودة)
- [ ] ⏳ مراجعة العلاقات (ManyToOne, OneToMany) والتأكد من صحتها
- [ ] ⏳ إضافة أي حقول مفقودة (metadata, tags, attachments حسب التصميم)

**الوقت المقدر:** 0.5 يوم

---

### Task 2.1.2 — Repositories & Persistence Layer

**الحالة الحالية:**
- ✅ `AssetRepository` موجود (findByAssetCode, findByStatus, findActive)
- ✅ `DepreciationEntryRepository` موجود
- ❌ `AssetAssignmentRepository` مفقود

**Subtasks:**
- [ ] ⏳ إكمال `AssetRepository`:
  - [ ] ⏳ `update` method
  - [ ] ⏳ `delete` method (soft delete)
  - [ ] ⏳ `search` method (filters: category, status, date range)
  - [ ] ⏳ `findByEmployeeId` (للـ assignments)
- [ ] ⏳ إنشاء `AssetAssignmentRepository`:
  - [ ] ⏳ `create`, `findOne`, `update`, `delete`
  - [ ] ⏳ `findByAssetId`
  - [ ] ⏳ `findByEmployeeId`
  - [ ] ⏳ `findActiveAssignments`
- [ ] ⏳ التأكد من error handling (not found, conflict, constraints)
- [ ] ⏳ إضافة transaction support للعمليات المركبة

**الوقت المقدر:** 1 يوم

---

### Task 2.1.3 — Application Services / Use Cases

**الحالة الحالية:**
- ✅ `DepreciationEngine` موجود (لكن ناقص)
- ✅ `DepreciationFinIntegrationService` موجود (لكن ناقص)
- ❌ `AssetService` مفقود (CRUD operations)
- ❌ `AssignmentService` مفقود

**Subtasks:**
- [ ] ⏳ إنشاء `AssetService`:
  - [ ] ⏳ `createAsset` (مع validation)
  - [ ] ⏳ `updateAsset` (مع validation)
  - [ ] ⏳ `getAsset` (by id)
  - [ ] ⏳ `listAssets` (filters, pagination)
  - [ ] ⏳ `archiveAsset` / `disposeAsset` (soft delete)
  - [ ] ⏳ `searchAssets` (advanced search)
- [ ] ⏳ إنشاء `AssignmentService`:
  - [ ] ⏳ `assignAsset` (to employee/department)
  - [ ] ⏳ `unassignAsset` (return asset)
  - [ ] ⏳ `listAssignments` (filters, pagination)
  - [ ] ⏳ `getAssignmentHistory` (for asset)
- [ ] ⏳ إكمال `DepreciationEngine`:
  - [ ] ⏳ إصلاح TODO items (ledger account IDs)
  - [ ] ⏳ إضافة validation للـ periods
  - [ ] ⏳ إضافة bulk calculation
- [ ] ⏳ إكمال `DepreciationFinIntegrationService`:
  - [ ] ⏳ إصلاح TODO items
  - [ ] ⏳ إضافة error handling
  - [ ] ⏳ إضافة retry strategy

**الوقت المقدر:** 2–3 أيام

---

### Task 2.1.4 — Controllers & DTOs (API Layer)

**الحالة الحالية:**
- ✅ `AssetsAssetController` موجود (create, list, get)
- ✅ `AssetsDepreciationController` موجود
- ❌ `AssetsAssignmentController` مفقود
- ⚠️ DTOs موجودة لكن قد تحتاج تحسين

**Subtasks:**
- [ ] ⏳ إكمال `AssetsAssetController`:
  - [ ] ⏳ `PATCH /assets/assets/:id` (update)
  - [ ] ⏳ `DELETE /assets/assets/:id` (archive/dispose)
  - [ ] ⏳ `GET /assets/assets/search` (advanced search)
- [ ] ⏳ إنشاء `AssetsAssignmentController`:
  - [ ] ⏳ `POST /assets/assignments` (assign)
  - [ ] ⏳ `PATCH /assets/assignments/:id` (update)
  - [ ] ⏳ `DELETE /assets/assignments/:id` (unassign)
  - [ ] ⏳ `GET /assets/assignments` (list)
  - [ ] ⏳ `GET /assets/assignments/:id` (get)
  - [ ] ⏳ `GET /assets/assets/:id/assignments` (history)
- [ ] ⏳ إكمال DTOs:
  - [ ] ⏳ `UpdateAssetDto`
  - [ ] ⏳ `ArchiveAssetDto`
  - [ ] ⏳ `CreateAssignmentDto`
  - [ ] ⏳ `UpdateAssignmentDto`
  - [ ] ⏳ `SearchAssetsDto` (filters)
- [ ] ⏳ توحيد status codes (201/200/204/400/404/409/500)
- [ ] ⏳ إضافة Guards/Interceptors (auth, logging, idempotency)

**الوقت المقدر:** 1.5–2 أيام

---

### Task 2.1.5 — OpenAPI Specification (ASSETS)

**الحالة الحالية:**
- ⚠️ OpenAPI موجود في `Master_OpenAPI.yaml` لكن غير كامل
- ⚠️ لا يوجد ملف OpenAPI منفصل في `contracts/services/assets.openapi.yaml`

**Subtasks:**
- [ ] ⏳ إنشاء `contracts/services/assets.openapi.yaml`:
  - [ ] ⏳ إضافة info, servers, tags
  - [ ] ⏳ إضافة جميع paths (assets, assignments, depreciation)
  - [ ] ⏳ إضافة request/response schemas
  - [ ] ⏳ إضافة security schemes
- [ ] ⏳ جرد جميع الـ endpoints الفعلية من الكود
- [ ] ⏳ تحديث `Master_OpenAPI.yaml`:
  - [ ] ⏳ إضافة كل العمليات المفقودة
  - [ ] ⏳ إزالة العمليات غير الموجودة في الكود
  - [ ] ⏳ ضبط request/response schemas
- [ ] ⏳ تنفيذ Parity Check:
  - [ ] ⏳ لا يوجد endpoint في الكود غير موثّق
  - [ ] ⏳ لا يوجد endpoint في OpenAPI بلا تنفيذ

**الوقت المقدر:** 1–1.5 يوم

---

### Task 2.1.6 — Database Migrations + Indexes

**الحالة الحالية:**
- ❌ لا توجد migrations موجودة

**Subtasks:**
- [ ] ⏳ إنشاء migration لجدول `assets_assets`:
  - [ ] ⏳ جميع الحقول مع constraints
  - [ ] ⏳ Indexes على `asset_code`, `category`, `status`
  - [ ] ⏳ Foreign keys (إذا لزم)
- [ ] ⏳ إنشاء migration لجدول `assets_assignments`:
  - [ ] ⏳ جميع الحقول مع constraints
  - [ ] ⏳ Indexes على `asset_id`, `employee_id`, `status`
  - [ ] ⏳ Foreign key إلى `assets_assets`
- [ ] ⏳ إنشاء migration لجدول `assets_depreciation_entries`:
  - [ ] ⏳ جميع الحقول مع constraints
  - [ ] ⏳ Indexes على `asset_id`, `period`
  - [ ] ⏳ Foreign key إلى `assets_assets`
- [ ] ⏳ تشغيل migrations على DB dev والتحقق من نجاحها
- [ ] ⏳ توثيق أي تغييرات متوافقة مع WAVE-0/1

**الوقت المقدر:** 1 يوم

---

### Task 2.1.7 — Tests (Unit + Integration)

**الحالة الحالية:**
- ❌ لا توجد tests موجودة

**Subtasks:**
- [ ] ⏳ كتابة Unit Tests:
  - [ ] ⏳ `AssetService` tests (create, update, archive, search)
  - [ ] ⏳ `AssignmentService` tests (assign, unassign, list)
  - [ ] ⏳ `DepreciationEngine` tests (calculation, bulk)
  - [ ] ⏳ Repository tests (CRUD operations)
- [ ] ⏳ كتابة Integration Tests:
  - [ ] ⏳ `POST /assets/assets` (happy path + error scenarios)
  - [ ] ⏳ `GET /assets/assets` (list with filters)
  - [ ] ⏳ `POST /assets/assignments` (assign asset)
  - [ ] ⏳ `POST /assets/depreciation/calculate` (calculate depreciation)
- [ ] ⏳ التأكد من:
  - [ ] ⏳ تغطية عالية (خاصة على الـ endpoints الحرجة)
  - [ ] ⏳ عدم الاعتماد على بيانات بيئة production

**الوقت المقدر:** 2–3 أيام

---

### Task 2.1.8 — Docker / Runtime / Observability

**الحالة الحالية:**
- ❌ لا يوجد Dockerfile
- ❌ لا يوجد app.module.ts (يستخدم bridge module فقط)

**Subtasks:**
- [ ] ⏳ إنشاء `services/srv-assets/src/app.module.ts`:
  - [ ] ⏳ MikroORM configuration
  - [ ] ⏳ ConfigModule
  - [ ] ⏳ ThrottlerModule
  - [ ] ⏳ Register all entities, repositories, services, controllers
- [ ] ⏳ إنشاء `services/srv-assets/Dockerfile`
- [ ] ⏳ إعداد Health Check endpoint:
  - [ ] ⏳ `GET /health` (liveness)
  - [ ] ⏳ `GET /health/ready` (readiness)
- [ ] ⏳ التأكد من:
  - [ ] ⏳ Logging أساسي (structured logs)
  - [ ] ⏳ Error handling شامل
- [ ] ⏳ تحديث runtime vars في `RUNTIME_VARS_CATALOG.csv`

**الوقت المقدر:** 1 يوم

---

# EPIC-2.2 — إكمال خدمة CONTROLPLANE

**الوضع الحالي (من التحليل):**
* Completeness: ~40%
* OpenAPI Parity: ~0% (لا يوجد OpenAPI file)
* Entities: ✅ 5 موجودة (RuntimeVariable, FeatureFlag, ProviderConfig, AuditLog, ServiceToggle)
* Repositories: ✅ 3 موجودة (RuntimeVariableRepository, FeatureFlagRepository, AuditLogRepository)
* Services: ⚠️ 2 موجودة (RuntimeVarsService, FeatureFlagsService)
* Controllers: ✅ 2 موجودة (RuntimeVariablesController, FeatureFlagsController)
* Tests: ❌ 0% (لا توجد tests)
* Migrations: ❌ غير موجودة

---

### Task 2.2.1 — Domain Model (Config / RuntimeVars / Gates / Profiles…)

**الحالة الحالية:**
- ✅ `RuntimeVariableEntity` موجود (كامل)
- ✅ `FeatureFlagEntity` موجود (كامل)
- ✅ `ProviderConfigEntity` موجود (كامل)
- ✅ `AuditLogEntity` موجود (كامل)
- ✅ `ServiceToggleEntity` موجود (كامل)
- ✅ Domain types موجودة في `controlplane.types.ts`

**Subtasks:**
- [x] ✅ تحديد الـ Entities الأساسية (5 entities موجودة)
- [ ] ⏳ مراجعة Entities مقابل SSoT:
  - [ ] ⏳ التأكد من عدم ازدواج مع `RUNTIME_VARS_CATALOG.csv`
  - [ ] ⏳ التأكد من أن scoping (global/region/city/zone) صحيح
- [ ] ⏳ توثيق العلاقات (service ↔ region ↔ profile ↔ var override)
- [ ] ⏳ إضافة أي Value Objects مفقودة

**الوقت المقدر:** 0.5 يوم

---

### Task 2.2.2 — Repositories & Config Storage

**الحالة الحالية:**
- ✅ `RuntimeVariableRepository` موجود
- ✅ `FeatureFlagRepository` موجود
- ✅ `AuditLogRepository` موجود
- ❌ `ProviderConfigRepository` مفقود
- ❌ `ServiceToggleRepository` مفقود

**Subtasks:**
- [ ] ⏳ إكمال `RuntimeVariableRepository`:
  - [ ] ⏳ `findByServiceRef` (filter by service)
  - [ ] ⏳ `findByScope` (filter by scope level)
  - [ ] ⏳ `findEffective` (resolve with scoping)
- [ ] ⏳ إنشاء `ProviderConfigRepository`:
  - [ ] ⏳ `create`, `findOne`, `update`, `delete`
  - [ ] ⏳ `findByProviderName`
  - [ ] ⏳ `findActive`
- [ ] ⏳ إنشاء `ServiceToggleRepository`:
  - [ ] ⏳ `create`, `findOne`, `update`
  - [ ] ⏳ `findByServiceRef`
- [ ] ⏳ ضمان:
  - [ ] ⏳ وجود audit trail عند التحديثات الحرجة
  - [ ] ⏳ عدم تسريب أسرار (secrets تبقى في vault/provider)

**الوقت المقدر:** 1 يوم

---

### Task 2.2.3 — Application Services (Control Flows)

**الحالة الحالية:**
- ✅ `RuntimeVarsService` موجود (لكن ناقص)
- ✅ `FeatureFlagsService` موجود (لكن ناقص)
- ❌ `ProvidersService` مفقود (مذكور في README)
- ❌ `SecurityService` مفقود (مذكور في README)
- ❌ `AuditService` مفقود (مذكور في README)

**Subtasks:**
- [ ] ⏳ إكمال `RuntimeVarsService`:
  - [ ] ⏳ `resolveVariable` (مع scoping: global → region → city → zone)
  - [ ] ⏳ `getVariableHistory` (audit trail)
  - [ ] ⏳ `applyOverride` (region/city/zone override)
- [ ] ⏳ إكمال `FeatureFlagsService`:
  - [ ] ⏳ `toggleFeature` (enable/disable)
  - [ ] ⏳ `rolloutFeature` (gradual rollout)
  - [ ] ⏳ `isFeatureEnabled` (check with scoping)
- [ ] ⏳ إنشاء `ProvidersService`:
  - [ ] ⏳ `createProvider` (configure external provider)
  - [ ] ⏳ `updateProvider` (update config)
  - [ ] ⏳ `getProviderHealth` (health check)
  - [ ] ⏳ `listProviders` (with filters)
- [ ] ⏳ إنشاء `SecurityService`:
  - [ ] ⏳ `getSecurityHeaders` (CSP, HSTS, etc.)
  - [ ] ⏳ `updateSecurityHeaders` (per domain)
- [ ] ⏳ إنشاء `AuditService`:
  - [ ] ⏳ `logChange` (audit trail)
  - [ ] ⏳ `getAuditLog` (query audit logs)
- [ ] ⏳ تطبيق حراس الحوكمة (guards):
  - [ ] ⏳ Step-up authentication للعمليات الحساسة
  - [ ] ⏳ Dual approval للعمليات الحرجة
  - [ ] ⏳ RBAC/ABAC للوصول

**الوقت المقدر:** 2–3 أيام

---

### Task 2.2.4 — Controllers & RBAC/ABAC

**الحالة الحالية:**
- ✅ `RuntimeVariablesController` موجود (لكن ناقص)
- ✅ `FeatureFlagsController` موجود (لكن ناقص)
- ❌ `ProvidersController` مفقود
- ❌ `SecurityController` مفقود
- ❌ `AuditController` مفقود

**Subtasks:**
- [ ] ⏳ إكمال `RuntimeVariablesController`:
  - [ ] ⏳ إضافة RBAC guards (admin/ops فقط)
  - [ ] ⏳ إضافة Step-up auth للعمليات الحساسة
  - [ ] ⏳ إضافة validation على المدخلات
- [ ] ⏳ إكمال `FeatureFlagsController`:
  - [ ] ⏳ إضافة RBAC guards
  - [ ] ⏳ إضافة rollout endpoints
- [ ] ⏳ إنشاء `ProvidersController`:
  - [ ] ⏳ `POST /api/control-plane/providers` (create)
  - [ ] ⏳ `GET /api/control-plane/providers` (list)
  - [ ] ⏳ `GET /api/control-plane/providers/:id` (get)
  - [ ] ⏳ `PUT /api/control-plane/providers/:id` (update)
  - [ ] ⏳ `GET /api/control-plane/providers/:id/health` (health check)
- [ ] ⏳ إنشاء `SecurityController`:
  - [ ] ⏳ `GET /api/control-plane/security/headers` (get headers)
  - [ ] ⏳ `PUT /api/control-plane/security/headers` (update headers)
- [ ] ⏳ إنشاء `AuditController`:
  - [ ] ⏳ `GET /api/control-plane/audit/logs` (query audit logs)
- [ ] ⏳ ربط RBAC/ABAC:
  - [ ] ⏳ فقط أدوار معينة يمكنها التعديل (admin/ops/fin)
  - [ ] ⏳ Dual approval للعمليات الحرجة

**الوقت المقدر:** 2–2.5 أيام

---

### Task 2.2.5 — OpenAPI Specification (CONTROLPLANE)

**الحالة الحالية:**
- ❌ لا يوجد OpenAPI file منفصل
- ❌ لا يوجد في Master_OpenAPI.yaml

**Subtasks:**
- [ ] ⏳ إنشاء `contracts/services/controlplane.openapi.yaml`:
  - [ ] ⏳ إضافة info, servers, tags
  - [ ] ⏳ إضافة جميع paths (runtime-vars, feature-flags, providers, security, audit)
  - [ ] ⏳ إضافة request/response schemas
  - [ ] ⏳ إضافة security schemes (JWT, Step-up)
- [ ] ⏳ جرد كل الـ endpoints الفعلية من الكود
- [ ] ⏳ تحديث `Master_OpenAPI.yaml`:
  - [ ] ⏳ إضافة جميع paths
  - [ ] ⏳ ضبط schemas
- [ ] ⏳ تنفيذ Parity Check:
  - [ ] ⏳ لا يوجد endpoint في الكود غير موثّق
  - [ ] ⏳ لا يوجد endpoint في OpenAPI بلا تنفيذ

**الوقت المقدر:** 1.5–2 أيام

---

### Task 2.2.6 — Migrations + Integrity

**الحالة الحالية:**
- ❌ لا توجد migrations موجودة

**Subtasks:**
- [ ] ⏳ إنشاء migration لجدول `controlplane_runtime_variables`:
  - [ ] ⏳ جميع الحقول مع constraints
  - [ ] ⏳ Indexes على `var_key`, `service_ref`, `scope`
  - [ ] ⏳ Unique constraint على `var_key`
- [ ] ⏳ إنشاء migration لجدول `controlplane_feature_flags`:
  - [ ] ⏳ جميع الحقول مع constraints
  - [ ] ⏳ Indexes على `flag_key`, `service_ref`
- [ ] ⏳ إنشاء migration لجدول `controlplane_provider_configs`:
  - [ ] ⏳ جميع الحقول مع constraints
  - [ ] ⏳ Indexes على `provider_name`, `service_ref`
- [ ] ⏳ إنشاء migration لجدول `controlplane_audit_logs`:
  - [ ] ⏳ جميع الحقول مع constraints
  - [ ] ⏳ Indexes على `entity_type`, `entity_id`, `created_at`
- [ ] ⏳ إنشاء migration لجدول `controlplane_service_toggles`:
  - [ ] ⏳ جميع الحقول مع constraints
  - [ ] ⏳ Indexes على `service_ref`
- [ ] ⏳ التأكد من:
  - [ ] ⏳ أي تغيير لا يكسر SSoT / SSOT_INDEX
  - [ ] ⏳ لا يخلق تناقض في Runtime Vars
- [ ] ⏳ تشغيل migrations والتحقق من النتائج

**الوقت المقدر:** 1.5 يوم

---

### Task 2.2.7 — Tests (Unit + Integration)

**الحالة الحالية:**
- ❌ لا توجد tests موجودة

**Subtasks:**
- [ ] ⏳ كتابة Unit Tests:
  - [ ] ⏳ `RuntimeVarsService` tests (create, update, resolve, override)
  - [ ] ⏳ `FeatureFlagsService` tests (toggle, rollout, check)
  - [ ] ⏳ `ProvidersService` tests (create, update, health)
  - [ ] ⏳ Repository tests (CRUD operations)
- [ ] ⏳ كتابة Integration Tests:
  - [ ] ⏳ `POST /api/control-plane/runtime-vars` (create variable)
  - [ ] ⏳ `GET /api/control-plane/runtime-vars/:key/resolve` (resolve with scoping)
  - [ ] ⏳ `POST /api/control-plane/feature-flags` (create flag)
  - [ ] ⏳ `PUT /api/control-plane/feature-flags/:id/toggle` (toggle)
- [ ] ⏳ اختبار قيود الوصول:
  - [ ] ⏳ RBAC tests (admin can modify, user cannot)
  - [ ] ⏳ Step-up auth tests (sensitive operations require step-up)
  - [ ] ⏳ Dual approval tests (critical operations require dual approval)

**الوقت المقدر:** 2–3 أيام

---

### Task 2.2.8 — Docker / Runtime / Observability

**الحالة الحالية:**
- ❌ لا يوجد Dockerfile
- ❌ لا يوجد app.module.ts (يستخدم bridge module فقط)

**Subtasks:**
- [ ] ⏳ إنشاء `services/srv-controlplane/src/app.module.ts`:
  - [ ] ⏳ MikroORM configuration
  - [ ] ⏳ ConfigModule
  - [ ] ⏳ ThrottlerModule
  - [ ] ⏳ Register all entities, repositories, services, controllers
- [ ] ⏳ إنشاء `services/srv-controlplane/Dockerfile`
- [ ] ⏳ إعداد Health Check endpoint:
  - [ ] ⏳ `GET /health` (liveness)
  - [ ] ⏳ `GET /health/ready` (readiness)
- [ ] ⏳ التأكد من:
  - [ ] ⏳ Logging أساسي (structured logs)
  - [ ] ⏳ Logging لقرارات الحوكمة (بدون أسرار)
  - [ ] ⏳ Error handling شامل
- [ ] ⏳ تحديث runtime vars في `RUNTIME_VARS_CATALOG.csv`

**الوقت المقدر:** 1 يوم

---

## 🎯 معايير النجاح (Exit Criteria) — WAVE-2

1. ✅ خدمة ASSETS:
   * Domain/Services/Controllers/Repositories مكتملة.
   * OpenAPI parity = 100% مع الكود.
   * Migrations تعمل على DB dev بدون أخطاء.
   * Tests مكتوبة ومُشغّلة على المسارات الحرجة بنجاح.
   * Docker / Health Checks جاهزة.

2. ✅ خدمة CONTROLPLANE:
   * Domain model واضح ومطابق لـ SSoT.
   * UseCases الأساسية (profiles/config/overrides) تعمل بالكامل.
   * OpenAPI parity = 100%.
   * RBAC/ABAC مطبق على endpoints الحساسة.
   * Tests على المنطق الحَوْكمي والـ access control.

3. ✅ التغطية:
   * تغطية اختبارات كافية (لا يشترط رقم 80% حرفيًا، بل تغطية كل flows الحرجة).
   * لا توجد endpoints "يتيمة" (بدون tests أو بدون توثيق).

4. ✅ الجاهزية:
   * كلتا الخدمتين يمكن تشغيلهما محليًا وفي بيئة staging.
   * لا يوجد TODOs حرجة معلّقة داخل ASSETS أو CONTROLPLANE.
   * لا توجد تحذيرات/أخطاء ظاهرة في build/test مرتبطة بهذه الخدمات.

---

## 📊 التقدير الزمني

| EPIC | Tasks | الوقت المقدر |
|------|-------|--------------|
| EPIC-2.1 (ASSETS) | 8 tasks | 9–11.5 يوم |
| EPIC-2.2 (CONTROLPLANE) | 8 tasks | 10–13 يوم |
| **الإجمالي** | **16 tasks** | **10–14 يوم** |

---

**آخر تحديث:** 2025-12-07  
**النسخة:** Final (موصى بها للاعتماد)
