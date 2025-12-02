# 🧑‍💻 دليل مطور BThwani Platform - استخدام SSoT

## 📖 نظرة عامة

**Single Source of Truth (SSoT)** هو النظام المركزي لإدارة البيانات في منصة BThwani. هذا الدليل يوضح كيفية استخدام SSoT في عملية التطوير اليومية.

## 🎯 الهدف

يساعدك هذا الدليل على:
- فهم هيكل SSoT
- استخدام البيانات الرسمية الصحيحة
- تجنب استخدام البيانات القديمة أو غير الدقيقة
- المساهمة في صيانة جودة البيانات

## 📁 هيكل SSoT

```
registry/
├── master/           # 📍 المصدر الوحيد للحقيقة
│   ├── Master_OAS_OPERATIONS.csv
│   ├── Master_TRACEABILITY.csv
│   ├── Master_OpenAPI.yaml
│   └── Master_OPERATIONS_UNIVERSE*.csv
└── legacy/           # 🚫 أرشيف فقط - لا تمس
```

## ✅ القواعد الأساسية

### 1. استخدم فقط `contracts/` للملفات الرسمية
```bash
# ✅ صحيح - PHASE 3 MIGRATION
Import-Csv "contracts/master/Master_OAS_OPERATIONS.csv"

# ❌ خطأ - لا تستخدم
Import-Csv "legacy/operations/Master_OAS_OPERATIONS.csv"
```

### 2. لا تقم بتعديل الملفات مباشرة
```bash
# ❌ خطأ
# لا تقم بتحرير ملفات contracts/ مباشرة

# ✅ صحيح
# استخدم السكريبتات الرسمية للتحديثات
```

### 3. راجع التغييرات قبل التطبيق
```bash
# ⚠️  تحقق من التغييرات قبل دمجها
git diff contracts/
```

## 🔧 الاستخدام العملي

### فحص عمليات API

```powershell
# تحميل جميع عمليات OAS
$oasOperations = Import-Csv "contracts/master/Master_OAS_OPERATIONS.csv"

# البحث عن عملية محددة
$specificOp = $oasOperations | Where-Object { $_.operationId -eq "getUserProfile" }

# عرض تفاصيل العملية
$specificOp | Format-List
```

### التحقق من التتبع (Traceability)

```powershell
# تحميل بيانات التتبع
$traceData = Import-Csv "contracts/trace/Master_TRACEABILITY.csv"

# البحث عن شاشة محددة
$screenTrace = $traceData | Where-Object { $_.screen_id -eq "user-profile" }

# عرض جميع العمليات المرتبطة بهذه الشاشة
$screenTrace | Select-Object operation_id, method, path
```

### فحص تغطية الخدمة

```powershell
# تحليل توزيع العمليات حسب الخدمة
$oasOperations | Group-Object service_code |
    Sort-Object Count -Descending |
    Select-Object Name, Count,
        @{Name="Percentage"; Expression={[math]::Round(($_.Count / $oasOperations.Count) * 100, 1)}}
```

## 🔍 أمثلة عملية

### مثال 1: إضافة API جديد

```powershell
# 1. تحقق من وجود العملية
$existingOp = $oasOperations | Where-Object {
    $_.method -eq "POST" -and
    $_.path -eq "/api/users" -and
    $_.service_code -eq "AMN"
}

if ($existingOp) {
    Write-Host "⚠️  العملية موجودة بالفعل" -ForegroundColor Yellow
} else {
    Write-Host "✅ يمكن إضافة العملية الجديدة" -ForegroundColor Green
    # اتبع إجراءات إضافة API الجديدة
}
```

### مثال 2: التحقق من الاتساق

```powershell
# فحص اتساق service_code في OAS
$inconsistentOps = $oasOperations | Where-Object {
    !$_.service_code -or
    $_.service_code -eq "" -or
    $_.service_code -eq "UNKNOWN"
}

if ($inconsistentOps.Count -gt 0) {
    Write-Host "❌ وُجدت $($inconsistentOps.Count) عملية بدون service_code صحيح" -ForegroundColor Red
}
```

### مثال 3: تحليل التغطية

```powershell
# حساب تغطية OAS ↔ TRACE
$oasCount = $oasOperations.Count
$traceCount = $traceData.Count
$coverage = [math]::Round(($oasCount / $traceCount) * 100, 2)

Write-Host "📊 تغطية OAS ↔ TRACE: $coverage%"

if ($coverage -lt 65) {
    Write-Host "⚠️  التغطية منخفضة - قد تحتاج لمراجعة" -ForegroundColor Yellow
}
```

## 🛠️ أدوات مفيدة

### سكريبتات الفحص

```bash
# فحص اتساق البيانات العام
./scripts/check-master-global-consistency.ps1

# فحص جودة البيانات
./scripts/check-ssot-gaps-full.ps1

# مراقبة شهرية
./scripts/run_ssot_monitoring.bat
```

### البحث السريع

```powershell
# البحث عن جميع APIs المتعلقة بالمستخدمين
$userApis = $oasOperations | Where-Object {
    $_.path -like "*user*" -or
    $_.operationId -like "*user*"
}

# البحث عن عمليات POST
$postOperations = $oasOperations | Where-Object { $_.method -eq "POST" }
```

## 🚨 استكشاف الأخطاء

### مشكلة: ملف مفقود

```
❌ MISSING: contracts/master/Master_OAS_OPERATIONS.csv
```

**الحل:**
1. تأكد من تشغيل المشروع في المسار الصحيح
2. راجع `docs/ssot/Master_Files_SSoT.md` للمسارات الصحيحة
3. قم بإعادة إنتاج الملفات إذا لزم الأمر

### مشكلة: بيانات غير متسقة

```
❌ Found duplicate operationIds
```

**الحل:**
1. استخدم سكريبتات التنظيف
2. راجع التقارير في `reports/`
3. أبلغ عن المشكلة لفريق SSoT

### مشكلة: تغطية منخفضة

```
⚠️  Coverage below acceptable threshold
```

**الحل:**
1. راجع `docs/ssot/SSOT_CURRENT_STATUS.md`
2. تحقق من العمليات المفقودة
3. قد تحتاج لإضافة عمليات جديدة

## 📋 قائمة مرجعية للمطور

### قبل البدء في التطوير
- [ ] قرأت `docs/ssot/Master_Files_SSoT.md`
- [ ] فهمت أن `contracts/` هو المصدر الوحيد للملفات الرسمية (Phase 3)
- [ ] راجعت `docs/ssot/SSOT_CURRENT_STATUS.md` للإحصائيات الحالية

### أثناء التطوير
- [ ] استخدمت البيانات من `contracts/` فقط
- [ ] لم أعدل أي ملف في `contracts/` مباشرة
- [ ] تحققت من اتساق البيانات

### قبل دمج الكود
- [ ] شغلت `./scripts/run_ssot_monitoring.bat`
- [ ] تأكدت من عدم وجود critical issues
- [ ] راجعت التغييرات في SSoT files

## 📞 الدعم والمساعدة

### الموارد
- 📖 **التوثيق الكامل:** `docs/ssot/README.md`
- 📊 **الإحصائيات الحالية:** `docs/ssot/SSOT_CURRENT_STATUS.md`
- 📋 **القواعد الأساسية:** `docs/ssot/Master_Files_SSoT.md`

### الإبلاغ عن المشاكل
1. شغل سكريبت المراقبة: `./scripts/run_ssot_monitoring.bat`
2. أرفق نتائج الفحص مع الإبلاغ
3. وصف المشكلة بوضوح مع أمثلة

### التحديثات
- 🔄 **شهرية:** مراجعة `SSOT_CURRENT_STATUS.md`
- 📢 **عند التغييرات:** متابعة التحديثات في التوثيق

## 🎯 نصائح للنجاح

1. **ابدأ بفهم الهيكل** - اقرأ التوثيق أولاً
2. **استخدم السكريبتات** - لا تحرر الملفات يدوياً
3. **راجع بانتظام** - شغل الفحوصات الدورية
4. **أبلغ عن المشاكل** - ساعد في تحسين النظام
5. **ابق على اطلاع** - تابع التحديثات الشهرية

---

## 🏆 تذكير نهائي

**SSoT هو قلب النظام** - احرص على استخدامه بشكل صحيح لضمان جودة واتساق منصة BThwani.

**🚀 SSoT - مصدر واحد للحقيقة، مستقبل أفضل للجميع!**

---

**📅 تاريخ الإنشاء:** نوفمبر 2025
**🔄 يُحدث عند الحاجة**
