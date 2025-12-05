# TRACEABILITY Directory

**Purpose:** Per-surface and per-service trace tables  
**Created:** 2025-12-05  
**Status:** ✅ ACTIVE

## Structure

```
TRACEABILITY/
├── apps/              # Per-app trace tables
│   ├── app-user/
│   ├── app-partner/
│   ├── app-captain/
│   └── app-field/
├── web/               # Per-web trace tables
│   ├── website/
│   ├── webapp/
│   └── dashboards/
└── services/          # Per-service trace tables
```

## Guidelines

1. **apps/**: Contains TRACEABILITY.json and TRACEABILITY_APIS_*.csv files for each mobile app
2. **web/**: Contains TRACEABILITY.json files for each web surface
3. **services/**: Contains service-specific trace tables (if needed)

## SSOT Status

The master traceability file is located at:
- **Master_TRACEABILITY.csv**: `contracts/trace/Master_TRACEABILITY.csv`

This directory contains per-surface operational trace tables derived from the master file.

**Last Updated:** 2025-12-05  
**Maintainer:** Platform Governance
