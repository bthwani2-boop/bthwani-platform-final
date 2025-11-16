## DSH Runtime Vars Usage (SRV-DSH-01 v2.2)

هذا الملحق يلخّص أهم متغيّرات التشغيل المرتبطة بـDSH، ويُبيّن أين تُستخدم (Code / Docs) وما هو دورها. يركّز على المتغيّرات الفعّالة في v2.2 وليس جميع VAR\_\* في المنصة.

### 1. طلبات، محاولات، إلغاء، Stacking

| Var Key | Scope | Default | Usage (Code / Service) | Purpose |
|--------|-------|---------|------------------------|---------|
| `VAR_DSH_DELIVERY_ATTEMPTS_MAX` | DSH | 3 | مذكور في `srv-dsh.md` (2.2.1, 2.3, 15.4)؛ منطق التنفيذ في `DshCaptainsService` (محاولات التوصيل لكل طلب) | الحد الأقصى لعدد محاولات التوصيل قبل التصعيد للعمليات |
| `VAR_DSH_DELIVERY_ATTEMPTS_WINDOW_MIN` | DSH | 30 | موثّق في `srv-dsh.md` (Delivery Attempts Policy) | نافذة الوقت الدنيا بين محاولات التوصيل |
| `VAR_DSH_DELIVERY_WAIT_PER_ATTEMPT_MIN` | DSH | 5 | موثّق في `srv-dsh.md` | زمن الانتظار قبل كل محاولة توصيل (captain waits before marking attempt) |
| `VAR_DSH_CANCEL_FREE_WINDOW_MIN` | DSH | 3 | موثّق بوضوح في `srv-dsh.md` (1.2, 2.1, 3.2)؛ يُستخدم ضمن منطق الإلغاء في `DshOrdersService` | نافذة الإلغاء المجاني من وقت إنشاء الطلب |
| `VAR_DSH_STACKING_MAX` | DSH | 2 | موثّق في `srv-dsh.md` (1.1, 2.3, 15.4)؛ يُستخدم في `DshCaptainsService` عند إسناد الطلبات | الحد الأقصى لعدد الطلبات المتراكبة لكل كابتن |
| `VAR_DSH_PRICING_TIMEOUT_MS` | DSH | 30000 | موثّق في `srv-dsh.md` (1.2, 15.4)؛ يُستخدم في تسعير DSH وThwani عبر محرك التسعير والـOpenAPI pipeline | زمن المهلة الأقصى لتسعير الطلب قبل تطبيق fallback |

### 2. قنوات الإشعارات وSLA الشركاء

| Var Key | Scope | Default | Usage | Purpose |
|--------|-------|---------|--------|---------|
| `VAR_DLS_PARTNER_ACCEPT_SLA_MIN` | DSH | 4 | موثّق في `srv-dsh.md` (2.2, 4.1, 4.6)، ومستخدم في سيناريو “Partner Reminder Automation T+4m” في الـdocs/الدشم | زمن الانتظار قبل إرسال أول تذكير للشريك لقبول الطلب |
| `VAR_NOTIF_DEDUP_WINDOW_MIN` | GLOBAL | 10 | موثّق في `srv-dsh.md` (4.1, 4.3) + ملفات explainar للتطبيقات/الداشبورد | نافذة منع التكرار لتذكيرات الشركاء |
| `VAR_NOTIF_CHANNEL_PRIORITY` | GLOBAL | `["wa","sms","push"]` | موثّق في `srv-dsh.md` (4.2, 4.6) + `docs/explainar/apps/*.md` | ترتيب قنوات التذكير (واتساب ثم SMS ثم Push) |
| `VAR_NOTIF_WA_TEMPLATE` | GLOBAL | `partner_accept_reminder_v1` | في `srv-dsh.md` + ملفات explainar، ومربوط بتكوين القوالب | اسم قالب واتساب لتذكير الشريك |
| `VAR_NOTIF_SMS_TEMPLATE` | GLOBAL | `partner_accept_reminder_v1` | مماثل أعلاه | اسم قالب SMS fallback |
| `VAR_NOTIF_PARTNER_RATE_PER_15MIN` | GLOBAL | 3 | موثّق في `srv-dsh.md` (4.3) | الحد الأقصى لعدد تذكيرات الشريك لكل 15 دقيقة |
| `VAR_NOTIF_ESCALATE_MIN` | GLOBAL | 6 | موثّق في `srv-dsh.md` (2.2, 4.1, 4.5) | زمن التصعيد لـOps عند عدم الرد |
| `VAR_LINK_PARTNER_ORDER_BASE` | GLOBAL | `https://app.bthwani.com/partner/orders/` | موثّق في `srv-dsh.md` (4.4) + `app-partner.md` | قاعدة روابط الويب لفتح تفاصيل الطلب للشريك |
| `VAR_DEEPLINK_PARTNER_ORDER_BASE` | GLOBAL | `bthwani-partner://orders/` | موثّق في `srv-dsh.md` (4.4) | قاعدة deeplink لفتح الطلب في تطبيق الشريك |

### 3. الحوافز والخصومات والكوبونات

المصدر الرسمي لتعريف الحوافز هو `registry/dsh_incentives.json`، مع اتصال مباشر بـVARs في `RUNTIME_VARS_CATALOG.csv`.

| Var Key | Scope | Default | Usage | Purpose |
|--------|-------|---------|--------|---------|
| `VAR_DSH_SUB_USER_PRO_ENABLED` | DSH | true | `dsh_incentives.json` (subscriptions.user_plans) + `srv-dsh.md` (15.1) | تفعيل خطة اشتراك User Pro |
| `VAR_DSH_SUB_USER_PRO_MAX_FREE_ORDERS` | DSH | 2 | نفس المصادر | عدد التوصيلات المجانية لكل دورة |
| `VAR_DSH_SUB_USER_PRO_PCT_DISCOUNT` | DSH | 30 | نفس المصادر | نسبة خصم رسوم التوصيل لمشتركي برو |
| `VAR_DSH_SUB_USER_FAMILY_ENABLED` | DSH | false | `dsh_incentives.json` + `srv-dsh.md` | تفعيل خطة العائلة Family |
| `VAR_DSH_SUB_USER_FAMILY_MAX_MEMBERS` | DSH | 5 | نفس المصادر | الحد الأقصى لعدد أفراد العائلة |
| `VAR_DSH_SUB_PARTNER_PRO_ENABLED` | DSH | true | `dsh_incentives.json` + `srv-dsh.md` | تفعيل خطة Partner Pro للشركاء |
| `VAR_DSH_SUB_PARTNER_PRO_COMMISSION_PCT` | DSH | 8 | `dsh_incentives.json` + `srv-dsh.md` + قسم التسويات | نسبة عمولة المنصة بعد الاشتراك في Partner Pro |
| `VAR_DSH_DISC_SUPERMARKET_WEEKEND_ENABLED` | DSH | true | `dsh_incentives.json` (discount_rules) + `srv-dsh.md` (15.2) | تفعيل خصم نهاية الأسبوع للسوبرماركت |
| `VAR_DSH_DISC_SUPERMARKET_WEEKEND_PCT` | DSH | 15 | نفس | نسبة خصم رسوم التوصيل في نهاية الأسبوع |
| `VAR_DSH_DISC_LARGE_BASKET_ENABLED` | DSH | true | `dsh_incentives.json` + `srv-dsh.md` | تفعيل خصم السلة الكبيرة |
| `VAR_DSH_DISC_LARGE_BASKET_MIN_TOTAL` | DSH | 30000 | نفس | حد أدنى لقيمة السلة لخصم السلة الكبيرة |
| `VAR_DSH_COUPONS_ENABLED` | DSH | false | `dsh_incentives.json` (coupon_definitions) + `srv-dsh.md` | مفتاح تشغيل نظام الكوبونات |
| `VAR_DSH_COUPON_WELCOME10_MAX_DISCOUNT_YER` | DSH | 2000 | `dsh_incentives.json` + `srv-dsh.md` | الحد الأقصى لخصم كوبون WELCOME10 |
| `VAR_DSH_COUPON_FREEDLV_SM_MAX_DISCOUNT_YER` | DSH | 1500 | `dsh_incentives.json` + `srv-dsh.md` | الحد الأقصى لكوبون التوصيل المجاني FREEDLV_SM |
| `VAR_DSH_REWARDS_POINTS_PER_1000_YER` | DSH | 1 | `rewards_program.earning_rules` + `srv-dsh.md` | عدد النقاط لكل 1000 YER بعد الخصومات |
| `VAR_DSH_REWARDS_USER_PRO_MULTIPLIER` | DSH | 1.5 | نفس | مضاعف النقاط لمشتركي برو |
| `VAR_DSH_REWARDS_SUPERMARKET_WEEKEND_MULTIPLIER` | DSH | 2 | نفس | مضاعف نقاط السوبرماركت نهاية الأسبوع |
| `VAR_DSH_REWARDS_POINTS_PER_1000YER_DISCOUNT` | DSH | 100 | نفس | عدد النقاط المطلوبة لخصم 1000 YER |
| `VAR_DSH_REWARDS_MAX_DISCOUNT_PCT_PER_ORDER` | DSH | 50 | نفس | أقصى نسبة خصم بالنقاط لكل طلب |
| `VAR_DSH_REWARDS_EXPIRY_DAYS` | DSH | 365 | نفس | مدة صلاحية النقاط |
| `VAR_DSH_MIN_NET_TOTAL_YER` | DSH | 1000 | `dsh_incentives.json.stackin_policy` + `srv-dsh.md` (1.2, 3.3, 15) | أدنى صافي إجمالي بعد الخصومات |
| `VAR_DSH_MAX_TOTAL_DISCOUNT_PCT` | DSH | 80 | نفس | الحد الأعلى لنسبة الخصومات المتراكمة |
| `VAR_DSH_REWARDS_MASS_REDEEM_THRESHOLD_YER` | DSH | 20000 | جديد في الكتالوج + موثّق في `srv-dsh.md` (15.3) | عتبة استرداد واحدة تستلزم Step-Up |
| `VAR_DSH_REWARDS_MASS_REDEEM_DAILY_LIMIT_YER` | DSH | 50000 | جديد + موثّق | الحد الأقصى لاستردادات النقاط اليومية لكل مستخدم |

### 4. COD, CoD Exposure, Captain Float & Wallet Change

| Var Key | Scope | Default | Usage | Purpose |
|--------|-------|---------|--------|---------|
| `VAR_COD_COVERAGE_RATIO` | WLT | 0.5 | `srv-dsh.md` (11.1), WLT docs | نسبة تغطية COD من float الكباتن |
| `VAR_RIDER_COD_CAP` | WLT | 200000 | `srv-dsh.md` (11.1, 11.3) + WLT | الحد الأقصى لمبلغ COD الذي يمكن أن يحمله الكابتن |
| `VAR_COD_FLOAT_MIN` | WLT | 50000 | نفس | الحد الأدنى للـfloat المطلوب للكابتن لقبول COD |
| `VAR_VENDOR_SETTLEMENT_EXCEPTION_MIN` | GLOBAL/WLT | 10000 | `srv-dsh.md` (11.2)، WLT docs | العتبة التي تحدد متى تكون رسوم الإيداع على الشريك أو على المنصة |
| `VAR_WLT_SETTLEMENT_BATCH_SIZE_MAX` | GLOBAL/WLT | 500 | `srv-dsh.md` (11.3), WLT docs | حجم دفعات التسوية في WLT |
| `VAR_DSH_WALLET_CHANGE_ENABLED` | DSH | false | `srv-dsh.md` (11.4.2) | تفعيل سيناريو فكة CoD عبر المحفظة لطلبات DSH فقط |
| `VAR_DSH_WALLET_CHANGE_MAX_PER_ORDER_YER` | DSH | 1000 | `srv-dsh.md` (11.4.2) | سقف الفكة الإلكترونية لكل طلب |
| `VAR_RIDER_MAX_WALLET_CHANGE_PER_DAY_YER` | WLT | 5000 | `srv-dsh.md` (11.4.2) | سقف الفكة الإلكترونية اليومية لكل كابتن |

### 5. Idempotency, Webhooks, Step-Up, Privacy

| Var Key | Scope | Default | Usage | Purpose |
|--------|-------|---------|--------|---------|
| `VAR_IDEMPOTENCY_TTL_HOURS` | GLOBAL | 24 | `srv-dsh.md` (5, 3.1) + حارس G-IDEMPOTENCY | مدة صلاحية مفاتيح Idempotency في مخزن مركزي |
| `VAR_WEBHOOK_REPLAY_WINDOW_SEC` | GLOBAL | 300 | `srv-dsh.md` (5, Webhooks) | نافذة منع إعادة تشغيل Webhooks (حارس HMAC≤300s) |
| `VAR_STEPUP_SESSION_EXPIRY_MIN` | GLOBAL | 5 | `srv-dsh.md` (5, Guards) | مدة صلاحية جلسة Step-Up قبل إعادة التحقق |
| `VAR_POD_RETENTION_DAYS` | GLOBAL | 180 | `srv-dsh.md` (PoD/Privacy) | مدة الاحتفاظ بصور إثبات التسليم وفق G-PRIVACY-EXPORT |

### 6. البحث، الكتالوج، التصنيفات

| Var Key | Scope | Default | Usage | Purpose |
|--------|-------|---------|--------|---------|
| `VAR_MPC_PRICE_ROUNDING_MODE` | GLOBAL | ROUND_HALF_UP | `srv-dsh.md` (catalog/pricing), MPC docs | سياسة تقريب أسعار YER |
| `VAR_MPC_DEFAULT_LOCALE` | GLOBAL | ar | `srv-dsh.md`, SEO/search | اللغة الافتراضية لعرض بيانات الكتالوج |
| `VAR_DSH_CATALOG_IMPORT_MAX_ROWS` | GLOBAL | 5000 | `srv-dsh.md` (14) | الحد الأقصى لصفوف الاستيراد في كل عملية |
| `VAR_DSH_CATALOG_BULK_RATE_LIMIT` | GLOBAL | 10 | نفس | عدد استيرادات الكتالوج المسموح بها لكل ساعة |
| `VAR_DSH_CATALOG_MODERATION_REQUIRED` | GLOBAL | true | نفس | اشتراط moderation قبل نشر المنتجات |
| `VAR_DSH_CATALOG_SAFETY_STOCK_MIN` | GLOBAL | 5 | نفس | حد أمان المخزون الافتراضي |
| `VAR_DSH_CATALOG_SENSITIVE_POLICY` | GLOBAL | restricted | نفس | سياسة التعامل مع السلع الحساسة (RBAC profile) |
| `VAR_SEARCH_AUTOSUGGEST_ENABLED` | GLOBAL | true | `srv-dsh.md` (Unified Search) | تفعيل Typeahead/Autosuggest |
| `VAR_SEARCH_AUTOSUGGEST_MIN_CHARS` | GLOBAL | 2 | نفس | أدنى عدد حروف لتفعيل الاقتراحات الفورية |

### 7. متغيّرات إعداد الخدمة (من خلال `DshConfig`)

هذه المتغيّرات تُقرَأ في `services/srv-dsh/src/config/dsh.config.ts` من `process.env.*`، وبعضها لا يزال خارج `RUNTIME_VARS_CATALOG.csv` رسميًا (legacy/env-level). يفضّل نقلها تدريجيًا إلى الكتالوج/Control Plane.

```startLine:endLine:services/srv-dsh/src/config/dsh.config.ts
export const DSH_CONFIG = {
  ORDER_TIMEOUT_MINUTES: parseInt(process.env.VAR_DSH_ORDER_TIMEOUT_MINUTES || '30', 10),
  MAX_ORDER_ITEMS: parseInt(process.env.VAR_DSH_MAX_ORDER_ITEMS || '50', 10),
  MAX_DELIVERY_RADIUS_KM: parseInt(process.env.VAR_DSH_MAX_DELIVERY_RADIUS_KM || '20', 10),
  ESTIMATED_DELIVERY_BUFFER_MINUTES: parseInt(process.env.VAR_DSH_ESTIMATED_DELIVERY_BUFFER_MINUTES || '15', 10),
  CHAT_RETENTION_DAYS: parseInt(process.env.VAR_DSH_CHAT_RETENTION_DAYS || '30', 10),
  PARTNER_ONBOARDING_REVIEW_HOURS: parseInt(process.env.VAR_DSH_PARTNER_ONBOARDING_REVIEW_HOURS || '24', 10),
} as const;
```

- **Recommendation**: توحيد هذه المفاتيح مع `RUNTIME_VARS_CATALOG.csv` (إضافة مفاتيح VAR\_DSH\_* المقابلة) وربطها بالـControl Plane؛ حاليًا تعتبر إعدادات بيئية (env) خاصة بـDSH.


