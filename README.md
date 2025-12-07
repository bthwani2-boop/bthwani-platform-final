# 🏆 BThwani Platform - SSoT Enabled

**Mono-repository** containing specifications, runtime code, documentation, and governance for the BThwani multi-service platform.

## 🎯 **Single Source of Truth (SSoT) - محدث ومعتمد رسمياً**

**تاريخ الاعتماد الأصلي:** 28 نوفمبر 2025  
**آخر تحديث:** 3 ديسمبر 2025  
**حالة SSoT:** ✅ **ACTIVE & ENRICHED**  
**الإصدار:** **v0.0.6-enriched**  
**رقم القرار:** **SSOT-ENRICHMENT-2025-005**

### **الملفات الرئيسية (محدثة):**
- 📊 **Master Operations Universe:** **3,182 عملية** (كان 2,779 - نمو +14.5%)
- 🔧 **Master Runtime Vars:** **722 متغير** (كان 634 - نمو +13.9%)
- 🎨 **Master Screens Catalog:** **1,479 شاشة نشطة** (كان 38,777 - تنظيف 96.2%!)
- 🔄 **Master Traceability:** **56,456 trace** (كان 55,815 - نمو +1.1%)
- 📋 **Master OpenAPI:** **31,441 سطر** (متزامن 100% مع service-level)

### **الإحصائيات المحدثة (ديسمبر 2025):**
- ✅ **Operations Classification:** 100% (surface_id + action_id)
- ✅ **Runtime Vars Metadata:** 100% (7 columns full)
- ✅ **Screens Quality:** 100% (ACTIVE only, 0 deprecated)
- ✅ **Traceability Coverage:** 75% (من 5% - تحسن +1,400%)
- ✅ **Data Quality:** 100% (⭐⭐⭐⭐⭐)
- ✅ **File Optimization:** 96.2% cleanup achieved

📖 **اقرأ المزيد:** [`SSOT_DECLARATION.md`](SSOT_DECLARATION.md) | [`README_SSOT.md`](README_SSOT.md) | [`SSOT_QUICK_GUIDE.md`](SSOT_QUICK_GUIDE.md)

## Repository Strategy

This repository follows a **mono-repo architecture** where **everything** related to the platform lives in one place:

- ✅ **OpenAPI Specifications** (`contracts/`) — API contracts for all services
- ✅ **Runtime Code** (`src/`) — NestJS service implementations
- ✅ **Documentation** (`docs/`) — Service documentation, governance, and guidance
- ✅ **Scripts & Tools** (`scripts/`, `tools/`) — Build, validation, and audit automation
- ✅ **Registry & Artifacts** (`registry/`, `dist/`) — SSOT index, audit reports, traceability matrices
- ✅ **Applications & Dashboards** (`apps/`, `dashboards/`) — Screen catalogs and UI specifications
- ✅ **Web Surfaces** (`web/`) — Web app and website configurations

## Current Status

### Services

| Service             | Code | Status       | Version | Notes                                                                                                               |
| ------------------- | ---- | ------------ | ------- | ------------------------------------------------------------------------------------------------------------------- |
| Delivery & Shopping | DSH  | 🟢 **READY** | 2.2     | **Runtime implementation complete** - Database, JWT auth, Orders/Captains/Partners/Customers APIs, CI/CD integrated |
| Wallet / Ledger     | WLT  | 🟢 **READY** | 1.0     | **Runtime implementation complete** - Double-entry ledger, account management, payment processing, escrow holds, settlements, provider reconciliation, COD policy, runtime config, audit logs, 18 test files (100%) |
| Escrow & Bookings   | ARB  | 🟢 **READY** | 2.0     | **Runtime implementation complete** - Booking lifecycle, escrow engine, offer system, chat service, amendments, scheduled jobs, 10 test files (100%) |
| Marketplace         | KNZ  | 🟢 **READY** | 1.1     | **Runtime implementation complete** - Listings management, categories, orders, chat, fees, abuse reporting, moderation, 10 test files (100%) |
| Safe Taxi           | AMN  | DRAFT        | 1.0     | Under development                                                                                                   |
| Jobs Platform       | KWD  | DRAFT        | 1.0     | Under development                                                                                                   |
| On-demand Services  | SND  | 🟢 **READY** | 1.0     | **Runtime implementation complete** - Specialized services only (instant help migrated to DSH Thwani), pricing engine, routing, chat, external payments |
| Lost & Found        | MRF  | 🟢 **READY** | 2.0     | **Runtime implementation complete** - Report creation, item matching, encrypted chat, claim management, recovery coordination, 8 test files (100%) |
| Blood Donation      | ESF  | DRAFT        | 1.2     | Under development                                                                                                   |

### Known Issues

- **Sev-1 (RESOLVED)**: DSH service runtime implementation is complete. Full NestJS module structure with database integration, JWT authentication, business logic, and all controllers. See `registry/APPROVALS_LOG.md` for details.

## Quick Start

### Prerequisites

- Node.js 18+ (LTS)
- Python 3.9+ (for scripts)
- Git

### Development

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration (database, JWT keys, etc.)

# Run database migrations (if database is set up)
npm run migration:up

# Start development server (NestJS)
npm run start:dev

# The API will be available at:
# - http://localhost:3000/api
# - Swagger UI: http://localhost:3000/api/docs
# - Health check: http://localhost:3000/api/health/live

# Validate OpenAPI contracts
npm run contracts

# Build master OpenAPI spec
npm run build:openapi

# Check for contract drift
npm run check:openapi

# Run tests
npm test

# Build for production
npm run build
```

### Service Development

**Service implementations** are located in `services/srv-<code>/src/**` following a layered architecture:

```text
services/srv-<code>/src/
  domain/              # Domain models and business rules
  application/         # Application services (use cases)
  infrastructure/      # Data access and external integrations
    entities/          # MikroORM entities
    repositories/      # Data repositories
    adapters/          # External service adapters
  interfaces/          # API layer
    controllers/       # HTTP controllers
    dto/              # Data Transfer Objects
  config/              # Service-specific configuration
  tests/               # Service-specific tests
```

**Bridge modules** for NestJS compatibility are in `src/modules/<service-code>/<service-code>.module.ts`:
- These modules import components from `services/srv-<code>/src/**`
- They provide backward compatibility during migration
- See `docs/STRUCTURE_GUIDE.md` for details

See `docs/Guidancefiles/ReposiGOV.mdc` for governance rules and `docs/explainar/services/srv-dsh.md` for service documentation.

## Governance

- **Branch Protection**: See `docs/Guidancefiles/ReposiGOV.mdc` section 2
- **Guards & CI**: See `docs/Guidancefiles/ReposiGOV.mdc` section 3
- **Change Lifecycle**: See `docs/Guidancefiles/ReposiGOV.mdc` section 4
- **SSOT Registry**: `registry/SSOT_INDEX.json`

## Contributing

1. Create a branch: `feat/*`, `fix/*`, `chore/*`, `docs/*`, or `hotfix/*`
2. Follow the change lifecycle (see Governance)
3. Ensure all guards pass before opening a PR
4. Update `registry/SSOT_INDEX.json` if service/app/dashboard status changes

## License

ISC


## Repository Structure

```
bthwani-platform/
├─ apps/                  Mobile applications (React Native + Expo)
│  ├─ app-user/          Customer app
│  ├─ app-partner/       Partner/merchant app
│  ├─ app-captain/       Driver/captain app
│  └─ app-field/         Field agent app
│
├─ web/                   Web applications
│  ├─ website/           Marketing website
│  ├─ webapp/            Customer web app
│  └─ dashboards/        Admin dashboards
│
├─ services/              Backend services (NestJS + Prisma)
│  ├─ srv-dsh/           Delivery & Shopping
│  ├─ srv-amn/           Safe Taxi
│  ├─ srv-knz/           Marketplace
│  ├─ srv-wlt/           Wallet
│  ├─ srv-fin/           Finance
│  └─ ...                Other services
│
├─ libs/                  Shared libraries
│
├─ contracts/             Platform contracts (SSoT)
│  ├─ master/            Master OpenAPI contract
│  ├─ services/          Per-service OpenAPI contracts
│  ├─ ui/                Screens catalog
│  ├─ trace/             Traceability mapping
│  ├─ runtime/           Runtime variables catalog
│  └─ ia/                Information Architecture
│  ├─ master/            Master OpenAPI contract
│  ├─ services/          Per-service OpenAPI contracts
│  ├─ trace/             Traceability catalog
│  ├─ ui/                Screens catalog
│  ├─ runtime/           Runtime variables catalog
│  └─ ia/                IA mapping
│
├─ registry/              Platform governance (SSoT)
│  └─ master/            Master operations universe
│
├─ scripts/               Automation scripts
│  ├─ analysis/          Analysis tools
│  └─ execution/         Execution tools
│
├─ reports/               Generated reports
│  └─ archive/           Archived reports
│
├─ artifacts/             Build artifacts
│  └─ final-build/       Release snapshots (immutable)
│
├─ legacy/                Legacy and archived content
│  ├─ master/            Master OpenAPI contract
│  ├─ services/          Per-service OpenAPI contracts
│  ├─ ui/                Screens catalog
│  ├─ trace/             Traceability mapping
│  ├─ runtime/           Runtime variables catalog
│  └─ ia/                Information Architecture
│  ├─ backups/           Backup files
│  └─ snapshots/         Snapshot files
│
├─ ToBeRemoved/           Files marked for deletion (review pending)
│
└─ docs/                  Documentation
   ├─ architecture/      Architecture docs
   └─ roadmap/           Project roadmap

```

### Key Directories

- **`contracts/`**: Single Source of Truth (SSoT) for all platform contracts (OpenAPI, traceability, screens, runtime vars, IA mapping)
- **`registry/`**: Single Source of Truth (SSoT) for platform governance and operations universe
- **`TRACEABILITY/`**: Traceability mappings for apps and web surfaces
- **`scripts/`**: Analysis and execution automation
- **`reports/`**: Official platform reports and execution summaries
- **`artifacts/`**: Final build snapshots (immutable)
- **`legacy/`**: Legacy and archived content (oas/, backups/, snapshots/, old reports/)
- **`ToBeRemoved/`**: Files marked for deletion (review pending)

For detailed information about each directory, see its README.md file.
