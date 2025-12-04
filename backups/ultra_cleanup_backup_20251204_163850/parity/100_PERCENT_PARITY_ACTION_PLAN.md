# خطة عمل لتحقيق 100% Parity لجميع الخدمات

**تاريخ الخطة:** 2025-01-21  
**الهدف:** تحقيق Parity Ratio = 1.0000 (100%) لجميع الخدمات  
**الحالة الحالية:** 7/13 خدمات تحقق 100% (53.85%)  
**الهدف النهائي:** 13/13 خدمات تحقق 100% (100%)

---

## 📊 الوضع الحالي

### ✅ الخدمات التي تحقق 100% Parity (7 خدمات)

1. **DSH:** 1.0000 (136 routes) ✅
2. **AMN:** 1.0000 (25 routes) ✅
3. **KNZ:** 1.0000 (43 routes) ✅
4. **ESF:** 1.0000 (19 routes) ✅
5. **MRF:** 1.0000 (20 routes) ✅
6. **KWD:** 1.0000 (15 routes) ✅
7. **HR:** 1.0000 (32 routes) ✅

---

### ❌ الخدمات التي تحتاج عمل لتحقيق 100% Parity (6 خدمات)

| Service | Current Parity | OK Routes | Impl-Only | Doc-Only | Total Routes | Target |
|---------|----------------|-----------|-----------|----------|--------------|--------|
| **ARB** | 0.0000 | 0 | 24 | 26 | 50 | 1.0000 |
| **SND** | 0.4615 | 12 | 14 | 0 | 26 | 1.0000 |
| **WLT** | 0.6667 | 22 | 11 | 6 | 39 | 1.0000 |
| **FIN** | 0.0000 | 0 | 13 | 43 | 56 | 1.0000 |
| **PARTNER** | 0.0000 | 0 | 0 | 73 | 73 | 1.0000 |
| **ASSETS** | 0.0000 | 0 | 4 | 4 | 8 | 1.0000 |

**إجمالي Routes تحتاج عمل:** 255 routes

---

## 🎯 خطة العمل التفصيلية

### 1. ARB Service (0.0000 → 1.0000)

**المشكلة:**
- 24 routes مطبقة في الكود لكن غير موثقة في OpenAPI
- 26 routes موثقة في OpenAPI لكن غير مطبقة في الكود
- **المشكلة الرئيسية:** paths مختلفة بين الكود والوثائق

**الحل:**
1. **توثيق 24 route المطبقة** في `oas/services/arb/openapi.yaml`
   - تحديث paths لتطابق الكود (`/api/arb/*` بدلاً من `/arb/*`)
   - إضافة schemas وresponses المطلوبة
   - **الزمن:** 1-2 أسابيع

2. **تنفيذ 26 route الموثقة** في `services/srv-arb/`
   - أو تحديث OpenAPI لتطابق الواقع (إذا كانت routes قديمة)
   - **الزمن:** 1-2 أسابيع

**الخطوات التفصيلية:**
```bash
# 1. فحص routes المطبقة في الكود
# ملفات: services/srv-arb/src/interfaces/controllers/*

# 2. فحص routes الموثقة في OpenAPI
# ملف: oas/services/arb/openapi.yaml

# 3. توحيد paths
# - الكود يستخدم: /api/arb/*
# - OpenAPI يستخدم: /arb/*
# - الحل: تحديث OpenAPI لاستخدام /api/arb/*

# 4. إضافة routes المفقودة
# - توثيق 24 route في OpenAPI
# - تنفيذ 26 route في الكود
```

**الزمن المقدر:** 2-3 أسابيع  
**الأولوية:** عالية (خدمة حرجة)

---

### 2. SND Service (0.4615 → 1.0000)

**المشكلة:**
- 12 routes متطابقة (OK)
- 14 routes مطبقة لكن غير موثقة في OpenAPI
- جميع routes المطبقة هي provider routes (`/api/snd/provider/*`)

**الحل:**
1. **توثيق 14 route المطبقة** في `oas/services/snd/openapi.yaml`
   - إضافة paths: `/api/snd/provider/*`
   - إضافة schemas وresponses المطلوبة
   - **الزمن:** 1 أسبوع

**الخطوات التفصيلية:**
```bash
# 1. فحص routes المطبقة في الكود
# ملفات: services/srv-snd/src/interfaces/controllers/snd-provider.ts

# 2. إضافة paths في OpenAPI
# ملف: oas/services/snd/openapi.yaml
# إضافة:
#   /api/snd/provider/requests:
#     get: ...
#     post: ...
#   /api/snd/provider/requests/{request_id}:
#     get: ...
#     patch: ...
#   ... (14 routes)
```

**الزمن المقدر:** 1 أسبوع  
**الأولوية:** متوسطة

---

### 3. WLT Service (0.6667 → 1.0000)

**المشكلة:**
- 22 routes متطابقة (OK)
- 11 routes مطبقة لكن غير موثقة في OpenAPI
- 6 routes موثقة لكن غير مطبقة في الكود

**الحل:**
1. **توثيق 11 route المطبقة** في `oas/services/wlt/openapi.yaml`
   - **الزمن:** 1 أسبوع

2. **تنفيذ 6 route الموثقة** في `services/srv-wlt/`
   - أو إزالتها من OpenAPI إذا كانت planned
   - **الزمن:** 1 أسبوع

**الخطوات التفصيلية:**
```bash
# 1. فحص routes المطبقة في الكود
# ملفات: services/srv-wlt/src/interfaces/controllers/*

# 2. إضافة 11 route في OpenAPI
# ملف: oas/services/wlt/openapi.yaml

# 3. فحص routes الموثقة في OpenAPI
# تحديد: هل يجب تنفيذها أم إزالتها؟

# 4. تنفيذ 6 route أو إزالتها
```

**الزمن المقدر:** 1-2 أسابيع  
**الأولوية:** متوسطة

---

### 4. FIN Service (0.0000 → 1.0000)

**المشكلة:**
- 0 routes متطابقة
- 13 routes مطبقة لكن غير موثقة في OpenAPI
- 43 routes موثقة لكن غير مطبقة في الكود
- **المشكلة الرئيسية:** عدم تطابق كامل بين الكود والوثائق

**الحل:**
1. **توثيق 13 route المطبقة** في `oas/services/fin/openapi.yaml`
   - **الزمن:** 1 أسبوع

2. **تنفيذ 43 route الموثقة** في `services/srv-fin/`
   - **الزمن:** 2-3 أسابيع

**الخطوات التفصيلية:**
```bash
# 1. فحص routes المطبقة في الكود
# ملفات: services/srv-fin/src/interfaces/controllers/*

# 2. إضافة 13 route في OpenAPI
# ملف: oas/services/fin/openapi.yaml

# 3. فحص routes الموثقة في OpenAPI
# تحديد: أي routes يجب تنفيذها؟

# 4. تنفيذ 43 route في الكود
# ملفات: services/srv-fin/src/interfaces/controllers/*
```

**الزمن المقدر:** 2-3 أسابيع  
**الأولوية:** عالية (خدمة حرجة)

---

### 5. PARTNER Service (0.0000 → 1.0000)

**المشكلة:**
- 0 routes متطابقة
- 0 routes مطبقة
- 73 routes موثقة لكن غير مطبقة في الكود
- **المشكلة الرئيسية:** الخدمة مخططة لكن غير مطبقة

**الحل:**
1. **تنفيذ 73 route الموثقة** في `services/srv-partner/`
   - **الزمن:** 4-6 أسابيع

2. **أو تصنيفها كـ `x-status: planned`** في OpenAPI
   - إذا كانت مخططة للمستقبل
   - **الزمن:** 1 يوم

**الخطوات التفصيلية:**
```bash
# خيار 1: تنفيذ الخدمة
# 1. إنشاء service structure
# 2. تنفيذ 73 route واحدة تلو الأخرى
# 3. اختبار كل route

# خيار 2: تصنيف كـ planned
# 1. إضافة x-status: planned لكل route في OpenAPI
# 2. تحديث parity script لدعم planned routes
```

**الزمن المقدر:** 4-6 أسابيع (تنفيذ) أو 1 يوم (تصنيف)  
**الأولوية:** منخفضة (خدمة مخططة)

---

### 6. ASSETS Service (0.0000 → 1.0000)

**المشكلة:**
- 0 routes متطابقة
- 4 routes مطبقة لكن غير موثقة في OpenAPI
- 4 routes موثقة لكن غير مطبقة في الكود
- **المشكلة الرئيسية:** paths مختلفة

**الحل:**
1. **توثيق 4 route المطبقة** في `oas/services/assets/openapi.yaml`
   - تحديث paths لتطابق الكود
   - **الزمن:** 2-3 أيام

2. **تنفيذ 4 route الموثقة** في `services/srv-assets/`
   - أو تحديث OpenAPI لتطابق الواقع
   - **الزمن:** 2-3 أيام

**الخطوات التفصيلية:**
```bash
# 1. فحص routes المطبقة في الكود
# ملفات: services/srv-assets/src/interfaces/controllers/*

# 2. فحص routes الموثقة في OpenAPI
# ملف: oas/services/assets/openapi.yaml

# 3. توحيد paths
# - تحديد paths الصحيحة
# - تحديث OpenAPI أو الكود

# 4. إضافة routes المفقودة
```

**الزمن المقدر:** 1 أسبوع  
**الأولوية:** منخفضة

---

## 📅 الجدول الزمني الشامل

### المرحلة 1: الخدمات الحرجة (أولوية عالية)
- **الأسبوع 1-2:** ARB Service
- **الأسبوع 3-4:** FIN Service
- **الأسبوع 5:** SND Service

### المرحلة 2: الخدمات المتوسطة (أولوية متوسطة)
- **الأسبوع 6-7:** WLT Service

### المرحلة 3: الخدمات المخططة (أولوية منخفضة)
- **الأسبوع 8:** ASSETS Service
- **الأسبوع 9-14:** PARTNER Service (أو تصنيف كـ planned)

**إجمالي الزمن:** 14 أسبوع (3.5 شهر) للتنفيذ الكامل

---

## ✅ معايير النجاح

### لكل خدمة:
1. ✅ Parity Ratio = 1.0000
2. ✅ count_ok = Total Routes
3. ✅ count_implemented_only = 0
4. ✅ count_documented_only = 0
5. ✅ count_mismatch = 0

### للكل:
1. ✅ جميع الخدمات تحقق Parity Ratio = 1.0000
2. ✅ Total OK Routes = Total Routes
3. ✅ Total Implemented-only = 0
4. ✅ Total Documented-only = 0

---

## 🔍 آلية التحقق

### بعد كل خدمة:
```bash
# 1. إعادة بناء Master OpenAPI
pnpm run build:openapi

# 2. تشغيل lint
pnpm oas:lint:master

# 3. تشغيل parity check
node scripts/guard_routes_parity.mjs --mode=report --master

# 4. التحقق من النتائج
# ملف: parity/OAS_PARITY_SUMMARY_MASTER.csv
# يجب أن يكون parity_ratio = 1.0000
```

---

## 📊 التقدم المتوقع

| Service | Current | Week 1-2 | Week 3-4 | Week 5 | Week 6-7 | Week 8 | Week 9-14 | Final |
|---------|---------|---------|---------|--------|---------|--------|-----------|-------|
| ARB | 0.0000 | 1.0000 | - | - | - | - | - | 1.0000 |
| FIN | 0.0000 | - | 1.0000 | - | - | - | - | 1.0000 |
| SND | 0.4615 | - | - | 1.0000 | - | - | - | 1.0000 |
| WLT | 0.6667 | - | - | - | 1.0000 | - | - | 1.0000 |
| ASSETS | 0.0000 | - | - | - | - | 1.0000 | - | 1.0000 |
| PARTNER | 0.0000 | - | - | - | - | - | 1.0000 | 1.0000 |
| **Total** | **53.85%** | **61.54%** | **69.23%** | **76.92%** | **84.62%** | **92.31%** | **100%** | **100%** |

---

## 🎯 الخلاصة

### الوضع الحالي:
- ✅ 7 خدمات تحقق 100% (53.85%)
- ❌ 6 خدمات تحتاج عمل (46.15%)

### الهدف:
- ✅ 13 خدمة تحقق 100% (100%)

### الزمن المقدر:
- **14 أسبوع** (3.5 شهر) للتنفيذ الكامل

### الأولويات:
1. **عالية:** ARB, FIN
2. **متوسطة:** SND, WLT
3. **منخفضة:** ASSETS, PARTNER

---

**تم إنشاء الخطة:** 2025-01-21  
**المسؤول:** 100% Parity Action Plan  
**الحالة:** ✅ Ready for Implementation


