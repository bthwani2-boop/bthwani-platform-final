# SRV-FIN - Financial Engine Service

**Service Code:** `SRV-FIN-01`  
**Version:** `1.0.0`  
**Status:** DRAFT

---

## Overview

**FIN** is the core financial engine providing:
- Chart of Accounts (COA) with hierarchical structure
- General Ledger (GL) with double-entry bookkeeping
- Journal Entries and Journal Lines
- Party management (vendors, captains, employees, banks, providers)
- Bank Transfers with dual-sign approvals
- Integration with WLT for wallet accounts
- Integration with HR for payroll postings
- Integration with Assets for depreciation postings

## Architecture

### Directory Structure

```
services/srv-fin/src/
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

- **LedgerAccountEntity**: Chart of Accounts entries
- **JournalEntryEntity**: Journal entry headers
- **JournalLineEntity**: Journal entry lines (debit/credit)
- **PartyEntity**: Financial parties (vendors, captains, employees, banks)
- **BankTransferEntity**: Bank transfer operations
- **WalletAccountEntity**: Links to WLT accounts (optional, can reference WLT directly)

### Services

- **LedgerAccountService**: COA management
- **PostingEngine**: Journal entry posting with invariants
- **JournalService**: Journal entry management
- **PartyService**: Party management
- **BankTransferService**: Bank transfer processing
- **ReconciliationService**: Bank reconciliation
- **SettlementService**: Settlement batch processing (extends WLT)

### Controllers

- **FinLedgerController**: Ledger accounts API (`/api/fin/ledger`)
- **FinJournalController**: Journal entries API (`/api/fin/journal`)
- **FinPartyController**: Parties API (`/api/fin/parties`)
- **FinBankTransferController**: Bank transfers API (`/api/fin/bank-transfers`)
- **FinReconciliationController**: Reconciliation API (`/api/fin/reconcile`)

## Features

- Chart of Accounts with hierarchical structure
- Double-entry bookkeeping with balance validation
- Journal entry posting with source tracking
- Party management unified across services
- Bank transfers with dual-sign approvals
- Integration with WLT, HR, and Assets services

## Bridge Module

The NestJS bridge module is located at `src/modules/fin/fin.module.ts` and imports all components from `services/srv-fin/src/**`.

## References

- **OpenAPI**: `oas/services/fin/openapi.yaml` (to be created)
- **Documentation**: `docs/explainar/services/srv-fin.md` (to be created)
- **Bridge Module**: `src/modules/fin/fin.module.ts` (to be created)

