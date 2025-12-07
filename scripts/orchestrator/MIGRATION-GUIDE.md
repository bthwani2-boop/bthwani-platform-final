# Orchestrator Migration Guide
# دليل Migration للأوركسترا

**تاريخ الإنشاء:** 2025-12-07  
**Created:** 2025-12-07

---

## 📋 Overview / نظرة عامة

This guide explains how to migrate from the legacy monolithic `repo-orchestrator.ps1` to the new modular `universal-agent-orchestrator.ps1`.

---

## 🚀 Quick Start / البدء السريع

### New Modular Orchestrator (Recommended)

```powershell
# Full analysis
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "full-analysis" -Mode "analyze"

# Business Logic Graph
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "business-logic-graph" -Mode "analyze"

# Apply with plan
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "apply-plan" -Mode "apply" -PlanPath "<path>"
```

### Legacy Orchestrator (Still Supported)

```powershell
# Full analysis
pwsh scripts/repo-orchestrator.ps1 -Task "full-analysis" -Mode "analyze"

# Apply with plan
pwsh scripts/repo-orchestrator.ps1 -Task "apply-plan" -Mode "apply" -PlanPath "<path>"
```

---

## 📊 Feature Comparison / مقارنة الميزات

| Feature | Legacy (`repo-orchestrator.ps1`) | New (`universal-agent-orchestrator.ps1`) |
|---------|----------------------------------|-------------------------------------------|
| Architecture | Monolithic (3051 lines) | Modular (12 layers) |
| Report System | Multiple reports | Single active-report.json |
| Progress Tracking | Basic | Advanced with next-step calculation |
| Decision Panel | Not available | Full 4-option panel |
| Activation Indicator | Not available | Full activation system |
| Tree Governance | Basic | Full DEC-REPO-TREE-APPROVAL |
| Naming Enforcement | Basic | Full NAME_INDEX system |
| Dependency Unification | Basic | Full DEPENDENCY_MAP system |

---

## 🔄 Migration Steps / خطوات Migration

### Step 1: Test New Orchestrator

```powershell
# Test activation
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "bootstrap" -Mode "analyze"

# Test full analysis
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "full-analysis" -Mode "analyze"

# Review active report
cat registry/orchestrator-reports/active-report.json | ConvertFrom-Json | ConvertTo-Json -Depth 10
```

### Step 2: Compare Results

Compare outputs from both orchestrators to ensure parity.

### Step 3: Update References

Update any scripts or documentation that reference `repo-orchestrator.ps1` to use `universal-agent-orchestrator.ps1`.

### Step 4: Archive Legacy File

Once verified, move `repo-orchestrator.ps1` to `legacy/scripts/repo-orchestrator.ps1`.

---

## ✅ Benefits of New Orchestrator / فوائد الأوركسترا الجديد

1. **Modular Architecture**: Easy to maintain and extend
2. **Unified Reports**: No report explosion, single active-report.json
3. **Progress Tracking**: Clear next-step guidance
4. **Human Decision Panel**: Clear 4-option interface
5. **Activation Indicator**: Always know if orchestrator is active
6. **Full Tree Governance**: Complete DEC-REPO-TREE-APPROVAL enforcement
7. **Naming Enforcement**: Complete NAME_INDEX system
8. **Dependency Unification**: Complete DEPENDENCY_MAP system

---

## 📝 Notes

- Both orchestrators can coexist during migration
- Legacy file remains functional until migration is complete
- All new features are in the modular orchestrator
- Legacy file has been updated with references to new orchestrator

---

**Last Updated:** 2025-12-07

