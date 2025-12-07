# لوحة تسويق BThwani Platform / BThwani Platform Marketing Dashboard

## نظرة عامة / Overview

لوحة تسويق شاملة لمنصة BThwani تغطي جميع جوانب التسويق الرقمي من إدارة الحملات إلى تحليلات الأداء.

A comprehensive marketing dashboard for the BThwani platform covering all aspects of digital marketing from campaign management to performance analytics.

## الملفات / Files

- **HUB_DASH_MARKETING_OpenAPI.yaml** - مواصفات API الكاملة (25 عملية)
- **HUB_DASH_MARKETING_SCREENS_CATALOG.csv** - تعريفات الشاشات الشاملة (25 شاشة)
- **HUB_DASH_MARKETING_TRACEABILITY.csv** - مصفوفة التتبع الكاملة (25 عملية)
- **HUB_DASH_MARKETING_RUNTIME_VARS_CATALOG.json** - متغيرات التشغيل (8 متغيرات)

## الميزات الأساسية / Core Features

### إدارة الحملات / Campaign Management
- إنشاء وإدارة حملات التسويق عبر الرسائل النصية والواتساب والبريد الإلكتروني
- جدولة الحملات وتتبع حالة الإرسال
- قوالب وأتمتة متقدمة للحملات

### إدارة المشتركين / Subscriber Management
- قوائم المشتركين مع فلترة متقدمة
- استيراد المشتركين من ملفات CSV/Excel
- إدارة الموافقات والانسحابات مع الامتثال لقوانين الخصوصية

### اختبار القنوات / Channel Testing
- اختبار إرسال الرسائل النصية والواتساب
- التحقق من صحة القوالب والمحتوى
- مراقبة حالة التسليم والوصول

### Webhooks والتكاملات / Webhooks & Integrations
- استقبال ردود الفعل من العملاء
- معالجة تأكيدات التسليم
- حماية من التكرار والهجمات

### تحليلات التسويق / Marketing Analytics
- مؤشرات الأداء الرئيسية (KPIs)
- تحليلات الاتجاهات والأداء
- تقارير شاملة للحملات

### إدارة المحتوى / App Content Management
- إدارة أسعار وصور العروض في التطبيق
- إدارة صور المنتجات المعروضة
- تحديث الألوان والثيمات البصرية
- إدارة المحتوى العام والإعلانات

### صفحة الهبوط / Landing Page Management
- تحديث محتوى وتصميم صفحة الهبوط
- تتبع التحويلات وتحليلات الأداء
- تحسين تجربة المستخدم

### التكامل مع فيسبوك / Facebook Integration
- إدارة حملات الإعلانات على فيسبوك
- رؤى وتحليلات الإعلانات
- إدارة حملات وسائل التواصل الاجتماعي

### الترقيات والعروض / Promotions Management
- إنشاء وإدارة العروض الترويجية
- جدولة العروض الخاصة والموسمية
- تتبع أداء العروض

### حملات التفاعل / User Engagement Campaigns
- بناء حملات تفاعل مخصصة
- زيادة التفاعل واحتفاظ المستخدمين
- استهداف الشرائح المختلفة من المستخدمين

### إدارة الشركاء / Partner Monitoring
- مراقبة أداء شركاء DSH
- مراجعة الطلبات المعلقة للشراكة
- تحليلات الأداء والمبيعات

## متغيرات التشغيل / Runtime Variables

| المتغير | الوصف | القيمة الافتراضية |
|----------|--------|-------------------|
| VAR_MKT_CHANNEL_SMS_RATE_LIMIT | الحد الأقصى للرسائل النصية في الساعة | 100 |
| VAR_MKT_CHANNEL_WA_RATE_LIMIT | الحد الأقصى لرسائل الواتساب في الساعة | 50 |
| VAR_MKT_WEBHOOK_RETRY_ATTEMPTS | عدد محاولات إعادة webhook | 3 |
| VAR_MKT_CAMPAIGN_DRAFT_TIMEOUT_MINUTES | مهلة حذف المسودات (بالدقائق) | 60 |
| VAR_MKT_SUBSCRIBER_LIST_MAX_SIZE | الحد الأقصى لحجم قائمة المشتركين | 100,000 |
| VAR_MKT_CONSENT_AUDIT_RETENTION_DAYS | مدة الاحتفاظ بسجلات الموافقات | 2,555 يوم |
| VAR_MKT_ANALYTICS_RETENTION_MONTHS | مدة الاحتفاظ بالتحليلات | 24 شهر |
| VAR_MKT_BULK_IMPORT_BATCH_SIZE | حجم دفعة الاستيراد بالجملة | 1,000 |

## تدفق الشاشات / Screen Flow

Campaigns List → Create Campaign → Campaign Details → Edit Campaign → Send Campaign

Subscriber Management → Import Subscribers → Consent Management (Opt-in/Opt-out)

Channel Testing (SMS/WhatsApp) → Webhook Monitoring (SMS/WhatsApp)

App Content Management → Offers & Pricing → Products Images → Colors & Themes → General Content

Landing Page Management → Facebook Integration → Social Media Campaigns

Promotions Management → User Engagement Campaigns → Content Analytics

Analytics Dashboard → Campaign Management → Partner Monitoring

## عمليات API / API Operations

### عمليات الحملات / Campaign Operations
- `GET /api/mkt/campaigns` - عرض قائمة الحملات
- `POST /api/mkt/campaigns` - إنشاء حملة جديدة
- `GET /api/mkt/campaigns/{id}` - عرض تفاصيل حملة
- `PATCH /api/mkt/campaigns/{id}` - تحديث حملة
- `POST /api/mkt/campaigns/{id}/send` - إرسال حملة

### عمليات المشتركين / Subscriber Operations
- `GET /api/mkt/subscribers` - عرض قائمة المشتركين
- `POST /api/mkt/subscribers/import` - استيراد مشتركين
- `POST /api/mkt/consent/opt-in` - الموافقة على الاشتراك
- `POST /api/mkt/consent/opt-out` - إلغاء الاشتراك

### عمليات القنوات / Channel Operations
- `POST /api/mkt/channels/sms/test` - اختبار إرسال SMS
- `POST /api/mkt/channels/whatsapp/test` - اختبار إرسال WhatsApp
- `POST /api/mkt/webhooks/inbound/sms` - webhook الرسائل النصية الواردة
- `POST /api/mkt/webhooks/inbound/whatsapp` - webhook WhatsApp الواردة

### عمليات محتوى التطبيق / App Content Operations
- `POST /api/mkt/app-content/offers/pricing` - إدارة أسعار وصور العروض
- `POST /api/mkt/app-content/products/images` - إدارة صور المنتجات
- `POST /api/mkt/app-content/colors` - إدارة الألوان والثيمات
- `POST /api/mkt/app-content/general` - إدارة المحتوى العام
- `GET /api/mkt/app-content/analytics` - تحليلات محتوى التطبيق

### صفحة الهبوط ووسائل التواصل / Landing Page & Social Media
- `POST /api/mkt/landing-page` - إدارة صفحة الهبوط
- `POST /api/mkt/facebook` - إدارة التكامل مع فيسبوك

### الترقيات والتفاعل / Promotions & Engagement
- `POST /api/mkt/promotions` - إدارة الترقيات والعروض الخاصة
- `POST /api/mkt/engagement` - بناء حملات التفاعل مع المستخدمين

### التحليلات والإدارة / Analytics & Management
- `GET /api/admin/dash_marketing_analytics` - تحليلات التسويق الشاملة
- `POST /api/admin/dash_marketing_campaigns` - إدارة الحملات المتقدمة
- `GET /api/dls/partners/pending` - مراقبة الشركاء المعلقين

## البنية المعمارية / Architecture

### نمط التصميم / Design Pattern
- **واجهة برمجة تطبيقات RESTful** - للتكامل مع أنظمة خارجية
- **نموذج CQRS** - فصل عمليات القراءة عن الكتابة
- **أنماط الحراسات** - حماية من الهجمات والإساءة

### الأمان والحماية / Security & Guards
- **Bearer Token Authentication** - مصادقة آمنة للواجهات
- **Rate Limiting** - منع الإساءة في استخدام API
- **Webhook HMAC Validation** - حماية webhooks من التزييف
- **Idempotency Keys** - ضمان عدم تكرار العمليات
- **Privacy Guards** - حماية بيانات المستخدمين الشخصية

### مراقبة وتتبع / Monitoring & Tracing
- **Trace Headers** - تتبع الطلبات عبر النظام
- **Audit Logging** - تسجيل جميع العمليات للمراجعة
- **Performance Metrics** - مراقبة الأداء والاستجابة

## التطوير والاختبار / Development & Testing

### متطلبات التطوير / Development Requirements
- **Node.js 18+** - بيئة تشغيل JavaScript
- **TypeScript 4.9+** - للكتابة الآمنة للكود
- **NestJS Framework** - إطار عمل الخدمات الخلفية
- **Prisma ORM** - للتفاعل مع قاعدة البيانات

### اختبارات / Testing
- **Unit Tests** - اختبار الوحدات المستقلة
- **Integration Tests** - اختبار التكامل بين المكونات
- **E2E Tests** - اختبارات شاملة للمسارات الكاملة
- **Load Testing** - اختبار الأداء تحت ضغط

### CI/CD Pipeline
- **Automated Testing** - تشغيل الاختبارات تلقائياً
- **Code Quality Checks** - فحص جودة الكود
- **Security Scanning** - فحص الثغرات الأمنية
- **Performance Monitoring** - مراقبة الأداء

## الحراسات والامتثال / Guards & Compliance

### حراسات الأمان / Security Guards
- **G-AUTH** - التحقق من الهوية والصلاحيات
- **G-RATE-LIMIT** - الحد من معدل الطلبات
- **G-IDEM** - ضمان عدم تكرار العمليات
- **G-WEBHOOK-HMAC** - حماية webhooks
- **G-ANTI-REPLAY** - منع إعادة استخدام الطلبات

### حراسات الامتثال / Compliance Guards
- **G-PRIVACY-EXPORT** - تصدير البيانات الشخصية
- **G-PRIVACY-RETENTION** - الاحتفاظ بالبيانات حسب القانون
- **G-AUDIT-IMMUTABLE** - عدم قابلية تعديل السجلات
- **G-CONSENT-MANAGEMENT** - إدارة الموافقات

### حراسات الأداء / Performance Guards
- **G-PAGINATION** - تقسيم النتائج للأداء
- **G-CACHING** - تخزين مؤقت للبيانات المتكررة
- **G-BULK-IMPORT** - استيراد البيانات بالجملة

## الامتثال والخصوصية / Compliance & Privacy

### GDPR والخصوصية / GDPR & Privacy
- **Data Minimization** - جمع الحد الأدنى من البيانات
- **Consent Management** - إدارة موافقات المستخدمين
- **Right to Erasure** - حق حذف البيانات
- **Data Portability** - نقل البيانات بين الأنظمة

### الاحتفاظ بالبيانات / Data Retention
- **Marketing Data** - 24 شهر للبيانات التسويقية
- **Consent Audit** - 7 سنوات لسجلات الموافقات
- **Analytics Data** - حسب متطلبات العمل

### الأمان التشغيلي / Operational Security
- **Encryption at Rest** - تشفير البيانات المخزنة
- **Encryption in Transit** - تشفير البيانات أثناء النقل
- **Access Controls** - التحكم في الوصول للبيانات
- **Audit Trails** - مسارات التدقيق للتغييرات

## الدعم والصيانة / Support & Maintenance

### التوثيق / Documentation
- **OpenAPI Specification** - مواصفات API شاملة
- **Architecture Diagrams** - رسوم بيانية للمعمارية
- **Runbooks** - إجراءات التشغيل والصيانة

### المراقبة / Monitoring
- **Application Metrics** - مقاييس أداء التطبيق
- **Business KPIs** - مؤشرات الأداء التجارية
- **Error Tracking** - تتبع وتحليل الأخطاء
- **Performance Alerts** - تنبيهات الأداء

### النسخ الاحتياطي والاستعادة / Backup & Recovery
- **Database Backups** - نسخ احتياطية لقاعدة البيانات
- **Configuration Backups** - نسخ احتياطية للإعدادات
- **Disaster Recovery** - خطط الاستعادة من الكوارث

---

**تاريخ آخر تحديث / Last Updated:** 2025-11-26
**الإصدار / Version:** 1.0.0
**المسؤول / Responsible:** BThwani Platform Team
