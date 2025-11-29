# Dashboard Hubs Inventory - Code vs IA_MAP Comparison

**Date:** Generated automatically
**Hubs in Code:** 19
**Hubs in IA_MAP:** 17
**Hubs in Both:** 17
**Code Only:** 1
**IA Only:** 0
**Dynamic Hubs:** 1

## Comparison Results

### Hubs in Both Code and IA_MAP

| Hub ID | Name | Tabs | Services |
|--------|------|------|----------|
| HUB_DASH_ADMIN | Admin Dashboard | 7 | * |
| HUB_DASH_SECURITY | Security Dashboard | 4 | WLT, ESF, MRF, ARB |
| HUB_DASH_OBSERVABILITY | Observability Dashboard | 4 | * |
| HUB_DASH_DEVELOPER | Developer Dashboard | 4 | * |
| HUB_DASH_SSOT | SSOT Viewer Dashboard | 4 | * |
| HUB_DASH_OPS | Operations Dashboard | 5 | DSH, AMN, SND |
| HUB_DASH_FINANCE | Finance Dashboard | 5 |  |
| HUB_DASH_SUPPORT | Support Dashboard | 4 | DSH, AMN, ARB, ESF, MRF |
| HUB_DASH_MARKETING | Marketing Dashboard | 4 | KNZ, DSH |
| HUB_DASH_HR | HR Dashboard | 4 | * |
### Hubs in Code Only

| Hub ID | Source | Confidence |
|--------|--------|------------|
| IMPORT_REFERENCE | import_statement | low |
### Hubs in IA_MAP Only

*No IA-only hubs found*

### Dynamic Hubs

| Source | File |
|--------|------|
| dynamic_routing | web/dashboards/src/app/[locale]/dashboards\page.tsx |
## Key Findings

✅ **17 hubs** are properly defined in both code and IA_MAP

⚠️ **1 hubs** exist in code but are missing from IA_MAP

✅ All IA_MAP hubs are implemented in code

## Recommendations

1. **Add missing hubs to IA_MAP**
   - Define proper RBAC requirements
   - Specify associated services
   - Design tab structure

## Files Generated

- `reports/parity/dashboard_hubs_inventory_report.csv` - Complete hub inventory
- `reports/parity/dashboard_hubs_inventory_summary.md` - Executive summary

