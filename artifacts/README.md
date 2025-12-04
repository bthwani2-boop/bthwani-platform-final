# Artifacts Directory

**Purpose:** Build artifacts and final snapshots  
**Updated:** 2025-12-04

## Structure

```
artifacts/
├─ final-build/          Final locked snapshots (v2.1.0+)
│  ├─ registry/          Master tables snapshots
│  └─ oas/               OpenAPI snapshots
│
└─ derived/              Derived/regeneratable artifacts
   └─ TRACEABILITY/      Traceability exports

```

## Guidelines

1. **final-build/**: Immutable snapshots for releases
2. **derived/**: Can be regenerated from Master files
3. **Versioning**: Tag with Git releases (v2.1.0, etc.)
4. **Backup**: Keep at least 2 versions

## Usage

### Creating Snapshot
```bash
# Run freeze script
python scripts/execution/stage_c_1_final_freeze.py

# Files copied to artifacts/final-build/
```

### Restoring From Snapshot
```bash
# Copy from final-build/ to registry/master-ops/
cp artifacts/final-build/registry/* registry/master-ops/
```

---
*Documentation: Stage C.2 - Structure Documentation*
