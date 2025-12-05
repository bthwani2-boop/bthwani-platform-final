# TRACEABILITY Directory

**Purpose:** Per-surface and per-service trace tables  
**Created:** 2025-12-05  
**Status:** ✅ ACTIVE

## Structure

```
TRACEABILITY/
├── apps/              # Mobile apps traceability
├── web/               # Web applications traceability
└── services/          # Backend services traceability
```

## Guidelines

1. **apps/**: Traceability files for mobile applications (app-user, app-partner, app-captain, app-field)
2. **web/**: Traceability files for web applications (webapp, website, dashboards)
3. **services/**: Traceability files for backend services (centralized, mostly empty - main traceability is in registry/)

## Migration Plan

Files to be moved here:
- `traces/` folder contents → TRACEABILITY/
- `apps/*/TRACEABILITY*.{csv,json}` → TRACEABILITY/apps/ (optional - can stay as working files)
- `web/*/TRACEABILITY*.{csv,json}` → TRACEABILITY/web/ (optional - can stay as working files)

## SSOT Status

This directory consolidates traceability files from various locations.

**Last Updated:** 2025-12-05  
**Maintainer:** Platform Governance
