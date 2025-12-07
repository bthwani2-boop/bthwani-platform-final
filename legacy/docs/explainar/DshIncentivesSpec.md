## DSH Incentives Specification (SRV-DSH-01 v2.2)

هذه الوثيقة تخرج تفاصيل `registry/dsh_incentives.json` إلى مواصفة نصية منظمة، مع ربطها بالـLedger والحوكمة والحراس.

### 1. Meta & Global Assumptions

- **Service Code**: DSH  
- **Currency**: YER  
- **Wallet Mode**: `Wallet=Ledger` — لا توجد "محفظة بنكية"؛ كل الحركات قيود Ledger فقط.  
- **Source of Truth**: الملف `registry/dsh_incentives.json` هو المستودع الرسمي لتعريف:
  - خطط الاشتراك للمستخدم والشريك
  - مستويات الكباتن
  - الخصومات التلقائية
  - الكوبونات
  - برنامج النقاط (Rewards) وقواعد الاسترداد
- **Runtime Vars**: الحقول الرقمية الحساسة مربوطة بمفاتيح في `runtime/RUNTIME_VARS_CATALOG.csv` (مثل `VAR_DSH_SUB_USER_PRO_PCT_DISCOUNT`, `VAR_DSH_MIN_NET_TOTAL_YER`، إلخ).

---

### 2. Subscription Plans

#### 2.1 User Plans

- **Plans**:
  - `sub_user_pro_monthly` (بثواني برو - شهري)
  - `sub_user_family_yearly` (بثواني فاميلي - سنوي)
- **Key Features**:
  - خصومات على رسوم التوصيل (نسبة مئوية + حد أدنى بعد الخصم)
  - حصص توصيل مجانية لكل دورة
  - مضاعفات نقاط (Rewards multipliers)
  - أولوية في التوجيه والدعم
- **Ledger View**:
  - أي خصم ناتج عن الاشتراك ينتج **خط Ledger مستقل** (discount line) مع `funding_source` (غالبًا المنصة).
  - رسوم الاشتراك نفسها (إن فُعّلت ماليًا) تُعالج كخدمة مستقلة في WLT، منفصلة عن طلبات DSH.
- **Governance**:
  - اشتراك واحد نشط لكل مستخدم.
  - تغييرات الخصومات والحصص تمر عبر Control Plane مع Step-Up و`audit_log`.

#### 2.2 Partner Plans

- **Plan**: `sub_partner_pro` (الشريك المميز)
- **Effects**:
  - تخفيض العمولة الافتراضية (مثلاً من 12% إلى 8%).
  - Boost في ترتيب الظهور (ranking).
  - شارة featured + أدوات تسويق.
- **Ledger View**:
  - عند احتساب عمولة الشريك في التسويات، يأخذ المحرك في الاعتبار:
    - `default_commission_pct_without_plan` مقابل `base_commission_pct` للمشتركين.
  - الفرق في العمولة يظهر في Ledger كجزء من إيرادات المنصة (حساب عمولة DSH).

---

### 3. Captain Levels

- **Levels**: `captain_bronze`, `captain_silver`, `captain_gold`, `captain_elite`.
- **Parameters**:
  - `min_orders_per_month`, `min_rating`, `share_pct_of_delivery_fee`, `priority_score`.
- **Runtime Vars**:
  - `VAR_DSH_CAPTAIN_BRONZE_SHARE_PCT`, `VAR_DSH_CAPTAIN_SILVER_SHARE_PCT`, `VAR_DSH_CAPTAIN_GOLD_SHARE_PCT`, `VAR_DSH_CAPTAIN_ELITE_SHARE_PCT`.
- **Ledger View**:
  - الـdelivery_fee لكل طلب يُقسَّم إلى:
    - حصة الكابتن (Captain Share).
    - حصة المنصة (Platform Share).
  - كل جزء ينتج line item خاص به في Ledger، ما يسهّل مراقبة العوائد لكل مستوى.

---

### 4. Automatic Discounts

#### 4.1 Supermarket Weekend Discount

- **Rule ID**: `disc_supermarket_weekend`
- **Scope**: Service = DSH, City = Sanaa, Category = supermarket, Days = FRI/SAT.
- **Effect**:
  - خصم نسبة مئوية من `delivery_fee` (مثلاً 15%) مع سقف `max_discount_yer`.
- **Funding**:
  - `mode: "hybrid"`, `platform_pct: 50`, `partner_pct: 50`.
- **Ledger Mapping**:
  - عند تطبيق الخصم:
    - يُنشأ خطان في Ledger:
      - خط خصم على حساب المنصة.
      - خط خصم على حساب الشريك.

#### 4.2 Large Basket Discount

- **Rule ID**: `disc_large_basket`
- **Scope**: Service = DSH, Cities = ALL, Categories = ALL.
- **Effect**:
  - خصم مبلغ ثابت على `delivery_fee` عند تجاوز `min_basket_total_yer`.
- **Funding**:
  - `mode: "platform"`: المنصة تتحمل 100% من الخصم.
- **Ledger Mapping**:
  - خط خصم واحد على حساب خصومات المنصة.

---

### 5. Coupons (Promo Codes)

#### 5.1 WELCOME10

- **Code**: `WELCOME10`
- **Scope**:
  - Service = DSH, Cities = ALL, Categories = ALL, eligible_user_types = new_users_only.
- **Effect**:
  - خصم 10% من `basket_total` حتى `max_discount_yer`.
- **Limits**:
  - استخدام واحد لكل مستخدم، حد عالمي لعدد الاستخدامات، حد أدنى للسلة.
- **Ledger View**:
  - الخصم ممول بالكامل من المنصة (`mode: "platform"`)، يظهر كخط خصم على حساب خصومات التسويق.

#### 5.2 FREEDLV_SM

- **Code**: `FREEDLV_SM`
- **Scope**:
  - Service = DSH, City = Sanaa, Category = supermarket.
- **Effect**:
  - توصيل مجاني حتى حد أقصى `max_discount_yer`.
- **Funding**:
  - `mode: "hybrid"` (مثلاً 60% منصة، 40% شريك).
- **Ledger View**:
  - خط خصم يُقسّم بحسب نسب التمويل بين المنصة والشريك.

---

### 6. Rewards (Points) — Earn & Redeem

#### 6.1 Earning Rules

- **Base Rate**:
  - `points_per_1000_yer` (مثلاً 1 نقطة لكل 1000 YER بعد الخصومات).
  - متغير: `VAR_DSH_REWARDS_POINTS_PER_1000_YER`.
- **Multipliers**:
  - User Pro: مضاعف 1.5x (`VAR_DSH_REWARDS_USER_PRO_MULTIPLIER`).
  - Supermarket Weekend Boost: 2x (`VAR_DSH_REWARDS_SUPERMARKET_WEEKEND_MULTIPLIER`).
- **Ledger View**:
  - كسب النقاط = لا ينتج حركة نقدية فورًا، لكنه:
    - يُسجل في جدول loyalty/rewards.
    - عند الاسترداد فقط يتحول إلى خصم مالي (مع line item في Ledger).

#### 6.2 Redemption Rules

- **Conversion**:
  - 100 نقطة ⇔ 1,000 YER (`VAR_DSH_REWARDS_POINTS_PER_1000YER_DISCOUNT`).
- **Limits**:
  - `VAR_DSH_REWARDS_MAX_DISCOUNT_PCT_PER_ORDER` (مثلاً 50%).
  - `VAR_DSH_MIN_NET_TOTAL_YER` و`VAR_DSH_MAX_TOTAL_DISCOUNT_PCT` يحكمان stacking النهائي.
- **Ledger View**:
  - عند استرداد النقاط:
    - يُمثَّل الخصم كـline item مع `funding_source` (منصة/برنامج ولاء).
    - يتم تخفيض رصيد النقاط للمستخدم في نظام الولاء.

#### 6.3 Expiry & Anti-Fraud

- **Expiry**:
  - `VAR_DSH_REWARDS_EXPIRY_DAYS` (مثلاً 365 يومًا)، مع فترة سماح في `dsh_incentives.json`.
- **Anti-Fraud**:
  - earn only بعد `status=completed`.
  - revocation on refund أو cancel.
  - mass redeem يتطلب Step-Up.
- **Mass Redeem Thresholds (v2.2)**:
  - `VAR_DSH_REWARDS_MASS_REDEEM_THRESHOLD_YER`: أي عملية استرداد نقاط تنتج خصم ≥ هذا المتغير تتطلب Step-Up + تسجيل في `rewards_audit_log`.
  - `VAR_DSH_REWARDS_MASS_REDEEM_DAILY_LIMIT_YER`: إجمالي خصومات الاسترداد اليومية لكل مستخدم؛ عند تجاوزه يمكن:
    - فرض Step-Up إضافي.
    - أو إرسال إشعار لمكتب المخاطر.

---

### 7. Stacking Order & Guardrails

- **Stacking Order** (كما في `dsh_incentives.json` و`srv-dsh.md`):
  1. Base price (basket + delivery)
  2. Subscription discounts
  3. Automatic discounts
  4. Rewards redemption
  5. Coupon
- **Guardrails**:
  - `min_net_total_yer` و`max_total_discount_pct` (الموصولان بـ `VAR_DSH_MIN_NET_TOTAL_YER`, `VAR_DSH_MAX_TOTAL_DISCOUNT_PCT`).
  - منع الوصول إلى صافي إجمالي سلبي أو صفر.
- **Ledger View**:
  - كل خطوة في السلسلة تنتج تعديلًا (adjustment) في `order.pricing.adjustments` مع `source`, `target`, `amount`, `metadata`.
  - كل تعديل يقابله قيد Ledger مستقل، ما يمكّن تتبع تأثير كل طبقة حوافز على الإيرادات.

---

### 8. Incentives & Ledger Invariants

- جميع الحوافز (اشتراكات، خصومات تلقائية، كوبونات، Rewards) تخضع لحارس:
  - **`G-LEDGER-INVARIANTS`**: كل تغيير في السعر يجب أن يكون:
    - متوازنًا محاسبيًا (debit/credit).
    - منسوبًا لمصدر تمويل واضح.
- **Execution Path (مبسّط)**:
  1. `DshOrdersService` يستدعي `DshIncentivesService.applyIncentives()`.
  2. يعود هيكل `adjustments` + `guardrailViolations`.
  3. تُحدّث `order.pricing` وتُستخدم القيمة النهائية في `WltService.authorizePayment`.
  4. WLT تُحوّل adjustments إلى قيود Ledger فعلية (حسب funding_source والـaccounts).


