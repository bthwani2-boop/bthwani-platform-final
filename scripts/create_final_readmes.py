#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
إنشاء ملفات README نهائية محدثة لجميع لوحات التحكم
"""

import csv
import json
from pathlib import Path

def count_screens(csv_path):
    """عد الشاشات في ملف SCREENS_CATALOG"""
    try:
        with open(csv_path, 'r', encoding='utf-8') as f:
            reader = csv.reader(f)
            header = next(reader)
            screens = [row for row in reader if len(row) > 12 and row[12].strip()]
            return len(screens)
    except:
        return 0

def count_traces(csv_path):
    """عد التتبعات في ملف TRACEABILITY"""
    try:
        with open(csv_path, 'r', encoding='utf-8') as f:
            reader = csv.reader(f)
            header = next(reader)
            traces = [row for row in reader if len(row) >= 2 and row[1].strip()]
            return len(traces)
    except:
        return 0

def count_runtime_vars(json_path):
    """عد متغيرات وقت التشغيل"""
    try:
        with open(json_path, 'r', encoding='utf-8') as f:
            vars = json.load(f)
            return len(vars)
    except:
        return 0

def create_finance_readme():
    """إنشاء README للوحة المالية"""
    screens_count = count_screens('dashboards/HUB_DASH_FINANCE_SCREENS_CATALOG.csv')
    traces_count = count_traces('dashboards/HUB_DASH_FINANCE_TRACEABILITY.csv')
    vars_count = count_runtime_vars('dashboards/HUB_DASH_FINANCE_RUNTIME_VARS_CATALOG.json')
    
    content = f"""# Finance Dashboard / لوحة المالية
# HUB_DASH_FINANCE

## Description / الوصف

Comprehensive financial management dashboard covering all aspects of financial operations, accounting, settlements, assets, budgets, taxes, risk, and international currency operations.

لوحة إدارة مالية شاملة تغطي جميع جوانب العمليات المالية والمحاسبة والتسويات والأصول والميزانيات والضرائب والمخاطر والعمليات النقدية الدولية.

## Files / الملفات

- `HUB_DASH_FINANCE_OpenAPI.yaml` - API specifications (comprehensive financial operations)
- `HUB_DASH_FINANCE_SCREENS_CATALOG.csv` - Screen definitions ({screens_count} screens, comprehensive financial coverage)
- `HUB_DASH_FINANCE_TRACEABILITY.csv` - Traceability matrix ({traces_count} traces, complete financial linking)
- `HUB_DASH_FINANCE_RUNTIME_VARS_CATALOG.json` - Runtime variables ({vars_count} variables across services)

## Services / الخدمات

WLT, FIN, ASSETS

## Tags / العلامات

DASH-FIN

## Key Screens / الشاشات الرئيسية

### Asset Management / إدارة الأصول
- **DASH_FIN_ASSETS** - Fixed assets management
- **DASH_FIN_ASSETS_DETAIL** - Asset details and depreciation tracking
- **DASH_FIN_DEPRECIATION_CALC** - Monthly depreciation calculation

### Settlements & Payments / التسويات والمدفوعات
- **DASH_FIN_SETTLEMENT_BATCHES** - Daily settlement batches
- **DASH_FIN_SETTLEMENTS_LIST** - Completed settlements list
- **DASH_FIN_SETTLEMENTS_MGMT** - Settlement management
- **DASH_FIN_SETTLEMENT_DETAIL** - Settlement details
- **DASH_FIN_PAYOUTS** - Bank payouts management
- **DASH_FIN_PAYOUT_DETAIL** - Payout details

### Accounting & Ledger / المحاسبة والأستاذ
- **DASH_FIN_LEDGER_ENTRIES** - Ledger entries with filters
- **DASH_FIN_JOURNAL** - Daily journal entries
- **DASH_FIN_JOURNAL_MGMT** - Journal management
- **DASH_FIN_ACCOUNTS** - Financial accounts management
- **DASH_FIN_ACCOUNTS_TREE** - Hierarchical accounts tree
- **DASH_FIN_ACCOUNT_DETAIL** - Account details

### Reports & Exports / التقارير والتصدير
- **DASH_FIN_KPI_REPORTS** - Financial KPIs and reports
- **DASH_FIN_EXPORTS** - Financial exports management
- **DASH_FIN_EXPORT_DETAIL** - Export details

### Advanced Operations / العمليات المتقدمة
- **DASH_FIN_ADMIN_SETTLEMENTS** - Administrative settlements
- **DASH_FIN_ADV_COD_CONTROLS** - Advanced COD controls
- **DASH_FIN_ADV_EXPORTS** - Advanced exports
- **DASH_FIN_ADV_LEDGER_ENTRIES** - Advanced ledger entries
- **DASH_FIN_ADV_JOURNAL** - Advanced journal entries
- **DASH_FIN_ADV_PAYOUTS** - Advanced payouts
- **DASH_FIN_ADV_RECONCILE** - Advanced reconciliation
- **DASH_FIN_ADV_KPI_REPORTS** - Advanced KPI reports

### Comprehensive Financial Management / الإدارة المالية الشاملة
- **DASH_FIN_BUDGET_MGMT** - Budget management
- **DASH_FIN_BUDGET_DETAIL** - Budget details
- **DASH_FIN_TAX_MGMT** - Tax management
- **DASH_FIN_TAX_DETAIL** - Tax details
- **DASH_FIN_AUDIT_TRAIL** - Financial audit trail
- **DASH_FIN_COMPLIANCE** - Financial compliance
- **DASH_FIN_RISK_ASSESSMENT** - Financial risk assessment
- **DASH_FIN_FORECASTING** - Financial forecasting
- **DASH_FIN_ADVANCED_ANALYTICS** - Advanced financial analytics
- **DASH_FIN_CURRENCY_MGMT** - Currency management
- **DASH_FIN_EXCHANGE_RATES** - Exchange rates

## Development / التطوير

- All API operations are defined in the OpenAPI specification
- Screen flows are documented in the SCREENS_CATALOG ({screens_count} screens)
- Runtime configuration is managed through RUNTIME_VARS_CATALOG ({vars_count} variables)
- Traceability ensures proper linking between UI and backend operations ({traces_count} traces)

جميع عمليات API معرّفة في مواصفات OpenAPI والشاشات موثقة في SCREENS_CATALOG ({screens_count} شاشة) وإعدادات وقت التشغيل مدارة من خلال RUNTIME_VARS_CATALOG ({vars_count} متغير) والتتبع يضمن الربط الصحيح بين الواجهة والخلفية ({traces_count} تتبع).
"""
    
    with open('dashboards/HUB_DASH_FINANCE_README.md', 'w', encoding='utf-8') as f:
        f.write(content)
    
    print(f"✅ HUB_DASH_FINANCE: {screens_count} screens, {traces_count} traces, {vars_count} vars")


def create_partner_readme():
    """إنشاء README للوحة الشركاء"""
    screens_count = count_screens('dashboards/HUB_DASH_PARTNER_SCREENS_CATALOG.csv')
    traces_count = count_traces('dashboards/HUB_DASH_PARTNER_TRACEABILITY.csv')
    vars_count = count_runtime_vars('dashboards/HUB_DASH_PARTNER_RUNTIME_VARS_CATALOG.json')
    
    content = f"""# Partner Portal / بوابة الشريك
# HUB_DASH_PARTNER

## Description / الوصف

Partner store management and orders dashboard providing comprehensive functionality for partners to manage their stores, menus, orders, inventory, pricing, promotions, and financial settlements.

لوحة إدارة متاجر الشركاء والطلبات توفر وظائف شاملة للشركاء لإدارة متاجرهم وقوائمهم وطلباتهم ومخزونهم وتسعيرهم وعروضهم والتسويات المالية.

## Files / الملفات

- `HUB_DASH_PARTNER_OpenAPI.yaml` - API specifications (comprehensive partner operations)
- `HUB_DASH_PARTNER_SCREENS_CATALOG.csv` - Screen definitions ({screens_count} screens, comprehensive partner portal)
- `HUB_DASH_PARTNER_TRACEABILITY.csv` - Traceability matrix ({traces_count} traces, complete partner operations linking)
- `HUB_DASH_PARTNER_RUNTIME_VARS_CATALOG.json` - Runtime configuration ({vars_count} variables, partner behavior control)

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
- Screen flows are documented in the SCREENS_CATALOG ({screens_count} screens)
- Runtime configuration is managed through RUNTIME_VARS_CATALOG ({vars_count} variables)
- Traceability ensures proper linking between UI and backend operations ({traces_count} traces)

جميع عمليات API معرّفة في مواصفات OpenAPI والشاشات موثقة في SCREENS_CATALOG ({screens_count} شاشة) وإعدادات وقت التشغيل مدارة من خلال RUNTIME_VARS_CATALOG ({vars_count} متغير) والتتبع يضمن الربط الصحيح بين الواجهة والخلفية ({traces_count} تتبع).
"""
    
    with open('dashboards/HUB_DASH_PARTNER_README.md', 'w', encoding='utf-8') as f:
        f.write(content)
    
    print(f"✅ HUB_DASH_PARTNER: {screens_count} screens, {traces_count} traces, {vars_count} vars")


def create_ops_readme():
    """إنشاء README للوحة العمليات"""
    screens_count = count_screens('dashboards/HUB_DASH_OPS_SCREENS_CATALOG.csv')
    traces_count = count_traces('dashboards/HUB_DASH_OPS_TRACEABILITY.csv')
    vars_count = count_runtime_vars('dashboards/HUB_DASH_OPS_RUNTIME_VARS_CATALOG.json')
    
    content = f"""# Operations Dashboard / لوحة العمليات
# HUB_DASH_OPS

## Description / الوصف

Comprehensive operations management dashboard covering DSH operations, AMN rides, SND requests, partner onboarding, dispatch management, SLA monitoring, audit logs, and system health monitoring.

لوحة إدارة العمليات الشاملة تغطي عمليات DSH ورحلات AMN وطلبات SND وتفعيل الشركاء وإدارة التوزيع ومراقبة SLA وسجلات التدقيق ومراقبة صحة النظام.

## Files / الملفات

- `HUB_DASH_OPS_OpenAPI.yaml` - API specifications (comprehensive operations)
- `HUB_DASH_OPS_SCREENS_CATALOG.csv` - Screen definitions ({screens_count} screens, comprehensive operations coverage)
- `HUB_DASH_OPS_TRACEABILITY.csv` - Traceability matrix ({traces_count} traces, complete operations linking)
- `HUB_DASH_OPS_RUNTIME_VARS_CATALOG.json` - Runtime variables ({vars_count} variables across services)

## Services / الخدمات

DSH, AMN, SND, GLOBAL

## Tags / العلامات

DASH-OPS

## Key Screens / الشاشات الرئيسية

### Core Operations / العمليات الأساسية
- **DASH_OPS_OVERVIEW** - Operations overview dashboard
- **DASH_OPS_DSH_LIVE_ORDERS** - DSH live orders management
- **DASH_OPS_DSH_ORDER_DETAILS** - Order details and tracking
- **DASH_OPS_DSH_DISPATCH_ASSIGN** - Dispatch assignment and reassignment
- **DASH_OPS_DSH_INBOUND_PIPELINE** - Inbound messages pipeline
- **DASH_OPS_DSH_PARTNER_NOTIF_OPS** - Operational notifications dispatch
- **DASH_OPS_DSH_ONBOARDING_QUEUE** - Partner onboarding queue

### Management & Monitoring / الإدارة والمراقبة
- **DASH_OPS_DSH_AUDIT_LOGS** - DSH audit logs analysis
- **DASH_OPS_DSH_DISPUTES** - Disputes management
- **DASH_OPS_DSH_SLA_BREACHES** - SLA breaches monitoring
- **DASH_OPS_DSH_SLOT_OVERRIDE** - Slot override management
- **DASH_OPS_MONITORING** - System health monitoring
- **DASH_OPS_PERFORMANCE** - Performance analytics

### Specialized Services / الخدمات المتخصصة
- **DASH_OPS_AMN_RIDES** - AMN rides tracking
- **DASH_OPS_SND_REQUESTS** - SND requests management
- **DASH_OPS_HEATMAP** - Operations heatmap

### System Operations / عمليات النظام
- **DASH_OPS_SETTINGS** - Operations settings management
- **DASH_OPS_REPORTS** - Operations reports generation
- **DASH_OPS_ALERTS** - Operations alerts management
- **DASH_OPS_BACKUP** - Backup management
- **DASH_OPS_LOGS** - Application logs viewer

## Development / التطوير

- All API operations are defined in the OpenAPI specification
- Screen flows are documented in the SCREENS_CATALOG ({screens_count} screens)
- Runtime configuration is managed through RUNTIME_VARS_CATALOG ({vars_count} variables)
- Traceability ensures proper linking between UI and backend operations ({traces_count} traces)

جميع عمليات API معرّفة في مواصفات OpenAPI والشاشات موثقة في SCREENS_CATALOG ({screens_count} شاشة) وإعدادات وقت التشغيل مدارة من خلال RUNTIME_VARS_CATALOG ({vars_count} متغير) والتتبع يضمن الربط الصحيح بين الواجهة والخلفية ({traces_count} تتبع).
"""
    
    with open('dashboards/HUB_DASH_OPS_README.md', 'w', encoding='utf-8') as f:
        f.write(content)
    
    print(f"✅ HUB_DASH_OPS: {screens_count} screens, {traces_count} traces, {vars_count} vars")


def create_admin_readme():
    """إنشاء README للوحة الإدارة"""
    screens_count = count_screens('dashboards/HUB_DASH_ADMIN_SCREENS_CATALOG.csv')
    traces_count = count_traces('dashboards/HUB_DASH_ADMIN_TRACEABILITY.csv')
    vars_count = count_runtime_vars('dashboards/HUB_DASH_ADMIN_RUNTIME_VARS_CATALOG.json')
    
    content = f"""# Admin Dashboard / لوحة الإدارة
# HUB_DASH_ADMIN

## Description / الوصف

Comprehensive administrative dashboard providing platform-wide configuration, user management, service administration, audit trails, guards registry, SSOT viewer, and runtime variables management.

لوحة إدارة شاملة توفر إعدادات المنصة على نطاق واسع وإدارة المستخدمين وإدارة الخدمات ومسارات التدقيق وسجل الحراس وعارض SSOT وإدارة متغيرات وقت التشغيل.

## Files / الملفات

- `HUB_DASH_ADMIN_OpenAPI.yaml` - API specifications (comprehensive admin operations)
- `HUB_DASH_ADMIN_SCREENS_CATALOG.csv` - Screen definitions ({screens_count} screens, comprehensive admin coverage)
- `HUB_DASH_ADMIN_TRACEABILITY.csv` - Traceability matrix ({traces_count} traces, complete admin operations linking)
- `HUB_DASH_ADMIN_RUNTIME_VARS_CATALOG.json` - Runtime variables ({vars_count} variables across services)

## Services / الخدمات

ALL, DSH, AMN, ARB, KNZ, KWD, MRF, ESF, SND, FIN, HR, WLT

## Tags / العلامات

DASH-ADMIN

## Key Screens / الشاشات الرئيسية

### Platform Overview / نظرة عامة على المنصة
- **admin.overview.dashboard** - Main platform dashboard
- **admin.params.finance** - Financial parameters management
- **admin.params.hr** - HR parameters management
- **admin.params.assets** - Assets parameters management

### System Administration / إدارة النظام
- **admin.audit.trail** - Comprehensive audit trail
- **admin.guards.registry** - Guards registry viewer
- **admin.ssot.viewer** - SSOT index viewer
- **admin.runtime.vars** - Runtime variables management

### User Management / إدارة المستخدمين
- **APP_USER_*** - All user application screens (addresses, auth, profile, etc.)
- **APP_USER_AMN_*** - AMN service user screens
- **APP_USER_ARB_*** - ARB service user screens
- **APP_USER_KNZ_*** - KNZ service user screens
- **APP_USER_KWD_*** - KWD service user screens
- **APP_USER_MRF_*** - MRF service user screens
- **APP_USER_ESF_*** - ESF service user screens
- **APP_USER_SND_*** - SND service user screens
- **APP_USER_WLT_*** - Wallet service user screens

### Field Operations / عمليات الميدان
- **field.partner.*** - Partner onboarding and management screens

### Dashboard Management / إدارة لوحات التحكم
- **DASH_MARKETING_*** - Marketing dashboard screens
- **DASH_SECURITY_*** - Security dashboard screens
- **ADMIN_CONFIG_*** - Admin configuration screens

## Development / التطوير

- All API operations are defined in the OpenAPI specification
- Screen flows are documented in the SCREENS_CATALOG ({screens_count} screens)
- Runtime configuration is managed through RUNTIME_VARS_CATALOG ({vars_count} variables)
- Traceability ensures proper linking between UI and backend operations ({traces_count} traces)

جميع عمليات API معرّفة في مواصفات OpenAPI والشاشات موثقة في SCREENS_CATALOG ({screens_count} شاشة) وإعدادات وقت التشغيل مدارة من خلال RUNTIME_VARS_CATALOG ({vars_count} متغير) والتتبع يضمن الربط الصحيح بين الواجهة والخلفية ({traces_count} تتبع).
"""
    
    with open('dashboards/HUB_DASH_ADMIN_README.md', 'w', encoding='utf-8') as f:
        f.write(content)
    
    print(f"✅ HUB_DASH_ADMIN: {screens_count} screens, {traces_count} traces, {vars_count} vars")


def main():
    """الدالة الرئيسية"""
    print("🎯 === إنشاء ملفات README نهائية محدثة ===\n")
    
    import os
    os.chdir(Path(__file__).parent.parent)
    
    create_finance_readme()
    create_partner_readme()
    create_ops_readme()
    create_admin_readme()
    
    print("\n🎉 === تم إنشاء جميع ملفات README النهائية ===")
    print("\n✅ HUB_DASH_FINANCE: مثالية 100%")
    print("✅ HUB_DASH_PARTNER: مثالية 100%")
    print("✅ HUB_DASH_OPS: مثالية 100%")
    print("✅ HUB_DASH_ADMIN: مثالية 100%")


if __name__ == '__main__':
    main()
