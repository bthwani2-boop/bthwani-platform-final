# تحليل شامل للدومينات المستخدمة في منصة بثواني

## ملخص التنفيذ
تم إجراء تحليل دقيق وعميق 100% لجميع الدومينات المستخدمة في المشروع بناءً على الوثائق الرسمية والكود المصدري.

---

## 1. الدومينات الرئيسية المعتمدة (bthwani.com)

### 1.1 بيئة الإنتاج (Production)

#### **`bthwani.com`** - الموقع الرئيسي (Landing / Website)
**الوظيفة:**
- الموقع الرئيسي التعريفي والتسويقي للمنصة
- عرض معلومات المنصة والخدمات التسع
- روابط تحميل التطبيقات (APP-USER, APP-PARTNER, APP-CAPTAIN, APP-FIELD)
- الصفحات القانونية (Terms of Service, Privacy Policy, Cookies Policy)
- وصف عام للسوق والهوية التجارية

**سياسات SEO والفهرسة:**
- ✅ **مسموح للفهرسة** في محركات البحث
- ✅ **Sitemap مفعّل** (XML sitemap)
- ✅ **Structured Data** (Schema.org)
- ✅ **Robots.txt: Allow**
- ✅ **Canonical tags** للصفحات

**سياسات الأمان:**
- للقراءة فقط (read-only)
- GET requests فقط مع cache/proxy
- لا يسمح بـ POST/PUT/PATCH/DELETE
- أي بيانات من DSH يجب أن تمر عبر cache/proxy مع TTL صريح

**التفاعل مع الخدمات:**
- Deep links إلى `app.bthwani.com` للتسجيل والاستخدام
- CTAs تشير إلى `app.bthwani.com/install`

---

#### **`app.bthwani.com`** - تطبيق الويب للمستخدمين (Web App)
**الوظيفة:**
- واجهة استخدام ويب بديل عن تطبيق الموبايل (APP-USER)
- واجهة دخول/تسجيل المستخدمين
- استعراض الخدمات (DSH, KNZ, AMN, ESF, SND, ARB, MRF, KWD)
- إدارة الحساب الشخصي
- إدارة الطلبات والرحلات
- Progressive Web Application (PWA) مع دعم محدود للعمل offline

**سياسات SEO والفهرسة:**
- ❌ **noindex** - ممنوع الفهرسة
- ❌ **Disallow** للروبوتات
- ❌ **ليس موقع محتوى/SEO** بل تطبيق تفاعلي
- ✅ **Deep Links** مفعّلة للتطبيقات (bthwani://)
- ✅ **Canonical tags** تشير إلى `bthwani.com` عند الحاجة

**سياسات الأمان:**
- يستهلك API من `api.bthwani.com` مع RBAC=user
- JWT HttpOnly cookies + CSRF token للعمليات التي تغير الحالة
- CORS مسموح فقط من هذا الدومين
- Sessions محمية بـ SameSite=Lax

**التفاعل مع الخدمات:**
- يستهلك جميع الخدمات عبر `api.bthwani.com`
- Service modes قابلة للتكوين عبر runtime variables

---

#### **`admin.bthwani.com`** - لوحة التحكم الرئيسية الموحدة (Unified Admin Console)
**الوظيفة:**
- **لوحة رئيسية موحدة** تحتوي على جميع لوحات التحكم الأخرى كتبويبات رئيسية
- نقطة الدخول الموحدة لجميع الوظائف الإدارية والعملياتية
- **التبويبات الرئيسية** (Main Tabs):
  - **Admin Tab**: إدارة الخدمات، المستخدمين، الحوكمة، SSoT، الحُرّاس، السياسات، المتغيرات التشغيلية
  - **Ops Tab**: مراقبة الطلبات والرحلات (DSH, AMN, SND)
  - **Support Tab**: تذاكر الدعم، متابعة المستخدمين (DSH, AMN, ARB, ESF, MRF)
  - **Marketing Tab**: الحملات، العروض، Marketplace (KNZ, DSH)
  - **Fleet Tab**: إدارة الكباتن، التتبع (AMN, DSH)
  - **BI Tab**: ذكاء الأعمال، تحليلات متقدمة (جميع الخدمات)
  - **SSOT Tab**: متابعة القرارات والمستندات (جميع الخدمات)
  - **Security Tab**: الحوادث الأمنية، السياسات (WLT, ESF, MRF, ARB)

**الهيكل:**
- لوحة موحدة (Unified Console) مع تبويبات رئيسية
- كل تبويب يحتوي على لوحة تحكم متخصصة
- Navigation موحد عبر جميع اللوحات
- إعدادات الحوكمة والتحكم المركزي

**الخدمات المدعومة:**
- جميع الخدمات: DSH, ARB, ESF, SND, KNZ, WLT, KWD, MRF, AMN

**سياسات SEO والفهرسة:**
- ❌ **Disallow** بالكامل للروبوتات
- ❌ **noindex** - ممنوع الفهرسة
- ✅ **وصول داخلي فقط** - محمي بالكامل
- ✅ **RBAC** - Role-Based Access Control مطلوب لكل تبويب

**سياسات الأمان:**
- يستهلك API من `api.bthwani.com`
- CORS مسموح من `api.bthwani.com`
- Step-Up authentication للعمليات الحساسة
- Audit logging لجميع العمليات عبر جميع التبويبات
- Privacy masking في تبويب Support (خصوصية عالية)

**الحالة:**
- ⏳ **DRAFT** - لم ينتهي التصميم بعد (حسب `DASHBOARDS_OVERVIEW.mdc`)
- **ملاحظة**: جميع اللوحات الفرعية (Ops, Support, Marketing, Fleet, BI, SSOT, Security) في حالة DRAFT

---

#### **`partner.bthwani.com`** - بوابة الشركاء (Partner Portal)
**الوظيفة:**
- Partner Portal للشركاء الخارجيين (أصحاب المتاجر والمقدّمين)
- تسجيل الشركاء الجدد (Onboarding)
- إدارة القوائم والعروض (Catalog Management)
- إدارة الطلبات والحجوزات (Orders & Bookings)
- تقارير مبسّطة للأداء
- تذاكر دعم للشركاء
- Backend-for-Frontend (BFF) API

**سياسات SEO والفهرسة:**
- ✅ **الجزء العام** (صفحة التعريف والتسجيل): **مسموح للفهرسة**
- ❌ **اللوحات المحمية** (بعد تسجيل الدخول): **ممنوع فهرستها / داخلية**
- ❌ **noindex** للواجهات المحمية

**سياسات الأمان:**
- يستهلك API من `api.bthwani.com`
- CORS مسموح من `api.bthwani.com`
- RBAC للشركاء (partner role)
- Idempotency-Key مطلوب للعمليات التي تغير الحالة

**التفاعل مع الخدمات:**
- DSH: إدارة الطلبات فقط (لا يتضمن KNZ)
- ARB: إدارة الحجوزات فقط
- WLT: قراءة فقط للـ ledger views، settlements، exports

---

#### **`fin.bthwani.com`** - لوحة المالية (Finance Dashboard)
**الوظيفة:**
- Finance Dashboard / Console (لوحة مالية داخلية)
- إدارة الـ Ledger (دفتر الأستاذ)
- التسويات مع الشركاء (Settlements)
- تقارير الـ Wallet والمحفظة
- المراقبة المالية (Financial Monitoring)
- إدارة Payouts (المدفوعات للشركاء)
- الحُرّاس المالية (G-LEDGER-INVARIANTS، Idempotency، Webhook HMAC)

**سياسات SEO والفهرسة:**
- ❌ **Disallow** بالكامل للروبوتات
- ❌ **noindex** - ممنوع الفهرسة
- ✅ **وصول داخلي فقط** - محمي بالكامل

**سياسات الأمان:**
- ✅ **Step-Up Authentication** مطلوب لجميع عمليات التسوية والموافقات
- ✅ **Dual-Sign Approval** مطلوب لجميع المدفوعات البنكية (حسابان متميزان)
- ✅ **RBAC** - Finance role مطلوب لجميع الشاشات
- ✅ **Idempotency-Key** مطلوب لجميع العمليات التي تغير الحالة
- ✅ **Privacy Masking** - جميع الصادرات يجب أن تحتوي على `mask_sensitive: true`
- ✅ **Audit Logging** - جميع العمليات المالية مسجلة بالكامل

**التفاعل مع الخدمات:**
- **WLT** (Primary): Ledger, Settlements, Payouts
- **DSH** (Primary): Order commissions tracking
- **ARB** (Secondary): Escrow transactions tracking

**الحالة:**
- ⏳ **DRAFT** - لم ينتهي التصميم بعد (حسب `DASHBOARDS_OVERVIEW.mdc`)

**ملاحظة مهمة:**
- `fin.bthwani.com` **منفصلة** عن `admin.bthwani.com`
- لوحة مالية مستقلة (ليست جزءاً من التبويبات في admin.bthwani.com)
- قد يتم الوصول إليها من داخل admin.bthwani.com عبر deep link أو redirect، لكنها دومين منفصل

---

#### **`api.bthwani.com`** - API الرئيسي (Core API)
**الوظيفة:**
- API الرئيسي للإنتاج لجميع الخدمات
- يستخدمه جميع الخدمات: DSH, ARB, ESF, SND, KNZ, WLT, KWD, MRF, AMN

**سياسات CORS:**
- CORS مسموح من:
  - `app.bthwani.com`
  - `partner.bthwani.com`
  - `admin.bthwani.com`
  - `fin.bthwani.com` (مفترض - للتحقق)

**سياسات الأمان:**
- JWT Bearer Authentication مطلوب
- Idempotency-Key إلزامي للعمليات التي تغير الحالة (writes)
- Webhooks تطبق HMAC signature و anti-replay ≤300s
- RBAC/ABAC للتحكم في الوصول

### 1.2 بيئة التطوير (Development)
- **`api-dev.bthwani.com`** - API للتطوير
  - بيئة التطوير لجميع الخدمات

### 1.3 بيئة الاختبار (Staging)
- **`api-stage.bthwani.com`** - API للاختبار
  - بيئة الاختبار لجميع الخدمات

---

## 2. دومينات الأخطاء والوثائق (Errors & Documentation)

### 2.1 دومين الأخطاء
- **`errors.bthwani.com`** - دومين موحد لأكواد الأخطاء
  - يستخدم في جميع الخدمات لتوثيق الأخطاء
  - أمثلة:
    - `https://errors.bthwani.com/amn/quote_expired`
    - `https://errors.bthwani.com/snd/provider_not_found`
    - `https://errors.bthwani.com/esf/missing_blood_type`
    - `https://errors.bthwani.com/field/partner_not_found`
    - `https://errors.bthwani.com/captain/not_eligible_amn`
    - `https://errors.bthwani.com/common/unexpected_error`

### 2.2 دومين API للأخطاء (في OpenAPI)
- **`https://api.bthwani.com/errors/`** - مسارات الأخطاء في API
  - `https://api.bthwani.com/errors/validation-error`
  - `https://api.bthwani.com/errors/unauthorized`
  - `https://api.bthwani.com/errors/forbidden`
  - `https://api.bthwani.com/errors/not-found`
  - `https://api.bthwani.com/errors/conflict`
  - `https://api.bthwani.com/errors/rate-limit`
  - `https://api.bthwani.com/errors/internal-error`

### 2.3 دومين المشاكل (Problems)
- **`https://api.bthwani.com/problems/forbidden`** - مستخدم في ABAC Guard

---

## 3. الدومينات الخارجية (External Domains)

### 3.1 دومينات Shein (لخدمة DSH)
- **`shein.com`** - دومين مسموح لروابط المنتجات
- **`m.shein.com`** - دومين الجوال المسموح
  - محفوظ في: `VAR_SHEIN_ALLOWED_DOMAINS`
  - يستخدم للتحقق من صحة روابط المنتجات

### 3.2 دومينات GitHub
- **`github.com`** - مستودع الكود
  - `https://github.com/bthwani1/bthwani-platform` - المستودع الرئيسي
  - `https://github.com/bthwani/knz` - مستودع خدمة KNZ (مرجع في Dockerfiles)
  - `git@github.com:bthwani1/bthwani-platform.git` - SSH URL

---

## 4. عناوين البريد الإلكتروني (Email Domains)

### 4.1 عناوين الدعم الرسمية
- **`support@bthwani.com`** - البريد الرسمي للدعم
  - مستخدم في جميع ملفات OpenAPI
  - مستخدم في جميع الخدمات

### 4.2 عناوين الخدمات المخصصة
- **`knz-team@bthwani.com`** - فريق خدمة KNZ
- **`knz-ci@bthwani.com`** - CI/CD لخدمة KNZ
- **`knz-support@bthwani.com`** - دعم خدمة KNZ
- **`security@bthwani.com`** - الأمان (للحالات الحرجة)

### 4.3 عناوين الاختبار/الأمثلة
- **`admin@bthwani.com`** - مستخدم في اختبارات KNZ
- **`test@example.com`** - عنوان اختبار عام
- **`store@example.com`** - مثال في DTOs
- **`ahmed@example.com`** - مثال في DTOs

---

## 5. عناوين Localhost (للتطوير المحلي)

### 5.1 منافذ الخدمات المحلية
- **`http://localhost:3000`** - الخدمة الرئيسية
  - API Base: `http://localhost:3000/api`
  - Swagger: `http://localhost:3000/api/docs`
  - Health: `http://localhost:3000/api/health/live`
  
- **`http://localhost:3001`** - خدمة Wallet (WLT)
  - `WLT_API_URL=http://localhost:3001`
  
- **`http://localhost:3002`** - خدمة DSH/Notifications
  - `DSH_API_URL=http://localhost:3002`
  - `NOTIFICATIONS_API_URL=http://localhost:3002`
  - `MAPS_API_URL=http://localhost:3002`
  
- **`http://localhost:3003`** - خدمة Identity/SSOT
  - `IDENTITY_API_URL=http://localhost:3003`
  - `SSOT_SERVICE_URL=http://localhost:3003`
  
- **`http://localhost:3004`** - خدمة Media Store
  - `MEDIA_STORE_URL=http://localhost:3004`
  
- **`http://localhost:3005`** - خدمة Notifications (Field)
  - `NOTIFICATIONS_API_URL=http://localhost:3005`

### 5.2 منافذ قواعد البيانات
- **`localhost:5432`** - PostgreSQL (افتراضي)
  - `postgresql://localhost:5432/bthwani_dev`
  - `postgresql://localhost:5432/bthwani`
  
- **`localhost:5433`** - PostgreSQL (اختبار)
  - `postgresql://postgres:test@localhost:5433/knz_test`
  
- **`localhost:5545`** - PostgreSQL (CI)
  - `postgresql://postgres:postgres@localhost:5545/kwd_ci`

### 5.3 منافذ Redis
- **`localhost:6379`** - Redis (افتراضي)
  - `redis://localhost:6379` (Cache)
  - `redis://localhost:6379` (Queue)

### 5.4 منافذ Elasticsearch
- **`localhost:9200`** - Elasticsearch
  - `ELASTICSEARCH_URL=http://localhost:9200`

### 5.5 منافذ التطبيقات
- **`localhost:4300`** - تطبيق KNZ Admin
  - `BASE_URL=http://localhost:4300`
  
- **`localhost:4310`** - خدمة KNZ (في Docker)

### 5.6 منافذ Playwright
- **`http://localhost:3000`** - Base URL للاختبارات
  - `PLAYWRIGHT_BASE_URL=http://localhost:3000`

---

## 6. Deep Links و Custom Schemes

### 6.1 Deep Links للتطبيقات
- **`bthwani-partner://orders/`** - Deep link لتطبيق الشريك
  - محفوظ في: `VAR_DEEPLINK_PARTNER_ORDER_BASE`
  - يستخدم لتوجيه الشركاء إلى التطبيق

---

## 7. ملخص حسب الفئة

### 7.1 دومينات الإنتاج (المعتمدة رسمياً)
1. `bthwani.com` - الموقع الرئيسي (Landing/Website) - ✅ SEO Enabled
2. `app.bthwani.com` - تطبيق الويب للمستخدمين - ❌ noindex
3. `admin.bthwani.com` - لوحة التحكم الإدارية - ❌ Disallow
4. `partner.bthwani.com` - بوابة الشركاء - ✅/❌ (عام: مسموح، محمي: Disallow)
5. `fin.bthwani.com` - لوحة المالية - ❌ Disallow
6. `api.bthwani.com` - API الرئيسي - Backend فقط

### 7.2 دومينات التطوير والاختبار
1. `api-dev.bthwani.com` - API للتطوير
2. `api-stage.bthwani.com` - API للاختبار

### 7.3 دومينات الأخطاء
1. `errors.bthwani.com` - موثق الأخطاء
2. `api.bthwani.com/errors/` - مسارات الأخطاء في API
3. `api.bthwani.com/problems/` - مسارات المشاكل

### 7.4 دومينات خارجية
1. `shein.com` - للتسوق الخارجي
2. `m.shein.com` - نسخة الجوال
3. `github.com` - مستودع الكود

### 7.5 عناوين البريد الإلكتروني
1. `support@bthwani.com` - الدعم الرسمي
2. `knz-team@bthwani.com` - فريق KNZ
3. `knz-ci@bthwani.com` - CI/CD
4. `knz-support@bthwani.com` - دعم KNZ
5. `security@bthwani.com` - الأمان

---

## 8. إحصائيات

- **إجمالي الدومينات الفريدة**: 16+ دومين
- **دومينات الإنتاج المعتمدة**: 6 (bthwani.com, app, admin, partner, fin, api)
- **دومينات التطوير/الاختبار**: 2 (api-dev, api-stage)
- **دومينات الأخطاء**: 2 (errors.bthwani.com, api.bthwani.com/errors)
- **دومينات خارجية**: 3 (shein.com, m.shein.com, github.com)
- **عناوين بريد إلكتروني**: 5+ عنوان
- **منافذ Localhost**: 10+ منفذ

---

## 9. ملاحظات مهمة

### 9.1 سياسات SEO والفهرسة
- **`bthwani.com`**: ✅ Allow + Sitemap + Structured Data (SEO-enabled)
- **`app.bthwani.com`**: ❌ noindex / Disallow (تطبيق تفاعلي، ليس محتوى)
- **`admin.bthwani.com`**: ❌ Disallow (داخلي فقط)
- **`partner.bthwani.com`**: ✅/❌ (الجزء العام: Allow، المحمي: Disallow)
- **`fin.bthwani.com`**: ❌ Disallow (داخلي فقط، مالي حساس)

### 9.2 سياسات CORS
- جميع الدومينات الإنتاجية محمية بـ CORS policies محددة
- `api.bthwani.com` يسمح بـ CORS من: app, partner, admin, fin (مفترض)

### 9.3 الأمان
- جميع الاتصالات تستخدم HTTPS في الإنتاج
- JWT Authentication مطلوب لجميع الدومينات المحمية
- Step-Up Authentication للعمليات الحساسة (خاصة في fin.bthwani.com)
- Dual-Sign Approval للمدفوعات البنكية في fin.bthwani.com

### 9.4 التكوين
- معظم الدومينات قابلة للتكوين عبر متغيرات البيئة
- Runtime Variables محفوظة في `RUNTIME_VARS_CATALOG.csv`
- بعض الدومينات قابلة للتكوين من لوحة التحكم (admin.bthwani.com)

### 9.5 التوثيق
- جميع الدومينات موثقة في ملفات OpenAPI (`oas/services/`)
- وثائق تفصيلية في `docs/explainar/web/` و `docs/explainar/dashboards/`
- Host policies موثقة في `web/README.md`

### 9.6 الحالة الحالية
- **`admin.bthwani.com`**: ⏳ DRAFT - لوحة موحدة تحتوي على جميع اللوحات كتبويبات (لم ينتهي التصميم)
- **`fin.bthwani.com`**: ⏳ DRAFT - لوحة مالية منفصلة (لم ينتهي التصميم)
- **جميع اللوحات الفرعية**: ⏳ DRAFT (Ops, Support, Marketing, Fleet, BI, SSOT, Security)
- **الدومينات الأخرى**: ✅ معتمدة ومفعلة (bthwani.com, app.bthwani.com, partner.bthwani.com, api.bthwani.com)

---

## 10. المراجع

### 10.1 الوثائق الرسمية
- ملفات OpenAPI في `oas/services/` - مواصفات API لكل خدمة
- `runtime/RUNTIME_VARS_CATALOG.csv` - متغيرات التشغيل
- `docs/explainar/web/` - وثائق أسطح الويب
- `docs/explainar/dashboards/` - وثائق لوحات التحكم
- `docs/Guidancefiles/DASHBOARDS_OVERVIEW.mdc` - نظرة شاملة على اللوحات
- `docs/Guidancefiles/ReposiGOV.mdc` - حوكمة المستودع والدومينات

### 10.2 ملفات التكوين
- `src/config/env.schema.ts` - مخطط متغيرات البيئة
- `web/README.md` - Host policies و CORS
- `web/webapp/SERVICES.md` - خدمات Web App
- `web/website/SERVICES.md` - خدمات الموقع التسويقي

### 10.3 ملفات الخدمات
- `docs/explainar/services/` - وثائق الخدمات التفصيلية
- `docs/explainar/dashboards/dash-finance.md` - وثائق لوحة المالية

---

## 11. جدول ملخص الدومينات المعتمدة

| الدومين | الوظيفة | SEO/F Indexing | CORS | الحالة |
|---------|---------|----------------|------|--------|
| `bthwani.com` | الموقع الرئيسي (Landing) | ✅ Allow + Sitemap | N/A | ✅ معتمد |
| `app.bthwani.com` | تطبيق الويب للمستخدمين | ❌ noindex | ✅ من api | ✅ معتمد |
| `admin.bthwani.com` | لوحة التحكم الموحدة (تحتوي على جميع اللوحات) | ❌ Disallow | ✅ من api | ⏳ DRAFT |
| `partner.bthwani.com` | بوابة الشركاء | ✅/❌ (عام/محمي) | ✅ من api | ✅ معتمد |
| `fin.bthwani.com` | لوحة المالية | ❌ Disallow | ✅ من api | ⏳ DRAFT |
| `api.bthwani.com` | API الرئيسي | N/A | ✅ للدومينات | ✅ معتمد |
| `api-dev.bthwani.com` | API للتطوير | N/A | N/A | ✅ معتمد |
| `api-stage.bthwani.com` | API للاختبار | N/A | N/A | ✅ معتمد |

---

**تاريخ التحليل**: 2025-01-15  
**نوع التحليل**: تحليل دقيق وعميق 100%  
**آخر تحديث**: 2025-01-15  
**المشروع**: bthwani-platform  
**الحالة**: ✅ محدث بناءً على الوثائق الرسمية والكود المصدري

