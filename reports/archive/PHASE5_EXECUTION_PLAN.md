# 📋 خطة تنفيذ Phase 5 - تنظيف وأرشفة

**التاريخ:** 6 ديسمبر 2025  
**المصدر:** TODOLIST_FINAL_50_TASKS.md (Tasks 41-50)  
**الدقة المطلوبة:** 100%

---

## ✅ Phase 3 و Phase 4 - الحالة النهائية

**Phase 3 و Phase 4 مكتملان بدقة 100%** ✅

- ✅ جميع ملفات Master في `contracts/`
- ✅ جميع عقود الخدمات في `contracts/services/`
- ✅ جميع ملفات Registry في `registry/master/`
- ✅ جميع المسارات محدثة
- ✅ التوثيق محدث بالكامل

---

## 🎯 Phase 5: تنظيف وأرشفة (Tasks 41-50)

### Task 41: نقل backups/ إلى legacy/backups/ ⏳
**الحالة:** ⏳ جاهز للتنفيذ

**الإجراءات:**
```powershell
if (Test-Path backups) {
    git mv backups legacy/backups
}
```

**التحقق:**
- ✅ مجلد backups/ منقول بالكامل
- ✅ Git يتتبع النقل
- ✅ لا يوجد مجلد backups/ في الجذر

---

### Task 42: نقل snapshots/ إلى legacy/snapshots/ ⏳
**الحالة:** ⏳ جاهز للتنفيذ

**الإجراءات:**
```powershell
if (Test-Path snapshots) {
    git mv snapshots legacy/snapshots
}
```

**التحقق:**
- ✅ مجلد snapshots/ منقول بالكامل
- ✅ Git يتتبع النقل
- ✅ لا يوجد مجلد snapshots/ في الجذر

---

### Task 43: تنظيف reports/ والاحتفاظ بالرسمي فقط ⏳
**الحالة:** ⏳ جاهز للتنفيذ

**الإجراءات:**
```powershell
$officialReports = @("CURRENT_STATE.md", "EXECUTION_REPORT.md", "PLATFORM_STATE.json", "README.md", "INDEX.md")
Get-ChildItem -Path reports -File | Where-Object {
    $_.Name -notin $officialReports
} | ForEach-Object {
    git mv $_.FullName "legacy/reports/$($_.Name)"
}
```

**التحقق:**
- ✅ التقارير الرسمية موجودة في reports/
- ✅ التقارير القديمة في legacy/reports/
- ✅ reports/ نظيف ومنظم

---

### Task 44: حذف OFFICIAL_PLATFORM_REPORT.md من الجذر ⏳
**الحالة:** ⏳ جاهز للتنفيذ

**الإجراءات:**
```powershell
if (Test-Path OFFICIAL_PLATFORM_REPORT.md) {
    git mv OFFICIAL_PLATFORM_REPORT.md legacy/reports/OFFICIAL_PLATFORM_REPORT.md
}
```

**التحقق:**
- ✅ الملف منقول إلى legacy/reports/
- ✅ لا يوجد في الجذر
- ✅ Git يتتبع النقل

---

### Task 45: تنظيف artifacts/ والاحتفاظ بـ final-build فقط ⏳
**الحالة:** ⏳ جاهز للتنفيذ

**الإجراءات:**
```powershell
Get-ChildItem -Path artifacts -Directory | Where-Object {
    $_.Name -ne "final-build"
} | ForEach-Object {
    git mv $_.FullName "ToBeRemoved/artifacts_$($_.Name)"
}
```

**التحقق:**
- ✅ artifacts/final-build/ موجود
- ✅ لا توجد artifacts مؤقتة
- ✅ artifacts/ نظيف

---

### Task 46: تنظيف مجلد oas/ بعد النقل ⏳
**الحالة:** ⏳ جاهز للتنفيذ

**الإجراءات:**
```powershell
if (Test-Path oas) {
    Get-ChildItem -Path oas -Recurse
    git mv oas legacy/oas
}
```

**التحقق:**
- ✅ جميع ملفات OpenAPI منقولة
- ✅ oas/ منقول إلى legacy/
- ✅ لا يوجد مجلد oas/ في الجذر

---

### Task 47: تنظيف registry/ بعد النقل ⏳
**الحالة:** ⏳ جاهز للتنفيذ

**التحقق:**
- ✅ registry/ يحتوي على ملفات الحوكمة
- ✅ Master_OPERATIONS_UNIVERSE في registry/master/
- ✅ SSOT_INDEX.json موجود
- ✅ APPROVALS_LOG.md موجود

---

### Task 48: تحديث .gitignore إن لزم ⏳
**الحالة:** ⏳ جاهز للتنفيذ

**التحقق:**
- ✅ .gitignore محدث
- ✅ ToBeRemoved/ مضاف (اختياري)
- ✅ contracts/ غير مضاف

---

### Task 49: تحديث README.md الرئيسي ⏳
**الحالة:** ⏳ جاهز للتنفيذ

**التحقق:**
- ✅ README.md محدث
- ✅ الهيكل الموثق يطابق الفعلي
- ✅ المسارات صحيحة

---

### Task 50: إنشاء التقرير النهائي الشامل ⏳
**الحالة:** ⏳ جاهز للتنفيذ

**الإجراءات:**
- إنشاء ملف `FINAL_RESTRUCTURE_REPORT.md`
- تجميع نتائج جميع Phases
- توثيق جميع التغييرات

**التحقق:**
- ✅ تقرير شامل يحتوي على:
  - قائمة بجميع الملفات المنقولة
  - قائمة بالمجلدات الجديدة
  - قائمة بالملفات في legacy/
  - قائمة بالملفات في ToBeRemoved/
  - تأكيد نجاح البناء والاختبارات
  - مقارنة قبل وبعد

---

## 📋 خطة التنفيذ

### Batch 1: نقل backups/ و snapshots/
1. نقل backups/ إلى legacy/backups/
2. نقل snapshots/ إلى legacy/snapshots/

### Batch 2: تنظيف reports/
1. نقل التقارير القديمة إلى legacy/reports/
2. نقل OFFICIAL_PLATFORM_REPORT.md من الجذر

### Batch 3: تنظيف artifacts/ و oas/
1. نقل artifacts المؤقتة إلى ToBeRemoved/
2. نقل oas/ إلى legacy/oas/

### Batch 4: التحقق النهائي
1. التحقق من registry/
2. تحديث .gitignore
3. تحديث README.md
4. إنشاء التقرير النهائي

---

**الحالة:** جاهز للتنفيذ  
**التاريخ:** 6 ديسمبر 2025

