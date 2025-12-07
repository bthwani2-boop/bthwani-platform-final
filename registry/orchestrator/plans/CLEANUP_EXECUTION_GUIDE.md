# دليل تنفيذ تنظيف المستودع - Repository Cleanup Execution Guide

**تاريخ الإنشاء:** 2025-12-08  
**الحالة:** ✅ جاهز للتنفيذ

---

## نظرة سريعة

تم إنشاء سكربتات تنظيف آمنة لتقليل حجم المستودع بعد حذف `node_modules`. السكربتات تقوم بحذف الملفات القابلة لإعادة التوليد فقط.

---

## السكربتات المتوفرة

### 1. `scripts/cleanup-repo-safe.ps1` ✅ **ابدأ بهذا**

**ما يقوم به:**
- حذف ملفات السجلات (`.log`)
- حذف ملفات النسخ الاحتياطي (`.backup`, `.backup2`)
- حذف ملفات الجرد الكبيرة القديمة (`inventory-*.json`)
- حذف `REPO_FILE_INVENTORY.json` إذا كان موجوداً

**كيفية الاستخدام:**
```powershell
# تجربة جافة (Dry Run) - لا يحذف أي شيء
.\scripts\cleanup-repo-safe.ps1 -DryRun

# التنفيذ الفعلي
.\scripts\cleanup-repo-safe.ps1
```

**الأمان:** ✅ آمن تماماً - جميع الملفات قابلة لإعادة التوليد

---

### 2. `scripts/cleanup-repo-conditional.ps1` ⚠️ **استخدمه بعد السكربت الأول**

**ما يقوم به:**
- حذف تقارير Orchestrator القديمة (أكثر من 30 يوماً افتراضياً)
- حذف ملفات ZIP القديمة في artifacts (يبقى فقط الأحدث)
- حذف traces القديمة (أكثر من 90 يوماً افتراضياً)
- حذف session reports القديمة (أكثر من 30 يوماً افتراضياً)

**كيفية الاستخدام:**
```powershell
# تجربة جافة مع الإعدادات الافتراضية
.\scripts\cleanup-repo-conditional.ps1 -DryRun

# التنفيذ الفعلي مع تخصيص فترة الاحتفاظ
.\scripts\cleanup-repo-conditional.ps1 -OrchestratorReportsDays 30 -TracesDays 90 -SessionReportsDays 30

# مثال: حذف تقارير أقدم من 7 أيام فقط
.\scripts\cleanup-repo-conditional.ps1 -OrchestratorReportsDays 7 -TracesDays 30 -SessionReportsDays 7
```

**الأمان:** ⚠️ مشروط - يحذف فقط الملفات الأقدم من الفترة المحددة

---

## خطة التنفيذ الموصى بها

### الخطوة 1: التحضير ✅

1. **تأكد من تحديث Git:**
   ```powershell
   git status
   git add .
   git commit -m "Pre-cleanup checkpoint"
   ```

2. **راجع التحليل:**
   ```powershell
   # اقرأ التحليل الشامل
   code registry\orchestrator\plans\REPO_CLEANUP_ANALYSIS.md
   ```

### الخطوة 2: التنفيذ الآمن ✅

1. **شغّل Dry Run أولاً:**
   ```powershell
   .\scripts\cleanup-repo-safe.ps1 -DryRun
   ```

2. **راجع النتائج:**
   - تحقق من الملفات التي سيتم حذفها
   - تأكد من أنها قابلة لإعادة التوليد

3. **شغّل التنفيذ الفعلي:**
   ```powershell
   .\scripts\cleanup-repo-safe.ps1
   ```

4. **تحقق من النتائج:**
   - راجع السجل في `traces/cleanup-safe-*.log`
   - تحقق من حجم المستودع

### الخطوة 3: التنفيذ المشروط (اختياري) ⚠️

1. **شغّل Dry Run:**
   ```powershell
   .\scripts\cleanup-repo-conditional.ps1 -DryRun
   ```

2. **راجع النتائج:**
   - تحقق من أعمار الملفات
   - تأكد من أنك لا تحتاج الملفات القديمة

3. **شغّل التنفيذ الفعلي:**
   ```powershell
   .\scripts\cleanup-repo-conditional.ps1
   ```

### الخطوة 4: التحقق النهائي ✅

1. **تحقق من الحجم:**
   ```powershell
   # حجم المستودع بعد التنظيف
   git count-objects -vH
   ```

2. **تحقق من الملفات المهمة:**
   - تأكد من أن ملفات SSoT موجودة
   - تأكد من أن الكود لم يتأثر

3. **التوثيق:**
   ```powershell
   git add .
   git commit -m "Repository cleanup: removed regeneratable files"
   ```

---

## إعادة توليد الملفات المحذوفة

إذا احتجت إعادة توليد أي ملف محذوف:

### إعادة توليد Inventory
```powershell
node scripts/generate-repo-inventory-full.js
```

### إعادة توليد Artifacts
```powershell
.\scripts\phase20_build_final_artifacts.ps1
```

### إعادة توليد التقارير
- تقارير Orchestrator: يتم توليدها تلقائياً عند تشغيل Orchestrator
- تقارير Traces: يتم توليدها عبر scripts التحليل

---

## الأسئلة الشائعة

### س: هل من الآمن حذف ملفات inventory؟
**ج:** نعم، يمكن إعادة توليدها عبر `scripts/generate-repo-inventory-full.js`

### س: هل سأفقد أي بيانات مهمة؟
**ج:** لا، السكربتات تحذف فقط الملفات القابلة لإعادة التوليد. ملفات SSoT والكود محمية.

### س: ماذا لو أردت الاحتفاظ ببعض الملفات؟
**ج:** استخدم `-DryRun` أولاً لرؤية ما سيتم حذفه، ثم عدّل السكربت إذا لزم الأمر.

### س: هل يمكن التراجع عن الحذف؟
**ج:** نعم، إذا كانت الملفات في Git، يمكن استعادتها. إذا لم تكن، يمكن إعادة توليدها.

---

## الملفات المحمية (لن يتم حذفها)

✅ **ملفات SSoT الأساسية:**
- `contracts/master/Master_OpenAPI.yaml`
- `contracts/ui/Master_SCREENS_CATALOG.csv`
- `contracts/trace/Master_TRACEABILITY.csv`
- `contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv`
- `artifacts/final-build/Master_*.yaml` و `Master_*.csv`

✅ **ملفات التكوين:**
- `nx.json`, `package.json`, `pnpm-lock.yaml`
- جميع ملفات `tsconfig.json`
- `.gitignore`, `.eslintrc.js`

✅ **الكود:**
- جميع ملفات `.ts`, `.tsx`, `.js`, `.jsx`
- جميع ملفات `.md` (documentation)

---

## الدعم

إذا واجهت أي مشاكل:
1. راجع السجلات في `traces/cleanup-*.log`
2. تحقق من أن الملفات المهمة موجودة
3. استخدم Git للتراجع إذا لزم الأمر

---

**آخر تحديث:** 2025-12-08  
**الحالة:** ✅ جاهز للتنفيذ
