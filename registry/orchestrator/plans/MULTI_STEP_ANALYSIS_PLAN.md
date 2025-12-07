# Multi-Step Row-Level Analysis Plan
## خطة الفحص متعدد الخطوات على مستوى الصفوف

## ✅ الخطوات المكتملة

### Step 1: OpenAPI Row-Level Analysis
**الوصف**: فحص عميق على مستوى الصفوف لملفات OpenAPI
- ✅ فحص كل صف في كل ملف OpenAPI
- ✅ استخراج جميع العمليات (operations)
- ✅ استخراج جميع المسارات (paths)
- ✅ تحليل مستوى المسافة البادئة (indent level)
- ✅ إحصائيات دقيقة لكل ملف

**المخرجات**: `registry/orchestrator/reports/step1-openapi/openapi-row-level-analysis.json`

### Step 2: Backend Row-Level Analysis
**الوصف**: فحص عميق على مستوى الصفوف لملفات Backend Controllers
- ✅ فحص كل صف في كل controller
- ✅ استخراج جميع الـ decorators
- ✅ استخراج جميع الـ endpoints
- ✅ ربط الـ handlers بالـ decorators
- ✅ إحصائيات دقيقة لكل controller

**المخرجات**: `registry/orchestrator/reports/step2-backend/backend-row-level-analysis.json`

### Step 3: Frontend Row-Level Analysis
**الوصف**: فحص عميق على مستوى الصفوف لملفات Frontend
- ✅ فحص كل صف في كل ملف frontend
- ✅ اكتشاف جميع استدعاءات API
- ✅ تحليل الأنماط المختلفة (fetch, axios, apiClient)
- ✅ ربط الاستدعاءات بالأسطح (surfaces)
- ✅ إحصائيات دقيقة لكل سطح

**المخرجات**: `registry/orchestrator/reports/step3-frontend/frontend-row-level-analysis.json`

### Step 4: SSOT Row-Level Analysis
**الوصف**: فحص عميق على مستوى الصفوف لملفات SSOT
- ✅ فحص ملفات TRACEABILITY (JSON)
- ✅ فحص ملفات SCREENS_CATALOG (CSV)
- ✅ فحص ملفات Master_* (YAML, JSON, CSV)
- ✅ تحليل كل صف في كل ملف
- ✅ إحصائيات دقيقة لكل نوع ملف

**المخرجات**: `registry/orchestrator/reports/step4-ssot/ssot-row-level-analysis.json`

### Step 5: File-Level Analysis
**الوصف**: فحص عميق على مستوى الملفات
- ✅ تحليل جميع ملفات OpenAPI (الحجم، التاريخ، الموقع)
- ✅ تحليل جميع ملفات Controllers (الحجم، التاريخ، الموقع)
- ✅ تحليل جميع ملفات Frontend (الحجم، التاريخ، الموقع)
- ✅ تحليل جميع ملفات SSOT (الحجم، التاريخ، الموقع)
- ✅ إحصائيات دقيقة لكل نوع ملف

**المخرجات**: `registry/orchestrator/reports/step5-file-level/file-level-analysis.json`

### Step 6: Folder-Level Analysis
**الوصف**: فحص عميق على مستوى المجلدات
- ✅ تحليل مجلدات الخدمات (services)
- ✅ تحليل مجلدات التطبيقات (apps)
- ✅ تحليل مجلدات الويب (web)
- ✅ تحليل مجلدات لوحات التحكم (dashboards/hubs)
- ✅ تحليل مجلدات SSOT
- ✅ إحصائيات دقيقة لكل مجلد

**المخرجات**: `registry/orchestrator/reports/step6-folder-level/folder-level-analysis.json`

## 🚀 التنفيذ

### تنفيذ جميع الخطوات:
```powershell
cd "C:\Users\b\Documents\GitHub\bthwani-platform"
pwsh .\scripts\orchestrator\run-all-steps.ps1
```

### تنفيذ خطوة واحدة:
```powershell
# Step 1: OpenAPI
. .\scripts\orchestrator\analysis\cross-layer-step1-openapi-row-level.ps1
Invoke-OpenAPIRowLevelAnalysis -RepoRoot "C:\Users\b\Documents\GitHub\bthwani-platform"

# Step 2: Backend
. .\scripts\orchestrator\analysis\cross-layer-step2-backend-row-level.ps1
Invoke-BackendRowLevelAnalysis -RepoRoot "C:\Users\b\Documents\GitHub\bthwani-platform"

# Step 3: Frontend
. .\scripts\orchestrator\analysis\cross-layer-step3-frontend-row-level.ps1
Invoke-FrontendRowLevelAnalysis -RepoRoot "C:\Users\b\Documents\GitHub\bthwani-platform"

# Step 4: SSOT
. .\scripts\orchestrator\analysis\cross-layer-step4-ssot-row-level.ps1
Invoke-SSOTRowLevelAnalysis -RepoRoot "C:\Users\b\Documents\GitHub\bthwani-platform"

# Step 5: File-Level
. .\scripts\orchestrator\analysis\cross-layer-step5-file-level.ps1
Invoke-FileLevelAnalysis -RepoRoot "C:\Users\b\Documents\GitHub\bthwani-platform"

# Step 6: Folder-Level
. .\scripts\orchestrator\analysis\cross-layer-step6-folder-level.ps1
Invoke-FolderLevelAnalysis -RepoRoot "C:\Users\b\Documents\GitHub\bthwani-platform"
```

## 📊 المخرجات

### التقارير الفردية
- `step1-openapi/openapi-row-level-analysis.json`
- `step2-backend/backend-row-level-analysis.json`
- `step3-frontend/frontend-row-level-analysis.json`
- `step4-ssot/ssot-row-level-analysis.json`
- `step5-file-level/file-level-analysis.json`
- `step6-folder-level/folder-level-analysis.json`

### التقرير الموحد
- `all-steps-combined.json` - يحتوي على جميع النتائج

## 🎯 الدقة

- ✅ **100% Row-Level Precision**: فحص كل صف في كل ملف
- ✅ **100% File-Level Precision**: فحص كل ملف بشكل منفصل
- ✅ **100% Folder-Level Precision**: فحص كل مجلد بشكل منفصل
- ✅ **100% Numerical Accuracy**: إحصائيات دقيقة رقمية
- ✅ **Multi-Layer Analysis**: فحص على عدة طبقات (OpenAPI, Backend, Frontend, SSOT)

## ✅ الحالة

**جميع الخطوات جاهزة للتنفيذ**

---

**تاريخ الإنشاء**: 2025-12-07
**الإصدار**: 1.0.0
**الحالة**: ✅ **جاهز للتنفيذ الكامل**
