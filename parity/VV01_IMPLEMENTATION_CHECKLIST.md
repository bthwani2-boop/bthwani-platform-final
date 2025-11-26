# 📋 BThwani VV01 SSoT Implementation Checklist

> **المرجع الرسمي الشامل للتنفيذ** - يُستخدم مع Cursor بدون مراجعة بشرية تفصيلية  
> **الإصدار:** 2.0.0  
> **تاريخ الإنشاء:** 2024-11-26  
> **آخر تحديث:** 2024-11-26

---

## 🚀 الأمر الرئيسي للتنفيذ

```powershell
# نقطة الدخول الرسمية للتنفيذ الكامل
pwsh -ExecutionPolicy Bypass -File .\scripts\vv01-orchestrator.ps1 -Mode All
```

### أوضاع التشغيل المتاحة

| الوضع | الأمر | الغرض |
|-------|-------|-------|
| Scan | `pwsh -File .\scripts\vv01-orchestrator.ps1 -Mode Scan` | فحص صحة المستودع |
| Cleanup | `pwsh -File .\scripts\vv01-orchestrator.ps1 -Mode Cleanup` | تنظيف الملفات والمجلدات |
| Guards | `pwsh -File .\scripts\vv01-orchestrator.ps1 -Mode Guards` | تشغيل كل الحُرّاس |
| Struct | `pwsh -File .\scripts\vv01-orchestrator.ps1 -Mode Struct` | فحص بنية الأسطح |
| Legacy | `pwsh -File .\scripts\vv01-orchestrator.ps1 -Mode Legacy` | تجميع الملفات القديمة |
| MergePlan | `pwsh -File .\scripts\vv01-orchestrator.ps1 -Mode MergePlan` | خطة الدمج والنقل |
| All | `pwsh -File .\scripts\vv01-orchestrator.ps1 -Mode All` | تشغيل كل الأوضاع |

---

## 📚 جدول المحتويات

1. [هدف الخطة](#1-هدف-الخطة-وما-تضمنه)
2. [شجرة المستودع المعتمدة](#2-شجرة-المستودع-المعتمدة-repo-tree-ssot)
3. [القواعد الثابتة والحُرّاس](#3-القواعد-الثابتة-والحُرّاس)
4. [المراحل التنفيذية](#4-المراحل-التنفيذية)
5. [مصفوفة الخدمات الكاملة](#5-مصفوفة-الخدمات-الكاملة)
6. [مصفوفة الأسطح الكاملة](#6-مصفوفة-الأسطح-الكاملة)
7. [ملاحظات تكامل n8n](#7-ملاحظات-تكامل-n8n)
8. [السكربتات والملفات المطلوبة](#8-السكربتات-والملفات-المطلوبة)
9. [ملخص المراحل والـ Gates](#9-ملخص-المراحل-والـ-gates)

---

## 1. هدف الخطة وما تضمنه

### 1.1 الأهداف الرئيسية

| # | الهدف | الوصف | الحالة |
|---|-------|-------|--------|
| 1 | توحيد وتنظيف المستودع | كود + عقود + شاشات + Trace + Vars | ⬜ |
| 2 | تجميع Legacy | كل legacy/backup/old في `legacy/` خارج الكود الحي | ⬜ |
| 3 | توحيد SSoT الأفقي | OpenAPI + SCREENS_CATALOG + TRACEABILITY + RUNTIME_VARS + SSoT_INDEX | ⬜ |
| 4 | ضبط الخدمات | 14 خدمة مع العقود والـ Controllers | ⬜ |
| 5 | ضبط الأسطح | 4 تطبيقات + 3 مواقع + 11 لوحة تحكم | ⬜ |
| 6 | فرض الشجرة | عبر حُرّاس (guards) تمنع أي انحراف | ⬜ |

### 1.2 النتيجة المتوقعة

| # | المعيار | التحقق |
|---|---------|--------|
| ✓ | لا يوجد ملف legacy/backup وسط الكود الحي | ⬜ |
| ✓ | Master_OpenAPI/SCREENS/TRACE/VARS في مسار واحد واضح لكل نوع | ⬜ |
| ✓ | كل Route في الكود مرتبط بعقد في OpenAPI أو معرّف كـ internal | ⬜ |
| ✓ | كل شاشة/لوحة موجودة في SCREENS_CATALOG ومرتبطة بخدمة/مسارات | ⬜ |
| ✓ | `check:struct` و `guards` تمنع أي انحراف مستقبلي | ⬜ |
| ✓ | Parity Ratio ≥ 90% | ⬜ |
| ✓ | Trace Coverage = 100% | ⬜ |

### 1.3 المقاييس المستهدفة

| المقياس | الحد الأدنى | المستهدف | الحالة الحالية |
|---------|-------------|----------|----------------|
| Parity Ratio | 70% | ≥ 90% | ⬜ يُقاس |
| Trace Coverage | 80% | 100% | ⬜ يُقاس |
| Guards Pass Rate | 100% | 100% | ⬜ يُقاس |
| Legacy Files Outside legacy/ | 0 | 0 | ⬜ يُقاس |
| Duplicate Master Files | 0 | 0 | ⬜ يُقاس |

---

## 2. شجرة المستودع المعتمدة (Repo Tree SSoT)

### 2.1 الهيكل الكامل

```
/                              # Root repo
│
├─ apps/                       # 📱 تطبيقات الموبايل (Expo/React Native)
│  ├─ app-user/                # تطبيق المستخدم
│  ├─ app-partner/             # تطبيق التاجر/الشريك
│  ├─ app-captain/             # تطبيق الكابتن
│  └─ app-field/               # تطبيق المندوب/الميداني
│
├─ web/                        # 🌐 أسطح الويب [يُنشأ]
│  ├─ website/                 # bthwani.com (موقع عام تسويقي)
│  ├─ webapp/                  # app.bthwani.com (ويب المستخدم)
│  ├─ dashboards/              # جميع لوحات التحكم
│  └─ partner-portal/          # partner.bthwani.com (بوابة الشريك B2B)
│
├─ services/                   # ⚙️ خدمات الـ Backend (NestJS)
│  ├─ srv-dsh/                 # SRV-DSH-01: Delivery & Shopping
│  ├─ srv-wlt/                 # SRV-WLT-01: Wallet/Ledger
│  ├─ srv-knz/                 # SRV-KNZ-01: Marketplace
│  ├─ srv-amn/                 # SRV-AMN-01: Safe Taxi
│  ├─ srv-arb/                 # SRV-ARB-01: Escrow/Booking
│  ├─ srv-snd/                 # SRV-SND-01: Specialized Services
│  ├─ srv-esf/                 # SRV-ESF-01: Blood Donation
│  ├─ srv-mrf/                 # SRV-MRF-01: Lost & Found
│  ├─ srv-kwd/                 # SRV-KWD-01: KoWADER Jobs
│  ├─ srv-fin/                 # SRV-FIN-01: Finance (UFS)
│  ├─ srv-hr/                  # SRV-HR-01: HRMS
│  ├─ srv-assets/              # SRV-ASSETS-01: Assets Management
│  ├─ srv-controlplane/        # SRV-CONTROLPLANE-01: Control Plane
│  └─ srv-shared/              # SRV-SHARED-01: Shared Library
│
├─ libs/                       # 📚 مكتبات مشتركة
│  ├─ api-types/               # Types مولّدة من Master_OpenAPI
│  ├─ api-clients/             # HTTP Clients مولّدة
│  ├─ core/                    # Guards, Interceptors, Config
│  ├─ design-system/           # DSYS: tokens, palette, typography
│  ├─ ui-kit/                  # مكوّنات UI مشتركة
│  └─ shared/                  # Utilities + Helpers
│
├─ contracts/                  # 📄 SSoT للعقود والكاتالوجات [يُنشأ]
│  ├─ master/
│  │  └─ Master_OpenAPI.yaml   # العقد الرئيسي الوحيد
│  ├─ services/
│  │  ├─ dsh.openapi.yaml
│  │  ├─ wlt.openapi.yaml
│  │  ├─ knz.openapi.yaml
│  │  ├─ amn.openapi.yaml
│  │  ├─ arb.openapi.yaml
│  │  ├─ snd.openapi.yaml
│  │  ├─ esf.openapi.yaml
│  │  ├─ mrf.openapi.yaml
│  │  ├─ kwd.openapi.yaml
│  │  ├─ fin.openapi.yaml
│  │  ├─ hr.openapi.yaml
│  │  └─ integrations-n8n.openapi.yaml
│  ├─ ui/
│  │  └─ Master_SCREENS_CATALOG.csv
│  ├─ trace/
│  │  └─ Master_TRACEABILITY.csv
│  └─ runtime/
│     └─ Master_RUNTIME_VARS_CATALOG.json
│
├─ oas/                        # 📋 OpenAPI (Legacy - يُدمج في contracts/)
├─ runtime/                    # ⚡ Runtime ملفات تشغيلية
├─ TRACEABILITY/               # 🔗 جداول Trace خام/خدمية
├─ traces/                     # 📊 ملفات Trace/Logs الفنية
├─ dashboards/                 # 📈 HUB_*_SCREENS/TRACE/OpenAPI
├─ designsystem/               # 🎨 ملفات التصميم
├─ immutable/                  # 🔒 ملفات مقفلة
├─ registry/                   # 📝 SSoT_INDEX, CHAT_REGISTRY, APPROVALS_LOG
├─ artifacts/
│  └─ final-build/             # 📦 مخرجات final-build-ssot-closeout
├─ reports/                    # 📑 تقارير تحليل/تحقق
├─ parity/                     # ⚖️ تقارير وخطط Parity
├─ scripts/                    # 🔧 سكربتات الفحص والتنفيذ
├─ guards/                     # 🛡️ الحُرّاس
├─ config/                     # ⚙️ التكوين
├─ docs/                       # 📖 التوثيق
├─ legacy/                     # 🗄️ كل القديم/النسخ الاحتياطية
├─ tools/                      # 🔨 أدوات تطوير إضافية
├─ shared/                     # 🔄 Shared utilities
├─ security/                   # 🔐 Security configs
├─ infra/                      # 🏗️ Infrastructure
├─ docker/                     # 🐳 Docker configs
├─ ci/                         # 🔄 CI configs
├─ migrations/                 # 🗃️ Database migrations
├─ test/                       # 🧪 Tests
├─ tests/                      # 🧪 Tests (alt)
├─ ops/                        # 🔧 Operations
├─ governance/                 # 📜 Governance docs
├─ decisions/                  # 📋 Decision records
├─ release/                    # 🚀 Release configs
├─ snapshots/                  # 📸 Snapshots
├─ security_headers/           # 🔐 Security headers
├─ src/                        # 📁 Source (legacy)
├─ tmp/                        # 📁 Temporary
├─ coverage/                   # 📊 Test coverage
├─ dist/                       # 📦 Build output
├─ node_modules/               # 📦 Dependencies
├─ .github/                    # 🔄 GitHub Actions
├─ .cursor/                    # 🎯 Cursor rules/tasks
├─ .nx/                        # 📦 Nx cache
├─ .vscode/                    # 💻 VS Code settings
│
├─ package.json
├─ pnpm-lock.yaml
├─ pnpm-workspace.yaml
├─ tsconfig.json
├─ tsconfig.base.json
├─ tsconfig.build.json
├─ nx.json
├─ nest-cli.json
├─ README.md
├─ CLAUDE.md
└─ AGENTS.md
```

### 2.2 قائمة المجلدات المسموحة في الجذر

| المجلد | الغرض | الحالة |
|--------|-------|--------|
| `apps/` | تطبيقات الموبايل | ✅ موجود |
| `web/` | أسطح الويب | ⬜ يُنشأ |
| `services/` | خدمات Backend | ✅ موجود |
| `libs/` | مكتبات مشتركة | ✅ موجود |
| `contracts/` | SSoT العقود | ✅ مُنشأ |
| `oas/` | OpenAPI (Legacy) | ✅ موجود |
| `runtime/` | ملفات Runtime | ✅ موجود |
| `TRACEABILITY/` | جداول Trace | ✅ موجود |
| `traces/` | Trace/Logs | ✅ موجود |
| `dashboards/` | HUB files | ✅ موجود |
| `designsystem/` | ملفات التصميم | ✅ موجود |
| `immutable/` | ملفات مقفلة | ⬜ يُفحص |
| `registry/` | SSoT_INDEX | ✅ موجود |
| `artifacts/` | مخرجات البناء | ✅ موجود |
| `reports/` | التقارير | ✅ موجود |
| `parity/` | تقارير Parity | ✅ موجود |
| `scripts/` | السكربتات | ✅ موجود |
| `guards/` | الحُرّاس | ✅ موجود |
| `config/` | التكوين | ✅ موجود |
| `docs/` | التوثيق | ✅ موجود |
| `legacy/` | القديم | ✅ موجود |
| `tools/` | الأدوات | ✅ موجود |
| `shared/` | Shared | ✅ موجود |
| `security/` | Security | ✅ موجود |
| `infra/` | Infrastructure | ✅ موجود |
| `docker/` | Docker | ✅ موجود |
| `ci/` | CI | ✅ موجود |
| `migrations/` | Migrations | ✅ موجود |
| `test/` | Tests | ✅ موجود |
| `tests/` | Tests | ✅ موجود |
| `ops/` | Operations | ✅ موجود |
| `governance/` | Governance | ✅ موجود |
| `decisions/` | Decisions | ✅ موجود |
| `release/` | Release | ✅ موجود |
| `snapshots/` | Snapshots | ✅ موجود |
| `security_headers/` | Security Headers | ✅ موجود |
| `src/` | Source (Legacy) | ✅ موجود |
| `tmp/` | Temporary | ✅ موجود |
| `coverage/` | Coverage | ✅ auto |
| `dist/` | Build Output | ✅ auto |
| `node_modules/` | Dependencies | ✅ auto |
| `.github/` | GitHub Actions | ⬜ يُفحص |
| `.cursor/` | Cursor | ⬜ يُفحص |
| `.nx/` | Nx cache | ✅ auto |
| `.vscode/` | VS Code | ⬜ يُفحص |

### 2.3 مواقع SSoT الرسمية

| النوع | الملف الرئيسي | الموقع البديل | Artifacts |
|-------|---------------|---------------|-----------|
| OpenAPI | `contracts/master/Master_OpenAPI.yaml` | `oas/` (Legacy) | - |
| Screens | `contracts/ui/Master_SCREENS_CATALOG.csv` | `dashboards/HUB_*` | `artifacts/final-build/` |
| Traceability | `contracts/trace/Master_TRACEABILITY.csv` | `dashboards/HUB_*` | `artifacts/final-build/` |
| Runtime Vars | `contracts/runtime/Master_RUNTIME_VARS_CATALOG.json` | - | `artifacts/final-build/` |
| SSoT Index | `registry/SSOT_INDEX.json` | - | - |

---

## 3. القواعد الثابتة والحُرّاس

### 3.1 سياسة Legacy/Backup/Old

#### الأنماط الممنوعة خارج `legacy/`

| النمط | النوع | الإجراء |
|-------|-------|---------|
| `*.backup*` | ملفات | نقل إلى `legacy/` |
| `*.bak*` | ملفات | نقل إلى `legacy/` |
| `*.old*` | ملفات | نقل إلى `legacy/` |
| `*.tmp` | ملفات | نقل إلى `legacy/` |
| `temp-*` | ملفات | نقل إلى `legacy/` |
| `TempProject*` | مجلدات | نقل إلى `legacy/` |
| `backup/` | مجلدات | نقل إلى `legacy/` |
| `backups/` | مجلدات | نقل إلى `legacy/` |
| `old/` | مجلدات | نقل إلى `legacy/` |

#### قائمة المراجعة

| # | القاعدة | التحقق |
|---|---------|--------|
| 3.1.1 | كل `*.backup*`, `*.bak*`, `*.old*`, `temp-*` → `legacy/` | ⬜ |
| 3.1.2 | مجلدات `{backup,backups,TempProject,old}` → `legacy/` | ⬜ |
| 3.1.3 | لا يوجد شيء من هذا داخل `apps/`, `web/`, `services/`, `dashboards/`, `contracts/` | ⬜ |

### 3.2 سياسة الحذف

| القاعدة | التحقق |
|---------|--------|
| **لا حذف فعلي** لملفات الكود/العقود/الشاشات | ✅ مُطبّق |
| الحذف مقتصر على: `node_modules`, `dist`, `.expo`, `coverage`, `.cache` | ✅ مُطبّق |
| أي شيء غير مرغوب → `legacy/` أو `reports/archive/` | ⬜ |

### 3.3 الحُرّاس الأساسية (Guards)

| الحارس | الكود | الغرض | الملف | الحالة |
|--------|-------|-------|-------|--------|
| Ledger Invariants | `G-LEDGER-INVARIANTS` | ثوابت المحفظة المالية | `guards/` | ⬜ يُنشأ |
| Idempotency | `G-IDEMPOTENCY` | Idempotency-Key على POSTs | `scripts/guard-idempotency.ts` | ✅ موجود |
| Webhook HMAC | `G-WEBHOOK-HMAC` | HMAC ≤300s replay window | `scripts/guard-webhook-hmac.ts` | ✅ موجود |
| Step-up Guard | `G-STEPUP-GUARD` | Step-up authentication | `libs/core/` | ⬜ يُنشأ |
| Privacy Export | `G-PRIVACY-EXPORT` | Privacy/PII masking | `guards/` | ⬜ يُنشأ |
| Trace Coverage | `G-TRACE` | كل route له trace = 1.0 | `guards/META_GUARDS/` | ⬜ يُنشأ |
| Parity Ratio | `G-PARITY` | OpenAPI ↔ Backend parity ≥ 0.9 | `scripts/check-routes-parity.ts` | ✅ موجود |
| No Secrets | `G-NO-SECRETS` | لا secrets في الكود | `scripts/guard_secrets.mjs` | ✅ موجود |
| Repo Structure | `G-REPO-STRUCT` | بنية المستودع تطابق Target | `guards/META_GUARDS/guard-repo-structure.ts` | ⬜ يُنشأ |

### 3.4 قيم الحُرّاس المستهدفة

| الحارس | القيمة المطلوبة | الحالة الحالية |
|--------|----------------|----------------|
| G-LEDGER-INVARIANTS | PASS | ⬜ |
| G-IDEMPOTENCY | PASS | ⬜ |
| G-WEBHOOK-HMAC≤300s | PASS | ⬜ |
| G-STEPUP-GUARD | PASS | ⬜ |
| G-PRIVACY-EXPORT | PASS | ⬜ |
| G-TRACE | = 1.0 (100%) | ⬜ |
| G-PARITY | ≥ 0.90 (90%) | ⬜ |
| G-NO-SECRETS | PASS | ⬜ |
| G-REPO-STRUCT | PASS | ⬜ |

---

## 4. المراحل التنفيذية

### Phase 0 — تثبيت خط الأساس (Baseline & Scan)

#### 4.0.1 الهدف
توثيق حالة المستودع قبل أي تعديل، وضمان أن كل الحُرّاس الأساسية تعمل.

#### 4.0.2 الأوامر

```powershell
# التأكد من الفرع
git status
git branch

# تشغيل الفحص
pwsh -ExecutionPolicy Bypass -File .\scripts\vv01-orchestrator.ps1 -Mode Scan
pwsh -ExecutionPolicy Bypass -File .\scripts\vv01-orchestrator.ps1 -Mode Guards

# بناء SSoT مبدئي
pwsh -ExecutionPolicy Bypass -File .\scripts\final-build-ssot-closeout.ps1 -SkipRepair
```

#### 4.0.3 قائمة المراجعة

| # | المهمة | الأمر/الملف | الحالة |
|---|--------|-------------|--------|
| 0.1 | التأكد من الفرع الصحيح | `git branch` | ⬜ |
| 0.2 | تشغيل Scan mode | `vv01-orchestrator.ps1 -Mode Scan` | ⬜ |
| 0.3 | تشغيل Guards mode | `vv01-orchestrator.ps1 -Mode Guards` | ⬜ |
| 0.4 | تشغيل final-build مبدئي | `final-build-ssot-closeout.ps1 -SkipRepair` | ⬜ |
| 0.5 | التأكد من عدم وجود فشل قاتل في Guards | تقرير الخرج | ⬜ |

#### 4.0.4 Gate الانتقال

- [ ] لا يوجد فشل قاتل في Guards
- [ ] `artifacts/final-build/SCREENS_CATALOG.csv` موجود
- [ ] `artifacts/final-build/TRACEABILITY.csv` موجود
- [ ] `artifacts/final-build/RUNTIME_VARS_CATALOG.csv` موجود

---

### Phase 1 — جرد شامل وإنشاء MERGE_PLAN

#### 4.1.1 الهدف
الحصول على صورة كاملة لكل الملفات داخل المستودع، وبناء خطة دمج/نقل ذكية.

#### 4.1.2 الأوامر

```powershell
# تشغيل سكربت الجرد
pwsh -ExecutionPolicy Bypass -File .\scripts\vv01-collect-and-plan.ps1
```

#### 4.1.3 قائمة المراجعة

| # | المهمة | الملف الناتج | الحالة |
|---|--------|-------------|--------|
| 1.1 | تشغيل سكربت الجرد | `vv01-collect-and-plan.ps1` | ⬜ |
| 1.2 | التحقق من INVENTORY_FULL.csv | `_MERGE_OUTPUT/INVENTORY_FULL.csv` | ⬜ |
| 1.3 | التحقق من DUPLICATES.csv | `_MERGE_OUTPUT/DUPLICATES.csv` | ⬜ |
| 1.4 | التحقق من MASTER_CANDIDATES.csv | `_MERGE_OUTPUT/MASTER_CANDIDATES.csv` | ⬜ |
| 1.5 | التحقق من LEGACY_CANDIDATES.csv | `_MERGE_OUTPUT/LEGACY_CANDIDATES.csv` | ⬜ |
| 1.6 | التحقق من MERGE_PLAN.csv | `_MERGE_OUTPUT/MERGE_PLAN.csv` | ⬜ |

#### 4.1.4 أعمدة MERGE_PLAN.csv

| العمود | الوصف | القيم الممكنة |
|--------|-------|---------------|
| `Path` | مسار الملف | مسار نسبي |
| `Category` | تصنيف الملف | code/docs/report/contract/runtime/artifact/legacy_candidate |
| `SourceZone` | المنطقة المصدر | apps/web/services/dashboards/oas/runtime/traces/… |
| `HeuristicsScore` | درجة الأهمية | 0–100 |
| `SuggestedAction` | الإجراء المقترح | Keep/CandidateMove/CandidateLegacy/Ignore |
| `TargetRoot` | المجلد المستهدف | apps/web/services/contracts/legacy/… |
| `TargetSubPath` | المسار الفرعي | مسار نسبي |

#### 4.1.5 Gate الانتقال

- [ ] وجود `INVENTORY_FULL.csv` و `MERGE_PLAN.csv`
- [ ] لا يوجد Action = Delete
- [ ] `MASTER_CANDIDATES.csv` يحدد كل نسخ Master_*

---

### Phase 2 — توحيد SSoT الأفقي

#### 4.2.1 الهدف
وجود ملف واحد واضح لكل من: Master_OpenAPI, Master_SCREENS_CATALOG, Master_TRACEABILITY, Master_RUNTIME_VARS_CATALOG.

#### 4.2.2 الأوامر

```powershell
# OpenAPI Parity
pnpm run build:openapi
pnpm run check:parity

# SSOT Closeout
pwsh -ExecutionPolicy Bypass -File .\scripts\final-build-ssot-closeout.ps1
```

#### 4.2.3 قائمة المراجعة - OpenAPI

| # | المهمة | الحالة |
|---|--------|--------|
| 2.1 | اعتماد `contracts/master/Master_OpenAPI.yaml` كنسخة موحدة | ⬜ |
| 2.2 | نقل/نسخ Master_OpenAPI إلى الموقع الجديد | ⬜ |
| 2.3 | تشغيل `pnpm run build:openapi` | ⬜ |
| 2.4 | تشغيل `pnpm run check:parity` | ⬜ |
| 2.5 | التأكد من عدم وجود Duplicate operationId | ⬜ |
| 2.6 | التأكد من عدم وجود Operation يتيم | ⬜ |

#### 4.2.4 قائمة المراجعة - SCREENS

| # | المهمة | الحالة |
|---|--------|--------|
| 2.7 | تشغيل final-build-ssot-closeout | ⬜ |
| 2.8 | اعتماد `contracts/ui/Master_SCREENS_CATALOG.csv` | ⬜ |
| 2.9 | التأكد من تغطية كل الأسطح | ⬜ |

#### 4.2.5 قائمة المراجعة - TRACEABILITY

| # | المهمة | الحالة |
|---|--------|--------|
| 2.10 | اعتماد `contracts/trace/Master_TRACEABILITY.csv` | ⬜ |
| 2.11 | إنتاج `reports/SSOT_DELTA_TRACE.csv` | ⬜ |
| 2.12 | معالجة العمليات بلا trace | ⬜ |
| 2.13 | معالجة trace بلا عمليات | ⬜ |

#### 4.2.6 قائمة المراجعة - RUNTIME_VARS

| # | المهمة | الحالة |
|---|--------|--------|
| 2.14 | اعتماد `contracts/runtime/Master_RUNTIME_VARS_CATALOG.json` | ⬜ |
| 2.15 | التأكد من عدم وجود Vars مكررة | ⬜ |
| 2.16 | التأكد من وجود Vars الحُرّاس والأمن والمالية | ⬜ |

#### 4.2.7 Gate الانتقال

- [ ] `final-build-ssot-closeout` ينجح بالكامل
- [ ] `SSOT_DELTA_TRACE.csv` لا يحتوي حالات غير مبرّرة

---

### Wave L — تجميع ونقل Legacy

#### 4.L.1 الهدف
إخراج كل ملفات backup/old/temp/… من الكود الحي، وتجميعها تحت `legacy/`.

#### 4.L.2 الأوامر

```powershell
# Dry-run أولاً
pwsh -ExecutionPolicy Bypass -File .\scripts\vv01-legacy-consolidate.ps1

# بعد الاطمئنان - تنفيذ فعلي
pwsh -ExecutionPolicy Bypass -File .\scripts\vv01-legacy-consolidate.ps1 -Apply
```

#### 4.L.3 قائمة المراجعة

| # | المهمة | الحالة |
|---|--------|--------|
| L.1 | تشغيل Dry-run | ⬜ |
| L.2 | مراجعة `_MERGE_OUTPUT/LEGACY_MIGRATION_PLAN.csv` | ⬜ |
| L.3 | تشغيل -Apply | ⬜ |
| L.4 | التأكد من نقل كل `{backup,backups,TempProject,old}` | ⬜ |
| L.5 | التأكد من نقل كل `*.backup*`, `*.bak*`, `*.old*` | ⬜ |
| L.6 | تشغيل `guard-legacy-dirs.ps1` | ⬜ |

#### 4.L.4 Gate

- [ ] لا يوجد ملف backup/bak/old/temp خارج `legacy/`
- [ ] حارس `guard-legacy-dirs` يمر بدون ملاحظات

---

### Phase 3 — تصالح خدمة بخدمة (Service-by-Service)

#### 4.3.1 الهدف
ربط كامل 1:1 بين: الخدمات ↔ OpenAPI ↔ TRACEABILITY ↔ Controllers/Routes.

#### 4.3.2 لكل خدمة - التحقق من:

| # | المعيار | DSH | WLT | KNZ | AMN | ARB | SND | ESF | MRF | KWD | FIN | HR |
|---|---------|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| 3.1 | Operations في Master_OpenAPI | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 3.2 | سطر في Master_TRACEABILITY | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 3.3 | Controller/Route فعلي | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 3.4 | status مصنف (OK/INTERNAL/FUTURE) | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |

#### 4.3.3 Gate الانتقال

- [ ] Parity الإجمالي ≥ 70%
- [ ] لا توجد خدمة بلا Trace أو Controllers

---

### Phase 4 — سطح بسطح (Surface-by-Surface)

#### 4.4.1 الهدف
عدم نسيان أي Surface: Apps, Web, Dashboards.

#### 4.4.2 الأوامر

```powershell
pwsh -ExecutionPolicy Bypass -File .\scripts\vv01-orchestrator.ps1 -Mode Struct
```

#### 4.4.3 لكل Surface - التحقق من:

| # | المعيار | الحالة |
|---|---------|--------|
| 4.1 | موجود في `vv01_surfaces_catalog.csv` | ⬜ |
| 4.2 | له شاشة واحدة على الأقل في SCREENS_CATALOG | ⬜ |
| 4.3 | مرتبط بخدمة/مسارات في TRACEABILITY | ⬜ |
| 4.4 | Surface بدون UI موسوم كـ `NO_UI` | ⬜ |

#### 4.4.4 لوحات التحكم - لكل Hub:

| # | المعيار | الحالة |
|---|---------|--------|
| 4.5 | `HUB_*_SCREENS_CATALOG.csv` موجود | ⬜ |
| 4.6 | `HUB_*_TRACEABILITY.csv` موجود | ⬜ |
| 4.7 | `HUB_*_OpenAPI.yaml` أو ما يقابله | ⬜ |

#### 4.4.5 Gate الانتقال

- [ ] `vv01_surfaces_catalog.csv` يغطي كل الأسطح
- [ ] حارس Surfaces ↔ Screens يمر
- [ ] `verify_dashboards_completeness.py` يمر

---

### Phase 5 — تنفيذ MERGE_PLAN

#### 4.5.1 الهدف
تنفيذ خطة MERGE_PLAN فعليًا (نقل/دمج)، دون حذف خطير.

#### 4.5.2 الأوامر

```powershell
# Dry-run
pwsh -ExecutionPolicy Bypass -File .\scripts\apply-merge-plan.ps1

# Apply
pwsh -ExecutionPolicy Bypass -File .\scripts\apply-merge-plan.ps1 -Apply

# التحقق
pwsh -ExecutionPolicy Bypass -File .\scripts\vv01-orchestrator.ps1 -Mode Legacy
pwsh -ExecutionPolicy Bypass -File .\scripts\vv01-orchestrator.ps1 -Mode Guards
```

#### 4.5.3 أعمدة MERGE_PLAN.csv النهائية

| العمود | القيم المسموحة |
|--------|----------------|
| `Action` | Keep, Move, Legacy, Ignore **(لا Delete)** |
| `TargetRoot` | apps/web/services/dashboards/contracts/runtime/traces/TRACEABILITY/registry/reports/legacy/artifacts/designsystem/shared/tools |
| `TargetSubPath` | المسار النسبي داخل الـ Root |

#### 4.5.4 قائمة المراجعة

| # | المهمة | الحالة |
|---|--------|--------|
| 5.1 | ضبط Actions في MERGE_PLAN.csv | ⬜ |
| 5.2 | التأكد من عدم وجود Action = Delete | ⬜ |
| 5.3 | تشغيل Dry-run | ⬜ |
| 5.4 | مراجعة الخرج | ⬜ |
| 5.5 | تشغيل -Apply | ⬜ |
| 5.6 | تشغيل Legacy mode | ⬜ |
| 5.7 | تشغيل Guards mode | ⬜ |

#### 4.5.5 Gate الانتقال

- [ ] لا توجد ملفات legacy/backup/old/temp خارج `legacy/`
- [ ] بنية المستودع تطابق `STRUCT_REPO_TREE_TARGET.json`
- [ ] جميع الحُرّاس تمر

---

### Phase 6 — إقفال نهائي (Final Build & SSoT Closeout)

#### 4.6.1 الهدف
الحصول على نسخة «قابلة للإطلاق» من ناحية: SSoT موحّد، Guards مكتملة، Parity عالية، شجرة نظيفة.

#### 4.6.2 الأوامر

```powershell
# أوركستريتور عام
pwsh -ExecutionPolicy Bypass -File .\scripts\vv01-orchestrator.ps1 -Mode All

# بناء واختبارات
pnpm install
pnpm run lint
pnpm test
pnpm run build

# SSOT Closeout الكامل
pwsh -ExecutionPolicy Bypass -File .\scripts\final-build-ssot-closeout.ps1

# Tag
git tag v2.0.0-rc1-ssot-closed
git push origin v2.0.0-rc1-ssot-closed
```

#### 4.6.3 قائمة المراجعة

| # | المهمة | الحالة |
|---|--------|--------|
| 6.1 | تشغيل `-Mode All` | ⬜ |
| 6.2 | `pnpm install` بنجاح | ⬜ |
| 6.3 | `pnpm run lint` بدون أخطاء | ⬜ |
| 6.4 | `pnpm test` بنجاح | ⬜ |
| 6.5 | `pnpm run build` بنجاح | ⬜ |
| 6.6 | `final-build-ssot-closeout.ps1` بنجاح | ⬜ |
| 6.7 | `FINAL_SUMMARY.md` موجود | ⬜ |
| 6.8 | Parity ≥ 0.90 | ⬜ |
| 6.9 | كل الحُرّاس = PASS | ⬜ |
| 6.10 | `SSoT_GLOBAL_PATCH.json` موجود | ⬜ |
| 6.11 | `registry/SSOT_INDEX.json` محدث | ⬜ |
| 6.12 | `registry/APPROVALS_LOG.md` محدث | ⬜ |
| 6.13 | `registry/CHAT_REGISTRY.csv` محدث | ⬜ |
| 6.14 | وسم الإصدار | ⬜ |

#### 4.6.4 المخرجات المتوقعة في `artifacts/final-build/`

| الملف | الحالة |
|-------|--------|
| `SCREENS_CATALOG.csv` | ⬜ |
| `TRACEABILITY.csv` | ⬜ |
| `RUNTIME_VARS_CATALOG.csv` | ⬜ |
| `PARITY_REPORT.csv` | ⬜ |
| `SSoT_GLOBAL_PATCH.json` | ⬜ |
| `FINAL_SUMMARY.md` | ⬜ |

---

## 5. مصفوفة الخدمات الكاملة

### 5.1 الخدمات الأساسية (11 خدمة)

| الخدمة | الكود | المسار | API Prefix | الحالة | OpenAPI | TRACE | Controllers |
|--------|-------|--------|------------|--------|:-------:|:-----:|:-----------:|
| srv-dsh | `SRV-DSH-01` | `services/srv-dsh/` | `/api/dls` | active | ⬜ | ⬜ | ⬜ |
| srv-wlt | `SRV-WLT-01` | `services/srv-wlt/` | `/api/wlt` | active | ⬜ | ⬜ | ⬜ |
| srv-knz | `SRV-KNZ-01` | `services/srv-knz/` | `/api/knz` | active | ⬜ | ⬜ | ⬜ |
| srv-amn | `SRV-AMN-01` | `services/srv-amn/` | `/api/amn` | active | ⬜ | ⬜ | ⬜ |
| srv-arb | `SRV-ARB-01` | `services/srv-arb/` | `/api/arb` | active | ⬜ | ⬜ | ⬜ |
| srv-snd | `SRV-SND-01` | `services/srv-snd/` | `/api/snd` | active | ⬜ | ⬜ | ⬜ |
| srv-esf | `SRV-ESF-01` | `services/srv-esf/` | `/api/esf` | active | ⬜ | ⬜ | ⬜ |
| srv-mrf | `SRV-MRF-01` | `services/srv-mrf/` | `/api/mrf` | active | ⬜ | ⬜ | ⬜ |
| srv-kwd | `SRV-KWD-01` | `services/srv-kwd/` | `/api/kwd` | active | ⬜ | ⬜ | ⬜ |
| srv-fin | `SRV-FIN-01` | `services/srv-fin/` | `/api/fin` | reserved | ⬜ | ⬜ | ⬜ |
| srv-hr | `SRV-HR-01` | `services/srv-hr/` | `/api/hr` | reserved | ⬜ | ⬜ | ⬜ |

### 5.2 الخدمات الإضافية (3 خدمات)

| الخدمة | الكود | المسار | الحالة | الملاحظات |
|--------|-------|--------|--------|-----------|
| srv-assets | `SRV-ASSETS-01` | `services/srv-assets/` | active | إدارة الأصول |
| srv-controlplane | `SRV-CONTROLPLANE-01` | `services/srv-controlplane/` | active | Control Plane |
| srv-shared | `SRV-SHARED-01` | `services/srv-shared/` | library | مكتبة مشتركة (لا API) |

---

## 6. مصفوفة الأسطح الكاملة

### 6.1 التطبيقات (Apps) - 4 تطبيقات

| السطح | الكود | المسار | النوع | SCREENS | TRACE | الحالة |
|-------|-------|--------|-------|:-------:|:-----:|--------|
| app-user | `APP-USER-01` | `apps/app-user/` | mobile | ⬜ | ⬜ | ⬜ |
| app-partner | `APP-PARTNER-01` | `apps/app-partner/` | mobile | ⬜ | ⬜ | ⬜ |
| app-captain | `APP-CAPTAIN-01` | `apps/app-captain/` | mobile | ⬜ | ⬜ | ⬜ |
| app-field | `APP-FIELD-01` | `apps/app-field/` | mobile | ⬜ | ⬜ | ⬜ |

### 6.2 الويب (Web) - 3 مواقع

| السطح | الكود | المسار | النوع | Domain | SCREENS | TRACE | الحالة |
|-------|-------|--------|-------|--------|:-------:|:-----:|--------|
| website | `WEB-SITE-01` | `web/website/` | web | bthwani.com | ⬜ | ⬜ | ⬜ |
| webapp | `WEB-APP-01` | `web/webapp/` | web | app.bthwani.com | ⬜ | ⬜ | ⬜ |
| partner-portal | `WEB-PARTNER-01` | `web/partner-portal/` | web | partner.bthwani.com | ⬜ | ⬜ | ⬜ |

### 6.3 لوحات التحكم (Dashboards) - 11 لوحة

| اللوحة | الكود | HUB Prefix | HUB_SCREENS | HUB_TRACE | HUB_OpenAPI | الحالة |
|--------|-------|------------|:-----------:|:---------:|:-----------:|--------|
| Admin | `DASH-ADMIN-01` | `HUB_DASH_ADMIN` | ⬜ | ⬜ | ⬜ | ⬜ |
| Ops | `DASH-OPS-01` | `HUB_DASH_OPS` | ⬜ | ⬜ | ⬜ | ⬜ |
| Fin | `DASH-FIN-01` | `HUB_DASH_FIN` | ⬜ | ⬜ | ⬜ | ⬜ |
| HR | `DASH-HR-01` | `HUB_DASH_HR` | ⬜ | ⬜ | ⬜ | ⬜ |
| Partner | `DASH-PARTNER-01` | `HUB_DASH_PARTNER` | ⬜ | ⬜ | ⬜ | ⬜ |
| Fleet | `DASH-FLEET-01` | `HUB_DASH_FLEET` | ⬜ | ⬜ | ⬜ | ⬜ |
| CRM | `DASH-CRM-01` | `HUB_DASH_CRM` | ⬜ | ⬜ | ⬜ | ⬜ |
| Marketing | `DASH-MARKETING-01` | `HUB_DASH_MARKETING` | ⬜ | ⬜ | ⬜ | ⬜ |
| BI | `DASH-BI-01` | `HUB_DASH_BI` | ⬜ | ⬜ | ⬜ | ⬜ |
| SSOT | `DASH-SSOT-01` | `HUB_DASH_SSOT` | ⬜ | ⬜ | ⬜ | ⬜ |
| Security | `DASH-SECURITY-01` | `HUB_DASH_SECURITY` | ⬜ | ⬜ | ⬜ | ⬜ |

---

## 7. ملاحظات تكامل n8n

### 7.1 Contracts

| المهمة | الملف | الحالة |
|--------|-------|--------|
| إضافة OpenAPI لـ n8n | `contracts/services/integrations-n8n.openapi.yaml` | ⬜ |
| Tag في Master_OpenAPI | `n8n-integration` | ⬜ |
| Base Path | `/api/integrations/n8n` | ⬜ |

### 7.2 Runtime Vars

| المتغير | الغرض | النوع | الحالة |
|---------|-------|-------|--------|
| `VAR_N8N_BASE_URL` | Base URL لـ n8n | string | ⬜ |
| `VAR_N8N_API_KEY_SECRET_REF` | مرجع سر API Key | secret_ref | ⬜ |
| `VAR_N8N_ALLOWED_WORKFLOWS` | قائمة Workflows المسموحة | array | ⬜ |
| `VAR_N8N_WEBHOOK_HMAC_SECRET_REF` | مرجع سر HMAC | secret_ref | ⬜ |
| `VAR_N8N_TIMEOUT_MS` | Timeout بالمللي ثانية | number | ⬜ |

### 7.3 الكود

| المهمة | المسار | الحالة |
|--------|--------|--------|
| Module للتكامل في DSH | `services/srv-dsh/src/integrations/n8n/` | ⬜ |
| Client مشترك | `libs/shared/integrations/n8n-client.ts` | ⬜ |

### 7.4 لوحات التحكم

| المهمة | الموقع | الحالة |
|--------|--------|--------|
| شاشات إعداد n8n | `web/dashboards/admin/` أو `ops/` | ⬜ |
| شاشات تشغيل Workflow | `web/dashboards/` | ⬜ |
| إضافة للـ SCREENS_CATALOG | `contracts/ui/` | ⬜ |

---

## 8. السكربتات والملفات المطلوبة

### 8.1 السكربتات الأساسية

| السكربت | المسار | الغرض | الحالة |
|---------|--------|-------|--------|
| vv01-orchestrator.ps1 | `scripts/` | نقطة الدخول الرئيسية | ✅ موجود |
| vv01-collect-and-plan.ps1 | `scripts/` | جرد وإنشاء MERGE_PLAN | ✅ موجود |
| vv01-legacy-consolidate.ps1 | `scripts/` | تجميع ونقل Legacy | ✅ موجود |
| vv01-struct-surfaces.ps1 | `scripts/` | فحص بنية الأسطح | ✅ موجود |
| apply-merge-plan.ps1 | `scripts/` | تنفيذ خطة الدمج | ✅ موجود |
| final-build-ssot-closeout.ps1 | `scripts/` | بناء SSoT النهائي | ✅ موجود |
| check-routes-parity.ts | `scripts/` | فحص Parity | ✅ موجود |
| verify_dashboards_completeness.py | `scripts/` | فحص اكتمال Dashboards | ✅ موجود |

### 8.2 الحُرّاس

| السكربت | المسار | الغرض | الحالة |
|---------|--------|-------|--------|
| guard-idempotency.ts | `scripts/` | G-IDEMPOTENCY | ✅ موجود |
| guard-webhook-hmac.ts | `scripts/` | G-WEBHOOK-HMAC | ✅ موجود |
| guard_secrets.mjs | `scripts/` | G-NO-SECRETS | ✅ موجود |
| guard-legacy-dirs.ps1 | `scripts/` | فحص Legacy | ✅ موجود |
| guard-lock-files.ps1 | `scripts/` | فحص Lock files | ✅ موجود |
| guard-repo-structure.ts | `guards/META_GUARDS/` | G-REPO-STRUCT | ⬜ يُنشأ |

### 8.3 ملفات التكوين

| الملف | المسار | الغرض | الحالة |
|-------|--------|-------|--------|
| STRUCT_REPO_TREE_TARGET.json | `config/` | تعريف بنية المستودع المستهدفة | ✅ موجود |
| SSOT_INDEX.json | `registry/` | فهرس SSoT الرئيسي | ✅ موجود |
| GUARDS_REGISTRY.json | `registry/` | سجل الحُرّاس | ✅ موجود |

### 8.4 ملفات SSoT المطلوبة

| الملف | المسار المستهدف | المصدر الحالي | الحالة |
|-------|-----------------|---------------|--------|
| Master_OpenAPI.yaml | `contracts/master/` | `oas/` | ⬜ يُنقل |
| Master_SCREENS_CATALOG.csv | `contracts/ui/` | `dashboards/` | ⬜ يُنشأ |
| Master_TRACEABILITY.csv | `contracts/trace/` | `dashboards/` | ⬜ يُنشأ |
| Master_RUNTIME_VARS_CATALOG.json | `contracts/runtime/` | `runtime/` | ⬜ يُنشأ |

---

## 9. ملخص المراحل والـ Gates

### 9.1 ملخص المراحل

| المرحلة | الاسم | المدة المتوقعة | Gate | الحالة |
|---------|-------|----------------|------|--------|
| Phase 0 | Baseline & Scan | 1-2 ساعات | Guards لا تفشل + artifacts موجودة | ⬜ |
| Phase 1 | جرد وMERGE_PLAN | 2-3 ساعات | INVENTORY + MERGE_PLAN بدون Delete | ⬜ |
| Phase 2 | توحيد SSoT | 3-4 ساعات | final-build ينجح + DELTA_TRACE مصنف | ⬜ |
| Wave L | Legacy consolidate | 1-2 ساعات | لا legacy خارج legacy/ | ⬜ |
| Phase 3 | Service-by-Service | 4-6 ساعات | Parity ≥ 70% | ⬜ |
| Phase 4 | Surface-by-Surface | 2-3 ساعات | كل الأسطح مغطاة | ⬜ |
| Phase 5 | تنفيذ MERGE_PLAN | 2-3 ساعات | البنية تطابق Target | ⬜ |
| Phase 6 | Final Closeout | 2-4 ساعات | Parity ≥ 90% + كل Guards = PASS | ⬜ |

### 9.2 ترتيب التنفيذ

```
┌──────────────────────────────────────────────────────────────────┐
│                                                                  │
│  Phase 0 ──► Phase 1 ──► Phase 2 ──► Wave L                     │
│  (Baseline)  (جرد)       (SSoT)      (Legacy)                    │
│                                                                  │
│                              ▼                                   │
│                                                                  │
│  Phase 3 ──► Phase 4 ──► Phase 5 ──► Phase 6                    │
│  (Services)  (Surfaces)  (Merge)     (Closeout)                  │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

### 9.3 الإحصائيات المستهدفة النهائية

| المقياس | القيمة المستهدفة |
|---------|------------------|
| إجمالي الخدمات | 14 خدمة |
| إجمالي الأسطح | 18 سطح (4 Apps + 3 Web + 11 Dashboards) |
| Parity Ratio | ≥ 90% |
| Trace Coverage | 100% |
| Guards Pass Rate | 100% |
| Legacy Files Outside legacy/ | 0 |
| Duplicate Master Files | 0 |

---

## 📎 ملحق: المراجع

| المرجع | المسار |
|--------|--------|
| PARITY_MASTER_PLAN.md | `parity/PARITY_MASTER_PLAN.md` |
| STRUCT_REPO_TREE_TARGET.json | `config/STRUCT_REPO_TREE_TARGET.json` |
| SSOT_INDEX.json | `registry/SSOT_INDEX.json` |
| contracts README | `contracts/README.md` |

---

> **الإصدار:** 2.0.0  
> **آخر تحديث:** 2024-11-26  
> **المُنشئ:** Cursor AI Assistant  
> **الملف:** `parity/VV01_IMPLEMENTATION_CHECKLIST.md`
