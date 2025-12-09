# ORC Command - Complete Usage Guide

## Overview

`ORC` is the **Universal Orchestrator Status & Pulse Monitor**. It is the **single command** for all orchestrator operations.

> **Note:** The Orchestrator is **Always-On** (Governance & Guards are always active).  
> `ORC` is a **Read-Only Status Console** by default, not an activation command.

---

## Quick Setup

If `ORC` command is not available or parameters are missing:

```powershell
# 1. Update PowerShell profile with latest ORC function
pwsh scripts/orchestrator/update-orc-profile.ps1

# 2. Reload your profile
. $PROFILE

# Or use the reload script
pwsh scripts/orchestrator/reload-orc-profile.ps1
```

---

## Available Commands

### 1. `ORC` - Status & Pulse Monitor (Read-Only)

**Purpose:** Display current orchestrator status and pulse view for all components.

**Usage:**
```powershell
ORC
```

**What it shows:**
- Executive Summary (total components, active/idle/error counts and percentages)
- Pulse view for all orchestrator layers:
  - Core components
  - Mode & Strategy
  - SSoT (Single Source of Truth)
  - Naming, Dependencies, Analysis
  - Business Logic, UI/UX, Reports
  - Progress, Decisions, Guards
  - Enforcement, Hooks, Monitoring
- Component status (ACTIVE, IDLE, ERROR, NEVER_RUN)
- Last run time and results for each component
- Overall health percentage

**Example Output:**
```
══════════════════════════════════════════════
 UNIVERSAL ORCHESTRATOR PULSE MONITOR  (orc)
══════════════════════════════════════════════
Time   : 2025-12-09T03:43:35+03:00
Session: ORCH-SESSION-20251209-015047-7ffa29ae
Mode   : ANALYZE ONLY
Status : ♥ STABLE
══════════════════════════════════════════════

[EXECUTIVE SUMMARY]
══════════════════════════════════════════════
Total Components    : 66

Component Status:
  ♥ ACTIVE          : 14 (21.2%)
  ◯ IDLE            : 0 (0%)
  ! ERROR           : 0 (0%)
  ? NEVER_RUN       : 52 (78.8%)

Overall Health      : 21.2% active/enforced
...
```

---

### 2. `ORC -FullAnalysis` - Status + Full Analysis Suggestion

**Purpose:** Display status AND suggest how to run a complete deep analysis cycle.

**Usage:**
```powershell
ORC -FullAnalysis
```

**What it does:**
1. Shows the normal Pulse View (same as `ORC`)
2. Displays a suggestion section with:
   - Command to run full-analysis task directly
   - Alternative: Use `ORC -Reactivate` for complete refresh
   - List of what will be executed (guards, rules, analysis, reports)

**Example Output:**
```
[Pulse View...]

══════════════════════════════════════════════
 FULL ANALYSIS TASK SUGGESTION
══════════════════════════════════════════════

To run a complete deep analysis cycle:
  pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "full-analysis" -Mode "analyze"

Or use reactivation mode for complete refresh:
  ORC -Reactivate

This will:
  • Run Global Guards (Rule G.1)
  • Run Mode Selection & CHAOTIC Profiles (Rule 0 / G.2)
  • Run Self-Healing Pre-Check
  • Run Full-Root Deep Analysis
  • Run Layer-by-Layer Analysis
  • Generate Script Pack + Active Report + Next Step
  • Run Reliability / Anti-Skip / Executive Summary

No Git operations will be performed automatically.
```

---

### 3. `ORC -Reactivate` - Full Orchestrator Reactivation

**Purpose:** Perform a **complete orchestrator reactivation** with **digital honesty**.

**Usage:**
```powershell
ORC -Reactivate
```

**What it does:**
1. **Prompts for confirmation** (y/N)
2. Runs **complete orchestrator cycle** in **ANALYZE ONLY** mode:
   - Executes ALL guards, rules, and components
   - Runs Rule 0 (Repo State Assessment & Mode Selection)
   - Runs Full-Root Deep Analysis + SSoT Validation
   - Runs Reverse Analysis to discover orchestrator issues
   - Updates Heartbeat and health indicators with **REAL results**
   - Generates Script Pack + Active Report + Next Step
3. **Digital Honesty:**
   - Components that actually run → **ACTIVE** with real results
   - Components waiting for events → **READY/IDLE** with explicit reason
   - Components with errors → **DEGRADED/ERROR** with accurate description
4. **No code modifications** - Only state/report files in `registry/orchestrator` are updated
5. **No Git operations** - No automatic commits, pushes, or branch creation
6. Displays updated Pulse View after completion

**Example Flow:**
```
══════════════════════════════════════════════
 ORCHESTRATOR REACTIVATION MODE
══════════════════════════════════════════════

This will perform a complete orchestrator reactivation:
  • Run ALL guards, rules, and components (ANALYZE ONLY)
  • Execute Rule 0 (Repo State Assessment & Mode Selection)
  • Run Full-Root Deep Analysis + SSoT Validation
  • Run Reverse Analysis to discover orchestrator issues
  • Update Heartbeat and health indicators with REAL results
  • Generate Script Pack + Active Report + Next Step

Digital Honesty:
  • Components that actually run → ACTIVE with real results
  • Components waiting for events → READY/IDLE with explicit reason
  • Components with errors → DEGRADED/ERROR with accurate description

No code modifications allowed. Only state/report files in registry/orchestrator will be updated.

Continue with reactivation? (y/N): y

Starting orchestrator reactivation...

[... orchestrator execution ...]

══════════════════════════════════════════════
 REACTIVATION COMPLETED
══════════════════════════════════════════════

All orchestrator components have been reactivated.
Pulse data updated with real execution results.

Displaying updated pulse view...

[Updated Pulse View...]
```

---

## Summary Table

| Command | Purpose | Mode | Git Operations |
|---------|---------|------|----------------|
| `ORC` | Status & Pulse View (Read-Only) | Read-Only | None |
| `ORC -FullAnalysis` | Status + Full Analysis Suggestion | Read-Only | None |
| `ORC -Reactivate` | Full Orchestrator Reactivation | ANALYZE ONLY | None |

---

## Troubleshooting

### Problem: `ORC: A parameter cannot be found that matches parameter name 'Reactivate'`

**Solution:**
```powershell
# 1. Update profile
pwsh scripts/orchestrator/update-orc-profile.ps1

# 2. Reload profile
. $PROFILE

# Or remove old function and reload
Remove-Item Function:ORC -ErrorAction SilentlyContinue
. $PROFILE
```

### Problem: `ORC function not found`

**Solution:**
```powershell
# Run setup script
pwsh scripts/orchestrator/setup-orc-command.ps1

# Then reload
. $PROFILE
```

### Problem: Old ORC function still loaded

**Solution:**
```powershell
# Remove old function
Remove-Item Function:ORC -ErrorAction SilentlyContinue

# Reload profile
. $PROFILE

# Or restart terminal
```

---

## Best Practices

1. **Check Status First:** Always run `ORC` first to see current state
2. **Use Reactivate When Needed:** If you see stale data or many NEVER_RUN components, use `ORC -Reactivate`
3. **Digital Honesty:** The Pulse View always shows the **true state** - even if it's STALE or NEVER_RUN
4. **No Auto-Operations:** All commands are **ANALYZE ONLY** - no automatic Git operations or code modifications

---

## Architecture Notes

- **Orchestrator is Always-On:** Governance & Guards are always active
- **ORC is Read-Only by Default:** It displays state, doesn't activate
- **Reactivate is Explicit:** Requires human confirmation and runs full cycle
- **Auto-Discovery:** New components are automatically discovered and appear in Pulse View
- **Single Source of Truth:** Pulse data stored in `registry/orchestrator/orc-pulse.json`

---

## Related Files

- `scripts/orchestrator/universal-agent-orchestrator.ps1` - Main orchestrator
- `scripts/orchestrator/monitoring/orc-pulse.ps1` - Pulse system implementation
- `scripts/orchestrator/setup-orc-command.ps1` - Initial setup
- `scripts/orchestrator/update-orc-profile.ps1` - Update profile with ORC function
- `scripts/orchestrator/reload-orc-profile.ps1` - Reload profile helper
- `registry/orchestrator/orc-pulse.json` - Pulse state file
