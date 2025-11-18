# مزامنة GUARDS_INVENTORY.csv من GUARDS_REGISTRY.json

**تاريخ الإنشاء:** 2025-01-XX  
**الحالة:** دليل لمزامنة الحراس  
**الهدف:** إضافة جميع الحراس من Registry إلى Inventory

---

## 📋 المشكلة

حراس حكام اكتشفت أن هناك **230+ حارس** في `GUARDS_REGISTRY.json` غير موجودة في `GUARDS_INVENTORY.csv`.

---

## 🔧 الحل

### الطريقة 1: إضافة يدوية (للمراجعة)

1. شغّل `npm run guards:registry` لرؤية قائمة الحراس المفقودة
2. أضف كل حارس يدوياً إلى `GUARDS_INVENTORY.csv`

### الطريقة 2: إضافة تلقائية (مخطط)

إنشاء سكربت يقرأ من Registry ويضيف تلقائياً:

```typescript
// scripts/guards/sync_inventory_from_registry.ts
// TODO: إنشاء سكربت لمزامنة تلقائية
```

---

## 📝 الحراس المفقودة (230+)

من نتائج حراس حكام، الحراس التالية مفقودة من Inventory:

- G-PROVIDER-FAILOVER
- G-HEALTH-DEPS-BEFORE-ENABLE
- G-RATE-LIMIT-PROVIDER
- G-BILLING-RECON
- G-ROLE-TTL
- G-ACCESS-RECERT-QUARTERLY
- G-POLICY-AS-CODE
- G-BUILD-STRUCTURE-PLATFORM
- G-BUILD-STRUCTURE-SOURCEKIT
- G-SOURCE-CORRECTNESS
- G-NEXT-STEPS-ORCHESTRATOR
- G-AUTO-GUIDANCE
- G-SIMULATE-RUN
- G-BUILD-STEP-ENFORCER
- G-INVENTORY-EXHAUSTIVE
- G-MICRO-DETAIL-ASSURANCE
- G-DSH-SLA-PRICING
- G-ESF-STRICT-MATCH
- G-KNZ-FEES-POLICY
- G-KWD-LIFECYCLE
- G-AMN-SAFETY
- G-SND-CLOSE-PROOF
- G-MRF-PRIVACY
- ... و 200+ حارس آخر

---

## ✅ الإجراء الموصى به

1. **الآن:** إصلاح المشكلة القابلة للإصلاح التلقائي (G-BAR-A11Y status)
2. **لاحقاً:** إنشاء سكربت لمزامنة تلقائية من Registry إلى Inventory
3. **بعد المزامنة:** تشغيل حراس حكام مرة أخرى للتحقق

---

**آخر تحديث:** 2025-01-XX

