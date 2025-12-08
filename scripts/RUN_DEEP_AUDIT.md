# أوامر تشغيل الفحص العميق الشامل
# Deep Cross-Layer Audit - Execution Commands

## 📋 الأوامر الجاهزة للتنفيذ

### 1️⃣ تحديث جرد الملفات أولاً

```powershell
# الانتقال إلى مجلد المشروع
cd c:\Users\b\Documents\GitHub\bthwani-platform

# تشغيل سكربت تحديث الجرد
pwsh -ExecutionPolicy Bypass -File scripts\generate-complete-file-inventory.ps1
```

**الوقت المتوقع**: 1-2 دقيقة

---

### 2️⃣ تشغيل الفحص العميق الشامل

```powershell
# الانتقال إلى مجلد المشروع
cd c:\Users\b\Documents\GitHub\bthwani-platform

# تشغيل الفحص العميق الشامل مع تحديث الجرد
npx tsx scripts\deep-cross-layer-audit-comprehensive.ts --update-inventory
```

**الوقت المتوقع**: 5-10 دقائق (حسب حجم المستودع)

---

### 3️⃣ تشغيل الفحص بدون تحديث الجرد (أسرع)

```powershell
# الانتقال إلى مجلد المشروع
cd c:\Users\b\Documents\GitHub\bthwani-platform

# تشغيل الفحص فقط (بدون تحديث الجرد)
npx tsx scripts\deep-cross-layer-audit-comprehensive.ts
```

**الوقت المتوقع**: 3-5 دقائق

---

## 📊 التحقق من النتائج

بعد الانتهاء من التنفيذ، تحقق من الملفات التالية:

### ملفات الجرد
```powershell
# التحقق من ملف الجرد JSON
Get-Content registry\FILE_INVENTORY_COMPLETE.json | Select-Object -First 20

# التحقق من عدد الملفات في الجرد
(Get-Content registry\FILE_INVENTORY_COMPLETE.txt | Measure-Object -Line).Lines
```

### تقارير الفحص
```powershell
# عرض ملخص الفحص
Get-Content registry\orchestrator\reports\deep-audit-summary.md

# عرض شهادة الاكتمال
Get-Content registry\orchestrator\reports\DEEP_AUDIT_COMPLETE_CERTIFICATION.md

# التحقق من وجود التقرير الشامل
Test-Path registry\orchestrator\reports\deep-audit-comprehensive.json
```

---

## 🔧 استكشاف الأخطاء

### إذا واجهت مشكلة في تشغيل السكربت:

#### 1. التحقق من تثبيت الحزم
```powershell
# التحقق من تثبيت pnpm
pnpm --version

# تثبيت الحزم المطلوبة
pnpm install
```

#### 2. التحقق من وجود الحزم المطلوبة
```powershell
# التحقق من حزمة yaml
pnpm list yaml

# التحقق من حزمة glob
pnpm list glob
```

#### 3. تشغيل مع تفاصيل الأخطاء
```powershell
# تشغيل مع عرض جميع الأخطاء
$ErrorActionPreference = "Continue"
pnpm tsx scripts\deep-cross-layer-audit-comprehensive.ts 2>&1 | Tee-Object -FilePath audit-output.log
```

---

## 📝 ملاحظات مهمة

1. **الوقت**: قد يستغرق الفحص بعض الوقت حسب حجم المستودع (2,933 ملف)
2. **الذاكرة**: تأكد من وجود مساحة كافية في الذاكرة
3. **الصلاحيات**: قد تحتاج إلى تشغيل PowerShell كمسؤول
4. **الإنترنت**: لا حاجة للإنترنت (جميع العمليات محلية)

---

## ✅ الأمر الكامل (نسخ ولصق)

```powershell
# الانتقال إلى مجلد المشروع
cd c:\Users\b\Documents\GitHub\bthwani-platform

# تحديث الجرد
Write-Host "`n[1/2] تحديث جرد الملفات..." -ForegroundColor Yellow
pwsh -ExecutionPolicy Bypass -File scripts\generate-complete-file-inventory.ps1

# الفحص العميق
Write-Host "`n[2/2] تشغيل الفحص العميق الشامل..." -ForegroundColor Yellow
pnpm tsx scripts\deep-cross-layer-audit-comprehensive.ts --update-inventory

# عرض النتائج
Write-Host "`n[✓] اكتمل الفحص!" -ForegroundColor Green
Write-Host "`nالتحقق من النتائج:" -ForegroundColor Cyan
Get-Content registry\orchestrator\reports\deep-audit-summary.md
```

---

## 🎯 الأمر المبسط (نسخ ولصق مباشر)

```powershell
cd c:\Users\b\Documents\GitHub\bthwani-platform && pwsh -ExecutionPolicy Bypass -File scripts\generate-complete-file-inventory.ps1 && npx tsx scripts\deep-cross-layer-audit-comprehensive.ts --update-inventory
```

---

**تاريخ الإنشاء**: $(Get-Date -Format "yyyy-MM-dd")
**آخر تحديث**: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")
