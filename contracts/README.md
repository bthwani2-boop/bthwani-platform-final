# Contracts Directory

**Purpose:** Platform contracts and catalogs (SSOT)  
**Created:** 2025-12-05  
**Updated:** 2025-12-05 (Wave 2)  
**Status:** ✅ ACTIVE - PRIMARY SSOT

## Structure

```
contracts/
├── master/              # Master OpenAPI contract
│   └── Master_OpenAPI.yaml
├── services/            # Per-service contracts
│   ├── dsh.openapi.yaml
│   ├── knz.openapi.yaml
│   ├── amn.openapi.yaml
│   ├── wlt.openapi.yaml
│   ├── arb.openapi.yaml
│   ├── snd.openapi.yaml
│   ├── esf.openapi.yaml
│   ├── mrf.openapi.yaml
│   ├── kwd.openapi.yaml
│   ├── fin.openapi.yaml
│   └── hr.openapi.yaml
├── ui/                  # UI/Screens catalog
│   └── Master_SCREENS_CATALOG.csv
├── trace/               # Traceability mapping
│   └── Master_TRACEABILITY.csv
├── runtime/             # Runtime variables catalog
│   └── Master_RUNTIME_VARS_CATALOG.csv
└── ia/                  # Information Architecture
    └── IA_MAP.json
```

## Guidelines

1. **master/**: Single global API contract (Master_OpenAPI.yaml) - PRIMARY SSOT
2. **services/**: Per-service OpenAPI contracts ({service}.openapi.yaml) - PRIMARY SSOT
3. **ui/**: All screens and surfaces (Master_SCREENS_CATALOG.csv) - PRIMARY SSOT
4. **trace/**: API ↔ Screen ↔ Flow mapping (Master_TRACEABILITY.csv) - PRIMARY SSOT
5. **runtime/**: Unified runtime variables catalog (Master_RUNTIME_VARS_CATALOG.csv) - PRIMARY SSOT
6. **ia/**: IA for hubs, tabs, and screens (IA_MAP.json) - PRIMARY SSOT

## SSOT Status

This directory is the **Single Source of Truth (SSOT)** for all platform contracts.

**Wave 2 Changes:**
- ✅ All Master_* files moved from `registry/master-ops/` to `contracts/`
- ✅ All OpenAPI files moved from `oas/` to `contracts/`
- ✅ IA_MAP.json moved from `registry/ia/` to `contracts/ia/`
- ✅ Duplicate files moved to `ToBeRemoved/` directory

**Last Updated:** 2025-12-05  
**Maintainer:** Platform Governance
