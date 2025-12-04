# حالة Parity الأساسية - OpenAPI Bridge v2

**تاريخ الإنشاء:** 2025-11-20  
**النسخة:** Baseline v1.0  
**الحالة:** نقطة البداية قبل تطبيق Wave-0

---

## معلومات Master OpenAPI

### موقع Master الحالي

- **المسار الكامل:** `oas/master/Master_OpenAPI.yaml`
- **الإصدار الحالي:** `0.0.0-seed`
- **العنوان:** BThwani — Master API
- **الوصف:** Aggregated OpenAPI skeleton built from per-service specifications

### Servers المعرّفة

- **Dev:** `https://api-dev.bthwani.com`
- **Stage:** `https://api-stage.bthwani.com`
- **Prod:** `https://api.bthwani.com`

---

## قائمة ملفات الخدمات

جميع ملفات OpenAPI للخدمات موجودة في `oas/services/<service-code>/openapi.yaml`:

| Service Code | المسار | الحالة |
|-------------|--------|--------|
| **DSH** | `oas/services/dsh/openapi.yaml` | موجود |
| **AMN** | `oas/services/amn/openapi.yaml` | موجود |
| **ARB** | `oas/services/arb/openapi.yaml` | موجود |
| **KNZ** | `oas/services/knz/openapi.yaml` | موجود |
| **ESF** | `oas/services/esf/openapi.yaml` | موجود |
| **SND** | `oas/services/snd/openapi.yaml` | موجود |
| **MRF** | `oas/services/mrf/openapi.yaml` | موجود |
| **KWD** | `oas/services/kwd/openapi.yaml` | موجود |
| **WLT** | `oas/services/wlt/openapi.yaml` | موجود |
| **FIN** | `oas/services/fin/openapi.yaml` | موجود |
| **HR** | `oas/services/hr/openapi.yaml` | موجود |
| **Partner** | `oas/services/partner/openapi.yaml` | موجود |
| **Assets** | `oas/services/assets/openapi.yaml` | موجود |

### ملاحظات

- جميع الخدمات الـ 13 موجودة في `x-built-from` في Master
- Master يُبنى من خلال `scripts/build-master-openapi.js`

---

## الخدمات التي SSoT لها مقفول مسبقًا

### Priority-B (Parity شبه مكتملة)

الخدمات التالية لها SSoT مقفول مسبقًا، لكن Parity قد تكون ناقصة:

1. **KWD** (Kuwait Dispatch)
   - SSoT: مقفول
   - Parity: قد تكون ناقصة - تحتاج مراجعة

2. **MRF** (Morph API)
   - SSoT: مقفول
   - Parity: قد تكون ناقصة - تحتاج مراجعة

3. **KNZ** (Kanz API)
   - SSoT: مقفول
   - Parity: قد تكون ناقصة - تحتاج مراجعة

4. **ESF** (E-Shelf API)
   - SSoT: مقفول
   - Parity: قد تكون ناقصة - تحتاج مراجعة

5. **AMN** (Amenities API)
   - SSoT: مقفول
   - Parity: قد تكون ناقصة - تحتاج مراجعة

### Priority-A (حرجة وParity ضعيف)

1. **DSH v2.2** (Dispatch Service)
   - SSoT: مقفول مسبقًا
   - Parity: **ناقصة بشكل واضح**
   - ملاحظات:
     * يوجد 43 endpoint `implemented_only` (منها مجموعة Thwani + Heatmap + Jobs)
     * يوجد 65 endpoint `documented_only`
     * parity_ratio الحالي: ~0.24 (24%)
   - يحتاج: عمل ثقيل لإصلاح Parity

---

## الأدوات المتوفرة

### في package.json

| الأداة | الاسم | الإصدار | السكربت الحالي |
|--------|-------|---------|----------------|
| **openapi-typescript** | `openapi-typescript` | `^6.7.4` | `openapi:types` |
| **orval** | `orval` | `^7.3.4` | `openapi:clients` |
| **spectral-cli** | `@stoplight/spectral-cli` | `^6.15.0` | `contracts` |

### السكربتات الحالية

- `build:openapi`: بناء Master من الخدمات
- `check:openapi`: التحقق من تحديث Master
- `contracts`: بناء + lint باستخدام spectral
- `openapi:types`: توليد TypeScript types
- `openapi:clients`: توليد API clients
- `openapi:all`: توليد types و clients معًا

---

## بنية المستودع

```
bthwani-platform/
├── oas/
│   ├── master/
│   │   └── Master_OpenAPI.yaml          ← Master الحالي
│   ├── services/
│   │   ├── dsh/openapi.yaml
│   │   ├── amn/openapi.yaml
│   │   ├── arb/openapi.yaml
│   │   ├── knz/openapi.yaml
│   │   ├── esf/openapi.yaml
│   │   ├── snd/openapi.yaml
│   │   ├── mrf/openapi.yaml
│   │   ├── kwd/openapi.yaml
│   │   ├── wlt/openapi.yaml
│   │   ├── fin/openapi.yaml
│   │   ├── hr/openapi.yaml
│   │   ├── partner/openapi.yaml
│   │   └── assets/openapi.yaml
│   ├── orval.config.cjs                 ← إعدادات orval
│   └── README.md
├── scripts/
│   ├── build-master-openapi.js          ← سكربت بناء Master
│   └── guard_routes_parity.mjs          ← حارس Parity
├── libs/shared/
│   ├── api-types/                       ← Types المولدة
│   ├── api-clients/                     ← Clients المولدة
│   └── http-core/                       ← HTTP client موحد
└── parity/                              ← مجلد جديد للتوثيق
    └── PARITY_STATE_BASELINE.md         ← هذا الملف
```

---

## الخطوات القادمة (Wave-0)

1. ✅ إنشاء فرع عمل: `bthwani/20251120-OAS-BRIDGE`
2. ✅ توثيق حالة العقود (هذا الملف)
3. ⏳ ضبط الأدوات في package.json (إضافة سكربتات oas:*)
4. ⏳ توحيد مسار Master (إنشاء oas/Master_OpenAPI.yaml)

---

## ملاحظات إضافية

- Master الحالي موجود في `oas/master/Master_OpenAPI.yaml`
- سكربت البناء موجود: `scripts/build-master-openapi.js`
- حارس Parity موجود: `scripts/guard_routes_parity.mjs`
- جميع الأدوات المطلوبة موجودة في package.json
- الخطة: استخدام `oas/Master_OpenAPI.yaml` كـ canonical path مستقبلًا

---

**آخر تحديث:** 2025-11-20  
**المسؤول:** Wave-0 - OpenAPI Bridge v2

