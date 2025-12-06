# BThwani Platform — Naming Conventions & Classification Rules

**Version:** 1.4  
**Status:** ACTIVE (SSOT)  
**Last Updated:** 2025-11-16

---

## 1. Overview

This document defines the **Single Source of Truth (SSoT)** for naming and classification standards across the BThwani Platform repository. All code, documentation, and artifacts MUST follow these conventions.

---

## 2. Repository Type Classification

**BThwani Platform** is a **Hybrid Repository** containing:

- **Backend Services** (NestJS-based microservices)
- **Apps** (Mobile/Web applications)
- **Dashboards** (Internal operational dashboards)
- **Specifications** (OpenAPI schemas, governance docs)
- **Infrastructure** (Docker, CI/CD, migrations)

---

## 3. Core Entities & Codes

### 3.1 Services (SRV-*)

Services are the core backend microservices. Each service has a **unique 3-letter code**.

| Code  | Name                          | Status  | Notes                                |
|-------|-------------------------------|---------|--------------------------------------|
| **DSH** | Delivery & Shopping          | READY   | Includes MPC + Partner Store         |
| **KNZ** | Marketplace                  | DRAFT   | -                                    |
| **AMN** | Safe Taxi                    | DRAFT   | Ride-hailing safety service          |
| **KWD** | Jobs Platform                | READY   | Free job board                       |
| **SND** | On-demand Services           | DRAFT   | -                                    |
| **WLT** | Wallet / Ledger              | DRAFT   | Financial transactions               |
| **ARB** | Escrow & Bookings            | DRAFT   | Booking & payment escrow             |
| **ESF** | Blood Donation (اسعِفني)     | READY   | Emergency blood matching             |
| **MRF** | Lost & Found                 | DRAFT   | -                                    |

**Naming Pattern:**
- Module folder: `src/modules/<lowercase-code>/` (e.g., `src/modules/dsh/`)
- OpenAPI file: `oas/services/<lowercase-code>/openapi.yaml`
- Docker file: `docker/<UpperCamelCase>Service.Dockerfile` (e.g., `DshService.Dockerfile`)

---

### 3.2 Applications (APP-*)

Applications are user-facing mobile or web apps.

| Code           | Name              | Status  | Primary Services              |
|----------------|-------------------|---------|-------------------------------|
| **APP-USER**    | User App          | READY   | DSH, KNZ, AMN, KWD, SND, MRF, ESF, ARB, WLT |
| **APP-PARTNER** | Partner App       | DRAFT   | DSH, ARB, WLT                 |
| **APP-CAPTAIN** | Captain App       | DRAFT   | DSH, AMN, WLT                 |
| **APP-FIELD**   | Field Agent App   | DRAFT   | DSH, ARB                      |

**Naming Pattern:**
- Folder: `apps/<lowercase-name>/` (e.g., `apps/user/`, `apps/partner/`)
- Also accept: `apps/app-<name>/` (e.g., `apps/app-user/`)
- Specs/Screens: `apps/<name>/SCREENS_CATALOG.csv`

---

### 3.3 Dashboards (DASH-*)

Dashboards are internal operational interfaces for staff.

| Code           | Name              | Status  | Primary Services              |
|----------------|-------------------|---------|-------------------------------|
| **DASH-ADMIN**  | Admin Dashboard   | DRAFT   | All services                  |
| **DASH-OPS**    | Operations        | DRAFT   | DSH, AMN, SND                 |
| **DASH-FIN**    | Finance           | DRAFT   | WLT, DSH, ARB                 |
| **DASH-SUPPORT**| Support/CRM       | DRAFT   | DSH, AMN, ARB, ESF, MRF       |
| **DASH-MKT**    | Marketing         | DRAFT   | KNZ, DSH                      |
| **DASH-FLEET**  | Fleet Management  | DRAFT   | AMN, DSH                      |
| **DASH-PARTNER**| Partner Portal    | DRAFT   | DSH, ARB                      |
| **DASH-BI**     | Business Intel    | DRAFT   | All services                  |
| **DASH-SSOT**   | SSOT Viewer       | DRAFT   | All services                  |
| **DASH-SEC**    | Security          | DRAFT   | WLT, ESF, MRF, ARB            |

**Naming Pattern:**
- Folder: `dashboards/<lowercase-name>/` (e.g., `dashboards/admin/`, `dashboards/ops/`)
- Screens: `dashboards/<name>/SCREENS_CATALOG.csv`

---

## 4. Folder & File Naming Rules

### 4.1 General Rules

- **Use `kebab-case`** for folders and files: `my-service-name`, `user-profile.dto.ts`
- **Exceptions:**
  - TypeScript classes use `PascalCase` in code
  - Docker files: `<ServiceName>Service.Dockerfile`
  - Environment files: `.env`, `.env.example`
  - Config files: `mikro-orm.config.ts`, `nest-cli.json`

### 4.2 NestJS Conventions

For services in `src/modules/<service>/`:

- **Controllers:** `*.controller.ts` (e.g., `amn-captain.controller.ts`)
- **Services:** `*.service.ts` (e.g., `trip-lifecycle-manager.service.ts`)
- **DTOs:** `dto/*.dto.ts` (e.g., `create-trip.dto.ts`)
- **Entities:** `entities/*.entity.ts` (e.g., `trip.entity.ts`)
- **Repositories:** `repositories/*.repository.ts`
- **Adapters:** `adapters/*.adapter.ts`
- **Tests:** `*.spec.ts` (co-located with source)

### 4.3 OpenAPI Files

- **Master:** `contracts/master/Master_OpenAPI.yaml`
- **Per-service:** `oas/services/<service-code>/openapi.yaml`

### 4.4 Governance & Specs

- **Decisions:** `docs/DEC-<number>-<short-title>.md`
- **Waves:** `docs/WAVE-<service>-<number>.md` or `docs/WAVE_<SERVICE>_<number>.md`
- **Guards:** `dashboards/guards/guards.yml`, `dashboards/guards/hard_gates.yml`
- **SSOT Index:** `registry/SSOT_INDEX.json`
- **Approvals:** `registry/APPROVALS_LOG.md`

---

## 5. Classification Taxonomy

### 5.1 `entity_type` (Closed List)

Used in `FILE_MAPPING.csv` and traceability files.

| Value         | Description                                       |
|---------------|---------------------------------------------------|
| **service**   | Backend microservice module                       |
| **app**       | User-facing application                           |
| **dashboard** | Internal operational dashboard                    |
| **specs**     | OpenAPI, schemas, governance docs                 |
| **infra**     | Docker, CI/CD, deployment configs                 |
| **runtime**   | Environment variables, runtime configs            |
| **shared**    | Shared UI components, i18n, utilities             |
| **tools**     | Build tools, scripts, guards                      |
| **tests**     | Test files (unit, e2e, integration, contract)     |
| **docs**      | Documentation, guides, decision records           |
| **governance**| SSOT, DEC, WAVE, Guards, Approvals                |
| **traces**    | Traceability tables, mapping files                |
| **other**     | Miscellaneous files                               |

### 5.2 `layer` (Closed List)

Describes architectural layer.

| Value          | Description                                      |
|----------------|--------------------------------------------------|
| **api**        | Controllers, routes, endpoints                   |
| **service**    | Business logic services                          |
| **data**       | Entities, repositories, migrations               |
| **dto**        | Data Transfer Objects                            |
| **adapter**    | External system adapters                         |
| **config**     | Configuration files                              |
| **test**       | Test files                                       |
| **ui**         | UI components (apps/dashboards)                  |
| **spec**       | OpenAPI, contracts, schemas                      |
| **workflow**   | CI/CD, build scripts, guards                     |
| **doc**        | Documentation                                    |
| **other**      | Other layers                                     |

### 5.3 `surface` (Open List, Context-Dependent)

Identifies the public-facing or internal interface.

Examples:
- `APP-USER`, `APP-PARTNER`, `APP-CAPTAIN`, `APP-FIELD`
- `DASH-ADMIN`, `DASH-OPS`, `DASH-FIN`, `DASH-SUPPORT`, `DASH-MKT`, `DASH-FLEET`, `DASH-PARTNER`, `DASH-BI`, `DASH-SSOT`, `DASH-SEC`
- Service API surfaces: `DSH-API`, `KNZ-API`, etc.

---

## 6. Actions in FILE_MAPPING.csv

When documenting structural changes:

| Action   | Description                                         |
|----------|-----------------------------------------------------|
| **keep** | File remains in place                               |
| **move** | File moved from old_path to new_path                |
| **rename**| File renamed (path change, same directory)         |
| **merge**| Multiple files merged into one                      |
| **split**| One file split into multiple                        |
| **delete**| File removed (rarely used, document reason)        |
| **create**| New file created                                   |

---

## 7. Reserved Names & Patterns

### 7.1 Reserved Files (SSoT)

These files are **governance-critical** and must not be moved/renamed without approval:

- `registry/SSOT_INDEX.json`
- `registry/APPROVALS_LOG.md`
- `traces/TRACE_TABLE.csv`
- `FILE_MAPPING.csv` (root or `registry/`)
- `docs/STRUCTURE_GUIDE.md`
- `docs/NAMING_CONVENTIONS.md` (this file)
- `docs/DEV_COMMANDS.md`
- `dashboards/guards/guards.yml`
- `dashboards/guards/hard_gates.yml`

### 7.2 Reserved Prefixes

- **DEC-**: Decision documents
- **WAVE-**: Wave implementation plans
- **SRV-**: Service codes
- **APP-**: Application codes
- **DASH-**: Dashboard codes
- **GOV-**: Governance documents
- **SSOT**: Single Source of Truth references

---

## 8. Compliance & Enforcement

1. **All new files** MUST follow these conventions
2. **Linting/Guards** enforce conventions via:
   - `scripts/guards/guard_*.py|mjs`
   - CI checks in `ci/paths-config.yml`
3. **Legacy exceptions** documented in `STRUCTURE_GUIDE.md`
4. **Changes to this document** require approval via `APPROVALS_LOG.md`

---

## 9. Examples

### Good Names ✅

- `src/modules/dsh/controllers/dsh-orders.controller.ts`
- `apps/user/SCREENS_CATALOG.csv`
- `dashboards/ops/SCREENS_CATALOG.csv`
- `oas/services/amn/openapi.yaml`
- `docs/WAVE-KWD-02-SUMMARY.md`
- `tools/commands/run-build-all.sh`

### Bad Names ❌

- `src/modules/Dsh/Controllers/DshOrders.ts` (wrong case)
- `apps/USER_APP/screens.csv` (inconsistent naming)
- `oas/AMN.yaml` (wrong location)
- `docs/wave_kwd_summary.md` (inconsistent format)
- `tools/BuildAll.sh` (wrong case)

---

## 10. Changelog

| Date       | Version | Change                                      |
|------------|---------|---------------------------------------------|
| 2025-11-16 | 1.4     | Initial creation via AUTO-EXEC              |

---

**Maintained by:** Platform Guild  
**Contact:** See `registry/APPROVALS_LOG.md` for governance process


