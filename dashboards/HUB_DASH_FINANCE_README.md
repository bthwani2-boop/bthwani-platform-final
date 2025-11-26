# Finance Dashboard / لوحة المالية
# HUB_DASH_FINANCE

## Description / الوصف

Comprehensive financial management dashboard covering all aspects of financial operations, accounting, settlements, assets, budgets, taxes, risk, and international currency operations.

لوحة إدارة مالية شاملة تغطي جميع جوانب العمليات المالية والمحاسبة والتسويات والأصول والميزانيات والضرائب والمخاطر والعمليات النقدية الدولية.

## Files / الملفات

- `HUB_DASH_FINANCE_OpenAPI.yaml` - API specifications (comprehensive financial operations)
- `HUB_DASH_FINANCE_SCREENS_CATALOG.csv` - Screen definitions (58 screens, comprehensive financial coverage)
- `HUB_DASH_FINANCE_TRACEABILITY.csv` - Traceability matrix (149 traces, complete financial linking)
- `HUB_DASH_FINANCE_RUNTIME_VARS_CATALOG.json` - Runtime variables (13 variables across services)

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
- Screen flows are documented in the SCREENS_CATALOG (58 screens)
- Runtime configuration is managed through RUNTIME_VARS_CATALOG (13 variables)
- Traceability ensures proper linking between UI and backend operations (149 traces)

جميع عمليات API معرّفة في مواصفات OpenAPI والشاشات موثقة في SCREENS_CATALOG (58 شاشة) وإعدادات وقت التشغيل مدارة من خلال RUNTIME_VARS_CATALOG (13 متغير) والتتبع يضمن الربط الصحيح بين الواجهة والخلفية (149 تتبع).
