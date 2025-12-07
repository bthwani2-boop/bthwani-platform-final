# 📋 خطة تنفيذ Phase 4 - تحديث المسارات والاستيراد

**التاريخ:** 6 ديسمبر 2025  
**المصدر:** TODOLIST_FINAL_50_TASKS.md (Tasks 31-40)  
**الدقة المطلوبة:** 100%

---

## ✅ Phase 3 - الحالة النهائية

**Phase 3 مكتمل بدقة 100%** ✅

- ✅ جميع ملفات Master في `contracts/`
- ✅ جميع عقود الخدمات في `contracts/services/`
- ✅ جميع ملفات Registry في `registry/master/`
- ✅ النسخ المكررة تم نقلها إلى `ToBeRemoved/`
- ✅ المسارات الأساسية في scripts/ محدثة

---

## 🎯 Phase 4: تحديث المسارات والاستيراد (Tasks 31-40)

### Task 31: تحديث مسارات OpenAPI في package.json
**الحالة:** ⏳ جاهز للتنفيذ

**الإجراءات:**
- فحص `package.json` للتحقق من المسارات
- تحديث scripts المتعلقة بـ OpenAPI:
  - `oas:types`
  - `oas:lint:master`
  - `openapi:types`

**التحقق:**
- ✅ جميع المسارات تشير إلى `contracts/master/Master_OpenAPI.yaml`
- ✅ النصوص البرمجية تعمل بدون أخطاء

---

### Task 32: تحديث مسارات في orval.config.cjs
**الحالة:** ⏳ جاهز للتنفيذ

**الإجراءات:**
- فتح `config/orval.config.cjs` (أو `oas/orval.config.cjs`)
- تحديث المسارات للإشارة إلى `contracts/services/`

**التحقق:**
- ✅ جميع المسارات محدثة
- ✅ orval يعمل بدون أخطاء

---

### Task 33: تحديث مسارات الاستيراد في libs/
**الحالة:** ⏳ جاهز للتنفيذ

**الإجراءات:**
```powershell
# البحث عن استيرادات من oas/
Get-ChildItem -Path libs -Recurse -Filter "*.ts" -File | Select-String -Pattern "from.*oas/"
```

**التحقق:**
- ✅ تحديد جميع الاستيرادات من oas/
- ✅ تحديثها للإشارة إلى contracts/
- ✅ لا أخطاء TypeScript
- ✅ بناء ناجح

---

### Task 34: تحديث مسارات في guards/
**الحالة:** ⏳ جاهز للتنفيذ

**الإجراءات:**
```powershell
# البحث عن مسارات قديمة
Get-ChildItem -Path guards -Recurse -Filter "*.ts" -File | Select-String -Pattern "registry/master-ops/"
```

**التحقق:**
- ✅ تحديد جميع المسارات القديمة
- ✅ تحديثها للإشارة إلى contracts/
- ✅ guards تعمل بدون أخطاء

---

### Task 35: تحديث مسارات في scripts/
**الحالة:** ⏳ جزئي (بعض الملفات محدثة)

**الإجراءات:**
```powershell
# البحث عن مسارات قديمة
Get-ChildItem -Path scripts -Recurse -Filter "*.ps1" -File | Select-String -Pattern "registry/master-ops/"
Get-ChildItem -Path scripts -Recurse -Filter "*.ts" -File | Select-String -Pattern "registry/master-ops/"
```

**الملفات المتبقية:**
- ⚠️ scripts/WAVE2_COMPLETE_DEEP_EXECUTION.ps1
- ⚠️ scripts/WAVE2_EXECUTION_SCRIPT.ps1
- ⚠️ scripts/enrich/README.md (محدث جزئياً)
- ⚠️ scripts/enrich/deduplicate-screens-catalog.ts (محدث جزئياً)

**التحقق:**
- ✅ تحديد جميع المسارات القديمة
- ✅ تحديثها للإشارة إلى contracts/
- ✅ scripts تعمل بدون أخطاء

---

### Task 36: تحديث مسارات في docs/
**الحالة:** ⏳ جاهز للتنفيذ

**الإجراءات:**
```powershell
# البحث عن مسارات قديمة في markdown
Get-ChildItem -Path docs -Recurse -Filter "*.md" -File | Select-String -Pattern "oas/Master_OpenAPI"
```

**التحقق:**
- ✅ تحديد جميع الإشارات القديمة
- ✅ تحديثها للإشارة إلى contracts/
- ✅ التوثيق متسق

---

### Task 37: اختبار بناء TypeScript بعد التحديثات
**الحالة:** ⏳ جاهز للتنفيذ

**الإجراءات:**
```bash
pnpm install
pnpm build
```

**التحقق:**
- ✅ pnpm install ينجح
- ✅ لا أخطاء TypeScript
- ✅ pnpm build ينجح
- ✅ dist/ تحتوي على الملفات المبنية

---

### Task 38: اختبار توليد OpenAPI بعد التحديثات
**الحالة:** ⏳ جاهز للتنفيذ

**الإجراءات:**
```bash
pnpm oas:types
pnpm oas:clients
```

**التحقق:**
- ✅ pnpm oas:types ينجح
- ✅ master-openapi.ts محدث
- ✅ pnpm oas:clients ينجح
- ✅ جميع clients محدثة

---

### Task 39: اختبار guards بعد التحديثات
**الحالة:** ⏳ جاهز للتنفيذ

**الإجراءات:**
```bash
pnpm guards:run
```

**التحقق:**
- ✅ جميع guards تعمل بدون أخطاء
- ✅ النتائج مماثلة لما قبل التحديثات
- ✅ لا مسارات مكسورة

---

### Task 40: إنشاء تقرير تحديث المسارات
**الحالة:** ⏳ جاهز للتنفيذ

**الإجراءات:**
- إنشاء ملف `PATHS_UPDATE_PHASE4.md`
- توثيق جميع التحديثات

**التحقق:**
- ✅ تقرير يحتوي على قائمة بجميع الملفات المحدثة
- ✅ المسارات قبل وبعد
- ✅ تأكيد نجاح البناء والاختبارات

---

## 📊 خطة التنفيذ

### Batch 1: تحديث package.json و orval.config.cjs
1. تحديث package.json
2. تحديث orval.config.cjs
3. اختبار البناء

### Batch 2: تحديث scripts/ و guards/
1. تحديث scripts/ المتبقية
2. تحديث guards/
3. اختبار scripts

### Batch 3: تحديث libs/ و docs/
1. تحديث libs/
2. تحديث docs/
3. اختبار البناء

### Batch 4: الاختبارات النهائية
1. اختبار البناء
2. اختبار OpenAPI generation
3. اختبار guards
4. إنشاء التقرير

---

**الحالة:** جاهز للتنفيذ  
**التاريخ:** 6 ديسمبر 2025

