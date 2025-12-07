# خطة التنظيف التنفيذية - Scripts Cleanup Plan

**تاريخ:** 2025-12-06  
**الحالة:** جاهزة للتنفيذ

---

## 🔴 المرحلة 1: الحذف الفوري (2 ملف)

### يمكن حذفها الآن بأمان 100%:

```powershell
# حذف الملفات المعطلة/المؤقتة
Remove-Item "scripts/git-mv-terminal-root-diag.broken-20251205_083410.ps1" -Force
Remove-Item "scripts/temp-commit.ps1" -Force
```

**السبب:**
- ✅ `broken-20251205_083410.ps1` - ملف معطّل بشكل صريح في الاسم
- ✅ `temp-commit.ps1` - ملف مؤقت (19 سطر فقط)

---

## 🟡 المرحلة 2: حذف الملفات المكررة القديمة (7 ملفات)

### حذف النسخ القديمة من الملفات المكررة:

```powershell
# 1. build-master-openapi.js (الاحتفاظ بـ .ts فقط)
Remove-Item "scripts/build-master-openapi.js" -Force

# 2. extract-backend-routes.py (الاحتفاظ بـ enhanced فقط)
Remove-Item "scripts/extract-backend-routes.py" -Force

# 3. extract-frontend-routes.py (الاحتفاظ بـ comprehensive فقط)
Remove-Item "scripts/extract-frontend-routes.py" -Force

# 4. extract-openapi-operations.py (الاحتفاظ بـ comprehensive فقط)
Remove-Item "scripts/extract-openapi-operations.py" -Force

# 5. extract-background-operations.py (الاحتفاظ بـ comprehensive فقط)
Remove-Item "scripts/extract-background-operations.py" -Force

# 6. extract-dashboard-actions.py (الاحتفاظ بـ comprehensive فقط)
Remove-Item "scripts/extract-dashboard-actions.py" -Force

# 7. repo-structure-guard-simple.ps1 (مراجعة أيهما أفضل)
# يفضل مراجعة الوظائف أولاً قبل الحذف
```

**السبب:** نسخ مكررة، نسخة واحدة كافية.

---

## 🏁 المرحلة 3: أرشفة سكربتات Final/Wave (13 ملف)

### نقل إلى legacy/scripts/final/:

```powershell
$legacyFinal = "legacy/scripts/final"
New-Item -ItemType Directory -Path $legacyFinal -Force | Out-Null

Move-Item "scripts/final_100_percent_cleanup_complete.ps1" $legacyFinal
Move-Item "scripts/final_ssot_approval.ps1" $legacyFinal
Move-Item "scripts/final_70_coverage_push.py" $legacyFinal
Move-Item "scripts/final_push_to_70.py" $legacyFinal
Move-Item "scripts/final_gap_resolution.ps1" $legacyFinal
Move-Item "scripts/final_celebration.ps1" $legacyFinal
Move-Item "scripts/create_final_dashboard_files.py" $legacyFinal
Move-Item "scripts/create_final_readmes.py" $legacyFinal
```

### نقل إلى legacy/scripts/waves/:

```powershell
$legacyWaves = "legacy/scripts/waves"
New-Item -ItemType Directory -Path $legacyWaves -Force | Out-Null

Move-Item "scripts/WAVE2_COMPLETE_DEEP_EXECUTION.ps1" $legacyWaves
Move-Item "scripts/WAVE2_EXECUTION_SCRIPT.ps1" $legacyWaves
Move-Item "scripts/waves_14_20_complete_analysis.ps1" $legacyWaves
Move-Item "scripts/append-ops-from-gaps-wave1-to-master-inventory.ps1" $legacyWaves
Move-Item "scripts/build-ops-gaps-wave1-from-bucket.ps1" $legacyWaves
```

**السبب:** سكربتات تنفيذ لمرة واحدة، تم تنفيذها بالفعل.

---

## 📦 المرحلة 4: أرشفة السكربتات غير المستخدمة (200+ ملف)

### 4.1 سكربتات التحليل (35 ملف)

```powershell
$legacyAnalysis = "legacy/scripts/analysis"
New-Item -ItemType Directory -Path $legacyAnalysis -Force | Out-Null

# Comprehensive analysis scripts
Move-Item "scripts/comprehensive-all-services-analysis.ts" $legacyAnalysis
Move-Item "scripts/comprehensive-deep-analysis.ts" $legacyAnalysis
Move-Item "scripts/comprehensive-repo-analysis.ts" $legacyAnalysis
Move-Item "scripts/deep-repo-analysis.ts" $legacyAnalysis
Move-Item "scripts/waves_14_20_complete_analysis.ps1" $legacyAnalysis

# Other analysis scripts
Move-Item "scripts/analyze-*.ps1" $legacyAnalysis
Move-Item "scripts/analyze_*.py" $legacyAnalysis
Move-Item "scripts/analyze-backend-only.ts" $legacyAnalysis
Move-Item "scripts/fast_analysis.ps1" $legacyAnalysis
Move-Item "scripts/quick_analysis.ps1" $legacyAnalysis
Move-Item "scripts/optimized-analysis.ps1" $legacyAnalysis
```

### 4.2 سكربتات Apply/Fix المكتملة (25 ملف)

```powershell
$legacyApplyFix = "legacy/scripts/apply-fix"
New-Item -ItemType Directory -Path $legacyApplyFix -Force | Out-Null

Move-Item "scripts/apply-100-percent-accuracy.ts" $legacyApplyFix
Move-Item "scripts/apply-all-improvements-100-percent.ts" $legacyApplyFix
Move-Item "scripts/apply-priority1-patches.ts" $legacyApplyFix
Move-Item "scripts/apply-safe-mappings-20251202.ps1" $legacyApplyFix
Move-Item "scripts/fix-remaining-fetch-violations.js" $legacyApplyFix
Move-Item "scripts/fix-fetch-violations.js" $legacyApplyFix
# ... إلخ
```

### 4.3 سكربتات Operations المكتملة (28 ملف)

```powershell
$legacyOps = "legacy/scripts/operations"
New-Item -ItemType Directory -Path $legacyOps -Force | Out-Null

Move-Item "scripts/add_operations_to_*.py" $legacyOps
Move-Item "scripts/add_*_to_universe.ps1" $legacyOps
Move-Item "scripts/ops-*.ps1" $legacyOps
Move-Item "scripts/classify_*.py" $legacyOps
# ... إلخ
```

### 4.4 سكربتات Cleanup المكتملة (15 ملف)

```powershell
$legacyCleanup = "legacy/scripts/cleanup"
New-Item -ItemType Directory -Path $legacyCleanup -Force | Out-Null

Move-Item "scripts/cleanup_*.ps1" $legacyCleanup
Move-Item "scripts/complete_auto_cleanup.ps1" $legacyCleanup
```

---

## 📋 قائمة كاملة بالملفات المرشحة للحذف/الأرشفة

### 🔴 حذف فوري (2):
1. `scripts/git-mv-terminal-root-diag.broken-20251205_083410.ps1`
2. `scripts/temp-commit.ps1`

### 🟡 حذف نسخ مكررة (7):
3. `scripts/build-master-openapi.js`
4. `scripts/extract-backend-routes.py`
5. `scripts/extract-frontend-routes.py`
6. `scripts/extract-openapi-operations.py`
7. `scripts/extract-background-operations.py`
8. `scripts/extract-dashboard-actions.py`
9. `scripts/guards/repo-structure-guard-simple.ps1` (بعد المراجعة)

### 🏁 أرشفة Final/Wave (13):
10-17. جميع ملفات `final_*.ps1/py` (8 ملفات)
18-22. جميع ملفات `WAVE*.ps1` (5 ملفات)

### 📦 أرشفة أخرى (200+):
23-57. سكربتات Analysis (35 ملف)
58-82. سكربتات Apply/Fix (25 ملف)
83-110. سكربتات Operations (28 ملف)
111-125. سكربتات Cleanup (15 ملف)
126-137. سكربتات Build (12 ملف)
138-149. سكربتات Extraction القديمة (12 ملف)
150+. باقي السكربتات غير المستخدمة (60+ ملف)

---

## ✅ سكربت PowerShell جاهز للتنفيذ

```powershell
# scripts/execute-cleanup-phase1.ps1
# Cleanup Phase 1: Immediate Deletion

Write-Host "=== Phase 1: Immediate Cleanup ===" -ForegroundColor Cyan

# Create backup directory
$backupDir = "backups/scripts-cleanup-$(Get-Date -Format 'yyyyMMdd_HHmmss')"
New-Item -ItemType Directory -Path $backupDir -Force | Out-Null

# Phase 1: Delete broken/temp files
$filesToDelete = @(
    "scripts/git-mv-terminal-root-diag.broken-20251205_083410.ps1",
    "scripts/temp-commit.ps1"
)

foreach ($file in $filesToDelete) {
    if (Test-Path $file) {
        Write-Host "Deleting: $file" -ForegroundColor Yellow
        Copy-Item $file $backupDir -Force
        Remove-Item $file -Force
        Write-Host "  ✓ Deleted (backed up to $backupDir)" -ForegroundColor Green
    }
}

# Phase 2: Delete duplicate old versions
$duplicatesToDelete = @(
    "scripts/build-master-openapi.js",
    "scripts/extract-backend-routes.py",
    "scripts/extract-frontend-routes.py",
    "scripts/extract-openapi-operations.py",
    "scripts/extract-background-operations.py",
    "scripts/extract-dashboard-actions.py"
)

foreach ($file in $duplicatesToDelete) {
    if (Test-Path $file) {
        Write-Host "Deleting duplicate: $file" -ForegroundColor Yellow
        Copy-Item $file $backupDir -Force
        Remove-Item $file -Force
        Write-Host "  ✓ Deleted (backed up to $backupDir)" -ForegroundColor Green
    }
}

Write-Host "`n=== Phase 1 Complete ===" -ForegroundColor Green
Write-Host "Backup location: $backupDir" -ForegroundColor Cyan
```

---

## 📊 ملخص الأرقام

| المرحلة | الإجراء | عدد الملفات | الوقت المتوقع |
|---------|---------|-------------|----------------|
| **Phase 1** | حذف فوري | 2 | 5 دقائق |
| **Phase 2** | حذف مكررات | 7 | 10 دقائق |
| **Phase 3** | أرشفة Final/Wave | 13 | 15 دقائق |
| **Phase 4** | أرشفة شاملة | 200+ | ساعتان |
| **المجموع** | | **225+ ملف** | **~3 ساعات** |

---

## ⚠️ تحذيرات مهمة

1. **قبل الحذف:** تنفيذ backup كامل
2. **قبل الأرشفة:** التأكد من اكتمال المهام
3. **التحقق:** اختبار السكربتات النشطة بعد كل مرحلة
4. **Git:** commit كل مرحلة على حدة لتسهيل الـ rollback

---

**ملاحظة:** هذا المستند قائمة تنفيذية. للتفاصيل الكاملة، راجع `reports/scripts-analysis-arabic.md`

