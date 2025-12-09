# تحليل عميق ودقيق لقسم WLT (الخدمة الهجينة) - Deep Analysis of WLT Section

**التاريخ**: 2025-12-09  
**الملف**: `CROSS_LAYER_DEEP_AUDIT_EXECUTION_PLAN.md` (السطور 36-53)  
**الحالة**: ⚠️ **ناقص - يحتاج تحديث شامل**

---

## 📋 ملخص التنفيذي

بعد فحص عميق للكود والملفات، تم اكتشاف أن قسم WLT **ناقص** ويحتاج إلى تحديث شامل يتضمن:

1. ✅ **الاشتراكات الخاصة بتطبيق المستخدم (DSH)** - موجودة لكن غير مذكورة
2. ✅ **اشتراكات الشريك المرتبطة بـ DSH** - موجودة في WLT لكن تحتاج توضيح
3. ⚠️ **الكوبونات والخصومات والهدايا والنقاط** - موجودة في DSH لكن غير مذكورة في WLT
4. ⚠️ **FIELD APP** - غير مذكورة (ليست جزءًا من WLT لكن يجب توضيح ذلك)

---

## 🔍 التحليل التفصيلي

### 1. الاشتراكات الخاصة بتطبيق المستخدم (User Subscriptions - DSH)

#### الاكتشاف:
- **الموقع**: `services/srv-dsh/src/infrastructure/entities/user-subscription.entity.ts`
- **Controller**: `services/srv-dsh/src/interfaces/controllers/dsh-subscription.controller.ts`
- **Endpoints**: `/api/dls/subscriptions/*`
- **الخدمة**: **DSH** (وليس WLT)

#### التفاصيل:
- **Tiers**: Basic, Pro, Family
- **Statuses**: active, expired, cancelled, trial, grace_period
- **Sources**: manual, promo, paid, family_member
- **العلاقة مع Rewards**: 
  - Pro tier: 1.5x points multiplier
  - Family tier: 1.25x points multiplier
  - Shared family points

#### الأسطح المستخدمة:
- **APP-USER**: `SubscriptionScreen`, `SubscriptionUpgradeScreen`
- **web/webapp**: Subscription management pages

#### التوصية:
✅ **يجب إضافة قسم منفصل لـ DSH Subscriptions** (وليس في WLT) لأنها جزء من DSH service

---

### 2. اشتراكات الشريك المرتبطة بـ DSH (Partner Subscriptions - WLT)

#### الاكتشاف:
- **الموقع**: `services/srv-wlt/src/infrastructure/entities/subscription.entity.ts`
- **Controller**: `services/srv-wlt/src/interfaces/controllers/wlt-subscriptions.controller.ts`
- **Endpoints**: `/subscriptions/*`
- **الخدمة**: **WLT**

#### التفاصيل:
- **Plans**: Free, Partner Pro, Partner Pro+
- **Billing Cycles**: monthly, quarterly, yearly
- **Payment Methods**: wallet_balance, settlement_deduction, bank_transfer
- **العلاقة مع DSH**:
  - Commission discounts (Pro: 8% instead of 12%, Pro+: 6% instead of 12%)
  - Listing rank boost
  - Featured badge
  - Access to shared coupons
  - Access to marketing tools

#### الأسطح المستخدمة:
- **APP-PARTNER**: `SubscriptionScreen`, `SubscriptionCheckoutScreen`
- **web/partner-portal**: Subscription management

#### التوصية:
✅ **القسم الحالي صحيح** لكن يحتاج توضيح العلاقة مع DSH

---

### 3. الكوبونات والخصومات والهدايا والنقاط (Coupons, Discounts, Gifts, Points)

#### الاكتشاف:

##### أ. الكوبونات (Coupons):
- **الموقع**: `services/srv-dsh/src/application/services/dsh-incentives.service.ts`
- **Endpoints**:
  - `/api/dls/cart/{cart_id}/coupon/apply` - Apply coupon to cart
  - `/api/partner/stores/{store_id}/coupons` - Partner coupon management
- **الخدمة**: **DSH** (وليس WLT)
- **الأسطح**: APP-USER, APP-PARTNER, web/webapp

##### ب. الخصومات (Discounts):
- **الموقع**: `services/srv-dsh/src/application/services/dsh-incentives.service.ts`
- **النظام**: DSH Incentives System
- **الخدمة**: **DSH** (وليس WLT)
- **الأسطح**: APP-USER, APP-PARTNER

##### ج. النقاط والمكافآت (Rewards/Points):
- **الموقع**: 
  - `services/srv-dsh/src/application/services/rewards.service.ts`
  - `services/srv-dsh/src/infrastructure/entities/user-rewards.entity.ts`
  - `services/srv-dsh/src/interfaces/controllers/dsh-rewards.controller.ts`
- **Endpoints**: `/api/dls/rewards/*`
- **الخدمة**: **DSH** (وليس WLT)
- **الميزات**:
  - Points earning (base rate, multipliers for Pro/Family subscriptions)
  - Points redemption (100 points = 1000 YER discount)
  - Family shared points
  - Points expiry (365 days)
  - Anti-fraud guards
- **الأسطح**: APP-USER, web/webapp

##### د. الهدايا (Gifts):
- **الموقع**: لم يتم العثور على نظام منفصل للهدايا
- **الاحتمال**: قد تكون جزء من نظام Promotions أو Rewards في DSH
- **الخدمة**: **DSH** (محتمل)

#### التوصية:
⚠️ **يجب إضافة قسم منفصل لـ DSH Incentives** (Coupons, Discounts, Rewards/Points) لأنها جزء من DSH service وليست WLT

---

### 4. FIELD APP

#### الاكتشاف:
- **الموقع**: `src/modules/field/` (BFF module)
- **Endpoints**: `/field/*` (في DSH service)
- **الخدمة**: **DSH** (وليس WLT)
- **الغرض**: Partner acquisition and onboarding only
- **Controllers**:
  - `FieldAuthController` - `/field/auth/*`
  - `FieldTasksController` - `/field/tasks/*`
  - `FieldPartnersController` - `/field/partners/*`
  - `FieldMediaController` - `/field/media/*`

#### الأسطح:
- **APP-FIELD**: Field agent mobile application
- **الخدمات المستخدمة**: DSH (Partner Onboarding), PARTNER (TBD)

#### التوصية:
✅ **FIELD APP ليست جزءًا من WLT** - يجب توضيح أنها جزء من DSH service في قسم DSH

---

## 📊 التقييم النهائي للقسم الحالي

### ما هو صحيح ✅:
1. ✅ WLT هي خدمة هجينة (Hybrid) - صحيح
2. ✅ الجزء الرأسي (30 endpoint) - صحيح
3. ✅ الجزء الأفقي (10 endpoint) - صحيح
4. ✅ Partner Subscriptions في WLT - صحيح

### ما هو ناقص ⚠️:
1. ⚠️ **User Subscriptions (DSH)** - غير مذكورة (يجب إضافتها في قسم DSH)
2. ⚠️ **Coupons, Discounts, Rewards/Points (DSH)** - غير مذكورة (يجب إضافتها في قسم DSH)
3. ⚠️ **FIELD APP** - غير مذكورة (يجب إضافتها في قسم DSH)
4. ⚠️ **توضيح العلاقة بين WLT Partner Subscriptions و DSH** - يحتاج توضيح

---

## 🔧 التوصيات للتحديث

### 1. تحديث قسم WLT (السطور 36-53)

يجب تحديث القسم ليشمل:
- ✅ توضيح أن Partner Subscriptions في WLT مرتبطة بـ DSH (commission discounts)
- ✅ إضافة ملاحظة أن User Subscriptions هي في DSH (وليس WLT)
- ✅ إضافة ملاحظة أن Coupons/Discounts/Rewards/Points هي في DSH (وليس WLT)

### 2. إضافة قسم DSH Subscriptions & Incentives

يجب إضافة قسم جديد في DSH service يتضمن:
- ✅ User Subscriptions (Basic, Pro, Family)
- ✅ Coupons System
- ✅ Discounts System
- ✅ Rewards/Points System
- ✅ FIELD APP endpoints

### 3. توضيح FIELD APP

يجب إضافة ملاحظة أن FIELD APP:
- ✅ جزء من DSH service (BFF module)
- ✅ تستخدم `/field/*` endpoints
- ✅ مرتبطة بـ Partner Onboarding
- ✅ ليست جزءًا من WLT

---

## 📝 التحديث المقترح

### القسم الحالي (WLT):
```markdown
#### الخدمات الهجينة (Hybrid Services) - 1 خدمة ✅ **مؤكدة من نتائج الفحص العميق**
الخدمات التي لديها جزء رأسي (customer-facing) وجزء أفقي (infrastructure):
- **WLT** - Wallet & Ledger
  - **الجزء الرأسي (30 endpoint)**:
    - Payment Intents (`/api/wlt/intents/*`) - APP-USER:checkout.payment
    - Accounts (`/wallet/accounts/*`) - APP-USER:wlt.wallet
    - **Partner Subscriptions** (`/subscriptions/*`) - APP-PARTNER:subscriptions.*
      - **ملاحظة**: اشتراكات الشريك مرتبطة بـ DSH (commission discounts, listing boosts)
      - Plans: Free, Partner Pro, Partner Pro+
      - Effects: Commission discounts (Pro: 8% vs 12%, Pro+: 6% vs 12%)
    - Partner Finance (`/wallet/partner/*`) - APP-PARTNER
    - Payments & Transfers (`/wallet/transfers`, `/wallet/holds`) - APP-USER, APP-PARTNER, APP-CAPTAIN
    - **الأسطح**: APP-USER, APP-PARTNER, APP-CAPTAIN, web/webapp
  - **الجزء الأفقي (10 endpoint)**:
    - Settlements (`/wallet/settlements/*`) - DASH-FINANCE (Step-Up)
    - Config (`/wallet/admin/config/*`) - DASH-SSOT
    - Exports (`/wallet/exports`) - DASH-FINANCE, DASH-HR
    - Support (`/wallet/support/*`) - DASH-SSOT
    - COD Policies (`/wallet/cod/*`) - DASH-FINANCE
    - **الأسطح**: DASH-FINANCE, DASH-SSOT, DASH-HR, internal APIs
  - **ملاحظات مهمة**:
    - ⚠️ **User Subscriptions** (Basic, Pro, Family) هي في **DSH service** وليست WLT
    - ⚠️ **Coupons, Discounts, Rewards/Points** هي في **DSH service** وليست WLT
    - ⚠️ **FIELD APP** (`/field/*`) هي جزء من **DSH service** (BFF module) وليست WLT
  - **مصدر التصنيف**: نتائج الفحص العميق (`deep-audit-comprehensive.json`) + `services/srv-wlt/README.md`
```

### القسم الجديد (DSH - Subscriptions & Incentives):
```markdown
#### DSH - Subscriptions & Incentives (جزء من DSH Service)
- **User Subscriptions** (`/api/dls/subscriptions/*`) - APP-USER:subscriptions.*
  - Tiers: Basic, Pro, Family
  - Features: Free deliveries, delivery fee discounts, priority routing, points multipliers
  - **الأسطح**: APP-USER, web/webapp
- **Coupons System** (`/api/dls/cart/{cart_id}/coupon/apply`, `/api/partner/stores/{store_id}/coupons`) - APP-USER, APP-PARTNER
  - User coupon application
  - Partner coupon management
  - **الأسطح**: APP-USER, APP-PARTNER, web/webapp
- **Rewards/Points System** (`/api/dls/rewards/*`) - APP-USER:rewards.*
  - Points earning (base rate + subscription multipliers)
  - Points redemption (100 points = 1000 YER)
  - Family shared points
  - **الأسطح**: APP-USER, web/webapp
- **Discounts System** (جزء من DSH Incentives)
  - Delivery fee discounts
  - Basket discounts
  - Subscription-based discounts
  - **الأسطح**: APP-USER, APP-PARTNER
- **FIELD APP** (`/field/*`) - APP-FIELD:field.*
  - Partner onboarding BFF module
  - Endpoints: `/field/auth/*`, `/field/tasks/*`, `/field/partners/*`, `/field/media/*`
  - **الأسطح**: APP-FIELD
  - **الخدمات**: DSH (Partner Onboarding), PARTNER (TBD)
```

---

## ✅ الخلاصة

القسم الحالي **ناقص** ويحتاج إلى:
1. ✅ تحديث قسم WLT لتوضيح ما هو موجود وما هو غير موجود
2. ✅ إضافة قسم DSH Subscriptions & Incentives
3. ✅ توضيح FIELD APP في قسم DSH
4. ✅ توضيح العلاقة بين WLT Partner Subscriptions و DSH

**التقييم النهائي**: ⚠️ **ناقص - يحتاج تحديث شامل**

