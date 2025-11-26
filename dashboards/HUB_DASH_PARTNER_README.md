# Partner Portal / بوابة الشريك
# HUB_DASH_PARTNER

## Description / الوصف

Partner store management and orders dashboard providing comprehensive functionality for partners to manage their stores, menus, orders, inventory, pricing, promotions, and financial settlements.

لوحة إدارة متاجر الشركاء والطلبات توفر وظائف شاملة للشركاء لإدارة متاجرهم وقوائمهم وطلباتهم ومخزونهم وتسعيرهم وعروضهم والتسويات المالية.

## Files / الملفات

- `HUB_DASH_PARTNER_OpenAPI.yaml` - API specifications (comprehensive partner operations)
- `HUB_DASH_PARTNER_SCREENS_CATALOG.csv` - Screen definitions (26 screens, comprehensive partner portal)
- `HUB_DASH_PARTNER_TRACEABILITY.csv` - Traceability matrix (40 traces, complete partner operations linking)
- `HUB_DASH_PARTNER_RUNTIME_VARS_CATALOG.json` - Runtime configuration (12 variables, partner behavior control)

## Services / الخدمات

DSH, ARB, FIN

## Tags / العلامات

DASH-PARTNER

## Key Screens / الشاشات الرئيسية

### Dashboard & Overview / لوحة التحكم والنظرة العامة
- **DASH_PARTNER_DASHBOARD** - Main dashboard with KPIs and statistics
- **DASH_PARTNER_OVERVIEW** - Comprehensive performance overview

### Store Management / إدارة المتاجر
- **DASH_PARTNER_STORES_LIST** - List of registered stores
- **DASH_PARTNER_STORE_DETAIL** - Store details and configuration

### Menu & Products / القوائم والمنتجات
- **DASH_PARTNER_MENUS** - Food menus management
- **DASH_PARTNER_MENU_ITEMS** - Menu items management
- **DASH_PARTNER_ITEM_DETAIL** - Item details

### Order Management / إدارة الطلبات
- **DASH_PARTNER_ORDERS_LIST** - Incoming orders list
- **DASH_PARTNER_ORDER_DETAIL** - Order details
- **DASH_PARTNER_ORDER_ACCEPT** - Accept order
- **DASH_PARTNER_ORDER_READY** - Mark order as ready
- **DASH_PARTNER_ORDER_REJECT** - Reject order

### Business Operations / العمليات التجارية
- **DASH_PARTNER_INVENTORY** - Inventory management
- **DASH_PARTNER_PRICING** - Pricing profiles management
- **DASH_PARTNER_PROMOTIONS** - Promotions and discounts management
- **DASH_PARTNER_COUPONS** - Promotional coupons management

### Store Settings / إعدادات المتجر
- **DASH_PARTNER_AVAILABILITY** - Store availability management
- **DASH_PARTNER_HOURS** - Working hours management
- **DASH_PARTNER_DELIVERY** - Delivery modes management

### Communication / التواصل
- **DASH_PARTNER_CHAT_THREADS** - Customer chat threads
- **DASH_PARTNER_CHAT_MESSAGES** - Chat messages
- **DASH_PARTNER_INBOUND_MESSAGES** - Inbound messages
- **DASH_PARTNER_MEDIA** - Media management

### Financial / المالي
- **DASH_PARTNER_SETTLEMENTS** - Financial settlements
- **DASH_PARTNER_SETTLEMENT_REQUESTS** - Settlement requests
- **DASH_PARTNER_SETTLEMENT_DETAIL** - Settlement details

## Development / التطوير

- All API operations are defined in the OpenAPI specification
- Screen flows are documented in the SCREENS_CATALOG (26 screens)
- Runtime configuration is managed through RUNTIME_VARS_CATALOG (12 variables)
- Traceability ensures proper linking between UI and backend operations (40 traces)

جميع عمليات API معرّفة في مواصفات OpenAPI والشاشات موثقة في SCREENS_CATALOG (26 شاشة) وإعدادات وقت التشغيل مدارة من خلال RUNTIME_VARS_CATALOG (12 متغير) والتتبع يضمن الربط الصحيح بين الواجهة والخلفية (40 تتبع).
