# Orchestrator Architecture - Part 1: Foundation & Layer Design
# معمارية الأوركسترا - الجزء الأول: الأساسيات وتصميم الطبقات

**تاريخ الإنشاء:** 2025-12-07  
**Created:** 2025-12-07  
**Status:** DRAFT - Awaiting Approval  
**Priority:** HIGHEST

---

## 📋 Executive Summary / الملخص التنفيذي

هذا المستند يقدم **الجزء الأول** من تصميم شامل لأقوى أوركسترا عالمي يمكن تطبيقه على أي منصة (وخاصة بثواني).

This document provides **Part 1** of a comprehensive design for the world's most powerful orchestrator applicable to any platform (especially BThwani).

**الجزء الأول يغطي:**
- تحليل عميق للملف الحالي
- خريطة الطبقات (12 طبقة)
- Directory Layout الكامل
- Lifecycle الأساسي

**Part 1 covers:**
- Deep analysis of current file
- Layer map (12 layers)
- Complete directory layout
- Basic lifecycle

---

## 🔍 1. Current State Analysis / تحليل الحالة الحالية

### 1.1 File Statistics

**Current File:** `scripts/repo-orchestrator.ps1`
- **Total Lines:** ~3051 lines
- **Functions Count:** ~35 functions
- **Tasks Implemented:** 20+ tasks
- **Status:** Functional but monolithic

### 1.2 Strengths / نقاط القوة

✅ **Complete Charter Implementation**
- All Charter sections (A-L) implemented
- Full-Root Deep Analysis
- Reverse-Logical-Technical Analysis
- Business Logic Orchestration Layer
- UI/UX Orchestration Layer
- Approval Log system
- Path Index system

✅ **Safety & Governance**
- Human approval gates
- Drift checks
- SSoT protection
- Protected paths enforcement

✅ **Comprehensive Task Coverage**
- SSoT validation
- UI/UX consistency
- Test scenarios
- Self-evaluation

### 1.3 Issues & Gaps / المشاكل والفجوات

❌ **Monolithic Structure**
- Single 3000+ line file
- Hard to maintain
- Hard to extend
- Hard to test

❌ **Missing Features from Charter**
- Unified Report Lifecycle (still generates multiple reports)
- Naming & Versioning Governance (not fully enforced)
- Dependency Unification Layer (basic only)
- Orchestrator Enforcement (not fully implemented)
- Progress Tracking & Next-Step Guidance (basic only)
- Tree Governance Integration (DEC-REPO-TREE-APPROVAL not fully enforced)
- ToBeRemoved/ & legacy/ handling (not automated)

❌ **No Modular Architecture**
- All logic in one file
- No separation of concerns
- No reusable components

---

## 🏗️ 2. Proposed Architecture: 12-Layer Universal Orchestrator

### Layer 0: Governance & Safety Foundation
**Purpose:** Core philosophy and safety rules

**Components:**
- Core contract enforcement
- Safe failure mechanisms
- Human approval gates
- Agent supervision rules

**Files:**
- `scripts/orchestrator/core/governance.ps1`
- `config/orchestrator.global.json`

---

### Layer 1: Config & Repo Layout Layer
**Purpose:** Configuration management and repository structure enforcement

**Components:**
- Config loader (`orchestrator.global.json`)
- Tree structure validator (`STRUCT_REPO_TREE_TARGET.json`)
- KeyDirs manager
- Protected paths enforcer

**Files:**
- `scripts/orchestrator/core/config-loader.ps1`
- `scripts/orchestrator/core/tree-validator.ps1`
- `config/orchestrator.global.json`
- `config/STRUCT_REPO_TREE_TARGET.json`

---

### Layer 2: SSoT & Master Artifacts Layer
**Purpose:** Single Source of Truth management and validation

**Components:**
- SSoT presence checker
- SSoT freshness validator
- Master_* file manager
- SSOT_INDEX maintainer

**Files:**
- `scripts/orchestrator/ssot/ssot-validator.ps1`
- `scripts/orchestrator/ssot/master-files-manager.ps1`
- `scripts/orchestrator/ssot/ssot-index-sync.ps1`

---

### Layer 3: Naming, Versioning & Artifact Lifecycle Layer
**Purpose:** Unified naming, versioning, and file lifecycle management

**Components:**
- Naming schema enforcer
- NAME_INDEX maintainer
- Duplicate detector
- Legacy/ToBeRemoved handler

**Files:**
- `scripts/orchestrator/naming/naming-enforcer.ps1`
- `scripts/orchestrator/naming/name-index-manager.ps1`
- `scripts/orchestrator/naming/duplicate-scanner.ps1`
- `scripts/orchestrator/naming/lifecycle-handler.ps1`

---

### Layer 4: Dependency & Versions Unification Layer
**Purpose:** Unified dependency versions across platform

**Components:**
- Dependency scanner
- Version conflict detector
- DEPENDENCY_MAP maintainer
- Unification planner

**Files:**
- `scripts/orchestrator/dependencies/dependency-scanner.ps1`
- `scripts/orchestrator/dependencies/version-conflict-detector.ps1`
- `scripts/orchestrator/dependencies/unification-planner.ps1`

---

### Layer 5: Analysis Engine Layer
**Purpose:** Deep analysis capabilities

**Components:**
- Full-Root Deep Analysis
- Reverse-Logical-Technical Analysis
- Snapshot generator
- Drift detector

**Files:**
- `scripts/orchestrator/analysis/full-root-analysis.ps1`
- `scripts/orchestrator/analysis/reverse-logical-technical.ps1`
- `scripts/orchestrator/analysis/snapshot-generator.ps1`
- `scripts/orchestrator/analysis/drift-detector.ps1`

---

### Layer 6: Business Logic Orchestration Layer (BLOL)
**Purpose:** Cross-domain business logic expansion

**Components:**
- BusinessLogicGraph generator
- Operation expander
- Zero Missing Logic validator
- Cross-surface propagator

**Files:**
- `scripts/orchestrator/blol/business-logic-graph.ps1`
- `scripts/orchestrator/blol/operation-expander.ps1`
- `scripts/orchestrator/blol/missing-logic-validator.ps1`

---

### Layer 7: UI/UX Orchestration Layer (U2OL)
**Purpose:** Unified design and UX enforcement

**Components:**
- UI consistency checker
- Design token validator
- UI_BLUEPRINTS generator
- UX fragmentation detector

**Files:**
- `scripts/orchestrator/uiux/ui-consistency-checker.ps1`
- `scripts/orchestrator/uiux/design-token-validator.ps1`
- `scripts/orchestrator/uiux/ui-blueprints-generator.ps1`

---

### Layer 8: Reports & Unified Report Lifecycle Layer
**Purpose:** Single report system, no explosion

**Components:**
- Unified report manager (overwrite, not create new)
- Report purger (move old to ToBeRemoved)
- Active report maintainer

**Files:**
- `scripts/orchestrator/reports/report-manager.ps1`
- `scripts/orchestrator/reports/report-purger.ps1`
- `scripts/orchestrator/reports/active-report-maintainer.ps1`

---

### Layer 9: Execution Roadmap & Progress Layer
**Purpose:** Progress tracking and next-step guidance

**Components:**
- Progress tracker
- Roadmap manager
- Next-step calculator
- Phase status maintainer

**Files:**
- `scripts/orchestrator/progress/progress-tracker.ps1`
- `scripts/orchestrator/progress/roadmap-manager.ps1`
- `scripts/orchestrator/progress/next-step-calculator.ps1`

---

### Layer 10: Human Decision Panel & Terminal Guidance Layer
**Purpose:** User-friendly decision interface

**Components:**
- Decision panel generator
- Risk assessor
- Terminal command generator
- Recommendation engine

**Files:**
- `scripts/orchestrator/decisions/decision-panel.ps1`
- `scripts/orchestrator/decisions/risk-assessor.ps1`
- `scripts/orchestrator/decisions/terminal-command-generator.ps1`

---

### Layer 11: Path Index, Git Guard, Terminal Guard
**Purpose:** Path management and safety guards

**Components:**
- PATH_INDEX maintainer
- Git safety guard
- Terminal command guard
- Branch protection

**Files:**
- `scripts/orchestrator/guards/path-index-guard.ps1`
- `scripts/orchestrator/guards/git-safe-guard.ps1`
- `scripts/orchestrator/guards/terminal-guard.ps1`
- `scripts/orchestrator/guards/branch-protection.ps1`

---

### Layer 12: Orchestrator Enforcement & Activation Indicator Layer
**Purpose:** Ensure orchestrator is always active and enforced

**Components:**
- Activation flag manager
- Heartbeat system
- Session guard
- Operation origin checker
- Shield mode enforcer

**Files:**
- `scripts/orchestrator/enforcement/activation-manager.ps1`
- `scripts/orchestrator/enforcement/heartbeat.ps1`
- `scripts/orchestrator/enforcement/session-guard.ps1`
- `scripts/orchestrator/enforcement/shield-mode.ps1`

---

## 📁 3. Complete Directory Layout / هيكل المجلدات الكامل

```
/ (repo root)
│
├─ config/
│  ├─ STRUCT_REPO_TREE_TARGET.json          # Approved tree (DEC-REPO-TREE-APPROVAL)
│  ├─ orchestrator.global.json              # Main orchestrator config
│  └─ orchestrator/
│     ├─ tasks.schema.json                  # Task definitions schema
│     ├─ plan.schema.json                   # Plan structure schema
│     └─ progress.schema.json               # Progress tracking schema
│
├─ scripts/
│  ├─ orchestrator/
│  │  ├─ universal-agent-orchestrator.ps1   # Main entry point (Layer 0)
│  │  │
│  │  ├─ core/                              # Layer 0, 1
│  │  │  ├─ governance.ps1
│  │  │  ├─ config-loader.ps1
│  │  │  ├─ tree-validator.ps1
│  │  │  └─ safety-guards.ps1
│  │  │
│  │  ├─ ssot/                              # Layer 2
│  │  │  ├─ ssot-validator.ps1
│  │  │  ├─ master-files-manager.ps1
│  │  │  └─ ssot-index-sync.ps1
│  │  │
│  │  ├─ naming/                            # Layer 3
│  │  │  ├─ naming-enforcer.ps1
│  │  │  ├─ name-index-manager.ps1
│  │  │  ├─ duplicate-scanner.ps1
│  │  │  └─ lifecycle-handler.ps1
│  │  │
│  │  ├─ dependencies/                      # Layer 4
│  │  │  ├─ dependency-scanner.ps1
│  │  │  ├─ version-conflict-detector.ps1
│  │  │  └─ unification-planner.ps1
│  │  │
│  │  ├─ analysis/                          # Layer 5
│  │  │  ├─ full-root-analysis.ps1
│  │  │  ├─ reverse-logical-technical.ps1
│  │  │  ├─ snapshot-generator.ps1
│  │  │  └─ drift-detector.ps1
│  │  │
│  │  ├─ blol/                              # Layer 6
│  │  │  ├─ business-logic-graph.ps1
│  │  │  ├─ operation-expander.ps1
│  │  │  └─ missing-logic-validator.ps1
│  │  │
│  │  ├─ uiux/                              # Layer 7
│  │  │  ├─ ui-consistency-checker.ps1
│  │  │  ├─ design-token-validator.ps1
│  │  │  └─ ui-blueprints-generator.ps1
│  │  │
│  │  ├─ reports/                           # Layer 8
│  │  │  ├─ report-manager.ps1
│  │  │  ├─ report-purger.ps1
│  │  │  └─ active-report-maintainer.ps1
│  │  │
│  │  ├─ progress/                          # Layer 9
│  │  │  ├─ progress-tracker.ps1
│  │  │  ├─ roadmap-manager.ps1
│  │  │  └─ next-step-calculator.ps1
│  │  │
│  │  ├─ decisions/                         # Layer 10
│  │  │  ├─ decision-panel.ps1
│  │  │  ├─ risk-assessor.ps1
│  │  │  └─ terminal-command-generator.ps1
│  │  │
│  │  ├─ guards/                            # Layer 11
│  │  │  ├─ path-index-guard.ps1
│  │  │  ├─ git-safe-guard.ps1
│  │  │  ├─ terminal-guard.ps1
│  │  │  └─ branch-protection.ps1
│  │  │
│  │  └─ enforcement/                       # Layer 12
│  │     ├─ activation-manager.ps1
│  │     ├─ heartbeat.ps1
│  │     ├─ session-guard.ps1
│  │     └─ shield-mode.ps1
│  │
│  ├─ guards/                               # Existing guards (integrated)
│  ├─ checks/                               # Existing checks (integrated)
│  └─ generators/                           # Existing generators (integrated)
│
├─ registry/
│  ├─ orchestrator-state.json               # Activation flag (Layer 12)
│  ├─ orchestrator-progress.json            # Progress tracking (Layer 9)
│  ├─ PATH_INDEX.json                       # Path index (Layer 11)
│  ├─ NAME_INDEX.json                       # Naming index (Layer 3)
│  ├─ DEPENDENCY_MAP.json                   # Dependency map (Layer 4)
│  ├─ SSOT_INDEX.json                       # SSoT index (Layer 2)
│  │
│  ├─ orchestrator-sessions/                # Session logs
│  │  └─ SESSION-YYYYMMDD-XXX.json
│  │
│  ├─ orchestrator-reports/                 # Unified reports (Layer 8)
│  │  └─ active-report.json                 # Single active report (overwrites)
│  │
│  ├─ orchestrator-plans/                   # Execution plans
│  │  └─ PLAN-YYYYMMDD-XXX.json
│  │
│  ├─ orchestrator-logs/                    # Execution logs
│  │  └─ SESSION-YYYYMMDD-XXX.log
│  │
│  └─ progress-history/                     # Progress snapshots
│     └─ progress_YYYYMMDD-HHMMSS.json
│
├─ contracts/
│  ├─ master/                               # SSoT Master files (Layer 2)
│  │  ├─ Master_OpenAPI.yaml
│  │  ├─ Master_SCREENS_CATALOG.csv
│  │  ├─ Master_TRACEABILITY.csv
│  │  ├─ Master_RUNTIME_VARS_CATALOG.csv
│  │  └─ Master_TEST_SCENARIOS.json
│  │
│  ├─ logic/                                 # Business Logic (Layer 6)
│  │  └─ BusinessLogicGraph.json
│  │
│  └─ ui/                                    # UI/UX (Layer 7)
│     ├─ THEME_TOKENS.json
│     ├─ COMPONENT_TOKENS.json
│     └─ UI_BLUEPRINTS/
│
├─ legacy/                                   # Archived content (Layer 3)
│  ├─ reports/
│  ├─ ssot/
│  └─ misc/
│
└─ ToBeRemoved/                              # Removal staging (Layer 3)
   ├─ reports/
   ├─ logs/
   └─ misc/
```

---

## 🔄 4. Basic Lifecycle / دورة الحياة الأساسية

### Phase 0: Startup & Activation Check

```
1. User runs: pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "<task>"
2. Script reads: orchestrator-state.json
3. If orchestrator_active = false → BLOCK + Show activation panel
4. If true → Continue
5. Create new Session: SESSION-YYYYMMDD-XXX.json
```

### Phase 1: Pre-Flight & Enforcement

```
1. Read config: orchestrator.global.json
2. Validate tree: STRUCT_REPO_TREE_TARGET.json
3. Check branch protection (no Apply on main/master)
4. Run git-status-summary
5. Initialize all Layer components
```

### Phase 2: Full-Root Deep Analysis (Mandatory)

```
1. Run: full-root-analysis.ps1
2. Generate/update: PATH_INDEX.json
3. Generate/update: NAME_INDEX.json
4. Check for drift
5. Update: active-report.json (OVERWRITE, not new file)
```

### Phase 3: Layer-by-Layer Analysis

```
For each active layer (2-7):
  1. Run layer-specific analysis
  2. Update active-report.json
  3. Check for blocking issues
  4. If blocking → Stop and show decision panel
```

### Phase 4: Progress Update & Next-Step Calculation

```
1. Read: orchestrator-progress.json
2. Compare current state with roadmap
3. Update phase statuses
4. Calculate: next_recommended_step
5. Update: orchestrator-progress.json
```

### Phase 5: Human Decision Panel

```
1. Generate decision panel with:
   - Summary of findings
   - 4 options (a, b, c, d)
   - Risk levels
   - Recommendations
   - Terminal commands for manual verification
2. Wait for user choice
```

### Phase 6: Apply (if chosen)

```
1. If (a) or (b) chosen:
   - Run DryRun first
   - Show preview
   - Get second approval
   - Execute changes
   - Update all indexes
   - Update progress
2. If (b) chosen:
   - Prepare git commit (after approval)
   - Do NOT push (requires separate approval)
```

### Phase 7: Post-Flight & Health

```
1. Update: orchestrator-state.json
2. Generate: orchestrator-health-report.json
3. Show: Next recommended step
4. Show: Terminal commands for verification
5. Clean old reports → ToBeRemoved/
```

---

## 📊 5. Layer Interaction Matrix / مصفوفة تفاعل الطبقات

| Layer | Depends On | Provides To | Key Outputs |
|-------|-----------|-------------|-------------|
| 0: Governance | - | All | Safety rules, approval gates |
| 1: Config | 0 | All | Config, tree structure |
| 2: SSoT | 1 | 5,6,7 | SSOT_INDEX, Master_* validation |
| 3: Naming | 1 | 5,8 | NAME_INDEX, lifecycle rules |
| 4: Dependencies | 1 | 5,11 | DEPENDENCY_MAP, version conflicts |
| 5: Analysis | 1,2,3,4 | 6,7,9 | active-report.json, snapshots |
| 6: BLOL | 2,5 | 7,9 | BusinessLogicGraph.json |
| 7: UI/UX | 2,5,6 | 9 | UI_BLUEPRINTS, consistency reports |
| 8: Reports | 5,6,7 | 9,10 | active-report.json (unified) |
| 9: Progress | 5,6,7,8 | 10 | orchestrator-progress.json |
| 10: Decisions | 8,9 | 11 | Decision panel, recommendations |
| 11: Guards | 1,4 | 12 | PATH_INDEX, git safety |
| 12: Enforcement | All | - | orchestrator-state.json |

---

## ✅ 6. Success Criteria / معايير النجاح

### Technical Success
- ✅ Modular architecture (12 independent layers)
- ✅ Single entry point (universal-agent-orchestrator.ps1)
- ✅ Config-driven (no hard-coding)
- ✅ Zero report explosion (one active report only)
- ✅ Full tree governance enforcement
- ✅ Complete Charter implementation

### Operational Success
- ✅ Human-friendly decision panels
- ✅ Clear next-step guidance
- ✅ Progress tracking
- ✅ Zero execution outside orchestrator
- ✅ Safe failure at every step

---

## 🚀 7. Next Steps / الخطوات التالية

**After approval of Part 1:**

1. **Part 2:** Detailed implementation specifications for each layer
2. **Part 3:** Migration plan from current monolithic to modular
3. **Part 4:** Testing strategy and validation
4. **Part 5:** Integration with Cursor Agent

---

## 📝 8. Key Design Decisions / قرارات التصميم الرئيسية

### 8.1 Why 12 Layers?

**Reasoning:**
- **Separation of Concerns:** Each layer has one clear responsibility
- **Maintainability:** Easy to update one layer without affecting others
- **Testability:** Each layer can be tested independently
- **Scalability:** Easy to add new capabilities without breaking existing ones
- **Clarity:** Clear boundaries make the system understandable

### 8.2 Why Modular Files Instead of Monolithic?

**Current Problem:**
- 3051 lines in one file
- Hard to navigate
- Hard to maintain
- Hard to extend

**Solution:**
- Split into logical modules (one per layer)
- Each module < 500 lines
- Clear interfaces between modules
- Easy to find and fix issues

### 8.3 Why Single Active Report?

**Problem:**
- Report explosion (hundreds of files)
- Confusion about which is latest
- Wasted disk space
- Hard to track progress

**Solution:**
- One `active-report.json` that overwrites
- Old reports → ToBeRemoved/ automatically
- Clear, single source of truth

### 8.4 Why Tree Governance Integration?

**Requirement:**
- DEC-REPO-TREE-APPROVAL-2025-12-06 is mandatory
- STRUCT_REPO_TREE_TARGET.json is SSoT
- Must enforce approved structure

**Solution:**
- Tree validator in Layer 1
- All file operations check tree first
- Automatic rejection of invalid paths

---

## 🔒 9. Safety & Enforcement Rules / قواعد الأمان والإنفاذ

### 9.1 Orchestrator Activation Enforcement

**Rule:** No operation can proceed if `orchestrator_active = false`

**Implementation:**
- Check at startup (Layer 12)
- Heartbeat during execution
- Block any agent operation outside orchestrator

### 9.2 Tree Structure Enforcement

**Rule:** All files must comply with DEC-REPO-TREE-APPROVAL

**Implementation:**
- Validate every file operation against STRUCT_REPO_TREE_TARGET.json
- Reject invalid paths
- Suggest correct paths

### 9.3 Report Lifecycle Enforcement

**Rule:** Only one active report, old reports → ToBeRemoved/

**Implementation:**
- Overwrite active-report.json (never create new)
- Periodic purge of old reports
- Ignore ToBeRemoved/ in all analyses

### 9.4 Naming & Versioning Enforcement

**Rule:** Unified naming schema, no duplicates, proper versioning

**Implementation:**
- NAME_INDEX.json tracks all canonical files
- Check before creating new files
- Suggest update instead of duplicate

### 9.5 Dependency Unification Enforcement

**Rule:** No conflicting versions of core libraries

**Implementation:**
- DEPENDENCY_MAP.json tracks all versions
- Block Apply if conflicts detected
- Require unification before proceeding

---

## 📊 10. Metrics & Success Indicators / المقاييس ومؤشرات النجاح

### 10.1 Technical Metrics

- **Code Organization:**
  - Files per layer: < 5
  - Lines per file: < 500
  - Functions per file: < 20

- **Performance:**
  - Full analysis time: < 5 minutes
  - Report generation: < 30 seconds
  - Progress update: < 10 seconds

- **Quality:**
  - Zero report explosion (1 active report only)
  - 100% tree compliance
  - 100% SSoT coverage

### 10.2 Operational Metrics

- **User Experience:**
  - Clear decision panels (4 options always)
  - Next-step guidance (always available)
  - Terminal commands (always provided)

- **Safety:**
  - Zero unauthorized operations
  - 100% approval rate for Apply
  - Zero data loss incidents

---

## 🎯 11. Implementation Priority / أولوية التنفيذ

### Phase 1: Foundation (Week 1)
1. Create directory structure
2. Split current file into Layer 0-1 (core)
3. Implement activation enforcement (Layer 12)
4. Implement tree governance (Layer 1)

### Phase 2: Analysis & SSoT (Week 2)
5. Implement Layer 2 (SSoT)
6. Implement Layer 5 (Analysis)
7. Implement Layer 8 (Reports - unified)

### Phase 3: Business Logic & UI/UX (Week 3)
8. Implement Layer 6 (BLOL)
9. Implement Layer 7 (UI/UX)
10. Implement Layer 9 (Progress)

### Phase 4: Naming, Dependencies, Decisions (Week 4)
11. Implement Layer 3 (Naming)
12. Implement Layer 4 (Dependencies)
13. Implement Layer 10 (Decisions)
14. Implement Layer 11 (Guards)

### Phase 5: Integration & Testing (Week 5)
15. Full integration testing
16. Cursor Agent integration
17. Documentation
18. Final approval

---

## ✅ 12. Approval Checklist / قائمة الموافقة

Before proceeding to Part 2, please confirm:

- [ ] **Architecture approved:** 12-layer design is acceptable
- [ ] **Directory layout approved:** Proposed structure is acceptable
- [ ] **Lifecycle approved:** Basic lifecycle flow is correct
- [ ] **Layer separation approved:** Modular approach is preferred
- [ ] **Priority order approved:** Implementation phases are acceptable

**Any modifications needed?**
- Specify which layers need adjustment
- Specify which components need different design
- Specify any additional requirements

---

**End of Part 1**

**Next:** Part 2 will cover detailed implementation specifications for each layer

**Status:** Awaiting approval to proceed with Part 2

