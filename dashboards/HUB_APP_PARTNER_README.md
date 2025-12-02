# تطبيق الشريك / Partner App

## نظرة عامة / Overview

تطبيق موبايل شامل للشركاء في منصة BThwani يتيح لهم إدارة أعمالهم اليومية بكفاءة عالية.

A comprehensive mobile application for BThwani platform partners to efficiently manage their daily business operations.

## الملفات / Files

- **HUB_APP_PARTNER_OpenAPI.yaml** - مواصفات API الكاملة (55 عملية)
- **HUB_APP_PARTNER_SCREENS_CATALOG.csv** - تعريفات الشاشات الشاملة (55 شاشة)
- **HUB_APP_PARTNER_TRACEABILITY.csv** - مصفوفة التتبع الكاملة (55 عملية)
- **HUB_APP_PARTNER_RUNTIME_VARS_CATALOG.json** - متغيرات التشغيل (15 متغيراً)

## الميزات الأساسية / Core Features

### إدارة الطلبات / Order Management
- عرض قائمة الطلبات مع الفلترة المتقدمة
- قبول/رفض الطلبات مع أسباب
- تتبع حالة الطلب خلال مراحل التحضير والتسليم
- عرض تفاصيل الطلب المفصلة

### التواصل والدردشة / Communication & Chat
- نظام دردشة فورية مع العملاء
- إرسال الرسائل والصور والمرفقات
- تتبع حالة قراءة الرسائل
- إشعارات فورية للرسائل الجديدة

### إدارة المنتجات والمخزون / Product & Inventory Management
- إضافة وتعديل وحذف المنتجات
- إدارة صور المنتجات (حتى 5 صور لكل منتج)
- مراقبة المخزون وضبط الكميات
- تنبيهات المخزون المنخفض

### إدارة المتاجر / Store Management
- تحديث مناطق التغطية الجغرافية
- إدارة سياسات التوصيل والتسعير
- جدولة أوقات الاستلام والتوصيل
- إعدادات التشغيل التلقائي

### إدارة المالية / Financial Management
- عرض المحفظة المالية والرصيد المتاح
- تتبع المعاملات المالية التاريخية
- مراقبة عمليات التسوية المالية
- إدارة الحسابات البنكية

### إدارة الملف الشخصي / Profile Management
- تحديث بيانات الشريك والمتجر
- رفع وإدارة المستندات المطلوبة
- إعدادات الخصوصية والأمان
- إدارة إعدادات الإشعارات

### التحليلات والتقارير / Analytics & Reports
- إحصائيات الأداء اليومية
- تحليلات المبيعات والإيرادات
- تقييم رضا العملاء
- الأوقات الأكثر ازدحاماً

## متغيرات التشغيل / Runtime Variables

| المتغير | الوصف | القيمة الافتراضية |
|----------|--------|-------------------|
| VAR_APP_PARTNER_SESSION_TIMEOUT_MINUTES | مهلة انتهاء الجلسة | 30 دقيقة |
| VAR_APP_PARTNER_ORDER_REFRESH_INTERVAL_SECONDS | تحديث قائمة الطلبات | 30 ثانية |
| VAR_APP_PARTNER_CHAT_POLLING_INTERVAL_SECONDS | فحص الرسائل الجديدة | 10 ثواني |
| VAR_APP_PARTNER_MAX_ORDERS_PER_DAY | الحد الأقصى للطلبات يومياً | 200 طلب |
| VAR_APP_PARTNER_INVENTORY_LOW_THRESHOLD | حد تنبيه المخزون المنخفض | 10% |
| VAR_APP_PARTNER_AUTO_ACCEPT_TIMEOUT_SECONDS | مهلة القبول التلقائي | 120 ثانية |
| VAR_APP_PARTNER_MAX_PRODUCT_IMAGES | الحد الأقصى لصور المنتج | 5 صور |
| VAR_APP_PARTNER_WALLET_MIN_WITHDRAWAL_AMOUNT | الحد الأدنى للسحب | 100 ريال |
| VAR_APP_PARTNER_NOTIFICATION_BATCH_SIZE | حجم دفعة الإشعارات | 50 إشعار |
| VAR_APP_PARTNER_OFFLINE_DATA_RETENTION_DAYS | الاحتفاظ بالبيانات المحلية | 7 أيام |
| VAR_APP_PARTNER_LOCATION_UPDATE_INTERVAL_MINUTES | تحديث الموقع الجغرافي | 5 دقائق |
| VAR_APP_PARTNER_MAX_SLOTS_PER_DAY | الحد الأقصى للفترات الزمنية | 8 فترات |
| VAR_APP_PARTNER_DOCUMENT_MAX_SIZE_MB | الحد الأقصى لحجم المستند | 10 ميجابايت |
| VAR_APP_PARTNER_ORDER_HISTORY_RETENTION_MONTHS | الاحتفاظ بتاريخ الطلبات | 12 شهر |
| VAR_APP_PARTNER_PUSH_NOTIFICATION_ENABLED | تفعيل الإشعارات | مفعل |

## تدفق الشاشات / Screen Flow

### Authentication Flow
Login → OTP Verification → Dashboard

### Orders Management
Orders List → Order Details → Accept/Reject → Chat → Timeline → Notes

### Products Management
Products List → Add Product → Product Details → Edit Product → Delete Product

### Store Management
Store Home → Policies Settings → Zones Management → Slots Management

### Finance Management
Finance Home → Wallet → Transactions → Settlements → Bank Accounts

### Profile Management
Profile → Settings → Documents → Notifications

## عمليات API / API Operations

### Authentication / المصادقة
- `POST /api/auth/login` - تسجيل الدخول
- `POST /api/auth/verify` - التحقق من رمز OTP

### Dashboard / لوحة التحكم
- `GET /api/partner/dashboard` - بيانات لوحة التحكم
- `GET /api/partner/stats` - الإحصائيات التفصيلية
- `GET /api/dls/analytics` - تحليلات الأداء

### Orders Management / إدارة الطلبات
- `GET /api/dls/orders/partner` - قائمة الطلبات
- `GET /api/dls/orders/{order_id}` - تفاصيل الطلب
- `POST /api/dls/orders/{order_id}/accept` - قبول الطلب
- `POST /api/dls/orders/{order_id}/reject` - رفض الطلب
- `POST /api/dls/orders/{order_id}/prepare` - بدء التحضير
- `POST /api/dls/orders/{order_id}/ready` - تأكيد الجاهزية
- `POST /api/dls/orders/{order_id}/dispatch` - إرسال للتوصيل
- `POST /api/dls/orders/{order_id}/cancel` - إلغاء الطلب

### Chat & Communication / الدردشة والتواصل
- `GET /api/dls/orders/{order_id}/chat/messages` - رسائل الدردشة
- `POST /api/dls/orders/{order_id}/chat/messages` - إرسال رسالة
- `POST /api/dls/orders/{order_id}/chat/read-ack` - تأكيد القراءة

### Order Notes & Timeline / الملاحظات والخط الزمني
- `GET /api/dls/orders/{order_id}/notes` - ملاحظات الطلب
- `POST /api/dls/orders/{order_id}/notes` - إضافة ملاحظة
- `GET /api/dls/orders/{order_id}/timeline` - الخط الزمني

### Products Management / إدارة المنتجات
- `GET /api/dls/products/partner` - قائمة المنتجات
- `POST /api/dls/products` - إنشاء منتج
- `GET /api/dls/products/{product_id}` - تفاصيل المنتج
- `PATCH /api/dls/products/{product_id}` - تحديث المنتج
- `DELETE /api/dls/products/{product_id}` - حذف المنتج

### Inventory Management / إدارة المخزون
- `GET /api/dls/inventory` - قائمة المخزون
- `PATCH /api/dls/inventory/{item_id}` - تحديث المخزون
- `POST /api/dls/partners/me/inventory/adjust` - ضبط المخزون

### Store Configuration / إعدادات المتجر
- `GET /api/dls/partners/me/zones` - مناطق التغطية
- `PATCH /api/dls/partners/me/zones` - تحديث المناطق
- `GET /api/dls/partners/me/policies` - سياسات التوصيل
- `PATCH /api/dls/partners/me/policies` - تحديث السياسات
- `GET /api/dls/partners/me/slots` - الفترات الزمنية
- `POST /api/dls/partners/me/slots` - إنشاء فترة
- `PATCH /api/dls/partners/me/slots/{slot_id}` - تحديث فترة
- `DELETE /api/dls/partners/me/slots/{slot_id}` - حذف فترة

### Financial Operations / العمليات المالية
- `GET /api/wlt/wallet` - معلومات المحفظة
- `GET /api/wlt/wallet/balance` - الرصيد الحالي
- `GET /api/wlt/wallet/transactions` - معاملات المحفظة
- `GET /api/wlt/settlements` - قائمة التسويات
- `GET /api/wlt/settlements/{settlement_id}` - تفاصيل التسوية
- `GET /api/wlt/wallet/summary` - ملخص المالية

### Profile & Settings / الملف الشخصي والإعدادات
- `GET /api/partner/profile` - عرض الملف الشخصي
- `PATCH /api/partner/profile` - تحديث الملف الشخصي
- `GET /api/partner/settings` - عرض الإعدادات
- `PATCH /api/partner/settings` - تحديث الإعدادات

### Bank Accounts / الحسابات البنكية
- `GET /api/partner/bank-accounts` - قائمة الحسابات
- `POST /api/partner/bank-accounts` - إضافة حساب
- `PATCH /api/partner/bank-accounts/{account_id}` - تحديث حساب
- `DELETE /api/partner/bank-accounts/{account_id}` - حذف حساب

### Documents Management / إدارة المستندات
- `GET /api/partner/documents` - قائمة المستندات
- `POST /api/partner/documents` - رفع مستند
- `PATCH /api/partner/documents/{document_id}` - تحديث مستند
- `DELETE /api/partner/documents/{document_id}` - حذف مستند

### Notifications / الإشعارات
- `GET /api/notifications` - قائمة الإشعارات
- `GET /api/notifications/{notification_id}` - تفاصيل الإشعار
- `GET /api/notifications/settings` - إعدادات الإشعارات
- `PATCH /api/notifications/settings` - تحديث إعدادات الإشعارات

### Onboarding / التهيئة الأولية
- `GET /api/partner/onboarding/splash` - شاشة البداية
- `GET /api/partner/onboarding` - بيانات التهيئة

## البنية المعمارية / Architecture

### نمط التصميم / Design Pattern
- **Mobile-First Design** - تصميم موبايل أولاً
- **Offline-First Approach** - العمل دون اتصال بالإنترنت
- **Real-time Updates** - تحديثات فورية للبيانات
- **Progressive Web App** - تطبيق ويب تقدمي

### الأمان والحماية / Security & Guards
- **JWT Token Authentication** - مصادقة آمنة
- **Biometric Authentication** - مصادقة بيومترية
- **Data Encryption** - تشفير البيانات
- **Session Management** - إدارة الجلسات الآمنة

### التخزين والمزامنة / Storage & Sync
- **Local SQLite Database** - قاعدة بيانات محلية
- **Background Sync** - مزامنة في الخلفية
- **Conflict Resolution** - حل التعارضات
- **Data Compression** - ضغط البيانات

## التطوير والاختبار / Development & Testing

### متطلبات التطوير / Development Requirements
- **React Native 0.72+** - إطار عمل التطبيق
- **Expo SDK 49+** - منصة التطوير
- **TypeScript 4.9+** - الكتابة الآمنة للكود
- **Redux Toolkit** - إدارة الحالة

### مكتبات رئيسية / Key Libraries
- **React Navigation** - التنقل بين الشاشات
- **Axios** - طلبات HTTP
- **AsyncStorage** - التخزين المحلي
- **React Native Paper** - مكونات واجهة المستخدم

### اختبارات / Testing
- **Jest** - اختبارات الوحدات
- **React Native Testing Library** - اختبارات المكونات
- **Detox** - اختبارات E2E
- **MS App Center** - توزيع التطبيق

## الامتثال والجودة / Compliance & Quality

### معايير الجودة / Quality Standards
- **Material Design Guidelines** - إرشادات التصميم
- **WCAG 2.1 AA** - إمكانية الوصول
- **iOS Human Interface Guidelines** - إرشادات iOS
- **Android Material Design** - تصميم Android

### الأداء / Performance
- **App Size < 50MB** - حجم التطبيق
- **Cold Start < 3s** - وقت البدء البارد
- **Memory Usage < 100MB** - استخدام الذاكرة
- **Battery Impact < 5%** - تأثير البطارية

### المراقبة والتحليلات / Monitoring & Analytics
- **Firebase Analytics** - تحليلات الاستخدام
- **Crashlytics** - تتبع الأخطاء
- **Performance Monitoring** - مراقبة الأداء
- **User Feedback** - ملاحظات المستخدمين

## التوزيع والنشر / Distribution & Deployment

### متاجر التطبيقات / App Stores
- **Google Play Store** - متجر أندرويد
- **Apple App Store** - متجر iOS
- **Huawei AppGallery** - متجر هواوي
- **Internal Testing** - الاختبار الداخلي

### CI/CD Pipeline
- **GitHub Actions** - التكامل المستمر
- **Expo Application Services** - خدمات الإصدار
- **CodePush** - تحديثات أوتوماتيكية
- **Beta Testing** - اختبار النسخة التجريبية

### إدارة الإصدارات / Version Management
- **Semantic Versioning** - ترقيم الإصدارات
- **Release Notes** - ملاحظات الإصدار
- **Rollback Strategy** - استراتيجية التراجع
- **Feature Flags** - تفعيل الميزات

---

**تاريخ آخر تحديث / Last Updated:** 2025-11-26
**الإصدار / Version:** 1.0.0
**المسؤول / Responsible:** BThwani Platform Team
