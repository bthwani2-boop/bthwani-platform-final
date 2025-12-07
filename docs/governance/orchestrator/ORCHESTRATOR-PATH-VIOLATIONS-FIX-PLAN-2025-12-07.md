# Orchestrator Path Violations - Fix Plan

## 📊 Current Status

**Validation Date**: 2025-12-07  
**Violations Found**: 112+ violations  
**Status**: ⚠️ **NON-COMPLIANT**

## 🔍 Root Cause

Files in `registry/` directory that should be in `registry/orchestrator/`:
- `registry/orchestrator-state.json` → `registry/orchestrator/orchestrator-state.json`
- `registry/orchestrator-heartbeat.json` → `registry/orchestrator/orchestrator-heartbeat.json`
- `registry/orchestrator-*` directories → `registry/orchestrator/*/`

## ✅ Fix Strategy

### Phase 1: Move Registry Files (High Priority)

**Files to Move**:
1. `registry/orchestrator-state.json` → `registry/orchestrator/orchestrator-state.json`
2. `registry/orchestrator-heartbeat.json` → `registry/orchestrator/orchestrator-heartbeat.json`
3. `registry/orchestrator-sessions/` → `registry/orchestrator/sessions/`
4. `registry/orchestrator-reports/` → `registry/orchestrator/reports/`
5. `registry/orchestrator-plans/` → `registry/orchestrator/plans/`
6. `registry/orchestrator-logs/` → `registry/orchestrator/logs/`
7. `registry/orchestrator-approvals/` → `registry/orchestrator/approvals/`
8. `registry/orchestrator-audit/` → `registry/orchestrator/audit/`
9. `registry/orchestrator-notifications/` → `registry/orchestrator/notifications/`
10. `registry/orchestrator-cache/` → `registry/orchestrator/cache/`

### Phase 2: Update References

**Files to Update**:
- `scripts/orchestrator/universal-agent-orchestrator.ps1`
- `scripts/orchestrator/core/health-checker.ps1`
- `scripts/orchestrator/orc-health.ps1`
- `scripts/orchestrator/activate-orchestrator.ps1`
- All other scripts that reference `registry/orchestrator-*`

### Phase 3: Verify

- Run validation: `pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "validate-orchestrator-paths" -Mode "analyze"`
- Check health: `ORC`
- Verify all systems operational

## 🚀 Execution Plan

### Step 1: Create Target Directory

```powershell
New-Item -ItemType Directory -Path "registry/orchestrator" -Force
```

### Step 2: Move Files (Using Orchestrator)

Create a plan file and apply using orchestrator to ensure proper tracking.

### Step 3: Update Code References

Use find-replace to update all references from:
- `registry/orchestrator-state.json` → `registry/orchestrator/orchestrator-state.json`
- `registry/orchestrator-*` → `registry/orchestrator/*`

## ⚠️ Important Notes

1. **Backup First**: Create backup before moving files
2. **Update Code**: All code references must be updated
3. **Test Thoroughly**: Verify all systems work after move
4. **Update Documentation**: Update all docs with new paths

---

**Status**: 📋 **PLAN READY**  
**Next Step**: Execute fix plan with orchestrator

