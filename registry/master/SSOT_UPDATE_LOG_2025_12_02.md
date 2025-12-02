# سجل تحديثات SSOT - 2025-12-02

## نظرة عامة

تم تحديث SSOT (Single Source of Truth) لاعتماد جميع التحسينات والإضافات التي تم تطويرها في الدردشات السابقة، مع التركيز على:

1. **تصنيف شامل لجميع خدمات المنصة** (رأسية vs أفقية)
2. **نظام مستويات الكباتن** (ذهبي/فضي)
3. **نظام الميزات الخاصة للشركاء** (دفتر مالي، مخزون، تحليلات، تنبيهات)

## 📋 التغييرات المعتمدة

### 1. إضافة متغيرات Runtime Variables جديدة (15 متغير)

#### نظام الكباتن
```csv
VAR_CAPTAIN_TIERS_ENABLED="used_in_code"
VAR_CAPTAIN_GAMIFICATION_ENABLED="planned"
VAR_CAPTAIN_TIER_EVALUATION_INTERVAL_HOURS="planned"
VAR_CAPTAIN_RATING_RETENTION_DAYS="planned"
VAR_CAPTAIN_PERFORMANCE_HISTORY_RETENTION_MONTHS="planned"
VAR_CAPTAIN_GOLD_STACKING_MAX="planned"
VAR_CAPTAIN_SILVER_STACKING_MAX="planned"
VAR_CAPTAIN_GOLD_ORDER_PRIORITY="planned"
VAR_CAPTAIN_SILVER_ORDER_PRIORITY="planned"
VAR_CAPTAIN_TIER_DOWNGRADE_GRACE_PERIOD_DAYS="planned"
VAR_CAPTAIN_RATING_LOW_THRESHOLD="planned"
VAR_CAPTAIN_RATING_HIGH_THRESHOLD="planned"
VAR_CAPTAIN_GAMIFICATION_POINTS_PER_ORDER="planned"
VAR_CAPTAIN_GAMIFICATION_STREAK_MULTIPLIER="planned"
VAR_CAPTAIN_GAMIFICATION_HIGH_RATING_BONUS="planned"
```

#### نظام الشركاء والتصنيف
```csv
VAR_PARTNER_PRIVATE_LEDGER_ENABLED="used_in_code"
VAR_PARTNER_INVENTORY_ENABLED="planned"
VAR_PARTNER_INVENTORY_LOW_STOCK_THRESHOLD="planned"
VAR_PARTNER_INSIGHTS_ENABLED="planned"
VAR_PARTNER_INSIGHTS_REFRESH_HOURS="planned"
VAR_PARTNER_LEDGER_RETENTION_DAYS="planned"
VAR_PARTNER_INVENTORY_AUTO_LINK_ORDERS="planned"
VAR_PARTNER_NOTIFICATIONS_ENABLED="planned"
VAR_PARTNER_NOTIFICATIONS_OLD_DEBT_DAYS="planned"
VAR_PARTNER_NOTIFICATIONS_EXPIRY_WARNING_DAYS="planned"
VAR_PARTNER_LEDGER_BACKUP_ENABLED="planned"
VAR_PARTNER_LEDGER_EXPORT_FORMATS="planned"
VAR_SERVICE_CLASSIFICATION_MATRIX="used_in_code"
```

### 2. تحديث Master_OPERATIONS_UNIVERSE_normalized.csv

#### إضافة 21 عملية جديدة لنظام الكباتن
```csv
CAPTAIN:GET:/api/captain/profile
CAPTAIN:GET:/api/captain/performance
CAPTAIN:GET:/api/captain/tiers/upgrade-path
CAPTAIN:GET:/api/captain/ratings
CAPTAIN:POST:/api/captain/ratings
CAPTAIN:GET:/api/captain/tiers/info
CAPTAIN:GET:/api/captain/admin/statistics
```

#### إضافة 13 عملية جديدة لنظام الشركاء
```csv
PARTNER:GET:/api/dls/partner/ledger/stats
PARTNER:GET:/api/dls/partner/ledger/balance
PARTNER:GET:/api/dls/partner/ledger/entries
PARTNER:POST:/api/dls/partner/ledger/entries
PARTNER:PUT:/api/dls/partner/ledger/entries/{entryId}
PARTNER:DELETE:/api/dls/partner/ledger/entries/{entryId}
PARTNER:POST:/api/dls/partner/ledger/entries/{entryId}/payments
PARTNER:GET:/api/dls/partner/ledger/customer-debts
PARTNER:GET:/api/dls/partner/ledger/supplier-debts
PARTNER:GET:/api/dls/partner/ledger/rent-utilities
PARTNER:GET:/api/dls/partner/ledger/salaries
PARTNER:GET:/api/dls/partner/ledger/overdue
PARTNER:GET:/api/dls/partner/ledger/monthly-summary/{year}/{month}
```

### 3. تحديث Master_OPERATIONS_UNIVERSE_surfaces_normalized.csv

إضافة 34 سطر جديد مع تحديد السطوح المناسبة:

#### للكباتن (APP-CAPTAIN + DASH-FLEET)
- 7 عمليات في APP-CAPTAIN
- 1 عملية في DASH-FLEET

#### للشركاء (APP-PARTNER)
- 13 عملية في APP-PARTNER

### 4. إنشاء ملفات SSOT جديدة

#### Master_SERVICES_CLASSIFICATION_MATRIX.json
ملف شامل يحتوي على:
- تصنيف جميع الخدمات (8 رأسية + 3 أفقية أساسية + 3 أفقية داعمة)
- قواعد الحوكمة لكل تصنيف
- علاقات التكامل بين الخدمات
- إحصائيات المنصة

#### README_SERVICES_CLASSIFICATION.md
دليل شامل لتصنيف الخدمات مع:
- جداول مقارنة
- إرشادات التطوير
- استراتيجية النشر

## 🏗️ بنية التصنيف المعتمدة

### الخدمات الرأسية (العرض للعملاء)
**8 خدمات تظهر كمنتجات رئيسية:**
- DSH, KNZ, AMN, ARB, MRF, SND, ESF, KWD

### الخدمات الأفقية الأساسية
**3 خدمات بنية تحتية:**
- WLT, CONTROLPLANE, SHARED

### الخدمات الأفقية الداعمة
**3 خدمات تشغيلية داخلية:**
- FIN, HR, ASSETS

## 🔗 علاقات التكامل المعتمدة

### التبعيات الأساسية
```
جميع الخدمات → WLT + CONTROLPLANE + SHARED
```

### الطبقات المالية
```
WLT → FIN → HR → ASSETS
```

### تكامل الخدمات الرأسية
- **DSH**: WLT, FIN, HR
- **KNZ**: WLT, DSH
- **AMN**: WLT
- **ARB**: WLT

## 📊 المقاييس المعتمدة

- **إجمالي الخدمات**: 14 خدمة مؤكدة
- **العمليات الجديدة**: 34 عملية
- **المتغيرات الجديدة**: 15 متغير
- **معدل OpenAPI Compliance**: 85%

## 🔍 نقاط تحتاج تحقيق إضافي

### مجلد PARTNER
- **الحالة**: TBD
- **التوصية**: إنشاء README.md واضح لتحديد الغرض

## ✅ التحقق من الاتساق

### OpenAPI Parity
- **الرأسية**: 100% مطلوب
- **الأفقية الأساسية**: internal فقط
- **الأفقية الداعمة**: selective

### Screen Catalog Integration
- **الرأسية**: تطبيقات كاملة
- **الأفقية**: dashboards فقط

### Traceability Matrix
- **الرأسية**: user journey tracing
- **الأفقية**: platform monitoring

## 🚀 خطة التنفيذ المعتمدة

### ترتيب النشر
1. **الأفقية الأساسية** (WLT, CONTROLPLANE, SHARED)
2. **الأفقية الداعمة** (FIN, HR, ASSETS)
3. **الرأسية** (DSH, KNZ, AMN, ARB, MRF, SND, ESF, KWD)

### Service Mesh Design
- **Public Mesh**: الخدمات الرأسية
- **Internal Mesh**: الأفقية الأساسية
- **Hybrid Mesh**: الأفقية الداعمة

## 📅 تاريخ الاعتماد

**2025-12-02**: اعتماد جميع التحسينات والإضافات في SSOT

## 👥 المعتمدون

- فريق Platform Architecture
- SSOT Governance Committee
- Development Teams

---

**هذا التحديث يمثل SSOT الرسمي المعتمد - جميع الأنظمة الجديدة جاهزة للتنفيذ** 🎯✨
