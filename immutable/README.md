# Immutable Directory

This directory contains **locked snapshots** and **final approvals** that should not be modified.

## Purpose

- **Final Build Artifacts**: Locked versions of Master files after final approval
- **Approval Documents**: Signed-off documentation and decisions
- **C4 Diagrams**: Final architecture diagrams
- **Closed OpenAPI**: Final API contracts that are locked

## Rules

- ✅ Files here are **read-only** and should not be modified
- ✅ Use versioning for new snapshots (e.g., `snapshot_20251130/`)
- ❌ Do not edit files directly in this directory
- ❌ Do not commit temporary files here

## Structure

```
immutable/
├── snapshots/          # Versioned snapshots
│   └── snapshot_YYYYMMDD/
│       ├── Master_OpenAPI.yaml
│       ├── Master_SCREENS_CATALOG.csv
│       └── ...
├── approvals/         # Final approval documents
└── diagrams/          # Final C4 diagrams
```

## Related Directories

- `contracts/` - Active SSoT files (can be modified)
- `artifacts/` - Generated build artifacts
- `legacy/` - Archived old files
