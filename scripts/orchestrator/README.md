# Universal Agent Orchestrator - Modular Architecture

**Orchestrator Charter v1.0 – UNIVERSAL AI DEV-AGENT ORCHESTRATOR**

This directory contains the modular implementation of the orchestrator, organized into 12 layers as per the architecture design.

## Directory Structure

```
scripts/orchestrator/
├─ core/              # Layer 0-1: Governance, Config, Tree Validation
├─ ssot/              # Layer 2: SSoT & Master Artifacts
├─ naming/            # Layer 3: Naming, Versioning & Lifecycle
├─ dependencies/      # Layer 4: Dependencies & Versions
├─ analysis/       # Layer 5: Analysis Engine
├─ blol/             # Layer 6: Business Logic Orchestration
├─ uiux/             # Layer 7: UI/UX Orchestration
├─ reports/          # Layer 8: Reports & Unified Lifecycle
├─ progress/         # Layer 9: Progress & Roadmap
├─ decisions/        # Layer 10: Human Decision Panel
├─ guards/           # Layer 11: Guards (Path, Git, Terminal)
└─ enforcement/      # Layer 12: Enforcement & Activation
```

## Main Entry Point

**File:** `universal-agent-orchestrator.ps1` (to be created in Phase 4)

**Usage:**
```powershell
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "<task>" -Mode "analyze"
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "<task>" -Mode "apply" -PlanPath "<path>"
```

## Migration Status

- ✅ **Phase 1:** Directory structure created, Layer 0-1 extracted
- ⏳ **Phase 2:** Layers 2-5 (in progress)
- ⏳ **Phase 3:** Layers 6-9 (pending)
- ⏳ **Phase 4:** Layers 10-12 + Main entry point (pending)
- ⏳ **Phase 5:** Migration cleanup (pending)

## Architecture Documents

See `docs/governance/ORCHESTRATOR-ARCHITECTURE-PART*.md` for complete design specifications.

## Current Implementation

### Layer 0: Governance & Safety Foundation
- ✅ `core/governance.ps1` - Core governance rules
- ✅ `core/approval-gates.ps1` - Human approval system

### Layer 1: Config & Repo Layout
- ✅ `core/config-loader.ps1` - Config loader
- ✅ `core/tree-validator.ps1` - Tree structure validator

### Shared Utilities
- ✅ `core/logging.ps1` - Logging functions
- ✅ `core/git-helpers.ps1` - Git & snapshot helpers

## Next Steps

1. Extract Layer 2 (SSoT) from current `repo-orchestrator.ps1`
2. Extract Layer 3 (Naming) 
3. Extract Layer 4 (Dependencies)
4. Extract Layer 5 (Analysis)
5. Continue with remaining layers

