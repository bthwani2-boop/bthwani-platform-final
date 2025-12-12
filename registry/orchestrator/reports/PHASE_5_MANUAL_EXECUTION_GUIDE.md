# PHASE_5: Manual Execution Guide - إصلاح جذري شامل

**Generated:** 2025-12-12  
**Last Updated:** 2025-12-12  
**Status:** ✅ **READY FOR MANUAL EXECUTION**  
**Mode:** Zero Tolerance for ERR_PNPM_* + Version Consistency

---

## 📋 Pre-Execution Checklist

### ✅ ما تم إنجازه تلقائياً:

- ✅ **Workspace Packages Created:**
  - `packages/http-core/` ✅
  - `packages/api-types/` ✅
  - `packages/api-clients/` ✅ (كان موجوداً)

- ✅ **Dependency Versions Fixed & Unified:**
  - `tsconfig-paths@^4.2.1` → `^4.2.0` (10 services) ✅
  - `@mikro-orm/migrations@^2.0.0` → `^6.0.0` (srv-dsh) ✅
  - `@mikro-orm/seeder@^2.0.0` → `^6.0.0` (srv-dsh) ✅
  - **Root package.json:** React/React-DOM `^19.0.0` → `18.2.0` ✅
  - **Apps:** React Native `0.72.7` → `0.72.10` (3 apps) ✅
  - **Apps:** React `^18.3.1` → `18.2.0` (app-captain) ✅
  - **Apps:** Axios `^1.6.2` → `^1.13.2` (4 apps) ✅
  - **Services:** TypeScript `^5.0.0` → `~5.3.3` (11 services) ✅
  - **app-user:** إضافة `react-dom` و `react-native-web` لـ Expo Web ✅

- ✅ **Scripts Created/Updated:**
  - `scripts/orchestrator/tools/fix-dependencies-radical-complete.ps1` ✅
  - `scripts/orchestrator/tools/guard-dependency-parity-all.ps1` ✅ (محسّن)
  - `scripts/orchestrator/tools/audit-all-versions.ps1` ✅ (جديد - فحص شامل)

- ✅ **Build Policy & Configuration:**
  - `docs/governance/BUILD_POLICY.md` ✅ (سياسة البناء الموحدة + baseline شامل)
  - `.nvmrc` ✅ (Node.js 20.9.0)
  - `.npmrc` ✅ (pnpm@10.22.0 enforcement)
  - Root `package.json` updated with `engines` and `pnpm.overrides` ✅ (baseline شامل)

- ✅ **Baseline Versions Unified (pnpm.overrides):**
  - Frontend: React `18.2.0`, React-DOM `18.2.0`, React Native `0.72.10`, Expo `~49.0.0`
  - Backend: NestJS `^10.3.0`, MikroORM `^6.6.0`
  - Tools: TypeScript `~5.3.3`, Axios `^1.13.2`, RxJS `^7.8.1`

---

## 🚀 أوامر التنفيذ اليدوي

### الخطوة 1: التحقق من الحالة الحالية

```powershell
# الانتقال إلى جذر المستودع
Set-Location C:\Users\b\Documents\GitHub\bthwani-platform

# التحقق من workspace packages
Test-Path packages\http-core\package.json
Test-Path packages\api-types\package.json

# التحقق من إصلاحات dependencies
Get-Content services\srv-dsh\package.json | Select-String -Pattern "@mikro-orm/(migrations|seeder)"
```

**النتيجة المتوقعة:**
- ✅ `packages/http-core/package.json` = True
- ✅ `packages/api-types/package.json` = True
- ✅ `@mikro-orm/migrations": "^6.0.0"`
- ✅ `@mikro-orm/seeder": "^6.0.0"`

---

### الخطوة 2: تشغيل السكربت الشامل

```powershell
# الانتقال إلى جذر المستودع
Set-Location C:\Users\b\Documents\GitHub\bthwani-platform

# تشغيل السكربت مع حفظ Log
pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts\orchestrator\tools\fix-dependencies-radical-complete.ps1" 2>&1 | Tee-Object -FilePath "registry\orchestrator\reports\phase-5-installation-execution.log"
```

**ما يفعله السكربت:**
1. ✅ (A) فحص شامل لجميع package.json
2. ✅ (B) إصلاح جذري + backup
3. ✅ (C) تنظيف جذري (node_modules + lockfile + pnpm store)
4. ✅ (D) تثبيت من الجذر: `pnpm install`
5. ✅ (E) تحقق رقمي شامل
6. ✅ (F) تعليمات الاختبار

**المدة المتوقعة:** 5-15 دقيقة (حسب سرعة الإنترنت)

---

### الخطوة 3: التحقق من النجاح

بعد اكتمال السكربت، تحقق من:

```powershell
# 1. التحقق من pnpm install success
# (يجب أن يكون ExitCode = 0)

# 2. التحقق من lockfile
Test-Path pnpm-lock.yaml
# Expected: True

# 3. التحقق من expo في app-user
Test-Path apps\app-user\node_modules\expo
# أو
Test-Path node_modules\expo
# Expected: True (أحدهما على الأقل)

# 4. التحقق من expo version
cd apps\app-user
pnpm exec expo --version
# Expected: رقم إصدار (مثل 49.0.0)

# 5. التحقق من expo start --web command
pnpm exec expo start --web --help
# Expected: عرض help بدون أخطاء
```

---

### الخطوة 4: اختبار Web Mode

```powershell
# الانتقال إلى app-user
cd C:\Users\b\Documents\GitHub\bthwani-platform\apps\app-user

# بدء Web Mode
pnpm exec expo start --web
```

**النتيجة المتوقعة:**
```
Starting project at C:\Users\b\Documents\GitHub\bthwani-platform\apps\app-user
Starting Metro Bundler
Web is waiting on http://localhost:19006
```

**التحقق:**
- ✅ لا توجد أخطاء `ConfigError: expo not installed`
- ✅ Web server يبدأ على `http://localhost:19006`
- ✅ المتصفح يفتح تلقائياً (أو يمكن فتحه يدوياً)

---

## 🔍 معايير النجاح الرقمي (Success Criteria)

### يجب أن تتحقق جميع البنود التالية:

| Check | Command | Expected Result | Status |
|-------|---------|----------------|--------|
| **1. pnpm install success** | `$LASTEXITCODE -eq 0` | ExitCode = 0 | ⬜ |
| **2. lockfile exists** | `Test-Path pnpm-lock.yaml` | True | ⬜ |
| **3. No ERR_PNPM_*** | Check install log | No errors | ⬜ |
| **4. expo installed** | `Test-Path apps\app-user\node_modules\expo` OR `Test-Path node_modules\expo` | True | ⬜ |
| **5. expo version works** | `pnpm -C apps\app-user exec expo --version` | Version number | ⬜ |
| **6. expo web command** | `pnpm -C apps\app-user exec expo start --web --help` | Help displayed | ⬜ |

---

## 📝 أوامر سريعة للصق

### الأمر الكامل (نسخ ولصق):

```powershell
# ============================================================
# PHASE_5: Radical Complete Fix - Manual Execution
# ============================================================

# 1. الانتقال إلى جذر المستودع
Set-Location C:\Users\b\Documents\GitHub\bthwani-platform

# 2. تشغيل السكربت الشامل
pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts\orchestrator\tools\fix-dependencies-radical-complete.ps1" 2>&1 | Tee-Object -FilePath "registry\orchestrator\reports\phase-5-installation-execution.log"

# 3. بعد اكتمال السكربت، التحقق من النجاح
Write-Host "`n=== Verification ===" -ForegroundColor Cyan
Test-Path pnpm-lock.yaml
Test-Path node_modules\expo
Test-Path apps\app-user\node_modules\expo

# 4. اختبار expo
cd apps\app-user
pnpm exec expo --version
pnpm exec expo start --web --help
```

---

## 🛡️ Dependency Parity Guard (حارس التكافؤ)

بعد التثبيت الناجح، قم بتشغيل حارس التكافؤ للتحقق من عدم وجود انحراف في الإصدارات:

```powershell
# تشغيل حارس التكافؤ
pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts\orchestrator\tools\guard-dependency-parity-all.ps1"
```

**ما يفحصه الحارس:**
- ✅ **Version Drift**: اختلاف إصدارات المكتبات المشتركة عن baseline في `pnpm.overrides`
- ✅ **Expo Web Readiness**: وجود `react-dom` و `react-native-web` في Expo apps
- ✅ **Workspace Validation**: التحقق من صحة استخدام `workspace:*`
- ✅ **Baseline Coverage**: فحص baseline شامل (14 package)

**النتيجة المتوقعة:**
```
[INFO] Loaded 14 baseline versions from root package.json pnpm.overrides
[OK]   No dependency drift detected. Parity OK.
[OK]   ✅ Dependency parity guard PASSED
```

**في حالة الفشل:**
- راجع `docs/governance/BUILD_POLICY.md` للتعليمات
- صحح الإصدارات في `package.json` المذكورة
- أعد تشغيل الحارس

---

## 🔍 Version Audit (فحص شامل للإصدارات)

قبل البدء بالبناء، قم بفحص شامل لجميع الإصدارات:

```powershell
# فحص شامل للإصدارات
pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts\orchestrator\tools\audit-all-versions.ps1" -JsonOutput
```

**ما يفحصه السكربت:**
- ✅ فحص جميع package.json (29 ملف)
- ✅ اكتشاف التناقضات تلقائياً
- ✅ مقارنة مع baseline في `pnpm.overrides`
- ✅ إنشاء تقارير JSON و Markdown

**النتيجة المتوقعة:**
- ✅ **0 مشاكل حرجة** (issues)
- ⚠️ تحذيرات (false positives - ranges طبيعية)

**التقارير المُنشأة:**
- `registry/orchestrator/reports/version-audit-YYYYMMDD-HHMMSS.json`
- `registry/orchestrator/reports/version-audit-execution.log`

---

## ⚠️ في حالة الفشل

### إذا فشل `pnpm install`:

1. **فحص Log:**
   ```powershell
   Get-Content registry\orchestrator\reports\phase-5-installation-execution.log | Select-String -Pattern "ERR_PNPM"
   ```

2. **البحث عن "No matching version":**
   ```powershell
   Get-Content registry\orchestrator\reports\phase-5-installation-execution.log | Select-String -Pattern "No matching version"
   ```

3. **إصلاح المشكلة يدوياً:**
   - حدد package.json المسبب
   - صحح الإصدار
   - أعد تشغيل السكربت

### إذا نجح `pnpm install` لكن expo غير مثبت:

1. **التحقق من workspace resolution:**
   ```powershell
   pnpm list expo --filter app-user
   ```

2. **محاولة تثبيت expo مباشرة:**
   ```powershell
   cd apps\app-user
   pnpm add expo@~49.0.0
   ```

---

## 📊 التقارير المُنشأة

بعد التنفيذ، ستجد:

1. **Execution Log:**
   - `registry/orchestrator/reports/phase-5-installation-execution.log`

2. **Execution Report:**
   - `registry/orchestrator/reports/phase-5-radical-complete-fix-YYYYMMDD-HHMMSS.json`

3. **Backups:**
   - `registry/orchestrator/backups/YYYYMMDD-HHMMSS/`

4. **Dependency Parity Guard Log:**
   - `registry/orchestrator/reports/guard-dependency-parity-all.log` (عند تشغيل الحارس)

---

## 📚 مراجع إضافية

- **[BUILD_POLICY.md](../../../docs/governance/BUILD_POLICY.md)**: السياسة الموحدة للبناء وإدارة التبعيات (محدث - baseline شامل)
- **[VERSIONING_POLICY.md](../../../docs/VERSIONING_POLICY.md)**: سياسة إدارة الإصدارات
- **[VERSION_AUDIT_COMPLETE.md](./VERSION_AUDIT_COMPLETE.md)**: تقرير فحص الإصدارات النهائي
- **[VERSION_FIXES_APPLIED.md](./VERSION_FIXES_APPLIED.md)**: تقرير الإصلاحات المطبقة

## 📊 Baseline Versions (المرجع الموحد)

جميع الإصدارات التالية موحدة في `pnpm.overrides`:

```json
{
  "react": "18.2.0",
  "react-dom": "18.2.0",
  "react-native": "0.72.10",
  "react-native-web": "^0.19.10",
  "expo": "~49.0.0",
  "@nestjs/core": "^10.3.0",
  "@nestjs/common": "^10.3.0",
  "@nestjs/platform-express": "^10.3.0",
  "@mikro-orm/core": "^6.6.0",
  "@mikro-orm/postgresql": "^6.6.0",
  "@mikro-orm/nestjs": "^6.1.1",
  "typescript": "~5.3.3",
  "axios": "^1.13.2",
  "rxjs": "^7.8.1"
}
```

**ملاحظة:** `pnpm.overrides` سيفرض هذه الإصدارات تلقائياً عند `pnpm install`.

---

## ✅ Checklist النهائي

### التثبيت والبناء:
- [ ] السكربت اكتمل بنجاح (ExitCode = 0)
- [ ] `pnpm-lock.yaml` موجود
- [ ] لا توجد أخطاء `ERR_PNPM_*` في log
- [ ] `expo` مثبت (في app أو root node_modules)
- [ ] `pnpm exec expo --version` يعمل
- [ ] `pnpm exec expo start --web --help` يعمل
- [ ] `pnpm exec expo start --web` يبدأ بدون أخطاء تثبيت

### Version Consistency:
- [ ] **Version Audit** يمر بنجاح (0 مشاكل حرجة)
- [ ] **Dependency Parity Guard** يمر بنجاح (لا توجد version drift)
- [ ] جميع Apps متوافقة مع baseline (React, React Native, Axios)
- [ ] جميع Services متوافقة مع baseline (TypeScript)
- [ ] Expo Web dependencies موجودة في app-user (react-dom, react-native-web)

### Configuration:
- [ ] `.nvmrc` موجود ويحدد Node.js 20.9.0
- [ ] `.npmrc` موجود ويحدد pnpm@10.22.0
- [ ] Root `package.json` يحتوي على `engines` و `pnpm.overrides` (14 package)
- [ ] `docs/governance/BUILD_POLICY.md` موجود ويحتوي على baseline شامل

---

---

## 🎯 الخطوة التالية المباشرة

**الآن ابدأ بالترتيب التالي:**

### 1. التحقق من Version Consistency (2 دقيقة)
```powershell
pwsh scripts\orchestrator\tools\audit-all-versions.ps1 -JsonOutput
pwsh scripts\orchestrator\tools\guard-dependency-parity-all.ps1
```

### 2. تثبيت التبعيات (5-15 دقيقة)
```powershell
# إذا node_modules موجود:
pnpm install --frozen-lockfile

# أو إذا تريد تثبيت نظيف:
pwsh scripts\orchestrator\tools\fix-dependencies-radical-complete.ps1
```

### 3. اختبار Expo Web Mode - app-user (2 دقيقة)
```powershell
cd apps\app-user
pnpm exec expo start --web
```

### 4. Daily Development Mode - جميع التطبيقات (10-20 دقيقة)
```powershell
# افتح 4 terminals منفصلة:
# Terminal 1: cd apps\app-user && pnpm exec expo start
# Terminal 2: cd apps\app-partner && pnpm exec expo start
# Terminal 3: cd apps\app-captain && pnpm exec expo start
# Terminal 4: cd apps\app-field && pnpm exec expo start
```

### 5. Web Apps Development (5 دقائق)
```powershell
# Terminal 5: cd web\dashboards && pnpm dev
# Terminal 6: cd web\webapp && pnpm dev
# Terminal 7: cd web\website && pnpm dev
```

### 6. Backend Services Development (حسب الحاجة)
```powershell
# Terminal 8: cd services\srv-dsh && pnpm start:dev
# (كرر لخدمات أخرى حسب الحاجة)
```

**للتفاصيل الكاملة:** راجع `PHASE_5_COMPLETE_NEXT_STEPS.md`

---

**جاهز للتنفيذ!** 🚀

ابدأ بالخطوة 1 (Version Audit) ثم اتبع الترتيب أعلاه.

