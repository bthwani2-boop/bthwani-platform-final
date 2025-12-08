# تحليل وإعادة تصنيف الخدمات - Services Reclassification Analysis

**تاريخ التحليل**: 2025-12-08  
**الهدف**: إعادة تصنيف دقيق للخدمات بناءً على طبيعتها الفعلية (رأسية/أفقية/هجينة)

---

## 📊 التحليل الشامل

### الخدمات الرأسية (Vertical Customer-Facing Services)

الخدمات التي تظهر للعميل/الشريك/الكابتن كمنتج رئيسي:

1. **srv-amn** (AMN) - Safe Taxi (Passenger Transport)
   - **الطبيعة**: خدمة رأسية 100%
   - **الأسطح**: APP-USER, APP-CAPTAIN, DASH-FLEET
   - **الوصف**: خدمة نقل الركاب - منتج رئيسي للعملاء والكباتن

2. **srv-arb** (ARB) - Escrow & Bookings
   - **الطبيعة**: خدمة رأسية 100%
   - **الأسطح**: APP-USER, web/webapp, DASH-CRM
   - **الوصف**: خدمة الحجوزات والعربون - منتج رئيسي

3. **srv-dsh** (DSH) - Delivery & Shopping
   - **الطبيعة**: خدمة رأسية 100%
   - **الأسطح**: APP-USER, APP-PARTNER, APP-CAPTAIN, web/webapp, web/partner-portal, DASH-OPS, DASH-FLEET
   - **الوصف**: خدمة التوصيل والتسوق - المنتج الرئيسي للمنصة

4. **srv-esf** (ESF) - Blood Donation (Emergency)
   - **الطبيعة**: خدمة رأسية 100%
   - **الأسطح**: APP-USER, web/webapp
   - **الوصف**: خدمة التبرع بالدم الطارئ - منتج رئيسي للطوارئ

5. **srv-knz** (KNZ) - Marketplace
   - **الطبيعة**: خدمة رأسية 100%
   - **الأسطح**: APP-USER, web/webapp, web/partner-portal, DASH-ADMIN
   - **الوصف**: منصة marketplace للإعلانات - منتج رئيسي

6. **srv-kwd** (KWD) - Jobs Platform
   - **الطبيعة**: خدمة رأسية 100%
   - **الأسطح**: web/partner-portal, APP-USER (محتمل)
   - **الوصف**: منصة الوظائف - منتج رئيسي للباحثين عن عمل

7. **srv-mrf** (MRF) - Lost & Found
   - **الطبيعة**: خدمة رأسية 100%
   - **الأسطح**: APP-USER, web/webapp
   - **الوصف**: خدمة المفقودات - منتج رئيسي

8. **srv-snd** (SND) - On-demand Services (Shipping)
   - **الطبيعة**: خدمة رأسية 100%
   - **الأسطح**: APP-USER, web/webapp
   - **الوصف**: خدمة الشحن واللوجستيات - منتج رئيسي

---

### الخدمات الهجينة (Hybrid Services)

الخدمات التي لديها جزء رأسي (customer-facing) وجزء أفقي (infrastructure):

9. **srv-wlt** (WLT) - Wallet & Ledger
   - **الطبيعة**: **هجينة (Hybrid)**
   - **الجزء الرأسي (Customer-Facing)**:
     - Wallet operations: Balance, Transactions, Payment Methods
     - Payment Intents: للـ checkout في DSH/ARB/AMN
     - **الأسطح**: APP-USER, APP-PARTNER, APP-CAPTAIN, web/webapp
     - **الشاشات**: WalletScreen, TransactionsScreen, PaymentMethodsScreen, PaymentIntentScreen
   - **الجزء الأفقي (Infrastructure)**:
     - Ledger operations: Double-entry ledger, Journal entries
     - Settlements: Batch creation, dual-sign approvals
     - Internal transfers: بين الحسابات الداخلية
     - Config: Runtime VARs
     - Exports: Finance/HR exports
     - **الأسطح**: DASH-FINANCE, DASH-SSOT, internal APIs
   - **التصنيف الموصى به**:
     - **WLT-VERTICAL**: Wallet operations (customer-facing)
     - **WLT-HORIZONTAL**: Ledger operations (infrastructure)
   - **الوصف**: خدمة Wallet & Ledger - جزء رأسي (محفظة للعميل) وجزء أفقي (بنية تحتية مالية)

---

### الخدمات الأفقية الأساسية (Horizontal Core Platform)

الخدمات التي تمثل بنية تحتية أساسية تدعم جميع الخدمات:

10. **srv-controlplane** (CONTROLPLANE) - Control Plane
    - **الطبيعة**: خدمة أفقية 100%
    - **الأسطح**: DASH-SSOT, internal APIs
    - **الوصف**: لوحة التحكم المركزية - إدارة الإعدادات والسياسات

11. **srv-shared** (SHARED) - Shared Infrastructure
    - **الطبيعة**: خدمة أفقية 100%
    - **الأسطح**: internal APIs
    - **الوصف**: مكتبة مشتركة وevent-driven architecture

---

### الخدمات الأفقية الداعمة (Horizontal Support Ops)

الخدمات الداخلية للعمليات والحوكمة:

12. **srv-fin** (FIN) - Financial Accounting
    - **الطبيعة**: خدمة أفقية 100%
    - **الأسطح**: DASH-FINANCE, DASH-SSOT, internal APIs
    - **الوصف**: المحرك المالي - المحاسبة والحوكمة المالية

13. **srv-hr** (HR) - Human Resources
    - **الطبيعة**: خدمة أفقية 100%
    - **الأسطح**: DASH-HR, DASH-SSOT, internal APIs
    - **الوصف**: الموارد البشرية - إدارة الموظفين والرواتب

14. **srv-assets** (ASSETS) - Fixed Assets Management
    - **الطبيعة**: خدمة أفقية 100%
    - **الأسطح**: DASH-FINANCE, DASH-SSOT, internal APIs
    - **الوصف**: إدارة الأصول الثابتة - للمحاسبة المالية

15. **partner** (PARTNER) - Partner Service
    - **الطبيعة**: TBD (قد تكون رأسية أو أفقية)
    - **الأسطح**: TBD
    - **الوصف**: خدمة الشركاء - قيد التطوير

---

## 🎯 التصنيف النهائي الموصى به

### الخدمات الرأسية (8 خدمات)
1. **AMN** - Safe Taxi (Passenger Transport)
2. **ARB** - Escrow & Bookings
3. **DSH** - Delivery & Shopping
4. **ESF** - Blood Donation (Emergency)
5. **KNZ** - Marketplace
6. **KWD** - Jobs Platform
7. **MRF** - Lost & Found
8. **SND** - On-demand Services (Shipping)

### الخدمات الهجينة (1 خدمة)
9. **WLT** - Wallet & Ledger
   - **WLT-VERTICAL**: Wallet operations (customer-facing)
   - **WLT-HORIZONTAL**: Ledger operations (infrastructure)

### الخدمات الأفقية الأساسية (2 خدمة)
10. **CONTROLPLANE** - Control Plane
11. **SHARED** - Shared Infrastructure

### الخدمات الأفقية الداعمة (4 خدمات)
12. **FIN** - Financial Accounting
13. **HR** - Human Resources
14. **ASSETS** - Fixed Assets Management
15. **PARTNER** - Partner Service (TBD)

---

## 📋 ملاحظات مهمة

### WLT (Wallet & Ledger) - التصنيف الهجين

**الجزء الرأسي (Customer-Facing)**:
- **Endpoints**: `/wlt/wallet`, `/wlt/wallet/balance`, `/wlt/wallet/transactions`, `/wlt/wallet/payment-methods`, `/wlt/intents`
- **الشاشات**: WalletScreen, TransactionsScreen, PaymentMethodsScreen, PaymentIntentScreen
- **الأسطح**: APP-USER, APP-PARTNER, APP-CAPTAIN, web/webapp
- **الوصف**: العميل يرى ويستخدم المحفظة مباشرة

**الجزء الأفقي (Infrastructure)**:
- **Endpoints**: `/wallet/settlements`, `/wallet/admin/config`, `/wallet/exports`, `/wallet/support`
- **الأسطح**: DASH-FINANCE, DASH-SSOT, internal APIs
- **الوصف**: عمليات داخلية للبنية التحتية المالية

**التوصية**: 
- تصنيف WLT كخدمة **هجينة (Hybrid)**
- فصل العمليات الرأسية عن الأفقية في التقارير
- ربط العمليات الرأسية بالشاشات والـ TRACEABILITY
- ربط العمليات الأفقية بالـ dashboards فقط

---

## ✅ الإجراءات المطلوبة

1. ✅ تحديث `CROSS_LAYER_DEEP_AUDIT_PLAN.md`:
   - إعادة تصنيف الخدمات (8 رأسية + 1 هجينة + 6 أفقية)
   - توضيح طبيعة WLT الهجينة

2. ✅ تحديث `CROSS_LAYER_DEEP_AUDIT_EXECUTION_PLAN.md`:
   - تحديث قائمة الخدمات الرأسية
   - إضافة WLT كخدمة هجينة

3. ✅ تحديث `PHASE2_DETAILED_EXECUTION_PLAN_40_TASKS.md`:
   - تحديث قائمة الخدمات (15 خدمة)
   - إضافة معالجة خاصة لـ WLT (فصل الرأسي عن الأفقي)

4. ✅ تحديث Task 2.1.1:
   - إصلاح serviceCode mapping (من "master" إلى service codes الفعلية)
   - إضافة معالجة خاصة لـ WLT (فصل الرأسي عن الأفقي)

---

**التحليل: ✅ مكتمل**


