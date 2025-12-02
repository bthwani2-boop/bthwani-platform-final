# تصنيف خدمات المنصة - Single Source of Truth (SSOT)

## نظرة عامة

هذا الملف يمثل **SSOT الرسمي** لتصنيف جميع خدمات المنصة في بثواني، مع التمييز الواضح بين:

- **الخدمات الرأسية (Vertical)**: تظهر كمنتجات رئيسية للعملاء
- **الخدمات الأفقية الأساسية (Core Platform)**: بنية تحتية تدعم جميع الخدمات
- **الخدمات الأفقية الداعمة (Support Ops)**: خدمات داخلية للعمليات والحوكمة

## 🏗️ مصفوفة التصنيف

### الخدمات الرأسية - العرض للعملاء (8 خدمات)

| الرمز | الاسم | السطوح | الوصف |
|-------|-------|---------|--------|
| **DSH** | Delivery & Shopping | APP-USER, APP-PARTNER, APP-CAPTAIN, web, DASH-OPS, DASH-FLEET | خدمة التوصيل والتسوق الرئيسية |
| **KNZ** | Marketplace | APP-USER, web, partner-portal, DASH-ADMIN | منصة marketplace للإعلانات |
| **AMN** | Passenger Transport | APP-USER, APP-CAPTAIN, DASH-FLEET | خدمة نقل الركاب |
| **ARB** | Bookings | APP-USER, web, DASH-CRM | خدمة الحجوزات والحجز المسبق |
| **MRF** | Express Delivery | APP-USER, web | التوصيل السريع |
| **SND** | Shipping | APP-USER, web | خدمة الشحن واللوجستيات |
| **ESF** | Blood Donation | APP-USER, web | خدمة التبرع بالدم الطارئ |
| **KWD** | Job Marketplace | partner-portal | منصة الوظائف |

### الخدمات الأفقية الأساسية (3 خدمات)

| الرمز | الاسم | السطوح | الوصف |
|-------|-------|---------|--------|
| **WLT** | Wallet & Ledger | DASH-FINANCE, DASH-SSOT, internal | البنية التحتية المالية الأساسية |
| **CONTROLPLANE** | Control Plane | DASH-SSOT, internal | إدارة الإعدادات والسياسات |
| **SHARED** | Shared Infrastructure | internal | مكتبة مشتركة وevent-driven architecture |

### الخدمات الأفقية الداعمة (3 خدمات)

| الرمز | الاسم | السطوح | الوصف |
|-------|-------|---------|--------|
| **FIN** | Financial Engine | DASH-FINANCE, DASH-SSOT, internal | المحاسبة والحوكمة المالية |
| **HR** | Human Resources | DASH-HR, internal | إدارة الموارد البشرية |
| **ASSETS** | Fixed Assets | DASH-HR, internal | إدارة الأصول الثابتة |

## 📊 إحصائيات المنصة

- **إجمالي الخدمات**: 14 خدمة مؤكدة + 1 تحتاج تحقيق
- **الخدمات الرأسية**: 8 خدمات (57%)
- **الخدمات الأفقية**: 6 خدمات (43%)
- **إجمالي endpoints**: 228+ API endpoint
- **معدل OpenAPI Compliance**: 85%

## 🔗 علاقات التكامل

### التبعيات الأساسية
```
جميع الخدمات ← WLT, CONTROLPLANE, SHARED
```

### الطبقات المالية
```
WLT (Core) ← FIN (Accounting) ← HR (Payroll) ← ASSETS (Depreciation)
```

### تكامل الخدمات الرأسية
- **DSH**: WLT (payments), FIN (settlements), HR (captain management)
- **KNZ**: WLT (payments), DSH (delivery)
- **AMN**: WLT (payments)
- **ARB**: WLT (holds/payments)

## 📋 متطلبات الحوكمة

### OpenAPI Parity
- **الخدمات الرأسية**: 100% مطلوب
- **الخدمات الأفقية الأساسية**: internal فقط
- **الخدمات الداعمة**: selective APIs

### Screen Catalog Integration
- **الرأسية**: تطبيقات كاملة
- **الأفقية**: dashboards فقط

### Traceability Matrix
- **الرأسية**: user journey tracing
- **الأفقية**: platform monitoring

## 🚀 استراتيجية النشر

### ترتيب التبعيات
1. **الأفقية الأساسية**: WLT, CONTROLPLANE, SHARED
2. **الأفقية الداعمة**: FIN, HR, ASSETS
3. **الرأسية**: DSH, KNZ, AMN, ARB, MRF, SND, ESF, KWD

### Service Mesh Design
- **Public Mesh**: الخدمات الرأسية
- **Internal Mesh**: الأفقية الأساسية
- **Hybrid Mesh**: الأفقية الداعمة

## 🔍 خدمات تحتاج تحقيق

### PARTNER Directory
- **الحالة**: TBD (To Be Determined)
- **المشكلة**: يحتوي على PARITY_REPORT.md فقط
- **التوصية**: إنشاء README.md واضح وتحديد الغرض

## 📈 مؤشرات الأداء

### Business KPIs (للرأسية فقط)
- معدل رضا العملاء
- حجم المعاملات
- معدل الاستخدام

### Technical Metrics (لجميع الخدمات)
- uptime و availability
- response times
- error rates

### Financial Monitoring
- WLT + FIN + الخدمات الأفقية
- Wallet=Ledger invariants
- Settlement accuracy

## 🛠️ إرشادات التطوير

### للخدمات الجديدة
1. تحديد ما إذا كانت رأسية أم أفقية
2. إضافة إلى هذا الملف
3. تحديث Master_OPERATIONS_UNIVERSE
4. ضمان OpenAPI parity حسب التصنيف

### للتكاملات
1. الرجوع إلى مصفوفة التبعيات
2. ضمان service mesh compatibility
3. تحديث traceability matrix

## 📅 تاريخ التحديثات

- **2025-12-02**: إنشاء التصنيف الأساسي وإضافة نظام الكباتن والميزات الخاصة للشركاء
- **2025-12-01**: تحليل شامل لجميع الخدمات
- **2025-11-XX**: إضافة العمليات الأساسية

## 📞 الاتصال

لأي استفسارات حول تصنيف الخدمات أو إضافة خدمات جديدة، يرجى مراجعة:
- فريق Platform Architecture
- SSOT Governance Committee

---

**هذا الملف هو SSOT الرسمي - يرجى عدم تعديله إلا بعد موافقة Governance Committee**
