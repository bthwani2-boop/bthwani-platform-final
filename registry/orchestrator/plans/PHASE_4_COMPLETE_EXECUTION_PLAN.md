# PHASE_4: SSOT Quality Lock – Analysis & Remediation Execution Plan
# قفل جودة SSOT – خطة التحليل والإصلاح الكاملة (بدون أي حذف)

**File:** `registry/orchestrator/plans/PHASE_4_COMPLETE_EXECUTION_PLAN.md`  
**Generated:** 2025-12-11  
**Methodology:** ANALYZE → PLAN → PREPARE (NO-APPLY)  
**Mode:** Analysis & Planning Only (No Direct Data Modifications on SSOT Files)

---

## Phase Overview – PHASE_4 Split

### 0.1 تعريف المرحلة

- **phaseId:** `PHASE_4`
- **phaseName:** `SSOT Quality Lock`
- **phaseNameArabic:** `قفل جودة SSOT`
- **phaseFamily:** `Family B: SSOT, Inventory & Quality Foundation`

### 0.2 تقسيم المرحلة داخليًا

تعامل PHASE_4 الآن كمرحلتين فرعيتين داخليًا:

**PHASE_4.A – Validation Framework (IMPLEMENTATION DONE)** ✅  
بناء إطار الفحص الكامل لـ SSOT:
- Column coverage
- Duplicate detection
- Schema compliance
- SSOT quality report
- SSOT quality guards

**PHASE_4.B – SSOT Data Remediation (SAFE MODE – NO DATA LOSS)** – هذه الخطة  
إصلاح بيانات SSOT نفسها، بدون أي حذف، مع:
- Backups كاملة (ARCHIVE)
- ترحيل إلى LEGACY / TO_BE_REMOVED
- Remediation log مركزي
- رفع schema compliance إلى 100%
- خفض critical duplicates إلى 0
- تمرير جميع Quality Gates

هذه الوثيقة تغطي:
- توثيق حالة PHASE_4.A (كإطار فحص مكتمل)
- تصميم وتنفيذ خطة PHASE_4.B في وضع ANALYZE → PLAN → PREPARE فقط (بدون APPLY فعلي على البيانات).

### Current Phase (from PROJECT_PHASES.json)
- **currentPhase:** `PHASE_0` (Bootstrap Orchestrator Files)
- **Status:** IN_PROGRESS
- **Note:** This is for display only. No modifications to PROJECT_PHASES.json will be made.

#### Phase Description
Lock SSOT file quality internally: column coverage, no critical duplicates, schema compliance.

#### Objectives

**1.1 الأهداف المشتركة (After 4.A + 4.B):**
1. Column Coverage = 100% لكل ملفات SSOT CSV
2. Schema Compliance = 100% لكل ملفات SSOT (CSV/YAML/JSON)
3. Critical Duplicates = 0 (جميع الازدواجيات الحرجة تم حلّها أو ترحيلها بشكل آمن)
4. All Quality Gates = PASS في ssot-quality-report.json
5. Zero Guessing على جميع SSOT Metrics (كل رقم مبني على تحليل فعلي للملفات)

**1.2 نطاق PHASE_4.B تحديدًا:**

**In Scope (لـ 4.B):**
- تحليل عميق لتقارير:
  - `phase-4-task-4.2-duplicates.json`
  - `phase-4-task-4.3-schema-compliance.json`
  - `ssot-quality-report.json`
- تصميم خطة إصلاح (remediation) كاملة بدون أي حذف:
  - قواعد LEGACY / TO_BE_REMOVED
  - آلية ARCHIVE + LOG
  - قواعد توحيد المعرفات IDs/operationIds/screen_ids
- تجهيز سكربتات PowerShell في وضع PREPARE ONLY:
  - لإنشاء المجلدات والـ backups
  - لتجهيز Patch Plans (CSV/JSON) بدون تنفيذ تلقائي
- عدم تعديل أي ملف SSOT فعليًا في هذه الخطة (لا يوجد APPLY داخل هذا الملف)

**Out of Scope (لـ 4.B في هذه الوثيقة):**
- أي تنفيذ مباشر (APPLY) لتغييرات على SSOT
- أي Cross-Layer Parity (سيتكفل به PHASE_7 فما بعد)
- أي تعديل على بنية الأوركسترا نفسها

#### Scope

**In Scope:**
- All SSOT master files (CSV, YAML, JSON)
- Column coverage validation for CSV files
- Duplicate detection (operationIds, paths, screen_ids, runtime vars)
- Schema compliance validation
- Quality gate enforcement
- SSOT quality report generation

**Out of Scope (Original - Now Covered by 4.B):**
- ~~Modifying SSOT content (only validation)~~ → Now in PHASE_4.B
- Cross-layer parity checks (PHASE_7)
- Build system validation (PHASE_5)
- UI/UX consistency (PHASE_6)
- Test coverage (PHASE_9)

#### Acceptance Criteria
1. ✅ `registry/orchestrator/reports/ssot-quality-report.json` exists and contains valid data
2. ✅ All required columns present (100% coverage) across all SSOT CSV files
3. ✅ Zero critical unclassified duplicates in all SSOT files
4. ✅ 100% schema compliance for all SSOT files
5. ✅ All quality gates passed
6. ✅ Zero guessing on SSOT metrics (all metrics backed by evidence)

#### Key Metrics
- **Column Coverage:** 100% (all required columns present)
- **Critical Duplicates:** 0 (zero unclassified critical duplicates)
- **Schema Compliance:** 100% (all files pass schema validation)
- **Quality Gates:** 100% pass rate
- **SSOT Files Validated:** All files in SSOT_INDEX.json

#### Related Services
- All services (DSH, WLT, KNZ, AMN, ESF, SND, MRF, KWD, ARB, FIN, HR) - SSOT files contain operations from all services

#### Related Surfaces
- All surfaces (APP-USER, APP-PARTNER, APP-CAPTAIN, APP-FIELD, DASH-ADMIN, etc.) - Screens catalog covers all surfaces

#### Dependencies
- **Prerequisites:**
  - PHASE_0: Bootstrap Orchestrator Files (COMPLETE)
  - PHASE_1: Reality Scan (COMPLETE - PDDR exists)
  - PHASE_2: Orchestrator Stability (IN_PROGRESS)
  - PHASE_3: SSOT Inventory Bootstrap (IN_PROGRESS - SSOT files exist)
- **Blocks:**
  - PHASE_5: Build System Ready (requires SSOT quality locked)

---

## Deep Analysis for PHASE_4

### Evidence Found

#### 1. SSOT Files Existence
**Evidence Type:** File System Check  
**Status:** ✅ **PARTIAL**

**Found Files:**
- ✅ `contracts/master/Master_OpenAPI.yaml` - EXISTS
- ✅ `contracts/ui/Master_SCREENS_CATALOG.csv` - EXISTS (1,663 rows)
- ✅ `contracts/trace/Master_TRACEABILITY.csv` - EXISTS
- ✅ `contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv` - EXISTS
- ✅ `registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv` - EXISTS (78 rows in sample)
- ✅ `registry/master/Master_OAS_OPERATIONS.csv` - EXISTS
- ✅ `registry/SSOT_INDEX.json` - EXISTS (v2.2.0, updated 2025-12-09)

**Missing Evidence:**
- ❓ `registry/orchestrator/reports/ssot-quality-report.json` - **NOT FOUND** (Required for PHASE_4)
- ❓ Column coverage reports - **NOT FOUND**
- ❓ Duplicate detection reports - **NOT FOUND**
- ❓ Schema compliance reports - **NOT FOUND**

#### 2. Existing Validators
**Evidence Type:** Code Analysis  
**Status:** ⚠️ **PARTIAL**

**Found Components:**
- ✅ `scripts/orchestrator/ssot/ssot-validator.ps1` - EXISTS
  - Functions: `Test-SSoTPresence`, `Test-SSoTIntegrity`, `Calculate-SSoTCoverageMetrics`
  - **Gap:** No column coverage validation function
  - **Gap:** No duplicate detection function
  - **Gap:** No schema compliance validation function

**Missing Components:**
- ❌ `SSOTValidator` component (mentioned in PHASES_14_BLUEPRINT but not fully implemented)
- ❌ `OperationsUniverseValidator` component
- ❌ `OpenAPILinter` component
- ❌ `APIValidator` component

#### 3. Guards Status
**Evidence Type:** Code Search  
**Status:** ❌ **NOT FOUND**

**Required Guards (from PHASES_14_BLUEPRINT):**
- ❌ G-SSOT-BASIC-STRUCTURE - **NOT FOUND**
- ❌ G-SSOT-SCHEMA - **NOT FOUND**
- ❌ G-SSOT-DUPLICATES - **NOT FOUND**
- ❌ G-SSOT-QUALITY-GATES - **NOT FOUND**
- ❌ G-SSOT-COLUMN-COVERAGE - **NOT FOUND**
- ❌ G-SSOT-CONSISTENCY - **NOT FOUND**

**Note:** Guards from PHASE_3 should exist, but verification needed.

#### 4. Schema Definitions
**Evidence Type:** Code Analysis  
**Status:** ⚠️ **PARTIAL**

**Found:**
- ✅ `scripts/comprehensive-validation-100-percent.py` - Contains expected headers for some CSV files:
  - `Master_ROUTES_BACKEND.csv`: 11 columns
  - `Master_OAS_OPERATIONS.csv`: 22 columns
  - `Master_DASH_ACTIONS.csv`: 10 columns
  - `Master_ROUTES_FRONTEND.csv`: 9 columns

**Missing:**
- ❌ Complete schema definitions for all SSOT CSV files
- ❌ Schema validation logic for YAML files (Master_OpenAPI.yaml)
- ❌ Schema validation logic for JSON files (SSOT_INDEX.json, IA_MAP.json)

#### 5. PDDR Evidence
**Evidence Type:** PDDR Report  
**Status:** ⚠️ **DEGRADED**

**From PDDR_SNAPSHOT.json:**
- **Overall Status:** BROKEN
- **Global Progress Score:** 53.16
- **Confidence Level:** Low
- **Constraints:** 3 missing SSOT artifacts (but paths are incorrect - files exist in different locations)

**Relevant Metrics:**
- SSOT artifacts missing: 3 (but these are path mismatches, not actual missing files)
- SSOT artifacts present: false (incorrect - files exist)

### Gaps Identified

#### Gap 1: SSOT Quality Report Missing
**Severity:** CRITICAL  
**Description:** `registry/orchestrator/reports/ssot-quality-report.json` does not exist  
**Impact:** Cannot verify PHASE_4 completion  
**Required Action:** Generate comprehensive SSOT quality report

#### Gap 2: Column Coverage Validation Not Implemented
**Severity:** CRITICAL  
**Description:** No function to validate column coverage for SSOT CSV files  
**Impact:** Cannot verify 100% column coverage  
**Required Action:** Implement column coverage validator

#### Gap 3: Duplicate Detection Not Implemented
**Severity:** CRITICAL  
**Description:** No function to detect critical duplicates (operationIds, paths, screen_ids)  
**Impact:** Cannot verify zero critical duplicates  
**Required Action:** Implement duplicate detector

#### Gap 4: Schema Compliance Validation Not Implemented
**Severity:** CRITICAL  
**Description:** No comprehensive schema validation for all SSOT file types  
**Impact:** Cannot verify 100% schema compliance  
**Required Action:** Implement schema validator

#### Gap 5: SSOT Guards Not Implemented
**Severity:** HIGH  
**Description:** Required guards (G-SSOT-*) not found in codebase  
**Impact:** Cannot enforce quality gates  
**Required Action:** Implement SSOT quality guards

#### Gap 6: Complete Schema Definitions Missing
**Severity:** HIGH  
**Description:** Schema definitions incomplete for all SSOT files  
**Impact:** Cannot validate schema compliance  
**Required Action:** Define complete schemas for all SSOT files

### Risks

1. **Risk:** SSOT files may have structural issues not yet detected
   - **Mitigation:** Implement comprehensive validation before quality lock

2. **Risk:** Schema definitions may be incomplete or incorrect
   - **Mitigation:** Validate schemas against actual file structures

3. **Risk:** Duplicate detection may miss edge cases
   - **Mitigation:** Implement multiple duplicate detection strategies

4. **Risk:** Quality gates may be too strict or too lenient
   - **Mitigation:** Define clear, measurable quality gate criteria

### Constraints

1. **Constraint:** Cannot modify SSOT files (validation only)
2. **Constraint:** Must work with existing file structures
3. **Constraint:** Must respect existing orchestrator architecture
4. **Constraint:** Must follow ZERO-GUESSING policy (all metrics must be evidence-based)

---

## Execution Plan – Pillars → Waves → Batches → Tasks → Micro-Tasks

### Pillar 1: SSOT Column Coverage Validation
**Objective:** Ensure 100% column coverage across all SSOT CSV files

#### Wave 1.1: Schema Definition & Discovery
**Goal:** Define complete schemas for all SSOT CSV files

##### Batch 1.1.1: Extract Current Column Structures
**Tasks:**
- **Task 1.1.1.1:** Read all SSOT CSV files and extract current column headers
- **Task 1.1.1.2:** Document column names, types, and requirements for each file

**Micro-Tasks:**
- **MT-1.1.1.1.1:** Read `contracts/ui/Master_SCREENS_CATALOG.csv` and extract headers
  - **Target File:** `contracts/ui/Master_SCREENS_CATALOG.csv`
  - **Output:** List of column names
  - **Verification:** File exists and is readable
- **MT-1.1.1.1.2:** Read `contracts/trace/Master_TRACEABILITY.csv` and extract headers
  - **Target File:** `contracts/trace/Master_TRACEABILITY.csv`
  - **Output:** List of column names
  - **Verification:** File exists and is readable
- **MT-1.1.1.1.3:** Read `contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv` and extract headers
  - **Target File:** `contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv`
  - **Output:** List of column names
  - **Verification:** File exists and is readable
- **MT-1.1.1.1.4:** Read `registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv` and extract headers
  - **Target File:** `registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv`
  - **Output:** List of column names
  - **Verification:** File exists and is readable
- **MT-1.1.1.1.5:** Read `registry/master/Master_OAS_OPERATIONS.csv` and extract headers
  - **Target File:** `registry/master/Master_OAS_OPERATIONS.csv`
  - **Output:** List of column names
  - **Verification:** File exists and is readable
- **MT-1.1.1.1.6:** Read all other SSOT CSV files from SSOT_INDEX.json and extract headers
  - **Target File:** `registry/SSOT_INDEX.json` (to get list of files)
  - **Output:** List of column names for each file
  - **Verification:** All files in SSOT_INDEX.json are readable

##### Batch 1.1.2: Define Required Column Schemas
**Tasks:**
- **Task 1.1.2.1:** Define required columns for each SSOT CSV file
- **Task 1.1.2.2:** Document optional vs required columns

**Micro-Tasks:**
- **MT-1.1.2.1.1:** Create schema definition file for Master_SCREENS_CATALOG.csv
  - **Target File:** `registry/orchestrator/schemas/screens-catalog-schema.json` (NEW)
  - **Output:** JSON schema with required/optional columns
  - **Verification:** Schema file created with valid JSON structure
- **MT-1.1.2.1.2:** Create schema definition file for Master_TRACEABILITY.csv
  - **Target File:** `registry/orchestrator/schemas/traceability-schema.json` (NEW)
  - **Output:** JSON schema with required/optional columns
  - **Verification:** Schema file created with valid JSON structure
- **MT-1.1.2.1.3:** Create schema definition file for Master_RUNTIME_VARS_CATALOG.csv
  - **Target File:** `registry/orchestrator/schemas/runtime-vars-schema.json` (NEW)
  - **Output:** JSON schema with required/optional columns
  - **Verification:** Schema file created with valid JSON structure
- **MT-1.1.2.1.4:** Create schema definition file for Master_OPERATIONS_UNIVERSE_normalized.csv
  - **Target File:** `registry/orchestrator/schemas/operations-universe-schema.json` (NEW)
  - **Output:** JSON schema with required/optional columns
  - **Verification:** Schema file created with valid JSON structure
- **MT-1.1.2.1.5:** Create schema definition file for Master_OAS_OPERATIONS.csv
  - **Target File:** `registry/orchestrator/schemas/oas-operations-schema.json` (NEW)
  - **Output:** JSON schema with required/optional columns
  - **Verification:** Schema file created with valid JSON structure
- **MT-1.1.2.1.6:** Create schema definitions for all other SSOT CSV files
  - **Target File:** `registry/orchestrator/schemas/*.json` (NEW)
  - **Output:** JSON schemas for all SSOT CSV files
  - **Verification:** Schema files created for all files in SSOT_INDEX.json

#### Wave 1.2: Column Coverage Validation
**Goal:** Validate 100% column coverage for all SSOT CSV files

##### Batch 1.2.1: Implement Column Coverage Validator
**Tasks:**
- **Task 1.2.1.1:** Create PowerShell function to validate column coverage
- **Task 1.2.1.2:** Integrate with existing ssot-validator.ps1

**Micro-Tasks:**
- **MT-1.2.1.1.1:** Create function `Test-SSoTColumnCoverage` in ssot-validator.ps1
  - **Target File:** `scripts/orchestrator/ssot/ssot-validator.ps1`
  - **Output:** Function that validates column coverage
  - **Verification:** Function exists and is loadable
- **MT-1.2.1.1.2:** Function reads schema definitions from schemas directory
  - **Target File:** `scripts/orchestrator/ssot/ssot-validator.ps1`
  - **Output:** Function loads schemas correctly
  - **Verification:** Function can read schema files
- **MT-1.2.1.1.3:** Function validates CSV file against schema
  - **Target File:** `scripts/orchestrator/ssot/ssot-validator.ps1`
  - **Output:** Validation result (coverage percentage, missing columns)
  - **Verification:** Function returns correct coverage percentage

##### Batch 1.2.2: Generate Column Coverage Report
**Tasks:**
- **Task 1.2.2.1:** Run column coverage validation for all SSOT CSV files
- **Task 1.2.2.2:** Generate report with coverage percentages

**Micro-Tasks:**
- **MT-1.2.2.1.1:** Create script to run column coverage validation
  - **Target File:** `scripts/orchestrator/phases/phase-4/phase-4-column-coverage.ps1` (NEW)
  - **Output:** Script that validates all SSOT CSV files
  - **Verification:** Script exists and is executable
- **MT-1.2.2.1.2:** Script generates JSON report with coverage results
  - **Target File:** `registry/orchestrator/reports/phase-4-task-4.1-column-coverage.json` (NEW)
  - **Output:** JSON report with coverage for each file
  - **Verification:** Report file created with valid JSON structure
- **MT-1.2.2.1.3:** Report includes: required columns, present columns, missing columns, coverage percentage
  - **Target File:** `registry/orchestrator/reports/phase-4-task-4.1-column-coverage.json`
  - **Output:** Complete coverage data for each file
  - **Verification:** All required fields present in report

### Pillar 2: Critical Duplicate Detection
**Objective:** Detect and classify all critical duplicates (zero unclassified critical duplicates)

#### Wave 2.1: Duplicate Detection Strategy
**Goal:** Define what constitutes critical vs non-critical duplicates

##### Batch 2.1.1: Define Duplicate Types
**Tasks:**
- **Task 2.1.1.1:** Define critical duplicate types (operationIds, paths, screen_ids)
- **Task 2.1.1.2:** Define non-critical duplicate types

**Micro-Tasks:**
- **MT-2.1.1.1.1:** Document critical duplicate types in specification
  - **Target File:** `registry/orchestrator/specs/duplicate-types-spec.json` (NEW)
  - **Output:** JSON specification of duplicate types
  - **Verification:** Specification file created with valid JSON
- **MT-2.1.1.1.2:** Define operationId duplicates as critical
  - **Target File:** `registry/orchestrator/specs/duplicate-types-spec.json`
  - **Output:** Specification includes operationId duplicates
  - **Verification:** operationId marked as critical
- **MT-2.1.1.1.3:** Define path duplicates as critical
  - **Target File:** `registry/orchestrator/specs/duplicate-types-spec.json`
  - **Output:** Specification includes path duplicates
  - **Verification:** path marked as critical
- **MT-2.1.1.1.4:** Define screen_id duplicates as critical
  - **Target File:** `registry/orchestrator/specs/duplicate-types-spec.json`
  - **Output:** Specification includes screen_id duplicates
  - **Verification:** screen_id marked as critical

##### Batch 2.1.2: Implement Duplicate Detector
**Tasks:**
- **Task 2.1.2.1:** Create PowerShell function to detect duplicates
- **Task 2.1.2.2:** Classify duplicates as critical vs non-critical

**Micro-Tasks:**
- **MT-2.1.2.1.1:** Create function `Find-SSoTDuplicates` in ssot-validator.ps1
  - **Target File:** `scripts/orchestrator/ssot/ssot-validator.ps1`
  - **Output:** Function that detects duplicates
  - **Verification:** Function exists and is loadable
- **MT-2.1.2.1.2:** Function detects duplicate operationIds in Master_OAS_OPERATIONS.csv
  - **Target File:** `scripts/orchestrator/ssot/ssot-validator.ps1`
  - **Output:** List of duplicate operationIds
  - **Verification:** Function returns correct duplicates
- **MT-2.1.2.1.3:** Function detects duplicate paths in Master_OPERATIONS_UNIVERSE_normalized.csv
  - **Target File:** `scripts/orchestrator/ssot/ssot-validator.ps1`
  - **Output:** List of duplicate paths
  - **Verification:** Function returns correct duplicates
- **MT-2.1.2.1.4:** Function detects duplicate screen_ids in Master_SCREENS_CATALOG.csv
  - **Target File:** `scripts/orchestrator/ssot/ssot-validator.ps1`
  - **Output:** List of duplicate screen_ids
  - **Verification:** Function returns correct duplicates
- **MT-2.1.2.1.5:** Function classifies duplicates as critical vs non-critical
  - **Target File:** `scripts/orchestrator/ssot/ssot-validator.ps1`
  - **Output:** Classified duplicates
  - **Verification:** Classification matches specification

#### Wave 2.2: Duplicate Report Generation
**Goal:** Generate comprehensive duplicate detection report

##### Batch 2.2.1: Generate Duplicate Report
**Tasks:**
- **Task 2.2.1.1:** Run duplicate detection for all SSOT files
- **Task 2.2.1.2:** Generate report with all duplicates classified

**Micro-Tasks:**
- **MT-2.2.1.1.1:** Create script to run duplicate detection
  - **Target File:** `scripts/orchestrator/phases/phase-4/phase-4-duplicates.ps1` (NEW)
  - **Output:** Script that detects duplicates in all SSOT files
  - **Verification:** Script exists and is executable
- **MT-2.2.1.1.2:** Script generates JSON report with duplicate results
  - **Target File:** `registry/orchestrator/reports/phase-4-task-4.2-duplicates.json` (NEW)
  - **Output:** JSON report with duplicates for each file
  - **Verification:** Report file created with valid JSON structure
- **MT-2.2.1.1.3:** Report includes: duplicate operationIds, duplicate paths, duplicate screen_ids, critical vs non-critical classification
  - **Target File:** `registry/orchestrator/reports/phase-4-task-4.2-duplicates.json`
  - **Output:** Complete duplicate data for each file
  - **Verification:** All required fields present in report

### Pillar 3: Schema Compliance Validation
**Objective:** Ensure 100% schema compliance for all SSOT files

#### Wave 3.1: Schema Validation Implementation
**Goal:** Implement comprehensive schema validation for all SSOT file types

##### Batch 3.1.1: CSV Schema Validation
**Tasks:**
- **Task 3.1.1.1:** Validate CSV files against their schemas
- **Task 3.1.1.2:** Report schema violations

**Micro-Tasks:**
- **MT-3.1.1.1.1:** Create function `Test-SSoTCSVSchema` in ssot-validator.ps1
  - **Target File:** `scripts/orchestrator/ssot/ssot-validator.ps1`
  - **Output:** Function that validates CSV schemas
  - **Verification:** Function exists and is loadable
- **MT-3.1.1.1.2:** Function validates column types (string, number, date, etc.)
  - **Target File:** `scripts/orchestrator/ssot/ssot-validator.ps1`
  - **Output:** Type validation results
  - **Verification:** Function correctly validates types
- **MT-3.1.1.1.3:** Function validates required fields are not empty
  - **Target File:** `scripts/orchestrator/ssot/ssot-validator.ps1`
  - **Output:** Required field validation results
  - **Verification:** Function correctly validates required fields
- **MT-3.1.1.1.4:** Function validates data format constraints (e.g., email, URL, enum values)
  - **Target File:** `scripts/orchestrator/ssot/ssot-validator.ps1`
  - **Output:** Format validation results
  - **Verification:** Function correctly validates formats

##### Batch 3.1.2: YAML Schema Validation
**Tasks:**
- **Task 3.1.2.1:** Validate Master_OpenAPI.yaml against OpenAPI 3.0 schema
- **Task 3.1.2.2:** Report YAML schema violations

**Micro-Tasks:**
- **MT-3.1.2.1.1:** Create function `Test-SSoTOpenAPISchema` in ssot-validator.ps1
  - **Target File:** `scripts/orchestrator/ssot/ssot-validator.ps1`
  - **Output:** Function that validates OpenAPI schema
  - **Verification:** Function exists and is loadable
- **MT-3.1.2.1.2:** Function validates OpenAPI 3.0 structure
  - **Target File:** `scripts/orchestrator/ssot/ssot-validator.ps1`
  - **Output:** OpenAPI structure validation results
  - **Verification:** Function correctly validates OpenAPI structure
- **MT-3.1.2.1.3:** Function validates required OpenAPI fields (info, paths, components)
  - **Target File:** `scripts/orchestrator/ssot/ssot-validator.ps1`
  - **Output:** Required field validation results
  - **Verification:** Function correctly validates required fields

##### Batch 3.1.3: JSON Schema Validation
**Tasks:**
- **Task 3.1.3.1:** Validate JSON files (SSOT_INDEX.json, IA_MAP.json) against their schemas
- **Task 3.1.3.2:** Report JSON schema violations

**Micro-Tasks:**
- **MT-3.1.3.1.1:** Create function `Test-SSoTJSONSchema` in ssot-validator.ps1
  - **Target File:** `scripts/orchestrator/ssot/ssot-validator.ps1`
  - **Output:** Function that validates JSON schemas
  - **Verification:** Function exists and is loadable
- **MT-3.1.3.1.2:** Function validates SSOT_INDEX.json structure
  - **Target File:** `scripts/orchestrator/ssot/ssot-validator.ps1`
  - **Output:** SSOT_INDEX validation results
  - **Verification:** Function correctly validates SSOT_INDEX structure
- **MT-3.1.3.1.3:** Function validates IA_MAP.json structure
  - **Target File:** `scripts/orchestrator/ssot/ssot-validator.ps1`
  - **Output:** IA_MAP validation results
  - **Verification:** Function correctly validates IA_MAP structure

#### Wave 3.2: Schema Compliance Report
**Goal:** Generate comprehensive schema compliance report

##### Batch 3.2.1: Generate Schema Compliance Report
**Tasks:**
- **Task 3.2.1.1:** Run schema validation for all SSOT files
- **Task 3.2.1.2:** Generate report with compliance status and violations

**Micro-Tasks:**
- **MT-3.2.1.1.1:** Create script to run schema validation
  - **Target File:** `scripts/orchestrator/phases/phase-4/phase-4-schema-compliance.ps1` (NEW)
  - **Output:** Script that validates all SSOT files
  - **Verification:** Script exists and is executable
- **MT-3.2.1.1.2:** Script generates JSON report with compliance results
  - **Target File:** `registry/orchestrator/reports/phase-4-task-4.3-schema-compliance.json` (NEW)
  - **Output:** JSON report with compliance for each file
  - **Verification:** Report file created with valid JSON structure
- **MT-3.2.1.1.3:** Report includes: compliant status, violations (if any), severity
  - **Target File:** `registry/orchestrator/reports/phase-4-task-4.3-schema-compliance.json`
  - **Output:** Complete compliance data for each file
  - **Verification:** All required fields present in report

### Pillar 4: SSOT Quality Report Generation
**Objective:** Generate comprehensive SSOT quality report consolidating all validations

#### Wave 4.1: Quality Report Consolidation
**Goal:** Consolidate all validation results into single quality report

##### Batch 4.1.1: Generate Master Quality Report
**Tasks:**
- **Task 4.1.1.1:** Consolidate column coverage, duplicates, and schema compliance reports
- **Task 4.1.1.2:** Generate master SSOT quality report

**Micro-Tasks:**
- **MT-4.1.1.1.1:** Create function `Generate-SSoTQualityReport` in ssot-validator.ps1
  - **Target File:** `scripts/orchestrator/ssot/ssot-validator.ps1`
  - **Output:** Function that generates quality report
  - **Verification:** Function exists and is loadable
- **MT-4.1.1.1.2:** Function reads column coverage report
  - **Target File:** `scripts/orchestrator/ssot/ssot-validator.ps1`
  - **Output:** Function loads column coverage data
  - **Verification:** Function correctly reads report
- **MT-4.1.1.1.3:** Function reads duplicate detection report
  - **Target File:** `scripts/orchestrator/ssot/ssot-validator.ps1`
  - **Output:** Function loads duplicate data
  - **Verification:** Function correctly reads report
- **MT-4.1.1.1.4:** Function reads schema compliance report
  - **Target File:** `scripts/orchestrator/ssot/ssot-validator.ps1`
  - **Output:** Function loads compliance data
  - **Verification:** Function correctly reads report
- **MT-4.1.1.1.5:** Function generates consolidated quality report
  - **Target File:** `registry/orchestrator/reports/ssot-quality-report.json` (NEW)
  - **Output:** Consolidated quality report
  - **Verification:** Report file created with valid JSON structure
- **MT-4.1.1.1.6:** Report includes: overall quality score, column coverage summary, duplicate summary, schema compliance summary, quality gates status
  - **Target File:** `registry/orchestrator/reports/ssot-quality-report.json`
  - **Output:** Complete quality report
  - **Verification:** All required sections present in report

### Pillar 5: Quality Gates Enforcement
**Objective:** Implement and enforce quality gates to prevent SSOT degradation

#### Wave 5.1: Quality Gate Implementation
**Goal:** Implement quality gate guards

##### Batch 5.1.1: Implement SSOT Quality Guards
**Tasks:**
- **Task 5.1.1.1:** Implement G-SSOT-BASIC-STRUCTURE guard
- **Task 5.1.1.2:** Implement G-SSOT-SCHEMA guard
- **Task 5.1.1.3:** Implement G-SSOT-DUPLICATES guard
- **Task 5.1.1.4:** Implement G-SSOT-QUALITY-GATES guard
- **Task 5.1.1.5:** Implement G-SSOT-COLUMN-COVERAGE guard
- **Task 5.1.1.6:** Implement G-SSOT-CONSISTENCY guard

**Micro-Tasks:**
- **MT-5.1.1.1.1:** Create guard function `Test-GuardSSOTBasicStructure`
  - **Target File:** `scripts/orchestrator/guards/ssot-guards.ps1` (NEW)
  - **Output:** Guard function that checks SSOT basic structure
  - **Verification:** Function exists and is loadable
- **MT-5.1.1.1.2:** Create guard function `Test-GuardSSOTSchema`
  - **Target File:** `scripts/orchestrator/guards/ssot-guards.ps1`
  - **Output:** Guard function that checks schema compliance
  - **Verification:** Function exists and is loadable
- **MT-5.1.1.1.3:** Create guard function `Test-GuardSSOTDuplicates`
  - **Target File:** `scripts/orchestrator/guards/ssot-guards.ps1`
  - **Output:** Guard function that checks for duplicates
  - **Verification:** Function exists and is loadable
- **MT-5.1.1.1.4:** Create guard function `Test-GuardSSOTQualityGates`
  - **Target File:** `scripts/orchestrator/guards/ssot-guards.ps1`
  - **Output:** Guard function that checks quality gates
  - **Verification:** Function exists and is loadable
- **MT-5.1.1.1.5:** Create guard function `Test-GuardSSOTColumnCoverage`
  - **Target File:** `scripts/orchestrator/guards/ssot-guards.ps1`
  - **Output:** Guard function that checks column coverage
  - **Verification:** Function exists and is loadable
- **MT-5.1.1.1.6:** Create guard function `Test-GuardSSOTConsistency`
  - **Target File:** `scripts/orchestrator/guards/ssot-guards.ps1`
  - **Output:** Guard function that checks consistency
  - **Verification:** Function exists and is loadable

---

## Script Pack for PHASE_4 (PREPARE ONLY)

### Script 1: Phase 4 Column Coverage Analysis
**Path:** `scripts/orchestrator/phases/phase-4/phase-4-column-coverage.ps1`

**Description:**
- Reads all SSOT CSV files from SSOT_INDEX.json
- Validates column coverage against schema definitions
- Generates column coverage report

**Inputs:**
- `registry/SSOT_INDEX.json` - List of SSOT files
- `registry/orchestrator/schemas/*.json` - Schema definitions

**Outputs:**
- `registry/orchestrator/reports/phase-4-task-4.1-column-coverage.json`

**Success Criteria:**
- Report file exists
- Report contains coverage data for all SSOT CSV files
- Coverage percentage = 100% for all files

**Command Template:**
```powershell
# Create script directory
New-Item -ItemType Directory -Force -Path "scripts\orchestrator\phases\phase-4"

# Create script file (content to be written manually)
New-Item -ItemType File -Path "scripts\orchestrator\phases\phase-4\phase-4-column-coverage.ps1"

# Open in Notepad for review
notepad "scripts\orchestrator\phases\phase-4\phase-4-column-coverage.ps1"

# After review, execute:
pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts\orchestrator\phases\phase-4\phase-4-column-coverage.ps1"
```

### Script 2: Phase 4 Duplicate Detection
**Path:** `scripts/orchestrator/phases/phase-4/phase-4-duplicates.ps1`

**Description:**
- Detects duplicates in all SSOT files (operationIds, paths, screen_ids)
- Classifies duplicates as critical vs non-critical
- Generates duplicate detection report

**Inputs:**
- All SSOT files from SSOT_INDEX.json
- `registry/orchestrator/specs/duplicate-types-spec.json` - Duplicate classification spec

**Outputs:**
- `registry/orchestrator/reports/phase-4-task-4.2-duplicates.json`

**Success Criteria:**
- Report file exists
- Report contains duplicate data for all SSOT files
- Zero critical unclassified duplicates

**Command Template:**
```powershell
# Create script file
New-Item -ItemType File -Path "scripts\orchestrator\phases\phase-4\phase-4-duplicates.ps1"

# Open in Notepad for review
notepad "scripts\orchestrator\phases\phase-4\phase-4-duplicates.ps1"

# After review, execute:
pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts\orchestrator\phases\phase-4\phase-4-duplicates.ps1"
```

### Script 3: Phase 4 Schema Compliance
**Path:** `scripts/orchestrator/phases/phase-4/phase-4-schema-compliance.ps1`

**Description:**
- Validates all SSOT files against their schemas (CSV, YAML, JSON)
- Reports schema violations with severity
- Generates schema compliance report

**Inputs:**
- All SSOT files from SSOT_INDEX.json
- Schema definitions from `registry/orchestrator/schemas/`

**Outputs:**
- `registry/orchestrator/reports/phase-4-task-4.3-schema-compliance.json`

**Success Criteria:**
- Report file exists
- Report contains compliance data for all SSOT files
- Schema compliance = 100% for all files

**Command Template:**
```powershell
# Create script file
New-Item -ItemType File -Path "scripts\orchestrator\phases\phase-4\phase-4-schema-compliance.ps1"

# Open in Notepad for review
notepad "scripts\orchestrator\phases\phase-4\phase-4-schema-compliance.ps1"

# After review, execute:
pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts\orchestrator\phases\phase-4\phase-4-schema-compliance.ps1"
```

### Script 4: Phase 4 Quality Report Generation
**Path:** `scripts/orchestrator/phases/phase-4/phase-4-quality-report.ps1`

**Description:**
- Consolidates all validation reports (column coverage, duplicates, schema compliance)
- Generates master SSOT quality report
- Calculates overall quality score

**Inputs:**
- `registry/orchestrator/reports/phase-4-task-4.1-column-coverage.json`
- `registry/orchestrator/reports/phase-4-task-4.2-duplicates.json`
- `registry/orchestrator/reports/phase-4-task-4.3-schema-compliance.json`

**Outputs:**
- `registry/orchestrator/reports/ssot-quality-report.json`

**Success Criteria:**
- Report file exists
- Report contains consolidated quality data
- Overall quality score calculated

**Command Template:**
```powershell
# Create script file
New-Item -ItemType File -Path "scripts\orchestrator\phases\phase-4\phase-4-quality-report.ps1"

# Open in Notepad for review
notepad "scripts\orchestrator\phases\phase-4\phase-4-quality-report.ps1"

# After review, execute:
pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts\orchestrator\phases\phase-4\phase-4-quality-report.ps1"
```

### Script 5: Phase 4 Complete Validation
**Path:** `scripts/orchestrator/phases/phase-4/phase-4-complete-validation.ps1`

**Description:**
- Runs all Phase 4 validations in sequence
- Verifies all acceptance criteria
- Generates final validation report

**Inputs:**
- All SSOT files
- All schema definitions
- All validation reports

**Outputs:**
- `registry/orchestrator/reports/phase-4-complete-validation.json`

**Success Criteria:**
- All acceptance criteria verified
- Final validation report generated
- All quality gates passed

**Command Template:**
```powershell
# Create script file
New-Item -ItemType File -Path "scripts\orchestrator\phases\phase-4\phase-4-complete-validation.ps1"

# Open in Notepad for review
notepad "scripts\orchestrator\phases\phase-4\phase-4-complete-validation.ps1"

# After review, execute:
pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts\orchestrator\phases\phase-4\phase-4-complete-validation.ps1"
```

---

## Validation & Exit Criteria for PHASE_4

### Acceptance Criteria Verification

#### Criterion 1: SSOT Quality Report Exists
**Verification:**
- File exists: `registry/orchestrator/reports/ssot-quality-report.json`
- File is valid JSON
- File contains required sections:
  - `timestamp`
  - `overallQualityScore`
  - `columnCoverage`
  - `duplicates`
  - `schemaCompliance`
  - `qualityGates`

**Numeric Check:**
- File size > 0 bytes
- JSON parse success = true

#### Criterion 2: All Required Columns Present (100%)
**Verification:**
- Report section `columnCoverage.files[]` exists
- For each file: `coveragePercentage = 100`
- For each file: `missingColumns.length = 0`

**Numeric Check:**
- `columnCoverage.files[].coveragePercentage >= 100` for all files
- `columnCoverage.files[].missingColumns.length = 0` for all files

#### Criterion 3: Zero Critical Unclassified Duplicates
**Verification:**
- Report section `duplicates.criticalUnclassified` exists
- `duplicates.criticalUnclassified.count = 0`
- All duplicates are classified (critical or non-critical)

**Numeric Check:**
- `duplicates.criticalUnclassified.count = 0`
- `duplicates.totalClassified = duplicates.total` (all duplicates classified)

#### Criterion 4: 100% Schema Compliance
**Verification:**
- Report section `schemaCompliance.files[]` exists
- For each file: `compliant = true`
- For each file: `violations.length = 0` or all violations are non-critical

**Numeric Check:**
- `schemaCompliance.files[].compliant = true` for all files
- `schemaCompliance.files[].criticalViolations.length = 0` for all files

#### Criterion 5: Quality Gates Passed
**Verification:**
- Report section `qualityGates` exists
- All gates have `passed = true`
- No blocking gates failed

**Numeric Check:**
- `qualityGates.gates[].passed = true` for all gates
- `qualityGates.blockingFailures = 0`

#### Criterion 6: Zero Guessing on SSOT Metrics
**Verification:**
- All metrics in report have `evidenceType` field
- No metrics have `evidenceType = "GUESS"` or `evidenceType = "UNKNOWN"`
- All metrics are backed by actual file analysis

**Numeric Check:**
- `metrics[].evidenceType != "GUESS"` for all metrics
- `metrics[].evidenceType != "UNKNOWN"` for all metrics

### Key Metrics Verification

#### Metric 1: Column Coverage = 100%
**Verification:**
- `columnCoverage.overallPercentage = 100`
- `columnCoverage.files[].coveragePercentage = 100` for all files

**File Check:**
- `registry/orchestrator/reports/phase-4-task-4.1-column-coverage.json` exists
- Report contains coverage data for all SSOT CSV files

#### Metric 2: Critical Duplicates = 0
**Verification:**
- `duplicates.criticalUnclassified.count = 0`
- `duplicates.critical.count = 0` (or all critical duplicates are classified)

**File Check:**
- `registry/orchestrator/reports/phase-4-task-4.2-duplicates.json` exists
- Report contains duplicate data for all SSOT files

#### Metric 3: Schema Compliance = 100%
**Verification:**
- `schemaCompliance.overallPercentage = 100`
- `schemaCompliance.files[].compliant = true` for all files

**File Check:**
- `registry/orchestrator/reports/phase-4-task-4.3-schema-compliance.json` exists
- Report contains compliance data for all SSOT files

#### Metric 4: Quality Gates = 100% Pass Rate
**Verification:**
- `qualityGates.passRate = 100`
- `qualityGates.totalGates = qualityGates.passedGates`

**File Check:**
- `registry/orchestrator/reports/ssot-quality-report.json` exists
- Report contains quality gates status

#### Metric 5: SSOT Files Validated = All Files in SSOT_INDEX
**Verification:**
- Number of validated files = number of files in SSOT_INDEX.json
- All files in SSOT_INDEX.json appear in validation reports

**File Check:**
- `registry/SSOT_INDEX.json` exists
- All files listed in SSOT_INDEX.json are validated

### Exit Criteria Summary

**All criteria must be met for PHASE_4 completion:**

1. ✅ `registry/orchestrator/reports/ssot-quality-report.json` exists and is valid
2. ✅ Column coverage = 100% for all SSOT CSV files
3. ✅ Zero critical unclassified duplicates
4. ✅ Schema compliance = 100% for all SSOT files
5. ✅ All quality gates passed (100% pass rate)
6. ✅ Zero guessing on SSOT metrics (all metrics evidence-based)
7. ✅ All required guards implemented (G-SSOT-*)
8. ✅ All validation reports generated and valid

### Recommendation

**After executing the Script Pack and passing all numeric/file-based checks above, the phase PHASE_4 can be considered 100% complete and ready for manual governance review to decide whether to promote currentPhase to PHASE_4.**

**Note:** This plan is PREPARE ONLY. No code modifications have been made. All scripts must be created manually and reviewed before execution. The orchestrator will remain in analysis mode until explicit human approval is granted for any APPLY operations.

---

---

## 2) الحالة الحالية من الواقع (According to verify-phase-4-100-percent.ps1)

من مخرجات: `scripts\orchestrator\phases\phase-4\verify-phase-4-100-percent.ps1`

### 2.1 حالة الأعمدة / Column Coverage

**Pillar 1 – Column Coverage: COMPLETE** ✅
- 11 ملفًا تمت معالجتها
- Overall Coverage: 100%
- Files Compliant: 11 / 11
- جميع الأعمدة المطلوبة موجودة → لا نقص في الأعمدة

### 2.2 حالة الازدواجيات / Duplicates

**Pillar 2 – Duplicate Detection: COMPLETE (ككشف وتحليل)** ✅
- Total duplicates: 2834
- Critical duplicates: 1745
- All classified: True

**حالة الجودة:**
- Quality Gate `zeroCriticalDuplicates`: FAIL
- هذا يعني أن الإطار كشف المشكلة، لكن البيانات نفسها لم تُصحّح بعد

### 2.3 حالة الـ Schema Compliance

**Pillar 3 – Schema Compliance: COMPLETE (كفحص)** ✅
- Total files validated: 13
- Valid files: 7
- Invalid files: 6
- Compliance: ~53.85%

**الملفات الـ INVALID تشمل (من تقرير schema-compliance):**
- `contracts/ui/Master_SCREENS_CATALOG.csv`
- `registry/master/Master_OAS_OPERATIONS.csv`
- `registry/master/Master_ROUTES_BACKEND.csv`
- `registry/master/Master_DASH_ACTIONS.csv`
- `registry/master/Master_ENDPOINT_OPENAPI_MAPPING.csv`
- `registry/SSOT_INDEX.json`

### 2.4 حالة الجودة الكلية / Quality Gates

- Overall Quality Score: 46.36
- All Gates Passed: False

**Quality Gates مثال (حسب ssot-quality-report):**
- `columnCoverage`: PASS (Threshold: 100, Actual: 100)
- `zeroCriticalDuplicates`: FAIL (Threshold: 0, Actual: 1745)
- `schemaCompliance`: FAIL (Threshold: 100, Actual: ~54.x)

### 2.5 الاستنتاج

- **PHASE_4.A – Framework: IMPLEMENTATION 100% COMPLETE** ✅  
  (السكربتات، الفنكشنز، التقارير، الحُرّاس تعمل وتكشف الحقيقة)

- **PHASE_4.B – Data Remediation: NOT STARTED** ⏳  
  – المشكلة الآن في محتوى SSOT نفسه، وليس في الأدوات

---

## 3) القاعدة الذهبية – Clean Without Loss (No Deletions Ever)

### 3.1 المبدأ

**ممنوع حذف أي صفّ من أي ملف SSOT رئيسي.**

كل إصلاح يتم عبر:
- تصحيح القيم/الأعمدة/الأنواع
- توحيد المعرفات IDs
- نقل الصفوف إلى ملفات LEGACY أو TO_BE_REMOVED
- حفظ نسخ ARCHIVE كاملة قبل أي تعديل
- تسجيل كل تعديل في Remediation Log مركزي

### 3.2 بنية المجلدات المقترحة

جميعها تحت: `registry/ssot/`:

```
registry/
  ssot/
    archive/
      <yyyyMMdd-HHmmss>/
        Master_SCREENS_CATALOG.csv
        Master_OAS_OPERATIONS.csv
        ...
    legacy/
      Master_SCREENS_CATALOG_legacy.csv
      Master_OAS_OPERATIONS_legacy.csv
      ...
    to_be_removed/
      Master_SCREENS_CATALOG_toberemoved.csv
      Master_OAS_OPERATIONS_toberemoved.csv
      ...
    remediation/
      ssot-remediation-log.csv
      ssot-remediation-rules.csv
      ssot-remediation-preview.json
      ssot-remediation-summary.md
```

### 3.3 قواعد الترحيل من ملفات SSOT الرئيسية

**قبل أي تعديل على ملف SSOT رئيسي:**

1. **إنشاء نسخة ARCHIVE كاملة في:**
   - `registry/ssot/archive/<timestamp>/<OriginalFileName>.csv`
   - ينطبق على:
     - `Master_SCREENS_CATALOG.csv`
     - `Master_OAS_OPERATIONS.csv`
     - `Master_ROUTES_BACKEND.csv`
     - `Master_DASH_ACTIONS.csv`
     - `Master_ENDPOINT_OPENAPI_MAPPING.csv`
     - `SSOT_INDEX.json` (بصيغة JSON)

2. **تصنيف LEGACY:**
   - الصفوف التي تعتبر:
     - قديمة/منتهية
     - تم استبدالها بصفوف أحدث
   - تُرحّل من الملف الرئيسي إلى:
     - `registry/ssot/legacy/<OriginalFileName>_legacy.csv`
   - مع تعيين حقل:
     - `record_status = "LEGACY"` أو `"LEGACY_CANDIDATE"`

3. **تصنيف TO_BE_REMOVED_CANDIDATE:**
   - الصفوف التي تبدو خطأ واضحًا أو زائدة، لكن لا نريد حذفها:
   - تُرحّل إلى:
     - `registry/ssot/to_be_removed/<OriginalFileName>_toberemoved.csv`
   - مع أعمدة إضافية:
     - `record_status = "TO_BE_REMOVED_CANDIDATE"`
     - `removal_reason` (نص مختصر)

4. **الصفوف المتبقية داخل ملفات SSOT الرئيسية:**
   - يجب أن تكون:
     - schema-compliant 100%
     - بدون critical duplicates
   - يمكن استخدام أعمدة إضافية:
     - `record_status` (ACTIVE / DUPLICATE_NORMALIZED / LEGACY / …)
     - `remediation_note`

5. **Remediation Log مركزي:**
   - كل عملية نقل/تعديل تُسجَّل في:
     - `registry/ssot/remediation/ssot-remediation-log.csv`
   - حقول نموذجية:
     - `timestamp`
     - `file`
     - `row_key` (operationId / screen_id / route_key…)
     - `action` (MOVED_TO_LEGACY / MOVED_TO_TOBEREMOVED / NORMALIZED / FIXED_SCHEMA / …)
     - `old_values_hash`
     - `new_values_hash`
     - `reason`

**هذه القواعد تُستخدم كـ أساس إلزامي لكل ما سيتم تصميمه في PHASE_4.B.**

---

## 4) هيكل التنفيذ الجديد لـ PHASE_4 (4.A + 4.B)

### 4.1 ملخص أعمدة التنفيذ

**Pillar 1–5:** ✅ جاهزة ومُنفّذة
- Column Coverage, Duplicates Detection, Schema Compliance, Quality Report, Guards
- هذه الوثيقة لا تعيد تنفيذها، بل تعتمد نتائجها

**Pillar 6: SSOT Backup & Safety Scaffolding** (ARCHIVE + LEGACY + TO_BE_REMOVED + LOG)

**Pillar 7: Schema Remediation** (Fix Violations بدون حذف)

**Pillar 8: Duplicates Remediation** (Normalize / Re-route / Archive بدون حذف)

**Pillar 9: Re-Run Quality Gates & Phase Lock**

جميع هذه الأعمدة في وضع: **ANALYZE → PLAN → PREPARE (NO-APPLY)**

---

## 5) Pillar 6 – SSOT Backup & Safety Scaffolding

### 5.1 الهدف

إنشاء إطار آمن يضمن أنه:
- لا يوجد تعديل على SSOT بدون backup كامل
- أي صف يُزال من الملف الرئيسي يتم تخزينه في LEGACY أو TO_BE_REMOVED
- كل العمليات موثقة في Remediation Log

### 5.2 Waves & Batches

#### Wave 6.1 – تصميم هيكل المجلدات والقواعد

##### Batch 6.1.1 – Folder Structure Spec

تعريف رسمي لبنية:
- `registry/ssot/archive/`
- `registry/ssot/legacy/`
- `registry/ssot/to_be_removed/`
- `registry/ssot/remediation/`

**مخرج مقترح:**
- `registry/ssot/remediation/ssot-remediation-rules.csv`
- يحتوي mapping بين:
  - `file_name`
  - `archive_path_pattern`
  - `legacy_path`
  - `to_be_removed_path`

##### Batch 6.1.2 – Backup & Remediation Policy Doc

ملف توثيقي:
- `registry/ssot/remediation/SSOT_REMEDIATION_POLICY.md`

يشرح:
- No Deletion Rule
- ARCHIVE Strategy
- LEGACY/TO_BE_REMOVED Strategy
- Logging Strategy

#### Wave 6.2 – سكربتات الـ Scaffold (PREPARE ONLY)

سكربت لتحضير المجلدات والملفات الفارغة (No-Apply على البيانات):
- `scripts/orchestrator/phases/phase-4/phase-4-remediation-scaffold.ps1`

**وظيفته:**
- التأكد من وجود مجلدات:
  - `registry/ssot/archive`
  - `registry/ssot/legacy`
  - `registry/ssot/to_be_removed`
  - `registry/ssot/remediation`
- إنشاء:
  - `ssot-remediation-log.csv` (إن لم يكن موجودًا)
  - `ssot-remediation-rules.csv` (إن لم يكن موجودًا)

---

## 6) Pillar 7 – Schema Remediation (بدون حذف)

### 6.1 الهدف

رفع `schemaCompliance` من ~54% إلى 100% بدون حذف أي صف، بالتركيز على الملفات:
- `contracts/ui/Master_SCREENS_CATALOG.csv`
- `registry/master/Master_OAS_OPERATIONS.csv`
- `registry/master/Master_ROUTES_BACKEND.csv`
- `registry/master/Master_DASH_ACTIONS.csv`
- `registry/master/Master_ENDPOINT_OPENAPI_MAPPING.csv`
- `registry/SSOT_INDEX.json`

### 6.2 Waves & Batches

#### Wave 7.1 – تحليل violations بالتفصيل

قراءة `phase-4-task-4.3-schema-compliance.json` واستخراج:
- قائمة الملفات غير compliant
- نوع كل violation (MissingColumn / WrongType / EnumViolation / RequiredEmpty / InvalidFormat / …)

**مخرج مقترح:**
- `registry/ssot/remediation/schema-violations-expanded.json`
- نسخة موسعة تحتوي:
  - `file`
  - `row_key`
  - `column`
  - `violation_type`
  - `current_value`
  - `expected_rule`

#### Wave 7.2 – تصميم Patch Rules (No-Apply فقط)

لكل ملف:
- **Master_SCREENS_CATALOG.csv:**
  - سد قيم ناقصة لأعمدة required
  - توحيد أنواع الأعمدة
  - تصحيح قيم enums
- **Master_OAS_OPERATIONS.csv:**
  - تنظيم operationIds
  - تصحيح أنواع/قيم الحقول ذات العلاقة بالمسارات والخدمات
- **Master_ROUTES_BACKEND.csv / Master_DASH_ACTIONS.csv / Master_ENDPOINT_OPENAPI_MAPPING.csv / SSOT_INDEX.json:**
  - نفس المبدأ

**مخرج موحد:**
- `registry/ssot/remediation/schema-fix-plan.csv`
- حقول مثل:
  - `file`
  - `row_key`
  - `column`
  - `action_type` (SET_VALUE / NORMALIZE / MOVE_TO_LEGACY / MOVE_TO_TOBEREMOVED)
  - `new_value`
  - `reason`

#### Wave 7.3 – سكربت توليد Patch Preview (PREPARE ONLY)

سكربت:
- `scripts/orchestrator/phases/phase-4/phase-4-remediate-schema-preview.ps1`

**وظيفة:**
- قراءة:
  - `schema-fix-plan.csv`
  - SSOT files (قراءة فقط)
- إنتاج:
  - `registry/ssot/remediation/schema-fix-preview.json`
  - يوضح قبل/بعد لكل صف/عمود (بدون لمس الملفات الأصلية)

---

## 7) Pillar 8 – Duplicates Remediation (بدون حذف)

### 7.1 الهدف

خفض `criticalDuplicates` من 1745 إلى 0، حسب:
- `registry/orchestrator/reports/phase-4-task-4.2-duplicates.json`

بدون حذف، وإنما:
- توحيد المعرّفات (NORMALIZE IDs)
- نقل الزائد إلى LEGACY أو TO_BE_REMOVED
- الحفاظ على نسخة ARCHIVE كاملة

### 7.2 Waves & Batches

#### Wave 8.1 – تحليل أنواع الازدواجيات

استخدام `duplicate-types-spec.json` و `phase-4-task-4.2-duplicates.json` لاستخراج:
- نوع كل duplicate:
  - operationId duplicates (CRITICAL)
  - path duplicates (CRITICAL)
  - screen_id duplicates (CRITICAL)
  - non-critical duplicates

**مخرج موحّد:**
- `registry/ssot/remediation/duplicates-expanded.json`
- يحتوي:
  - `duplicate_group_id`
  - `file`
  - `key_type`
  - `key_value`
  - `rows[]` (تفاصيل كل صف في المجموعة)

#### Wave 8.2 – تصميم Strategy لكل مجموعة Duplicate

لكل `duplicate_group_id`:
- اختيار:
  - صف واحد Canonical (ACTIVE)
  - صفوف أخرى:
    - `DUPLICATE_NORMALIZED` داخل الملف نفسه
    - أو نقلها إلى `legacy/` أو `to_be_removed/` مع توثيق

**مخرج:**
- `registry/ssot/remediation/duplicates-fix-plan.csv`
- حقول:
  - `duplicate_group_id`
  - `file`
  - `row_key`
  - `action_type` (KEEP_ACTIVE / MOVE_TO_LEGACY / MOVE_TO_TOBEREMOVED / MERGE_INTO_CANONICAL)
  - `canonical_row_key`
  - `record_status_after`
  - `reason`

#### Wave 8.3 – سكربت Duplicate Preview (PREPARE ONLY)

سكربت:
- `scripts/orchestrator/phases/phase-4/phase-4-remediate-duplicates-preview.ps1`

**وظيفة:**
- قراءة:
  - `duplicates-fix-plan.csv`
  - SSOT files (قراءة فقط)
- إنتاج:
  - `registry/ssot/remediation/duplicates-fix-preview.json`
  - (قبل/بعد، من دون أي تعديل في الملفات الأصلية)

---

## 8) Pillar 9 – Re-Run Quality Gates & Lock (في المستقبل بعد APPLY)

**ملاحظة:** هذه الفقرة تشرح ما سيحدث بعد تنفيذ الإصلاحات فعليًا (APPLY) – لكنها لا تُنفَّذ من هذه الخطة. هنا فقط نحدد الـ flow.

بعد تطبيق الإصلاحات:
- إعادة تشغيل:
  - `phase-4-column-coverage.ps1`
  - `phase-4-duplicates.ps1`
  - `phase-4-schema-compliance.ps1`
  - `phase-4-quality-report.ps1`
  - `verify-phase-4-100-percent.ps1`

**شروط الإغلاق النهائي لـ PHASE_4:**
- Pillars Completed: 5/5
- Acceptance Criteria Passed: 6/6
- `columnCoverage.overallPercentage = 100`
- `schemaCompliance.overallPercentage = 100`
- `criticalDuplicates = 0`
- `All Gates Passed = True`
- لا تحذيرات ذات طابع Blocking

---

## 9) Script Pack (PREPARE ONLY) + أوامر التيرمنال

فيما يلي سكربتات مقترحة (أسماء + وصف) + أوامر PowerShell جاهزة (No-Apply) لإنشائها وفتحها في Notepad للمراجعة:

### 9.1 Scaffold Script – إنشاء هيكل ssot/

**Path:** `scripts/orchestrator/phases/phase-4/phase-4-remediation-scaffold.ps1`

**Purpose:**
- إنشاء مجلدات:
  - `registry/ssot/archive/`
  - `registry/ssot/legacy/`
  - `registry/ssot/to_be_removed/`
  - `registry/ssot/remediation/`
- إنشاء ملفات:
  - `ssot-remediation-log.csv` (إن لم يكن موجودًا)
  - `ssot-remediation-rules.csv` (إن لم يكن موجودًا)

**Terminal Command (PREPARE ONLY):**
```powershell
cd C:\Users\b\Documents\GitHub\bthwani-platform

$scriptPath = "scripts\orchestrator\phases\phase-4\phase-4-remediation-scaffold.ps1"
New-Item -ItemType Directory -Force -Path (Split-Path $scriptPath) | Out-Null
New-Item -ItemType File -Force -Path $scriptPath | Out-Null

notepad $scriptPath
# بعد المراجعة اليدوية، يمكن تشغيله يدويًا عند الموافقة:
# pwsh -NoProfile -ExecutionPolicy Bypass -File $scriptPath
```

### 9.2 Schema Violations Expansion Script

**Path:** `scripts/orchestrator/phases/phase-4/phase-4-schema-violations-expand.ps1`

**Purpose:**
- قراءة `phase-4-task-4.3-schema-compliance.json`
- إنتاج:
  - `registry/ssot/remediation/schema-violations-expanded.json`
- لتجميع كل violations في شكل سهل التحليل

**Terminal Command:**
```powershell
cd C:\Users\b\Documents\GitHub\bthwani-platform

$scriptPath = "scripts\orchestrator\phases\phase-4\phase-4-schema-violations-expand.ps1"
New-Item -ItemType Directory -Force -Path (Split-Path $scriptPath) | Out-Null
New-Item -ItemType File -Force -Path $scriptPath | Out-Null

notepad $scriptPath
# بعد المراجعة:
# pwsh -NoProfile -ExecutionPolicy Bypass -File $scriptPath
```

### 9.3 Schema Fix Plan Generator

**Path:** `scripts/orchestrator/phases/phase-4/phase-4-schema-fix-plan-generate.ps1`

**Purpose:**
- بناء ملف:
  - `registry/ssot/remediation/schema-fix-plan.csv`
- بناءً على:
  - `schema-violations-expanded.json`
  - قواعد `ssot-remediation-rules.csv`

**Terminal Command:**
```powershell
cd C:\Users\b\Documents\GitHub\bthwani-platform

$scriptPath = "scripts\orchestrator\phases\phase-4\phase-4-schema-fix-plan-generate.ps1"
New-Item -ItemType Directory -Force -Path (Split-Path $scriptPath) | Out-Null
New-Item -ItemType File -Force -Path $scriptPath | Out-Null

notepad $scriptPath
# بعد المراجعة:
# pwsh -NoProfile -ExecutionPolicy Bypass -File $scriptPath
```

### 9.4 Schema Fix Preview

**Path:** `scripts/orchestrator/phases/phase-4/phase-4-remediate-schema-preview.ps1`

**Purpose:**
- قراءة:
  - `schema-fix-plan.csv`
  - ملفات SSOT المستهدفة (قراءة فقط)
- توليد:
  - `schema-fix-preview.json` (قبل/بعد، No-Apply)

**Terminal Command:**
```powershell
cd C:\Users\b\Documents\GitHub\bthwani-platform

$scriptPath = "scripts\orchestrator\phases\phase-4\phase-4-remediate-schema-preview.ps1"
New-Item -ItemType Directory -Force -Path (Split-Path $scriptPath) | Out-Null
New-Item -ItemType File -Force -Path $scriptPath | Out-Null

notepad $scriptPath
# بعد المراجعة:
# pwsh -NoProfile -ExecutionPolicy Bypass -File $scriptPath
```

### 9.5 Duplicates Expansion Script

**Path:** `scripts/orchestrator/phases/phase-4/phase-4-duplicates-expand.ps1`

**Purpose:**
- قراءة:
  - `phase-4-task-4.2-duplicates.json`
- إنتاج:
  - `duplicates-expanded.json` في `registry/ssot/remediation/`

**Terminal Command:**
```powershell
cd C:\Users\b\Documents\GitHub\bthwani-platform

$scriptPath = "scripts\orchestrator\phases\phase-4\phase-4-duplicates-expand.ps1"
New-Item -ItemType Directory -Force -Path (Split-Path $scriptPath) | Out-Null
New-Item -ItemType File -Force -Path $scriptPath | Out-Null

notepad $scriptPath
# بعد المراجعة:
# pwsh -NoProfile -ExecutionPolicy Bypass -File $scriptPath
```

### 9.6 Duplicates Fix Plan Generator

**Path:** `scripts/orchestrator/phases/phase-4/phase-4-duplicates-fix-plan-generate.ps1`

**Purpose:**
- بناء:
  - `duplicates-fix-plan.csv`
- لكل `duplicate_group_id`:
  - تحديد canonical row
  - تحديد rows المرشحة لـ LEGACY / TO_BE_REMOVED / DUPLICATE_NORMALIZED

**Terminal Command:**
```powershell
cd C:\Users\b\Documents\GitHub\bthwani-platform

$scriptPath = "scripts\orchestrator\phases\phase-4\phase-4-duplicates-fix-plan-generate.ps1"
New-Item -ItemType Directory -Force -Path (Split-Path $scriptPath) | Out-Null
New-Item -ItemType File -Force -Path $scriptPath | Out-Null

notepad $scriptPath
# بعد المراجعة:
# pwsh -NoProfile -ExecutionPolicy Bypass -File $scriptPath
```

### 9.7 Duplicates Fix Preview

**Path:** `scripts/orchestrator/phases/phase-4/phase-4-remediate-duplicates-preview.ps1`

**Purpose:**
- قراءة:
  - `duplicates-fix-plan.csv`
- توليد:
  - `duplicates-fix-preview.json` (قبل/بعد، بدون تعديل فعلي)

**Terminal Command:**
```powershell
cd C:\Users\b\Documents\GitHub\bthwani-platform

$scriptPath = "scripts\orchestrator\phases\phase-4\phase-4-remediate-duplicates-preview.ps1"
New-Item -ItemType Directory -Force -Path (Split-Path $scriptPath) | Out-Null
New-Item -ItemType File -Force -Path $scriptPath | Out-Null

notepad $scriptPath
# بعد المراجعة:
# pwsh -NoProfile -ExecutionPolicy Bypass -File $scriptPath
```

---

## 10) Exit Criteria لهذه الخطة (PHASE_4 – ANALYZE/PLAN/PREPARE)

هذه الوثيقة تُعتبر مكتملة عندما يتحقق التالي:

1. ✅ تم اعتماد سياسة **Clean Without Loss – No Deletion** كقاعدة لـ SSOT

2. ✅ تم تعريف وتوثيق بنية مجلدات:
   - `archive/`, `legacy/`, `to_be_removed/`, `remediation/`

3. ✅ تم تصميم وإقرار:
   - `SSOT_REMEDIATION_POLICY.md`
   - `ssot-remediation-rules.csv`

4. ✅ تم تجهيز (على الأقل كهياكل فارغة + فتح في Notepad للمراجعة) السكربتات التالية:
   - `phase-4-remediation-scaffold.ps1`
   - `phase-4-schema-violations-expand.ps1`
   - `phase-4-schema-fix-plan-generate.ps1`
   - `phase-4-remediate-schema-preview.ps1`
   - `phase-4-duplicates-expand.ps1`
   - `phase-4-duplicates-fix-plan-generate.ps1`
   - `phase-4-remediate-duplicates-preview.ps1`

5. ✅ أصبحت كل الخطوات اللازمة للوصول إلى:
   - `SchemaCompliance = 100%`
   - `CriticalDuplicates = 0`
   - `AllQualityGates = PASS`
   - واضحة ومكتوبة بالكامل في هذه الخطة وملفات الـ remediation

**بعد تحقيق هذه النقاط، يمكن للأوركسترا لاحقًا الانتقال إلى وضع:**
- **SAFE APPLY (Human-Approved)**
- لتنفيذ إصلاحات البيانات فعليًا، مع ضمان عدم ضياع أي بايت واحد من المعلومات

---

**End of PHASE_4 Complete Execution Plan**

