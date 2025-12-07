# خطة نظام الجرد التلقائي المحدث

## نظرة عامة

تم إنشاء نظام جرد تلقائي شامل ومحدث يقوم بـ:
1. **جرد تلقائي** لكل الملفات بغض النظر عن مسمياتها
2. **تحليل دقيق 100%** لكل صف في الملفات
3. **تحديث تلقائي** للمخزون عند أي تغيير
4. **تقسيم المهام المعقدة** إلى مهام بسيطة ودقيقة

## الملفات المنشأة

### 1. نظام الجرد التلقائي
- `scripts/orchestrator/analysis/auto-inventory-system.ps1`
  - نظام جرد شامل لكل الملفات
  - تصنيف تلقائي حسب النوع
  - تحليل محتوى الملفات (صف بصف)
  - مقارنة مع الجرد السابق

### 2. نظام Cross-Layer خطوة بخطوة
- `scripts/orchestrator/analysis/cross-layer-step-by-step.ps1`
  - تقسيم المهمة المعقدة إلى 7 خطوات بسيطة
  - كل خطوة مستقلة ويمكن تشغيلها منفصلة
  - نتائج كل خطوة محفوظة بشكل منفصل

### 3. سكريبتات التشغيل
- `scripts/orchestrator/run-auto-inventory.ps1`
  - تشغيل نظام الجرد التلقائي

## كيفية الاستخدام

### 1. تشغيل الجرد التلقائي الكامل

```powershell
cd "C:\Users\b\Documents\GitHub\bthwani-platform"
pwsh .\scripts\orchestrator\run-auto-inventory.ps1 -FullScan
```

### 2. تحديث الجرد فقط (التغييرات)

```powershell
pwsh .\scripts\orchestrator\run-auto-inventory.ps1 -UpdateOnly
```

### 3. تشغيل Cross-Layer Analysis خطوة بخطوة

```powershell
# جميع الخطوات
pwsh -File ".\scripts\orchestrator\analysis\cross-layer-step-by-step.ps1" -RepoRoot $PWD

# خطوة محددة (مثلاً الخطوة 2)
pwsh -Command ". '.\scripts\orchestrator\analysis\cross-layer-step-by-step.ps1'; Invoke-CrossLayerStepByStep -RepoRoot '$PWD' -Step 2"
```

### 4. استخدام الأوركسترا

```powershell
# Cross-Layer Analysis
pwsh .\scripts\orchestrator\universal-agent-orchestrator.ps1 -Task "cross-layer deep analysis" -Mode "analyze"

# Auto Inventory
pwsh .\scripts\orchestrator\universal-agent-orchestrator.ps1 -Task "auto inventory" -Mode "analyze"
```

## الخطوات السبع لـ Cross-Layer Analysis

1. **Step 1: Simple File Discovery** - اكتشاف بسيط لجميع الملفات
2. **Step 2: OpenAPI Files Analysis** - تحليل ملفات OpenAPI
3. **Step 3: Backend Controllers Analysis** - تحليل controllers في Backend
4. **Step 4: Frontend Files Analysis** - تحليل ملفات Frontend
5. **Step 5: SSOT Files Analysis** - تحليل ملفات SSOT
6. **Step 6: Cross-Layer Mapping** - ربط الطبقات مع بعضها
7. **Step 7: Gap & Issue Detection** - اكتشاف الفجوات والمشاكل

## المخرجات

### الجرد التلقائي
- `registry/orchestrator/inventory/inventory-YYYYMMDD-HHMMSS.json` - الجرد الكامل
- `registry/orchestrator/inventory/inventory-state.json` - حالة الجرد الأخيرة

### Cross-Layer Analysis
- `registry/orchestrator/reports/step1-discovery.json`
- `registry/orchestrator/reports/step2-openapi.json`
- `registry/orchestrator/reports/step3-backend.json`
- `registry/orchestrator/reports/step4-frontend.json`
- `registry/orchestrator/reports/step5-ssot.json`
- `registry/orchestrator/reports/step6-mapping.json`
- `registry/orchestrator/reports/step7-gaps.json`
- `registry/orchestrator/reports/cross-layer-complete.json`

## المميزات

✅ **جرد شامل**: كل الملفات بغض النظر عن المسميات
✅ **تحليل دقيق**: تحليل كل صف في الملفات
✅ **تحديث تلقائي**: مقارنة مع الجرد السابق
✅ **مهام بسيطة**: تقسيم المهام المعقدة إلى خطوات بسيطة
✅ **أداء محسّن**: معالجة محدودة للملفات الكبيرة
✅ **مرونة**: يمكن تشغيل كل خطوة منفصلة

## الإصلاحات المطبقة

1. ✅ إصلاح خطأ `incremental-analyzer.ps1` (ParserError)
2. ✅ إضافة `cross-layer-analysis` إلى `allowedOperations`
3. ✅ تحسين HIIL لفهم cross-layer analysis
4. ✅ إنشاء نظام جرد تلقائي محدث
5. ✅ تقسيم المهام المعقدة إلى خطوات بسيطة

## الخطوات التالية

1. تشغيل الجرد التلقائي الكامل
2. مراجعة النتائج
3. تشغيل Cross-Layer Analysis خطوة بخطوة
4. مراجعة الفجوات والمشاكل المكتشفة
5. إصلاح المشاكل الحرجة أولاً
