# نظام اشتراكات العميل في خدمة DSH (Delivery & Shopping)

## نظرة عامة

يوفر نظام اشتراكات DSH ثلاث مستويات متدرجة للعملاء:
- **Basic**: المستوى الافتراضي المجاني
- **Pro**: الاشتراك الفردي المدفوع المميز
- **Family**: الاشتراك العائلي/الفريقي

## جدول مقارن شامل للمستويات

| الميزة | Basic (افتراضي) | Pro (فردي مدفوع) | Family (عائلي) |
|--------|-----------------|------------------|----------------|
| **التكلفة** | مجاني | اشتراك شهري/سنوي | اشتراك شهري/سنوي |
| **عدد المستخدمين** | فردي | فردي | 2-10 أعضاء (قابل للتخصيص) |
| **فترة التجربة** | - | `VAR_DSH_SUB_PRO_TRIAL_PERIOD_DAYS` | `VAR_DSH_SUB_FAMILY_TRIAL_PERIOD_DAYS` |

### رسوم التوصيل والخصومات

| الميزة | Basic | Pro | Family |
|--------|-------|-----|--------|
| **خصم رسوم التوصيل** | لا خصم | `VAR_DSH_SUB_PRO_DELIVERY_DISCOUNT_PCT`% (حد أقصى: `VAR_DSH_SUB_PRO_DELIVERY_DISCOUNT_CAP_YER`) | `VAR_DSH_SUB_FAMILY_DELIVERY_DISCOUNT_PCT`% (حد شهري: `VAR_DSH_SUB_FAMILY_MONTHLY_DISCOUNT_CAP_YER`) |
| **توصيل مجاني شهري** | 0 | `VAR_DSH_SUB_PRO_MAX_FREE_DELIVERIES_MONTHLY` | `VAR_DSH_SUB_FAMILY_MAX_FREE_DELIVERIES_MONTHLY` |
| **أولوية التوزيع** | عادية | وزن أولوية: `VAR_DSH_SUB_PRO_ORDER_PRIORITY_WEIGHT` | نفس Pro لكل عضو |

### النظام النقاطي (Loyalty Points)

| الميزة | Basic | Pro | Family |
|--------|-------|-----|--------|
| **معدل تجميع النقاط** | `VAR_DSH_SUB_USER_BASIC_POINTS_MULTIPLIER` (عادةً 1.0) | `VAR_DSH_SUB_PRO_POINTS_MULTIPLIER` (1.5-2.0x) | `VAR_DSH_SUB_FAMILY_POINTS_MULTIPLIER` |
| **حد استخدام النقاط لكل طلب** | `VAR_DSH_BASIC_POINTS_MAX_PCT_PER_ORDER`% | غير محدود (حسب الرصيد) | حسب وضع النقاط العائلية |
| **وضع النقاط العائلية** | - | - | `VAR_DSH_SUB_FAMILY_POINTS_MODE`: `shared` \| `individual` \| `mixed` |
| **مكافآت الترقية** | - | `VAR_DSH_SUB_PRO_UPGRADE_BONUS_POINTS` | `VAR_DSH_SUB_FAMILY_CREATION_BONUS_POINTS` |

### نظام الكوبونات والخصومات

| الميزة | Basic | Pro | Family |
|--------|-------|-----|--------|
| **الكوبونات العامة** | نعم (محدودة) | نعم (أوسع حدود) | نعم (أوسع حدود) |
| **كوبونات حصرية** | لا | `VAR_DSH_SUB_PRO_EXCLUSIVE_COUPONS_ENABLED` | `VAR_DSH_SUB_FAMILY_EXCLUSIVE_OFFERS_ENABLED` |
| **حد الخصم لكل طلب** | قياسي | `VAR_DSH_SUB_PRO_COUPON_MAX_PCT_PER_ORDER`% | حسب وضع العائلة |
| **استخدام شهري** | محدود | `VAR_DSH_SUB_PRO_COUPON_USAGE_PER_MONTH` | فردي: `VAR_DSH_SUB_FAMILY_COUPON_USAGE_PER_MEMBER`<br>عائلي: `VAR_DSH_SUB_FAMILY_COUPON_USAGE_PER_FAMILY` |

### سياسة التكديس (Discount Stacking)

| الميزة | Basic | Pro | Family |
|--------|-------|-----|--------|
| **تكديس الخصومات** | محدود (خصم واحد فقط) | `VAR_DSH_SUB_PRO_DISCOUNT_STACKING_MODE` | حسب إعدادات العائلة |
| **مزايا الاشتراك + كوبون** | لا | نعم | نعم |
| **مزايا الاشتراك + نقاط** | لا | نعم | نعم |
| **مزايا الاشتراك + كوبون + نقاط** | لا | حسب وضع التكديس | حسب وضع التكديس |

### إدارة الحساب والأعضاء

| الميزة | Basic | Pro | Family |
|--------|-------|-----|--------|
| **إدارة الأعضاء** | - | - | صاحب العائلة فقط |
| **حدود الأعضاء** | - | - | `VAR_DSH_SUB_USER_FAMILY_MAX_MEMBERS` |
| **وراثة المزايا** | - | - | `VAR_DSH_SUB_FAMILY_MEMBER_BENEFITS_INHERITANCE` |
| **دعوة الأعضاء** | - | - | `VAR_DSH_SUB_FAMILY_MEMBER_INVITE_MODE` |
| **تغيير المالك** | - | - | `VAR_DSH_SUB_FAMILY_OWNER_CHANGE_ENABLED` |

### الإعدادات الإدارية والحماية

| الميزة | Basic | Pro | Family |
|--------|-------|-----|--------|
| **التجديد التلقائي** | - | `VAR_DSH_SUB_AUTO_RENEWAL_ENABLED` | `VAR_DSH_SUB_AUTO_RENEWAL_ENABLED` |
| **فترة السماح** | - | `VAR_DSH_SUB_GRACE_PERIOD_DAYS` أيام | `VAR_DSH_SUB_GRACE_PERIOD_DAYS` أيام |
| **حماية التخفيض** | - | `VAR_DSH_SUB_DOWNGRADE_PROTECTION_DAYS` أيام | `VAR_DSH_SUB_DOWNGRADE_PROTECTION_DAYS` أيام |
| **مغادرة العائلة** | - | - | `VAR_DSH_SUB_FAMILY_MEMBER_LEAVE_GRACE_PERIOD` |

## ترتيب حساب الطلب

### خطوات الحساب:

1. **قراءة مستوى الاشتراك**
   ```typescript
   const subscription = await getUserSubscription(userId);
   ```

2. **حساب رسوم التوصيل الأساسية**
   ```typescript
   const baseDeliveryFee = calculateBaseDeliveryFee(orderData);
   ```

3. **تطبيق مزايا المستوى**
   ```typescript
   let finalDeliveryFee = baseDeliveryFee;

   if (subscription.tier === 'pro') {
     const discount = baseDeliveryFee * (VAR_DSH_SUB_PRO_DELIVERY_DISCOUNT_PCT / 100);
     const cappedDiscount = Math.min(discount, VAR_DSH_SUB_PRO_DELIVERY_DISCOUNT_CAP_YER);
     finalDeliveryFee -= cappedDiscount;
   }

   if (subscription.tier === 'family') {
     // تحقق من الحد الشهري العائلي
     const monthlyUsage = await getFamilyMonthlyDiscountUsage(familyId);
     const availableDiscount = Math.max(0, VAR_DSH_SUB_FAMILY_MONTHLY_DISCOUNT_CAP_YER - monthlyUsage);

     const discount = baseDeliveryFee * (VAR_DSH_SUB_FAMILY_DELIVERY_DISCOUNT_PCT / 100);
     const cappedDiscount = Math.min(discount, availableDiscount);
     finalDeliveryFee -= cappedDiscount;
   }
   ```

4. **تطبيق الكوبونات**
   ```typescript
   if (coupon && isCouponValidForTier(coupon, subscription.tier)) {
     // تطبيق منطق الكوبون حسب المستوى
   }
   ```

5. **تطبيق النقاط**
   ```typescript
   if (pointsToRedeem && canRedeemPoints(subscription.tier, pointsToRedeem, orderTotal)) {
     // استبدال النقاط حسب قواعد المستوى
   }
   ```

6. **حساب الإجمالي النهائي**

7. **تحديث النقاط بعد النجاح**
   ```typescript
   const pointsEarned = calculatePointsEarned(orderTotal, subscription.tier);
   await updateUserPoints(userId, pointsEarned, subscription);
   ```

## هيكل قاعدة البيانات المقترح

### جدول User (إضافات للاشتراكات)

```sql
ALTER TABLE users ADD COLUMN IF NOT EXISTS subscription_tier VARCHAR(20) DEFAULT 'basic';
ALTER TABLE users ADD COLUMN IF NOT EXISTS subscription_status VARCHAR(20) DEFAULT 'active';
ALTER TABLE users ADD COLUMN IF NOT EXISTS subscription_started_at TIMESTAMP;
ALTER TABLE users ADD COLUMN IF NOT EXISTS subscription_expires_at TIMESTAMP;
ALTER TABLE users ADD COLUMN IF NOT EXISTS subscription_source VARCHAR(20) DEFAULT 'manual';
ALTER TABLE users ADD COLUMN IF NOT EXISTS family_id UUID REFERENCES family_accounts(id);
```

### جدول Family Accounts (جديد)

```sql
CREATE TABLE IF NOT EXISTS family_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_name VARCHAR(100) NOT NULL,
  owner_user_id UUID NOT NULL REFERENCES users(id),
  subscription_status VARCHAR(20) DEFAULT 'active',
  subscription_started_at TIMESTAMP,
  subscription_expires_at TIMESTAMP,
  max_members INTEGER DEFAULT 10,
  points_balance INTEGER DEFAULT 0,
  monthly_discount_used DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- جدول أعضاء العائلة
CREATE TABLE IF NOT EXISTS family_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES family_accounts(id),
  user_id UUID NOT NULL REFERENCES users(id),
  role VARCHAR(20) DEFAULT 'member', -- owner, admin, member
  joined_at TIMESTAMP DEFAULT NOW(),
  status VARCHAR(20) DEFAULT 'active',
  UNIQUE(family_id, user_id)
);
```

## ملاحظات التنفيذ

1. **التوافق مع Wallet=Ledger**: جميع الخصومات يجب أن تُسجل كإدخالات محاسبية صحيحة
2. **الخصوصية**: حماية بيانات الأعضاء في الحسابات العائلية
3. **الأداء**: فهرسة جيدة للاستعلامات المتعلقة بالاشتراكات
4. **الاختبار**: اختبارات شاملة لمنطق الحساب والتكديس
5. **المراقبة**: تتبع استخدام المزايا وحماية من الإساءة

## خطة التطوير المرحلي

### المرحلة 1: البنية الأساسية
- إضافة حقول الاشتراكات للـ User
- تنفيذ منطق Basic vs Pro
- إعداد Runtime Variables

### المرحلة 2: النظام العائلي
- إنشاء جداول Family Accounts
- تنفيذ منطق الأعضاء والإدارة
- تطوير وضع النقاط المشتركة

### المرحلة 3: التحسينات المتقدمة
- كوبونات حصرية
- نظام التكديس المتقدم
- إحصائيات وتحليلات الاشتراكات
