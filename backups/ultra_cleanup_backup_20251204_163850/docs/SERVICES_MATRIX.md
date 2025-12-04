# BThwani Platform â€” Services Capability Matrix

**Version:** 1.4  
**Status:** ACTIVE (SSOT)  
**Last Updated:** 2025-11-16

---

## 1. Overview

This document provides a comprehensive matrix of all services, applications, and dashboards in the BThwani Platform, including their capabilities, dependencies, and current status.

**Source of Truth:** `registry/SSOT_INDEX.json`

---

## 2. Services Matrix

### 2.1 Core Services

| Code  | Name                          | Version | Status  | Owner          | Backend | OpenAPI | Docker | Tests | Docs |
|-------|-------------------------------|---------|---------|----------------|---------|---------|--------|-------|------|
| **DSH** | Delivery & Shopping          | 2.2     | âœ… READY | Platform Guild | âœ…      | âœ…      | âœ…     | âœ…    | âœ…   |
| **KNZ** | Marketplace                  | 1.1     | ðŸŸ¡ DRAFT | Platform Guild | âœ…      | âœ…      | âœ…     | âš ï¸    | âš ï¸   |
| **AMN** | Safe Taxi                    | 1.0     | ðŸŸ¡ DRAFT | Platform Guild | âœ…      | âœ…      | âœ…     | âœ…    | âœ…   |
| **KWD** | Jobs Platform                | 1.0     | âœ… READY | Platform Guild | âœ…      | âœ…      | âœ…     | âœ…    | âœ…   |
| **SND** | On-demand Services           | 1.0     | ðŸŸ¡ DRAFT | Platform Guild | âœ…      | âœ…      | âŒ     | âš ï¸    | âš ï¸   |
| **WLT** | Wallet / Ledger              | 1.0     | ðŸŸ¡ DRAFT | Platform Guild | âœ…      | âœ…      | âŒ     | âš ï¸    | âœ…   |
| **ARB** | Escrow & Bookings            | 2.0     | ðŸŸ¡ DRAFT | Platform Guild | âœ…      | âœ…      | âœ…     | âœ…    | âš ï¸   |
| **ESF** | Blood Donation (Ø§Ø³Ø¹ÙÙÙ†ÙŠ)     | 1.2     | âœ… READY | Platform Guild | âœ…      | âœ…      | âœ…     | âœ…    | âœ…   |
| **MRF** | Lost & Found                 | 2.0     | ðŸŸ¡ DRAFT | Platform Guild | âœ…      | âœ…      | âŒ     | âŒ    | âŒ   |

**Legend:**
- âœ… = Complete / Production-ready
- âš ï¸ = Partial / In Progress
- ðŸŸ¡ = Draft / Under Development
- âŒ = Missing / Not Started

---

### 2.2 Service Details

#### DSH â€” Delivery & Shopping

**Description:** Multi-channel delivery and shopping service supporting platform delivery, partner delivery, and pickup.

**Key Features:**
- Multi-party chat (user â†” partner â†” captain)
- Order lifecycle management
- Real-time tracking & ETA
- Partner onboarding (via Field agents)
- Delivery slots & zones
- Proof of Delivery (PoD)
- Incentives & promotions

**Primary Apps:** APP-USER, APP-PARTNER, APP-CAPTAIN, APP-FIELD

**Primary Dashboards:** DASH-ADMIN, DASH-OPS, DASH-FIN, DASH-SUPPORT, DASH-PARTNER, DASH-FLEET, DASH-BI

**Dependencies:** WLT (payments), Captain, Partner, Field modules

**Artifacts:**
- Backend: `services/srv-dsh/src/{domain,application,infrastructure,interfaces,config,tests}/` (SRV-DSH-01)
- OpenAPI: `oas/services/dsh/openapi.yaml`
- Docker: `docker/DshService.Dockerfile`
- Docs: `docs/DSH_*.md`, `scripts/DSH_OPENAPI_PIPELINE.md`

---

#### KNZ â€” Marketplace

**Description:** General marketplace for buying/selling products and services.

**Key Features:**
- Product listings
- Search & filters
- Seller management
- Order processing

**Primary Apps:** APP-USER

**Primary Dashboards:** DASH-ADMIN, DASH-MKT, DASH-BI

**Dependencies:** WLT (payments)

**Artifacts:**
- Backend: `services/srv-knz/src/{domain,application,infrastructure,interfaces,config,tests}/ (SRV-KNZ-01)`
- OpenAPI: `oas/services/knz/openapi.yaml`
- Docker: `docker/KnzService.Dockerfile`
- Tests: `test/knz/`

---

#### AMN â€” Safe Taxi

**Description:** Safe ride-hailing service with enhanced safety features.

**Key Features:**
- Trip matching (passenger â†” captain)
- Real-time location tracking
- SOS emergency alerts
- Pricing engine
- Captain availability management

**Primary Apps:** APP-USER, APP-CAPTAIN

**Primary Dashboards:** DASH-ADMIN, DASH-OPS, DASH-FLEET, DASH-BI

**Dependencies:** WLT (payments), Maps, Notifications

**Adapters:**
- `src/modules/amn/adapters/wallet.adapter.ts` (WLT integration - bridge adapter)
- `src/modules/amn/adapters/maps.adapter.ts` (Maps service)
- `src/modules/amn/adapters/notifications.adapter.ts` (Notifications)
- `src/modules/amn/adapters/audit-logger.adapter.ts` (Audit logging)

**Artifacts:**
- Backend: `services/srv-amn/src/{domain,application,infrastructure,interfaces,config,tests}/ (SRV-AMN-01)`
- OpenAPI: `oas/services/amn/openapi.yaml`
- Docker: `docker/AmnService.Dockerfile`
- Docs: `docs/AMN_IMPLEMENTATION_COMPLETE.md`

---

#### KWD â€” Jobs Platform

**Description:** Free job board platform connecting employers and job seekers.

**Key Features:**
- Job posting
- Job search & filters
- Admin approval workflow
- Support moderation & reporting
- Skills catalog management
- Configurable ranking algorithm

**Planned Features:**
- Application management (future release)
- Employer profiles (future release)

**Primary Apps:** APP-USER

**Primary Dashboards:** DASH-ADMIN, DASH-BI

**Dependencies:** None (standalone)

**Artifacts:**
- Backend: `services/srv-kwd/src/{domain,application,infrastructure,interfaces,config,tests}/` (SRV-KWD-01)
- OpenAPI: `oas/services/kwd/openapi.yaml`
- Docker: `docker/KwdService.Dockerfile`
- Tests: `test/kwd/`
- Docs: `docs/WAVE-KWD-02-*.md`, `KWD-*.md`

---

#### SND â€” On-demand Services

**Description:** On-demand home services (cleaning, repairs, etc.)

**Key Features:**
- Service booking
- Provider matching
- Schedule management
- Service execution tracking

**Primary Apps:** APP-USER

**Primary Dashboards:** DASH-ADMIN, DASH-OPS, DASH-BI

**Dependencies:** WLT (payments)

**Artifacts:**
- Backend: `services/srv-snd/src/{domain,application,infrastructure,interfaces,config,tests}/ (SRV-SND-01)`
- OpenAPI: `oas/services/snd/openapi.yaml`
- Docs: `src/modules/snd/IMPLEMENTATION_SUMMARY.md`

---

#### WLT â€” Wallet / Ledger

**Description:** Financial wallet and transaction ledger for all platform services.

**Key Features:**
- Account balance management
- Transaction logging
- Payment processing
- Refunds & adjustments
- Multi-currency support (planned)

**Primary Apps:** APP-USER, APP-PARTNER, APP-CAPTAIN

**Primary Dashboards:** DASH-ADMIN, DASH-FIN, DASH-BI, DASH-SEC

**Dependencies:** External payment gateways

**Artifacts:**
- Backend: `services/srv-wlt/src/{domain,application,infrastructure,interfaces,config,tests}/ (SRV-WLT-01)`
- OpenAPI: `oas/services/wlt/openapi.yaml`
- Docs: `src/modules/wlt/WLT_IMPLEMENTATION_*.md`

---

#### ARB â€” Escrow & Bookings

**Description:** Booking and escrow service for high-value transactions.

**Key Features:**
- Booking lifecycle management
- Escrow payment holding
- Multi-party chat
- Booking amendments
- Dispute resolution

**Primary Apps:** APP-USER, APP-PARTNER, APP-FIELD

**Primary Dashboards:** DASH-ADMIN, DASH-FIN, DASH-SUPPORT, DASH-BI, DASH-SEC

**Dependencies:** WLT (payments), Identity verification

**Adapters:**
- `services/srv-arb/src/infrastructure/adapters/wallet.adapter.ts` (WLT integration)
- `services/srv-arb/src/infrastructure/adapters/notification.adapter.ts` (Notifications)
- `services/srv-arb/src/infrastructure/adapters/identity.adapter.ts` (Identity service)

**Artifacts:**
- Backend: `services/srv-arb/src/{domain,application,infrastructure,interfaces,config,tests}/ (SRV-ARB-01)`
- OpenAPI: `oas/services/arb/openapi.yaml`
- Docker: `docker/ArbService.Dockerfile`
- Docs: `docs/WAVE-ARB-02.md`
- Wave Scripts: `scripts/ci/arb-wave-02-*.sh|ps1`

---

#### ESF â€” Blood Donation (Ø§Ø³Ø¹ÙÙÙ†ÙŠ)

**Description:** Emergency blood donation matching service.

**Key Features:**
- Blood donation requests
- Donor matching by blood type & location
- Emergency notifications
- Donation history tracking

**Primary Apps:** APP-USER

**Primary Dashboards:** DASH-ADMIN, DASH-SUPPORT, DASH-SEC, DASH-BI

**Dependencies:** Notifications, Geolocation

**Adapters:**
- `src/modules/esf/adapters/notification.adapter.ts` (Notifications - bridge adapter)
- `src/modules/esf/adapters/identity.adapter.ts` (Identity service - bridge adapter)

**Artifacts:**
- Backend: `services/srv-esf/src/{domain,application,infrastructure,interfaces,config,tests}/ (SRV-ESF-01)`
- OpenAPI: `oas/services/esf/openapi.yaml`
- Docker: `docker/EsfService.Dockerfile`
- Docs: `docs/WAVE_ESF_02.md`
- Wave Scripts: `scripts/ci/esf-wave-02-*.sh|ps1`

---

#### MRF â€” Lost & Found

**Description:** Lost and found items service.

**Key Features:**
- Lost item reporting
- Found item registration
- Item matching
- Claim management

**Primary Apps:** APP-USER

**Primary Dashboards:** DASH-ADMIN, DASH-SUPPORT, DASH-BI, DASH-SEC

**Dependencies:** None

**Artifacts:**
- Backend: `services/srv-mrf/src/{domain,application,infrastructure,interfaces,config,tests}/ (SRV-MRF-01)`
- OpenAPI: `oas/services/mrf/openapi.yaml`

---

## 3. Applications Matrix

| Code           | Name              | Version | Status  | Primary Services                    | Screens | Tests | Docs |
|----------------|-------------------|---------|---------|-------------------------------------|---------|-------|------|
| **APP-USER**    | User App          | 2.0.0   | âœ… READY | DSH, KNZ, AMN, KWD, SND, MRF, ESF, ARB, WLT | âœ…      | âœ…    | âœ…   |
| **APP-PARTNER** | Partner App       | 2.0.0   | ðŸŸ¡ DRAFT | DSH, ARB, WLT                       | âœ…      | âš ï¸    | âœ…   |
| **APP-CAPTAIN** | Captain App       | 2.0.0   | ðŸŸ¡ DRAFT | DSH, AMN, WLT                       | âœ…      | âŒ    | âš ï¸   |
| **APP-FIELD**   | Field Agent App   | 2.0.0   | ðŸŸ¡ DRAFT | DSH, ARB                            | âœ…      | âŒ    | âŒ   |

### 3.1 Application Details

#### APP-USER

**Description:** End-user mobile/web application for all customer-facing services.

**Features:**
- Access to all services (DSH, KNZ, AMN, KWD, SND, MRF, ESF, ARB)
|- Unified wallet (WLT)
- Order history & tracking
- Profile management
- Notifications

**Artifacts:**
- Specs: `apps/app-user/`
- Screens: `apps/app-user/SCREENS_CATALOG.csv`
- Tests: `test/playwright/` (app-user project)
- Docs: `apps/app-user/APP_USER_*.md`

---

#### APP-PARTNER

**Description:** Partner/merchant mobile/web application for managing stores and orders.

**Features:**
- DSH order management
- Inventory management
- Partner policies (slots, zones, delivery modes)
- Multi-party chat
- Financial reports

**Artifacts:**
- Specs: `apps/partner/`
- Screens: `apps/partner/SCREENS_CATALOG.csv`
- Tests: `test/playwright/` (app-partner project)
- Docs: `docs/APP-PARTNER_*.md`, `docs/PARTNER_*.md`

---

#### APP-CAPTAIN

**Description:** Driver/captain mobile application for delivery and ride-hailing.

**Features:**
- DSH delivery orders
- AMN ride requests
- Real-time navigation
- Earnings tracking
- Availability management

**Artifacts:**
- Specs: `apps/captain/`
- Screens: `apps/captain/SCREENS_CATALOG.csv`
- Error Catalog: `apps/captain/ERROR_CATALOG.json`
- Traceability: `apps/captain/TRACEABILITY.json`
- Docs: `docs/app-captain-architecture.json`

---

#### APP-FIELD

**Description:** Field agent mobile application for partner onboarding and operations.

**Features:**
- Partner intake & KYC
- Store creation & setup
- Document upload & verification
- Approval workflows

**Artifacts:**
- Specs: `apps/field/`
- Screens: `apps/field/SCREENS_CATALOG.csv`

---

## 4. Dashboards Matrix

| Code           | Name              | Version | Status  | Primary Services                    | Screens | Docs |
|----------------|-------------------|---------|---------|-------------------------------------|---------|------|
| **DASH-ADMIN**  | Admin Dashboard   | 0.1.0   | ðŸŸ¡ DRAFT | All services                        | âœ…      | âš ï¸   |
| **DASH-OPS**    | Operations        | 0.1.0   | ðŸŸ¡ DRAFT | DSH, AMN, SND                       | âœ…      | âš ï¸   |
| **DASH-FIN**    | Finance           | 0.1.0   | ðŸŸ¡ DRAFT | WLT, DSH, ARB                       | âœ…      | âš ï¸   |
| **DASH-SUPPORT**| Support/CRM       | 0.1.0   | ðŸŸ¡ DRAFT | DSH, AMN, ARB, ESF, MRF             | âœ…      | âš ï¸   |
| **DASH-MKT**    | Marketing         | 0.1.0   | ðŸŸ¡ DRAFT | KNZ, DSH                            | âœ…      | âš ï¸   |
| **DASH-FLEET**  | Fleet Management  | 0.1.0   | ðŸŸ¡ DRAFT | AMN, DSH                            | âœ…      | âš ï¸   |
| **DASH-PARTNER**| Partner Portal    | 0.1.0   | ðŸŸ¡ DRAFT | DSH, ARB                            | âœ…      | âš ï¸   |
| **DASH-BI**     | Business Intel    | 0.1.0   | ðŸŸ¡ DRAFT | All services                        | âœ…      | âš ï¸   |
| **DASH-SSOT**   | SSOT Viewer       | 0.1.0   | ðŸŸ¡ DRAFT | All services                        | âœ…      | âš ï¸   |
| **DASH-SEC**    | Security          | 0.1.0   | ðŸŸ¡ DRAFT | WLT, ESF, MRF, ARB                  | âœ…      | âš ï¸   |

### 4.1 Dashboard Details

#### DASH-ADMIN (Admin Dashboard)

**Purpose:** Super admin interface for managing all platform aspects.

**Features:**
- Service configuration
- User management
- Global settings
- System health monitoring

**Artifacts:**
- Screens: `dashboards/dash-admin/SCREENS_CATALOG.csv`

---

#### DASH-OPS (Operations Dashboard)

**Purpose:** Real-time operations monitoring and management.

**Features:**
- Live order/trip monitoring (DSH, AMN, SND)
- Dispatch management
- SLA breach alerts
- Incident management
- Partner notifications

**Artifacts:**
- Screens: `dashboards/dash-ops/SCREENS_CATALOG.csv`

---

#### DASH-FIN (Finance Dashboard)

**Purpose:** Financial operations and reporting.

**Features:**
- Transaction monitoring (WLT)
- Revenue reports (DSH, ARB)
- Payouts & settlements
- Financial audits

**Artifacts:**
- Screens: `dashboards/dash-fin/SCREENS_CATALOG.csv`

---

#### DASH-SUPPORT (Support/CRM Dashboard)

**Purpose:** Customer support and dispute resolution.

**Features:**
- Ticket management
- Dispute resolution (DSH, AMN, ARB)
- Customer communication
- Feedback & ratings

**Artifacts:**
- Screens: `dashboards/dash-support/SCREENS_CATALOG.csv`

---

#### DASH-MKT (Marketing Dashboard)

**Purpose:** Marketing campaigns and analytics.

**Features:**
- Campaign management (KNZ, DSH)
- Promotions & coupons
- Customer segmentation
- Marketing analytics

**Artifacts:**
- Screens: `dashboards/dash-mkt/SCREENS_CATALOG.csv`

---

#### DASH-FLEET (Fleet Management Dashboard)

**Purpose:** Fleet operations for AMN and DSH captains.

**Features:**
- Captain availability
- Vehicle management
- Route optimization
- Performance metrics

**Artifacts:**
- Screens: `dashboards/dash-fleet/SCREENS_CATALOG.csv`

---

#### DASH-PARTNER (Partner Portal Dashboard)

**Purpose:** Partner self-service portal.

**Features:**
- Partner onboarding status
- Order management (DSH, ARB)
- Financial reports
- Performance analytics

**Artifacts:**
- Screens: `dashboards/dash-partner/SCREENS_CATALOG.csv`

---

#### DASH-BI (Business Intelligence Dashboard)

**Purpose:** Advanced analytics and reporting.

**Features:**
- Cross-service analytics
- Trend analysis
- Forecasting
- Executive reports

**Artifacts:**
- Screens: `dashboards/dash-bi/SCREENS_CATALOG.csv`

---

#### DASH-SSOT (SSOT Viewer Dashboard)

**Purpose:** View and manage SSOT registry and governance.

**Features:**
- SSOT_INDEX viewer
- Approval workflows
- Decision records
- Wave status

**Artifacts:**
- Screens: `dashboards/dash-ssot/SCREENS_CATALOG.csv`

---

#### DASH-SEC (Security Dashboard)

**Purpose:** Security monitoring and incident response.

**Features:**
- Security alerts (WLT, ESF, MRF, ARB)
- Fraud detection
- Access control
- Audit logs

**Artifacts:**
- Screens: `dashboards/dash-sec/SCREENS_CATALOG.csv`

---

## 5. Service Dependencies

```
APP-USER
â”œâ”€â”€ DSH â”€â”¬â”€> WLT (payments)
â”‚        â”œâ”€> Captain module
â”‚        â”œâ”€> Partner module
â”‚        â””â”€> Field module
â”œâ”€â”€ KNZ â”€â”€> WLT (payments)
â”œâ”€â”€ AMN â”€â”¬â”€> WLT (payments)
â”‚        â”œâ”€> Maps adapter
â”‚        â””â”€> Notifications adapter
â”œâ”€â”€ KWD (standalone)
â”œâ”€â”€ SND â”€â”€> WLT (payments)
â”œâ”€â”€ WLT (core)
â”œâ”€â”€ ARB â”€â”¬â”€> WLT (payments)
â”‚        â””â”€> Identity adapter
â”œâ”€â”€ ESF â”€â”¬â”€> Notifications adapter
â”‚        â””â”€> Geolocation
â””â”€â”€ MRF (standalone)

APP-PARTNER
â”œâ”€â”€ DSH â”€â”€> WLT
â””â”€â”€ ARB â”€â”€> WLT

APP-CAPTAIN
â”œâ”€â”€ DSH â”€â”€> WLT
â””â”€â”€ AMN â”€â”€> WLT

APP-FIELD
â”œâ”€â”€ DSH (partner onboarding)
â””â”€â”€ ARB (provider onboarding)
```

---

## 6. Technology Stack

### 6.1 Backend (All Services)

- **Framework:** NestJS (Node.js + TypeScript)
- **Database:** PostgreSQL (via MikroORM)
- **API Spec:** OpenAPI 3.0
- **Container:** Docker

### 6.2 Testing

- **Unit:** Jest
- **E2E:** Jest + Supertest
- **Contract:** Spectral (OpenAPI linting)
- **Browser:** Playwright

### 6.3 CI/CD

- **Quality Gates:** Python + Node.js scripts
- **Guards:** `dashboards/guards/guards.yml`, `hard_gates.yml`
- **Waves:** Bash/PowerShell scripts in `scripts/ci/`

---

## 7. Readiness Criteria

A service is considered **READY** when it has:

1. âœ… Complete backend implementation in `src/modules/<service>/`
2. âœ… Valid OpenAPI schema in `oas/services/<service>/openapi.yaml`
3. âœ… Dockerfile in `docker/<Service>Service.Dockerfile`
4. âœ… Unit tests with >80% coverage
5. âœ… E2E tests covering main workflows
6. âœ… Contract tests passing (Spectral)
7. âœ… All quality gates passing
8. âœ… Documentation in `docs/` or service `README.md`
9. âœ… SSOT_INDEX.json updated
10. âœ… TRACE_TABLE.csv entries for all operations

**Current READY Services:** DSH, KWD, ESF

---

## 8. Roadmap

### Phase 1 (Complete)
- âœ… DSH (Delivery & Shopping)
- âœ… KWD (Jobs Platform)
- âœ… ESF (Blood Donation)

### Phase 2 (In Progress)
- ðŸŸ¡ AMN (Safe Taxi) â€” Backend complete, testing in progress
- ðŸŸ¡ WLT (Wallet) â€” Backend complete, integration pending
- ðŸŸ¡ ARB (Escrow & Bookings) â€” Backend complete, testing in progress

### Phase 3 (Planned)
- ðŸ”² KNZ (Marketplace) â€” Backend complete, testing required
- ðŸ”² SND (On-demand Services) â€” Backend complete, Docker & tests required
- ðŸ”² MRF (Lost & Found) â€” Backend complete, all artifacts required

### Phase 4 (Future)
- ðŸ”² Additional services TBD
- ðŸ”² Multi-tenancy support
- ðŸ”² Multi-currency support (WLT)
- ðŸ”² Advanced analytics (DASH-BI)

---

## 9. References

- **SSOT Index:** `registry/SSOT_INDEX.json`
- **Repository Structure:** `docs/STRUCTURE_GUIDE.md`
- **Naming Conventions:** `docs/NAMING_CONVENTIONS.md`
- **Developer Commands:** `docs/DEV_COMMANDS.md`
- **Repository Map:** `docs/REPO_MAP.md`
- **Traceability:** `traces/TRACE_TABLE.csv`

---

## 10. Changelog

| Date       | Version | Change                                      |
|------------|---------|---------------------------------------------|
| 2025-11-16 | 1.4     | Initial creation via AUTO-EXEC              |

---

**Maintained by:** Platform Guild  
**Questions?** See `registry/APPROVALS_LOG.md` for governance process



