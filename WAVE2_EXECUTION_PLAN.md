# 🎯 Wave 2: Full Tree Cleanup & Reconciliation - خطة التنفيذ التفصيلية

**التاريخ:** 2025-12-05  
**الحالة:** ✅ جاهز للتنفيذ  
**المستند المرجعي:** WAVE2_DEEP_ANALYSIS_REPORT.md

---

## 📋 نظرة عامة

هذه الخطة تغطي تنظيف وتنظيم شامل لجميع الملفات والمجلدات داخل الشجرة المعتمدة، مع احترام كامل لما تم في Wave 1 وعدم كسر أي شيء في الكود.

### المبادئ الأساسية:
1. ✅ **استخدام git mv فقط** - لا حذف نهائي
2. ✅ **تحديث المسارات** بعد كل نقل
3. ✅ **التحقق من عدم كسر الكود** بعد كل Batch
4. ✅ **توثيق كل عملية** في التقرير النهائي

---

## 🔄 Batches التنفيذ

### Batch 1: تنظيف apps/ (Mobile Apps)

#### المهام:
1. ✅ **نقل ملفات backup:**
   ```powershell
   git mv apps/app-user/TRACEABILITY.json.backup2 delete/apps/app-user/TRACEABILITY.json.backup2
   git mv apps/app-partner/TRACEABILITY.json.backup2 delete/apps/app-partner/TRACEABILITY.json.backup2
   git mv apps/app-captain/TRACEABILITY.json.backup2 delete/apps/app-captain/TRACEABILITY.json.backup2
   git mv apps/app-field/TRACEABILITY.json.backup2 delete/apps/app-field/TRACEABILITY.json.backup2
   ```

#### التحقق:
- ✅ لا توجد imports مكسورة
- ✅ لا توجد أخطاء build
- ✅ الملفات الحية (TRACEABILITY.json) تعمل بشكل صحيح

#### الوقت المتوقع: 5 دقائق

---

### Batch 2: تنظيف web/ (Web Surfaces)

#### المهام:
1. ✅ **نقل ملفات backup:**
   ```powershell
   git mv web/website/TRACEABILITY.json.backup2 delete/web/website/TRACEABILITY.json.backup2
   git mv web/webapp/TRACEABILITY.json.backup2 delete/web/webapp/TRACEABILITY.json.backup2
   git mv web/dashboards/TRACEABILITY.json.backup2 delete/web/dashboards/TRACEABILITY.json.backup2
   ```

2. ⚠️ **نقل examples/ إلى legacy/web/:**
   ```powershell
   git mv web/examples legacy/web/examples
   ```

3. ⚠️ **نقل IA_MAP.json المكررة:**
   ```powershell
   git mv web/dashboards/IA_MAP.json legacy/web/dashboards/IA_MAP.json
   git mv web/dashboards/src/IA_MAP.json legacy/web/dashboards/src/IA_MAP.json
   ```

4. ⚠️ **نقل التقارير القديمة:**
   ```powershell
   git mv web/COMPLETION_SUMMARY.md legacy/web/reports/COMPLETION_SUMMARY.md
   git mv web/WEB_SPEC_REVIEW.md legacy/web/reports/WEB_SPEC_REVIEW.md
   git mv web/WEB_SUMMARY.md legacy/web/reports/WEB_SUMMARY.md
   git mv web/WEBSITE_DEEP_ANALYSIS.md legacy/web/reports/WEBSITE_DEEP_ANALYSIS.md
   git mv web/WEBSITE_IMPROVEMENTS_SUMMARY.md legacy/web/reports/WEBSITE_IMPROVEMENTS_SUMMARY.md
   git mv web/WEBSITE_IMPROVEMENTS.md legacy/web/reports/WEBSITE_IMPROVEMENTS.md
   ```

#### التحقق:
- ✅ لا توجد imports مكسورة
- ✅ لا توجد أخطاء build
- ✅ webapp/, website/, dashboards/ تعمل بشكل صحيح

#### الوقت المتوقع: 10 دقائق

---

### Batch 3: تنظيف services/ (Backend Services)

#### المهام:
1. ⚠️ **نقل partner/ إلى legacy/services/:**
   ```powershell
   git mv services/partner legacy/services/partner
   ```

#### التحقق:
- ✅ لا توجد imports مكسورة
- ✅ لا توجد أخطاء build
- ✅ جميع services/srv-* تعمل بشكل صحيح

#### الوقت المتوقع: 5 دقائق

---

### Batch 4: تنظيف libs/ (Shared Libraries)

#### المهام:
- ✅ **لا توجد مهام** - المجلد نظيف 100%

#### التحقق:
- ✅ لا توجد مشاكل

#### الوقت المتوقع: 0 دقائق

---

### Batch 5: إنشاء ونقل contracts/ (Platform Contracts - SSoT)

#### المهام:
1. ✅ **إنشاء هيكل contracts/:**
   ```powershell
   mkdir -p contracts/master
   mkdir -p contracts/services
   mkdir -p contracts/ui
   mkdir -p contracts/trace
   mkdir -p contracts/runtime
   mkdir -p contracts/ia
   ```

2. ⚠️ **نقل Master_OpenAPI.yaml:**
   ```powershell
   git mv oas/Master_OpenAPI.yaml contracts/master/Master_OpenAPI.yaml
   ```

3. ⚠️ **نقل service contracts:**
   ```powershell
   git mv oas/services contracts/services
   ```

4. ⚠️ **نقل Master_SCREENS_CATALOG.csv:**
   ```powershell
   git mv registry/master-ops/Master_SCREENS_CATALOG.csv contracts/ui/Master_SCREENS_CATALOG.csv
   ```

5. ⚠️ **نقل Master_TRACEABILITY.csv:**
   ```powershell
   git mv registry/master-ops/Master_TRACEABILITY.csv contracts/trace/Master_TRACEABILITY.csv
   ```

6. ⚠️ **نقل Master_RUNTIME_VARS_CATALOG.csv:**
   ```powershell
   git mv registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv
   ```

7. ⚠️ **نقل IA_MAP.json:**
   ```powershell
   git mv registry/ia/IA_MAP.json contracts/ia/IA_MAP.json
   ```

8. ⚠️ **تحديث المسارات في:**
   - `package.json` (scripts)
   - `oas/orval.config.cjs`
   - `scripts/build-master-openapi.ts`
   - أي ملفات أخرى تشير إلى المسارات القديمة

#### التحقق:
- ✅ لا توجد imports مكسورة
- ✅ لا توجد أخطاء build
- ✅ `pnpm build:openapi` يعمل بشكل صحيح
- ✅ جميع المسارات محدثة

#### الوقت المتوقع: 30 دقيقة

---

### Batch 6: إنشاء ونقل TRACEABILITY/ (Trace Tables)

#### المهام:
1. ✅ **إنشاء هيكل TRACEABILITY/:**
   ```powershell
   mkdir -p TRACEABILITY/apps
   mkdir -p TRACEABILITY/web
   mkdir -p TRACEABILITY/services
   ```

2. ⚠️ **نقل TRACE_TABLE.csv:**
   ```powershell
   git mv traces/TRACE_TABLE.csv TRACEABILITY/services/TRACE_TABLE.csv
   ```

3. ⚠️ **نقل باقي ملفات traces/ إلى legacy/traces/:**
   ```powershell
   git mv traces/MISSING_USER_FACING_OPERATIONS.csv legacy/traces/MISSING_USER_FACING_OPERATIONS.csv
   git mv traces/PARITY_AMN.csv legacy/traces/PARITY_AMN.csv
   git mv traces/patches legacy/traces/patches
   git mv traces/*.csv legacy/traces/
   git mv traces/*.yaml legacy/traces/
   ```

#### التحقق:
- ✅ لا توجد imports مكسورة
- ✅ لا توجد أخطاء build

#### الوقت المتوقع: 10 دقائق

---

### Batch 7: تنظيف dashboards/ (Dashboards Configuration)

#### المهام:
1. ⚠️ **نقل DASHBOARDS_IA_MAP.json:**
   ```powershell
   git mv dashboards/DASHBOARDS_IA_MAP.json delete/dashboards/DASHBOARDS_IA_MAP.json
   ```

#### التحقق:
- ✅ لا توجد imports مكسورة
- ✅ لا توجد أخطاء build

#### الوقت المتوقع: 5 دقائق

---

### Batch 8: تنظيف artifacts/ (Build Artifacts)

#### المهام:
1. ⚠️ **نقل derived/ إلى legacy/artifacts/derived/:**
   ```powershell
   git mv artifacts/derived legacy/artifacts/derived
   ```

#### التحقق:
- ✅ لا توجد imports مكسورة
- ✅ لا توجد أخطاء build

#### الوقت المتوقع: 5 دقائق

---

### Batch 9: تنظيف scripts/ (Automation Scripts)

#### المهام:
1. ⚠️ **نقل archive/ إلى legacy/scripts/archive/:**
   ```powershell
   git mv scripts/archive legacy/scripts/archive
   ```

2. ⚠️ **نقل backups-notepad-auto-disabled/ إلى legacy/scripts/:**
   ```powershell
   git mv scripts/backups-notepad-auto-disabled legacy/scripts/backups-notepad-auto-disabled
   ```

#### التحقق:
- ✅ لا توجد imports مكسورة
- ✅ لا توجد أخطاء build

#### الوقت المتوقع: 5 دقائق

---

### Batch 10: تنظيف config/ (Meta Configuration)

#### المهام:
1. ✅ **إنشاء config/env/:**
   ```powershell
   mkdir -p config/env
   ```

#### التحقق:
- ✅ المجلد موجود

#### الوقت المتوقع: 2 دقيقة

---

### Batch 11: تنظيف docs/ (Documentation)

#### المهام:
1. ✅ **إنشاء المجلدات الناقصة:**
   ```powershell
   mkdir -p docs/brd
   mkdir -p docs/c4
   mkdir -p docs/adr
   mkdir -p docs/guides
   ```

2. ⚠️ **نقل dec/ من الجذر:**
   ```powershell
   git mv decisions docs/dec
   ```

3. ⚠️ **نقل governance/ من الجذر:**
   ```powershell
   git mv governance docs/governance
   ```

#### التحقق:
- ✅ لا توجد imports مكسورة
- ✅ لا توجد أخطاء build

#### الوقت المتوقع: 5 دقائق

---

### Batch 12: تنظيف infra/ (Infrastructure)

#### المهام:
1. ✅ **إنشاء المجلدات الناقصة:**
   ```powershell
   mkdir -p infra/k8s
   mkdir -p infra/migrations
   ```

2. ⚠️ **نقل docker/ من الجذر:**
   ```powershell
   git mv docker infra/docker
   ```

#### التحقق:
- ✅ لا توجد imports مكسورة
- ✅ لا توجد أخطاء build

#### الوقت المتوقع: 5 دقائق

---

### Batch 13: تنظيف runtime/ (Runtime Configs)

#### المهام:
1. ⚠️ **نقل RUNTIME_VARS_CATALOG.csv:**
   ```powershell
   git mv runtime/RUNTIME_VARS_CATALOG.csv contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv
   ```
   (ملاحظة: إذا كان موجوداً بالفعل في contracts/runtime/، يُحذف من runtime/)

#### التحقق:
- ✅ لا توجد imports مكسورة
- ✅ لا توجد أخطاء build

#### الوقت المتوقع: 5 دقائق

---

### Batch 14: تنظيف oas/ (OpenAPI - Legacy Location)

#### المهام:
1. ⚠️ **نقل orval.config.cjs:**
   ```powershell
   git mv oas/orval.config.cjs config/orval.config.cjs
   ```
   (أو يُبقى في oas/ إذا كان يجب أن يكون هناك)

2. ⚠️ **نقل README.md:**
   ```powershell
   git mv oas/README.md legacy/oas/README.md
   ```

3. ⚠️ **حذف المجلد oas/ بعد التأكد من نقل كل شيء:**
   - بعد Batch 5 (نقل Master_OpenAPI.yaml و services/)
   - بعد نقل orval.config.cjs و README.md
   - **تحذير:** يجب التأكد من عدم وجود ملفات أخرى مهمة في oas/

#### التحقق:
- ✅ لا توجد imports مكسورة
- ✅ لا توجد أخطاء build
- ✅ جميع المسارات محدثة

#### الوقت المتوقع: 10 دقائق

---

### Batch 15: تنظيف backups/ و snapshots/ (Legacy Locations)

#### المهام:
1. ⚠️ **نقل backups/ إلى legacy/backups/:**
   ```powershell
   git mv backups legacy/backups
   ```

2. ⚠️ **نقل snapshots/ إلى legacy/snapshots/:**
   ```powershell
   git mv snapshots legacy/snapshots
   ```

#### التحقق:
- ✅ لا توجد imports مكسورة
- ✅ لا توجد أخطاء build

#### الوقت المتوقع: 5 دقائق

---

## 📊 ملخص Batches

| Batch | المجلد | المهام | الوقت المتوقع | الأولوية |
|-------|--------|--------|---------------|----------|
| 1 | apps/ | تنظيف backup files | 5 دقائق | عالية |
| 2 | web/ | تنظيف backup + examples + تقارير | 10 دقائق | عالية |
| 3 | services/ | نقل partner/ | 5 دقائق | متوسطة |
| 4 | libs/ | لا توجد مهام | 0 دقائق | - |
| 5 | contracts/ | إنشاء هيكل + نقل Master_* | 30 دقيقة | **حرجة** |
| 6 | TRACEABILITY/ | إنشاء هيكل + نقل traces/ | 10 دقائق | **حرجة** |
| 7 | dashboards/ | نقل DASHBOARDS_IA_MAP.json | 5 دقائق | متوسطة |
| 8 | artifacts/ | نقل derived/ | 5 دقائق | متوسطة |
| 9 | scripts/ | نقل archive/ | 5 دقائق | منخفضة |
| 10 | config/ | إنشاء env/ | 2 دقيقة | منخفضة |
| 11 | docs/ | إنشاء مجلدات + نقل dec/ و governance/ | 5 دقائق | متوسطة |
| 12 | infra/ | إنشاء مجلدات + نقل docker/ | 5 دقائق | متوسطة |
| 13 | runtime/ | نقل RUNTIME_VARS_CATALOG.csv | 5 دقائق | متوسطة |
| 14 | oas/ | نقل orval.config.cjs + README.md | 10 دقائق | **حرجة** |
| 15 | backups/ + snapshots/ | نقل إلى legacy/ | 5 دقائق | عالية |

**الوقت الإجمالي المتوقع:** ~2 ساعة

---

## ⚠️ تحذيرات مهمة

### 1. تحديث المسارات:
بعد Batch 5 (contracts/) و Batch 14 (oas/)، يجب تحديث:
- `package.json` (scripts)
- `oas/orval.config.cjs` (أو `config/orval.config.cjs`)
- `scripts/build-master-openapi.ts`
- أي ملفات أخرى تشير إلى المسارات القديمة

### 2. التحقق من عدم كسر الكود:
بعد كل Batch، يجب:
- ✅ تشغيل `pnpm lint` (إن وُجد)
- ✅ تشغيل `pnpm test` (إن وُجد)
- ✅ تشغيل `pnpm build` أو `nx build` (حسب إعدادات الريبو)
- ✅ التحقق من عدم وجود imports مكسورة

### 3. الملفات الحرجة:
**ممنوع الكتابة فوق أو حذف:**
- `contracts/master/Master_OpenAPI.yaml` (بعد Batch 5)
- `contracts/ui/Master_SCREENS_CATALOG.csv` (بعد Batch 5)
- `contracts/trace/Master_TRACEABILITY.csv` (بعد Batch 5)
- `contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv` (بعد Batch 5)
- `contracts/ia/IA_MAP.json` (بعد Batch 5)
- أي ملف Master_* أو ملف حوكمة أساسي

**يجب طلب تأكيد صريح قبل أي عملية يُحتمل أن تكون مدمّرة.**

---

## ✅ قائمة التحقق النهائية

بعد انتهاء جميع Batches:

- [ ] ✅ هيكل الريبو الفعلي متطابق 100% مع الشجرة المعتمدة
- [ ] ✅ تنظيم الملفات داخل كل مجلد نظيف ومنطقي
- [ ] ✅ لا توجد ملفات Master_* أو IA أو OpenAPI أو TRACEABILITY خارج المسارات المحددة
- [ ] ✅ لا توجد مجلدات/ملفات قديمة/مكررة/متناقضة داخل apps, web, services, libs
- [ ] ✅ لا يوجد أي ضرر للكود (لا imports مكسورة، لا أخطاء build)
- [ ] ✅ جميع المسارات محدثة في package.json و scripts
- [ ] ✅ جميع الملفات المهمة موثقة في التقرير النهائي

---

**التاريخ:** 2025-12-05  
**الحالة:** ✅ جاهز للتنفيذ  
**الخطوة التالية:** بدء التنفيذ Batch تلو Batch
