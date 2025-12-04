# Registry Directory

**Purpose:** Single Source of Truth (SSoT) for platform metadata  
**Updated:** 2025-12-04

## Structure

```
registry/
├─ master-ops/                Master operation tables
│  ├─ Master_OPERATIONS_UNIVERSE_normalized.csv   (2,764 ops)
│  ├─ Master_OAS_OPERATIONS.csv                   (3,475 entries)
│  ├─ Master_SCREENS_CATALOG.csv                  (1,635 screens)
│  ├─ Master_TRACEABILITY.csv                     (8,251 traces)
│  └─ Master_RUNTIME_VARS_CATALOG.csv             (744 vars)
│
├─ SSOT_STATUS_CURRENT.md     Current platform status
├─ SSOT_INDEX.json            Central index
├─ SSOT_CLASSIFICATION_STATUS.md  Classification status
└─ Master_SERVICES_CLASSIFICATION_MATRIX.json  Service metrics

```

## Master Tables

### Operations Universe
- **Purpose**: Complete list of all operations
- **Key Columns**: op_uid, service_code, http_method, path
- **Coverage**: 100% (2,764 operations)

### OAS Operations
- **Purpose**: OpenAPI contract entries
- **Coverage**: 100% HTTP APIs (2,260/2,260)

### Screens Catalog
- **Purpose**: All user-facing screens
- **Coverage**: 98.5% SurfaceId (1,611/1,635)

### Traceability
- **Purpose**: Links operations to screens
- **Coverage**: 100% (8,251 traces)

### Runtime Vars
- **Purpose**: Configuration variables
- **Coverage**: 100% documented (744 vars)

## Guidelines

### Editing Master Files
1. **NEVER** edit directly without backup
2. **ALWAYS** run analysis scripts first
3. **ALWAYS** validate after changes
4. **COMMIT** immediately with clear message

### Backup Strategy
- Auto-backup before any execution
- Snapshots in `artifacts/final-build/`
- Git history as primary backup

---
*Documentation: Stage C.2 - Structure Documentation*
