# Contracts Directory

**Purpose:** Platform contracts and catalogs (SSOT)  
**Created:** 2025-12-05  
**Status:** ✅ ACTIVE

## Structure

```
contracts/
├── master/              # Master OpenAPI contract
├── services/            # Per-service contracts
├── ui/                  # UI/Screens catalog
├── trace/               # Traceability mapping
├── runtime/             # Runtime variables catalog
└── ia/                  # Information Architecture
```

## Guidelines

1. **master/**: Single global API contract (Master_OpenAPI.yaml)
2. **services/**: Per-service OpenAPI contracts ({service}.openapi.yaml)
3. **ui/**: All screens and surfaces (Master_SCREENS_CATALOG.csv)
4. **trace/**: API ↔ Screen ↔ Flow mapping (Master_TRACEABILITY.csv)
5. **runtime/**: Unified runtime variables catalog (Master_RUNTIME_VARS_CATALOG.csv)
6. **ia/**: IA for hubs, tabs, and screens (IA_MAP.json)

## SSOT Status

This directory is the **Single Source of Truth (SSOT)** for all platform contracts.

**Last Updated:** 2025-12-05  
**Maintainer:** Platform Governance
