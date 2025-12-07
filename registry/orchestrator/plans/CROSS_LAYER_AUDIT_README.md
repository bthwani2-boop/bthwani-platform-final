# Cross-Layer Deep Audit - دليل الاستخدام

## نظرة عامة

هذا الفحص العميق متعدد الطبقات (Cross-Layer Deep Audit) يقوم بتحليل شامل للكود الحي في منصة BThwani لربط جميع الطبقات مع بعضها:
- **OpenAPI** ↔ **Backend** ↔ **Frontend** ↔ **Dashboards** ↔ **SSOT**

## الهدف

1. اكتشاف جميع العمليات (operations) ونقاط النهاية (endpoints) في جميع الطبقات
2. مطابقة وترابط OpenAPI ↔ Backend ↔ Frontend ↔ Dashboards ↔ SSOT
3. كشف الفجوات (Gaps)، الازدواجية (Duplication)، والتعارضات (Contradictions)
4. تصنيف الملفات إلى: ACTIVE, LEGACY_CANDIDATE, TO_BE_REMOVED_CANDIDATE

## طريقة التنفيذ

### الطريقة 1: استخدام الأوركسترا الرئيسي (موصى به)

```powershell
cd "C:\Users\b\Documents\GitHub\bthwani-platform"

pwsh .\scripts\orchestrator\universal-agent-orchestrator.ps1 `
    -Task "perform a full cross-layer deep analysis on the LIVE codebase only (no old reports): 

    1) scan and normalize all OpenAPI contracts for all services; 

    2) discover and index all backend controllers/handlers and map them to OpenAPI operations; 

    3) discover and index all frontend clients (apps, webapp, website, dashboards) that call APIs, including every HTTP method+path+operation key; 

    4) cross-check everything against all SSOT artifacts (TRACEABILITY, SCREENS_CATALOG, OPERATIONS catalog, RUNTIME_VARS, and any Master_* files); 

    5) detect and classify for each operation and endpoint: 

       - documented in OpenAPI but missing in backend, 

       - implemented in backend but missing in OpenAPI, 

       - used by frontend but missing in OpenAPI/TRACEABILITY/SCREENS catalog, 

       - declared in SSOT but not present in any code, 

       - duplicated or conflicting definitions across services or surfaces; 

    6) propose a clean classification for all related files and folders into: 

       - ACTIVE (authoritative and consistent with SSOT), 

       - LEGACY_CANDIDATE (kept only as historical reference and should live under /legacy), 

       - TO_BE_REMOVED_CANDIDATE (no real usage and no SSOT linkage, recommended to go under /toberemoved); 

    7) generate detailed structured reports and a human-readable summary that explain: 

       - all detected gaps, duplications, contradictions, and missing links across OpenAPI, backend, frontend, dashboards, and SSOT, 

       - the exact screens and operations that are broken or incomplete, 

       - a prioritized action plan for the next execution steps (per service, per app, per dashboard). 

    The analysis must be performed strictly on the live repo files and folders, without trusting any previous reports, and must not modify or delete any file; it only writes reports and plans under the orchestrator registry." `
    -Mode "analyze"
```

### الطريقة 2: استخدام السكريبت المباشر

```powershell
cd "C:\Users\b\Documents\GitHub\bthwani-platform"

pwsh .\scripts\orchestrator\run-cross-layer-audit.ps1
```

## المخرجات

بعد اكتمال الفحص، ستجد التقارير في:

```
registry/orchestrator/
├── reports/
│   ├── CROSS_LAYER_AUDIT_SUMMARY.md          # تقرير ملخص شامل
│   ├── cross-layer-audit-complete.json       # النتائج الكاملة (JSON)
│   ├── phase1-discovery.json                 # نتائج Phase 1: الاكتشاف
│   ├── phase2-mapping.json                   # نتائج Phase 2: الربط
│   ├── phase3-analysis.json                  # نتائج Phase 3: التحليل
│   ├── phase4-classification.json            # نتائج Phase 4: التصنيف
│   ├── per-service/                          # تقارير مفصلة لكل خدمة
│   │   ├── AMN-report.json
│   │   ├── DSH-report.json
│   │   └── ...
│   └── per-surface/                          # تقارير مفصلة لكل سطح
│       ├── app-user-report.json
│       ├── webapp-report.json
│       └── ...
└── plans/
    ├── CROSS_LAYER_AUDIT_ACTION_PLAN.json    # خطة العمل المُرتبة
    └── CROSS_LAYER_AUDIT_MIGRATION_PLAN.json # خطة نقل الملفات
```

## فهم النتائج

### 1. الفجوات (Gaps)

**OpenAPI Gaps:**
- `operations_in_backend_not_in_openapi`: عمليات موجودة في Backend وغير موثقة في OpenAPI
- `operations_in_frontend_not_in_openapi`: استدعاءات Frontend غير موثقة في OpenAPI
- `operations_in_traceability_not_in_openapi`: عمليات مذكورة في TRACEABILITY وغير موجودة في OpenAPI

**Backend Gaps:**
- `operations_in_openapi_not_in_backend`: عمليات موثقة في OpenAPI وغير موجودة في Backend
- `operations_in_frontend_not_in_backend`: استدعاءات Frontend لا يوجد لها endpoint في Backend

**Frontend Gaps:**
- `operations_in_openapi_not_used_by_frontend`: عمليات موثقة في OpenAPI وغير مستخدمة من Frontend
- `screens_in_catalog_not_in_code`: شاشات مذكورة في SCREENS_CATALOG وغير موجودة في الكود

**SSOT Gaps:**
- `operations_in_code_not_in_traceability`: عمليات موجودة في الكود وغير مذكورة في TRACEABILITY

### 2. الازدواجية (Duplications)

- `duplicate_operationIds`: نفس `operationId` مستخدم في أكثر من مكان
- `duplicate_paths`: نفس `path` و `method` في أكثر من خدمة
- `duplicate_screen_ids`: نفس `screen_id` في أكثر من سطح

### 3. التعارضات (Contradictions)

- `operationId_mismatches`: نفس العملية بأسماء مختلفة
- `path_mismatches`: نفس العملية بمسارات مختلفة
- `method_mismatches`: نفس المسار بطرق HTTP مختلفة

### 4. التصنيفات (Classifications)

- **ACTIVE**: ملفات حيَّة وفعالة، مستخدمة في الكود الحي
- **LEGACY_CANDIDATE**: ملفات قديمة لكن مفيدة كمرجع تاريخي
- **TO_BE_REMOVED_CANDIDATE**: ملفات غير مستخدمة وعديمة الفائدة

## الخطوات التالية

بعد مراجعة التقارير:

1. **مراجعة الفجوات الحرجة**: راجع `critical_actions` في خطة العمل
2. **إصلاح التعارضات**: ابدأ بالتعارضات التي تؤثر على أكثر من خدمة
3. **معالجة الازدواجية**: قرر ما إذا كانت الازدواجية مقصودة أم خطأ
4. **تنفيذ خطة النقل**: انقل الملفات المرشحة إلى `/legacy` و `/toberemoved` (بعد الموافقة)

## ملاحظات مهمة

- ⚠️ **هذا الفحص في وضع `analyze` فقط** - لا يقوم بأي تعديل على الكود الحي
- ✅ جميع التقارير تُحفظ في `registry/orchestrator/`
- 📊 الفحص قد يستغرق وقتًا طويلاً حسب حجم المشروع
- 🔍 الفحص شامل ويغطي 100% من الملفات الحيَّة

## الدعم

إذا واجهت أي مشاكل:
1. تحقق من أن جميع الملفات المطلوبة موجودة
2. تأكد من أن الأوركسترا مفعّل (activated)
3. راجع ملفات السجلات في `registry/orchestrator/logs/`
