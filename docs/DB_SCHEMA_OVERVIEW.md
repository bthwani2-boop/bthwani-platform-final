# Database Schema Overview

## Overview

This document provides a comprehensive overview of the BThwani Platform database schema, designed to support a unified, scalable data layer across all platform services.

## Architecture Principles

### Schema Organization
The database is organized into service-specific schemas to ensure:
- Clear separation of concerns
- Service autonomy
- Easier maintenance and scaling
- Controlled cross-service data access

### Core Design Patterns
- **UUID v7 Primary Keys**: Time-ordered UUIDs for better indexing
- **TIMESTAMPTZ Timestamps**: UTC timestamps with timezone awareness
- **JSONB for Flexibility**: Extensible data structures
- **Snake_case Naming**: Consistent naming convention
- **Comprehensive Indexing**: Optimized query performance

## Database Schemas

### Shared Schema (`shared.*`)
Contains cross-cutting entities used by multiple services.

#### Core Tables

##### `shared.users`
```sql
- id: UUID (PK)
- phone: VARCHAR(20) UNIQUE
- email: VARCHAR(255) UNIQUE
- email_verified: BOOLEAN
- phone_verified: BOOLEAN
- status: ENUM ('active', 'suspended', 'banned', 'pending_verification')
- user_type: ENUM ('customer', 'captain', 'partner', 'employee', 'admin')
- external_id: VARCHAR(255)
- created_at, updated_at: TIMESTAMPTZ
- last_login_at: TIMESTAMPTZ
- deleted_at: TIMESTAMPTZ
```

##### `shared.profiles`
Extended user information with localization support.

##### `shared.roles` & `shared.permissions`
RBAC (Role-Based Access Control) system with granular permissions.

### Service-Specific Schemas

#### DSH Schema (`dsh.*`) - Delivery & Shopping
**Purpose**: Manage food delivery orders, stores, products, and delivery tracking.

##### Key Tables
- `dsh.orders`: Order management with pricing and status tracking
- `dsh.deliveries`: Delivery execution and GPS tracking
- `dsh.stores`: Partner store management
- `dsh.products`: Product catalog with customization options
- `dsh.menus`: Store menu organization
- `dsh.zones`: Delivery zone management
- `dsh.delivery_events`: Real-time tracking events

#### AMN Schema (`amn.*`) - Security/Safe Delivery
**Purpose**: Trip management, negotiation, and safety features.

##### Key Tables
- `amn.trips`: Trip requests and assignments
- `amn.trip_negotiations`: Price negotiation workflow
- `amn.trip_events`: Trip lifecycle events
- `amn.sos_events`: Emergency response system

#### KNZ Schema (`knz.*`) - Marketplace
**Purpose**: Classified listings, escrow, and marketplace transactions.

##### Key Tables
- `knz.listings`: Item listings with media and categories
- `knz.listing_media`: Multimedia content management
- `knz.categories` & `knz.subcategories`: Classification system
- `knz.reviews`: User feedback and ratings
- `knz.escrow_states`: Escrow transaction management

#### KWD Schema (`kwd.*`) - Jobs
**Purpose**: Job postings and application management.

##### Key Tables
- `kwd.listings`: Job posting management
- `kwd.applications`: Application tracking

#### HR Schema (`hr.*`) - Human Resources Management
**Purpose**: Complete HRMS including payroll, attendance, and contracts.

##### Key Tables
- `hr.employees`: Employee records with compensation details
- `hr.contracts`: Employment contract management
- `hr.attendance`: Time tracking and attendance
- `hr.payroll_cycles`: Payroll processing
- `hr.leaves`: Leave management system
- `hr.incentives`: Performance incentives and bonuses

#### WLT Schema (`wlt.*`) - Wallet
**Purpose**: Financial wallet management with idempotent transactions.

##### Key Tables
- `wlt.wallet_accounts`: User wallet accounts
- `wlt.journal_entries`: Financial transaction records
- `wlt.holds`: Fund reservation system
- `wlt.settlement_batches`: Batch settlement processing
- `wlt.idempotency_table`: Transaction deduplication

#### FIN Schema (`fin.*`) - Financial Ledger
**Purpose**: Double-entry accounting system with comprehensive audit trails.

##### Key Tables
- `fin.ledger_accounts`: Chart of Accounts (COA)
- `fin.journal_entries`: Accounting journal entries
- `fin.journal_lines`: Debit/credit line items
- `fin.parties`: Business partners (vendors, customers, banks)
- `fin.bank_transfers`: Bank transfer management
- `fin.transactions`: Business transaction records
- `fin.settlements`: Settlement processing
- `fin.payout_requests`: Dual-sign payout system

## Financial System Architecture

### Chart of Accounts (COA)
Structured hierarchy following standard accounting principles:

#### Assets (1xxx)
- **Current Assets (11xx)**: Cash, receivables, inventory
- **Fixed Assets (12xx)**: Vehicles, equipment, buildings, intangibles

#### Liabilities (2xxx)
- **Current Liabilities (21xx)**: Payables, customer wallets, taxes
- **Long-term Liabilities (22xx)**: Bank loans

#### Equity (3xxx)
- **Capital (31xx)**: Share capital and reserves
- **Retained Earnings (32xx)**: Profits and losses

#### Revenue (4xxx)
- **Service Revenue (41xx)**: Delivery, security, marketplace fees
- **Other Revenue (42xx)**: Investment income

#### Expenses (5xxx-7xxx)
- **COGS (5xxx)**: Direct delivery costs
- **Operating Expenses (6xxx)**: Salaries, rent, marketing, IT
- **Taxes (7xxx)**: Income tax, VAT (future use)

### Double-Entry Accounting Rules
1. **Wallet = Ledger**: Every wallet transaction creates corresponding ledger entries
2. **Idempotency**: UUID-based transaction deduplication
3. **Dual-Sign Approval**: Required for settlements ≥ threshold
4. **Immutable Audit Trail**: Cryptographic integrity
5. **Webhook HMAC**: Signed notifications with ≤300s replay window

## Outbox Pattern Implementation

### Architecture
Each service has its own `outbox_events` table for reliable event publishing.

### Event Structure
```sql
- id: UUID (PK)
- aggregate_id: UUID (entity being acted upon)
- event_type: VARCHAR (business event type)
- payload: JSONB (event data)
- idempotency_key: UUID (deduplication)
- checksum: VARCHAR (integrity verification)
- status: ENUM ('pending', 'processing', 'processed', 'failed')
- retry_count: INTEGER
- max_retries: INTEGER
- processed_at, locked_at: TIMESTAMPTZ
```

### Worker Hierarchy
1. **WebhookDispatcher**: External webhook notifications
2. **NotificationDispatcher**: SMS, Push, Email notifications
3. **IndexingDispatcher**: BI/Analytics data synchronization

### Idempotency Guard
- SHA-256 checksum verification
- Configurable retry limits
- Dead letter queue for unprocessable events

## Data Relationships

### Core Entity Relationships
```
shared.users (1) ──── (1) shared.profiles
    │
    ├── (M) shared.user_roles (M) shared.roles
    │
    └── (M) shared.role_permissions (M) shared.permissions
```

### Service Integration Points
- **User Identity**: All services reference `shared.users`
- **Financial Integration**: All monetary transactions flow through `fin.*` tables
- **Event Propagation**: Outbox events trigger cross-service workflows

## Indexing Strategy

### Primary Indexes
- UUID primary keys on all tables
- Unique constraints on business keys
- Foreign key indexes for referential integrity

### Performance Indexes
- Composite indexes for common query patterns
- Partial indexes for status-based filtering
- GIN indexes for JSONB and array columns
- Time-based indexes for temporal queries

### Example Index Patterns
```sql
-- Status + timestamp for queue processing
CREATE INDEX idx_service_outbox_status_created
ON service.outbox_events(status, created_at)
WHERE status IN ('pending', 'failed');

-- Geospatial queries
CREATE INDEX idx_dsh_zones_boundaries
ON dsh.zones USING GIST (boundaries);
```

## Migration Strategy

### Version Control
- Timestamp-based migration naming (YYYYMMDDHHMMSS)
- Idempotent migration scripts
- Down migrations for rollback capability

### Safety Guards
- No destructive operations without explicit confirmation
- Schema diffs before deployment
- Rollback testing in staging environments

## Monitoring & Maintenance

### Key Metrics
- Table sizes and growth rates
- Index usage and performance
- Query execution plans
- Replication lag (if applicable)

### Maintenance Tasks
- Index reorganization during low-traffic periods
- Table partitioning for large datasets
- Archive strategies for historical data
- Vacuum and analyze operations

## Future Extensions

### Planned Enhancements
- **Read Replicas**: For reporting workloads
- **Partitioning**: For time-series data (events, transactions)
- **Materialized Views**: For complex aggregations
- **Advanced Indexing**: Full-text search, vector indexes

### Scalability Considerations
- **Horizontal Sharding**: By service or geographic region
- **CQRS Pattern**: Separate read/write models where needed
- **Event Sourcing**: For complex business workflows

## Compliance & Security

### Data Protection
- PII masking in logs and backups
- Encryption at rest and in transit
- Audit trails for sensitive operations

### Access Control
- Schema-level permissions
- Row-level security where applicable
- Service-specific database roles

---

## ERD Diagrams

### High-Level Architecture
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Services      │    │   Shared        │    │   Financial     │
│   (DSH, AMN,    │◄──►│   (Users, RBAC) │◄──►│   (Ledger, COA) │
│    KNZ, etc.)   │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Outbox        │    │   Outbox        │    │   Outbox        │
│   Events        │    │   Events        │    │   Events        │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Detailed Service Relationships
*See individual service documentation for detailed ERDs*

---

## Contact & Maintenance

**Database Administrators**: Platform Infrastructure Team
**Schema Changes**: Require approval through RFC process
**Emergency Changes**: Coordinate with DevOps and Security teams

**Last Updated**: January 20, 2025
**Version**: 1.0.0
