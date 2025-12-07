# Orchestrator Self-Healing System - 2025-12-07

## 🎯 Overview

The Orchestrator now includes a comprehensive **Self-Healing System** that acts as a "Self-Correcting Doctor" for all orchestrator, agent, terminal, Git, and script operations.

## 🔄 Three-Layer Architecture

### Layer 1: Pre-Execution Self-Check

**Before any execution (apply) or wide operations**, the orchestrator automatically performs:

1. **Syntax Parse Check**
   - Analyzes syntax of all orchestrator scripts
   - Uses PowerShell's built-in parser
   - Reports any syntax errors

2. **ORC Health Check**
   - Runs full orchestrator health check
   - Verifies `health = OK`
   - Checks all required files and directories

3. **Dry-Run Validation** (if Plan provided)
   - Validates plan structure
   - Checks operation properties
   - Verifies orchestrator path convention compliance

4. **Path Convention Check**
   - Validates all orchestrator files are in `/orchestrator/` folders
   - Reports violations (warnings, not blocking)

5. **Required Files Check**
   - Verifies all critical files exist
   - Checks directory structure

### Layer 2: Auto-Repair Loop

**If errors are detected**, the orchestrator automatically:

1. **Degrades to Analyze-Only Mode**
   - Blocks all `apply` operations
   - Forces mode to `analyze` only
   - Prevents any repository changes

2. **Error Analysis & Diagnosis**
   - Analyzes each error
   - Identifies affected layer (script, command, integration, agent)
   - Categorizes error type

3. **Auto-Repair Attempts**
   - Attempts automatic fixes for common issues:
     - Missing directories → Creates them
     - Health issues → Attempts reactivation
     - Syntax errors → Logs for manual review
   - Re-runs checks after each repair attempt

4. **Iterative Repair**
   - Continues for up to 5 iterations (configurable)
   - Stops when all errors resolved or max iterations reached
   - Logs all repair attempts

### Layer 3: Safe Apply Gate

**No `apply` operations allowed unless**:

1. ✅ Pre-execution self-check passed (0 errors)
2. ✅ Orchestrator health = OK (documented in state/reports)
3. ✅ No syntax errors in orchestrator scripts
4. ✅ Auto-repair succeeded (if attempted)
5. ✅ All required files exist
6. ✅ Proper workflow: Analyze → Plan → Approve → Apply

**If gate fails**:
- Apply operations are **completely blocked**
- System provides clear failure report
- Manual intervention required
- System remains in stable state (no partial execution)

## 📋 Workflow

```
Start
  ↓
Pre-Execution Self-Check
  ↓
Errors Found? ──Yes──→ Auto-Repair Loop
  ↓ No                    ↓
Mode = apply? ──Yes──→ Safe Apply Gate
  ↓ No                    ↓
Continue              Pass? ──No──→ Block Apply + Report
  ↓ Yes                    ↓ Yes
Execute                Allow Apply
```

## 🛠️ Implementation Details

### Pre-Execution Self-Check

**Function**: `Invoke-PreExecutionSelfCheck`

**Checks**:
- Syntax validation via `Test-OrchestratorScriptsSyntax`
- Health check via `Invoke-OrcHealthCheck`
- Dry-run validation via `Test-PlanDryRun`
- Path convention via `Test-OrchestratorPathConvention`
- Required files via `Test-RequiredOrchestratorFiles`

**Output**: `checkResults` object with:
- `passed`: Boolean
- `errors`: Array of error messages
- `warnings`: Array of warnings
- `checks`: Detailed check results

### Auto-Repair Loop

**Function**: `Invoke-AutoRepairLoop`

**Parameters**:
- `MaxIterations`: Default 5
- `CheckResults`: Results from self-check

**Process**:
1. For each error, attempt repair via `Invoke-RepairError`
2. Re-run self-check after repairs
3. Continue until all errors resolved or max iterations reached
4. Log all iterations

**Repair Types**:
- **Missing Files**: Create directory structure (if safe)
- **Health Issues**: Attempt orchestrator reactivation
- **Syntax Errors**: Log for manual review (cannot auto-fix)

### Safe Apply Gate

**Function**: `Test-SafeApplyGate`

**Gates**:
1. Self-check passed
2. Health = OK
3. No syntax errors
4. Auto-repair succeeded (if attempted)
5. Required files exist

**Output**: `gate` object with:
- `allowed`: Boolean
- `reason`: String explanation
- `checks`: Individual gate results

## 🔧 Usage

### Automatic (Built-in)

The self-healing system runs automatically before every orchestrator execution:

```powershell
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "full-analysis" -Mode "analyze"
```

### Manual Invocation

```powershell
. scripts/orchestrator/core/self-healing.ps1

$checkResults = Invoke-PreExecutionSelfCheck -RepoRoot $PWD -Task "test" -Mode "analyze"
$repairLog = Invoke-AutoRepairLoop -RepoRoot $PWD -CheckResults $checkResults
$gate = Test-SafeApplyGate -CheckResults $checkResults -RepairLog $repairLog -Mode "apply"
```

## 📊 Logging & Reports

### Degradation Log

When mode is degraded, a log is created:
- Location: `registry/orchestrator/logs/degradation-<session-id>.json`
- Contains: Original mode, new mode, reason, errors

### Repair Log

Auto-repair attempts are logged:
- Location: Included in session report
- Contains: Iterations, repairs attempted, final status

### Gate Results

Gate checks are documented:
- Location: Session report
- Contains: Gate status, individual check results, reason

## ⚠️ Important Notes

1. **No Partial Execution**: System never leaves partial state
2. **Clear Reporting**: All failures have detailed reports
3. **Manual Intervention**: Some errors require human review
4. **Safe by Default**: System degrades to safest mode on errors

## ✅ Benefits

1. **Self-Correction**: Automatically fixes common issues
2. **Safety**: Prevents execution with errors
3. **Transparency**: Clear reporting of all checks and repairs
4. **Reliability**: Ensures system is always in known state
5. **Prevention**: Catches issues before they cause problems

---

**System Version**: 1.0  
**Status**: ✅ **ACTIVE**  
**Last Updated**: 2025-12-07

