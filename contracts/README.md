# 📄 Contracts - Single Source of Truth (SSoT)

> **المجلد الرسمي للعقود والكاتالوجات الموحدة**

---

## 📁 هيكل المجلد

```
contracts/
├─ master/                          # العقد الرئيسي الموحد
│  └─ Master_OpenAPI.yaml          # SSoT لكل APIs
│
├─ services/                        # عقود الخدمات الفرعية
│  ├─ dsh.openapi.yaml             # Delivery & Shopping
│  ├─ wlt.openapi.yaml             # Wallet/Ledger
│  ├─ knz.openapi.yaml             # Marketplace
│  ├─ amn.openapi.yaml             # Safe Taxi
│  ├─ arb.openapi.yaml             # Escrow/Booking
│  ├─ snd.openapi.yaml             # Specialized Services
│  ├─ esf.openapi.yaml             # Blood Donation
│  ├─ mrf.openapi.yaml             # Lost & Found
│  ├─ kwd.openapi.yaml             # KoWADER Jobs
│  ├─ fin.openapi.yaml             # Finance (UFS)
│  ├─ hr.openapi.yaml              # HRMS
│  └─ integrations-n8n.openapi.yaml # n8n Integration
│
├─ ui/                              # كاتالوج الشاشات
│  └─ Master_SCREENS_CATALOG.csv   # كل الشاشات لكل الأسطح
│
├─ trace/                           # ربط التتبع
│  └─ Master_TRACEABILITY.csv      # Route ↔ Screen ↔ Service
│
└─ runtime/                         # متغيرات التشغيل
   └─ Master_RUNTIME_VARS_CATALOG.json # كتالوج Vars/Flags موحد
```

---

## 🎯 الغرض

| المجلد | الغرض | SSoT File |
|--------|-------|-----------|
| `master/` | العقد الرئيسي الوحيد لكل HTTP APIs | `Master_OpenAPI.yaml` |
| `services/` | عقود فرعية لكل خدمة (اختياري) | `<service>.openapi.yaml` |
| `ui/` | كاتالوج كل الشاشات في المنصة | `Master_SCREENS_CATALOG.csv` |
| `trace/` | ربط Routes ↔ Screens ↔ Services | `Master_TRACEABILITY.csv` |
| `runtime/` | كل Runtime Variables والـ Flags | `Master_RUNTIME_VARS_CATALOG.json` |

---

## ⚠️ قواعد مهمة

1. **لا توجد نسخ أخرى** - هذا هو المسار الوحيد للملفات SSoT
2. **لا تعديل يدوي** على `Master_*` إلا عبر سكربتات رسمية
3. **كل تغيير** يجب أن يمر عبر:
   - `pnpm run build:openapi`
   - `scripts/final-build-ssot-closeout.ps1`
4. **الملفات في `oas/`** ستُدمج هنا تدريجيًا

---

## 🔗 العلاقة مع المجلدات الأخرى

| المجلد | العلاقة |
|--------|---------|
| `oas/` | المصدر الحالي - سيُدمج في `contracts/` |
| `artifacts/final-build/` | النسخ المولّدة من هذه العقود |
| `dashboards/HUB_*` | نسخ خاصة بكل Dashboard |
| `registry/SSOT_INDEX.json` | الفهرس الرئيسي الذي يشير هنا |

---

## 📊 ملفات الكاتالوج

### Master_SCREENS_CATALOG.csv

```csv
screen_id,surface,service,endpoint,role,status
SCR-DSH-001,APP-USER,DSH,/api/dls/orders,customer,active
SCR-WLT-001,APP-USER,WLT,/api/wlt/balance,customer,active
...
```

### Master_TRACEABILITY.csv

```csv
operation_id,service,endpoint,method,screen_id,surface,status
createOrder,DSH,/api/dls/orders,POST,SCR-DSH-001,APP-USER,active
getBalance,WLT,/api/wlt/balance,GET,SCR-WLT-001,APP-USER,active
...
```

### Master_RUNTIME_VARS_CATALOG.json

```json
{
  "vars": [
    {
      "name": "VAR_DSH_ORDER_TIMEOUT_MS",
      "type": "number",
      "default": 30000,
      "service": "DSH",
      "description": "Order creation timeout in milliseconds"
    }
  ]
}
```

---

## 🚀 أوامر مفيدة

```powershell
# بناء OpenAPI
pnpm run build:openapi

# فحص Parity
pnpm run check:parity

# بناء SSoT كامل
pwsh -ExecutionPolicy Bypass -File .\scripts\final-build-ssot-closeout.ps1
```

---

> **آخر تحديث:** 2024-11-26  
> **المرجع:** `parity/VV01_IMPLEMENTATION_CHECKLIST.md`

