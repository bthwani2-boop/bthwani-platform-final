# PHASE_2: Orchestrator Stability - Complete Execution Plan
# PHASE_2: استقرار الأوركسترا - خطة التنفيذ الكاملة

**تاريخ الإنشاء**: 2025-12-11  
**آخر تحديث**: 2025-12-11  
**الإصدار**: 1.0.0  
**الحالة**: ⏳ PREPARE ONLY - جاهز للتحليل والتخطيط  
**Methodology**: FAST ANALYZE → SAFE APPLY (Human-Approved) + PREPARE ONLY  
**Zero Guessing Policy**: Enforced 100%  
**Zero Ignoring Policy**: Enforced 100%

---

## 📋 Phase Overview - منظر علوي للمرحلة

### Source of Truth Governance

**SSoT File**: `registry/governance/PROJECT_PHASES.json`

**Current Phase** (from SSoT - Display Only):
- `currentPhase`: `PHASE_0` (as of 2025-12-10T19:05:07+03:00)
- **Note**: PHASE_1 is completed but `currentPhase` in SSoT still shows `PHASE_0` (requires manual governance review for promotion)

**Requested Phase**: `PHASE_2`

### Requested Phase Details

**phaseId**: `PHASE_2`  
**phaseName**: `Orchestrator Stability`  
**phaseNameArabic**: `استقرار الأوركسترا`  
**phaseFamily**: `Family A: Orchestrator Bootstrap & Reality Understanding` (from PHASES_14_BLUEPRINT.md)

**phaseDescription**:
Ensure orchestrator components themselves are fully stable; any error must come from platform, not orchestrator scripts.

**objectives**:
1. Execute comprehensive component audit of all orchestrator components (80+ components)
2. Verify component health score ≥ 95%
3. Verify self-healing system is stable and functional
4. Verify heartbeat system is working (updated within last 30 minutes)
5. Ensure no orchestrator component errors occur
6. Ensure state file is accessible and persistent
7. Ensure no orchestrator downgrades occur
8. Verify all required guards are functional (25 guards minimum)

**scope**:
- **In Scope**:
  - All orchestrator components (80+ components across 12 layers)
  - Component health scoring and monitoring
  - Self-healing system verification
  - Heartbeat system verification
  - State file persistence
  - Error handling mechanisms
  - Session management
  - Component audit reports
  - Guard verification (25 guards)
- **Out of Scope**:
  - Platform-specific errors (only orchestrator errors)
  - Business logic changes
  - SSOT file modifications
  - Application code changes
  - Database changes

**acceptanceCriteria**:
1. `registry/orchestrator/reports/component-audit.json` exists and contains audit data for all components
2. Component health score ≥ 95% (calculated from component audit)
3. Self-healing system is stable (no persistent errors, auto-repair working)
4. Heartbeat system is working (heartbeat updated within last 30 minutes)
5. No orchestrator component errors detected (0 errors)
6. State file is accessible and persistent (readable/writable)
7. No orchestrator downgrades (no regression in component health)
8. All 25 guards are functional and verified

**keyMetrics**:
- `componentHealthScore`: Target ≥ 95%
- `componentCount`: Total components audited (expected: 80+)
- `healthyComponents`: Components with status OK/ACTIVE (target: ≥95% of total)
- `selfHealingStability`: Self-healing system stability score (target: 100%)
- `heartbeatAge`: Heartbeat age in minutes (target: < 30 minutes)
- `componentErrors`: Number of component errors (target: 0)
- `stateFileAccessibility`: State file accessibility status (target: 100%)
- `guardImplementation`: Guards implemented/verified (target: 25/25 = 100%)

**relatedServices**: `[]` (None - orchestrator-only phase)

**relatedSurfaces**: `[]` (None - orchestrator-only phase)

**dependencies**:
- **prerequisites**:
  - `PHASE_0`: ✅ Completed (Orchestrator Bootstrap)
  - `PHASE_1`: ✅ Completed (Reality Scan)
- **blocks**: `PHASE_3` (SSOT Inventory Bootstrap)

---

## 🔍 Deep Analysis for PHASE_2

### Evidence Found (Existing Implementation)

#### 1. Component Audit System
- **Location**: `scripts/orchestrator/comprehensive-component-audit.ps1`
- **Status**: ✅ EXISTS
- **Evidence**: 
  - Script exists and is functional
  - Last audit report: `registry/orchestrator/reports/component-audit-20251210-014951.json`
  - Audit found 81 total components (40 OK, 13 WARN, 0 FAIL)
  - Health percentage: 49.4% (below target of 95%)
- **Gap**: Health score is 49.4%, needs improvement to ≥95%

#### 2. Self-Healing System
- **Location**: `scripts/orchestrator/core/self-healing.ps1`
- **Status**: ✅ EXISTS
- **Evidence**:
  - `Invoke-PreExecutionSelfCheck` function exists
  - `Invoke-AutoRepairLoop` function exists
  - `Test-SafeApplyGate` function exists
  - `Invoke-SelfHealingWorkflow` function exists
  - Documentation: `docs/governance/orchestrator/ORCHESTRATOR-SELF-HEALING-SYSTEM-2025-12-07.md`
- **Gap**: Need to verify self-healing is stable (no persistent errors)

#### 3. Heartbeat System
- **Location**: `scripts/orchestrator/enforcement/heartbeat.ps1`
- **Status**: ✅ EXISTS
- **Evidence**:
  - `Update-OrchestratorHeartbeat` function exists
  - `Test-OrchestratorHeartbeat` function exists
  - Heartbeat file: `registry/orchestrator/orchestrator-heartbeat.json`
  - Last heartbeat: 2025-12-11T01:46:58+03:00 (age: ~30 minutes at time of analysis)
- **Gap**: Heartbeat age verification needed (must be < 30 minutes)

#### 4. Health Checker
- **Location**: `scripts/orchestrator/core/health-checker.ps1`
- **Status**: ✅ EXISTS
- **Evidence**:
  - `Get-OrchestratorHealth` function exists
  - `Invoke-OrcHealthCheck` function exists
  - `Format-HealthFooter` function exists
  - State file: `registry/orchestrator/orchestrator-state.json` exists
  - State shows: `orchestrator_active: true`
- **Gap**: Need comprehensive health score calculation

#### 5. State File Management
- **Location**: `registry/orchestrator/orchestrator-state.json`
- **Status**: ✅ EXISTS
- **Evidence**:
  - State file exists and is readable
  - Contains: `orchestrator_active: true`, `last_activated_at`, `last_session_id`, `approved_mode`, `protection_level`
- **Gap**: Need to verify state file persistence and accessibility

#### 6. Pulse Monitoring
- **Location**: `scripts/orchestrator/monitoring/orc-pulse.ps1`
- **Status**: ✅ EXISTS
- **Evidence**:
  - `Update-OrcPulse` function exists
  - `Invoke-OrchestratorPulseView` function exists
  - Pulse file: `registry/orchestrator/orc-pulse.json` (if exists)
- **Gap**: Need to verify pulse monitoring is working

#### 7. Error Handling
- **Location**: Multiple files in `scripts/orchestrator/core/`
- **Status**: ✅ EXISTS (Partial)
- **Evidence**:
  - Error handling exists in various components
  - No centralized error handling component found
- **Gap**: Need centralized error handling component verification

#### 8. Session Management
- **Location**: `scripts/orchestrator/universal-agent-orchestrator.ps1` (Phase 0.6)
- **Status**: ✅ EXISTS
- **Evidence**:
  - Session initialization exists in main orchestrator
  - Session tracking via `last_session_id` in state file
- **Gap**: Need dedicated session management component verification

### Gaps Identified

1. **Component Health Score**: Current 49.4% (target: ≥95%)
   - **Root Cause**: 13 components with WARN status, 28 components with unknown status
   - **Action Required**: Investigate WARN components and improve health

2. **Self-Healing Stability**: Status UNKNOWN
   - **Root Cause**: No verification report exists
   - **Action Required**: Execute self-healing verification and generate report

3. **Heartbeat Age**: ~30 minutes (at time of analysis)
   - **Root Cause**: Heartbeat may be stale
   - **Action Required**: Verify heartbeat is updated within 30 minutes

4. **Component Audit Report**: Exists but may be outdated
   - **Root Cause**: Last audit: 2025-12-10T01:49:51 (may be stale)
   - **Action Required**: Generate fresh component audit

5. **Error Handling Component**: No dedicated component found
   - **Root Cause**: Error handling distributed across multiple files
   - **Action Required**: Verify error handling mechanisms are functional

6. **Session Management Component**: No dedicated component file found
   - **Root Cause**: Session management embedded in main orchestrator
   - **Action Required**: Verify session management is functional

### Risks

1. **Component Health Below Target**: 49.4% vs 95% target
   - **Impact**: HIGH - May indicate orchestrator instability
   - **Mitigation**: Investigate WARN components and resolve issues

2. **Stale Component Audit**: Last audit may be outdated
   - **Impact**: MEDIUM - May not reflect current state
   - **Mitigation**: Generate fresh audit before proceeding

3. **Heartbeat Staleness**: Heartbeat age approaching 30 minutes
   - **Impact**: MEDIUM - May indicate orchestrator inactivity
   - **Mitigation**: Verify heartbeat update mechanism

4. **Missing Dedicated Components**: ErrorHandling and SessionManagement not found as separate components
   - **Impact**: LOW - May be embedded in other components
   - **Mitigation**: Verify functionality exists even if not separate files

### Constraints

1. **No Platform Changes**: PHASE_2 focuses only on orchestrator stability, not platform
2. **Mode B (CHAOTIC)**: Still in analyze-only mode, no apply operations
3. **Human Approval Required**: All apply operations require explicit approval
4. **Zero Errors Policy**: Must achieve 0 orchestrator component errors

---

## 🏗️ Execution Plan – Pillars → Waves → Batches → Tasks → Micro-Tasks

### Pillar 1: Component Audit & Health Scoring
**الهدف**: فحص شامل لجميع مكونات الأوركسترا وحساب Health Score

#### Wave 1.1: Comprehensive Component Discovery
**الهدف**: اكتشاف جميع مكونات الأوركسترا

##### Batch 1.1.1: Discover All Orchestrator Components
**Micro-Tasks**:
1. **MT-2.1.1.1**: Scan `scripts/orchestrator/` directory for all `.ps1` files
   - **Target Path**: `scripts/orchestrator/` (recursive)
   - **Action**: List all `.ps1` files and extract component information
   - **Output**: Component inventory list (JSON)
   - **Verification**: File count ≥ 80 components
   - **Linked Objective**: Objective 1

2. **MT-2.1.1.2**: Extract component functions from each file
   - **Target Path**: All `.ps1` files in `scripts/orchestrator/`
   - **Action**: Parse PowerShell files to extract function definitions
   - **Output**: Function-to-file mapping (JSON)
   - **Verification**: Function count matches expected component count
   - **Linked Objective**: Objective 1

3. **MT-2.1.1.3**: Categorize components by layer/category
   - **Target Path**: Component inventory from MT-2.1.1.1
   - **Action**: Classify components into categories (Core, Enforcement, Monitoring, Analysis, etc.)
   - **Output**: Categorized component list (JSON)
   - **Verification**: All components categorized
   - **Linked Objective**: Objective 1

##### Batch 1.1.2: Load Existing Component Audit
**Micro-Tasks**:
1. **MT-2.1.2.1**: Load latest component audit report
   - **Target Path**: `registry/orchestrator/reports/component-audit-*.json`
   - **Action**: Find and load most recent component audit JSON
   - **Output**: Component audit data (JSON object)
   - **Verification**: Audit file exists and is valid JSON
   - **Linked Objective**: Objective 1

2. **MT-2.1.2.2**: Validate component audit structure
   - **Target Path**: Component audit JSON from MT-2.1.2.1
   - **Action**: Validate JSON structure contains required fields (components, summary, timestamp)
   - **Output**: Validation report (JSON)
   - **Verification**: Structure validation = PASS
   - **Linked Objective**: Objective 1

#### Wave 1.2: Component Health Assessment
**الهدف**: تقييم صحة كل مكون

##### Batch 1.2.1: Check Component Availability
**Micro-Tasks**:
1. **MT-2.1.3.1**: Verify each component file exists
   - **Target Path**: Component inventory from MT-2.1.1.1
   - **Action**: Test-Path for each component file
   - **Output**: Component existence report (JSON)
   - **Verification**: All component files exist (100%)
   - **Linked Objective**: Objective 1, Acceptance Criteria 1

2. **MT-2.1.3.2**: Verify each component is loadable (syntax check)
   - **Target Path**: All component `.ps1` files
   - **Action**: PowerShell syntax validation for each file
   - **Output**: Component loadability report (JSON)
   - **Verification**: All components loadable (100%)
   - **Linked Objective**: Objective 1, Acceptance Criteria 1

3. **MT-2.1.3.3**: Check component dependencies
   - **Target Path**: Component files and their dependencies
   - **Action**: Analyze . (dot-source) statements and module imports
   - **Output**: Component dependency graph (JSON)
   - **Verification**: All dependencies resolvable
   - **Linked Objective**: Objective 1

##### Batch 1.2.2: Calculate Component Health Scores
**Micro-Tasks**:
1. **MT-2.1.4.1**: Calculate individual component health scores
   - **Target Path**: Component audit data and availability checks
   - **Action**: Calculate health score per component (based on status, errors, last run)
   - **Output**: Component health scores (JSON)
   - **Verification**: Health scores calculated for all components
   - **Linked Objective**: Objective 2, Key Metric: componentHealthScore

2. **MT-2.1.4.2**: Calculate overall component health score
   - **Target Path**: Individual component health scores from MT-2.1.4.1
   - **Action**: Aggregate health scores (weighted average or percentage)
   - **Output**: Overall health score (numeric: 0-100)
   - **Verification**: Overall health score ≥ 95%
   - **Linked Objective**: Objective 2, Acceptance Criteria 2, Key Metric: componentHealthScore

3. **MT-2.1.4.2**: Classify components by health status
   - **Target Path**: Component health scores
   - **Action**: Classify as OK/ACTIVE, WARN, ERROR, IDLE, NEVER_RUN
   - **Output**: Component status classification (JSON)
   - **Verification**: All components classified
   - **Linked Objective**: Objective 2

#### Wave 1.3: Component Audit Report Generation
**الهدف**: إنشاء تقرير Component Audit شامل

##### Batch 1.3.1: Generate Component Audit Report
**Micro-Tasks**:
1. **MT-2.1.5.1**: Compile component audit data
   - **Target Path**: All component data from previous micro-tasks
   - **Action**: Aggregate all component information into single structure
   - **Output**: Component audit data structure (JSON)
   - **Verification**: All required fields present
   - **Linked Objective**: Objective 1, Acceptance Criteria 1

2. **MT-2.1.5.2**: Save component audit report
   - **Target Path**: `registry/orchestrator/reports/component-audit.json`
   - **Action**: Save JSON report to file
   - **Output**: Component audit JSON file
   - **Verification**: File exists, JSON is valid, contains all components
   - **Linked Objective**: Objective 1, Acceptance Criteria 1

3. **MT-2.1.5.3**: Validate component audit report
   - **Target Path**: `registry/orchestrator/reports/component-audit.json`
   - **Action**: Validate JSON structure, required fields, data completeness
   - **Output**: Validation report (JSON)
   - **Verification**: Validation = PASS, all components included
   - **Linked Objective**: Objective 1, Acceptance Criteria 1

### Pillar 2: Self-Healing System Verification
**الهدف**: التحقق من استقرار نظام الإصلاح الذاتي

#### Wave 2.1: Self-Healing Component Discovery
**الهدف**: اكتشاف مكونات Self-Healing

##### Batch 2.1.1: Locate Self-Healing Components
**Micro-Tasks**:
1. **MT-2.2.1.1**: Verify self-healing script exists
   - **Target Path**: `scripts/orchestrator/core/self-healing.ps1`
   - **Action**: Test-Path and verify file exists
   - **Output**: File existence status (boolean)
   - **Verification**: File exists = TRUE
   - **Linked Objective**: Objective 3

2. **MT-2.2.1.2**: Verify self-healing functions exist
   - **Target Path**: `scripts/orchestrator/core/self-healing.ps1`
   - **Action**: Parse file to find function definitions (Invoke-PreExecutionSelfCheck, Invoke-AutoRepairLoop, Test-SafeApplyGate, Invoke-SelfHealingWorkflow)
   - **Output**: Function existence report (JSON)
   - **Verification**: All 4 functions exist
   - **Linked Objective**: Objective 3

3. **MT-2.2.1.3**: Verify self-healing functions are callable
   - **Target Path**: `scripts/orchestrator/core/self-healing.ps1`
   - **Action**: Dot-source file and test function availability
   - **Output**: Function callability report (JSON)
   - **Verification**: All functions callable = TRUE
   - **Linked Objective**: Objective 3

#### Wave 2.2: Self-Healing Functionality Testing
**الهدف**: اختبار وظائف Self-Healing

##### Batch 2.2.1: Test Pre-Execution Self-Check
**Micro-Tasks**:
1. **MT-2.2.2.1**: Execute Pre-Execution Self-Check
   - **Target Path**: `scripts/orchestrator/core/self-healing.ps1` → `Invoke-PreExecutionSelfCheck`
   - **Action**: Invoke function with test parameters
   - **Output**: Self-check results (JSON)
   - **Verification**: Function executes without fatal errors
   - **Linked Objective**: Objective 3, Acceptance Criteria 3

2. **MT-2.2.2.2**: Verify self-check covers all required checks
   - **Target Path**: Self-check results from MT-2.2.2.1
   - **Action**: Verify checks include: syntax, health, dry-run, path convention, required files
   - **Output**: Check coverage report (JSON)
   - **Verification**: All 5 check types present
   - **Linked Objective**: Objective 3

##### Batch 2.2.2: Test Auto-Repair Loop
**Micro-Tasks**:
1. **MT-2.2.3.1**: Test auto-repair loop with simulated errors
   - **Target Path**: `scripts/orchestrator/core/self-healing.ps1` → `Invoke-AutoRepairLoop`
   - **Action**: Create test error scenario and invoke repair loop
   - **Output**: Auto-repair results (JSON)
   - **Verification**: Repair loop executes and attempts repairs
   - **Linked Objective**: Objective 3, Acceptance Criteria 3

2. **MT-2.2.3.2**: Verify repair iterations and success rate
   - **Target Path**: Auto-repair results from MT-2.2.3.1
   - **Action**: Analyze repair iterations, success rate, repair types
   - **Output**: Repair analysis report (JSON)
   - **Verification**: Repair success rate ≥ 80% (or documented as acceptable)
   - **Linked Objective**: Objective 3

##### Batch 2.2.3: Test Safe Apply Gate
**Micro-Tasks**:
1. **MT-2.2.4.1**: Test Safe Apply Gate with valid state
   - **Target Path**: `scripts/orchestrator/core/self-healing.ps1` → `Test-SafeApplyGate`
   - **Action**: Invoke gate with passing check results
   - **Output**: Gate result (JSON)
   - **Verification**: Gate allows apply when all checks pass
   - **Linked Objective**: Objective 3

2. **MT-2.2.4.2**: Test Safe Apply Gate with invalid state
   - **Target Path**: `scripts/orchestrator/core/self-healing.ps1` → `Test-SafeApplyGate`
   - **Action**: Invoke gate with failing check results
   - **Output**: Gate result (JSON)
   - **Verification**: Gate blocks apply when checks fail
   - **Linked Objective**: Objective 3

#### Wave 2.3: Self-Healing Stability Assessment
**الهدف**: تقييم استقرار Self-Healing

##### Batch 2.3.1: Check for Persistent Errors
**Micro-Tasks**:
1. **MT-2.2.5.1**: Scan orchestrator logs for persistent self-healing errors
   - **Target Path**: `registry/orchestrator/logs/` (if exists)
   - **Action**: Search log files for self-healing error patterns
   - **Output**: Persistent error report (JSON)
   - **Verification**: Persistent error count = 0
   - **Linked Objective**: Objective 3, Acceptance Criteria 3

2. **MT-2.2.5.2**: Check self-healing repair history
   - **Target Path**: Self-healing repair logs (if exists)
   - **Action**: Analyze repair history for patterns or failures
   - **Output**: Repair history analysis (JSON)
   - **Verification**: No critical repair failures
   - **Linked Objective**: Objective 3

##### Batch 2.3.2: Calculate Self-Healing Stability Score
**Micro-Tasks**:
1. **MT-2.2.6.1**: Calculate self-healing stability metrics
   - **Target Path**: All self-healing test results and logs
   - **Action**: Calculate stability score based on: error rate, repair success rate, gate effectiveness
   - **Output**: Stability score (numeric: 0-100)
   - **Verification**: Stability score = 100% (or ≥95% with documented exceptions)
   - **Linked Objective**: Objective 3, Acceptance Criteria 3, Key Metric: selfHealingStability

2. **MT-2.2.6.2**: Generate self-healing verification report
   - **Target Path**: All self-healing data
   - **Action**: Compile comprehensive self-healing report
   - **Output**: `registry/orchestrator/reports/phase-2-task-2.2-self-healing.json`
   - **Verification**: File exists, JSON is valid, contains all required data
   - **Linked Objective**: Objective 3, Acceptance Criteria 3

### Pillar 3: Heartbeat System Verification
**الهدف**: التحقق من نظام Heartbeat

#### Wave 3.1: Heartbeat Component Discovery
**الهدف**: اكتشاف مكونات Heartbeat

##### Batch 3.1.1: Locate Heartbeat Components
**Micro-Tasks**:
1. **MT-2.3.1.1**: Verify heartbeat script exists
   - **Target Path**: `scripts/orchestrator/enforcement/heartbeat.ps1`
   - **Action**: Test-Path and verify file exists
   - **Output**: File existence status (boolean)
   - **Verification**: File exists = TRUE
   - **Linked Objective**: Objective 4

2. **MT-2.3.1.2**: Verify heartbeat functions exist
   - **Target Path**: `scripts/orchestrator/enforcement/heartbeat.ps1`
   - **Action**: Parse file to find function definitions (Update-OrchestratorHeartbeat, Test-OrchestratorHeartbeat)
   - **Output**: Function existence report (JSON)
   - **Verification**: Both functions exist
   - **Linked Objective**: Objective 4

3. **MT-2.3.1.3**: Verify heartbeat functions are callable
   - **Target Path**: `scripts/orchestrator/enforcement/heartbeat.ps1`
   - **Action**: Dot-source file and test function availability
   - **Output**: Function callability report (JSON)
   - **Verification**: All functions callable = TRUE
   - **Linked Objective**: Objective 4

#### Wave 3.2: Heartbeat Functionality Testing
**الهدف**: اختبار وظائف Heartbeat

##### Batch 3.2.1: Test Heartbeat Update
**Micro-Tasks**:
1. **MT-2.3.2.1**: Test heartbeat update function
   - **Target Path**: `scripts/orchestrator/enforcement/heartbeat.ps1` → `Update-OrchestratorHeartbeat`
   - **Action**: Invoke function with test parameters
   - **Output**: Heartbeat update result (JSON)
   - **Verification**: Function executes and updates heartbeat timestamp
   - **Linked Objective**: Objective 4, Acceptance Criteria 4

2. **MT-2.3.2.2**: Verify heartbeat file is updated
   - **Target Path**: `registry/orchestrator/orchestrator-heartbeat.json` (or state file)
   - **Action**: Read heartbeat file and verify timestamp is recent
   - **Output**: Heartbeat file verification (JSON)
   - **Verification**: Heartbeat timestamp updated within last execution
   - **Linked Objective**: Objective 4

##### Batch 3.2.2: Test Heartbeat Validation
**Micro-Tasks**:
1. **MT-2.3.3.1**: Test heartbeat validation function
   - **Target Path**: `scripts/orchestrator/enforcement/heartbeat.ps1` → `Test-OrchestratorHeartbeat`
   - **Action**: Invoke function with current state
   - **Output**: Heartbeat validation result (JSON)
   - **Verification**: Function executes and returns validation status
   - **Linked Objective**: Objective 4

2. **MT-2.3.3.2**: Verify heartbeat age calculation
   - **Target Path**: Heartbeat validation results
   - **Action**: Verify age calculation is correct (current time - heartbeat time)
   - **Output**: Age calculation verification (JSON)
   - **Verification**: Age calculation accurate
   - **Linked Objective**: Objective 4

#### Wave 3.3: Heartbeat Regularity Assessment
**الهدف**: تقييم انتظام Heartbeat

##### Batch 3.3.1: Check Heartbeat Age
**Micro-Tasks**:
1. **MT-2.3.4.1**: Read current heartbeat timestamp
   - **Target Path**: `registry/orchestrator/orchestrator-heartbeat.json` or `registry/orchestrator/orchestrator-state.json`
   - **Action**: Read heartbeat file and extract `last_heartbeat` timestamp
   - **Output**: Heartbeat timestamp (ISO 8601 string)
   - **Verification**: Timestamp exists and is valid
   - **Linked Objective**: Objective 4, Acceptance Criteria 4, Key Metric: heartbeatAge

2. **MT-2.3.4.2**: Calculate heartbeat age in minutes
   - **Target Path**: Heartbeat timestamp from MT-2.3.4.1
   - **Action**: Calculate age = (current time - heartbeat time) in minutes
   - **Output**: Heartbeat age in minutes (numeric)
   - **Verification**: Age < 30 minutes
   - **Linked Objective**: Objective 4, Acceptance Criteria 4, Key Metric: heartbeatAge

3. **MT-2.3.4.3**: Verify heartbeat regularity
   - **Target Path**: Heartbeat history (if available) or recent heartbeat updates
   - **Action**: Analyze heartbeat update frequency and regularity
   - **Output**: Heartbeat regularity report (JSON)
   - **Verification**: Heartbeat updated regularly (within 30-minute window)
   - **Linked Objective**: Objective 4, Acceptance Criteria 4

##### Batch 3.3.2: Generate Heartbeat Verification Report
**Micro-Tasks**:
1. **MT-2.3.5.1**: Compile heartbeat verification data
   - **Target Path**: All heartbeat test results and age calculations
   - **Action**: Aggregate all heartbeat information
   - **Output**: Heartbeat verification data structure (JSON)
   - **Verification**: All required fields present
   - **Linked Objective**: Objective 4, Acceptance Criteria 4

2. **MT-2.3.5.2**: Save heartbeat verification report
   - **Target Path**: `registry/orchestrator/reports/phase-2-task-2.3-heartbeat.json`
   - **Action**: Save JSON report to file
   - **Output**: Heartbeat verification JSON file
   - **Verification**: File exists, JSON is valid, contains all required data
   - **Linked Objective**: Objective 4, Acceptance Criteria 4

### Pillar 4: Error Detection & Verification
**الهدف**: اكتشاف والتحقق من أخطاء الأوركسترا

#### Wave 4.1: Orchestrator Error Detection
**الهدف**: اكتشاف جميع أخطاء الأوركسترا

##### Batch 4.1.1: Detect Component Errors
**Micro-Tasks**:
1. **MT-2.4.1.1**: Scan component audit for errors
   - **Target Path**: Component audit report from Pillar 1
   - **Action**: Extract components with ERROR status
   - **Output**: Component error list (JSON)
   - **Verification**: Error count = 0
   - **Linked Objective**: Objective 5, Acceptance Criteria 5

2. **MT-2.4.1.2**: Scan orchestrator logs for errors
   - **Target Path**: `registry/orchestrator/logs/` directory (if exists)
   - **Action**: Search log files for error patterns
   - **Output**: Log error report (JSON)
   - **Verification**: Error count = 0
   - **Linked Objective**: Objective 5, Acceptance Criteria 5

3. **MT-2.4.1.3**: Check for syntax errors in orchestrator scripts
   - **Target Path**: All `.ps1` files in `scripts/orchestrator/`
   - **Action**: PowerShell syntax validation
   - **Output**: Syntax error report (JSON)
   - **Verification**: Syntax error count = 0
   - **Linked Objective**: Objective 5, Acceptance Criteria 5

##### Batch 4.1.2: Detect Runtime Errors
**Micro-Tasks**:
1. **MT-2.4.2.1**: Check for runtime errors in recent executions
   - **Target Path**: Recent orchestrator execution logs or reports
   - **Action**: Analyze execution history for runtime errors
   - **Output**: Runtime error report (JSON)
   - **Verification**: Runtime error count = 0
   - **Linked Objective**: Objective 5, Acceptance Criteria 5

2. **MT-2.4.2.2**: Verify no fatal errors occurred
   - **Target Path**: Error reports from previous micro-tasks
   - **Action**: Classify errors by severity (fatal vs non-fatal)
   - **Output**: Error severity report (JSON)
   - **Verification**: Fatal error count = 0
   - **Linked Objective**: Objective 5, Acceptance Criteria 5

### Pillar 5: State File Persistence & Accessibility
**الهدف**: التحقق من استمرارية وإمكانية الوصول لملف الحالة

#### Wave 5.1: State File Verification
**الهدف**: التحقق من ملف الحالة

##### Batch 5.1.1: Verify State File Existence & Accessibility
**Micro-Tasks**:
1. **MT-2.5.1.1**: Verify state file exists
   - **Target Path**: `registry/orchestrator/orchestrator-state.json`
   - **Action**: Test-Path and verify file exists
   - **Output**: File existence status (boolean)
   - **Verification**: File exists = TRUE
   - **Linked Objective**: Objective 6, Acceptance Criteria 6

2. **MT-2.5.1.2**: Verify state file is readable
   - **Target Path**: `registry/orchestrator/orchestrator-state.json`
   - **Action**: Read file and parse JSON
   - **Output**: State file read status (JSON)
   - **Verification**: File readable = TRUE, JSON valid
   - **Linked Objective**: Objective 6, Acceptance Criteria 6

3. **MT-2.5.1.3**: Verify state file is writable
   - **Target Path**: `registry/orchestrator/orchestrator-state.json`
   - **Action**: Attempt to write test data (or check permissions)
   - **Output**: State file write status (JSON)
   - **Verification**: File writable = TRUE
   - **Linked Objective**: Objective 6, Acceptance Criteria 6

##### Batch 5.1.2: Verify State File Persistence
**Micro-Tasks**:
1. **MT-2.5.2.1**: Verify state file structure
   - **Target Path**: `registry/orchestrator/orchestrator-state.json`
   - **Action**: Validate JSON structure contains required fields (orchestrator_active, last_activated_at, etc.)
   - **Output**: State file structure validation (JSON)
   - **Verification**: All required fields present
   - **Linked Objective**: Objective 6

2. **MT-2.5.2.2**: Verify state file persistence across sessions
   - **Target Path**: State file and session history
   - **Action**: Verify state persists across multiple orchestrator sessions
   - **Output**: State persistence report (JSON)
   - **Verification**: State persists = TRUE
   - **Linked Objective**: Objective 6, Acceptance Criteria 6

### Pillar 6: Guard Verification (25 Guards)
**الهدف**: التحقق من جميع الحُرّاس المطلوبة (25 guard)

#### Wave 6.1: Verify PHASE_2 Specific Guards
**الهدف**: التحقق من الحُرّاس المضافة في PHASE_2

##### Batch 6.1.1: Verify New Guards (5 guards)
**Micro-Tasks**:
1. **MT-2.6.1.1**: Verify G-ORC-COMPONENT-STABILITY guard
   - **Target Path**: Search in `scripts/orchestrator/` for component stability functions
   - **Action**: Find and verify component stability guard function exists and is callable
   - **Output**: Guard verification result (JSON)
   - **Verification**: Guard found and callable = TRUE (or documented as missing)
   - **Linked Objective**: Objective 8, Acceptance Criteria 8

2. **MT-2.6.1.2**: Verify G-ORC-SELF-HEALING guard
   - **Target Path**: `scripts/orchestrator/core/self-healing.ps1`
   - **Action**: Verify self-healing guard function exists and is callable
   - **Output**: Guard verification result (JSON)
   - **Verification**: Guard found and callable = TRUE
   - **Linked Objective**: Objective 8, Acceptance Criteria 8

3. **MT-2.6.1.3**: Verify G-ORC-STATE-PERSISTENCE guard
   - **Target Path**: Search in `scripts/orchestrator/` for state persistence functions
   - **Action**: Find and verify state persistence guard function exists and is callable
   - **Output**: Guard verification result (JSON)
   - **Verification**: Guard found and callable = TRUE (or documented as missing)
   - **Linked Objective**: Objective 8, Acceptance Criteria 8

4. **MT-2.6.1.4**: Verify G-ORC-ERROR-HANDLING guard
   - **Target Path**: Search in `scripts/orchestrator/` for error handling functions
   - **Action**: Find and verify error handling guard function exists and is callable
   - **Output**: Guard verification result (JSON)
   - **Verification**: Guard found and callable = TRUE (or documented as missing)
   - **Linked Objective**: Objective 8, Acceptance Criteria 8

5. **MT-2.6.1.5**: Verify G-ORC-SESSION-MANAGEMENT guard
   - **Target Path**: Search in `scripts/orchestrator/` for session management functions
   - **Action**: Find and verify session management guard function exists and is callable
   - **Output**: Guard verification result (JSON)
   - **Verification**: Guard found and callable = TRUE (or documented as missing)
   - **Linked Objective**: Objective 8, Acceptance Criteria 8

##### Batch 6.1.2: Verify All PHASE_1 Guards (20 guards)
**Micro-Tasks**:
1. **MT-2.6.2.1**: Verify all 20 PHASE_1 guards are still functional
   - **Target Path**: All guard implementation files from PHASE_1
   - **Action**: Verify all 20 PHASE_1 guards are still implemented and callable
   - **Output**: PHASE_1 guards verification report (JSON)
   - **Verification**: All 20 guards found and callable = TRUE
   - **Linked Objective**: Objective 8, Acceptance Criteria 8

##### Batch 6.1.3: Save Guards Verification Report
**Micro-Tasks**:
1. **MT-2.6.3.1**: Save guards verification report
   - **Target Path**: `registry/orchestrator/reports/phase-2-guards-verification.json`
   - **Action**: Save all guards verification results to JSON file
   - **Output**: JSON file with all guards verification results
   - **Verification**: File exists, JSON is valid, contains all 25 guards
   - **Linked Objective**: Objective 8, Acceptance Criteria 8

### Pillar 7: Component Verification (5 Required Components)
**الهدف**: التحقق من جميع المكونات المطلوبة (5 مكونات)

#### Wave 7.1: Verify Required Components
**الهدف**: التحقق من المكونات المطلوبة

##### Batch 7.1.1: Verify All 5 Components
**Micro-Tasks**:
1. **MT-2.7.1.1**: Verify SelfHealing component
   - **Target Path**: `scripts/orchestrator/core/self-healing.ps1`
   - **Action**: Verify self-healing functions exist and are loadable
   - **Output**: Component verification result (JSON)
   - **Verification**: Component found and loadable = TRUE
   - **Linked Objective**: Objective 3, Acceptance Criteria 3

2. **MT-2.7.1.2**: Verify Heartbeat component
   - **Target Path**: `scripts/orchestrator/enforcement/heartbeat.ps1`
   - **Action**: Verify heartbeat functions exist and are loadable
   - **Output**: Component verification result (JSON)
   - **Verification**: Component found and loadable = TRUE
   - **Linked Objective**: Objective 4, Acceptance Criteria 4

3. **MT-2.7.1.3**: Verify ComponentAudit component
   - **Target Path**: `scripts/orchestrator/comprehensive-component-audit.ps1` or component audit functions
   - **Action**: Verify component audit functions exist and are loadable
   - **Output**: Component verification result (JSON)
   - **Verification**: Component found and loadable = TRUE
   - **Linked Objective**: Objective 1, Acceptance Criteria 1

4. **MT-2.7.1.4**: Verify ErrorHandling component
   - **Target Path**: Search in `scripts/orchestrator/` for error handling functions
   - **Action**: Find and verify error handling functions exist and are loadable
   - **Output**: Component verification result (JSON)
   - **Verification**: Component found and loadable = TRUE (or documented as missing/embedded)
   - **Linked Objective**: Objective 5, Acceptance Criteria 5

5. **MT-2.7.1.5**: Verify SessionManagement component
   - **Target Path**: `scripts/orchestrator/universal-agent-orchestrator.ps1` (Phase 0.6) or dedicated session management file
   - **Action**: Find and verify session management functions exist and are loadable
   - **Output**: Component verification result (JSON)
   - **Verification**: Component found and loadable = TRUE (or documented as embedded in main orchestrator)
   - **Linked Objective**: Objective 6

##### Batch 7.1.2: Save Components Verification Report
**Micro-Tasks**:
1. **MT-2.7.2.1**: Save components verification report
   - **Target Path**: `registry/orchestrator/reports/phase-2-component-verification.json`
   - **Action**: Save all components verification results to JSON file
   - **Output**: JSON file with all components verification results
   - **Verification**: File exists, JSON is valid, contains all 5 components
   - **Linked Objective**: Objective 1-6

---

## 📦 Script Pack for PHASE_2 (PREPARE ONLY)

### Script 1: Component Audit Execution
**Path**: `scripts/orchestrator/phases/PHASE_2/phase-2-component-audit-execution.ps1`

**Description**:
- Executes comprehensive component audit of all orchestrator components
- Discovers all components (80+ expected)
- Calculates individual and overall health scores
- Generates component audit report

**Inputs**:
- `$RepoRoot`: Repository root path
- Component inventory from file scan
- Existing component audit (if available)

**Outputs**:
- `registry/orchestrator/reports/component-audit.json`
- Component health scores (individual and overall)
- Component status classification

**Files Handled**:
- `scripts/orchestrator/**/*.ps1` (all orchestrator scripts)
- `registry/orchestrator/reports/component-audit-*.json` (existing audits)
- `registry/orchestrator/reports/component-audit.json` (new report)

**Verification Criteria**:
- Component audit file exists
- JSON is valid
- Total components ≥ 80
- Overall health score ≥ 95%
- All components have health scores

**PowerShell Command Template**:
```powershell
# Create script file
@"
# Component Audit Execution Script
# ... (script content) ...
"@ | Out-File -FilePath "scripts\orchestrator\phases\PHASE_2\phase-2-component-audit-execution.ps1" -Encoding UTF8

# Open for review
notepad "scripts\orchestrator\phases\PHASE_2\phase-2-component-audit-execution.ps1"

# After review, execute manually:
pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts\orchestrator\phases\PHASE_2\phase-2-component-audit-execution.ps1"
```

### Script 2: Self-Healing Verification
**Path**: `scripts/orchestrator/phases/PHASE_2/phase-2-self-healing-verification.ps1`

**Description**:
- Verifies self-healing system components exist and are callable
- Tests pre-execution self-check functionality
- Tests auto-repair loop functionality
- Tests safe apply gate functionality
- Calculates self-healing stability score
- Generates self-healing verification report

**Inputs**:
- `$RepoRoot`: Repository root path
- `scripts/orchestrator/core/self-healing.ps1`
- Orchestrator logs (if available)

**Outputs**:
- `registry/orchestrator/reports/phase-2-task-2.2-self-healing.json`
- Self-healing stability score
- Function test results

**Files Handled**:
- `scripts/orchestrator/core/self-healing.ps1`
- `registry/orchestrator/logs/*.log` (if exists)
- `registry/orchestrator/reports/phase-2-task-2.2-self-healing.json`

**Verification Criteria**:
- Self-healing report file exists
- JSON is valid
- All 4 functions exist and are callable
- Self-healing stability score = 100% (or ≥95% with documented exceptions)
- No persistent errors detected

**PowerShell Command Template**:
```powershell
# Create script file
@"
# Self-Healing Verification Script
# ... (script content) ...
"@ | Out-File -FilePath "scripts\orchestrator\phases\PHASE_2\phase-2-self-healing-verification.ps1" -Encoding UTF8

# Open for review
notepad "scripts\orchestrator\phases\PHASE_2\phase-2-self-healing-verification.ps1"

# After review, execute manually:
pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts\orchestrator\phases\PHASE_2\phase-2-self-healing-verification.ps1"
```

### Script 3: Heartbeat Verification
**Path**: `scripts/orchestrator/phases/PHASE_2/phase-2-heartbeat-verification.ps1`

**Description**:
- Verifies heartbeat system components exist and are callable
- Tests heartbeat update functionality
- Tests heartbeat validation functionality
- Calculates heartbeat age
- Verifies heartbeat regularity
- Generates heartbeat verification report

**Inputs**:
- `$RepoRoot`: Repository root path
- `scripts/orchestrator/enforcement/heartbeat.ps1`
- `registry/orchestrator/orchestrator-heartbeat.json` or `registry/orchestrator/orchestrator-state.json`

**Outputs**:
- `registry/orchestrator/reports/phase-2-task-2.3-heartbeat.json`
- Heartbeat age in minutes
- Heartbeat regularity status

**Files Handled**:
- `scripts/orchestrator/enforcement/heartbeat.ps1`
- `registry/orchestrator/orchestrator-heartbeat.json`
- `registry/orchestrator/orchestrator-state.json`
- `registry/orchestrator/reports/phase-2-task-2.3-heartbeat.json`

**Verification Criteria**:
- Heartbeat report file exists
- JSON is valid
- Both heartbeat functions exist and are callable
- Heartbeat age < 30 minutes
- Heartbeat updated regularly

**PowerShell Command Template**:
```powershell
# Create script file
@"
# Heartbeat Verification Script
# ... (script content) ...
"@ | Out-File -FilePath "scripts\orchestrator\phases\PHASE_2\phase-2-heartbeat-verification.ps1" -Encoding UTF8

# Open for review
notepad "scripts\orchestrator\phases\PHASE_2\phase-2-heartbeat-verification.ps1"

# After review, execute manually:
pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts\orchestrator\phases\PHASE_2\phase-2-heartbeat-verification.ps1"
```

### Script 4: Error Detection
**Path**: `scripts/orchestrator/phases/PHASE_2/phase-2-error-detection.ps1`

**Description**:
- Detects all orchestrator component errors
- Scans component audit for errors
- Scans orchestrator logs for errors
- Checks for syntax errors in orchestrator scripts
- Checks for runtime errors
- Classifies errors by severity
- Generates error detection report

**Inputs**:
- `$RepoRoot`: Repository root path
- Component audit report
- Orchestrator logs (if available)
- All orchestrator `.ps1` files

**Outputs**:
- `registry/orchestrator/reports/phase-2-error-detection.json`
- Error count (target: 0)
- Error classification

**Files Handled**:
- `registry/orchestrator/reports/component-audit.json`
- `registry/orchestrator/logs/*.log` (if exists)
- `scripts/orchestrator/**/*.ps1`
- `registry/orchestrator/reports/phase-2-error-detection.json`

**Verification Criteria**:
- Error detection report file exists
- JSON is valid
- Component error count = 0
- Log error count = 0
- Syntax error count = 0
- Runtime error count = 0
- Fatal error count = 0

**PowerShell Command Template**:
```powershell
# Create script file
@"
# Error Detection Script
# ... (script content) ...
"@ | Out-File -FilePath "scripts\orchestrator\phases\PHASE_2\phase-2-error-detection.ps1" -Encoding UTF8

# Open for review
notepad "scripts\orchestrator\phases\PHASE_2\phase-2-error-detection.ps1"

# After review, execute manually:
pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts\orchestrator\phases\PHASE_2\phase-2-error-detection.ps1"
```

### Script 5: State File Verification
**Path**: `scripts/orchestrator/phases/PHASE_2/phase-2-state-file-verification.ps1`

**Description**:
- Verifies state file exists, is readable, and is writable
- Validates state file structure
- Verifies state file persistence across sessions
- Generates state file verification report

**Inputs**:
- `$RepoRoot`: Repository root path
- `registry/orchestrator/orchestrator-state.json`

**Outputs**:
- `registry/orchestrator/reports/phase-2-state-file-verification.json`
- State file accessibility status
- State file persistence status

**Files Handled**:
- `registry/orchestrator/orchestrator-state.json`
- `registry/orchestrator/reports/phase-2-state-file-verification.json`

**Verification Criteria**:
- State file verification report exists
- JSON is valid
- State file exists = TRUE
- State file readable = TRUE
- State file writable = TRUE
- All required fields present
- State persists = TRUE

**PowerShell Command Template**:
```powershell
# Create script file
@"
# State File Verification Script
# ... (script content) ...
"@ | Out-File -FilePath "scripts\orchestrator\phases\PHASE_2\phase-2-state-file-verification.ps1" -Encoding UTF8

# Open for review
notepad "scripts\orchestrator\phases\PHASE_2\phase-2-state-file-verification.ps1"

# After review, execute manually:
pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts\orchestrator\phases\PHASE_2\phase-2-state-file-verification.ps1"
```

### Script 6: Guards Verification
**Path**: `scripts/orchestrator/phases/PHASE_2/phase-2-guards-verification.ps1`

**Description**:
- Verifies all 25 required guards (20 from PHASE_1 + 5 new in PHASE_2)
- Checks guard implementation files exist
- Verifies guard functions are callable
- Generates guards verification report

**Inputs**:
- `$RepoRoot`: Repository root path
- Guard implementation files in `scripts/orchestrator/`

**Outputs**:
- `registry/orchestrator/reports/phase-2-guards-verification.json`
- Guard verification results (25 guards)

**Files Handled**:
- All guard implementation files in `scripts/orchestrator/`
- `registry/orchestrator/reports/phase-2-guards-verification.json`

**Verification Criteria**:
- Guards verification report exists
- JSON is valid
- All 25 guards found and callable (or documented as missing)
- Guard implementation count ≥ 25

**PowerShell Command Template**:
```powershell
# Create script file
@"
# Guards Verification Script
# ... (script content) ...
"@ | Out-File -FilePath "scripts\orchestrator\phases\PHASE_2\phase-2-guards-verification.ps1" -Encoding UTF8

# Open for review
notepad "scripts\orchestrator\phases\PHASE_2\phase-2-guards-verification.ps1"

# After review, execute manually:
pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts\orchestrator\phases\PHASE_2\phase-2-guards-verification.ps1"
```

### Script 7: Components Verification
**Path**: `scripts/orchestrator/phases/PHASE_2/phase-2-components-verification.ps1`

**Description**:
- Verifies all 5 required components exist and are loadable
- Checks component files exist
- Verifies component functions are callable
- Generates components verification report

**Inputs**:
- `$RepoRoot`: Repository root path
- Component files:
  - `scripts/orchestrator/core/self-healing.ps1`
  - `scripts/orchestrator/enforcement/heartbeat.ps1`
  - `scripts/orchestrator/comprehensive-component-audit.ps1`
  - Error handling functions (distributed or dedicated)
  - Session management functions (embedded or dedicated)

**Outputs**:
- `registry/orchestrator/reports/phase-2-component-verification.json`
- Component verification results (5 components)

**Files Handled**:
- All component files in `scripts/orchestrator/`
- `registry/orchestrator/reports/phase-2-component-verification.json`

**Verification Criteria**:
- Components verification report exists
- JSON is valid
- All 5 components found and loadable (or documented as embedded)
- Component availability = 5/5 (100%)

**PowerShell Command Template**:
```powershell
# Create script file
@"
# Components Verification Script
# ... (script content) ...
"@ | Out-File -FilePath "scripts\orchestrator\phases\PHASE_2\phase-2-components-verification.ps1" -Encoding UTF8

# Open for review
notepad "scripts\orchestrator\phases\PHASE_2\phase-2-components-verification.ps1"

# After review, execute manually:
pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts\orchestrator\phases\PHASE_2\phase-2-components-verification.ps1"
```

### Script 8: Comprehensive Verification
**Path**: `scripts/orchestrator/phases/PHASE_2/phase-2-comprehensive-verification.ps1`

**Description**:
- Performs comprehensive multi-layered verification of all PHASE_2 tasks
- Validates all reports exist and are valid
- Verifies all acceptance criteria are met
- Verifies all key metrics are at target
- Generates comprehensive verification report

**Inputs**:
- `$RepoRoot`: Repository root path
- All PHASE_2 reports:
  - `registry/orchestrator/reports/component-audit.json`
  - `registry/orchestrator/reports/phase-2-task-2.2-self-healing.json`
  - `registry/orchestrator/reports/phase-2-task-2.3-heartbeat.json`
  - `registry/orchestrator/reports/phase-2-error-detection.json`
  - `registry/orchestrator/reports/phase-2-state-file-verification.json`
  - `registry/orchestrator/reports/phase-2-guards-verification.json`
  - `registry/orchestrator/reports/phase-2-component-verification.json`

**Outputs**:
- `registry/orchestrator/reports/phase-2-comprehensive-verification.json`
- Overall PHASE_2 completion status
- Acceptance criteria verification
- Key metrics verification

**Files Handled**:
- All PHASE_2 reports
- `registry/orchestrator/reports/phase-2-comprehensive-verification.json`

**Verification Criteria**:
- Comprehensive verification report exists
- JSON is valid
- All reports exist and are valid
- All acceptance criteria met (8/8)
- All key metrics at target (7/7)
- Overall completion = 100%

**PowerShell Command Template**:
```powershell
# Create script file
@"
# Comprehensive Verification Script
# ... (script content) ...
"@ | Out-File -FilePath "scripts\orchestrator\phases\PHASE_2\phase-2-comprehensive-verification.ps1" -Encoding UTF8

# Open for review
notepad "scripts\orchestrator\phases\PHASE_2\phase-2-comprehensive-verification.ps1"

# After review, execute manually:
pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts\orchestrator\phases\PHASE_2\phase-2-comprehensive-verification.ps1"
```

---

## ✅ Validation & Exit Criteria for PHASE_2

### Acceptance Criteria Verification

| Acceptance Criterion | Verification Method | Numeric/File-Based Check |
|---------------------|---------------------|-------------------------|
| **AC-1**: Component audit exists | File existence check | `Test-Path "registry/orchestrator/reports/component-audit.json"` = TRUE |
| **AC-1**: Component audit contains audit data | JSON structure validation | JSON has `components` array with ≥80 entries |
| **AC-2**: Component health score ≥ 95% | Numeric comparison | `overallHealthScore` from audit ≥ 95.0 |
| **AC-3**: Self-healing stable | Report validation | `registry/orchestrator/reports/phase-2-task-2.2-self-healing.json` exists, `stabilityScore` = 100% (or ≥95% with documented exceptions) |
| **AC-4**: Heartbeat working | Age calculation | `heartbeatAgeMinutes` from heartbeat report < 30 |
| **AC-5**: No orchestrator component errors | Error count check | `errorCount` from error detection report = 0 |
| **AC-6**: State file accessible | File accessibility check | State file exists, readable, writable = TRUE |
| **AC-7**: No orchestrator downgrades | Health score comparison | Current health score ≥ previous health score (or documented improvement) |
| **AC-8**: All 25 guards functional | Guard verification | `guardsFound` from guards verification report ≥ 25 |

### Key Metrics Verification

| Key Metric | Target | Verification Method | Numeric/File-Based Check |
|-----------|--------|-------------------|-------------------------|
| **componentHealthScore** | ≥ 95% | From component audit report | `overallHealthScore` ≥ 95.0 |
| **componentCount** | ≥ 80 | From component audit report | `totalComponents` ≥ 80 |
| **healthyComponents** | ≥ 95% of total | From component audit report | `(healthyComponents / totalComponents) * 100` ≥ 95.0 |
| **selfHealingStability** | 100% | From self-healing report | `stabilityScore` = 100.0 (or ≥95.0 with documented exceptions) |
| **heartbeatAge** | < 30 minutes | From heartbeat report | `heartbeatAgeMinutes` < 30.0 |
| **componentErrors** | 0 | From error detection report | `totalErrors` = 0 |
| **stateFileAccessibility** | 100% | From state file verification | `accessibilityStatus` = "ACCESSIBLE" |
| **guardImplementation** | 25/25 (100%) | From guards verification report | `guardsFound` ≥ 25 |

### Micro-Task Completion Verification

**Total Micro-Tasks**: 48 micro-tasks across 7 pillars

**Verification Method**: Check each micro-task output file/report exists and contains expected data

**Completion Criteria**: All 48 micro-tasks completed with verification = PASS

### Final Exit Criteria

**PHASE_2 is considered 100% complete when**:

1. ✅ All 8 acceptance criteria met (verified via reports)
2. ✅ All 7 key metrics at target (verified via numeric checks)
3. ✅ All 48 micro-tasks completed (verified via output files)
4. ✅ All 7 reports generated and valid:
   - `component-audit.json`
   - `phase-2-task-2.2-self-healing.json`
   - `phase-2-task-2.3-heartbeat.json`
   - `phase-2-error-detection.json`
   - `phase-2-state-file-verification.json`
   - `phase-2-guards-verification.json`
   - `phase-2-component-verification.json`
5. ✅ Comprehensive verification report shows 100% completion
6. ✅ Zero orchestrator component errors
7. ✅ Component health score ≥ 95%
8. ✅ Self-healing stability = 100% (or ≥95% with documented exceptions)
9. ✅ Heartbeat age < 30 minutes
10. ✅ All 25 guards functional

### Recommendation

**After executing the Script Pack and passing all numeric/file-based checks above, the phase PHASE_2 can be considered 100% complete and ready for manual governance review to decide whether to promote `currentPhase` in `PROJECT_PHASES.json` from `PHASE_1` to `PHASE_2`.**

**Note**: This plan is in PREPARE ONLY mode. No actual file modifications or script executions are performed. All scripts are proposed and must be created, reviewed, and executed manually after human approval.

---

**End of PHASE_2 Complete Execution Plan**

