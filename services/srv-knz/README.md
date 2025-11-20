# SRV-KNZ - Marketplace Service

**Service Code:** `SRV-KNZ-01`  
**Version:** `1.1.0`  
**Status:** 🟢 **READY**

---

## Overview

**KNZ** (كنز) is a marketplace service for the BThwani platform. It provides listing management, order processing, chat, abuse reporting, and admin moderation.

## Architecture

### Directory Structure

```
services/srv-knz/src/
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

- **ListingEntity**: Marketplace listings
- **CategoryEntity**: Listing categories
- **KnzOrderEntity**: Orders
- **ChatMessageEntity**: Chat messages
- **FavoriteEntity**: User favorites
- **FeeProfileEntity**: Fee profiles
- **AbuseReportEntity**: Abuse reports
- **AuditLogEntity**: Audit logs

### Services

- **PublicListingService**: Public listing operations
- **PublicOrderService**: Public order operations
- **PublicAbuseReportService**: Abuse reporting
- **BrowseService**: Browse and search
- **ChatService**: Chat management
- **CategoriesAdminService**: Category management
- **FeesAdminService**: Fee profile management
- **AbuseModerationService**: Abuse moderation
- **AuditLogService**: Audit logging
- **ExportService**: Data export
- **ReportingQueryService**: Reporting queries
- **DlsBridgeService**: DLS integration
- **SsotBridgeService**: SSOT integration
- **WalletBridgeService**: Wallet integration

### Adapters

- Bridge adapters in `src/modules/knz/adapters/` (SearchIndexAdapter, AnalyticsAdapter, AuditLoggerAdapter)

### Controllers

- **PublicListingController**: Public listing API
- **PublicOrderController**: Public order API
- **PublicBrowseController**: Browse API
- **PublicChatController**: Public chat API
- **PublicReportingController**: Public reporting API
- **CategoriesAdminController**: Categories admin API
- **FeesAdminController**: Fees admin API
- **AbuseModerationController**: Abuse moderation API
- **ExportController**: Export API
- **ReportingQueryController**: Reporting API
- **SsotBridgeController**: SSOT bridge API

## Features

- Listing management
- Order processing
- Chat between buyers/sellers
- Abuse reporting and moderation
- Category management
- Fee profile management
- Data export
- Integration bridges (DLS, SSOT, Wallet)

## Bridge Module

The NestJS bridge module is located at `src/modules/knz/knz.module.ts` and imports all components from `services/srv-knz/src/**`.

## References

- **OpenAPI**: `oas/services/knz/openapi.yaml`
- **Documentation**: `docs/explainar/services/srv-knz.md`
- **Bridge Module**: `src/modules/knz/knz.module.ts`

