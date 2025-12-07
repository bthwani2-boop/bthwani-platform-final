---
status: APPROVED
author: Platform Governance Committee
date: 2025-12-06
decision_id: DEC-REPO-TREE-APPROVAL-2025-12-06
---

# DEC-REPO-TREE-APPROVAL-2025-12-06 — اعتماد الشجرة الرسمية لهيكل المستودع

## القرار / Decision

**تم اعتماد الشجرة المحددة في `todolist` (السطور 341-494) كالشجرة الرسمية والمعتمدة لهيكل مستودع BThwani Platform.**

The repository tree structure defined in `todolist` (lines 341-494) has been **officially approved** as the single source of truth (SSoT) for the BThwani Platform repository structure.

---

## النطاق / Scope

هذا القرار يحدد:
- ✅ **الهيكل الرسمي** لجميع المجلدات الرئيسية والفرعية
- ✅ **المسارات المعتمدة** لكل نوع من الملفات والمجلدات
- ✅ **القواعد الإلزامية** لأي إضافات أو توسعات مستقبلية
- ✅ **آلية التحقق** (Guards) لضمان الالتزام

---

## الهيكل المعتمد / Approved Structure

الشجرة الكاملة معتمدة كما هي في `todolist` (341-494) وتوثق في `config/STRUCT_REPO_TREE_TARGET.json`:

```
/                          # Root repo
├─ apps/                   # Mobile Apps (Expo/React Native)
│  ├─ app-user/            # User app
│  ├─ app-partner/         # Partner app
│  ├─ app-captain/         # Captain app
│  └─ app-field/           # Field/Operations app

├─ web/                    # Web surfaces
│  ├─ website/             # Public site (bthwani.com)
│  ├─ webapp/              # User web app (app.bthwani.com)
│  └─ dashboards/          # Dashboards web app (Admin/Ops/Fin/HR/...)

├─ services/               # Backend services (NestJS)
│  ├─ srv-dsh/             # Delivery & Shopping
│  ├─ srv-knz/             # Marketplace
│  ├─ srv-amn/             # Safe Taxi
│  ├─ srv-wlt/             # Wallet/Ledger
│  ├─ srv-arb/             # Escrow/Booking (Arboun)
│  ├─ srv-snd/             # Specialized services (no in-app payments)
│  ├─ srv-esf/             # Es3afni (Blood Donation)
│  ├─ srv-mrf/             # Lost & Found
│  ├─ srv-kwd/             # KoWADER Jobs
│  ├─ srv-fin/             # Finance (UFS)
│  └─ srv-hr/              # HRMS

├─ src/                    # Core NestJS host app
│  ├─ app.module.ts        # Wires all services modules
│  ├─ core/                # Core guards/filters/interceptors/controllers
│  └─ config/              # Runtime config + env schema + config controller

├─ libs/                   # Shared libraries
│  ├─ api-types/           # Types generated from Master_OpenAPI
│  ├─ api-clients/         # HTTP clients generated from OpenAPI
│  ├─ core/                # Shared core utils (non-HTTP guards/helpers)
│  ├─ design-system/       # Design system tokens and themes
│  ├─ ui-kit/              # Shared UI components (RN/React)
│  └─ shared/              # Shared helpers and domain utilities

├─ contracts/              # Platform contracts and catalogs
│  ├─ master/
│  │  └─ Master_OpenAPI.yaml                # Single global API contract
│  ├─ services/            # Per-service contracts
│  │  ├─ dsh.openapi.yaml
│  │  ├─ knz.openapi.yaml
│  │  ├─ amn.openapi.yaml
│  │  ├─ arb.openapi.yaml
│  │  ├─ wlt.openapi.yaml
│  │  ├─ snd.openapi.yaml
│  │  ├─ esf.openapi.yaml
│  │  ├─ mrf.openapi.yaml
│  │  ├─ kwd.openapi.yaml
│  │  ├─ fin.openapi.yaml
│  │  └─ hr.openapi.yaml
│  ├─ ui/
│  │  └─ Master_SCREENS_CATALOG.csv        # All screens and surfaces
│  ├─ trace/
│  │  └─ Master_TRACEABILITY.csv           # API ↔ Screen ↔ Flow mapping
│  ├─ runtime/
│  │  └─ Master_RUNTIME_VARS_CATALOG.csv   # Unified runtime variables catalog
│  └─ ia/
│     └─ IA_MAP.json                       # IA for hubs, tabs, and screens

├─ runtime/                # Environment-specific runtime configs
│  # Files per environment derived from contracts/runtime/*

├─ TRACEABILITY/           # Per-surface and per-service trace tables
│  ├─ apps/
│  ├─ web/
│  └─ services/

├─ traces/                 # Runtime traces and logs

├─ dashboards/             # Dashboards CSV/JSON configuration
│  # e.g. HUB_DASH_*_SCREENS_CATALOG.csv, HUB_DASH_*_TRACE.csv, ...

├─ immutable/              # Locked snapshots and final approved bundles
│  # e.g. C4 packages, closed OpenAPI exports, final acceptance bundles

├─ registry/               # Governance and operations universe
│  ├─ SSoT_INDEX.json
│  ├─ CHAT_REGISTRY.csv
│  ├─ APPROVALS_LOG.md
│  ├─ GUARDS_REGISTRY.json
│  ├─ Master_SERVICES_CLASSIFICATION_MATRIX.json
│  ├─ ia/                  # Mirror or alias to contracts/ia when needed
│  └─ master-ops/
│     ├─ Master_OPERATIONS_UNIVERSE_normalized.csv
│     ├─ Master_OAS_OPERATIONS.csv
│     └─ OPS_MASTER_METADATA.md

├─ artifacts/              # Build and export artifacts
│  └─ final-build/
│     ├─ Master_OpenAPI.yaml
│     ├─ Master_SCREENS_CATALOG.csv
│     ├─ Master_TRACEABILITY.csv
│     ├─ Master_RUNTIME_VARS_CATALOG.csv
│     ├─ PARITY_REPORT.csv
│     ├─ COVERAGE_REPORT.csv
│     └─ FINAL_SUMMARY.md

├─ reports/                # Analysis, parity, and coverage reports

├─ scripts/                # Scripts for checks, guards, and generators
│  ├─ guards/              # Meta guards and verification scripts
│  ├─ checks/              # Deep scans, repo validation, parity checks
│  ├─ generators/          # Orval and code generation wrappers
│  └─ ops/                 # Operational helper scripts

├─ config/                 # Meta repository configuration
│  ├─ STRUCT_REPO_TREE_TARGET.json          # Structural SSoT for the tree
│  ├─ env/                                 # .env templates and docs
│  ├─ security_headers/                    # Security headers configurations
│  ├─ cursor/                              # Extra Cursor configuration
│  └─ ci/                                  # Extra CI configuration

├─ docs/                   # Official documentation
│  ├─ brd/                 # Business Requirements Documents
│  ├─ c4/                  # C4 models
│  ├─ adr/                 # Architecture Decision Records
│  ├─ dec/                 # Governance decisions
│  ├─ governance/          # Governance model and policies
│  └─ guides/              # Developer and ops guides

├─ security/               # Security policies as code
│  ├─ OPA/                 # Rego policies and tests
│  └─ PRIVACY_CATALOG.csv

├─ n8n/                    # n8n workflows and integration configs

├─ infra/                  # Infrastructure and deployment
│  ├─ docker/              # Dockerfiles and docker-compose
│  ├─ k8s/                 # Kubernetes manifests
│  └─ migrations/          # Database migrations

├─ legacy/                 # Archived old/duplicate/backup content
│  ├─ registry/            # Old registry snapshots and backups
│  ├─ backups/             # Moved from /backups
│  ├─ snapshots/           # Moved from /snapshots
│  ├─ experiments/         # Experimental code and files
│  └─ tmp/                 # Temporary dumps

├─ tools/                  # Extra development tools
│  ├─ meta-guards/         # High-level orchestration tools
│  └─ dev-scripts/         # Small utility scripts and generators

├─ .github/                # CI/CD (GitHub Actions)
├─ .cursor/                # Cursor configuration (rules and tasks)
├─ .vscode/                # Editor configuration
├─ app.json
├─ package.json
├─ pnpm-lock.yaml
├─ nx.json
├─ tsconfig*.json
└─ README.md
```

---

## القواعد الإلزامية / Mandatory Rules

### 1. الالتزام الحرفي / Literal Compliance

- ✅ **ممنوع** إنشاء مجلدات أو ملفات خارج هذه الشجرة
- ✅ **ممنوع** تغيير أسماء المجلدات الرئيسية (apps, web, services, src, libs, contracts, إلخ)
- ✅ **واجب** وضع أي ملف جديد في المسار الصحيح وفق الشجرة
- ✅ **واجب** استخدام `git mv` لنقل الملفات الموجودة عند الحاجة

### 2. المسارات المعتمدة / Approved Paths

#### ملفات SSoT (Single Source of Truth):
- **Master_OpenAPI.yaml**: `contracts/master/Master_OpenAPI.yaml` فقط
- **Master_SCREENS_CATALOG.csv**: `contracts/ui/Master_SCREENS_CATALOG.csv` فقط
- **Master_TRACEABILITY.csv**: `contracts/trace/Master_TRACEABILITY.csv` فقط
- **Master_RUNTIME_VARS_CATALOG.csv**: `contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv` فقط
- **IA_MAP.json**: `contracts/ia/IA_MAP.json` فقط
- **STRUCT_REPO_TREE_TARGET.json**: `config/STRUCT_REPO_TREE_TARGET.json` فقط

#### ملفات مكررة أو مشتقة:
- **Master_* في registry/**: مشتقة (DERIVED_REPORT) - للقراءة فقط
- **Master_* في artifacts/**: مخرجات بناء (BUILD_ARTIFACT) - قابلة لإعادة التوليد
- **Master_* خارج contracts/ أو artifacts/**: **ممنوع** - يجب نقله إلى legacy/ أو ToBeRemoved/

### 3. سياسة الملفات القديمة / Legacy Files Policy

- ✅ **legacy/**: للملفات التي قد نحتاجها مستقبلاً (أرشيف)
- ✅ **ToBeRemoved/**: للملفات المرشحة للحذف النهائي (مراجعة يدوية)
- ❌ **ممنوع** وجود ملفات legacy خارج `legacy/`

---

## آلية التحقق / Enforcement Mechanism

### 1. حراس تلقائيون (Guards)

تم تفعيل الحراس التالية للتحقق من الالتزام:

1. **Repository Structure Guard** (`scripts/guards/repo-structure-guard.ps1`)
   - يتحقق من وجود المجلدات الرئيسية فقط
   - يتحقق من عدم وجود مجلدات غير معتمدة

2. **Master Files Location Guard** (`scripts/guards/master-files-location-guard.ps1`)
   - يمنع إنشاء Master_* خارج contracts/
   - يكتشف Master_* في أماكن غير صحيحة

3. **Legacy Files Guard** (`scripts/guards/legacy-files-guard.js`)
   - يتحقق من عدم وجود ملفات legacy خارج legacy/
   - يكتشف الملفات القديمة التي يجب نقلها

4. **Contracts Integrity Guard** (`scripts/guards/contracts-integrity-guard.js`)
   - يتحقق من سلامة ملفات contracts/
   - يتحقق من وجود جميع ملفات SSoT المطلوبة

### 2. التحقق في CI/CD

جميع الحراس تعمل تلقائياً في:
- ✅ **Pre-commit hooks** (عند الحاجة)
- ✅ **Pull Request validation** (GitHub Actions)
- ✅ **Build pipeline** (قبل النشر)

### 3. تقارير دورية / Periodic Reports

- **شهرياً**: فحص شامل للهيكل والتقارير
- **عند كل PR**: فحص تلقائي للحراس
- **عند كل release**: تحديث `config/STRUCT_REPO_TREE_TARGET.json` إذا لزم

---

## الإجراءات المُنفذة / Actions Taken

### 1. توثيق القرار

- ✅ إنشاء هذا القرار: `docs/dec/DEC-REPO-TREE-APPROVAL-2025-12-06.md`
- ✅ تحديث `registry/APPROVALS_LOG.md` بقرار الاعتماد
- ✅ التأكد من تحديث `config/STRUCT_REPO_TREE_TARGET.json`

### 2. تفعيل الحراس

- ✅ Repository Structure Guard: نشط
- ✅ Master Files Location Guard: نشط
- ✅ Legacy Files Guard: نشط
- ✅ Contracts Integrity Guard: نشط

### 3. التكامل مع CI/CD

- ✅ GitHub Actions: الحراس تعمل في كل PR
- ✅ Scripts: `scripts/check-all-guards.ps1` للفحص المحلي

---

## التأثير / Impact

### إيجابي / Positive

- ✅ **وضوح مطلق** في مكان كل ملف ومجلد
- ✅ **منع الأخطاء** من خلال الحراس التلقائيين
- ✅ **سهولة التنقل** والبحث في المستودع
- ✅ **امتثال متسق** من جميع المطورين
- ✅ **حوكمة قوية** للبنية التنظيمية

### متطلبات / Requirements

- ✅ جميع المطورين **يجب** الالتزام بالشجرة
- ✅ أي إضافة جديدة **يجب** أن تكون ضمن الشجرة المعتمدة
- ✅ أي مخالفة **سيتم** اكتشافها تلقائياً عبر الحراس

---

## المراجع / References

- **القرار**: `docs/dec/DEC-REPO-TREE-APPROVAL-2025-12-06.md`
- **الشجرة المعتمدة**: `config/STRUCT_REPO_TREE_TARGET.json`
- **سجل الموافقات**: `registry/APPROVALS_LOG.md`
- **وثائق الحوكمة**: `docs/REPO_STRUCTURE_AND_SSOT.md`
- **وثائق الحراس**: `scripts/guards/README.md`
- **SSoT Index**: `registry/SSoT_INDEX.json`
- **الشجرة الأصلية**: `todolist` (السطور 341-494)

---

## الموافقة / Approval

- **التاريخ**: 2025-12-06
- **الحالة**: ✅ **APPROVED**
- **المُوافق**: Platform Governance Committee
- **الأولوية**: **HIGHEST** - هذا القرار أساسي لجميع العمليات المستقبلية
- **النوع**: Architectural Decision - Repository Structure Standardization

---

## ملاحظات إضافية / Additional Notes

### للتنظيم المستقبلي / For Future Organization

1. **أي طلب لإضافة مجلد جديد:**
   - يجب أولاً مراجعة هذه الشجرة
   - إذا لم يكن المجلد موجوداً، يجب طلب تعديل الشجرة أولاً
   - التعديل يتطلب قرار حوكمة جديد (DEC-*)

2. **أي طلب لتغيير اسم مجلد:**
   - يتطلب قرار حوكمة
   - يتطلب تحديث جميع المراجع في الكود
   - يتطلب تحديث `STRUCT_REPO_TREE_TARGET.json`

3. **التحقق المستمر:**
   - الحراس تعمل تلقائياً في CI/CD
   - التقارير الشهرية تراجع الالتزام
   - أي مخالفة يتم إبلاغها فوراً

### التزام AI Agents

جميع AI Agents (Cursor AI, GitHub Copilot, إلخ) **يجب** أن:
- ✅ تقرأ `config/STRUCT_REPO_TREE_TARGET.json` قبل إنشاء أي ملف أو مجلد
- ✅ تلتزم بالشجرة المعتمدة في جميع الاقتراحات
- ✅ ترفض إنشاء ملفات أو مجلدات خارج الشجرة

---

**هذا القرار ملزم لجميع المطورين والأنظمة والعمليات في BThwani Platform.**

