# PHASE_5: Build System Ready - Execution Plan

**Generated:** 2025-12-11  
**Last Updated:** 2025-12-12  
**Mode:** FAST ANALYZE → SAFE APPLY (Human-Approved) + PREPARE ONLY  
**Status:** ✅ **VERSION CONSISTENCY COMPLETE** + ✅ **WEB MODE DEPENDENCIES COMPLETE** - Ready for Build Execution

---

## 📋 Phase Overview

### Current Phase (from PROJECT_PHASES.json)

- **currentPhase:** `PHASE_0` (Bootstrap Orchestrator Files)
- **Status:** IN_PROGRESS
- **Last Updated:** 2025-12-10T19:05:07.4871286+03:00

### Requested Phase: PHASE_5

#### Phase Identification

- **phaseId:** `PHASE_5`
- **phaseName:** `Build System Ready`
- **phaseNameArabic:** `جاهزية نظام البناء`
- **phaseFamily:** `Family C: Build System & UI/UX Consistency`

#### Phase Description

Ensure complete build system stability and reproducibility across all platforms (Mobile Apps, Web Apps, Dashboards, Backend Services).

**📱 Mobile Development Workflow Strategy - سياسة بيئة التطوير للموبايل:**

اعتمد سياسة دائمة للتعامل مع تطبيقات الموبايل في منصة بثواني بحيث تكون بيئة التطوير اليومية الافتراضية لجميع التطبيقات الأربع (app-user, app-partner, app-captain, app-field) هي: تشغيل التطبيق عبر `expo start` مع استخدام Expo Go على جهاز فعلي، وربطه بأداة `scrcpy` لعرض شاشة الجهاز والتحكم بها من الكمبيوتر محليًا (مع السماح باستخدام `expo start --web` للشاشات التي تدعم React Native Web فقط بهدف التعديل السريع)، على أن تلتزم جميع مهام وسكربتات الأوركسترا الخاصة بالتطبيقات بالتوزيع المرحلي المعرّف في خطة `BTHWANI_ANALYSIS_AND_EXECUTION_PLAN` للتطبيقات عبر المراحل PHASE_1–4 (جرد الواقع والـ SSOT)، و PHASE_5 (جاهزية نظام البناء)، و PHASE_6 (تناسق الـ UI/UX)، و PHASE_7–8 (الربط بين الطبقات والتكافؤ)، و PHASE_9 (خط الأساس للاختبارات)، و PHASE_10–11 (التطبيق المتحكَّم)، و PHASE_12–13 (الحوكمة الكاملة والتحقق الحي)، مع اعتبار ملف `PHASE_5_COMPLETE_EXECUTION_PLAN` المرجع التنفيذي الوحيد لنظام البناء بحيث يتم تشغيل أوامر `expo prebuild` و `eas build --local` للتطبيقات فقط كنقاط تحقق (Checkpoints) واضحة ومحددة (نهاية الـ Waves الرئيسية، وقبل أي Demo لأصحاب المصلحة، وقبل أي Merge إلى الفروع المحمية، وقبل أي إصدار داخلي)، وبما يضمن في كل نقطة تحقق أن جميع معايير القبول الرقمية في PHASE_5 محقَّقة بالكامل (نجاح البناء لجميع التطبيقات، عدم وجود أخطاء حرجة، التزام أحجام الحزم Bundle Size بالحدود المعتمدة، فعالية Tree Shaking بنسبة ≥ 90%، قابلية إعادة إنتاج البناء 100% بنفس الأوامر، وصفر تعارضات حرجة في الاعتمادات)، مع توليد وتحديث تقارير JSON و Markdown في `registry/orchestrator/reports` كما هو موصوف في خطة PHASE_5، بحيث يُمنع من الآن فصاعدًا تجاهل أو نسيان أي خطوة مرتبطة بالتطبيقات من مرحلة الجرد والـ SSOT وحتى التصميم والربط والاختبارات والإطلاق، ولا تُعتبر أي مهمة أو أمر متعلق بالتطبيقات مكتملًا إلا إذا مرّ عبر هذا التسلسل المرحلي ومعايير التحقق الرقمية المذكورة حرفيًا.

#### Objectives

1. Validate all Expo mobile apps run successfully in Daily Development Mode (`expo start` with Expo Go + scrcpy)
2. Validate all Expo mobile apps build successfully at Checkpoints (`expo prebuild`, `eas build --local`)
3. Validate all Next.js web apps build successfully (`pnpm build`)
4. Validate all NestJS backend services build successfully (`pnpm build`)
5. Verify bundle size within acceptable limits for all frontend apps
6. Verify tree shaking working correctly for all frontend apps
7. Confirm build reproducibility = 100% (same command → same output)
8. Ensure zero critical build dependency conflicts
9. Complete build system audit report with checkpoint context

#### Scope

**In Scope:**

- Mobile Apps (Expo/React Native): `apps/app-user`, `apps/app-partner`, `apps/app-captain`, `apps/app-field`
- Web Apps (Next.js): `web/dashboards`, `web/webapp`, `web/website`
- Backend Services (NestJS): All `services/srv-*` directories (15 services)
- Build configurations: EAS, Metro, Next.js, NestJS, Webpack
- Bundle size analysis
- Tree shaking verification
- Build reproducibility testing
- Dependency conflict detection

**Repository Structure Compliance:**

- ✅ All operations executed within approved directory structure (per `config/STRUCT_REPO_TREE_TARGET.json`)
- ✅ `expo prebuild` generates `android/` and `ios/` folders inside each app directory: `apps/app-*/android/`, `apps/app-*/ios/`
- ✅ `eas build --local` artifacts created within app directories or EAS-managed locations (documented)
- ✅ All build artifacts remain within their respective app/service directories
- ✅ Reports generated in `registry/orchestrator/reports/` (approved location)
- ✅ NO files created outside approved tree structure

**Out of Scope:**

- Runtime deployment (Docker, Kubernetes)
- CI/CD pipeline configuration (GitHub Actions)
- Test execution (covered in PHASE_9)
- UI/UX consistency (covered in PHASE_6)
- Code quality metrics (covered in PHASE_4)

#### Acceptance Criteria

**Daily Development Mode (Default - Required for all apps):**

1. ✅ All Expo apps: `expo start` runs successfully (4/4 = 100%)
2. ✅ All Expo apps: Expo Go connection works on physical devices (4/4 = 100%)
3. ✅ scrcpy integration functional for screen mirroring
4. ✅ `expo start --web` works for supported React Native Web screens

**Checkpoint Build Mode (At Checkpoints Only):**
5. ✅ All Expo apps: `expo prebuild` succeeds without fatal errors (4/4 = 100%)
6. ✅ All Expo apps: `eas build --local` succeeds at least once per checkpoint
7. ✅ All web apps: `pnpm build` succeeds without errors (3/3 = 100%)
8. ✅ All services: `pnpm build` succeeds in each `srv-*` directory (15/15 = 100%)
9. ✅ Zero critical build dependency conflicts (0 conflicts)
10. ✅ Bundle size within acceptable limits (100% compliance)
11. ✅ Tree shaking working correctly (≥90% effectiveness verified via bundle analysis)
12. ✅ Build reproducibility = 100% (same command → same output hash)

**Checkpoint Triggers (When to run Checkpoint Build Mode):**

- ✅ End of Wave completion (Wave 1.1, 1.2, 1.3, etc.)
- ✅ Before stakeholder demo
- ✅ Before merge to protected branches (main, develop, release/*)
- ✅ Before internal release

#### Key Metrics

**Daily Development Mode Metrics:**

- **Mobile Apps Dev Mode Success Rate:** 4/4 (100%) - `expo start` runs successfully
- **Expo Go Connection Success Rate:** 4/4 (100%) - All apps connect to physical devices
- **scrcpy Integration:** Functional for all apps
- **Web Mode Support:** Available for React Native Web screens

**Checkpoint Build Mode Metrics:**

- **Mobile Apps Build Success Rate:** 4/4 (100%) - At checkpoints only
- **Web Apps Build Success Rate:** 3/3 (100%)
- **Backend Services Build Success Rate:** 15/15 (100%)
- **Build Reproducibility:** 100% (all builds produce identical output)
- **Bundle Size Compliance:** 100% (all apps within limits)
- **Tree Shaking Effectiveness:** ≥90% (dead code elimination verified)
- **Dependency Conflicts:** 0 critical conflicts
- **Checkpoint Build Frequency:** Documented per Wave/Milestone

#### Related Services

- All 15 backend services: `srv-dsh`, `srv-knz`, `srv-amn`, `srv-wlt`, `srv-arb`, `srv-snd`, `srv-esf`, `srv-mrf`, `srv-kwd`, `srv-fin`, `srv-hr`, `srv-assets`, `srv-controlplane`, `srv-shared`, plus `src/modules/*`

#### Related Surfaces

- **Mobile Apps:** `app-user`, `app-partner`, `app-captain`, `app-field`
- **Web Apps:** `web/dashboards`, `web/webapp`, `web/website`

#### Dependencies

- **Prerequisites:**
  - PHASE_0: Bootstrap Orchestrator Files (IN_PROGRESS)
  - PHASE_1: Reality Scan (IN_PROGRESS)
  - PHASE_2: Orchestrator Stability (PENDING)
  - PHASE_3: SSOT Inventory Bootstrap (PENDING)
  - PHASE_4: SSOT Quality Lock (PENDING)
- **Blocks:** PHASE_6 (UI/UX Design Consistency)

---

## 🔍 Deep Analysis for PHASE_5

### Evidence Found

#### 1. Repository Structure Evidence

- **Mobile Apps:** 4 apps confirmed in `apps/` directory:
  - `apps/app-user/` - Has `package.json`, `metro.config.js`, `eas.json`, `tsconfig.json`
  - `apps/app-partner/` - Has `package.json`, `metro.config.js`, `tsconfig.json`
  - `apps/app-captain/` - Has `package.json`, `metro.config.js`, `tsconfig.json`
  - `apps/app-field/` - Has `package.json`, `metro.config.js`, `tsconfig.json`
- **Web Apps:** 3 apps confirmed in `web/` directory:
  - `web/dashboards/` - Has `package.json`, `next.config.js`, `tsconfig.json`
  - `web/webapp/` - Has `package.json`, `next.config.js`, `tsconfig.json`
  - `web/website/` - Has `package.json`, `next.config.js`, `tsconfig.json`
- **Backend Services:** 15 services confirmed in `services/` directory:
  - All `srv-*` directories have `package.json`, `tsconfig.json`, `src/app.module.ts`

#### 2. Build Configuration Evidence

- **EAS Configuration:** `apps/app-user/eas.json` exists
- **Metro Configuration:** All 4 mobile apps have `metro.config.js`
- **Next.js Configuration:** All 3 web apps have `next.config.js`
- **TypeScript Configuration:** All apps/services have `tsconfig.json`
- **Package Files:** All apps/services have `package.json`

#### 3. Existing Build Scripts

- **Found:** `scripts/comprehensive-build-verification.ps1` - Comprehensive build verification script exists
- **Status:** Script exists but may need updates for PHASE_5 requirements

#### 4. PDDR Evidence

- **Latest PDDR:** `registry/diagnostics/PDDR_REPORT_PDDR-20251210-172150-daba397f.md`
- **Status:** BROKEN (53.16/100)
- **Build System Coverage:** NOT EXPLICITLY COVERED in current PDDR
- **Gap:** No dedicated build system section in PDDR

### Gaps Identified

#### 1. Missing Build System Reports

- ❌ `registry/orchestrator/reports/build-system-audit.json` - **NOT FOUND**
- ❌ `registry/orchestrator/reports/phase-5-task-5.1-mobile-builds.json` - **NOT FOUND**
- ❌ `registry/orchestrator/reports/phase-5-task-5.2-web-builds.json` - **NOT FOUND**
- ❌ `registry/orchestrator/reports/phase-5-task-5.3-backend-builds.json` - **NOT FOUND**
- ❌ `registry/orchestrator/reports/phase-5-task-5.4-reproducibility.json` - **NOT FOUND**

#### 2. Missing Build Validation Scripts

- ❌ `scripts/orchestrator/phases/phase-5/phase-5-analysis.ps1` - **NOT FOUND**
- ❌ `scripts/orchestrator/phases/phase-5/phase-5-mobile-builds.ps1` - **NOT FOUND**
- ❌ `scripts/orchestrator/phases/phase-5/phase-5-web-builds.ps1` - **NOT FOUND**
- ❌ `scripts/orchestrator/phases/phase-5/phase-5-backend-builds.ps1` - **NOT FOUND**
- ❌ `scripts/orchestrator/phases/phase-5/phase-5-reproducibility.ps1` - **NOT FOUND**

#### 3. Missing Build System Components

- ❌ `BuildSystemValidator` - **NOT IMPLEMENTED**
- ❌ `BundleSizeAuditor` - **NOT IMPLEMENTED**
- ❌ `TreeShakingVerifier` - **NOT IMPLEMENTED**
- ❌ `DependencyBuildScanner` - **NOT IMPLEMENTED**

#### 4. Version Consistency Status

- ✅ **Version Audit Complete:** All 29 package.json files scanned
- ✅ **Dependency Parity:** PASSED (0 blockers)
- ✅ **Baseline Unified:** 14 packages in `pnpm.overrides`
- ✅ **Apps Fixed:** 4 apps updated (React, React Native, Axios, Expo Web)
- ✅ **Services Fixed:** 11 services updated (TypeScript)
- ⚠️ **NestJS/MikroORM in Services:** Will be enforced via `pnpm.overrides` automatically

#### 5. Web Mode Dependencies Status

- ✅ **Web Dependencies Complete:** 40+ packages installed for Expo Web support
- ✅ **React Navigation:** All core dependencies installed (@react-navigation/core, @react-navigation/routers, @react-navigation/elements, etc.)
- ✅ **React Native Web:** All dependencies installed (fbjs, styleq, postcss-value-parser, etc.)
- ✅ **Expo Web:** All dependencies installed (expo-keep-awake, expo-modules-core, expo-constants)
- ✅ **Sub-dependencies:** All color, query-string, css-in-js-utils, merge-options dependencies installed
- ✅ **Webpack Config:** `apps/app-user/webpack.config.js` created with workspace aliases
- ✅ **Workspace Packages:** pnpm-workspace.yaml updated, tsconfig.json paths fixed
- ✅ **Babel Transpilation:** Configured for workspace packages TypeScript files

#### 6. Build Status

- **Mobile Apps Daily Dev Mode:** READY - `expo start` configured, Web mode dependencies installed
- **Mobile Apps Checkpoint Build:** PENDING - Needs checkpoint execution
- **Web Apps Build Status:** UNKNOWN - Needs verification
- **Backend Services Build Status:** UNKNOWN - Needs verification
- **Bundle Sizes:** UNKNOWN - Needs measurement
- **Tree Shaking Status:** UNKNOWN - Needs verification
- **Build Reproducibility:** UNKNOWN - Needs testing

#### 7. Build Configuration Validation Status

- **EAS Config Validation:** NOT VERIFIED for all 4 apps
- **Metro Config Validation:** ✅ Verified for all 4 apps (metro.config.js exists)
- **Webpack Config:** ✅ Created for app-user (webpack.config.js with workspace aliases)
- **Next.js Config Validation:** NOT VERIFIED for all 3 apps
- **NestJS Build Config:** NOT VERIFIED for all 15 services

### Risks

#### 1. High Risk

- **Build Failures:** Unknown if any apps/services currently fail to build
- **Dependency Conflicts:** Unknown if there are critical dependency conflicts
- **Bundle Size Bloat:** Unknown if bundle sizes are within acceptable limits

#### 2. Medium Risk

- **Tree Shaking Ineffective:** May have dead code in bundles
- **Build Reproducibility Issues:** Builds may not be reproducible
- **Configuration Drift:** Build configs may have drifted from standards

#### 3. Low Risk

- **Missing Documentation:** Build instructions may be incomplete
- **Inconsistent Build Tools:** Different versions of build tools across apps

### Constraints

#### 1. Technical Constraints

- **EAS Build:** Requires EAS CLI and account setup for local builds
- **Metro Bundler:** Requires Node.js and npm/pnpm
- **Next.js Build:** Requires Node.js 18+ and pnpm
- **NestJS Build:** Requires TypeScript and Node.js

#### 2. Time Constraints

- **Build Time:** Full build verification may take significant time (hours)
- **Reproducibility Testing:** Requires multiple build runs

#### 3. Resource Constraints

- **Disk Space:** Build artifacts may require significant disk space
- **Network:** EAS builds may require network connectivity

---

## 📱 Mobile Development Workflow Strategy - سياسة بيئة التطوير للموبايل

### Daily Development Mode (الوضع الافتراضي الدائم)

**بيئة التطوير اليومية الافتراضية لجميع التطبيقات الأربع:**

- `app-user`, `app-partner`, `app-captain`, `app-field`

**الأدوات والعمليات:**

1. **تشغيل التطبيق:** `expo start` (أو `pnpm start` / `npm start`)
2. **عرض على الجهاز:** استخدام Expo Go على جهاز فعلي
3. **عرض على الكمبيوتر:** ربط الجهاز بأداة `scrcpy` لعرض شاشة الجهاز والتحكم بها من الكمبيوتر محليًا
4. **تطوير الويب (عند الحاجة):** `expo start --web` للشاشات التي تدعم React Native Web فقط بهدف التعديل السريع

**متى نستخدم Daily Development Mode:**

- ✅ التطوير اليومي العادي
- ✅ تعديل الشاشات (Screens)
- ✅ تعديل المسارات (Navigation)
- ✅ تعديل العمليات (Operations)
- ✅ تعديل التنسيقات (Styling/Layout)
- ✅ اختبار التكامل مع APIs
- ✅ تعديل State Management
- ✅ تطوير UI/UX

**التحقق المطلوب:**

- ✅ `expo start` runs successfully for all 4 apps (4/4 = 100%)
- ✅ Expo Go connection works on physical devices (4/4 = 100%)
- ✅ scrcpy integration functional for screen mirroring
- ✅ `expo start --web` works for supported React Native Web screens

### Checkpoint Build Mode (وضع البناء الثقيل - فقط عند نقاط التحقق)

**الأوامر:**

- `expo prebuild` - تهيئة Native projects
- `eas build --local` - بناء APK/AAB/IPA محليًا

**متى نستخدم Checkpoint Build Mode:**

**نقاط التحقق المحددة (Checkpoints):**

1. ✅ **نهاية Waves الرئيسية** (End of Wave completion)
2. ✅ **قبل أي Demo لأصحاب المصلحة** (Before stakeholder demo)
3. ✅ **قبل أي Merge إلى الفروع المحمية** (Before merge to protected branches: main, develop, release/*)
4. ✅ **قبل أي إصدار داخلي** (Before internal release)

**معايير التحقق الرقمية المطلوبة في كل Checkpoint:**

- ✅ نجاح البناء لجميع التطبيقات (4/4 = 100%)
- ✅ عدم وجود أخطاء حرجة (0 critical errors)
- ✅ التزام أحجام الحزم Bundle Size بالحدود المعتمدة (100% compliance)
- ✅ فعالية Tree Shaking بنسبة ≥ 90%
- ✅ قابلية إعادة إنتاج البناء 100% بنفس الأوامر (Build Reproducibility = 100%)
- ✅ صفر تعارضات حرجة في الاعتمادات (0 critical dependency conflicts)

**التوثيق المطلوب:**

- ✅ Checkpoint build reports exist with context in `registry/orchestrator/reports/`
- ✅ Checkpoint trigger reason documented
- ✅ All numeric verification criteria met
- ✅ JSON and Markdown reports generated and updated

### Phase Distribution Strategy - التوزيع المرحلي عبر المراحل

**جميع مهام وسكربتات الأوركسترا الخاصة بالتطبيقات تلتزم بالتوزيع المرحلي:**

| Phase | Focus | Mobile Apps Coverage |
|-------|-------|------------------|
| **PHASE_1-4** | الجرد والـ SSOT | جرد جميع الشاشات، المسارات، العمليات، التنسيقات |
| **PHASE_5** | جاهزية نظام البناء | التحقق من `expo prebuild` و `eas build --local` عند Checkpoints |
| **PHASE_6** | تناسق الـ UI/UX | توحيد Design System عبر جميع التطبيقات |
| **PHASE_7-8** | الربط بين الطبقات والتكافؤ | ربط Mobile Apps مع Backend APIs و Web Apps |
| **PHASE_9** | خط الأساس للاختبارات | Test Coverage Baseline لجميع التطبيقات |
| **PHASE_10-11** | التطبيق المتحكّم | Controlled Apply للهيكل والمنطق |
| **PHASE_12-13** | الحوكمة الكاملة والتحقق الحي | Full Governance و Live Verification |

**ملف `PHASE_5_COMPLETE_EXECUTION_PLAN.md` هو المرجع التنفيذي الوحيد لنظام البناء.**

### Zero Ignoring Policy - سياسة عدم التجاهل

**من الآن فصاعدًا:**

- ❌ **يُمنع** تجاهل أو نسيان أي خطوة مرتبطة بالتطبيقات
- ❌ **يُمنع** تخطي أي مرحلة من مراحل الجرد والـ SSOT
- ❌ **يُمنع** اعتبار أي مهمة مكتملة إلا إذا مرّت عبر التسلسل المرحلي
- ❌ **يُمنع** اعتبار أي أمر متعلق بالتطبيقات مكتملًا إلا إذا حقق معايير التحقق الرقمية حرفيًا

---

## 🏗️ Execution Plan – Pillars → Waves → Batches → Tasks → Micro-Tasks

### Pillar 1: Mobile Apps Build Validation (Expo)

العمود 1: التحقق من بناء التطبيقات المحمولة

#### Wave 1.1: Mobile Apps Discovery & Inventory

الموجة 1.1: اكتشاف وجرد التطبيقات المحمولة

##### Batch 1.1.1: Mobile Apps Structure Analysis

الدفعة 1.1.1: تحليل بنية التطبيقات المحمولة

**Task 1.1.1.1:** Discover all Expo mobile apps

- **Micro-Task 1.1.1.1.1:** Scan `apps/` directory for all subdirectories
  - **Path:** `apps/`
  - **Action:** Directory scan
  - **Output:** List of app directories
  - **Verification:** 4 apps found: `app-user`, `app-partner`, `app-captain`, `app-field`
- **Micro-Task 1.1.1.1.2:** Verify each app has `package.json`
  - **Paths:** `apps/app-user/package.json`, `apps/app-partner/package.json`, `apps/app-captain/package.json`, `apps/app-field/package.json`
  - **Action:** File existence check
  - **Output:** Boolean flags per app
  - **Verification:** All 4 apps have `package.json`
- **Micro-Task 1.1.1.1.3:** Verify each app has `metro.config.js`
  - **Paths:** `apps/*/metro.config.js`
  - **Action:** File existence check
  - **Output:** Boolean flags per app
  - **Verification:** All 4 apps have `metro.config.js`
- **Micro-Task 1.1.1.1.4:** Verify each app has `tsconfig.json`
  - **Paths:** `apps/*/tsconfig.json`
  - **Action:** File existence check
  - **Output:** Boolean flags per app
  - **Verification:** All 4 apps have `tsconfig.json`

**Task 1.1.1.2:** Validate EAS configuration

- **Micro-Task 1.1.1.2.1:** Check for `eas.json` in each app
  - **Paths:** `apps/*/eas.json`
  - **Action:** File existence check
  - **Output:** List of apps with/without EAS config
  - **Verification:** At least `app-user` has `eas.json` (others may not)
- **Micro-Task 1.1.1.2.2:** Validate `eas.json` schema (if exists)
  - **Paths:** `apps/*/eas.json`
  - **Action:** JSON schema validation
  - **Output:** Validation results per app
  - **Verification:** All existing `eas.json` files are valid JSON

**Task 1.1.1.3:** Validate Metro configuration

- **Micro-Task 1.1.1.3.1:** Read and parse `metro.config.js` for each app
  - **Paths:** `apps/*/metro.config.js`
  - **Action:** File read and parse
  - **Output:** Metro config objects per app
  - **Verification:** All 4 configs are valid JavaScript/TypeScript
- **Micro-Task 1.1.1.3.2:** Check Metro config for required settings
  - **Paths:** `apps/*/metro.config.js`
  - **Action:** Config validation
  - **Output:** Validation report per app
  - **Verification:** All configs have required Metro settings

#### Wave 1.2: Mobile Apps Daily Development Mode Validation

الموجة 1.2: التحقق من وضع التطوير اليومي

**Note:** This wave validates Daily Development Mode (default mode). Checkpoint Build Mode (expo prebuild, eas build --local) is executed only at checkpoints as defined in Wave 1.3.

##### Batch 1.2.1: Expo Start Validation

الدفعة 1.2.1: التحقق من Expo Start

**Task 1.2.1.1:** Execute `expo start` for each app (Daily Development Mode)

- **Micro-Task 1.2.1.1.1:** Run `expo start` in `apps/app-user/`
  - **Path:** `apps/app-user/`
  - **Action:** Execute `expo start` and verify Metro bundler starts
  - **Output:** Metro bundler URL, QR code, connection status
  - **Verification:** Metro bundler starts successfully, QR code generated
- **Micro-Task 1.2.1.1.2:** Run `expo start` in `apps/app-partner/`
  - **Path:** `apps/app-partner/`
  - **Action:** Execute `expo start` and verify Metro bundler starts
  - **Output:** Metro bundler URL, QR code, connection status
  - **Verification:** Metro bundler starts successfully, QR code generated
- **Micro-Task 1.2.1.1.3:** Run `expo start` in `apps/app-captain/`
  - **Path:** `apps/app-captain/`
  - **Action:** Execute `expo start` and verify Metro bundler starts
  - **Output:** Metro bundler URL, QR code, connection status
  - **Verification:** Metro bundler starts successfully, QR code generated
- **Micro-Task 1.2.1.1.4:** Run `expo start` in `apps/app-field/`
  - **Path:** `apps/app-field/`
  - **Action:** Execute `expo start` and verify Metro bundler starts
  - **Output:** Metro bundler URL, QR code, connection status
  - **Verification:** Metro bundler starts successfully, QR code generated

**Task 1.2.1.2:** Validate Expo Go connection

- **Micro-Task 1.2.1.2.1:** Test Expo Go connection for all apps
  - **Input:** Metro bundler URLs from Task 1.2.1.1
  - **Action:** Connect physical device via Expo Go app
  - **Output:** Connection status per app
  - **Verification:** All 4 apps connect successfully to physical devices

**Task 1.2.1.3:** Validate scrcpy integration

- **Micro-Task 1.2.1.3.1:** Test scrcpy screen mirroring
  - **Action:** Connect device via USB, run `scrcpy`
  - **Output:** Screen mirroring status
  - **Verification:** scrcpy displays device screen on computer

**Task 1.2.1.4:** Validate Web Mode (when applicable)

- **Micro-Task 1.2.1.4.1:** Test `expo start --web` for React Native Web screens
  - **Action:** Execute `expo start --web` for apps with Web support
  - **Output:** Web server URL, browser connection status
  - **Verification:** Web mode works for supported screens

#### Wave 1.3: Mobile Apps Checkpoint Build Execution

الموجة 1.3: تنفيذ بناء التطبيقات عند نقاط التحقق

**Note:** This wave is executed ONLY at checkpoints (End of Wave, Before Demo, Before Merge, Before Release).

##### Batch 1.3.1: Expo Prebuild Validation (Checkpoint Mode)

الدفعة 1.3.1: التحقق من Expo Prebuild (عند نقاط التحقق فقط)

الدفعة 1.3.1: التحقق من Expo Prebuild (عند نقاط التحقق فقط)

**Task 1.3.1.1:** Execute `expo prebuild` for each app (Checkpoint Mode Only)

**Checkpoint Context Required:**

- Document checkpoint trigger reason (End of Wave, Before Demo, Before Merge, Before Release)
- Record checkpoint timestamp
- Link to Wave/Milestone completion

**Repository Structure Compliance:**

- ✅ All generated files MUST be inside app-specific directories: `apps/app-*/`
- ✅ `expo prebuild` generates `android/` and `ios/` folders inside each app directory
- ✅ Generated paths: `apps/app-user/android/`, `apps/app-user/ios/`, etc.
- ✅ NO files created outside approved tree structure (per `config/STRUCT_REPO_TREE_TARGET.json`)
- ✅ All build artifacts remain within app directories

- **Micro-Task 1.3.1.1.1:** Run `expo prebuild` in `apps/app-user/`
  - **Path:** `apps/app-user/` (working directory)
  - **Action:** Execute `expo prebuild --no-install`
  - **Generated Files Location:** `apps/app-user/android/`, `apps/app-user/ios/` (if iOS configured)
  - **Output:** Build log and exit code
  - **Verification:** Exit code = 0, no fatal errors, `android/` folder created inside `apps/app-user/`
  - **Checkpoint Context:** Document checkpoint trigger
- **Micro-Task 1.3.1.1.2:** Run `expo prebuild` in `apps/app-partner/`
  - **Path:** `apps/app-partner/` (working directory)
  - **Action:** Execute `expo prebuild --no-install`
  - **Generated Files Location:** `apps/app-partner/android/`, `apps/app-partner/ios/` (if iOS configured)
  - **Output:** Build log and exit code
  - **Verification:** Exit code = 0, no fatal errors, `android/` folder created inside `apps/app-partner/`
  - **Checkpoint Context:** Document checkpoint trigger
- **Micro-Task 1.3.1.1.3:** Run `expo prebuild` in `apps/app-captain/`
  - **Path:** `apps/app-captain/` (working directory)
  - **Action:** Execute `expo prebuild --no-install`
  - **Generated Files Location:** `apps/app-captain/android/`, `apps/app-captain/ios/` (if iOS configured)
  - **Output:** Build log and exit code
  - **Verification:** Exit code = 0, no fatal errors, `android/` folder created inside `apps/app-captain/`
  - **Checkpoint Context:** Document checkpoint trigger
- **Micro-Task 1.3.1.1.4:** Run `expo prebuild` in `apps/app-field/`
  - **Path:** `apps/app-field/` (working directory)
  - **Action:** Execute `expo prebuild --no-install`
  - **Generated Files Location:** `apps/app-field/android/`, `apps/app-field/ios/` (if iOS configured)
  - **Output:** Build log and exit code
  - **Verification:** Exit code = 0, no fatal errors, `android/` folder created inside `apps/app-field/`
  - **Checkpoint Context:** Document checkpoint trigger

**Task 1.3.1.2:** Parse prebuild results

- **Micro-Task 1.3.1.2.1:** Extract errors from build logs
  - **Input:** Build logs from Task 1.3.1.1
  - **Action:** Log parsing for error patterns
  - **Output:** Error list per app
  - **Verification:** Error count = 0 for all apps
- **Micro-Task 1.3.1.2.2:** Extract warnings from build logs
  - **Input:** Build logs from Task 1.3.1.1
  - **Action:** Log parsing for warning patterns
  - **Output:** Warning list per app
  - **Verification:** Warning count documented

##### Batch 1.3.2: EAS Local Build Validation (Checkpoint Mode Only)

الدفعة 1.3.2: التحقق من EAS Local Build (عند نقاط التحقق فقط)

**Note:** This batch is executed ONLY at checkpoints. Do NOT run during daily development.

**Task 1.3.2.1:** Execute `eas build --local` for each app (if EAS configured) - Checkpoint Mode

**Repository Structure Compliance:**

- ✅ All build artifacts MUST be inside app-specific directories or EAS build output directories
- ✅ EAS local builds typically create artifacts in: `apps/app-*/builds/` or EAS-managed locations
- ✅ Artifact paths documented in build logs
- ✅ NO artifacts created outside approved tree structure

- **Micro-Task 1.3.2.1.1:** Run `eas build --local --platform android` in `apps/app-user/` (if `eas.json` exists)
  - **Path:** `apps/app-user/` (working directory)
  - **Action:** Execute `eas build --local --platform android --non-interactive`
  - **Generated Artifacts Location:** `apps/app-user/builds/` or EAS-managed location (documented in build log)
  - **Output:** Build log, exit code, artifact path (full path within app directory)
  - **Verification:** Exit code = 0, artifact generated, artifact path is within `apps/app-user/` or documented EAS location
  - **Checkpoint Context:** Document checkpoint trigger, timestamp, and all numeric criteria met
- **Micro-Task 1.3.2.1.2:** Run `eas build --local --platform ios` in `apps/app-user/` (if `eas.json` exists)
  - **Path:** `apps/app-user/` (working directory)
  - **Action:** Execute `eas build --local --platform ios --non-interactive`
  - **Generated Artifacts Location:** `apps/app-user/builds/` or EAS-managed location (documented in build log)
  - **Output:** Build log, exit code, artifact path (full path within app directory)
  - **Verification:** Exit code = 0, artifact generated (if iOS tools available), artifact path is within `apps/app-user/` or documented EAS location
  - **Checkpoint Context:** Document checkpoint trigger, timestamp, and all numeric criteria met

**Task 1.3.2.2:** Measure build artifacts size

**Repository Structure Compliance:**

- ✅ Artifact size measurement performed on files within app directories only
- ✅ All artifact paths verified to be within `apps/app-*/` structure

- **Micro-Task 1.3.2.2.1:** Calculate APK/IPA file size
  - **Input:** Build artifact paths from Task 1.3.2.1 (paths within `apps/app-*/`)
  - **Action:** File size calculation (verify path is within app directory)
  - **Output:** Size in MB per app/platform, artifact location path
  - **Verification:** Size values are numeric and positive, artifact path is within `apps/app-*/` structure

#### Wave 1.4: Mobile Apps Bundle Analysis

الموجة 1.4: تحليل حزم التطبيقات المحمولة

##### Batch 1.3.1: Bundle Size Audit

الدفعة 1.3.1: تدقيق حجم الحزمة

**Task 1.3.1.1:** Generate bundle size report

- **Micro-Task 1.3.1.1.1:** Run Metro bundler with bundle analyzer
  - **Path:** `apps/app-user/`
  - **Action:** Execute `npx react-native-bundle-visualizer` or similar
  - **Output:** Bundle size breakdown JSON
  - **Verification:** Bundle size report generated
- **Micro-Task 1.3.1.1.2:** Extract total bundle size
  - **Input:** Bundle size report from Micro-Task 1.3.1.1.1
  - **Action:** Parse JSON and sum sizes
  - **Output:** Total bundle size in KB/MB
  - **Verification:** Size documented per app

**Task 1.3.1.2:** Compare bundle sizes against limits

- **Micro-Task 1.3.1.2.1:** Define bundle size limits per app type
  - **Action:** Define limits (e.g., 5MB for mobile apps)
  - **Output:** Limits configuration JSON
  - **Verification:** Limits defined
- **Micro-Task 1.3.1.2.2:** Check if bundle sizes exceed limits
  - **Input:** Bundle sizes from Task 1.3.1.1, limits from Micro-Task 1.3.1.2.1
  - **Action:** Size comparison
  - **Output:** Compliance report per app
  - **Verification:** All apps within limits

##### Batch 1.3.2: Tree Shaking Verification

الدفعة 1.3.2: التحقق من Tree Shaking

**Task 1.3.2.1:** Verify tree shaking effectiveness

- **Micro-Task 1.3.2.1.1:** Analyze bundle for dead code
  - **Input:** Bundle from Task 1.3.1.1
  - **Action:** Static analysis for unused exports
  - **Output:** Dead code report
  - **Verification:** Dead code percentage < 10%
- **Micro-Task 1.3.2.1.2:** Check Metro config for tree shaking settings
  - **Paths:** `apps/*/metro.config.js`
  - **Action:** Config validation for minification/tree shaking
  - **Output:** Tree shaking config report
  - **Verification:** Tree shaking enabled in all configs

### Pillar 2: Web Apps Build Validation (Next.js)

العمود 2: التحقق من بناء تطبيقات الويب

#### Wave 2.1: Web Apps Discovery & Inventory

الموجة 2.1: اكتشاف وجرد تطبيقات الويب

##### Batch 2.1.1: Web Apps Structure Analysis

الدفعة 2.1.1: تحليل بنية تطبيقات الويب

**Task 2.1.1.1:** Discover all Next.js web apps

- **Micro-Task 2.1.1.1.1:** Scan `web/` directory for all subdirectories
  - **Path:** `web/`
  - **Action:** Directory scan
  - **Output:** List of web app directories
  - **Verification:** 3 apps found: `dashboards`, `webapp`, `website`
- **Micro-Task 2.1.1.1.2:** Verify each app has `package.json`
  - **Paths:** `web/dashboards/package.json`, `web/webapp/package.json`, `web/website/package.json`
  - **Action:** File existence check
  - **Output:** Boolean flags per app
  - **Verification:** All 3 apps have `package.json`
- **Micro-Task 2.1.1.1.3:** Verify each app has `next.config.js`
  - **Paths:** `web/*/next.config.js`
  - **Action:** File existence check
  - **Output:** Boolean flags per app
  - **Verification:** All 3 apps have `next.config.js`
- **Micro-Task 2.1.1.1.4:** Verify each app has `tsconfig.json`
  - **Paths:** `web/*/tsconfig.json`
  - **Action:** File existence check
  - **Output:** Boolean flags per app
  - **Verification:** All 3 apps have `tsconfig.json`

**Task 2.1.1.2:** Validate Next.js configuration

- **Micro-Task 2.1.1.2.1:** Read and parse `next.config.js` for each app
  - **Paths:** `web/*/next.config.js`
  - **Action:** File read and parse
  - **Output:** Next.js config objects per app
  - **Verification:** All 3 configs are valid JavaScript/TypeScript
- **Micro-Task 2.1.1.2.2:** Check Next.js config for required settings
  - **Paths:** `web/*/next.config.js`
  - **Action:** Config validation
  - **Output:** Validation report per app
  - **Verification:** All configs have required Next.js settings

#### Wave 2.2: Web Apps Build Execution

الموجة 2.2: تنفيذ بناء تطبيقات الويب

##### Batch 2.2.1: Next.js Build Validation

الدفعة 2.2.1: التحقق من بناء Next.js

**Task 2.2.1.1:** Execute `pnpm build` for each web app

- **Micro-Task 2.2.1.1.1:** Run `pnpm build` in `web/dashboards/`
  - **Path:** `web/dashboards/`
  - **Action:** Execute `pnpm build`
  - **Output:** Build log and exit code
  - **Verification:** Exit code = 0, no errors
- **Micro-Task 2.2.1.1.2:** Run `pnpm build` in `web/webapp/`
  - **Path:** `web/webapp/`
  - **Action:** Execute `pnpm build`
  - **Output:** Build log and exit code
  - **Verification:** Exit code = 0, no errors
- **Micro-Task 2.2.1.1.3:** Run `pnpm build` in `web/website/`
  - **Path:** `web/website/`
  - **Action:** Execute `pnpm build`
  - **Output:** Build log and exit code
  - **Verification:** Exit code = 0, no errors

**Task 2.2.1.2:** Parse build results

- **Micro-Task 2.2.1.2.1:** Extract errors from build logs
  - **Input:** Build logs from Task 2.2.1.1
  - **Action:** Log parsing for error patterns
  - **Output:** Error list per app
  - **Verification:** Error count = 0 for all apps
- **Micro-Task 2.2.1.2.2:** Extract warnings from build logs
  - **Input:** Build logs from Task 2.2.1.1
  - **Action:** Log parsing for warning patterns
  - **Output:** Warning list per app
  - **Verification:** Warning count documented

**Task 2.2.1.3:** Measure build output size

- **Micro-Task 2.2.1.3.1:** Calculate `.next` directory size
  - **Paths:** `web/*/.next/`
  - **Action:** Directory size calculation
  - **Output:** Size in MB per app
  - **Verification:** Size documented per app

#### Wave 2.3: Web Apps Bundle Analysis

الموجة 2.3: تحليل حزم تطبيقات الويب

##### Batch 2.3.1: Bundle Size Audit

الدفعة 2.3.1: تدقيق حجم الحزمة

**Task 2.3.1.1:** Generate bundle size report

- **Micro-Task 2.3.1.1.1:** Analyze Next.js build output
  - **Paths:** `web/*/.next/`
  - **Action:** Parse `.next/BUILD_ID` and analyze chunks
  - **Output:** Bundle size breakdown JSON
  - **Verification:** Bundle size report generated
- **Micro-Task 2.3.1.1.2:** Extract total bundle size
  - **Input:** Bundle size report from Micro-Task 2.3.1.1.1
  - **Action:** Parse and sum sizes
  - **Output:** Total bundle size in KB/MB
  - **Verification:** Size documented per app

**Task 2.3.1.2:** Compare bundle sizes against limits

- **Micro-Task 2.3.1.2.1:** Define bundle size limits per app type
  - **Action:** Define limits (e.g., 2MB for web apps)
  - **Output:** Limits configuration JSON
  - **Verification:** Limits defined
- **Micro-Task 2.3.1.2.2:** Check if bundle sizes exceed limits
  - **Input:** Bundle sizes from Task 2.3.1.1, limits from Micro-Task 2.3.1.2.1
  - **Action:** Size comparison
  - **Output:** Compliance report per app
  - **Verification:** All apps within limits

##### Batch 2.3.2: Tree Shaking Verification

الدفعة 2.3.2: التحقق من Tree Shaking

**Task 2.3.2.1:** Verify tree shaking effectiveness

- **Micro-Task 2.3.2.1.1:** Analyze bundle for dead code
  - **Input:** Bundle from Task 2.3.1.1
  - **Action:** Static analysis for unused exports
  - **Output:** Dead code report
  - **Verification:** Dead code percentage < 10%
- **Micro-Task 2.3.2.1.2:** Check Next.js config for tree shaking settings
  - **Paths:** `web/*/next.config.js`
  - **Action:** Config validation for minification/tree shaking
  - **Output:** Tree shaking config report
  - **Verification:** Tree shaking enabled in all configs

### Pillar 3: Backend Services Build Validation (NestJS)

العمود 3: التحقق من بناء خدمات Backend

#### Wave 3.1: Backend Services Discovery & Inventory

الموجة 3.1: اكتشاف وجرد خدمات Backend

##### Batch 3.1.1: Backend Services Structure Analysis

الدفعة 3.1.1: تحليل بنية خدمات Backend

**Task 3.1.1.1:** Discover all NestJS backend services

- **Micro-Task 3.1.1.1.1:** Scan `services/` directory for all `srv-*` subdirectories
  - **Path:** `services/`
  - **Action:** Directory scan for `srv-*` pattern
  - **Output:** List of service directories
  - **Verification:** 15 services found: `srv-dsh`, `srv-knz`, `srv-amn`, `srv-wlt`, `srv-arb`, `srv-snd`, `srv-esf`, `srv-mrf`, `srv-kwd`, `srv-fin`, `srv-hr`, `srv-assets`, `srv-controlplane`, `srv-shared`, plus `src/modules/*`
- **Micro-Task 3.1.1.1.2:** Verify each service has `package.json`
  - **Paths:** `services/srv-*/package.json`
  - **Action:** File existence check
  - **Output:** Boolean flags per service
  - **Verification:** All services have `package.json`
- **Micro-Task 3.1.1.1.3:** Verify each service has `tsconfig.json`
  - **Paths:** `services/srv-*/tsconfig.json`
  - **Action:** File existence check
  - **Output:** Boolean flags per service
  - **Verification:** All services have `tsconfig.json`
- **Micro-Task 3.1.1.1.4:** Verify each service has `src/app.module.ts`
  - **Paths:** `services/srv-*/src/app.module.ts`
  - **Action:** File existence check
  - **Output:** Boolean flags per service
  - **Verification:** All services have `app.module.ts`

**Task 3.1.1.2:** Validate TypeScript configuration

- **Micro-Task 3.1.1.2.1:** Read and parse `tsconfig.json` for each service
  - **Paths:** `services/srv-*/tsconfig.json`
  - **Action:** File read and parse
  - **Output:** TypeScript config objects per service
  - **Verification:** All configs are valid JSON
- **Micro-Task 3.1.1.2.2:** Check TypeScript config for required settings
  - **Paths:** `services/srv-*/tsconfig.json`
  - **Action:** Config validation
  - **Output:** Validation report per service
  - **Verification:** All configs have required TypeScript settings

#### Wave 3.2: Backend Services Build Execution

الموجة 3.2: تنفيذ بناء خدمات Backend

##### Batch 3.2.1: NestJS Build Validation

الدفعة 3.2.1: التحقق من بناء NestJS

**Task 3.2.1.1:** Execute `pnpm build` for each service

- **Micro-Task 3.2.1.1.1:** Run `pnpm build` in `services/srv-dsh/`
  - **Path:** `services/srv-dsh/`
  - **Action:** Execute `pnpm build`
  - **Output:** Build log and exit code
  - **Verification:** Exit code = 0, no TypeScript errors
- **Micro-Task 3.2.1.1.2:** Run `pnpm build` for remaining 14 services
  - **Paths:** `services/srv-*/` (all except `srv-dsh`)
  - **Action:** Execute `pnpm build` in each directory
  - **Output:** Build log and exit code per service
  - **Verification:** Exit code = 0 for all services, no TypeScript errors

**Task 3.2.1.2:** Parse build results

- **Micro-Task 3.2.1.2.1:** Extract TypeScript errors from build logs
  - **Input:** Build logs from Task 3.2.1.1
  - **Action:** Log parsing for TypeScript error patterns
  - **Output:** Error list per service
  - **Verification:** Error count = 0 for all services
- **Micro-Task 3.2.1.2.2:** Extract TypeScript warnings from build logs
  - **Input:** Build logs from Task 3.2.1.1
  - **Action:** Log parsing for TypeScript warning patterns
  - **Output:** Warning list per service
  - **Verification:** Warning count documented

**Task 3.2.1.3:** Verify build output

- **Micro-Task 3.2.1.3.1:** Check for `dist/` directory in each service
  - **Paths:** `services/srv-*/dist/`
  - **Action:** Directory existence check
  - **Output:** Boolean flags per service
  - **Verification:** All services have `dist/` directory after build
- **Micro-Task 3.2.1.3.2:** Verify main entry point exists in `dist/`
  - **Paths:** `services/srv-*/dist/main.js`
  - **Action:** File existence check
  - **Output:** Boolean flags per service
  - **Verification:** All services have `main.js` in `dist/`

### Pillar 4: Build Reproducibility Verification


العمود 4: التحقق من قابلية إعادة إنتاج البناء

#### Wave 4.1: Reproducibility Testing

الموجة 4.1: اختبار قابلية إعادة الإنتاج

##### Batch 4.1.1: Build Hash Comparison

الدفعة 4.1.1: مقارنة Hash البناء

**Task 4.1.1.1:** Execute builds multiple times and compare outputs

- **Micro-Task 4.1.1.1.1:** Run build for `apps/app-user/` twice
  - **Path:** `apps/app-user/`
  - **Action:** Execute build command twice, capture output hash
  - **Output:** Two hash values
  - **Verification:** Hashes match (100% reproducibility)
- **Micro-Task 4.1.1.1.2:** Run build for `web/dashboards/` twice
  - **Path:** `web/dashboards/`
  - **Action:** Execute build command twice, capture output hash
  - **Output:** Two hash values
  - **Verification:** Hashes match (100% reproducibility)
- **Micro-Task 4.1.1.1.3:** Run build for `services/srv-dsh/` twice
  - **Path:** `services/srv-dsh/`
  - **Action:** Execute build command twice, capture output hash
  - **Output:** Two hash values
  - **Verification:** Hashes match (100% reproducibility)

**Task 4.1.1.2:** Calculate reproducibility percentage

- **Micro-Task 4.1.1.2.1:** Compare hashes for all builds
  - **Input:** Hash pairs from Task 4.1.1.1
  - **Action:** Hash comparison
  - **Output:** Match percentage per app/service
  - **Verification:** All percentages = 100%

### Pillar 5: Dependency Conflict Detection

العمود 5: اكتشاف تعارضات التبعيات

**Note:** Version consistency has been completed. All apps and services are aligned with baseline versions in `pnpm.overrides`. Dependency Parity Guard passes successfully.

#### Wave 5.1: Dependency Analysis

الموجة 5.1: تحليل التبعيات

##### Batch 5.1.1: Dependency Conflict Scanning

الدفعة 5.1.1: فحص تعارضات التبعيات

**Task 5.1.1.1:** Scan for dependency conflicts

- **Micro-Task 5.1.1.1.1:** Run comprehensive version audit
  - **Script:** `scripts/orchestrator/tools/audit-all-versions.ps1`
  - **Paths:** All `package.json` files in apps, web, services (29 files)
  - **Action:** Comprehensive version scanning and comparison with baseline
  - **Output:** `registry/orchestrator/reports/version-audit-YYYYMMDD-HHMMSS.json`
  - **Verification:** Critical conflicts = 0 (✅ Already verified)
- **Micro-Task 5.1.1.1.2:** Run dependency parity guard
  - **Script:** `scripts/orchestrator/tools/guard-dependency-parity-all.ps1`
  - **Paths:** All `package.json` files
  - **Action:** Baseline comparison and drift detection
  - **Output:** Console output + parity report
  - **Verification:** Dependency Parity Guard PASSED (✅ Already verified)
- **Micro-Task 5.1.1.1.3:** Check for peer dependency issues
  - **Paths:** All `package.json` files
  - **Action:** Peer dependency validation
  - **Output:** Peer dependency issues list
  - **Verification:** Critical peer dependency issues = 0

### Pillar 6: Build System Audit Report Generation

العمود 6: إنشاء تقرير تدقيق نظام البناء

#### Wave 6.1: Report Compilation

الموجة 6.1: تجميع التقرير

##### Batch 6.1.1: Unified Build System Report

الدفعة 6.1.1: تقرير نظام البناء الموحد

**Task 6.1.1.1:** Generate comprehensive build system audit report

- **Micro-Task 6.1.1.1.1:** Compile all build results into single JSON report
  - **Input:** All build results from Pillars 1-5
  - **Action:** JSON compilation
  - **Output:** `registry/orchestrator/reports/build-system-audit.json`
  - **Verification:** Report file exists and is valid JSON
- **Micro-Task 6.1.1.1.2:** Generate task-specific reports
  - **Input:** Build results from each pillar
  - **Action:** Generate individual JSON reports per task
  - **Output:**
    - `registry/orchestrator/reports/phase-5-task-5.1-mobile-builds.json`
    - `registry/orchestrator/reports/phase-5-task-5.2-web-builds.json`
    - `registry/orchestrator/reports/phase-5-task-5.3-backend-builds.json`
    - `registry/orchestrator/reports/phase-5-task-5.4-reproducibility.json`
  - **Verification:** All 4 task reports exist and are valid JSON

**Task 6.1.1.2:** Generate build system summary report

- **Micro-Task 6.1.1.2.1:** Calculate overall build system metrics
  - **Input:** All build results from Pillars 1-5
  - **Action:** Aggregate metrics calculation
  - **Output:** Summary metrics JSON
  - **Verification:** Metrics include success rates, bundle sizes, reproducibility percentage
- **Micro-Task 6.1.1.2.2:** Generate human-readable markdown report
  - **Input:** Build system audit JSON
  - **Action:** Markdown report generation
  - **Output:** `registry/orchestrator/reports/build-system-audit.md`
  - **Verification:** Markdown report exists and is readable

---

## 📦 Script Pack for PHASE_5 (PREPARE ONLY)

### Script Directory Structure

```text
scripts/orchestrator/phases/phase-5/
├── phase-5-analysis.ps1              # Main analysis script
├── phase-5-daily-dev-mode.ps1         # Daily Development Mode validation (expo start + Expo Go + scrcpy)
├── phase-5-mobile-builds.ps1         # Mobile apps build validation (Checkpoint Mode Only)
├── phase-5-web-builds.ps1             # Web apps build validation
├── phase-5-backend-builds.ps1         # Backend services build validation
├── phase-5-reproducibility.ps1       # Build reproducibility testing
├── phase-5-dependency-scan.ps1        # Dependency conflict detection
├── phase-5-bundle-analysis.ps1        # Bundle size and tree shaking analysis
└── phase-5-report-generation.ps1     # Report compilation
```

### Script 1: `phase-5-analysis.ps1`

**Purpose:** Main entry point for PHASE_5 analysis - discovers all apps/services and validates build configurations

**Inputs:**

- Repository root directory
- `apps/` directory
- `web/` directory
- `services/` directory

**Outputs:**

- `registry/orchestrator/reports/phase-5-discovery.json` - Discovery results
- Console output with discovery summary

**Functions:**

1. Discover all mobile apps in `apps/`
2. Discover all web apps in `web/`
3. Discover all backend services in `services/`
4. Validate build configuration files exist (`package.json`, `tsconfig.json`, etc.)
5. Validate EAS configs (if present)
6. Validate Metro configs
7. Validate Next.js configs
8. Validate TypeScript configs

**Verification Criteria:**

- 4 mobile apps discovered
- 3 web apps discovered
- 15 backend services discovered
- All required config files exist
- All config files are valid JSON/JavaScript

**Command Template:**

```powershell
# Create script file
@"
# PHASE_5 Analysis Script
# Generated: $(Get-Date -Format 'yyyy-MM-dd')
# Mode: PREPARE ONLY

param(
    [string]$RepoRoot = (Get-Location).Path
)

# Discovery logic here...
"@ | Out-File -FilePath "scripts/orchestrator/phases/phase-5/phase-5-analysis.ps1" -Encoding UTF8

# Open for review
notepad "scripts/orchestrator/phases/phase-5/phase-5-analysis.ps1"

# After review, run manually:
# pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts/orchestrator/phases/phase-5/phase-5-analysis.ps1"
```

### Script 2: `phase-5-daily-dev-mode.ps1` (NEW)

**Purpose:** Validate Daily Development Mode for all Expo mobile apps (`expo start` + Expo Go + scrcpy)

**Inputs:**

- `apps/app-user/`
- `apps/app-partner/`
- `apps/app-captain/`
- `apps/app-field/`

**Outputs:**

- `registry/orchestrator/reports/phase-5-daily-dev-mode.json`
- Metro bundler status per app
- Expo Go connection status per app
- scrcpy integration status

**Functions:**

1. Execute `expo start` for each app
2. Verify Metro bundler starts successfully
3. Verify Expo Go connection works on physical devices
4. Verify scrcpy integration functional
5. Test `expo start --web` for React Native Web screens
6. Generate JSON report

**Verification Criteria:**

- All 4 apps: `expo start` exit code = 0
- All 4 apps: Metro bundler starts successfully
- All 4 apps: Expo Go connection works (4/4 = 100%)
- scrcpy integration functional
- Web mode works for supported screens

**Command Template:**

```powershell
# Create script file
@"
# PHASE_5 Daily Development Mode Script
# Generated: $(Get-Date -Format 'yyyy-MM-dd')
# Mode: PREPARE ONLY

param(
    [string]$RepoRoot = (Get-Location).Path
)

# Daily dev mode validation logic here...
"@ | Out-File -FilePath "scripts/orchestrator/phases/phase-5/phase-5-daily-dev-mode.ps1" -Encoding UTF8

# Open for review
notepad "scripts/orchestrator/phases/phase-5/phase-5-daily-dev-mode.ps1"

# After review, run manually:
# pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts/orchestrator/phases/phase-5/phase-5-daily-dev-mode.ps1"
```

### Script 3: `phase-5-mobile-builds.ps1` (Checkpoint Mode Only)

**Purpose:** Validate all Expo mobile apps build successfully at Checkpoints (`expo prebuild`, `eas build --local`)

**Note:** This script is executed ONLY at checkpoints (End of Wave, Before Demo, Before Merge, Before Release).

**Inputs:**

- `apps/app-user/`
- `apps/app-partner/`
- `apps/app-captain/`
- `apps/app-field/`

**Outputs:**

- `registry/orchestrator/reports/phase-5-task-5.1-mobile-builds.json`
- Build logs per app
- Bundle size reports per app

**Functions:**

1. Execute `expo prebuild` for each app
2. Execute `eas build --local` for apps with EAS config (if EAS CLI available)
3. Parse build logs for errors/warnings
4. Measure bundle sizes
5. Verify tree shaking effectiveness
6. Generate JSON report

**Verification Criteria:**

- All 4 apps: `expo prebuild` exit code = 0
- All apps with EAS config: `eas build --local` exit code = 0 (if EAS available)
- Error count = 0 for all apps
- Bundle sizes within limits
- Tree shaking verified

**Command Template:**

```powershell
# Create script file
@"
# PHASE_5 Mobile Builds Script
# Generated: $(Get-Date -Format 'yyyy-MM-dd')
# Mode: PREPARE ONLY

param(
    [string]$RepoRoot = (Get-Location).Path
)

# Mobile build validation logic here (Checkpoint Mode Only)...
"@ | Out-File -FilePath "scripts/orchestrator/phases/phase-5/phase-5-mobile-builds.ps1" -Encoding UTF8

# Open for review
notepad "scripts/orchestrator/phases/phase-5/phase-5-mobile-builds.ps1"

# After review, run manually:
# pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts/orchestrator/phases/phase-5/phase-5-mobile-builds.ps1"
```

**Checkpoint Context Required:**

- Document checkpoint trigger reason
- Record checkpoint timestamp
- Link to Wave/Milestone completion
- Verify all numeric criteria met before execution

### Script 4: `phase-5-web-builds.ps1`

**Purpose:** Validate all Next.js web apps build successfully

**Inputs:**

- `web/dashboards/`
- `web/webapp/`
- `web/website/`

**Outputs:**

- `registry/orchestrator/reports/phase-5-task-5.2-web-builds.json`
- Build logs per app
- Bundle size reports per app

**Functions:**

1. Execute `pnpm build` for each web app
2. Parse build logs for errors/warnings
3. Measure `.next` directory size
4. Analyze bundle chunks
5. Verify tree shaking effectiveness
6. Generate JSON report

**Verification Criteria:**

- All 3 apps: `pnpm build` exit code = 0
- Error count = 0 for all apps
- Bundle sizes within limits
- Tree shaking verified

**Command Template:**

```powershell
# Create script file
@"
# PHASE_5 Web Builds Script
# Generated: $(Get-Date -Format 'yyyy-MM-dd')
# Mode: PREPARE ONLY

param(
    [string]$RepoRoot = (Get-Location).Path
)

# Web build validation logic here...
"@ | Out-File -FilePath "scripts/orchestrator/phases/phase-5/phase-5-web-builds.ps1" -Encoding UTF8

# Open for review
notepad "scripts/orchestrator/phases/phase-5/phase-5-web-builds.ps1"

# After review, run manually:
# pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts/orchestrator/phases/phase-5/phase-5-web-builds.ps1"
```

### Script 5: `phase-5-backend-builds.ps1`

**Purpose:** Validate all NestJS backend services build successfully

**Inputs:**

- All `services/srv-*/` directories
- `src/modules/*/` (if applicable)

**Outputs:**

- `registry/orchestrator/reports/phase-5-task-5.3-backend-builds.json`
- Build logs per service
- TypeScript compilation results

**Functions:**

1. Execute `pnpm build` for each service
2. Parse build logs for TypeScript errors/warnings
3. Verify `dist/` directory exists after build
4. Verify `main.js` exists in `dist/`
5. Generate JSON report

**Verification Criteria:**

- All 15 services: `pnpm build` exit code = 0
- TypeScript error count = 0 for all services
- All services have `dist/main.js`

**Command Template:**

```powershell
# Create script file
@"
# PHASE_5 Backend Builds Script
# Generated: $(Get-Date -Format 'yyyy-MM-dd')
# Mode: PREPARE ONLY

param(
    [string]$RepoRoot = (Get-Location).Path
)

# Backend build validation logic here...
"@ | Out-File -FilePath "scripts/orchestrator/phases/phase-5/phase-5-backend-builds.ps1" -Encoding UTF8

# Open for review
notepad "scripts/orchestrator/phases/phase-5/phase-5-backend-builds.ps1"

# After review, run manually:
# pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts/orchestrator/phases/phase-5/phase-5-backend-builds.ps1"
```

### Script 6: `phase-5-reproducibility.ps1`

**Purpose:** Verify build reproducibility = 100% (same command → same output)

**Inputs:**

- Build results from previous scripts
- Sample apps/services for testing

**Outputs:**

- `registry/orchestrator/reports/phase-5-task-5.4-reproducibility.json`
- Hash comparison results

**Functions:**

1. Execute build for sample app/service twice
2. Calculate hash of build output (first run)
3. Calculate hash of build output (second run)
4. Compare hashes
5. Repeat for multiple apps/services
6. Calculate reproducibility percentage
7. Generate JSON report

**Verification Criteria:**

- All hash comparisons match (100% reproducibility)
- Reproducibility percentage = 100%

**Command Template:**

```powershell
# Create script file
@"
# PHASE_5 Reproducibility Script
# Generated: $(Get-Date -Format 'yyyy-MM-dd')
# Mode: PREPARE ONLY

param(
    [string]$RepoRoot = (Get-Location).Path
)

# Reproducibility testing logic here...
"@ | Out-File -FilePath "scripts/orchestrator/phases/phase-5/phase-5-reproducibility.ps1" -Encoding UTF8

# Open for review
notepad "scripts/orchestrator/phases/phase-5/phase-5-reproducibility.ps1"

# After review, run manually:
# pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts/orchestrator/phases/phase-5/phase-5-reproducibility.ps1"
```

### Script 7: `phase-5-dependency-scan.ps1`

**Purpose:** Detect dependency conflicts across all apps/services

**Note:** Version consistency has been completed. This script should use existing tools:
- `scripts/orchestrator/tools/audit-all-versions.ps1` (comprehensive version audit)
- `scripts/orchestrator/tools/guard-dependency-parity-all.ps1` (parity guard)

**Inputs:**

- All `package.json` files in `apps/`, `web/`, `services/` (29 files)

**Outputs:**

- `registry/orchestrator/reports/phase-5-dependency-conflicts.json`
- Conflict report with severity levels
- Integration with existing version audit reports

**Functions:**

1. Execute `audit-all-versions.ps1` for comprehensive scanning
2. Execute `guard-dependency-parity-all.ps1` for baseline comparison
3. Aggregate results from both tools
4. Check for peer dependency issues
5. Classify conflicts (critical, high, medium, low)
6. Generate unified JSON report

**Verification Criteria:**

- Critical conflicts = 0 (✅ Already verified)
- High conflicts documented
- All conflicts categorized
- Dependency Parity Guard PASSED (✅ Already verified)

**Command Template:**

```powershell
# Create script file
@"
# PHASE_5 Dependency Scan Script
# Generated: $(Get-Date -Format 'yyyy-MM-dd')
# Mode: PREPARE ONLY
# Note: Uses existing audit-all-versions.ps1 and guard-dependency-parity-all.ps1

param(
    [string]$RepoRoot = (Get-Location).Path
)

# Execute existing version audit
& "$RepoRoot\scripts\orchestrator\tools\audit-all-versions.ps1" -JsonOutput

# Execute dependency parity guard
& "$RepoRoot\scripts\orchestrator\tools\guard-dependency-parity-all.ps1"

# Aggregate and generate unified report...
"@ | Out-File -FilePath "scripts/orchestrator/phases/phase-5/phase-5-dependency-scan.ps1" -Encoding UTF8

# Open for review
notepad "scripts/orchestrator/phases/phase-5/phase-5-dependency-scan.ps1"

# After review, run manually:
# pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts/orchestrator/phases/phase-5/phase-5-dependency-scan.ps1"
```

### Script 8: `phase-5-bundle-analysis.ps1`

**Purpose:** Analyze bundle sizes and verify tree shaking effectiveness

**Inputs:**

- Build outputs from mobile and web apps
- Bundle analyzer tools

**Outputs:**

- `registry/orchestrator/reports/phase-5-bundle-analysis.json`
- Bundle size breakdowns
- Tree shaking effectiveness reports

**Functions:**

1. Analyze Metro bundles for mobile apps
2. Analyze Next.js bundles for web apps
3. Calculate total bundle sizes
4. Compare against limits
5. Analyze dead code percentage
6. Verify tree shaking settings
7. Generate JSON report

**Verification Criteria:**

- All bundle sizes within limits
- Dead code percentage < 10%
- Tree shaking enabled in all configs

**Command Template:**

```powershell
# Create script file
@"
# PHASE_5 Bundle Analysis Script
# Generated: $(Get-Date -Format 'yyyy-MM-dd')
# Mode: PREPARE ONLY

param(
    [string]$RepoRoot = (Get-Location).Path
)

# Bundle analysis logic here...
"@ | Out-File -FilePath "scripts/orchestrator/phases/phase-5/phase-5-bundle-analysis.ps1" -Encoding UTF8

# Open for review
notepad "scripts/orchestrator/phases/phase-5/phase-5-bundle-analysis.ps1"

# After review, run manually:
# pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts/orchestrator/phases/phase-5/phase-5-bundle-analysis.ps1"
```

### Script 9: `phase-5-report-generation.ps1`

**Purpose:** Compile all build system results into unified audit report

**Inputs:**

- All task-specific reports from scripts 1-7
- Build results from all pillars

**Outputs:**

- `registry/orchestrator/reports/build-system-audit.json` (unified JSON)
- `registry/orchestrator/reports/build-system-audit.md` (human-readable)

**Functions:**

1. Read all task-specific JSON reports
2. Compile into unified JSON structure
3. Calculate overall metrics
4. Generate markdown summary
5. Write both JSON and Markdown reports

**Verification Criteria:**

- Unified JSON report exists and is valid
- Markdown report exists and is readable
- All metrics included in reports

**Command Template:**

```powershell
# Create script file
@"
# PHASE_5 Report Generation Script
# Generated: $(Get-Date -Format 'yyyy-MM-dd')
# Mode: PREPARE ONLY

param(
    [string]$RepoRoot = (Get-Location).Path
)

# Report compilation logic here...
"@ | Out-File -FilePath "scripts/orchestrator/phases/phase-5/phase-5-report-generation.ps1" -Encoding UTF8

# Open for review
notepad "scripts/orchestrator/phases/phase-5/phase-5-report-generation.ps1"

# After review, run manually:
# pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts/orchestrator/phases/phase-5/phase-5-report-generation.ps1"
```

### Master Execution Script Template

**Purpose:** Orchestrate all PHASE_5 scripts in correct order

**Command Template:**

```powershell
# Create master script
@"
# PHASE_5 Master Execution Script
# Generated: $(Get-Date -Format 'yyyy-MM-dd')
# Mode: PREPARE ONLY - Run scripts in sequence

param(
    [string]$RepoRoot = (Get-Location).Path,
    [switch]$SkipBuilds = $false,
    [switch]$SkipReproducibility = $false
)

# Script execution order:
# 1. Analysis
# 2. Mobile builds
# 3. Web builds
# 4. Backend builds
# 5. Dependency scan
# 6. Bundle analysis
# 7. Reproducibility (if not skipped)
# 8. Report generation

Write-Host "PHASE_5: Build System Ready - Master Execution" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

# Execute scripts in sequence...
"@ | Out-File -FilePath "scripts/orchestrator/phases/phase-5/phase-5-master.ps1" -Encoding UTF8

# Open for review
notepad "scripts/orchestrator/phases/phase-5/phase-5-master.ps1"

# After review, run manually:
# pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts/orchestrator/phases/phase-5/phase-5-master.ps1"
```

---

## ✅ Validation & Exit Criteria for PHASE_5

### Acceptance Criteria Mapping

**Daily Development Mode (Default - Required for all apps):**

| Acceptance Criterion | Key Metric | Verification Method | File/Path Evidence |
|---------------------|------------|---------------------|-------------------|
| All Expo apps: `expo start` runs successfully | Mobile Apps Dev Mode Success Rate = 4/4 (100%) | Check exit codes in `phase-5-daily-dev-mode.json` | `registry/orchestrator/reports/phase-5-daily-dev-mode.json` → `apps[].expoStart.exitCode = 0` |
| All Expo apps: Expo Go connection works | Expo Go Connection Success Rate = 4/4 (100%) | Check connection status in `phase-5-daily-dev-mode.json` | `registry/orchestrator/reports/phase-5-daily-dev-mode.json` → `apps[].expoGo.connected = true` |
| scrcpy integration functional | scrcpy Integration = Functional | Check scrcpy status in `phase-5-daily-dev-mode.json` | `registry/orchestrator/reports/phase-5-daily-dev-mode.json` → `scrcpy.functional = true` |
| `expo start --web` works for supported screens | Web Mode Support = Available | Check web mode status in `phase-5-daily-dev-mode.json` | `registry/orchestrator/reports/phase-5-daily-dev-mode.json` → `webMode.available = true` |

**Checkpoint Build Mode (At Checkpoints Only):**

| Acceptance Criterion | Key Metric | Verification Method | File/Path Evidence |
|---------------------|------------|---------------------|-------------------|
| All Expo apps: `expo prebuild` succeeds | Mobile Apps Build Success Rate = 4/4 (100%) | Check exit codes in `phase-5-task-5.1-mobile-builds.json` | `registry/orchestrator/reports/phase-5-task-5.1-mobile-builds.json` → `apps[].prebuild.exitCode = 0` |
| All Expo apps: `eas build --local` succeeds | EAS Build Success Rate ≥ 1/4 (at least one) | Check exit codes in `phase-5-task-5.1-mobile-builds.json` | `registry/orchestrator/reports/phase-5-task-5.1-mobile-builds.json` → `apps[].easBuild.exitCode = 0` (where EAS configured) |
| All web apps: `pnpm build` succeeds | Web Apps Build Success Rate = 3/3 (100%) | Check exit codes in `phase-5-task-5.2-web-builds.json` | `registry/orchestrator/reports/phase-5-task-5.2-web-builds.json` → `apps[].build.exitCode = 0` |

| All services: `pnpm build` succeeds | Backend Services Build Success Rate = 15/15 (100%) | Check exit codes in `phase-5-task-5.3-backend-builds.json` | `registry/orchestrator/reports/phase-5-task-5.3-backend-builds.json` → `services[].build.exitCode = 0` |

| Zero critical build dependency conflicts | Dependency Conflicts = 0 critical | Check conflict report + version audit | `registry/orchestrator/reports/phase-5-dependency-conflicts.json` → `criticalConflicts = 0`<br>`registry/orchestrator/reports/version-audit-*.json` → `issues.count = 0`<br>✅ **Already verified: Dependency Parity Guard PASSED** |

| Bundle size within acceptable limits | Bundle Size Compliance = 100% | Check bundle analysis report | `registry/orchestrator/reports/phase-5-bundle-analysis.json` → `apps[].bundleSize.compliant = true` |

| Tree shaking working correctly | Tree Shaking Effectiveness ≥ 90% | Check bundle analysis report | `registry/orchestrator/reports/phase-5-bundle-analysis.json` → `apps[].treeShaking.effectiveness ≥ 0.9` |
| Build reproducibility = 100% | Build Reproducibility = 100% | Check reproducibility report | `registry/orchestrator/reports/phase-5-task-5.4-reproducibility.json` → `reproducibilityPercentage = 100` |

### Numeric Verification Criteria

#### 1. File Existence Checks

**Daily Development Mode Reports:**

- ✅ `registry/orchestrator/reports/phase-5-daily-dev-mode.json` exists

**Checkpoint Build Mode Reports:**

- ✅ `registry/orchestrator/reports/build-system-audit.json` exists
- ✅ `registry/orchestrator/reports/phase-5-task-5.1-mobile-builds.json` exists (with checkpoint context)
- ✅ `registry/orchestrator/reports/phase-5-task-5.2-web-builds.json` exists
- ✅ `registry/orchestrator/reports/phase-5-task-5.3-backend-builds.json` exists
- ✅ `registry/orchestrator/reports/phase-5-task-5.4-reproducibility.json` exists
- ✅ `registry/orchestrator/reports/phase-5-dependency-conflicts.json` exists
- ✅ `registry/orchestrator/reports/phase-5-bundle-analysis.json` exists
- ✅ `registry/orchestrator/reports/build-system-audit.md` exists

#### 2. Numeric Thresholds

**Daily Development Mode (Default):**

- **Mobile Apps Dev Mode Success:** `mobileAppsDevModeSuccessRate = 1.0` (4/4 = 100%)
- **Expo Go Connection Success:** `expoGoConnectionSuccessRate = 1.0` (4/4 = 100%)
- **scrcpy Integration:** `scrcpyFunctional = true`
- **Web Mode Support:** `webModeAvailable = true` (for supported screens)

**Checkpoint Build Mode (At Checkpoints Only):**

- **Mobile Apps Build Success:** `mobileAppsBuildSuccessRate = 1.0` (4/4 = 100%)
- **Web Apps Build Success:** `webAppsBuildSuccessRate = 1.0` (3/3 = 100%)
- **Backend Services Build Success:** `backendServicesBuildSuccessRate = 1.0` (15/15 = 100%)
- **Build Reproducibility:** `buildReproducibility = 1.0` (100%)
- **Bundle Size Compliance:** `bundleSizeCompliance = 1.0` (100% of apps within limits)
- **Tree Shaking Effectiveness:** `treeShakingEffectiveness ≥ 0.9` (≥90%)
- **Critical Dependency Conflicts:** `criticalDependencyConflicts = 0`
- **Checkpoint Build Frequency:** Documented per Wave/Milestone

#### 3. JSON Structure Validation

Each report JSON must contain:

- `metadata` object with `generatedAt`, `phaseId`, `version`
- `summary` object with overall metrics
- `apps` or `services` array with per-item results
- `errors` array (should be empty for success)
- `warnings` array (documented but may contain items)

### Exit Criteria Checklist

Before considering PHASE_5 complete, verify:

**Daily Development Mode (Default - Required):**

- [ ] **All 4 Daily Development Mode acceptance criteria met** (check numeric thresholds above)
- [ ] **Daily dev mode report exists** (`phase-5-daily-dev-mode.json`)
- [ ] **All 4 apps: `expo start` runs successfully** (4/4 = 100%)
- [ ] **All 4 apps: Expo Go connection works** (4/4 = 100%)
- [ ] **scrcpy integration functional**
- [ ] **Web mode works for supported screens**

**Checkpoint Build Mode (At Checkpoints Only):**

- [ ] **All 8 Checkpoint Build Mode acceptance criteria met** (check numeric thresholds above)
- [ ] **All 8 checkpoint report files exist** (file existence checks above)
- [ ] **All report files are valid JSON** (parse and validate structure)
- [ ] **Checkpoint context documented** (trigger reason, timestamp, Wave/Milestone link)
- [ ] **Build system audit report contains all required sections:**

  - Mobile apps build results (with checkpoint context)

  - Web apps build results
  - Backend services build results
  - Reproducibility test results
  - Dependency conflict report
  - Bundle analysis results
  - Tree shaking verification
- [ ] **Zero blocking issues** (all critical errors resolved)
- [ ] **All numeric metrics meet thresholds** (see section 2 above)
- [ ] **Script Pack executed successfully** (all scripts ran without fatal errors)
- [ ] **Phase Distribution Strategy followed** (all apps covered across PHASE_1-13)

### Final Recommendation

After executing the Script Pack and passing all numeric/file-based checks above, the phase PHASE_5 (Build System Ready) can be considered 100% complete and ready for manual governance review to decide whether to promote `currentPhase` to the next phase (PHASE_6: UI/UX Design Consistency).

**Important Notes:**

- ✅ **Version Consistency Complete:** All dependency versions unified and verified
- ✅ **Dependency Parity Guard:** PASSED (0 blockers)
- ✅ **Baseline Established:** 14 packages in `pnpm.overrides`
- This plan is **PREPARE ONLY** - build execution scripts ready for review
- All scripts must be reviewed and approved before execution
- Build execution may take significant time (hours for full verification)
- Some builds may require external dependencies (EAS CLI, iOS tools, etc.)
- Manual intervention may be required for build failures
- All results must be verified against numeric criteria before phase completion

**Version Consistency Status:**

- ✅ Root package.json: React/React-DOM fixed (^19.0.0 → 18.2.0)
- ✅ Apps: All 4 apps aligned with baseline (React, React Native, Axios, Expo Web)
- ✅ Services: All 11 services aligned with baseline (TypeScript)
- ✅ Baseline: 14 packages unified in `pnpm.overrides`
- ✅ Tools: `audit-all-versions.ps1` and `guard-dependency-parity-all.ps1` operational

**Web Mode Dependencies Status:**

- ✅ 40+ Web dependencies installed for Expo Web support
- ✅ Webpack config created with workspace aliases
- ✅ Workspace packages configured (pnpm-workspace.yaml, tsconfig.json)
- ✅ Babel transpilation configured for TypeScript files
- ✅ All sub-dependencies installed (color-name, simple-swizzle, hyphenate-style-name, etc.)

**See:** 
- `registry/orchestrator/reports/VERSION_AUDIT_COMPLETE.md` for version consistency details
- `registry/orchestrator/reports/PHASE_5_WEB_FIXES_COMPLETE.md` for Web mode fixes
- `registry/orchestrator/reports/PHASE_5_WEB_FINAL_FIXES.md` for final Web dependencies

---

End of PHASE_5 Execution Plan
