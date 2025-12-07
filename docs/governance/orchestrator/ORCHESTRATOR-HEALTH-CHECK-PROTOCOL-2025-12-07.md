# Orchestrator Health Check Protocol - 2025-12-07

## 🎯 Purpose

This protocol defines how to check orchestrator health quickly and consistently, both for humans (via terminal command `ORC`) and for AI agents (via automated checks).

---

## 📋 Quick Reference

### For Humans: Terminal Command

```powershell
ORC
```

**Output Examples**:
- ✅ `ORCHESTRATOR HEALTH: OK (ACTIVE)` - All systems operational
- ⚠️ `ORCHESTRATOR HEALTH: DEGRADED` - Some issues, review warnings
- ❌ `ORCHESTRATOR HEALTH: BROKEN` - Do not run operations

**Exit Codes**:
- `0` = OK
- `2` = DEGRADED
- `3` = BROKEN

### For AI Agents: Health Check Protocol

**Before any wide, structural, or multi-file operation**, agents MUST:

1. **Check orchestrator health** using one of:
   - Prefer: Run `ORC` command in terminal
   - Fallback: Read `registry/orchestrator-state.json` and `registry/orchestrator-heartbeat.json`

2. **Never assume orchestrator is ACTIVE** without checking

3. **At the end of EVERY response**, add a one-line footer:
   ```
   [ORCHESTRATOR] health=<OK|DEGRADED|BROKEN> source=<ORC|manual-json>
   ```

---

## 🔍 Health Levels

### OK (Active)
- ✅ All required files exist
- ✅ `orchestrator_active = true` in state file
- ✅ Heartbeat age < 30 minutes
- ✅ All systems operational

**Action**: Safe to proceed with operations

### DEGRADED
- ⚠️ State is ACTIVE but heartbeat is stale (30-60 minutes)
- ⚠️ Some files missing but core functionality available
- ⚠️ Minor inconsistencies detected

**Action**: Review warnings, proceed with caution

### BROKEN
- ❌ `orchestrator_active = false` or missing
- ❌ Required files missing
- ❌ Heartbeat very stale (> 60 minutes) or missing
- ❌ Critical errors detected

**Action**: **DO NOT run wide operations**. Run activation first.

---

## 🛠️ Setup Instructions

### 1. Install ORC Command

Run from repository root:

```powershell
pwsh scripts/orchestrator/setup-orc-command.ps1
```

This will:
- Add `ORC` function to your PowerShell profile
- Make `ORC` available in all PowerShell sessions

### 2. Test ORC Command

After setup, close and reopen terminal, then:

```powershell
ORC
```

Or test immediately:

```powershell
. $PROFILE
ORC
```

### 3. Manual Health Check (if ORC not available)

```powershell
# Check state
cat registry/orchestrator-state.json | ConvertFrom-Json | Select-Object orchestrator_active, last_activated_at

# Check heartbeat
cat registry/orchestrator-heartbeat.json | ConvertFrom-Json | Select-Object last_heartbeat, status
```

---

## 🤖 Agent Protocol

### Health Check Policy

**Before any wide, structural, or multi-file operation**, you MUST:

1. **Prefer ORC command**:
   ```powershell
   ORC
   ```
   - If ORC returns exit code 0 → health = OK
   - If ORC returns exit code 2 → health = DEGRADED
   - If ORC returns exit code 3 → health = BROKEN

2. **Fallback to manual check** (if ORC not available):
   - Read `registry/orchestrator-state.json`
   - Read `registry/orchestrator-heartbeat.json`
   - Determine health based on:
     - `orchestrator_active == true` → OK (if heartbeat < 30 min)
     - `orchestrator_active == false` → BROKEN
     - Heartbeat > 60 minutes → DEGRADED or BROKEN

3. **Never assume orchestrator is ACTIVE** without checking

### Response Footer

**At the end of EVERY response**, add:

```
[ORCHESTRATOR] health=<OK|DEGRADED|BROKEN> source=<ORC|manual-json>
```

**Examples**:
- `[ORCHESTRATOR] health=OK source=ORC`
- `[ORCHESTRATOR] health=DEGRADED source=manual-json`
- `[ORCHESTRATOR] health=BROKEN source=ORC`

**Rules**:
- Do not claim `health=OK` unless state is ACTIVE and ORC reported OK
- Always specify the source (ORC or manual-json)
- Update footer if health changes during the response

---

## 📊 Health Check Details

### Files Checked

1. **Main Script**: `scripts/orchestrator/universal-agent-orchestrator.ps1`
2. **Command Simplifier**: `scripts/orchestrator/core/command-simplifier.ps1`
3. **State File**: `registry/orchestrator-state.json`
4. **Heartbeat File**: `registry/orchestrator-heartbeat.json`
5. **Activation Script**: `scripts/orchestrator/activate-orchestrator.ps1`

### State File Properties

- `orchestrator_active`: Boolean - Must be `true` for OK
- `last_activated_at`: Timestamp - Last activation time
- `protection_level`: String - Should be "strict"
- `approved_mode`: String - Current approved mode

### Heartbeat File Properties

- `last_heartbeat`: Timestamp - Last heartbeat time
- `status`: String - Should be "active"
- `session_id`: String - Current session ID

### Health Determination Logic

```powershell
if (allFilesExist AND stateActive AND heartbeatAge < 30min) {
    health = "OK"
} elseif (stateActive AND heartbeatAge < 60min) {
    health = "DEGRADED"
} elseif (NOT stateActive OR missingFiles) {
    health = "BROKEN"
} else {
    health = "DEGRADED"
}
```

---

## 🔧 Troubleshooting

### ORC Command Not Found

1. Run setup script:
   ```powershell
   pwsh scripts/orchestrator/setup-orc-command.ps1
   ```

2. Reload profile:
   ```powershell
   . $PROFILE
   ```

3. Verify function exists:
   ```powershell
   Get-Command ORC
   ```

### Health Shows BROKEN

1. Check if orchestrator is activated:
   ```powershell
   pwsh scripts/orchestrator/activate-orchestrator.ps1
   ```

2. Verify state file:
   ```powershell
   cat registry/orchestrator-state.json
   ```

3. Check heartbeat:
   ```powershell
   cat registry/orchestrator-heartbeat.json
   ```

### Health Shows DEGRADED

1. Review warnings in ORC output
2. Check heartbeat age (should be < 30 minutes)
3. Run orchestrator to update heartbeat:
   ```powershell
   pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "full-analysis" -Mode "analyze"
   ```

---

## 📝 Examples

### Example 1: OK Status

```powershell
PS> ORC

=== Orchestrator Health Check ===
RepoRoot: C:\Users\b\Documents\GitHub\bthwani-platform

=== Files Check ===
[OK] Main orchestrator script
[OK] Command simplifier
[OK] State file
[OK] Heartbeat file
[OK] Activation script

=== Status Check ===
=== Orchestrator Status ===
Status: ✅ ACTIVE
Last Activated: 12/07/2025 02:30:13
Last Session: ORCH-SESSION-20251207-023013-abc12345
Mode: analyze
Protection Level: strict
Heartbeat: ✅ Active (2.5 minutes ago)

[OK] Orchestrator is ACTIVE
[OK] Heartbeat age: 2.5 minutes ago

=== Summary ===
ORCHESTRATOR HEALTH: OK (ACTIVE)
  All systems operational
```

**Footer**: `[ORCHESTRATOR] health=OK source=ORC`

### Example 2: DEGRADED Status

```powershell
PS> ORC

=== Orchestrator Health Check ===
...

[WARNING] Heartbeat age: 45.2 minutes ago (stale)

=== Summary ===
ORCHESTRATOR HEALTH: DEGRADED
  Please review warnings above
  Some features may not work correctly
```

**Footer**: `[ORCHESTRATOR] health=DEGRADED source=ORC`

### Example 3: BROKEN Status

```powershell
PS> ORC

=== Orchestrator Health Check ===
...

[MISSING] State file
[MISSING] Heartbeat file

=== Summary ===
ORCHESTRATOR HEALTH: BROKEN
  DO NOT run wide operations
  Run activation: pwsh scripts/orchestrator/activate-orchestrator.ps1
```

**Footer**: `[ORCHESTRATOR] health=BROKEN source=ORC`

---

## ✅ Verification

### Test Health Check

```powershell
# Run ORC
ORC

# Check exit code
echo $LASTEXITCODE
# Should be: 0 (OK), 2 (DEGRADED), or 3 (BROKEN)
```

### Verify Agent Protocol

Agents should:
1. ✅ Run ORC before wide operations
2. ✅ Include health footer in every response
3. ✅ Never assume orchestrator is active without checking
4. ✅ Use correct health status (OK/DEGRADED/BROKEN)
5. ✅ Specify source (ORC or manual-json)

---

## 📚 Related Documents

- **[ORCHESTRATOR-ACTIVATION-COMPLETE-2025-12-07.md](./ORCHESTRATOR-ACTIVATION-COMPLETE-2025-12-07.md)** - Activation details
- **[ORCHESTRATOR-ACTIVATION-CHARTER-2025-12-07.md](./ORCHESTRATOR-ACTIVATION-CHARTER-2025-12-07.md)** - Activation protocol

---

**Protocol Version**: 1.0  
**Last Updated**: 2025-12-07  
**Status**: ✅ **ACTIVE**

