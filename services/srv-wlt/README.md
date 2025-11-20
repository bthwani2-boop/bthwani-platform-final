# SRV-WLT - Wallet / Ledger Service

**Service Code:** `SRV-WLT-01`  
**Version:** `1.0.0`  
**Status:** 🟢 **READY**

---

## Overview

**WLT** is the financial wallet and transaction ledger for all platform services. It provides account balance management, transaction logging, payment processing, refunds & adjustments, and multi-currency support.

## Architecture

### Directory Structure

```
services/srv-wlt/src/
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

- **AccountEntity**: User accounts
- **JournalEntryEntity**: Journal entries (double-entry bookkeeping)
- **HoldEntity**: Payment holds
- **SettlementBatchEntity**: Settlement batches
- **IdempotencyEntity**: Idempotency tracking
- **RuntimeConfigEntity**: Runtime configuration
- **AuditLogEntity**: Audit logs

### Services

- **AccountService**: Account management
- **LedgerEngine**: Double-entry ledger engine
- **TransferService**: Internal transfers
- **HoldService**: Payment holds
- **BalanceService**: Balance queries
- **SettlementService**: Settlement processing
- **ProvidersService**: Payment provider integration
- **ReconciliationService**: Provider reconciliation
- **CodPolicyService**: COD policy management
- **ConfigService**: Configuration management
- **ExportService**: Data export
- **AuditLoggerService**: Audit logging
- **IdempotencyService**: Idempotency management
- **OpaGuardService**: OPA policy enforcement
- **SubscriptionService**: Subscription management
- **CoaMappingService**: Chart of accounts mapping

### Adapters

- **MetricsAdapterService**: Metrics collection (`application/services/`)

### Controllers

- **WltAccountsController**: Accounts API (`/api/wlt/accounts`)
- **WltPaymentsController**: Payments API (`/api/wlt/payments`)
- **WltSettlementsController**: Settlements API (`/api/wlt/settlements`)
- **WltConfigController**: Config API (`/api/wlt/config`)
- **WltSupportController**: Support API (`/api/wlt/support`)
- **WltCodController**: COD API (`/api/wlt/cod`)
- **WltExportsController**: Export API (`/api/wlt/exports`)
- **WltPartnersController**: Partners API (`/api/wlt/partners`)
- **WltSubscriptionsController**: Subscriptions API (`/api/wlt/subscriptions`)

## Features

- Account balance management
- Double-entry bookkeeping
- Transaction logging
- Payment processing
- Refunds & adjustments
- Payment holds
- Settlement processing
- Provider reconciliation
- Multi-currency support (planned)
- Idempotency on all operations

## Bridge Module

The NestJS bridge module is located at `src/modules/wlt/wlt.module.ts` and imports all components from `services/srv-wlt/src/**`.

## References

- **OpenAPI**: `oas/services/wlt/openapi.yaml`
- **Documentation**: `docs/explainar/services/srv-wlt.md`
- **Bridge Module**: `src/modules/wlt/wlt.module.ts`

