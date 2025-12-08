# 🚀 Enhanced OpenAPI Discovery - دليل التنفيذ

**تاريخ الإنشاء**: 2025-12-08  
**الحالة**: ✅ جاهز للتنفيذ

---

## 📋 نظرة عامة

تم إنشاء سكريبت محسّن لتنفيذ **Task 1.1.1** و **Task 1.1.2** من Batch 1.1: OpenAPI Contracts Discovery.

### المهام المُنفذة

1. **Task 1.1.1**: Scan & Index All OpenAPI Files
   - استخدام `FILE_INVENTORY_COMPLETE.json` كمرجع أساسي
   - فحص نظام الملفات كـ cross-check
   - اكتشاف توقيع `openapi:`
   - Parsing متسامح
   - إثراء metadata كامل

2. **Task 1.1.2**: Normalize OpenAPI Operations
   - استخراج جميع العمليات
   - تطبيع المسارات
   - تطبيع Methods
   - حسم serviceCode
   - بناء Canonical Key
   - اكتشاف تعارضات operationId

---

## 🚀 التنفيذ

### الطريقة 1: استخدام السكريبت الجاهز (موصى به)

```powershell
cd "C:\Users\b\Documents\GitHub\bthwani-platform"
pwsh scripts/orchestrator/run-enhanced-openapi-discovery.ps1
```

### الطريقة 2: استخدام السكريبت مباشرة

```powershell
cd "C:\Users\b\Documents\GitHub\bthwani-platform"
. scripts/orchestrator/analysis/openapi-discovery-enhanced.ps1
Invoke-EnhancedOpenAPIDiscovery -RepoRoot $PWD
```

---

## 📊 المخرجات

### Task 1.1.1 Output

**ملف**: `registry/orchestrator/reports/openapi-discovery.json`

يحتوي على:
- `timestamp`: وقت التنفيذ
- `inventoryFilesCount`: عدد الملفات من الجرد
- `filesystemFilesCount`: عدد الملفات من نظام الملفات
- `totalYamlFiles`: إجمالي الملفات YAML/YML
- `openApiCandidatesCount`: عدد الملفات المرشحة
- `files[]`: metadata لكل ملف:
  - `filePath`, `fullPath`, `fileName`
  - `sizeBytes`, `hashSha256`, `lastModifiedTime`
  - `detectedServiceCode`, `isMasterContract`, `relativeRole`
  - `hasOpenApiSignature`, `isValidOpenAPI`, `parseError`
- `openApiCandidates[]`: قائمة الملفات المرشحة فقط

### Task 1.1.2 Output

**ملف**: `registry/orchestrator/reports/openapi-normalized.json`

يحتوي على:
- `timestamp`: وقت التنفيذ
- `totalOperations`: إجمالي العمليات
- `operations[]`: قائمة جميع العمليات:
  - `operationId`, `serviceCode`
  - `pathOriginal`, `pathNormalized`
  - `method`, `canonicalKey`
  - `sourceFilePath`
  - `summary`, `description`, `tags`
  - `xSurfaceId`, `xScreenId`, `xTags`, `xFields`
  - `isConflict`, `conflictGroupId`
- `conflicts[]`: قائمة تعارضات operationId:
  - `operationId`
  - `entries[]`: قائمة الإدخالات المتعارضة
  - `resolutionSuggestion`: اقتراح للحل
- `summary`: ملخص إحصائي

---

## ✅ معايير التحقق

### Task 1.1.1 Validation

- ✅ تم استخدام `FILE_INVENTORY_COMPLETE.json` كمرجع أساسي
- ✅ تم تنفيذ فحص إضافي على نظام الملفات
- ✅ تم وسم جميع الملفات التي تحتوي على `openapi:`
- ✅ تم توثيق حالة parsing لكل ملف
- ✅ تغطية 100% (لا يوجد ملف YAML/YML يحتوي على `openapi:` غير مذكور)

### Task 1.1.2 Validation

- ✅ تم استخراج جميع العمليات من كل ملفات OpenAPI
- ✅ لكل عملية: `pathNormalized`, `method` موحّد, `canonicalKey` غير فارغ
- ✅ تم اكتشاف وتوثيق جميع تعارضات `operationId`
- ✅ تم ربط كل عملية بخدمة محددة أو وضعت في gaps

---

## 📖 مثال على الاستخدام

```powershell
# تنفيذ الاكتشاف
pwsh scripts/orchestrator/run-enhanced-openapi-discovery.ps1

# مراجعة النتائج
code registry/orchestrator/reports/openapi-discovery.json
code registry/orchestrator/reports/openapi-normalized.json

# تحليل التعارضات
$normalized = Get-Content "registry/orchestrator/reports/openapi-normalized.json" | ConvertFrom-Json
$normalized.conflicts | Format-Table -AutoSize

# إحصائيات سريعة
Write-Host "Total Operations: $($normalized.totalOperations)"
Write-Host "Conflicts: $($normalized.conflicts.Count)"
Write-Host "Operations without operationId: $(($normalized.operations | Where-Object { -not $_.operationId }).Count)"
```

---

## 🔍 الميزات

### Task 1.1.1 Features

1. **استخدام الجرد**: يعتمد على `FILE_INVENTORY_COMPLETE.json` لتسريع الاكتشاف
2. **Cross-Check**: فحص نظام الملفات للتأكد من عدم فقدان أي ملف
3. **توقيع OpenAPI**: اكتشاف `openapi:` في أول 20-50 سطر
4. **Parsing متسامح**: لا يحذف الملفات ذات الأخطاء، فقط يوثقها
5. **Metadata كامل**: hash, size, dates, service detection, role classification

### Task 1.1.2 Features

1. **استخراج شامل**: جميع العمليات من جميع الملفات
2. **تطبيع المسارات**: إزالة trailing slashes، توحيد parameters
3. **Canonical Key**: `{serviceCode}:{method}:{pathNormalized}`
4. **اكتشاف التعارضات**: نفس `operationId` مع `canonicalKey` مختلف
5. **اقتراحات الحل**: إضافة service prefix أو version suffix

---

## ⚠️ ملاحظات مهمة

1. **Parsing**: يستخدم regex parsing (ليس YAML parser كامل) - قد يحتاج تحسين لاحقاً
2. **Performance**: قد يستغرق وقتاً طويلاً للمشاريع الكبيرة
3. **Conflicts**: التعارضات موثقة لكن لا يتم حلها تلقائياً
4. **Service Detection**: قد لا يكتشف service code لبعض العمليات - يتم وضعها في gaps

---

## 📚 المراجع

- **الخطة الأصلية**: `CROSS_LAYER_DEEP_AUDIT_EXECUTION_PLAN.md` (Batch 1.1)
- **السكريبت**: `scripts/orchestrator/analysis/openapi-discovery-enhanced.ps1`
- **Runner**: `scripts/orchestrator/run-enhanced-openapi-discovery.ps1`

---

**✅ جاهز للتنفيذ!**

نفذ السكريبت ومراجعة النتائج في `registry/orchestrator/reports/`.
