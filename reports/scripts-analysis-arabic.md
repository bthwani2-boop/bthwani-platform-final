# تقرير تحليل شامل لسكربتات scripts/ - التقرير الرقمي الكامل

**تاريخ التحليل:** 2025-12-06  
**إجمالي السكربتات:** 291 سكربت  
**طريقة التحليل:** فحص آلي كامل مع تحليل المراجع والتكرارات

---

## 📊 الملخص التنفيذي

### الإحصائيات الرئيسية

| المقياس | العدد | النسبة المئوية | الوصف |
|---------|------|----------------|-------|
| **إجمالي السكربتات** | 291 | 100% | جميع ملفات `.ps1`, `.ts`, `.js`, `.py`, `.bat`, `.sh`, `.mjs` |
| **سكربتات نشطة (للاحتفاظ)** | 66 | 22.7% | مستخدمة في `package.json` أو مُستدعاة من سكربتات أخرى |
| **سكربتات قديمة/مكتملة** | 2 | 0.7% | مُعلّمة كـ `broken` أو `temp` |
| **مرشحة للحذف/النقل** | 225 | 77.3% | غير مستخدمة في أي مكان |

### التصنيف حسب النوع

| نوع الملف | العدد | النسبة | الملاحظات |
|-----------|------|--------|-----------|
| **PowerShell (.ps1)** | 162 | 55.7% | الغالبية العظمى |
| **TypeScript (.ts)** | 52 | 17.9% | سكربتات حديثة |
| **Python (.py)** | 45 | 15.5% | سكربتات تحليل ومعالجة |
| **JavaScript (.js)** | 24 | 8.2% | سكربتات Node.js |
| **Shell (.sh)** | 3 | 1.0% | سكربتات Linux/Mac |
| **Module JS (.mjs)** | 3 | 1.0% | ES Modules |
| **Batch (.bat)** | 2 | 0.7% | سكربتات Windows بسيطة |

---

## ✅ السكربتات النشطة (66 سكربت - 22.7%)

### السكربتات المُشار إليها في package.json (34 سكربت)

هذه السكربتات مستخدمة فعلياً عبر أوامر `npm run`:

#### **Build & OpenAPI** (3)
- `scripts/build-master-openapi.ts` - بناء Master OpenAPI
- `scripts/generate-tailwind-config.ts` - توليد إعدادات Tailwind
- `scripts/parity-dashboard.js` - لوحة تحكم Parity

#### **Validation & Guards** (25)
- `scripts/check-routes-parity.ts` - فحص تكافؤ المسارات
- `scripts/check-all-ops-parity.ps1` - فحص تكافؤ العمليات
- `scripts/guards/run_all_guards.ts` - تشغيل جميع Guards
- `scripts/guards/META_GUARDS/*.ts` - (11 سكربت) Guards متعددة
- `scripts/guard-*-tokens.ts` - (5 سكربتات) فحص Design Tokens
- `scripts/pre-deployment-validation.ps1` - التحقق قبل النشر

#### **Development Tools** (6)
- `scripts/start-service.js` - بدء الخدمات
- `scripts/stop-services.js` - إيقاف الخدمات
- `scripts/setup-observability.js` - إعداد المراقبة
- `scripts/performance-test-dsh-orders.ts` - اختبارات الأداء
- `scripts/security-test-dsh-orders.ts` - اختبارات الأمان
- `scripts/migrate-colors.ts` - ترحيل الألوان

### السكربتات المُستدعاة من سكربتات أخرى (32 سكربت إضافية)

- `scripts/repo-orchestrator.ps1` - منسق المستودع الرئيسي (3051 سطر!)
- `scripts/orchestrator/**/*.ps1` - (15+ سكربت) مكونات Orchestrator
- `scripts/run-repo-orchestrator.ps1` - مشغل Orchestrator
- `scripts/analyze_repo_structure.ps1` - مُستدعى من سكربتات أخرى

---

## ❌ السكربتات غير المستخدمة (225 سكربت - 77.3%)

### التصنيف التفصيلي

#### 1. **سكربتات Analysis (تحليل)** - 35 سكربت
```
- comprehensive-*-analysis.ts (3 سكربتات)
- analyze-*.ps1/py (18 سكربت)
- deep-repo-analysis.ts
- waves_14_20_complete_analysis.ps1 (موجة محددة)
... وغيرها
```
**الحكم:** معظمها سكربتات تحليل لمراحل سابقة. يمكن أرشفتها.

#### 2. **سكربتات Extraction (استخراج)** - 12 سكربت
```
- extract-backend-routes.py (2 إصدارات)
- extract-frontend-routes.py (2 إصدارات)
- extract-openapi-operations.py (2 إصدارات)
- extract-background-operations.py (2 إصدارات)
- extract-dashboard-actions.py (2 إصدارات)
... وغيرها
```
**الحكم:** مكررة (نسختين: عادية و comprehensive). يمكن دمجها أو حذف النسخة القديمة.

#### 3. **سكربتات Apply/Fix (تطبيق/إصلاح)** - 25 سكربت
```
- apply-100-percent-accuracy.ts
- apply-all-improvements-100-percent.ts
- apply-priority1-patches.ts
- fix-*-violations.js (2 سكربتات)
- fix-*-fixes.ps1 (6 سكربتات)
... وغيرها
```
**الحكم:** معظمها تم تنفيذها لمرة واحدة. يمكن أرشفتها بعد التأكد من إكمال المهمة.

#### 4. **سكربتات Operations (عمليات)** - 28 سكربت
```
- add_operations_to_*.py (6 سكربتات)
- add_*_to_universe.ps1 (4 سكربتات)
- ops-*.ps1 (8 سكربتات)
- classify_*.py (2 سكربتات)
... وغيرها
```
**الحكم:** سكربتات مرحلة بناء Operations Universe. يمكن أرشفتها إذا اكتملت.

#### 5. **سكربتات Build (بناء)** - 12 سكربت
```
- build-*-from-sources.ps1 (3 سكربتات)
- build-ops-*.ps1 (3 سكربتات)
- build_dsh_artifacts.py
... وغيرها
```
**الحكم:** سكربتات بناء مخصصة. مراجعة إذا كانت لا تزال مطلوبة.

#### 6. **سكربتات Cleanup (تنظيف)** - 15 سكربت
```
- cleanup_*.ps1 (12 سكربت)
- final_100_percent_cleanup_complete.ps1
- complete_auto_cleanup.ps1
... وغيرها
```
**الحكم:** بعضها تم تنفيذه. يمكن أرشفة السكربتات المكتملة.

#### 7. **سكربتات Final/Completion (نهائية)** - 8 سكربتات
```
- final_100_percent_cleanup_complete.ps1
- final_ssot_approval.ps1
- final_70_coverage_push.py
- final_celebration.ps1
- final_push_to_70.py
- final_gap_resolution.ps1
... وغيرها
```
**الحكم:** 🏁 **سكربتات تنفيذ لمرة واحدة**. تم تنفيذها بالفعل. **آمنة للحذف بعد التأكد**.

#### 8. **سكربتات Wave (موجات)** - 5 سكربتات
```
- WAVE2_COMPLETE_DEEP_EXECUTION.ps1
- WAVE2_EXECUTION_SCRIPT.ps1
- waves_14_20_complete_analysis.ps1
- append-ops-from-gaps-wave1-to-master-inventory.ps1
- build-ops-gaps-wave1-from-bucket.ps1
```
**الحكم:** 🌊 **سكربتات مراحل محددة**. تم تنفيذها. **آمنة للأرشفة**.

#### 9. **سكربتات Dev Tools (أدوات التطوير)** - 8 سكربتات
```
- cursor-agent-*-reset.ps1 (2 سكربتات)
- agent-terminal-diagnostics.ps1
- check-cursor-terminal-health.ps1
- bthwani-agent-*.ps1 (2 سكربتات)
... وغيرها
```
**الحكم:** سكربتات تشخيصية محددة. يمكن الاحتفاظ ببعضها.

#### 10. **سكربتات Guards غير المستخدمة** - 15+ سكربت
```
- guard-*.ts/js/mjs (عدة سكربتات)
- guards/*.js (عدة سكربتات)
```
**الحكم:** بعضها قديم. تم استبداله بـ META_GUARDS.

#### 11. **سكربتات أخرى** - 60+ سكربت
- سكربتات Generate (12 سكربت)
- سكربتات Validation (10 سكربتات)
- سكربتات Deployment (4 سكربتات)
- سكربتات Testing (4 سكربتات)
- سكربتات Git Utilities (3 سكربتات)
- وغيرها...

---

## 🚫 السكربتات المعطلة/المؤقتة (2 سكربت)

### 1. **git-mv-terminal-root-diag.broken-20251205_083410.ps1**
- **الحالة:** 🚫 **BROKEN** (معطّل)
- **الحجم:** 251 سطر
- **التاريخ:** 2025-12-05
- **الحكم:** **آمن للحذف** - ملف معطّل بشكل صريح

### 2. **temp-commit.ps1**
- **الحالة:** 📝 **TEMP** (مؤقت)
- **الحجم:** 19 سطر
- **الحكم:** **آمن للحذف** - ملف مؤقت

---

## 🔄 السكربتات المكررة (12 نمط تكرار)

### أنماط التكرار المكتشفة:

#### 1. **analyze_ia_maps** (2 ملفات)
- `scripts/analyze_ia_maps.ps1`
- `scripts/analyze_ia_maps.py`
**التوصية:** دمج الوظائف أو الاحتفاظ بنسخة واحدة (الأحدث).

#### 2. **build-master-openapi** (2 ملفات)
- `scripts/build-master-openapi.js` (390 سطر)
- `scripts/build-master-openapi.ts` (1009 سطر) ⭐ **مستخدم في package.json**
**التوصية:** حذف `.js` القديم، الاحتفاظ بـ `.ts` فقط.

#### 3. **extract-backend-routes** (2 ملفات)
- `scripts/extract-backend-routes.py`
- `scripts/extract-backend-routes-enhanced.py`
**التوصية:** الاحتفاظ بـ `enhanced` فقط.

#### 4. **extract-frontend-routes** (2 ملفات)
- `scripts/extract-frontend-routes.py`
- `scripts/extract-frontend-routes-comprehensive.py`
**التوصية:** دمج الوظائف في نسخة واحدة.

#### 5. **extract-openapi-operations** (2 ملفات)
- `scripts/extract-openapi-operations.py`
- `scripts/extract-openapi-operations-comprehensive.py`
**التوصية:** الاحتفاظ بالنسخة الشاملة فقط.

#### 6. **extract-background-operations** (2 ملفات)
- `scripts/extract-background-operations.py`
- `scripts/extract-background-operations-comprehensive.py`
**التوصية:** الاحتفاظ بالنسخة الشاملة فقط.

#### 7. **extract-dashboard-actions** (2 ملفات)
- `scripts/extract-dashboard-actions.py`
- `scripts/extract-dashboard-actions-comprehensive.py`
**التوصية:** الاحتفاظ بالنسخة الشاملة فقط.

#### 8. **deploy-production** (2 ملفات)
- `scripts/deploy-production.ps1`
- `scripts/deploy-production.sh`
**التوصية:** الاحتفاظ بالنسختين (Windows/Linux).

#### 9. **deploy-production-all-services** (2 ملفات)
- `scripts/deploy-production-all-services.ps1`
- `scripts/deploy-production-all-services.sh`
**التوصية:** الاحتفاظ بالنسختين (Windows/Linux).

#### 10. **pre-deployment-validation** (2 ملفات)
- `scripts/pre-deployment-validation.ps1` ⭐ **مستخدم في package.json**
- `scripts/pre-deployment-validation.sh`
**التوصية:** الاحتفاظ بالنسختين (Windows/Linux).

#### 11. **repo-structure-guard** (2 ملفات)
- `scripts/guards/repo-structure-guard.ps1`
- `scripts/guards/repo-structure-guard-simple.ps1`
**التوصية:** مراجعة الوظائف والاحتفاظ بالأنسب.

#### 12. **analyze_universe_duplicates** (2 ملفات)
- `scripts/analyze_universe_duplicates.ps1`
- `scripts/analyze_universe_duplicates.py`
**التوصية:** دمج الوظائف أو الاحتفاظ بنسخة واحدة.

---

## 💡 التوصيات التفصيلية

### 🔴 أولوية عالية - آمنة للحذف الفوري (2 سكربت)

1. ✅ `scripts/git-mv-terminal-root-diag.broken-20251205_083410.ps1`
   - **السبب:** ملف معطّل بشكل صريح
   - **الإجراء:** حذف مباشر

2. ✅ `scripts/temp-commit.ps1`
   - **السبب:** ملف مؤقت (19 سطر فقط)
   - **الإجراء:** حذف مباشر

### 🟡 أولوية متوسطة - مراجعة وأرشفة (8-10 سكربتات Final/Wave)

#### سكربتات Final (مكتملة):
- `final_100_percent_cleanup_complete.ps1`
- `final_ssot_approval.ps1`
- `final_70_coverage_push.py`
- `final_push_to_70.py`
- `final_gap_resolution.ps1`
- `final_celebration.ps1`

#### سكربتات Wave (موجات محددة):
- `WAVE2_COMPLETE_DEEP_EXECUTION.ps1`
- `WAVE2_EXECUTION_SCRIPT.ps1`
- `waves_14_20_complete_analysis.ps1`
- `append-ops-from-gaps-wave1-to-master-inventory.ps1`
- `build-ops-gaps-wave1-from-bucket.ps1`

**الإجراء المقترح:**
1. التأكد من اكتمال تنفيذها
2. نقلها إلى `legacy/scripts/final/` أو `legacy/scripts/waves/`
3. توثيق الغرض من كل سكربت قبل النقل

### 🟢 أولوية منخفضة - دمج/تنظيف التكرارات (12 نمط)

1. **دمج سكربتات Extraction:**
   - الاحتفاظ بالنسخة `comprehensive` فقط من كل نمط
   - حذف النسخة العادية

2. **دمج سكربتات التحليل:**
   - `analyze_ia_maps`: الاحتفاظ بنسخة واحدة (Python أو PowerShell)
   - `analyze_universe_duplicates`: نفس الشيء

3. **حذف الملفات القديمة:**
   - `build-master-openapi.js` (الاحتفاظ بـ `.ts` فقط)

### 📦 أرشفة جماعية - حسب الفئة (200+ سكربت)

#### خطة الأرشفة المقترحة:

```
legacy/
└── scripts/
    ├── final/           # سكربتات Final (8 سكربتات)
    ├── waves/           # سكربتات Wave (5 سكربتات)
    ├── analysis/        # سكربتات التحليل القديمة (35 سكربت)
    ├── extraction/      # سكربتات الاستخراج القديمة (12 سكربت)
    ├── apply-fix/       # سكربتات Apply/Fix المكتملة (25 سكربت)
    ├── operations/      # سكربتات Operations المكتملة (28 سكربت)
    ├── build/           # سكربتات Build القديمة (12 سكربت)
    ├── cleanup/         # سكربتات Cleanup المكتملة (15 سكربت)
    └── other/           # باقي السكربتات غير المصنفة (60+ سكربت)
```

---

## 📈 التحليل العددي المفصل

### توزيع السكربتات حسب الحجم:

| نطاق الأسطر | عدد السكربتات | النسبة | الملاحظات |
|-------------|--------------|--------|-----------|
| 0-50 | ~45 | 15.5% | سكربتات بسيطة/مؤقتة |
| 51-150 | ~95 | 32.6% | سكربتات متوسطة |
| 151-300 | ~85 | 29.2% | سكربتات معقدة |
| 301-500 | ~40 | 13.7% | سكربتات كبيرة |
| 500+ | ~26 | 8.9% | سكربتات ضخمة |

### أكبر السكربتات:

1. `repo-orchestrator.ps1` - **3051 سطر** (مستخدم ✅)
2. `comprehensive-all-services-analysis.ts` - **687 سطر** (غير مستخدم ❌)
3. `comprehensive-deep-analysis.ts` - **642 سطر** (غير مستخدم ❌)
4. `build-master-openapi.ts` - **1009 سطر** (مستخدم ✅)
5. `auto_dsh_audit.py` - **778 سطر** (غير مستخدم ❌)

### نسبة الاستخدام الفعلي:

- **مستخدمة في package.json:** 34/291 = **11.7%**
- **مستخدمة من سكربتات أخرى:** 32/291 = **11.0%**
- **إجمالي النشطة:** 66/291 = **22.7%**
- **غير مستخدمة نهائياً:** 225/291 = **77.3%**

---

## ✅ قائمة الحفظ (66 سكربت نشطة)

### السكربتات الأساسية (يجب الحفظ):
1. جميع السكربتات في `package.json` (34 سكربت)
2. `repo-orchestrator.ps1` والمكونات المرتبطة
3. `scripts/orchestrator/**/*.ps1` (جميع مكونات Orchestrator)
4. `scripts/guards/**/*.ts` (جميع Guards النشطة)

### السكربتات المرتبطة بـ CI/CD:
- `scripts/pre-deployment-validation.ps1/.sh`
- `scripts/build-master-openapi.ts`
- جميع Guards في `scripts/guards/META_GUARDS/`

---

## 🎯 خطة العمل المقترحة

### المرحلة 1: التنظيف الفوري (يوم واحد)
1. ✅ حذف السكربتات المعطلة/المؤقتة (2 سكربت)
2. ✅ حذف `build-master-openapi.js` القديم

### المرحلة 2: دمج التكرارات (يومين)
1. دمج سكربتات Extraction (6 أنماط)
2. دمج سكربتات التحليل (2 نمط)
3. مراجعة سكربتات Deployment (الاحتفاظ بالنسختين)

### المرحلة 3: الأرشفة (أسبوع)
1. نقل سكربتات Final/Wave (13 سكربت)
2. أرشفة سكربتات Analysis (35 سكربت)
3. أرشفة سكربتات Apply/Fix المكتملة (25 سكربت)
4. أرشفة باقي السكربتات غير المستخدمة (150+ سكربت)

### المرحلة 4: التوثيق (يوم)
1. إنشاء `scripts/README.md` محدث
2. توثيق السكربتات النشطة
3. إنشاء فهرس للـ legacy scripts

---

## 📊 الخلاصة الرقمية

| المقياس | القيمة | التفاصيل |
|---------|--------|----------|
| **إجمالي السكربتات** | 291 | 100% |
| **النشطة** | 66 | 22.7% |
| **غير المستخدمة** | 225 | 77.3% |
| **معطلة/مؤقتة** | 2 | 0.7% |
| **مكررة** | ~24 | 8.2% |
| **آمنة للحذف** | 2 | فورية |
| **آمنة للأرشفة** | ~200 | بعد المراجعة |
| **يجب الحفظ** | 66 | بدون استثناء |

---

## 🔍 ملاحظات مهمة

1. **سكربتات Orchestrator:** نظام كامل متكامل. **لا تلمس** إلا بعد فهم معماري كامل.

2. **سكربتات Guards:** نظام حراسة مهم. الاحتفاظ بجميع السكربتات في `META_GUARDS/`.

3. **سكربتات Final/Wave:** تم تنفيذها لمرة واحدة. آمنة للأرشفة بعد التأكد.

4. **سكربتات Extraction المكررة:** دمجها سيوفر ~3000 سطر كود غير ضروري.

5. **التوازن:** 77% من السكربتات غير مستخدمة يشير إلى حاجة حقيقية للتنظيف.

---

**تاريخ التقرير:** 2025-12-06  
**أداة التحليل:** `scripts/analyze-scripts-usage.ts`  
**التقرير الإنجليزي:** `reports/scripts-usage-analysis.md`

