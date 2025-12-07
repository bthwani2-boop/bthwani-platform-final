# 📊 Wave 2: Full Tree Cleanup & Reconciliation - Comprehensive Analysis

**التاريخ:** 6 ديسمبر 2025  
**المرحلة:** Wave 2 - تنظيف كامل الشجرة  
**المصدر:** TODOLIST_FINAL_50_TASKS.md + todolist

---

## 🎯 الهدف

تنفيذ تنظيف شامل وتنظيم كامل لجميع الملفات والمجلدات داخل الشجرة المعتمدة، وليس فقط ملفات الماستر والعقود.

---

## 📋 التحليل الشامل - مقارنة الهيكل الفعلي مع المعتمد

### 1. المجلدات في الجذر - المقارنة

#### ✅ المجلدات المطابقة للشجرة المعتمدة:
- `apps/` ✅
- `web/` ✅
- `services/` ✅
- `src/` ✅
- `libs/` ✅
- `contracts/` ✅
- `runtime/` ✅
- `TRACEABILITY/` ✅
- `traces/` ✅
- `dashboards/` ✅
- `immutable/` ✅
- `registry/` ✅
- `artifacts/` ✅
- `reports/` ✅
- `scripts/` ✅
- `config/` ✅
- `docs/` ✅
- `security/` ✅
- `infra/` ✅
- `legacy/` ✅
- `tools/` ✅
- `n8n/` ✅

#### ⚠️ المجلدات الزائدة عن الشجرة المعتمدة:
- `agent-check/` - مجلد تجريبي (يجب نقله إلى `ToBeRemoved/` أو `legacy/`)
- `assets/` - ملفات صور مؤقتة (يجب نقله إلى `ToBeRemoved/`)
- `backups/` - يجب نقله إلى `legacy/backups/`
- `ci/` - يجب نقله إلى `config/ci/` (موجود بالفعل في config/)
- `decisions/` - يجب نقله إلى `docs/dec/`
- `ToBeRemoved/` ✅ (موجود في الشجرة)
- `docker/` - يجب نقله إلى `infra/docker/`
- `governance/` - يجب نقله إلى `docs/governance/`
- `guards/` - يجب نقله إلى `scripts/guards/` أو `tools/meta-guards/`
- `logs/` - مجلد logs (يجب إضافته إلى .gitignore أو نقله)
- `migrations/` - يجب نقله إلى `infra/migrations/`
- `ops/` - يجب نقله إلى `scripts/ops/`
- `patches/` - يجب نقله إلى `legacy/patches/`
- `release/` - يجب نقله إلى `docs/` أو `legacy/`
- `security_headers/` - يجب نقله إلى `config/security_headers/`
- `shared/` - يجب فحصه (قد يكون جزء من libs/)
- `snapshots/` - يجب نقله إلى `legacy/snapshots/`
- `test/` - يجب فحصه (قد يكون جزء من tests/)
- `test-move-destination/` - مجلد تجريبي (يجب نقله إلى `ToBeRemoved/`)
- `tests/` - يجب فحصه
- `updatedssot/` - يجب نقله إلى `legacy/updatedssot/`

#### ❌ المجلدات المفقودة من الشجرة (يجب إنشاؤها):
- لا توجد مجلدات مفقودة رئيسية

---

## 📁 تحليل تفصيلي لكل مجلد رئيسي

### 2. `apps/` - تطبيقات الموبايل

#### ✅ المطابق:
- `app-user/` ✅
- `app-partner/` ✅
- `app-captain/` ✅
- `app-field/` ✅

#### ⚠️ الملفات الزائدة:
- `apps/README.md` - يجب فحصه (قد يكون مفيد)

**الحالة:** ✅ جيد بشكل عام

---

### 3. `web/` - تطبيقات الويب

#### ✅ المطابق:
- `website/` ✅
- `webapp/` ✅
- `dashboards/` ✅

**الحالة:** ✅ جيد

---

### 4. `services/` - خدمات الخلفية

#### ✅ المطابق:
- جميع الخدمات موجودة (srv-dsh, srv-knz, srv-amn, srv-wlt, srv-arb, srv-snd, srv-esf, srv-mrf, srv-kwd, srv-fin, srv-hr)

**الحالة:** ✅ جيد

---

### 5. `contracts/` - عقود المنصة

#### ✅ المطابق:
- `master/` ✅
- `services/` ✅
- `ui/` ✅
- `trace/` ✅
- `runtime/` ✅
- `ia/` ✅

**الحالة:** ✅ جيد (تم تنظيمه في Wave 1)

---

### 6. `oas/` - المجلد القديم

#### ⚠️ يجب نقله:
- `oas/` - يجب نقله بالكامل إلى `legacy/oas/` (تم نقل محتواه إلى `contracts/` في Wave 1)

---

### 7. `registry/` - الحوكمة

#### ✅ المطابق:
- `master-ops/` ✅
- `ia/` ✅

#### ⚠️ يجب فحصه:
- يجب التأكد من وجود:
  - `SSoT_INDEX.json`
  - `CHAT_REGISTRY.csv`
  - `APPROVALS_LOG.md`
  - `GUARDS_REGISTRY.json`
  - `Master_SERVICES_CLASSIFICATION_MATRIX.json`

---

### 8. ملفات الجذر الزائدة

#### ملفات تقارير قديمة (يجب نقلها إلى `reports/` أو `legacy/reports/`):
- `COMMIT_ATTEMPT_LOG.md`
- `COMMIT_SUCCESS.md`
- `EXECUTION_COMPLETE_VERIFICATION_FINAL.md`
- `EXECUTION_COMPREHENSIVE_VERIFICATION_REPORT.md`
- `EXECUTION_FINAL_VERIFICATION_REPORT.md`
- `EXECUTION_PHASE1_COMPLETE_REPORT.md`
- `EXECUTION_PHASE1_TASK1_REPORT.md`
- `EXECUTION_PHASE1_TASK2_REPORT.md`
- `EXECUTION_PHASE2_COMPLETE_REPORT.md`
- `EXECUTION_VERIFICATION_SUMMARY.md`
- `GIT_MV_DIAGNOSTIC_REPORT.md`
- `GIT_MV_HEALTH_CHECK.txt`
- `GIT_MV_TERMINAL_HEALTH_CHECK.txt`
- `GIT_MV_TERMINAL_ROOT_CAUSE_REPORT.md`
- `health-check-2.txt`
- `health-check.txt`
- `PLATFORM_STATE.json`
- `REPO_ANALYSIS_SUMMARY_AR.md`
- `REPO_COMPREHENSIVE_ANALYSIS.json`
- `REPO_COMPREHENSIVE_ANALYSIS.md`
- `REPO_PATHS_ABSOLUTE.txt`
- `REPO_PATHS_LISTING.txt`
- `REPO_PATHS_MANIFEST.json`
- `REPO_PATHS_TRANSFER.csv`
- `REPO_PATHS_TRANSFER.json`
- `REPO_PATHS_UNIX.txt`
- `REPO_PATHS_USAGE_GUIDE.md`
- `REPO_PATHS_VERIFICATION.md`
- `REPO_PATHS_WINDOWS.txt`
- `TRACEABILITY_MIGRATION_REPORT.md`
- `WAVE2_DEEP_ANALYSIS_REPORT.md`
- `WAVE2_EXECUTION_PLAN.md`

#### ملفات تجريبية (يجب نقلها إلى `ToBeRemoved/`):
- `$scriptPath.txt`
- `AGENT_WORKSPACE_VERIFICATION.txt`
- `agent-test.txt`
- `agent-test2.txt`
- `moved-mvtest.txt`
- `test-output.txt`
- `ersbDocumentsGitHubbthwani-platform checkout -b agent-test-branch` (ملف غريب)

#### ملفات تكوين (يجب فحصها):
- `docker-compose.yml` ✅ (يجب أن يكون في `infra/docker/`)
- `docker-compose.production.yml` ✅ (يجب أن يكون في `infra/docker/`)
- `ecosystem.config.js` - يجب فحصه (PM2 config)
- `eas.json` ✅ (Expo config - في مكانه الصحيح)
- `jest.config.js` ✅ (في مكانه الصحيح)
- `mikro-orm.config.ts` ✅ (في مكانه الصحيح)
- `nest-cli.json` ✅ (في مكانه الصحيح)
- `playwright.config.ts` ✅ (في مكانه الصحيح)
- `run-git-mv-terminal-root-diag.ps1` - يجب نقله إلى `scripts/` أو `ToBeRemoved/`
- `verify-commit.ps1` - يجب نقله إلى `scripts/` أو `tools/dev-scripts/`

---

## 🎯 خطة التنفيذ (Wave 2)

### Phase 1: تنظيف الجذر (Root Cleanup)

#### Batch 1.1: نقل المجلدات الزائدة
1. نقل `backups/` → `legacy/backups/`
2. نقل `snapshots/` → `legacy/snapshots/`
3. نقل `updatedssot/` → `legacy/updatedssot/`
4. نقل `patches/` → `legacy/patches/`
5. نقل `oas/` → `legacy/oas/` (بعد التأكد من نقل كل شيء)
6. نقل `agent-check/` → `ToBeRemoved/agent-check/`
7. نقل `test-move-destination/` → `ToBeRemoved/test-move-destination/`
8. نقل `assets/` → `ToBeRemoved/assets/` (ملفات صور مؤقتة)

#### Batch 1.2: نقل المجلدات إلى مواقعها الصحيحة
1. نقل `docker/` → `infra/docker/` (دمج مع infra/docker الموجود)
2. نقل `migrations/` → `infra/migrations/` (دمج مع infra/migrations الموجود)
3. نقل `decisions/` → `docs/dec/`
4. نقل `governance/` → `docs/governance/` (دمج مع docs/governance الموجود)
5. نقل `security_headers/` → `config/security_headers/` (دمج مع config/security_headers الموجود)
6. نقل `ci/` → `config/ci/` (دمج مع config/ci الموجود)
7. نقل `ops/` → `scripts/ops/`
8. نقل `guards/` → `scripts/guards/` (أو `tools/meta-guards/` - يجب فحصه)
9. نقل `release/` → `legacy/release/` (أو `docs/release/`)

#### Batch 1.3: نقل ملفات الجذر
1. نقل جميع ملفات التقارير إلى `reports/` أو `legacy/reports/`
2. نقل الملفات التجريبية إلى `ToBeRemoved/`
3. نقل ملفات السكريبتات إلى `scripts/` أو `tools/dev-scripts/`
4. نقل `docker-compose*.yml` إلى `infra/docker/`

### Phase 2: تنظيف المجلدات الداخلية

#### Batch 2.1: تنظيف `apps/`
- فحص كل تطبيق بحثاً عن ملفات قديمة/مكررة
- نقل أي ملفات backup/tmp/old إلى `legacy/`

#### Batch 2.2: تنظيف `web/`
- فحص كل سطح ويب
- نقل أي ملفات تجريبية/قديمة إلى `legacy/`

#### Batch 2.3: تنظيف `services/`
- فحص كل خدمة
- نقل أي كود قديم/مكرر إلى `legacy/`

#### Batch 2.4: تنظيف `libs/`
- فحص المكتبات المشتركة
- تحديد ما هو codegen وما هو يدوي

#### Batch 2.5: تنظيف `scripts/`
- تنظيم السكريبتات حسب النوع
- نقل السكريبتات القديمة إلى `legacy/scripts/`

---

## 📊 ملخص الإجراءات المطلوبة

### المجلدات المطلوب نقلها:
- **إلى `legacy/`:** backups, snapshots, updatedssot, patches, oas, release
- **إلى `ToBeRemoved/`:** agent-check, test-move-destination, assets
- **إلى مواقعها الصحيحة:** docker→infra/docker, migrations→infra/migrations, decisions→docs/dec, governance→docs/governance, security_headers→config/security_headers, ci→config/ci, ops→scripts/ops, guards→scripts/guards

### الملفات المطلوب نقلها:
- **تقارير:** جميع ملفات EXECUTION_*, REPO_*, WAVE2_*, GIT_MV_*, health-check*.txt → `reports/` أو `legacy/reports/`
- **تجريبية:** agent-test*.txt, moved-mvtest.txt, test-output.txt → `ToBeRemoved/`
- **سكريبتات:** run-git-mv-*.ps1, verify-commit.ps1 → `scripts/` أو `tools/dev-scripts/`
- **Docker:** docker-compose*.yml → `infra/docker/`

---

## ✅ معايير النجاح

1. ✅ لا توجد مجلدات زائدة في الجذر (فقط المجلدات المعتمدة)
2. ✅ جميع الملفات في مواقعها الصحيحة
3. ✅ لا توجد ملفات تقارير قديمة في الجذر
4. ✅ لا توجد ملفات تجريبية في الجذر
5. ✅ الهيكل النهائي متطابق 100% مع الشجرة المعتمدة

---

**الحالة:** جاهز للتنفيذ  
**التاريخ:** 6 ديسمبر 2025

