# 📋 BThwani Platform - Final TODO List (50 Tasks)

**التاريخ:** 4 ديسمبر 2025  
**الحالة:** جاهز للتنفيذ  
**المصدر:** بناءً على تقارير `updatedssot/` و `todolist`  
**الدقة:** 100% رقمية وواقعية  
**طريقة التنفيذ:** خطوة بخطوة مع انتظار الموافقة بعد كل مهمة

---

## 🎯 Phase 1: التحليل والفحص (Tasks 1-10)

### ✅ Task 1: فحص الهيكل الفعلي للمستودع
**الوصف:** مسح شامل لجميع المجلدات والملفات في الجذر والتحقق من مطابقتها للشجرة المعتمدة

**الإجراءات:**
```powershell
Get-ChildItem -Path . -Directory -Depth 0 | Select-Object Name
Get-ChildItem -Path . -File -Depth 0 | Select-Object Name, Length
```

**معايير التحقق:**
- ✅ قائمة كاملة بجميع المجلدات في الجذر
- ✅ قائمة كاملة بجميع الملفات في الجذر
- ✅ مقارنة مع الشجرة المعتمدة في `todolist`
- ✅ تحديد المجلدات الزائدة عن الشجرة
- ✅ تحديد المجلدات المفقودة من الشجرة

**النتيجة المتوقعة:**
- تقرير مفصل يوضح الفروقات بين الهيكل الفعلي والمعتمد

---

### ✅ Task 2: فحص مجلد `oas/` وتحديد العقود
**الوصف:** التحقق من جميع ملفات OpenAPI في `oas/` وتحديد النسخ المكررة

**الإجراءات:**
```powershell
Get-ChildItem -Path oas -Recurse -Filter "*.yaml" -File
Get-ChildItem -Path oas -Recurse -Filter "*OpenAPI*" -File
```

**معايير التحقق:**
- ✅ عدد ملفات `Master_OpenAPI.yaml` (يجب أن يكون 1 فقط)
- ✅ قائمة بجميع ملفات OpenAPI لكل خدمة
- ✅ تحديد أي ملفات OpenAPI مكررة
- ✅ حجم كل ملف OpenAPI
- ✅ آخر تعديل لكل ملف

**النتيجة المتوقعة:**
- قائمة دقيقة بجميع ملفات OpenAPI ومواقعها

---

### ✅ Task 3: فحص ملفات Master_* وتحديد النسخ
**الوصف:** البحث عن جميع نسخ ملفات Master في المستودع

**الإجراءات:**
```powershell
Get-ChildItem -Path . -Recurse -Filter "Master_*" -File
Get-ChildItem -Path registry -Recurse -Filter "Master_*" -File
```

**معايير التحقق:**
- ✅ قائمة بجميع ملفات `Master_OPERATIONS_UNIVERSE*`
- ✅ قائمة بجميع ملفات `Master_TRACEABILITY*`
- ✅ قائمة بجميع ملفات `Master_RUNTIME_VARS*`
- ✅ قائمة بجميع ملفات `Master_SCREENS_CATALOG*`
- ✅ تحديد النسخة الرسمية (SSOT) لكل ملف
- ✅ تحديد النسخ المكررة

**النتيجة المتوقعة:**
- تقرير يحدد النسخة الرسمية والنسخ المكررة لكل ملف Master

---

### ✅ Task 4: فحص ملفات IA_MAP وتحديد النسخ
**الوصف:** البحث عن جميع نسخ ملفات IA_MAP في المستودع

**الإجراءات:**
```powershell
Get-ChildItem -Path . -Recurse -Filter "*IA_MAP*" -File
Get-ChildItem -Path . -Recurse -Filter "*ia*map*" -File
```

**معايير التحقق:**
- ✅ قائمة بجميع ملفات IA_MAP
- ✅ تحديد موقع كل ملف
- ✅ حجم كل ملف ومحتواه
- ✅ تحديد النسخة الرسمية
- ✅ تحديد النسخ المكررة

**النتيجة المتوقعة:**
- تقرير يحدد نسخة IA_MAP الرسمية الوحيدة

---

### ✅ Task 5: فحص ملفات TRACEABILITY المنتشرة
**الوصف:** البحث عن جميع ملفات TRACEABILITY في apps, web, services

**الإجراءات:**
```powershell
Get-ChildItem -Path apps -Recurse -Filter "*TRACE*" -File
Get-ChildItem -Path web -Recurse -Filter "*TRACE*" -File
Get-ChildItem -Path services -Recurse -Filter "*TRACE*" -File
```

**معايير التحقق:**
- ✅ قائمة بجميع ملفات TRACEABILITY في apps/
- ✅ قائمة بجميع ملفات TRACEABILITY في web/
- ✅ قائمة بجميع ملفات TRACEABILITY في services/
- ✅ تحديد الملفات المطلوب نقلها إلى TRACEABILITY/
- ✅ تحديد الملفات المكررة

**النتيجة المتوقعة:**
- خطة لتوحيد ملفات TRACEABILITY تحت مجلد واحد

---

### ✅ Task 6: فحص مجلد `registry/` وتحديد الملفات المهمة
**الوصف:** التحقق من محتوى registry/ وتحديد ملفات SSOT

**الإجراءات:**
```powershell
Get-ChildItem -Path registry -Recurse | Select-Object FullName, Length, LastWriteTime
```

**معايير التحقق:**
- ✅ قائمة كاملة بجميع ملفات registry/
- ✅ تحديد ملفات SSOT الرسمية
- ✅ تحديد الملفات المكررة أو القديمة
- ✅ حجم مجلد registry/ الإجمالي
- ✅ تحديد الملفات المطلوب الاحتفاظ بها

**النتيجة المتوقعة:**
- تقرير شامل عن محتوى registry/ مع تحديد الملفات المهمة

---

### ✅ Task 7: فحص مجلد `artifacts/` وتحديد المحتوى
**الوصف:** التحقق من محتوى artifacts/ وتحديد ما هو مخرجات build

**الإجراءات:**
```powershell
Get-ChildItem -Path artifacts -Recurse | Measure-Object -Property Length -Sum
Get-ChildItem -Path artifacts -Recurse -Directory
```

**معايير التحقق:**
- ✅ حجم مجلد artifacts/ الإجمالي
- ✅ قائمة بجميع المجلدات الفرعية
- ✅ تحديد ما هو artifacts نهائية (final-build)
- ✅ تحديد ما هو artifacts مؤقتة
- ✅ تحديد ما يمكن حذفه بأمان

**النتيجة المتوقعة:**
- خطة لتنظيف artifacts/ والاحتفاظ بـ final-build فقط

---

### ✅ Task 8: فحص مجلد `backups/` و `snapshots/`
**الوصف:** التحقق من وجود مجلدات backups و snapshots وتحديد محتواها

**الإجراءات:**
```powershell
if (Test-Path backups) { Get-ChildItem -Path backups -Recurse | Measure-Object -Property Length -Sum }
if (Test-Path snapshots) { Get-ChildItem -Path snapshots -Recurse | Measure-Object -Property Length -Sum }
```

**معايير التحقق:**
- ✅ التحقق من وجود مجلد backups/
- ✅ التحقق من وجود مجلد snapshots/
- ✅ حجم كل مجلد
- ✅ قائمة بالملفات المهمة
- ✅ تحديد ما يمكن نقله إلى legacy/

**النتيجة المتوقعة:**
- خطة لنقل backups/ و snapshots/ إلى legacy/

---

### ✅ Task 9: فحص مجلد `reports/` وتحديد التقارير المكررة
**الوصف:** التحقق من جميع التقارير في reports/ وتحديد المكرر منها

**الإجراءات:**
```powershell
Get-ChildItem -Path reports -Recurse -Filter "*.md" -File
Get-ChildItem -Path reports -Recurse -Filter "*.json" -File
```

**معايير التحقق:**
- ✅ قائمة بجميع ملفات .md في reports/
- ✅ قائمة بجميع ملفات .json في reports/
- ✅ تحديد التقارير الرسمية (CURRENT_STATE.md, EXECUTION_REPORT.md)
- ✅ تحديد التقارير المكررة أو القديمة
- ✅ حجم مجلد reports/

**النتيجة المتوقعة:**
- خطة لحذف التقارير القديمة والاحتفاظ بالرسمية فقط

---

### ✅ Task 10: إنشاء تقرير التحليل الأولي
**الوصف:** تجميع نتائج Tasks 1-9 في تقرير شامل

**الإجراءات:**
- تجميع جميع النتائج من Tasks 1-9
- إنشاء ملف `ANALYSIS_REPORT_PHASE1.md`
- توثيق جميع الفروقات والازدواجيات

**معايير التحقق:**
- ✅ تقرير يحتوي على جميع الفروقات
- ✅ قائمة بالمجلدات الزائدة
- ✅ قائمة بالملفات المكررة
- ✅ قائمة بالملفات المفقودة
- ✅ خطة أولية للتنفيذ

**النتيجة المتوقعة:**
- `ANALYSIS_REPORT_PHASE1.md` جاهز للمراجعة

---

## 🏗️ Phase 2: إنشاء الهيكل المطلوب (Tasks 11-20)

### ✅ Task 11: إنشاء مجلد `contracts/` حسب الشجرة المعتمدة
**الوصف:** إنشاء هيكل contracts/ كما هو محدد في الشجرة المعتمدة

**الإجراءات:**
```powershell
New-Item -ItemType Directory -Path "contracts/master" -Force
New-Item -ItemType Directory -Path "contracts/services" -Force
New-Item -ItemType Directory -Path "contracts/ui" -Force
New-Item -ItemType Directory -Path "contracts/trace" -Force
New-Item -ItemType Directory -Path "contracts/runtime" -Force
New-Item -ItemType Directory -Path "contracts/ia" -Force
```

**معايير التحقق:**
- ✅ مجلد contracts/master/ موجود
- ✅ مجلد contracts/services/ موجود
- ✅ مجلد contracts/ui/ موجود
- ✅ مجلد contracts/trace/ موجود
- ✅ مجلد contracts/runtime/ موجود
- ✅ مجلد contracts/ia/ موجود

**النتيجة المتوقعة:**
- هيكل contracts/ كامل جاهز

---

### ✅ Task 12: إنشاء مجلد `TRACEABILITY/` حسب الشجرة
**الوصف:** إنشاء هيكل TRACEABILITY/ لتوحيد جداول التتبع

**الإجراءات:**
```powershell
New-Item -ItemType Directory -Path "TRACEABILITY/apps" -Force
New-Item -ItemType Directory -Path "TRACEABILITY/web" -Force
New-Item -ItemType Directory -Path "TRACEABILITY/services" -Force
```

**معايير التحقق:**
- ✅ مجلد TRACEABILITY/ موجود
- ✅ مجلد TRACEABILITY/apps/ موجود
- ✅ مجلد TRACEABILITY/web/ موجود
- ✅ مجلد TRACEABILITY/services/ موجود

**النتيجة المتوقعة:**
- هيكل TRACEABILITY/ جاهز لاستقبال الملفات

---

### ✅ Task 13: إنشاء مجلد `immutable/` للـ snapshots
**الوصف:** إنشاء مجلد immutable/ للحفاظ على النسخ النهائية

**الإجراءات:**
```powershell
New-Item -ItemType Directory -Path "immutable" -Force
```

**معايير التحقق:**
- ✅ مجلد immutable/ موجود
- ✅ مجلد فارغ وجاهز

**النتيجة المتوقعة:**
- مجلد immutable/ جاهز

---

### ✅ Task 14: إنشاء مجلد `legacy/` المنظم
**الوصف:** إنشاء هيكل legacy/ المنظم لنقل الملفات القديمة

**الإجراءات:**
```powershell
New-Item -ItemType Directory -Path "legacy/registry" -Force
New-Item -ItemType Directory -Path "legacy/reports" -Force
New-Item -ItemType Directory -Path "legacy/oas" -Force
New-Item -ItemType Directory -Path "legacy/docs" -Force
New-Item -ItemType Directory -Path "legacy/backups" -Force
New-Item -ItemType Directory -Path "legacy/snapshots" -Force
```

**معايير التحقق:**
- ✅ مجلد legacy/ موجود
- ✅ جميع المجلدات الفرعية موجودة
- ✅ هيكل منظم جاهز لاستقبال الملفات

**النتيجة المتوقعة:**
- هيكل legacy/ كامل ومنظم

---

### ✅ Task 15: إنشاء مجلد `ToBeRemoved/` المؤقت
**الوصف:** إنشاء مجلد ToBeRemoved/ لتجميع الملفات المرشحة للحذف

**الإجراءات:**
```powershell
New-Item -ItemType Directory -Path "delete" -Force
New-Item -ItemType File -Path "ToBeRemoved/README.md" -Force
```

**معايير التحقق:**
- ✅ مجلد ToBeRemoved/ موجود
- ✅ ملف README.md موجود يشرح الغرض
- ✅ جاهز لاستقبال الملفات المرشحة

**النتيجة المتوقعة:**
- مجلد ToBeRemoved/ جاهز

---

### ✅ Task 16: التحقق من وجود مجلد `n8n/`
**الوصف:** التحقق من وجود مجلد n8n/ أو إنشائه

**الإجراءات:**
```powershell
if (-not (Test-Path n8n)) { New-Item -ItemType Directory -Path "n8n" -Force }
```

**معايير التحقق:**
- ✅ مجلد n8n/ موجود
- ✅ جاهز لاستقبال workflows

**النتيجة المتوقعة:**
- مجلد n8n/ موجود

---

### ✅ Task 17: تنظيم مجلد `infra/`
**الوصف:** التحقق من هيكل infra/ وتنظيمه

**الإجراءات:**
```powershell
if (-not (Test-Path infra/docker)) { New-Item -ItemType Directory -Path "infra/docker" -Force }
if (-not (Test-Path infra/k8s)) { New-Item -ItemType Directory -Path "infra/k8s" -Force }
if (-not (Test-Path infra/migrations)) { New-Item -ItemType Directory -Path "infra/migrations" -Force }
```

**معايير التحقق:**
- ✅ مجلد infra/ موجود
- ✅ مجلد infra/docker/ موجود
- ✅ مجلد infra/k8s/ موجود (إن لزم)
- ✅ مجلد infra/migrations/ موجود (أو دمج مع migrations/)

**النتيجة المتوقعة:**
- هيكل infra/ منظم

---

### ✅ Task 18: تنظيم مجلد `docs/`
**الوصف:** التحقق من هيكل docs/ وفق الشجرة المعتمدة

**الإجراءات:**
```powershell
$requiredDirs = @("brd", "c4", "adr", "dec", "governance", "guides")
foreach ($dir in $requiredDirs) {
    if (-not (Test-Path "docs/$dir")) {
        New-Item -ItemType Directory -Path "docs/$dir" -Force
    }
}
```

**معايير التحقق:**
- ✅ مجلد docs/brd/ موجود
- ✅ مجلد docs/c4/ موجود
- ✅ مجلد docs/adr/ موجود
- ✅ مجلد docs/dec/ موجود
- ✅ مجلد docs/governance/ موجود
- ✅ مجلد docs/guides/ موجود

**النتيجة المتوقعة:**
- هيكل docs/ منظم وفق الشجرة

---

### ✅ Task 19: تنظيم مجلد `tools/`
**الوصف:** التحقق من هيكل tools/ وتنظيمه

**الإجراءات:**
```powershell
if (-not (Test-Path tools/meta-guards)) { New-Item -ItemType Directory -Path "tools/meta-guards" -Force }
if (-not (Test-Path tools/dev-scripts)) { New-Item -ItemType Directory -Path "tools/dev-scripts" -Force }
```

**معايير التحقق:**
- ✅ مجلد tools/ موجود
- ✅ مجلد tools/meta-guards/ موجود
- ✅ مجلد tools/dev-scripts/ موجود

**النتيجة المتوقعة:**
- هيكل tools/ منظم

---

### ✅ Task 20: إنشاء تقرير الهيكل الجديد
**الوصف:** توثيق الهيكل الجديد المُنشأ

**الإجراءات:**
- إنشاء ملف `STRUCTURE_CREATED_PHASE2.md`
- توثيق جميع المجلدات المُنشأة

**معايير التحقق:**
- ✅ تقرير يحتوي على قائمة بجميع المجلدات الجديدة
- ✅ تأكيد جاهزية الهيكل لاستقبال الملفات
- ✅ مقارنة مع الشجرة المعتمدة

**النتيجة المتوقعة:**
- `STRUCTURE_CREATED_PHASE2.md` جاهز

---

## 📦 Phase 3: نقل العقود والماسترز (Tasks 21-30)

### ✅ Task 21: نقل Master_OpenAPI.yaml إلى contracts/master/
**الوصف:** نقل Master_OpenAPI.yaml الرسمي إلى موقعه الجديد

**الإجراءات:**
```powershell
git mv oas/Master_OpenAPI.yaml contracts/master/Master_OpenAPI.yaml
```

**معايير التحقق:**
- ✅ الملف منقول بنجاح
- ✅ Git يتتبع النقل (git status)
- ✅ الملف موجود في contracts/master/
- ✅ الملف غير موجود في oas/
- ✅ حجم الملف لم يتغير

**النتيجة المتوقعة:**
- Master_OpenAPI.yaml في موقعه الجديد

---

### ✅ Task 22: نقل عقود الخدمات إلى contracts/services/
**الوصف:** نقل جميع ملفات OpenAPI للخدمات

**الإجراءات:**
```powershell
$services = @("dsh", "amn", "knz", "wlt", "fin", "hr", "arb", "mrf", "esf", "snd", "kwd")
foreach ($svc in $services) {
    if (Test-Path "oas/services/$svc/openapi.yaml") {
        git mv "oas/services/$svc/openapi.yaml" "contracts/services/$svc.openapi.yaml"
    }
}
```

**معايير التحقق:**
- ✅ جميع ملفات OpenAPI للخدمات منقولة
- ✅ التسمية الجديدة: {service}.openapi.yaml
- ✅ Git يتتبع جميع النقلات
- ✅ لا توجد ملفات OpenAPI متبقية في oas/services/

**النتيجة المتوقعة:**
- جميع عقود الخدمات في contracts/services/

---

### ✅ Task 23: نقل Master_OPERATIONS_UNIVERSE إلى registry/master/
**الوصف:** التأكد من أن Master_OPERATIONS_UNIVERSE في المكان الصحيح

**الإجراءات:**
```powershell
# التحقق من الموقع الحالي
if (Test-Path "registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv") {
    Write-Host "✅ الملف في المكان الصحيح"
} else {
    # نقل الملف إن كان في مكان آخر
    # ... (البحث والنقل)
}
```

**معايير التحقق:**
- ✅ الملف موجود في registry/master/
- ✅ عدد الصفوف: 3,182 (بما فيها header)
- ✅ الأعمدة الرئيسية موجودة
- ✅ لا توجد نسخ مكررة

**النتيجة المتوقعة:**
- Master_OPERATIONS_UNIVERSE_normalized.csv في المكان الصحيح

---

### ✅ Task 24: نقل Master_TRACEABILITY إلى contracts/trace/
**الوصف:** نقل Master_TRACEABILITY إلى موقعه الجديد

**الإجراءات:**
```powershell
git mv registry/master-ops/Master_TRACEABILITY.csv contracts/trace/Master_TRACEABILITY.csv
```

**معايير التحقق:**
- ✅ الملف منقول إلى contracts/trace/
- ✅ عدد الصفوف: 8,252 (بما فيها header)
- ✅ Git يتتبع النقل
- ✅ لا توجد نسخ أخرى

**النتيجة المتوقعة:**
- Master_TRACEABILITY.csv في contracts/trace/

---

### ✅ Task 25: نقل Master_RUNTIME_VARS إلى contracts/runtime/
**الوصف:** نقل Master_RUNTIME_VARS إلى موقعه الجديد

**الإجراءات:**
```powershell
git mv registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv
```

**معايير التحقق:**
- ✅ الملف منقول إلى contracts/runtime/
- ✅ عدد الصفوف: 745 (بما فيها header)
- ✅ Git يتتبع النقل
- ✅ لا توجد نسخ أخرى

**النتيجة المتوقعة:**
- Master_RUNTIME_VARS_CATALOG.csv في contracts/runtime/

---

### ✅ Task 26: نقل Master_SCREENS_CATALOG إلى contracts/ui/
**الوصف:** نقل Master_SCREENS_CATALOG إلى موقعه الجديد

**الإجراءات:**
```powershell
git mv registry/master-ops/Master_SCREENS_CATALOG.csv contracts/ui/Master_SCREENS_CATALOG.csv
```

**معايير التحقق:**
- ✅ الملف منقول إلى contracts/ui/
- ✅ عدد الصفوف: 1,661 (بما فيها header)
- ✅ Git يتتبع النقل
- ✅ لا توجد نسخ أخرى

**النتيجة المتوقعة:**
- Master_SCREENS_CATALOG.csv في contracts/ui/

---

### ✅ Task 27: نقل IA_MAP.json إلى contracts/ia/
**الوصف:** نقل IA_MAP.json الرسمي إلى موقعه الجديد

**الإجراءات:**
```powershell
git mv registry/ia/IA_MAP.json contracts/ia/IA_MAP.json
```

**معايير التحقق:**
- ✅ الملف منقول إلى contracts/ia/
- ✅ JSON صحيح
- ✅ Git يتتبع النقل
- ✅ لا توجد نسخ أخرى

**النتيجة المتوقعة:**
- IA_MAP.json في contracts/ia/

---

### ✅ Task 28: حذف/نقل نسخ OpenAPI المكررة
**الوصف:** التعامل مع النسخ المكررة من ملفات OpenAPI

**الإجراءات:**
```powershell
# البحث عن نسخ مكررة
Get-ChildItem -Path . -Recurse -Filter "*OpenAPI*" -File | Where-Object {
    $_.DirectoryName -notlike "*contracts*"
}
```

**معايير التحقق:**
- ✅ تحديد جميع النسخ المكررة
- ✅ نقل النسخ القديمة إلى legacy/oas/
- ✅ لا توجد نسخ OpenAPI خارج contracts/

**النتيجة المتوقعة:**
- نسخة واحدة فقط من كل ملف OpenAPI في contracts/

---

### ✅ Task 29: حذف/نقل نسخ Master_* المكررة
**الوصف:** التعامل مع النسخ المكررة من ملفات Master

**الإجراءات:**
```powershell
# البحث عن نسخ مكررة
Get-ChildItem -Path . -Recurse -Filter "Master_*" -File | Where-Object {
    $_.DirectoryName -notlike "*contracts*" -and $_.DirectoryName -notlike "*registry\master*"
}
```

**معايير التحقق:**
- ✅ تحديد جميع النسخ المكررة
- ✅ نقل النسخ القديمة إلى legacy/registry/
- ✅ نسخة واحدة فقط من كل Master في مكانها الصحيح

**النتيجة المتوقعة:**
- لا توجد نسخ مكررة من ملفات Master

---

### ✅ Task 30: إنشاء تقرير نقل العقود
**الوصف:** توثيق جميع عمليات النقل في Phase 3

**الإجراءات:**
- إنشاء ملف `CONTRACTS_MIGRATION_PHASE3.md`
- توثيق جميع عمليات النقل

**معايير التحقق:**
- ✅ تقرير يحتوي على قائمة بجميع الملفات المنقولة
- ✅ مواقع قبل وبعد
- ✅ تأكيد نجاح جميع عمليات النقل
- ✅ تأكيد عدم وجود ملفات مفقودة

**النتيجة المتوقعة:**
- `CONTRACTS_MIGRATION_PHASE3.md` جاهز

---

## 🔄 Phase 4: تحديث المسارات والاستيراد (Tasks 31-40)

### ✅ Task 31: تحديث مسارات OpenAPI في package.json
**الوصف:** تحديث جميع المسارات في package.json للإشارة إلى contracts/

**الإجراءات:**
- فتح `package.json`
- تحديث scripts المتعلقة بـ OpenAPI:
  - `oas:types`
  - `oas:lint:master`
  - `openapi:types`

**معايير التحقق:**
- ✅ جميع المسارات محدثة
- ✅ تشير إلى `contracts/master/Master_OpenAPI.yaml`
- ✅ النصوص البرمجية تعمل بدون أخطاء

**النتيجة المتوقعة:**
- package.json محدث ويعمل

---

### ✅ Task 32: تحديث مسارات في orval.config.cjs
**الوصف:** تحديث ملف orval.config.cjs للإشارة إلى المسارات الجديدة

**الإجراءات:**
- فتح `oas/orval.config.cjs`
- تحديث المسارات للإشارة إلى `contracts/services/`

**معايير التحقق:**
- ✅ جميع المسارات محدثة
- ✅ orval يعمل بدون أخطاء
- ✅ تتم عملية التوليد بنجاح

**النتيجة المتوقعة:**
- orval.config.cjs محدث ويعمل

---

### ✅ Task 33: تحديث مسارات الاستيراد في libs/
**الوصف:** البحث عن جميع استيرادات OpenAPI في libs/ وتحديثها

**الإجراءات:**
```powershell
# البحث عن استيرادات من oas/
Get-ChildItem -Path libs -Recurse -Filter "*.ts" -File | Select-String -Pattern "from.*oas/"
```

**معايير التحقق:**
- ✅ تحديد جميع الاستيرادات من oas/
- ✅ تحديثها للإشارة إلى contracts/
- ✅ لا أخطاء TypeScript
- ✅ بناء ناجح

**النتيجة المتوقعة:**
- جميع الاستيرادات في libs/ محدثة

---

### ✅ Task 34: تحديث مسارات في guards/
**الوصف:** تحديث جميع مسارات guards للإشارة إلى المواقع الجديدة

**الإجراءات:**
```powershell
# البحث عن مسارات قديمة
Get-ChildItem -Path guards -Recurse -Filter "*.ts" -File | Select-String -Pattern "registry/master-ops/"
```

**معايير التحقق:**
- ✅ تحديد جميع المسارات القديمة
- ✅ تحديثها للإشارة إلى contracts/
- ✅ guards تعمل بدون أخطاء

**النتيجة المتوقعة:**
- جميع guards محدثة وتعمل

---

### ✅ Task 35: تحديث مسارات في scripts/
**الوصف:** تحديث جميع مسارات scripts للإشارة إلى المواقع الجديدة

**الإجراءات:**
```powershell
# البحث عن مسارات قديمة
Get-ChildItem -Path scripts -Recurse -Filter "*.ps1" -File | Select-String -Pattern "oas/Master_OpenAPI"
Get-ChildItem -Path scripts -Recurse -Filter "*.ts" -File | Select-String -Pattern "registry/master-ops/"
```

**معايير التحقق:**
- ✅ تحديد جميع المسارات القديمة
- ✅ تحديثها للإشارة إلى contracts/
- ✅ scripts تعمل بدون أخطاء

**النتيجة المتوقعة:**
- جميع scripts محدثة وتعمل

---

### ✅ Task 36: تحديث مسارات في docs/
**الوصف:** تحديث جميع إشارات المسارات في التوثيق

**الإجراءات:**
```powershell
# البحث عن مسارات قديمة في markdown
Get-ChildItem -Path docs -Recurse -Filter "*.md" -File | Select-String -Pattern "oas/Master_OpenAPI"
```

**معايير التحقق:**
- ✅ تحديد جميع الإشارات القديمة
- ✅ تحديثها للإشارة إلى contracts/
- ✅ التوثيق متسق

**النتيجة المتوقعة:**
- جميع التوثيق محدث

---

### ✅ Task 37: اختبار بناء TypeScript بعد التحديثات
**الوصف:** التأكد من أن البناء يعمل بعد تحديث جميع المسارات

**الإجراءات:**
```bash
pnpm install
pnpm build
```

**معايير التحقق:**
- ✅ pnpm install ينجح
- ✅ لا أخطاء TypeScript
- ✅ pnpm build ينجح
- ✅ dist/ تحتوي على الملفات المبنية

**النتيجة المتوقعة:**
- البناء ناجح بدون أخطاء

---

### ✅ Task 38: اختبار توليد OpenAPI بعد التحديثات
**الوصف:** التأكد من أن توليد types و clients يعمل

**الإجراءات:**
```bash
pnpm oas:types
pnpm oas:clients
```

**معايير التحقق:**
- ✅ pnpm oas:types ينجح
- ✅ master-openapi.ts محدث
- ✅ pnpm oas:clients ينجح
- ✅ جميع clients محدثة

**النتيجة المتوقعة:**
- توليد OpenAPI ناجح

---

### ✅ Task 39: اختبار guards بعد التحديثات
**الوصف:** تشغيل guards للتأكد من عملها بعد التحديثات

**الإجراءات:**
```bash
pnpm guards:run
```

**معايير التحقق:**
- ✅ جميع guards تعمل بدون أخطاء
- ✅ النتائج مماثلة لما قبل التحديثات
- ✅ لا مسارات مكسورة

**النتيجة المتوقعة:**
- guards تعمل بنجاح

---

### ✅ Task 40: إنشاء تقرير تحديث المسارات
**الوصف:** توثيق جميع تحديثات المسارات في Phase 4

**الإجراءات:**
- إنشاء ملف `PATHS_UPDATE_PHASE4.md`
- توثيق جميع التحديثات

**معايير التحقق:**
- ✅ تقرير يحتوي على قائمة بجميع الملفات المحدثة
- ✅ المسارات قبل وبعد
- ✅ تأكيد نجاح البناء والاختبارات

**النتيجة المتوقعة:**
- `PATHS_UPDATE_PHASE4.md` جاهز

---

## 🗂️ Phase 5: تنظيف وأرشفة (Tasks 41-50)

### ✅ Task 41: نقل backups/ إلى legacy/backups/
**الوصف:** نقل مجلد backups/ بالكامل إلى legacy/

**الإجراءات:**
```powershell
if (Test-Path backups) {
    git mv backups legacy/backups
}
```

**معايير التحقق:**
- ✅ مجلد backups/ منقول بالكامل
- ✅ Git يتتبع النقل
- ✅ لا يوجد مجلد backups/ في الجذر

**النتيجة المتوقعة:**
- backups/ في legacy/

---

### ✅ Task 42: نقل snapshots/ إلى legacy/snapshots/
**الوصف:** نقل مجلد snapshots/ بالكامل إلى legacy/

**الإجراءات:**
```powershell
if (Test-Path snapshots) {
    git mv snapshots legacy/snapshots
}
```

**معايير التحقق:**
- ✅ مجلد snapshots/ منقول بالكامل
- ✅ Git يتتبع النقل
- ✅ لا يوجد مجلد snapshots/ في الجذر

**النتيجة المتوقعة:**
- snapshots/ في legacy/

---

### ✅ Task 43: تنظيف reports/ والاحتفاظ بالرسمي فقط
**الوصف:** حذف التقارير القديمة والاحتفاظ بـ CURRENT_STATE.md و EXECUTION_REPORT.md

**الإجراءات:**
```powershell
# نقل التقارير القديمة إلى legacy
$officialReports = @("CURRENT_STATE.md", "EXECUTION_REPORT.md", "PLATFORM_STATE.json", "README.md", "INDEX.md")
Get-ChildItem -Path reports -File | Where-Object {
    $_.Name -notin $officialReports
} | ForEach-Object {
    git mv $_.FullName "legacy/reports/$($_.Name)"
}
```

**معايير التحقق:**
- ✅ التقارير الرسمية موجودة في reports/
- ✅ التقارير القديمة في legacy/reports/
- ✅ reports/ نظيف ومنظم

**النتيجة المتوقعة:**
- reports/ يحتوي على التقارير الرسمية فقط

---

### ✅ Task 44: حذف OFFICIAL_PLATFORM_REPORT.md من الجذر
**الوصف:** نقل OFFICIAL_PLATFORM_REPORT.md إلى legacy/

**الإجراءات:**
```powershell
git mv OFFICIAL_PLATFORM_REPORT.md legacy/reports/OFFICIAL_PLATFORM_REPORT.md
```

**معايير التحقق:**
- ✅ الملف منقول إلى legacy/reports/
- ✅ لا يوجد في الجذر
- ✅ Git يتتبع النقل

**النتيجة المتوقعة:**
- الجذر نظيف من التقارير

---

### ✅ Task 45: تنظيف artifacts/ والاحتفاظ بـ final-build فقط
**الوصف:** حذف artifacts/ المؤقتة والاحتفاظ بـ final-build

**الإجراءات:**
```powershell
# نقل artifacts/ المؤقتة إلى ToBeRemoved/
Get-ChildItem -Path artifacts -Directory | Where-Object {
    $_.Name -ne "final-build"
} | ForEach-Object {
    git mv $_.FullName "ToBeRemoved/artifacts_$($_.Name)"
}
```

**معايير التحقق:**
- ✅ artifacts/final-build/ موجود
- ✅ لا توجد artifacts مؤقتة
- ✅ artifacts/ نظيف

**النتيجة المتوقعة:**
- artifacts/ يحتوي على final-build فقط

---

### ✅ Task 46: تنظيف مجلد oas/ بعد النقل
**الوصف:** حذف أو نقل ما تبقى في oas/ بعد نقل المحتوى

**الإجراءات:**
```powershell
# التحقق من محتوى oas/
Get-ChildItem -Path oas -Recurse

# نقل ما تبقى إلى legacy/oas/
git mv oas legacy/oas
```

**معايير التحقق:**
- ✅ جميع ملفات OpenAPI منقولة
- ✅ oas/ منقول إلى legacy/
- ✅ لا يوجد مجلد oas/ في الجذر

**النتيجة المتوقعة:**
- لا يوجد مجلد oas/ في الجذر

---

### ✅ Task 47: تنظيف registry/ بعد النقل
**الوصف:** تنظيم registry/ بعد نقل الملفات إلى contracts/

**الإجراءات:**
```powershell
# التأكد من أن registry/ يحتوي على الحوكمة فقط
# Master_OPERATIONS_UNIVERSE يبقى في registry/master/
# باقي الملفات في contracts/
```

**معايير التحقق:**
- ✅ registry/ يحتوي على ملفات الحوكمة
- ✅ Master_OPERATIONS_UNIVERSE في registry/master/
- ✅ SSOT_INDEX.json موجود
- ✅ APPROVALS_LOG.md موجود

**النتيجة المتوقعة:**
- registry/ منظم للحوكمة

---

### ✅ Task 48: تحديث .gitignore إن لزم
**الوصف:** التأكد من أن .gitignore محدث

**الإجراءات:**
- فتح `.gitignore`
- التأكد من إضافة `ToBeRemoved/` إن لزم
- التأكد من عدم تجاهل contracts/

**معايير التحقق:**
- ✅ .gitignore محدث
- ✅ ToBeRemoved/ مضاف (اختياري)
- ✅ contracts/ غير مضاف

**النتيجة المتوقعة:**
- .gitignore محدث

---

### ✅ Task 49: تحديث README.md الرئيسي
**الوصف:** تحديث README.md ليعكس الهيكل الجديد

**الإجراءات:**
- فتح `README.md`
- تحديث قسم الهيكل
- الإشارة إلى contracts/ بدلاً من oas/

**معايير التحقق:**
- ✅ README.md محدث
- ✅ الهيكل الموثق يطابق الفعلي
- ✅ المسارات صحيحة

**النتيجة المتوقعة:**
- README.md محدث وصحيح

---

### ✅ Task 50: إنشاء التقرير النهائي الشامل
**الوصف:** إنشاء تقرير نهائي شامل يوثق جميع التغييرات

**الإجراءات:**
- إنشاء ملف `FINAL_RESTRUCTURE_REPORT.md`
- تجميع نتائج جميع Phases
- توثيق جميع التغييرات

**معايير التحقق:**
- ✅ تقرير شامل يحتوي على:
  - قائمة بجميع الملفات المنقولة
  - قائمة بالمجلدات الجديدة
  - قائمة بالملفات في legacy/
  - قائمة بالملفات في ToBeRemoved/
  - تأكيد نجاح البناء والاختبارات
  - مقارنة قبل وبعد
- ✅ الهيكل النهائي يطابق الشجرة المعتمدة

**النتيجة المتوقعة:**
- `FINAL_RESTRUCTURE_REPORT.md` جاهز ومكتمل

---

## 📊 ملخص القائمة

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
BThwani Platform - TODO List Summary
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Phase 1 (Tasks 1-10):    التحليل والفحص
Phase 2 (Tasks 11-20):   إنشاء الهيكل المطلوب
Phase 3 (Tasks 21-30):   نقل العقود والماسترز
Phase 4 (Tasks 31-40):   تحديث المسارات والاستيراد
Phase 5 (Tasks 41-50):   تنظيف وأرشفة

Total Tasks:             50
Average Time/Task:       15-30 دقيقة
Total Estimated Time:    12-25 ساعة عمل فعلية

طريقة التنفيذ:
✅ تنفيذ مهمة واحدة
✅ التحقق من معايير التحقق
✅ انتظار موافقة المستخدم
✅ الانتقال للمهمة التالية

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## ⚠️ ملاحظات مهمة

1. **النقل بـ git mv:** جميع عمليات النقل يجب أن تتم بـ `git mv` للحفاظ على التاريخ
2. **عدم الحذف المباشر:** لا نحذف أي شيء نهائياً، فقط ننقل إلى legacy/ أو ToBeRemoved/
3. **التحقق بعد كل مهمة:** يجب التحقق من معايير التحقق قبل الانتقال للمهمة التالية
4. **الموافقة المطلوبة:** ننتظر موافقة المستخدم بعد كل مهمة
5. **الدقة 100%:** جميع الأرقام والمعايير يجب أن تكون دقيقة 100%

---

**Last Updated:** 2025-12-04 23:59:00 +0300  
**Status:** READY FOR EXECUTION  
**Accuracy:** 100% 🎯

