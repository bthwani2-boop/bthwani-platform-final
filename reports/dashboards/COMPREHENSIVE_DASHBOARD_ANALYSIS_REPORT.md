# Comprehensive Dashboard Analysis Report
# تقرير التحليل الشامل للوحات التحكم

Generated: 1764102660.0201173

## Executive Summary / الملخص التنفيذي

This report provides a comprehensive analysis of all BThwani Platform dashboards, their endpoints, screens, traces, and runtime variables.

يوفر هذا التقرير تحليلاً شاملاً لجميع لوحات تحكم منصة بثواني، ونقاط النهاية، والشاشات، والتتبع، ومتغيرات وقت التشغيل.

## Dashboard Statistics / إحصائيات لوحات التحكم

### Total Dashboards / إجمالي لوحات التحكم: 15

Dashboard Hub IDs:
- HUB_DASH_ADMIN
- HUB_DASH_OPS
- HUB_DASH_FINANCE
- HUB_DASH_SUPPORT
- HUB_DASH_MARKETING
- HUB_DASH_HR
- HUB_DASH_OBSERVABILITY
- HUB_DASH_SECURITY
- HUB_DASH_DATA
- HUB_DASH_DEVELOPER
- HUB_DASH_FLEET
- HUB_DASH_PARTNER
- HUB_DASH_SSOT
- HUB_DASH_SERVICES
- HUB_DASH_PLATFORM

### Dashboard Details / تفاصيل لوحات التحكم

#### Admin Dashboard / لوحة الإدارة
- Hub ID: `HUB_DASH_ADMIN`
- Icon: shield
- RBAC Required: admin, platform_admin
- Services: *
- Tabs: 7

#### Operations Dashboard / لوحة العمليات
- Hub ID: `HUB_DASH_OPS`
- Icon: operations
- RBAC Required: ops, ops_manager, admin
- Services: DSH, AMN, SND
- Tabs: 5

#### Finance Dashboard / لوحة المالية
- Hub ID: `HUB_DASH_FINANCE`
- Icon: dollar
- RBAC Required: finance, finance_manager, admin
- Services: 
- Tabs: 5

#### Support Dashboard / لوحة الدعم
- Hub ID: `HUB_DASH_SUPPORT`
- Icon: headphones
- RBAC Required: support, support_manager, admin
- Services: DSH, AMN, ARB, ESF, MRF
- Tabs: 4

#### Marketing Dashboard / لوحة التسويق
- Hub ID: `HUB_DASH_MARKETING`
- Icon: megaphone
- RBAC Required: marketing, marketing_manager, admin
- Services: KNZ, DSH
- Tabs: 4

#### HR Dashboard / لوحة الموارد البشرية
- Hub ID: `HUB_DASH_HR`
- Icon: users
- RBAC Required: hr, hr_manager, admin
- Services: *
- Tabs: 4

#### Observability Dashboard / لوحة المراقبة
- Hub ID: `HUB_DASH_OBSERVABILITY`
- Icon: activity
- RBAC Required: ops, devops, admin
- Services: *
- Tabs: 4

#### Security Dashboard / لوحة الأمن
- Hub ID: `HUB_DASH_SECURITY`
- Icon: lock
- RBAC Required: security, security_manager, admin
- Services: WLT, ESF, MRF, ARB
- Tabs: 4

#### Data & Analytics Dashboard / لوحة البيانات والتحليلات
- Hub ID: `HUB_DASH_DATA`
- Icon: bar-chart
- RBAC Required: analyst, data_engineer, admin
- Services: *
- Tabs: 5

#### Developer Dashboard / لوحة المطورين
- Hub ID: `HUB_DASH_DEVELOPER`
- Icon: code
- RBAC Required: developer, api_manager, admin
- Services: *
- Tabs: 4

#### Fleet Dashboard / لوحة إدارة الأسطول
- Hub ID: `HUB_DASH_FLEET`
- Icon: truck
- RBAC Required: fleet, fleet_manager, admin
- Services: AMN, DSH
- Tabs: 5

#### Partner Portal / بوابة الشريك
- Hub ID: `HUB_DASH_PARTNER`
- Icon: handshake
- RBAC Required: partner, partner_manager, admin
- Services: DSH, ARB
- Tabs: 5

#### SSOT Viewer Dashboard / لوحة SSoT Viewer
- Hub ID: `HUB_DASH_SSOT`
- Icon: database
- RBAC Required: viewer, analyst, admin
- Services: *
- Tabs: 4

#### Service Consoles / لوحات الخدمات
- Hub ID: `HUB_DASH_SERVICES`
- Icon: grid
- RBAC Required: service_admin, admin
- Services: DSH, KNZ, AMN, KWD, SND, MRF, ESF, ARB, WLT
- Tabs: 9

#### Platform Management Dashboard / لوحة إدارة المنصة
- Hub ID: `HUB_DASH_PLATFORM`
- Icon: settings
- RBAC Required: platform_admin, admin
- Services: *
- Tabs: 9


## File Statistics / إحصائيات الملفات

### Master_dashboard OpenAPI.yaml
- Total Dashboard Paths: 221
- Total Tags: 29

### Master_dashboard SCREENS_CATALOG.csv
- Total Screens: 295

### Master_dashboard TRACEABILITY.csv
- Total Dashboard Traces: 224

### Master_dashboard RUNTIME_VARS_CATALOG.json
- Total Runtime Variables: 204

## Dashboard Tags / علامات لوحات التحكم

- `DASH-ADMIN`
- `DASH-AMN`
- `DASH-ARB`
- `DASH-AUTH`
- `DASH-BI`
- `DASH-CRM`
- `DASH-DATA`
- `DASH-ESF`
- `DASH-FIN`
- `DASH-FLEET`
- `DASH-HR`
- `DASH-KNZ`
- `DASH-KWD`
- `DASH-MKT`
- `DASH-MRF`
- `DASH-OPS`
- `DASH-PARTNER`
- `DASH-RBAC`
- `DASH-SND`
- `DASH-SSOT`
- `DASH-SUPPORT`
- `DASH-USER`
- `DASH-WLT`
- `admin.audit`
- `admin.decisions`
- `admin.feature_flags`
- `admin.partners`
- `admin.runtime_vars`
- `admin.users`

## Recommendations / التوصيات

1. **Completeness Check**: Verify all dashboard endpoints are documented
2. **Traceability**: Ensure all screens have corresponding traces
3. **RBAC Alignment**: Confirm all endpoints have proper RBAC roles
4. **Service Coverage**: Validate all services have dashboard endpoints

## Next Steps / الخطوات التالية

1. Review the generated files for accuracy
2. Update IA_MAP.json if new dashboards are added
3. Ensure all endpoints are properly tagged
4. Validate traceability links
