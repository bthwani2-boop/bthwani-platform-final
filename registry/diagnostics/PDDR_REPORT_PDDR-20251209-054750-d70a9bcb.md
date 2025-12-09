# Platform Deep Diagnostic Report (PDDR)

**Report Version:** 1.0  
**Snapshot ID:** \$(@{reportName=Platform Deep Diagnostic Report (PDDR); version=1.0; meta=; sections=System.Object[]}.meta.snapshotId)\  
**Generated:** 2025-12-09T05:47:50.4435765+03:00  
**Created By:** PDDR Engine  
**Branch:** clean03  
**Commit:** \$(@{reportName=Platform Deep Diagnostic Report (PDDR); version=1.0; meta=; sections=System.Object[]}.meta.commitHash)\  
**Environment:** local  

---

## Executive Summary

**Global Progress Score:** **63.50/100**  
**Overall Status:** **DEGRADED**  
**Confidence Level:** **High**  
**Risk Index:** 0/10  
**Maturity Index:** 0/10  
**Stability Index:** 0/10  

### Key Metrics
- **Critical Issues:** 2
- **High Issues:** 17
- **Medium Issues:** 3
- **Low Issues:** 0
- **Total Next Actions:** 1

---

## Sections Overview

| Section | Name | Score | Status | Summary |
|---------|------|-------|--------|---------|| 0 | Meta & Source | **10/10** | ✅ OK | PDDR metadata and source information |
| 1 | Executive Summary | **6.02/10** | ⚠️ DEGRADED | Platform diagnostic summary: Average score 6.02/10, 2 critical issues, 20 warnings |
| 2 | Methodology | **10/10** | ✅ OK | Cross-Layer Deep Audit Framework with Zero-Omission Protocol |
| 3 | Layer Scores Overview | **6.33/10** | ✅ OK | Overview of all layer scores |
| 4 | Repository Structure & Inventory Diagnostics | **10/10** | ✅ OK | Repository structure analysis: 3266 Git files, Inventory parity: 99%, Missing SSoT artifacts: 2 |
| 5 | OpenAPI & Operations Diagnostics | **3/10** | ❌ BROKEN | OpenAPI analysis: 0 operations in Master OpenAPI, 3425 operations in Universe, 0 without serviceCode |
| 6 | Backend Service Diagnostics | **7/10** | ⚠️ DEGRADED | Backend analysis: 14 services found, 13 with controllers, Routes coverage: 92.86% |
| 7 | Frontend Apps Diagnostics | **7/10** | ⚠️ DEGRADED | Frontend analysis: 4 apps found, 154 total screens, Trace linked ratio: 100% |
| 8 | Web Surfaces Diagnostics | **10/10** | ✅ OK | Web surfaces analysis: 4 web surfaces, 17 dashboards, Total: 21 |
| 9 | Traceability Diagnostics | **0/10** | ❌ BROKEN | Traceability analysis: 0 total traces, 0 operations with screens, 0 unique screens, Accuracy: 0% |
| 10 | Governance & Runtime Diagnostics | **8/10** | ✅ OK | Governance analysis: Guards present: True, SSoT Index: True, Runtime vars: 0 |
| 11 | Infrastructure Diagnostics | **5/10** | ❌ BROKEN | Infrastructure analysis: 0 migrations, 8 CI workflows, 0 env templates |
| 12 | Tests & Quality Diagnostics | **7/10** | ⚠️ DEGRADED | Tests analysis: 140 test files (37 .test.ts, 103 .spec.ts), Coverage present: False |
| 13 | Cross-Layer Consistency & Drift | **0/10** | ❌ BROKEN | Cross-layer analysis: Consistency score: 0%, API-Backend: 0%, API-Frontend: 0%, Traceability: 0% |
| 14 | Red Flags Report | **9/10** | ❌ BROKEN | Critical issues found: 2 |
| 15 | Readiness Scores & Waves | **5.95/10** | ❌ BROKEN | Readiness analysis: Weighted score: 5.95/10, Last completed: Wave 0, Current: Wave 1, Next: Wave 2 |
| 16 | Final Snapshot | **0/10** | ⏳ UNKNOWN | Final snapshot: Global score 0/100, 2 critical issues, 17 high issues, 1 next actions |
| 17 | Appendices | **10/10** | ✅ OK | Appendices section - see CSV exports and detailed data files |

---

## Detailed Sections

### Section 0: Meta & Source

**Score:** 10/10  
**Status:** OK  
**Summary:** PDDR metadata and source information  
#### Metrics

| Metric | Value |
|--------|-------|
| repoRoot | C:\Users\b\Documents\GitHub\bthwani-platform |
| snapshotId | PDDR-20251209-054750-d70a9bcb |
| commitHash | 45ff8860169a5e8caf258806f78cce6b1f67fcc0 |
| branch | clean03 |


---

### Section 1: Executive Summary

**Score:** 6.02/10  
**Status:** DEGRADED  
**Summary:** Platform diagnostic summary: Average score 6.02/10, 2 critical issues, 20 warnings  
#### Metrics

| Metric | Value |
|--------|-------|
| averageScore | 6.02 |
| criticalIssues | 2 |
| totalSections | 18 |
| warnings | 20 |


---

### Section 2: Methodology

**Score:** 10/10  
**Status:** OK  
**Summary:** Cross-Layer Deep Audit Framework with Zero-Omission Protocol  

---

### Section 3: Layer Scores Overview

**Score:** 6.33/10  
**Status:** OK  
**Summary:** Overview of all layer scores  

---

### Section 4: Repository Structure & Inventory Diagnostics

**Score:** 10/10  
**Status:** OK  
**Summary:** Repository structure analysis: 3266 Git files, Inventory parity: 99%, Missing SSoT artifacts: 2  
#### Metrics

| Metric | Value |
|--------|-------|
| inventoryParityScore | 99 |
| missingSSoTArtifacts | 2 items |
| repoTreeAlignment | 100 |
| totalFilesGit | 3266 |
| totalFilesInventoryTXT | 3243 |
| totalFilesInventoryJSON | 3243 |

#### Issues (2)

- **SSOT-001:** SSoT artifact missing: Master_TRACEABILITY (🟠 **HIGH**)
  - Description: File not found: C:\Users\b\Documents\GitHub\bthwani-platform\registry\master\Master_TRACEABILITY.csv
  - Impact: SSoT
  - Affected Layers: SSoT, Operations
- **SSOT-001:** SSoT artifact missing: Screens_Catalog (🟠 **HIGH**)
  - Description: File not found: C:\Users\b\Documents\GitHub\bthwani-platform\registry\master\Master_SCREENS.csv
  - Impact: SSoT
  - Affected Layers: SSoT, Operations

---

### Section 5: OpenAPI & Operations Diagnostics

**Score:** 3/10  
**Status:** BROKEN  
**Summary:** OpenAPI analysis: 0 operations in Master OpenAPI, 3425 operations in Universe, 0 without serviceCode  
#### Metrics

| Metric | Value |
|--------|-------|
| openapiDiscoveryCompleteness | 0 |
| operationsWithoutServiceCode | 0 |
| totalOperations | 0 |
| operationsInUniverse | 3425 |

#### Issues (1)

- **OAS-002:** Master OpenAPI missing (🔴 **CRITICAL**)
  - Description: Master_OpenAPI.yaml not found
  - Impact: OpenAPI
  - Affected Layers: OpenAPI, Operations

---

### Section 6: Backend Service Diagnostics

**Score:** 7/10  
**Status:** DEGRADED  
**Summary:** Backend analysis: 14 services found, 13 with controllers, Routes coverage: 92.86%  
#### Metrics

| Metric | Value |
|--------|-------|
| services | 14 items |
| totalServices | 14 |
| backendRoutesCoverage | 92.86 |
| servicesWithControllers | 13 |

#### Issues (15)

- **BE-srv-amn-002:** Main module missing in srv-amn (🟠 **HIGH**)
  - Description: Expected srv-amn.module.ts not found
  - Impact: Service
  - Affected Layers: Backend, srv-amn
- **BE-srv-arb-002:** Main module missing in srv-arb (🟠 **HIGH**)
  - Description: Expected srv-arb.module.ts not found
  - Impact: Service
  - Affected Layers: Backend, srv-arb
- **BE-srv-assets-002:** Main module missing in srv-assets (🟠 **HIGH**)
  - Description: Expected srv-assets.module.ts not found
  - Impact: Service
  - Affected Layers: Backend, srv-assets
- **BE-srv-controlplane-002:** Main module missing in srv-controlplane (🟠 **HIGH**)
  - Description: Expected srv-controlplane.module.ts not found
  - Impact: Service
  - Affected Layers: Backend, srv-controlplane
- **BE-srv-dsh-002:** Main module missing in srv-dsh (🟠 **HIGH**)
  - Description: Expected srv-dsh.module.ts not found
  - Impact: Service
  - Affected Layers: Backend, srv-dsh
- **BE-srv-esf-002:** Main module missing in srv-esf (🟠 **HIGH**)
  - Description: Expected srv-esf.module.ts not found
  - Impact: Service
  - Affected Layers: Backend, srv-esf
- **BE-srv-fin-002:** Main module missing in srv-fin (🟠 **HIGH**)
  - Description: Expected srv-fin.module.ts not found
  - Impact: Service
  - Affected Layers: Backend, srv-fin
- **BE-srv-hr-002:** Main module missing in srv-hr (🟠 **HIGH**)
  - Description: Expected srv-hr.module.ts not found
  - Impact: Service
  - Affected Layers: Backend, srv-hr
- **BE-srv-knz-002:** Main module missing in srv-knz (🟠 **HIGH**)
  - Description: Expected srv-knz.module.ts not found
  - Impact: Service
  - Affected Layers: Backend, srv-knz
- **BE-srv-kwd-002:** Main module missing in srv-kwd (🟠 **HIGH**)
  - Description: Expected srv-kwd.module.ts not found
  - Impact: Service
  - Affected Layers: Backend, srv-kwd
- **BE-srv-mrf-002:** Main module missing in srv-mrf (🟠 **HIGH**)
  - Description: Expected srv-mrf.module.ts not found
  - Impact: Service
  - Affected Layers: Backend, srv-mrf
- **BE-srv-shared-001:** No controllers found in srv-shared (🟠 **HIGH**)
  - Description: Service srv-shared has no controller files
  - Impact: Service
  - Affected Layers: Backend, srv-shared
- **BE-srv-shared-002:** Main module missing in srv-shared (🟠 **HIGH**)
  - Description: Expected srv-shared.module.ts not found
  - Impact: Service
  - Affected Layers: Backend, srv-shared
- **BE-srv-snd-002:** Main module missing in srv-snd (🟠 **HIGH**)
  - Description: Expected srv-snd.module.ts not found
  - Impact: Service
  - Affected Layers: Backend, srv-snd
- **BE-srv-wlt-002:** Main module missing in srv-wlt (🟠 **HIGH**)
  - Description: Expected srv-wlt.module.ts not found
  - Impact: Service
  - Affected Layers: Backend, srv-wlt

---

### Section 7: Frontend Apps Diagnostics

**Score:** 7/10  
**Status:** DEGRADED  
**Summary:** Frontend analysis: 4 apps found, 154 total screens, Trace linked ratio: 100%  
#### Metrics

| Metric | Value |
|--------|-------|
| totalApps | 4 |
| totalScreens | 154 |
| screensTraceLinkedRatio | 100 |
| appsWithScreens | 4 |
| apps | 4 items |

#### Issues (3)

- **FE-app-captain-001:** app.json missing in app-captain (🟡 **MEDIUM**)
  - Description: app.json not found in app-captain
  - Impact: App
  - Affected Layers: Frontend, app-captain
- **FE-app-field-001:** app.json missing in app-field (🟡 **MEDIUM**)
  - Description: app.json not found in app-field
  - Impact: App
  - Affected Layers: Frontend, app-field
- **FE-app-partner-001:** app.json missing in app-partner (🟡 **MEDIUM**)
  - Description: app.json not found in app-partner
  - Impact: App
  - Affected Layers: Frontend, app-partner

---

### Section 8: Web Surfaces Diagnostics

**Score:** 10/10  
**Status:** OK  
**Summary:** Web surfaces analysis: 4 web surfaces, 17 dashboards, Total: 21  
#### Metrics

| Metric | Value |
|--------|-------|
| surfaces | 4 items |
| totalSurfaces | 21 |
| dashboards | 17 items |
| webSurfacesCount | 4 |
| dashboardsCount | 17 |


---

### Section 9: Traceability Diagnostics

**Score:** 0/10  
**Status:** BROKEN  
**Summary:** Traceability analysis: 0 total traces, 0 operations with screens, 0 unique screens, Accuracy: 0%  
#### Metrics

| Metric | Value |
|--------|-------|
| operationsWithScreens | 0 |
| totalTraces | 0 |
| screensWithOperations | 0 |
| traceAccuracyScore | 0 |

#### Issues (1)

- **TRACE-002:** Traceability file missing (🔴 **CRITICAL**)
  - Description: Master_TRACEABILITY.csv not found
  - Impact: Traceability
  - Affected Layers: Traceability
#### Next Actions (1)

- **NA-TRACE-001:** Improve traceability coverage 🟠
  - Description: Link more operations to screens in Master_TRACEABILITY.csv
  - Priority: High
  - Wave: Wave 1
  - Owner: Engineer

---

### Section 10: Governance & Runtime Diagnostics

**Score:** 8/10  
**Status:** OK  
**Summary:** Governance analysis: Guards present: True, SSoT Index: True, Runtime vars: 0  
#### Metrics

| Metric | Value |
|--------|-------|
| ssotIndexPresent | True |
| runtimeVarsAlignmentScore | 0 |
| guardsPresent | True |
| runtimeVarsCount | 0 |


---

### Section 11: Infrastructure Diagnostics

**Score:** 5/10  
**Status:** BROKEN  
**Summary:** Infrastructure analysis: 0 migrations, 8 CI workflows, 0 env templates  
#### Metrics

| Metric | Value |
|--------|-------|
| envTemplatesCount | 0 |
| migrationsCount | 0 |
| dbMigrationsCompletenessScore | 50 |
| ciWorkflowsCount | 8 |
| ciCoverageScore | 100 |


---

### Section 12: Tests & Quality Diagnostics

**Score:** 7/10  
**Status:** DEGRADED  
**Summary:** Tests analysis: 140 test files (37 .test.ts, 103 .spec.ts), Coverage present: False  
#### Metrics

| Metric | Value |
|--------|-------|
| testFilesCount | 37 |
| totalTestFiles | 140 |
| testsCoverageApprox | 14 |
| coveragePresent | False |
| specFilesCount | 103 |
| testQualityIndex | 7 |


---

### Section 13: Cross-Layer Consistency & Drift

**Score:** 0/10  
**Status:** BROKEN  
**Summary:** Cross-layer analysis: Consistency score: 0%, API-Backend: 0%, API-Frontend: 0%, Traceability: 0%  
#### Metrics

| Metric | Value |
|--------|-------|
| traceabilityConsistency | 0 |
| openAPIOps | 0 |
| apiBackendConsistency | 0 |
| backendServices | 14 |
| frontendScreens | 154 |
| crossLayerConsistencyScore | 0 |
| traceabilityOps | 0 |
| apiFrontendConsistency | 0 |


---

### Section 14: Red Flags Report

**Score:** 9/10  
**Status:** BROKEN  
**Summary:** Critical issues found: 2  
#### Metrics

| Metric | Value |
|--------|-------|
| criticalIssuesCount | 2 |


---

### Section 15: Readiness Scores & Waves

**Score:** 5.95/10  
**Status:** BROKEN  
**Summary:** Readiness analysis: Weighted score: 5.95/10, Last completed: Wave 0, Current: Wave 1, Next: Wave 2  
#### Metrics

| Metric | Value |
|--------|-------|
| weightedScore | 5.95 |
| currentWave | Wave 1 |
| lastCompletedWave | Wave 0 |
| recommendedNextWave | Wave 2 |
| readinessScores | System.Collections.Hashtable |


---

### Section 16: Final Snapshot

**Score:** 0/10  
**Status:** UNKNOWN  
**Summary:** Final snapshot: Global score 0/100, 2 critical issues, 17 high issues, 1 next actions  
#### Metrics

| Metric | Value |
|--------|-------|
| highIssues | 17 |
| workingWell | 6 items |
| needsWork | 7 items |
| overallStatus | UNKNOWN |
| confidenceLevel | Low |
| globalProgressScore | 0 |
| totalIssues | 22 |
| totalNextActions | 1 |
| criticalIssues | 2 |


---

### Section 17: Appendices

**Score:** 10/10  
**Status:** OK  
**Summary:** Appendices section - see CSV exports and detailed data files  
#### Metrics

| Metric | Value |
|--------|-------|
| rawDataFiles | 6 items |
| csvExportsGenerated | 6 |


---

## Appendices

See Section 17 for detailed appendices including:
- Raw data files
- CSV exports
- Dependency maps
- Detailed logs

---

**Report Hash:** \$(@{reportName=Platform Deep Diagnostic Report (PDDR); version=1.0; meta=; sections=System.Object[]}.meta.snapshotHash)\  
**Generated by:** PDDR Engine v1.0
