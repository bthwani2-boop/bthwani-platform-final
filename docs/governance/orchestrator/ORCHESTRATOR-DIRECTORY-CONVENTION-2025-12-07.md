# Orchestrator Directory Convention - 2025-12-07

## 🎯 Mandatory Invariant

**All orchestrator-related files MUST be inside folders named exactly `orchestrator/`**

This is a **strict, non-negotiable rule** that applies to:
- Current orchestrator files
- Future orchestrator files
- Any file or logic related to orchestrator functionality
- At any level within the repository

---

## 📋 Directory Structure Rules

### Root Level

**Allowed paths**:
- ✅ `scripts/orchestrator/*`
- ✅ `registry/orchestrator/*`

**Examples**:
```
scripts/orchestrator/
├── universal-agent-orchestrator.ps1
├── orc-health.ps1
├── core/
├── ssot/
├── analysis/
└── ...

registry/orchestrator/
├── orchestrator-state.json
├── orchestrator-heartbeat.json
├── orchestrator-sessions/
├── orchestrator-reports/
└── ...
```

### Service Level

**Pattern**: `services/<service-name>/orchestrator/*`

**Examples**:
```
services/dsh/orchestrator/
├── service-orchestrator.ps1
├── service-config.json
└── ...

services/esf/orchestrator/
├── service-orchestrator.ps1
└── ...

services/wlt/orchestrator/
└── ...
```

### Application Level

**Pattern**: `apps/<app-name>/orchestrator/*`

**Examples**:
```
apps/app-user/orchestrator/
├── app-orchestrator.ps1
└── ...

apps/app-partner/orchestrator/
└── ...
```

### Dashboard Level

**Pattern**: `web/dashboards/orchestrator/*` or `web/<surface>/orchestrator/*`

**Examples**:
```
web/dashboards/orchestrator/
├── dashboard-orchestrator.ps1
└── ...

web/website/orchestrator/
└── ...
```

---

## 🚫 Prohibited Locations

**The following are STRICTLY FORBIDDEN**:

- ❌ `scripts/orchestrator-*.ps1` (outside orchestrator folder)
- ❌ `scripts/orc-*.ps1` (outside orchestrator folder)
- ❌ `registry/orchestrator-*.json` (outside orchestrator folder)
- ❌ `services/*/orchestrator-*.ps1` (outside orchestrator folder)
- ❌ Any orchestrator file at root level
- ❌ Any orchestrator file in non-orchestrator folders

---

## 🔍 Detection Rules

### File Name Patterns

Files matching these patterns are considered orchestrator-related:
- `*orchestrator*`
- `*orchestra*`
- `*orc*` (if not a log/json/md file)

### Exceptions

The following are **NOT** considered orchestrator files:
- `*.json` files (unless explicitly orchestrator configs)
- `*.log` files
- `*.md` documentation files
- `README`, `LICENSE`, `CHANGELOG` files

---

## 🛡️ Enforcement

### Automatic Validation

The orchestrator includes automatic validation:

1. **Path Validator**: `scripts/orchestrator/core/orchestrator-path-validator.ps1`
   - Scans repository for orchestrator-related files
   - Reports violations
   - Suggests correct paths

2. **Path Guard**: `scripts/orchestrator/guards/orchestrator-path-guard.ps1`
   - Blocks creation of orchestrator files outside `/orchestrator/`
   - Prevents moving files to invalid locations
   - Enforces convention during Apply operations

3. **Health Check**: Integrated into `ORC` command
   - Checks path convention compliance
   - Reports violations in health status

### Manual Validation

Run validation task:

```powershell
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "validate-orchestrator-paths" -Mode "analyze"
```

Or use ORC command:

```powershell
ORC
```

---

## 📊 Validation Report

The validation report includes:

- **Compliance Status**: `isCompliant` (true/false)
- **Violations Count**: Number of files violating convention
- **Violations List**: Detailed list with:
  - File path
  - Reason for violation
  - Recommended correct path

### Example Report

```json
{
  "isCompliant": false,
  "violationsCount": 2,
  "violations": [
    {
      "file": "scripts/orc-helper.ps1",
      "reason": "Orchestrator-related file outside /orchestrator/ folder",
      "recommendedPath": "scripts/orchestrator/orc-helper.ps1"
    }
  ]
}
```

---

## 🔧 Fixing Violations

### Step 1: Identify Violations

```powershell
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "validate-orchestrator-paths" -Mode "analyze"
```

### Step 2: Move Files

Use the recommended paths from the validation report:

```powershell
# Example
Move-Item "scripts/orc-helper.ps1" "scripts/orchestrator/orc-helper.ps1"
```

### Step 3: Update References

Update any imports or references to moved files:

```powershell
# Before
. "scripts/orc-helper.ps1"

# After
. "scripts/orchestrator/orc-helper.ps1"
```

### Step 4: Verify

```powershell
ORC
# Should show: [OK] Path convention: All orchestrator files in /orchestrator/ folders
```

---

## ✅ Benefits

### 1. Organization
- All orchestrator code in one predictable location pattern
- Easy to find and manage
- Clear separation of concerns

### 2. Safety
- Prevents accidental creation of orchestrator files in wrong locations
- Easy to identify and remove orchestrator-related code
- Reduces confusion and errors

### 3. Scalability
- Works at any repository level (root, service, app, dashboard)
- Consistent pattern across all projects
- Easy to extend to new services/apps

### 4. Maintenance
- Simple search pattern: `**/orchestrator/**`
- Easy to audit and review
- Clear ownership and boundaries

---

## 📝 Examples

### ✅ Correct Structure

```
scripts/orchestrator/
├── universal-agent-orchestrator.ps1
├── orc-health.ps1
├── core/
│   ├── orchestrator-path-validator.ps1
│   └── ...
├── guards/
│   ├── orchestrator-path-guard.ps1
│   └── ...
└── ...

services/dsh/orchestrator/
├── service-orchestrator.ps1
└── config.json

apps/app-user/orchestrator/
└── app-orchestrator.ps1
```

### ❌ Incorrect Structure

```
scripts/
├── orchestrator-main.ps1  ❌ Should be in scripts/orchestrator/
└── orc-helper.ps1          ❌ Should be in scripts/orchestrator/

registry/
└── orchestrator-state.json ❌ Should be in registry/orchestrator/

services/dsh/
└── dsh-orchestrator.ps1    ❌ Should be in services/dsh/orchestrator/
```

---

## 🚨 Enforcement During Apply

When running Apply operations, the orchestrator path guard will:

1. **Check every create-file operation**:
   - If file name suggests orchestrator content
   - Verify target path is in `/orchestrator/` folder
   - Block if violation detected

2. **Check every move-file operation**:
   - If target file name suggests orchestrator content
   - Verify target path is in `/orchestrator/` folder
   - Block if violation detected

3. **Provide clear error messages**:
   - Explain the violation
   - Suggest correct path
   - Block operation until fixed

---

## 📚 Related Documents

- **[ORCHESTRATOR-HEALTH-CHECK-PROTOCOL-2025-12-07.md](./ORCHESTRATOR-HEALTH-CHECK-PROTOCOL-2025-12-07.md)** - Health check includes path convention validation
- **[ORCHESTRATOR-ACTIVATION-CHARTER-2025-12-07.md](./ORCHESTRATOR-ACTIVATION-CHARTER-2025-12-07.md)** - Activation protocol

---

## ✅ Compliance Checklist

- [ ] All orchestrator files in `/orchestrator/` folders
- [ ] No orchestrator files at root level (except in `scripts/orchestrator/`)
- [ ] Service-level orchestrators in `services/*/orchestrator/`
- [ ] App-level orchestrators in `apps/*/orchestrator/`
- [ ] Dashboard orchestrators in `web/*/orchestrator/`
- [ ] Path validation passes (`ORC` shows OK)
- [ ] No violations in validation report

---

**Convention Version**: 1.0  
**Last Updated**: 2025-12-07  
**Status**: ✅ **MANDATORY - ENFORCED**

