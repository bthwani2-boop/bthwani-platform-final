# Orchestrator Reusability Guide
# دليل إعادة استخدام الأوركسترا

**تاريخ الإنشاء:** 2025-12-07  
**Created:** 2025-12-07  
**Status:** COMPLETE - Ready for Use

---

## 📋 Overview / نظرة عامة

This guide explains how to reuse the Universal AI Dev-Agent Orchestrator in other projects. The orchestrator is designed to be **generic and configuration-driven**, requiring minimal adaptation.

---

## 🚀 Quick Start / البدء السريع

### Step 1: Copy the Script

```powershell
# Copy the orchestrator to your project
Copy-Item scripts/repo-orchestrator.ps1 <your-project>/scripts/repo-orchestrator.ps1
```

### Step 2: Create Configuration

Create `config/orchestrator.global.json`:

```json
{
  "version": 1,
  "keyDirs": [
    "apps", "web", "services", "libs", "contracts",
    "scripts", "config", "docs", "registry"
  ],
  "protected": {
    "paths": [
      ".git",
      "security",
      "secrets",
      "config/STRUCT_REPO_TREE_TARGET.json"
    ]
  },
  "tree": {
    "structPath": "config/STRUCT_REPO_TREE_TARGET.json"
  },
  "ssot": {
    "canonicalFiles": [
      "contracts/master/Master_OpenAPI.yaml",
      "docs/ARCHITECTURE.md"
    ]
  }
}
```

### Step 3: Test

```powershell
# Test the orchestrator
pwsh scripts/repo-orchestrator.ps1 -Task "self-test" -Mode "analyze"
pwsh scripts/repo-orchestrator.ps1 -Task "orchestrator-health" -Mode "analyze"
```

---

## 📝 Configuration Guide / دليل التكوين

### keyDirs

List of directories to monitor and include in snapshots:

```json
"keyDirs": [
  "apps",           // Your applications
  "web",            // Web applications
  "services",       // Backend services
  "libs",           // Shared libraries
  "contracts",      // API contracts
  "scripts",        // Scripts
  "config",         // Configuration
  "docs"            // Documentation
]
```

### protected.paths

Paths that cannot be modified by Apply operations:

```json
"protected": {
  "paths": [
    ".git",                                    // Git directory
    "security",                                // Security files
    "secrets",                                 // Secrets
    "config/STRUCT_REPO_TREE_TARGET.json",    // Tree definition
    "registry/SSOT_INDEX.json"                 // SSoT index
  ]
}
```

### tree.structPath

Path to your repository tree structure definition:

```json
"tree": {
  "structPath": "config/STRUCT_REPO_TREE_TARGET.json"
}
```

### ssot.canonicalFiles

List of your Single Source of Truth files:

```json
"ssot": {
  "canonicalFiles": [
    "contracts/master/Master_OpenAPI.yaml",
    "contracts/ui/Master_SCREENS_CATALOG.csv",
    "docs/ARCHITECTURE.md"
  ]
}
```

---

## 🏗️ Tree Structure Definition / تعريف هيكل الشجرة

Create `config/STRUCT_REPO_TREE_TARGET.json`:

```json
{
  "version": "1.0",
  "approved_tree": {
    "structure": {
      "apps": {
        "subfolders": {
          "app-user": {},
          "app-partner": {}
        }
      },
      "services": {
        "subfolders": {
          "dsh": {},
          "amn": {}
        }
      },
      "contracts": {
        "subfolders": {
          "master": {},
          "ui": {},
          "trace": {}
        }
      }
    }
  }
}
```

---

## ✅ Implementation Checklist / قائمة التحقق

### Configuration
- [ ] Create `config/orchestrator.global.json`
- [ ] Define `keyDirs` (project-specific)
- [ ] Define `protected.paths` (critical paths)
- [ ] Define `ssot.canonicalFiles` (your SSoT files)
- [ ] Define `tree.structPath` (or use fallback)

### Tree Structure
- [ ] Create `config/STRUCT_REPO_TREE_TARGET.json` (optional)
- [ ] Define approved repository structure

### Registry
- [ ] Verify `registry/` directory exists (auto-created)
- [ ] Verify subdirectories are created

### SSoT Files
- [ ] Create/identify Master_OpenAPI.yaml (if applicable)
- [ ] Create/identify other canonical SSoT files

### Testing
- [ ] Run `self-test` task
- [ ] Run `orchestrator-health` task
- [ ] Run `show-config` task
- [ ] Verify all tasks work correctly

### Integration
- [ ] Integrate with CI/CD (if applicable)
- [ ] Document usage for team
- [ ] Set up monitoring (if applicable)

---

## 📚 Usage Examples / أمثلة الاستخدام

### Basic Analysis

```powershell
# Self-test
pwsh scripts/repo-orchestrator.ps1 -Task "self-test" -Mode "analyze"

# Show configuration
pwsh scripts/repo-orchestrator.ps1 -Task "show-config" -Mode "analyze"

# Full analysis
pwsh scripts/repo-orchestrator.ps1 -Task "deep-analysis" -Mode "analyze"

# Check tree structure
pwsh scripts/repo-orchestrator.ps1 -Task "check-tree" -Mode "analyze"
```

### SSoT Validation

```powershell
# Find SSoT gaps
pwsh scripts/repo-orchestrator.ps1 -Task "find-gaps" -Mode "analyze"

# Validate APIs
pwsh scripts/repo-orchestrator.ps1 -Task "validate-apis-from-openapi" -Mode "analyze"

# Validate SSoT index
pwsh scripts/repo-orchestrator.ps1 -Task "validate-ssot-index" -Mode "analyze"
```

### Apply Operations

```powershell
# Generate plan
pwsh scripts/repo-orchestrator.ps1 -Task "plan-tree-cleanup" -Mode "analyze"

# Apply plan (with approval)
pwsh scripts/repo-orchestrator.ps1 -Task "apply-plan" -Mode "apply" -PlanPath "<path>"

# Apply with DryRun
pwsh scripts/repo-orchestrator.ps1 -Task "apply-plan" -Mode "apply" -PlanPath "<path>" -DryRun
```

---

## 🔧 Customization / التخصيص

### Adding Custom Tasks

To add project-specific tasks:

1. Create a new function: `Invoke-TaskYourTask`
2. Add case to the main `switch` statement
3. Follow the same pattern as existing tasks
4. Document in your project's documentation

### Extending Layers

The orchestrator supports extension through:
- Configuration files (no code changes)
- Custom task implementations
- Custom validation logic

---

## 📊 Expected Outputs / المخرجات المتوقعة

### Reports

- `registry/orchestrator-reports/active-report.json` - Unified active report
- Task-specific reports in `registry/orchestrator-reports/`

### Plans

- `registry/orchestrator-plans/plan-*.json` - Execution plans

### Sessions

- `registry/orchestrator-sessions/session-*.json` - Session metadata
- `registry/orchestrator-logs/*.log` - Execution logs

### State

- `registry/orchestrator-state.json` - Orchestrator activation state
- `registry/orchestrator-progress.json` - Progress tracking
- `registry/PATH_INDEX.json` - Path index
- `registry/NAME_INDEX.json` - Name index
- `registry/DEPENDENCY_MAP.json` - Dependency map
- `registry/SSOT_INDEX.json` - SSoT index

---

## ⚠️ Important Notes / ملاحظات مهمة

1. **No Code Changes Required**: All customization is via JSON config
2. **Safe by Default**: All operations are non-destructive
3. **Human Approval Required**: All Apply operations require explicit approval
4. **Git Safety**: No git push, commit requires explicit flag
5. **Tree Compliance**: All file operations validated against tree structure

---

## 🆘 Troubleshooting / حل المشاكل

### Orchestrator Not Active

```powershell
# Check state
cat registry/orchestrator-state.json | ConvertFrom-Json

# Activate
pwsh scripts/repo-orchestrator.ps1 -Task "self-test" -Mode "analyze"
```

### Configuration Issues

```powershell
# Validate configuration
pwsh scripts/repo-orchestrator.ps1 -Task "validate-config" -Mode "analyze"

# Show current configuration
pwsh scripts/repo-orchestrator.ps1 -Task "show-config" -Mode "analyze"
```

### Health Check

```powershell
# Run health check
pwsh scripts/repo-orchestrator.ps1 -Task "orchestrator-health" -Mode "analyze"
```

---

## 📞 Support / الدعم

For issues or questions:
1. Review the header documentation in `repo-orchestrator.ps1`
2. Check architecture documents in `docs/governance/`
3. Run health check: `pwsh scripts/repo-orchestrator.ps1 -Task "orchestrator-health" -Mode "analyze"`

---

**Last Updated:** 2025-12-07

