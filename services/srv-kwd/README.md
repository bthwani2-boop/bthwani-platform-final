# SRV-KWD - Jobs Platform Service (KoWADER)

**Service Code:** `SRV-KWD-01`  
**Version:** `1.0.0`  
**Status:** READY

---

## Overview

**KWD** (KoWADER) is a free job board platform connecting job seekers with employers. It provides job posting, job search & filters, application management, and employer profiles.

## Architecture

### Directory Structure

```
services/srv-kwd/src/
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

- **ListingEntity**: Job listings
- **ReportEntity**: Abuse/fraud reports
- **SkillCatalogEntity**: Skills catalog
- **RankingConfigEntity**: Ranking configuration
- **ModerationLogEntity**: Moderation logs
- **AuditLogEntity**: Audit logs

### Services

- **ListingCommandService**: Listing CRUD operations
- **ListingQueryService**: Listing queries and search
- **RankingEngineService**: Ranking algorithm (Sponsored > Freshness > Proximity > TextScore)
- **ModerationService**: Approval/rejection workflow
- **ReportService**: Abuse/fraud reporting
- **CatalogService**: Skills catalog management

### Adapters

- Bridge adapters in `src/modules/kwd/adapters/` (SearchIndexAdapter, AnalyticsAdapter, AuditLoggerAdapter)

### Controllers

- **KwdPublicController**: Public API (`/api/kwd`)
- **KwdAdminController**: Admin API (`/api/kwd/admin`)
- **KwdSupportController**: Support API (`/api/kwd/support`)

## Features

- Free job listings (no payments, no booking)
- Full CRUD via APP-USER mobile app
- Read-only search via public web
- Admin approval workflow with moderation
- Support moderation for abuse/fraud reporting
- Skills catalog with synonyms
- Configurable ranking: Sponsored > Freshness > Proximity > TextScore

## Bridge Module

The NestJS bridge module is located at `src/modules/kwd/kwd.module.ts` and imports all components from `services/srv-kwd/src/**`.

## References

- **OpenAPI**: `oas/services/kwd/openapi.yaml`
- **Documentation**: `docs/explainar/services/srv-kwd.md`
- **Bridge Module**: `src/modules/kwd/kwd.module.ts`

