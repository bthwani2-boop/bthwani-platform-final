# Partner Portal / بوابة الشريك

## Description / الوصف

Partner store management and orders

## Files / الملفات

- `HUB_DASH_PARTNER_OpenAPI.yaml` - API specifications (29 paths, 35 operations, 531 schemas)
- `HUB_DASH_PARTNER_SCREENS_CATALOG.csv` - Screen definitions (32 screens, comprehensive partner portal)
- `HUB_DASH_PARTNER_TRACEABILITY.csv` - Traceability matrix (49 traces, complete partner operations linking)
- `HUB_DASH_PARTNER_RUNTIME_VARS_CATALOG.json` - Runtime configuration (34 variables, partner behavior control)

## Services / الخدمات

DSH, ARB

## Tags / العلامات

DASH-PARTNER

## Architecture / الهيكل

This dashboard is part of the BThwani Platform's comprehensive dashboard system, providing dedicated functionality for partner store management and orders.

هذه اللوحة جزء من نظام لوحات التحكم الشامل في منصة بثواني، وتوفر وظائف مخصصة لpartner store management and orders.

## Key Screens / الشاشات الرئيسية

### Dashboard & Overview / لوحة التحكم والنظرة العامة

- **DASH_PARTNER_DASHBOARD** - لوحة المؤشرات الرئيسية والإحصائيات
- **DASH_PARTNER_OVERVIEW** - نظرة عامة شاملة على الأداء

### Store Management / إدارة المتاجر

- **DASH_PARTNER_STORES_LIST** - قائمة المتاجر المسجلة
- **DASH_PARTNER_STORE_DETAIL** - تفاصيل متجر محدد وإعداده

### Menu & Products / القوائم والمنتجات

- **DASH_PARTNER_MENUS** - إدارة القوائم الغذائية
- **DASH_PARTNER_MENU_ITEMS** - عناصر القائمة
- **DASH_PARTNER_ITEM_DETAIL** - تفاصيل عنصر محدد

### Order Management / إدارة الطلبات

- **DASH_PARTNER_ORDERS_LIST** - قائمة الطلبات الواردة
- **DASH_PARTNER_ORDER_DETAIL** - تفاصيل طلب محدد
- **DASH_PARTNER_ORDER_ACCEPT** - قبول الطلب
- **DASH_PARTNER_ORDER_READY** - الطلب جاهز
- **DASH_PARTNER_ORDER_REJECT** - رفض الطلب

### Business Operations / العمليات التجارية

- **DASH_PARTNER_INVENTORY** - إدارة المخزون
- **DASH_PARTNER_PRICING** - إدارة التسعير
- **DASH_PARTNER_PROMOTIONS** - إدارة العروض
- **DASH_PARTNER_COUPONS** - إدارة الكوبونات

### Store Settings / إعدادات المتجر

- **DASH_PARTNER_AVAILABILITY** - إدارة التوفر
- **DASH_PARTNER_HOURS** - ساعات العمل
- **DASH_PARTNER_DELIVERY** - طرق التوصيل

### Communication / التواصل

- **DASH_PARTNER_CHAT_THREADS** - محادثات العملاء
- **DASH_PARTNER_CHAT_MESSAGES** - رسائل المحادثة
- **DASH_PARTNER_INBOUND_MESSAGES** - الرسائل الواردة
- **DASH_PARTNER_MEDIA** - إدارة الوسائط

### Financial / المالي

- **DASH_PARTNER_SETTLEMENTS** - التسويات المالية
- **DASH_PARTNER_SETTLEMENT_REQUESTS** - طلبات التسوية
- **DASH_PARTNER_SETTLEMENT_DETAIL** - تفاصيل التسوية

### Support & Complaints / الدعم والشكاوى

- **DASH_PARTNER_SUPPORT_TICKETS** - قائمة شكاوى الشريك
- **DASH_PARTNER_SUPPORT_TICKET_DETAIL** - تفاصيل شكوى محددة
- **DASH_PARTNER_SUPPORT_TICKET_CREATE** - فتح شكوى جديدة

### Onboarding & Field Data / الانضمام وبيانات الميداني

- **DASH_PARTNER_ONBOARDING_HISTORY** - تاريخ انضمام الشريك وبيانات التطبيق الميداني
- **DASH_PARTNER_ONBOARDING_DOCUMENTS** - المستندات الأولية من التطبيق الميداني

## Development / التطوير

- All API operations are defined in the OpenAPI specification (29 paths, 35 operations)
- Screen flows are documented in the SCREENS_CATALOG (32 screens)
- Runtime configuration is managed through RUNTIME_VARS_CATALOG (34 variables)
- Traceability ensures proper linking between UI and backend operations (49 traces)

جميع عمليات API معرّفة في مواصفات OpenAPI (29 مسار، 35 عملية) والشاشات موثقة في SCREENS_CATALOG (32 شاشة) وإعدادات وقت التشغيل مدارة من خلال RUNTIME_VARS_CATALOG (34 متغير) والتتبع يضمن الربط الصحيح بين الواجهة والخلفية (49 تتبع).
