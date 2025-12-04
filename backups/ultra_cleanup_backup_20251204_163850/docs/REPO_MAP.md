# BThwani Platform â€” Repository Map

**Version:** 1.4  
**Status:** ACTIVE (SSOT)  
**Last Updated:** 2025-11-16

---

## 1. Visual Repository Structure

```
bthwani-platform/
â”‚
â”œâ”€â”€ ðŸ“± apps/                          # User-Facing Applications
â”‚   â”œâ”€â”€ app-user/                     # APP-USER (end users)
â”‚   â”œâ”€â”€ app-partner/                  # APP-PARTNER (merchants)
â”‚   â”œâ”€â”€ app-captain/                  # APP-CAPTAIN (drivers)
â”‚   â””â”€â”€ app-field/                    # APP-FIELD (field agents)
â”‚
â”œâ”€â”€ ðŸ“Š dashboards/                    # Internal Dashboards
â”‚   â”œâ”€â”€ admin/                        # DASH-ADMIN (super admin)
â”‚   â”œâ”€â”€ ops/                          # DASH-OPS (operations)
â”‚   â”œâ”€â”€ finance/                      # DASH-FIN (finance)
â”‚   â”œâ”€â”€ support/                      # DASH-SUPPORT (CRM)
â”‚   â”œâ”€â”€ marketing/                    # DASH-MKT (marketing)
â”‚   â”œâ”€â”€ fleet/                        # DASH-FLEET (fleet mgmt)
â”‚   â”œâ”€â”€ partner/                      # DASH-PARTNER (partner portal)
â”‚   â”œâ”€â”€ bi/                           # DASH-BI (analytics)
â”‚   â”œâ”€â”€ ssot/                         # DASH-SSOT (SSOT viewer)
â”‚   â”œâ”€â”€ security/                     # DASH-SEC (security)
â”‚   â””â”€â”€ guards/                       # Quality gates (guards.yml)
â”‚
â”œâ”€â”€ ðŸ”§ src/                           # Backend Services (NestJS)
â”‚   â”œâ”€â”€ modules/                      # Bridge modules (NestJS compatibility)
â”‚   â”‚   â”œâ”€â”€ dsh/                      # DSH bridge module
â”‚   â”‚   â”œâ”€â”€ knz/                      # KNZ bridge module
â”‚   â”‚   â”œâ”€â”€ amn/                      # AMN bridge module
â”‚   â”‚   â”œâ”€â”€ kwd/                      # KWD bridge module
â”‚   â”‚   â”œâ”€â”€ snd/                      # SND bridge module
â”‚   â”‚   â”œâ”€â”€ wlt/                      # WLT bridge module
â”‚   â”‚   â”œâ”€â”€ arb/                      # ARB bridge module
â”‚   â”‚   â”œâ”€â”€ esf/                      # ESF bridge module
â”‚   â”‚   â”œâ”€â”€ mrf/                      # MRF bridge module
â”‚   â”‚   â”œâ”€â”€ captain/                  # Captain-specific logic
â”‚   â”‚   â”œâ”€â”€ partner/                  # Partner-specific logic
â”‚   â”‚   â””â”€â”€ field/                    # Field agent logic
â”‚   â”œâ”€â”€ core/                         # Core utilities (auth, guards)
â”‚   â”œâ”€â”€ config/                       # Configuration modules
â”‚   â”œâ”€â”€ shared/                       # Shared backend utilities
â”‚   â”œâ”€â”€ app.module.ts                 # Root application module
â”‚   â””â”€â”€ main.ts                       # Application entry point
â”‚
â”œâ”€â”€ ðŸ—ï¸ services/                      # Service Implementations (Monorepo)
â”‚   â”œâ”€â”€ srv-dsh/                      # SRV-DSH-01 â€” Delivery & Shopping
â”‚   â”œâ”€â”€ srv-kwd/                      # SRV-KWD-01 â€” Jobs Platform
â”‚   â”œâ”€â”€ srv-wlt/                      # SRV-WLT-01 â€” Wallet / Ledger
â”‚   â”œâ”€â”€ srv-amn/                      # SRV-AMN-01 â€” Safe Taxi
â”‚   â”œâ”€â”€ srv-arb/                      # SRV-ARB-01 â€” Escrow & Bookings
â”‚   â”œâ”€â”€ srv-esf/                      # SRV-ESF-01 â€” Blood Donation
â”‚   â”œâ”€â”€ srv-knz/                      # SRV-KNZ-01 â€” Marketplace
â”‚   â”œâ”€â”€ srv-snd/                      # SRV-SND-01 â€” On-demand Services
â”‚   â””â”€â”€ srv-mrf/                      # SRV-MRF-01 â€” Lost & Found
â”‚
â”œâ”€â”€ ðŸ“„ oas/                           # OpenAPI Specifications
â”‚   â”œâ”€â”€ master/                       # Master aggregated spec
â”‚   â”‚   â””â”€â”€ Master_OpenAPI.yaml
â”‚   â””â”€â”€ services/                     # Per-service specs
â”‚       â”œâ”€â”€ dsh/openapi.yaml
â”‚       â”œâ”€â”€ knz/openapi.yaml
â”‚       â”œâ”€â”€ amn/openapi.yaml
â”‚       â”œâ”€â”€ kwd/openapi.yaml
â”‚       â”œâ”€â”€ snd/openapi.yaml
â”‚       â”œâ”€â”€ wlt/openapi.yaml
â”‚       â”œâ”€â”€ arb/openapi.yaml
â”‚       â”œâ”€â”€ esf/openapi.yaml
â”‚       â”œâ”€â”€ mrf/openapi.yaml
â”‚       â””â”€â”€ partner/openapi.yaml
â”‚
â”œâ”€â”€ ðŸ“š docs/                          # Documentation & Governance
â”‚   â”œâ”€â”€ STRUCTURE_GUIDE.md            # Repo structure (SSOT)
â”‚   â”œâ”€â”€ NAMING_CONVENTIONS.md         # Naming standards (SSOT)
â”‚   â”œâ”€â”€ DEV_COMMANDS.md               # Command reference (SSOT)
â”‚   â”œâ”€â”€ REPO_MAP.md                   # This file
â”‚   â”œâ”€â”€ SERVICES_MATRIX.md            # Service capabilities matrix
â”‚   â”œâ”€â”€ ARCHITECTURE.md               # High-level architecture
â”‚   â”œâ”€â”€ DEC-*.md                      # Decision records
â”‚   â”œâ”€â”€ WAVE-*.md                     # Wave implementation plans
â”‚   â”œâ”€â”€ GOV-*.md                      # Governance guides
â”‚   â”œâ”€â”€ *_IMPLEMENTATION_*.md         # Implementation reports
â”‚   â””â”€â”€ *_BUILD_*.md                  # Build reports
â”‚
â”œâ”€â”€ ðŸ—‚ï¸ registry/                      # SSOT Registry
â”‚   â”œâ”€â”€ SSOT_INDEX.json               # Master registry (services/apps/dashboards)
â”‚   â”œâ”€â”€ APPROVALS_LOG.md              # Governance approval log
â”‚   â””â”€â”€ *.json                        # Service-specific configs
â”‚
â”œâ”€â”€ âš™ï¸ runtime/                       # Runtime Configuration
â”‚   â””â”€â”€ RUNTIME_VARS_CATALOG.csv      # Environment variables catalog
â”‚
â”œâ”€â”€ ðŸŽ¨ shared/                        # Shared Components
â”‚   â”œâ”€â”€ ui/                           # Shared UI components
â”‚   â””â”€â”€ i18n/                         # Internationalization (ar, en)
â”‚
â”œâ”€â”€ ðŸ”¨ tools/                         # Build Tools & Wrappers
â”‚   â”œâ”€â”€ commands/                     # Thin command wrappers
â”‚   â”‚   â”œâ”€â”€ run-build-all.(sh|ps1)
â”‚   â”‚   â”œâ”€â”€ run-tests-all.(sh|ps1)
â”‚   â”‚   â”œâ”€â”€ run-contracts-all.(sh|ps1)
â”‚   â”‚   â””â”€â”€ run-tests-srv-*.(sh|ps1)
â”‚   â”œâ”€â”€ gitleaks/                     # Secret scanning tool
â”‚   â””â”€â”€ oasdiff.exe                   # OpenAPI diff tool
â”‚
â”œâ”€â”€ ðŸ› ï¸ scripts/                       # Build Scripts & Guards
â”‚   â”œâ”€â”€ ci/                           # CI/CD scripts
â”‚   â”œâ”€â”€ guards/                       # Quality gate scripts
â”‚   â”œâ”€â”€ contract/                     # Contract testing
â”‚   â”œâ”€â”€ wave/                         # Wave execution
â”‚   â”œâ”€â”€ ssot/                         # SSOT generation
â”‚   â”œâ”€â”€ probes/                       # Health probes
â”‚   â””â”€â”€ *.{js,py,mjs}                 # Utility scripts
â”‚
â”œâ”€â”€ ðŸ§ª test/                          # Tests (e2e, integration, etc.)
â”‚   â”œâ”€â”€ e2e/                          # End-to-end tests
â”‚   â”œâ”€â”€ integration/                  # Integration tests
â”‚   â”œâ”€â”€ performance/                  # Performance tests
â”‚   â”œâ”€â”€ playwright/                   # Browser tests
â”‚   â”œâ”€â”€ contract/                     # Contract tests
â”‚   â””â”€â”€ helpers/                      # Test helpers
â”‚
â”œâ”€â”€ ðŸ”— traces/                        # Traceability
â”‚   â””â”€â”€ TRACE_TABLE.csv               # Master traceability table
â”‚
â”œâ”€â”€ ðŸ—ƒï¸ migrations/                    # Database Migrations
â”‚   â””â”€â”€ Migration*.ts                 # MikroORM migrations
â”‚
â”œâ”€â”€ ðŸ³ docker/                        # Docker Build Definitions
â”‚   â”œâ”€â”€ DshService.Dockerfile
â”‚   â”œâ”€â”€ AmnService.Dockerfile
â”‚   â”œâ”€â”€ EsfService.Dockerfile
â”‚   â”œâ”€â”€ KnzService.Dockerfile
â”‚   â””â”€â”€ KwdService.Dockerfile
â”‚
â”œâ”€â”€ ðŸš€ ci/                            # CI/CD Configuration
â”‚   â””â”€â”€ paths-config.yml              # Path-based CI triggers
â”‚
â”œâ”€â”€ ðŸŒ web/                           # Web Artifacts
â”‚   â”œâ”€â”€ webapp/                       # Web application
â”‚   â”œâ”€â”€ website/                      # Marketing website
â”‚   â””â”€â”€ examples/                     # Web examples
â”‚
â”œâ”€â”€ ðŸ“‹ FILE_MAPPING.csv               # File movement log (SSOT)
â”œâ”€â”€ ðŸ“¦ package.json                   # Node.js dependencies & scripts
â”œâ”€â”€ âš™ï¸ tsconfig.json                  # TypeScript configuration
â”œâ”€â”€ ðŸ”§ nest-cli.json                  # NestJS CLI configuration
â””â”€â”€ ðŸ“– README.md                      # Project overview
```

---

## 2. Service-to-Artifact Mapping

### 2.1 DSH (Delivery & Shopping)

| Artifact Type     | Location                                     |
|-------------------|----------------------------------------------|
| **Backend**       | `services/srv-dsh/src/**` (implementation)   |
| **Bridge Module** | `src/modules/dsh/dsh.module.ts` (NestJS bridge) |
| **OpenAPI**       | `oas/services/dsh/openapi.yaml`              |
| **Docker**        | `docker/DshService.Dockerfile`               |
| **Tests**         | `test/e2e/dsh/`, `services/srv-dsh/src/tests/**` |
| **Screens (App)** | `apps/user/SCREENS_CATALOG.csv` (DSH screens) |
| **Screens (Dash)**| `dashboards/dash-ops/SCREENS_CATALOG.csv` (DSH ops) |
| **Traces**        | `traces/TRACE_TABLE.csv` (DSH operations)    |

### 2.2 KNZ (Marketplace)

| Artifact Type     | Location                                     |
|-------------------|----------------------------------------------|
| **Backend**       | `services/srv-knz/src/**` (implementation)   |
| **Bridge Module** | `src/modules/knz/knz.module.ts` (NestJS bridge) |
| **OpenAPI**       | `oas/services/knz/openapi.yaml`              |
| **Tests**         | `test/knz/`, `services/srv-knz/src/tests/**`  |
| **Screens (App)** | `apps/user/SCREENS_CATALOG.csv` (KNZ screens) |

### 2.3 AMN (Safe Taxi)

| Artifact Type     | Location                                     |
|-------------------|----------------------------------------------|
| **Backend**       | `services/srv-amn/src/**` (implementation)   |
| **Bridge Module** | `src/modules/amn/amn.module.ts` (NestJS bridge) |
| **OpenAPI**       | `oas/services/amn/openapi.yaml`              |
| **Docker**        | `docker/AmnService.Dockerfile`               |
| **Tests**         | `test/e2e/amn-*.e2e-spec.ts`, `services/srv-amn/src/tests/**` |
| **Screens (App)** | `apps/captain/SCREENS_CATALOG.csv` (Captain) |

### 2.4 KWD (Jobs Platform)

| Artifact Type     | Location                                     |
|-------------------|----------------------------------------------|
| **Backend**       | `services/srv-kwd/src/**` (implementation)   |
| **Bridge Module** | `src/modules/kwd/kwd.module.ts` (NestJS bridge) |
| **OpenAPI**       | `oas/services/kwd/openapi.yaml`              |
| **Docker**        | `docker/KwdService.Dockerfile`               |
| **Tests**         | `test/kwd/`, `services/srv-kwd/src/tests/**`  |
| **Wave Plans**    | `docs/WAVE-KWD-02-*.md`                      |

### 2.5 ESF (Blood Donation)

| Artifact Type     | Location                                     |
|-------------------|----------------------------------------------|
| **Backend**       | `services/srv-esf/src/**` (implementation)   |
| **Bridge Module** | `src/modules/esf/esf.module.ts` (NestJS bridge) |
| **OpenAPI**       | `oas/services/esf/openapi.yaml`              |
| **Docker**        | `docker/EsfService.Dockerfile`               |
| **Wave Plans**    | `docs/WAVE_ESF_02.md`                        |
| **Wave Scripts**  | `scripts/ci/esf-wave-02-master.sh`           |

### 2.6 ARB (Escrow & Bookings)

| Artifact Type     | Location                                     |
|-------------------|----------------------------------------------|
| **Backend**       | `services/srv-arb/src/**` (implementation)   |
| **Bridge Module** | `src/modules/arb/arb.module.ts` (NestJS bridge) |
| **OpenAPI**       | `oas/services/arb/openapi.yaml`              |
| **Docker**        | `docker/ArbService.Dockerfile`               |
| **Tests**         | `test/e2e/arb-*.e2e-spec.ts`, `services/srv-arb/src/tests/**` |
| **Wave Plans**    | `docs/WAVE-ARB-02.md`                        |
| **Wave Scripts**  | `scripts/ci/arb-wave-02-master.sh`           |

### 2.7 WLT (Wallet / Ledger)

| Artifact Type     | Location                                     |
|-------------------|----------------------------------------------|
| **Backend**       | `services/srv-wlt/src/**` (implementation)   |
| **Bridge Module** | `src/modules/wlt/wlt.module.ts` (NestJS bridge) |
| **OpenAPI**       | `oas/services/wlt/openapi.yaml`              |
| **Tests**         | `services/srv-wlt/src/tests/**`              |
| **Docs**          | `services/srv-wlt/README.md`                 |

### 2.8 SND (On-demand Services)

| Artifact Type     | Location                                     |
|-------------------|----------------------------------------------|
| **Backend**       | `services/srv-snd/src/**` (implementation)   |
| **Bridge Module** | `src/modules/snd/snd.module.ts` (NestJS bridge) |
| **OpenAPI**       | `oas/services/snd/openapi.yaml`              |
| **Tests**         | `services/srv-snd/src/tests/**`              |
| **Docs**          | `services/srv-snd/README.md`                  |

### 2.9 MRF (Lost & Found)

| Artifact Type     | Location                                     |
|-------------------|----------------------------------------------|
| **Backend**       | `services/srv-mrf/src/**` (implementation)   |
| **Bridge Module** | `src/modules/mrf/mrf.module.ts` (NestJS bridge) |
| **OpenAPI**       | `oas/services/mrf/openapi.yaml`              |
| **Tests**         | `services/srv-mrf/src/tests/**`              |
| **Docs**          | `services/srv-mrf/README.md`                 |

---

## 3. Application-to-Artifact Mapping

### 3.1 APP-USER (User App)

| Artifact Type     | Location                                     |
|-------------------|----------------------------------------------|
| **Specs**         | `apps/user/` or `apps/app-user/`             |
| **Screens**       | `apps/user/SCREENS_CATALOG.csv`              |
| **Tests**         | `test/playwright/` (app-user project)        |
| **Traces**        | `traces/TRACE_TABLE.csv` (APP-USER entries)  |

### 3.2 APP-PARTNER (Partner App)

| Artifact Type     | Location                                     |
|-------------------|----------------------------------------------|
| **Specs**         | `apps/partner/`                              |
| **Screens**       | `apps/partner/SCREENS_CATALOG.csv`           |
| **Tests**         | `test/playwright/` (app-partner project)     |
| **Docs**          | `docs/APP-PARTNER_*.md`                      |

### 3.3 APP-CAPTAIN (Captain App)

| Artifact Type     | Location                                     |
|-------------------|----------------------------------------------|
| **Specs**         | `apps/captain/`                              |
| **Screens**       | `apps/captain/SCREENS_CATALOG.csv`           |
| **Error Catalog** | `apps/captain/ERROR_CATALOG.json`            |
| **Traceability**  | `apps/captain/TRACEABILITY.json`             |

### 3.4 APP-FIELD (Field Agent App)

| Artifact Type     | Location                                     |
|-------------------|----------------------------------------------|
| **Specs**         | `apps/field/`                                |
| **Screens**       | `apps/field/SCREENS_CATALOG.csv`             |

---

## 4. Dashboard-to-Artifact Mapping

| Dashboard      | Location                  | Primary Services            |
|----------------|---------------------------|-----------------------------|
| **DASH-ADMIN** | `dashboards/dash-admin/`       | All services                |
| **DASH-OPS**   | `dashboards/dash-ops/`         | DSH, AMN, SND               |
| **DASH-FIN**   | `dashboards/dash-fin/`     | WLT, DSH, ARB               |
| **DASH-SUPPORT**| `dashboards/dash-support/`    | DSH, AMN, ARB, ESF, MRF     |
| **DASH-MKT**   | `dashboards/dash-mkt/`   | KNZ, DSH                    |
| **DASH-FLEET** | `dashboards/dash-fleet/`       | AMN, DSH                    |
| **DASH-PARTNER**| `dashboards/dash-partner/`    | DSH, ARB                    |
| **DASH-BI**    | `dashboards/dash-bi/`          | All services                |
| **DASH-SSOT**  | `dashboards/dash-ssot/`        | All services                |
| **DASH-SEC**   | `dashboards/dash-sec/`    | WLT, ESF, MRF, ARB          |

---

## 5. Critical Governance Files

| File                               | Purpose                                       | Owner          |
|------------------------------------|-----------------------------------------------|----------------|
| `registry/SSOT_INDEX.json`         | Master registry of services/apps/dashboards   | Platform Guild |
| `registry/APPROVALS_LOG.md`        | Governance approval history                   | Platform Guild |
| `traces/TRACE_TABLE.csv`           | Traceability matrix (screens â†” operations)    | Platform Guild |
| `FILE_MAPPING.csv`                 | File movement & structural change log         | Platform Guild |
| `docs/STRUCTURE_GUIDE.md`          | Repository structure guide (SSOT)             | Platform Guild |
| `docs/NAMING_CONVENTIONS.md`       | Naming standards (SSOT)                       | Platform Guild |
| `docs/DEV_COMMANDS.md`             | Command reference (SSOT)                      | Platform Guild |
| `dashboards/guards/guards.yml`     | Quality gates                                 | Platform Guild |
| `dashboards/guards/hard_gates.yml` | Critical blocking gates                       | Platform Guild |

---

## 6. Navigation Guide

### 6.1 I want to...

| Goal                                  | Go to...                                    |
|---------------------------------------|---------------------------------------------|
| **Understand repo structure**         | `docs/STRUCTURE_GUIDE.md`                   |
| **Find naming conventions**           | `docs/NAMING_CONVENTIONS.md`                |
| **Learn available commands**          | `docs/DEV_COMMANDS.md`                      |
| **Check service capabilities**        | `docs/SERVICES_MATRIX.md`                   |
| **Look up service metadata**          | `registry/SSOT_INDEX.json`                  |
| **Add a new service**                 | `src/modules/<service>/`                    |
| **Define OpenAPI schema**             | `oas/services/<service>/openapi.yaml`       |
| **Add a decision record**             | `docs/DEC-*.md`                             |
| **Trace screen to operation**         | `traces/TRACE_TABLE.csv`                    |
| **Check environment variables**       | `runtime/RUNTIME_VARS_CATALOG.csv`          |
| **Add a quality gate**                | `dashboards/guards/guards.yml`              |
| **Write a test**                      | `test/` or co-locate in `src/`              |
| **Create a migration**                | `npm run migration:create`                  |
| **Run CI locally**                    | `tools/commands/run-*.(sh|ps1)`             |

### 6.2 Service Lifecycle Map

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚                     Service Development Lifecycle                   â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜

1. ðŸ“ Define Service (Decision Record)
   â””â”€> docs/DEC-<number>-<service-name>.md

2. ðŸ—‚ï¸ Register in SSOT
   â””â”€> registry/SSOT_INDEX.json

3. ðŸ”§ Implement Backend
   â””â”€> services/srv-<code>/src/** (layered architecture)
   â””â”€> src/modules/<service>/<service>.module.ts (bridge module)

4. ðŸ“„ Define OpenAPI Schema
   â””â”€> oas/services/<service>/openapi.yaml

5. ðŸ§ª Write Tests
   â”œâ”€> services/srv-<code>/src/tests/** (unit)
   â””â”€> test/e2e/<service>/ (e2e)

6. ðŸ³ Create Dockerfile
   â””â”€> docker/<Service>Service.Dockerfile

7. ðŸš€ Deploy (Wave)
   â”œâ”€> docs/WAVE-<service>-<number>.md (plan)
   â””â”€> scripts/ci/<service>-wave-<number>-master.sh (execution)

8. ðŸ“Š Monitor & Trace
   â”œâ”€> traces/TRACE_TABLE.csv (traceability)
   â””â”€> dashboards/dash-ops/ (operational dashboards)
```

---

## 7. Cross-Cutting Concerns

### 7.1 Authentication & Authorization

| Aspect        | Location                                     |
|---------------|----------------------------------------------|
| **Auth Logic**| `src/core/auth/`                             |
| **Guards**    | `src/core/guards/`                           |
| **RBAC Roles**| `traces/TRACE_TABLE.csv` (rbac_role column)  |

### 7.2 Database

| Aspect        | Location                                     |
|---------------|----------------------------------------------|
| **Config**    | `mikro-orm.config.ts`                        |
| **Entities**  | `src/modules/<service>/entities/`            |
| **Repos**     | `src/modules/<service>/repositories/`        |
| **Migrations**| `migrations/`                                |

### 7.3 Testing

| Type              | Location                                     |
|-------------------|----------------------------------------------|
| **Unit**          | Co-located: `src/**/*.spec.ts`               |
| **E2E**           | `test/e2e/`                                  |
| **Integration**   | `test/integration/`                          |
| **Performance**   | `test/performance/`                          |
| **Contract**      | `test/contract/` + `npm run contracts`       |
| **Playwright**    | `test/playwright/`                           |

### 7.4 CI/CD

| Aspect        | Location                                     |
|---------------|----------------------------------------------|
| **Config**    | `ci/paths-config.yml`                        |
| **Scripts**   | `scripts/ci/`                                |
| **Guards**    | `scripts/guards/`                            |
| **Wrappers**  | `tools/commands/`                            |

---

## 8. Architectural Layers

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚  Layer 1: Presentation (Apps & Dashboards)                        â”‚
â”‚  - apps/                                                          â”‚
â”‚  - dashboards/                                                    â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                             â”‚
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â–¼â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚  Layer 2: API Gateway / Controllers                               â”‚
â”‚  - src/modules/<service>/controllers/                             â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                             â”‚
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â–¼â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚  Layer 3: Business Logic (Services)                               â”‚
â”‚  - src/modules/<service>/services/                                â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                             â”‚
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â–¼â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚  Layer 4: Data Access (Repositories & Entities)                   â”‚
â”‚  - src/modules/<service>/repositories/                            â”‚
â”‚  - src/modules/<service>/entities/                                â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                             â”‚
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â–¼â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚  Layer 5: External Integrations (Adapters)                        â”‚
â”‚  - src/modules/<service>/adapters/                                â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

---

## 9. References

- **Repository Structure:** `docs/STRUCTURE_GUIDE.md`
- **Naming Conventions:** `docs/NAMING_CONVENTIONS.md`
- **Developer Commands:** `docs/DEV_COMMANDS.md`
- **Service Matrix:** `docs/SERVICES_MATRIX.md`
- **SSOT Index:** `registry/SSOT_INDEX.json`
- **Traceability:** `traces/TRACE_TABLE.csv`

---

## 10. Changelog

| Date       | Version | Change                                      |
|------------|---------|---------------------------------------------|
| 2025-11-16 | 1.4     | Initial creation via AUTO-EXEC              |

---

**Maintained by:** Platform Guild  
**Questions?** See `registry/APPROVALS_LOG.md` for governance process




