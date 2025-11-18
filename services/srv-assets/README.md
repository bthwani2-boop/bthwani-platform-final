# SRV-ASSETS - Fixed Assets Service

**Service Code:** `SRV-ASSETS-01`  
**Version:** `1.0.0`  
**Status:** DRAFT

---

## Overview

**ASSETS** is the Fixed Assets Management service providing:
- Asset registry and catalog
- Asset assignments to employees or departments
- Depreciation calculation and scheduling
- Asset lifecycle management (add, assign, maintain, dispose)
- Integration with FIN for depreciation journal entries

## Architecture

### Directory Structure

```
services/srv-assets/src/
├── domain/              # Domain models and business rules
├── application/         # Application services (use cases)
│   └── services/
├── infrastructure/      # Data access and external integrations
│   ├── entities/        # MikroORM entities
│   └── repositories/    # Data repositories
├── interfaces/          # API layer
│   ├── controllers/    # HTTP controllers
│   └── dto/            # Data Transfer Objects
├── config/              # Service-specific configuration
└── tests/               # Service-specific tests
```

### Entities

- **AssetEntity**: Fixed assets
- **AssetAssignmentEntity**: Asset assignments to employees/departments
- **DepreciationEntryEntity**: Monthly depreciation entries

### Services

- **AssetService**: Asset management
- **AssignmentService**: Asset assignment management
- **DepreciationEngine**: Depreciation calculation and posting

### Controllers

- **AssetsAssetController**: Assets API (`/api/assets/assets`)
- **AssetsAssignmentController**: Assignments API (`/api/assets/assignments`)
- **AssetsDepreciationController**: Depreciation API (`/api/assets/depreciation`)

## Features

- Asset registry with categories
- Asset assignment tracking
- Automatic depreciation calculation
- Integration with FIN for journal entries
- Asset disposal and write-off

## Bridge Module

The NestJS bridge module is located at `src/modules/assets/assets.module.ts` and imports all components from `services/srv-assets/src/**`.

## References

- **OpenAPI**: `oas/services/assets/openapi.yaml` (to be created)
- **Documentation**: `docs/explainar/services/srv-assets.md` (to be created)
- **Bridge Module**: `src/modules/assets/assets.module.ts` (to be created)

