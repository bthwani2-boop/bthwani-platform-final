# نظام المحاسبة للاشتراك Pro للشريك
## Partner Pro Subscription Accounting System

**التاريخ:** 2025-01-15  
**الإصدار:** 1.0.0

---

## 1. نظرة عامة (Overview)

تم تنفيذ نظام محاسبي متكامل للاشتراك Pro للشريك وفقاً للمتطلبات المحددة. النظام يعمل على قاعدة **Wallet=Ledger** حيث كل عملية مالية تسجل في دفتر الأستاذ الداخلي وتظهر للشريك كحركة في تطبيق الشريك.

---

## 2. البنية الحالية (Architecture)

### 2.1 Entities

#### SubscriptionEntity
- **الجدول:** `wlt_subscriptions`
- **الغرض:** تخزين بيانات الاشتراك لكل شريك
- **الحقول الرئيسية:**
  - `partner_id`: معرف الشريك
  - `plan_code`: كود الخطة (partner_pro, partner_pro_plus)
  - `billing_cycle`: دورة الفوترة (monthly, quarterly, yearly)
  - `price_amount`: السعر
  - `status`: الحالة (active, expired, cancelled, suspended, pending)
  - `payment_method`: طريقة الدفع (wallet_balance, settlement_deduction, bank_transfer)
  - `start_date`, `end_date`: تاريخ البدء والانتهاء
  - `next_billing_date`: تاريخ الفوترة القادم
  - `auto_renew`: تجديد تلقائي
  - `commission_config`: إعدادات العمولة

#### SubscriptionInvoiceEntity
- **الجدول:** `wlt_subscription_invoices`
- **الغرض:** تخزين فواتير الاشتراك
- **الحقول الرئيسية:**
  - `subscription_id`: معرف الاشتراك
  - `partner_id`: معرف الشريك
  - `invoice_number`: رقم الفاتورة (فريد)
  - `period_start`, `period_end`: فترة الفاتورة
  - `amount`: المبلغ
  - `status`: الحالة (draft, pending, paid, overdue, cancelled, refunded)
  - `payment_method`: طريقة الدفع
  - `due_date`: تاريخ الاستحقاق
  - `paid_at`: تاريخ الدفع
  - `ledger_transaction_id`: معرف المعاملة في دفتر الأستاذ

### 2.2 Repositories

- **SubscriptionRepository**: إدارة عمليات الاشتراك
- **SubscriptionInvoiceRepository**: إدارة الفواتير

### 2.3 Services

- **SubscriptionService**: الخدمة الرئيسية لإدارة الاشتراكات والفواتير
- **SubscriptionBillingService**: خدمة للتعامل مع التجديد التلقائي والفوترة الدورية

### 2.4 Controllers

- **WltSubscriptionsController**: API endpoints للاشتراكات والفواتير

---

## 3. دورة حياة الاشتراك (Subscription Lifecycle)

### 3.1 تفعيل الاشتراك لأول مرة

1. **إنشاء Subscription Entity:**
   - إنشاء سجل اشتراك جديد
   - تعيين `status = ACTIVE`
   - حساب `start_date`, `end_date`, `next_billing_date`

2. **إنشاء Invoice:**
   - إنشاء فاتورة أولية
   - تعيين `period_start`, `period_end`
   - حساب `due_date`

3. **معالجة الدفع:**
   - إذا `payment_method = wallet_balance`:
     - التحقق من الرصيد الكافي
     - إنشاء قيود في دفتر الأستاذ (DEBIT للشريك، CREDIT للمنصة)
     - تحديث حالة الفاتورة إلى `PAID`
   - إذا `payment_method = settlement_deduction`:
     - الفاتورة تبقى `PENDING`
     - سيتم خصمها من التسوية القادمة

### 3.2 التجديد التلقائي (Auto Renewal)

1. **Scheduled Job:**
   - يعمل يومياً في الساعة 2 صباحاً
   - يبحث عن الاشتراكات التي `next_billing_date <= اليوم`

2. **معالجة التجديد:**
   - إنشاء فاتورة جديدة للفترة القادمة
   - معالجة الدفع حسب `payment_method`
   - تحديث `next_billing_date`, `end_date`
   - تحديث `last_billed_date`

3. **معالجة الأخطاء:**
   - إذا فشل الدفع: علامة الفاتورة كـ `OVERDUE`
   - إيقاف التجديد التلقائي إذا استمر الفشل

### 3.3 إلغاء الاشتراك

1. **إلغاء في نهاية الفترة:**
   - تعيين `auto_renew = false`
   - الاشتراك يستمر حتى `end_date`
   - حفظ `cancellation_reason`

2. **إلغاء فوري:**
   - تعيين `status = CANCELLED`
   - تعيين `end_date = اليوم`
   - تعيين `cancelled_at = اليوم`

---

## 4. النظام المحاسبي (Accounting System)

### 4.1 Wallet=Ledger Invariant

- كل عملية مالية تسجل في دفتر الأستاذ
- رصيد الشريك في المحفظة = مجموع القيود في دفتر الأستاذ
- لا يمكن تعديل Ledger مباشرة من تطبيق الشريك

### 4.2 القيود المحاسبية (Ledger Entries)

#### عند دفع فاتورة اشتراك:

**DEBIT (مدين):**
- حساب الشريك (PARTNER account)
- الفئة: `SUBSCRIPTION_FEE`
- المبلغ: قيمة الفاتورة
- الوصف: "اشتراك Partner Pro - [الفترة]"

**CREDIT (دائن):**
- حساب المنصة (PLATFORM account)
- الفئة: `REVENUE`
- المبلغ: قيمة الفاتورة
- الوصف: "إيرادات اشتراك من شريك [partner_id]"

### 4.3 Chart of Accounts (CoA) Mapping

- `4201` - Subscription Fee (رسوم الاشتراك)
- `5001` - Platform Revenue (إيرادات المنصة)

---

## 5. ما يراه الشريك في التطبيق (Partner View)

### 5.1 شاشة "الاشتراك Pro"

**Endpoint:** `GET /subscriptions/status`

**المعلومات المعروضة:**
- الحالة: فعّال / منتهٍ / معلّق / ملغي
- الخطة الحالية: Pro / Pro+
- السعر: X YER / شهر (من Runtime Variables)
- تاريخ بداية الاشتراك
- تاريخ التجديد القادم
- تاريخ انتهاء الاشتراك (إذا كان ملغي)

**الأزرار:**
- "تغيير الخطة" (إلى Free / Pro / Pro+)
- "إلغاء الاشتراك" (فوري أو في نهاية الفترة)

### 5.2 شاشة "الفواتير"

**Endpoint:** `GET /subscriptions/invoices`

**القائمة:**
- رقم الفاتورة
- الفترة (من - إلى)
- المبلغ
- الحالة (مدفوعة / معلّقة / متأخرة)
- طريقة الدفع
- تاريخ الاستحقاق
- تاريخ الدفع

**Endpoint:** `GET /subscriptions/invoices/:invoice_id`

**التفاصيل:**
- جميع معلومات الفاتورة
- البنود (line_items)
- المرجع في دفتر الأستاذ
- مرجع البنك (إذا كان موجود)

### 5.3 شاشة "حركة المحفظة / الحساب المالي"

**Endpoint:** `GET /wallet/partner/ledger`

**الحركات:**
- "اشتراك Pro – خصم X YER" (SUBSCRIPTION_FEE)
- "تسوية طلبات – إضافة Y YER" (SETTLEMENT)
- "تحويل بنكي – خصم Z YER" (SETTLEMENT)

---

## 6. Runtime Variables

### 6.1 أسعار الاشتراك

- `VAR_PARTNER_PRO_FEE_YER`: سعر اشتراك Partner Pro (YER)
- `VAR_PARTNER_PRO_PLUS_FEE_YER`: سعر اشتراك Partner Pro+ (YER)

### 6.2 إعدادات الاشتراك

- `VAR_PARTNER_PRO_ENABLED`: تفعيل/تعطيل اشتراك Pro (default: true)
- `VAR_PARTNER_PRO_PERIOD`: فترة الفوترة الافتراضية (monthly/quarterly/yearly)

### 6.3 إعدادات التجديد

- `VAR_PARTNER_PRO_AUTO_RENEW`: التجديد التلقائي (default: true)
- `VAR_PARTNER_PRO_GRACE_PERIOD_DAYS`: فترة السماح قبل الإلغاء (default: 7)

---

## 7. API Endpoints

### 7.1 Subscription Management

- `GET /subscriptions/status` - حالة الاشتراك الحالي
- `GET /subscriptions/plans` - الخطط المتاحة
- `POST /subscriptions/checkout` - شراء/ترقية اشتراك
- `POST /subscriptions/cancel` - إلغاء الاشتراك

### 7.2 Invoice Management

- `GET /subscriptions/invoices` - قائمة الفواتير (مع pagination)
- `GET /subscriptions/invoices/:invoice_id` - تفاصيل فاتورة

---

## 8. التكامل مع Settlements

### 8.1 خصم الاشتراك من التسوية

عند إجراء تسوية (Settlement) لأرباح الطلبات:

1. حساب المبلغ المستحق:
   - إجمالي المبيعات
   - ناقص: العمولات
   - ناقص: **رسوم الاشتراك المستحقة وغير المسدّدة**
   - = صافي المبلغ المحوّل

2. معالجة الفواتير المعلّقة:
   - البحث عن فواتير `status = PENDING` و `due_date <= اليوم`
   - خصمها من المبلغ المستحق
   - تحديث الفواتير إلى `PAID`
   - ربط الفواتير بالتسوية

### 8.2 عرض التسوية للشريك

**Endpoint:** `GET /wallet/partner/settlements`

**المعلومات المعروضة:**
- الرصيد قبل التسوية
- **الخصومات:**
  - العمولات
  - **رسوم الاشتراك**
  - رسوم أخرى
- الصافي المحوّل للبنك

---

## 9. الحالات الخاصة (Edge Cases)

### 9.1 عدم كفاية الرصيد عند التجديد

- الفاتورة تبقى `PENDING`
- عند حلول `due_date`، تصبح `OVERDUE`
- يرسل تنبيه للشريك
- يمكن تعليق مزايا Pro مؤقتاً (حسب السياسة)

### 9.2 إيقاف الاشتراك Pro

- يمكن الإلغاء فوراً أو في نهاية الفترة
- إذا كان الإلغاء فورياً:
  - الحالة تصبح `CANCELLED`
  - مزايا Pro تتوقف فوراً
- إذا كان الإلغاء في نهاية الفترة:
  - الاشتراك يستمر حتى `end_date`
  - ثم يصبح `CANCELLED` تلقائياً

### 9.3 ترقية/تخفيض الخطة

- من Free إلى Pro:
  - إنشاء اشتراك جديد
  - إنشاء فاتورة للفترة المتبقية أو كاملة
- من Pro إلى Pro+:
  - تحديث الخطة
  - إنشاء فاتورة للفرق (Pro-rated)
- من Pro إلى Free:
  - إلغاء الاشتراك
  - إذا كان هناك مبلغ مدفوع مقدماً: حسب سياسة الاسترداد

---

## 10. الأمان والصلاحيات

### 10.1 RBAC

- فقط الشركاء (role: `partner`) يمكنهم الوصول لـ endpoints الاشتراك
- فقط الشريك صاحب الاشتراك يمكنه رؤية فواتيره

### 10.2 Idempotency

- جميع العمليات المتغيرة تتطلب `Idempotency-Key`
- TTL: 24 ساعة

### 10.3 Audit Logging

- جميع عمليات الاشتراك تُسجل في audit log
- تسجيل: الشراء، الإلغاء، التجديد، معالجة الدفع

---

## 11. المهام المستقبلية (Future Enhancements)

1. **إشعارات:**
   - إشعارات عند حلول موعد التجديد
   - إشعارات عند تأخر الدفع
   - إشعارات عند إلغاء الاشتراك

2. **التقارير:**
   - تقارير مالية شهرية للشريك
   - تقارير عن استخدام مزايا Pro

3. **الاسترداد:**
   - سياسة استرداد Pro-rated للإلغاء المبكر
   - معالجة الاسترداد في Ledger

4. **التجديد اليدوي:**
   - إمكانية التجديد اليدوي قبل الموعد
   - خصم على التجديد المبكر

---

## 12. الخلاصة (Summary)

تم تنفيذ نظام محاسبي متكامل للاشتراك Pro للشريك يتضمن:

✅ **Entities:** SubscriptionEntity, SubscriptionInvoiceEntity  
✅ **Repositories:** SubscriptionRepository, SubscriptionInvoiceRepository  
✅ **Services:** SubscriptionService (محدث), SubscriptionBillingService (جديد)  
✅ **Controllers:** WltSubscriptionsController (محدث)  
✅ **API Endpoints:** Status, Plans, Checkout, Cancel, Invoices  
✅ **Scheduled Jobs:** التجديد التلقائي يومياً  
✅ **Wallet=Ledger Integration:** تسجيل جميع المعاملات في دفتر الأستاذ  
✅ **Runtime Variables:** دعم أسعار و إعدادات قابلة للتعديل  

النظام جاهز للاستخدام ويتكامل مع باقي النظام المالي (Wallet, Settlements).

---

**التاريخ:** 2025-01-15  
**الإصدار:** 1.0.0  
**الحالة:** ✅ مكتمل

