# Rule Y – Universal Progress Guard (Progress & ETA Standard)

## 🎯 Purpose / الغرض

This rule mandates that **every orchestrator task executed via ORC** (in ANALYZE or APPLY mode) **MUST** be tracked and monitored through a unified progress system.

This ensures:
- **Visibility**: Always know what's running and how far along it is
- **Predictability**: ETA (Estimated Time Remaining) for long-running tasks
- **Consistency**: All scripts follow the same progress reporting protocol
- **Monitoring**: External tools (ORC, PDDR) can read progress state at any time

---

## 📋 Scope / النطاق

This rule applies to:

- ✅ All orchestrator scripts in `scripts/orchestrator/**/*.ps1`
- ✅ All Phase/Batch execution scripts
- ✅ All analysis, discovery, and remediation scripts
- ✅ Any script that processes multiple items (files, operations, records, etc.)

**Exemptions**:
- ❌ Simple utility functions (< 10 lines)
- ❌ One-off verification scripts that complete in < 5 seconds
- ❌ Scripts that only read a single file and exit

---

## 🔧 Implementation Requirements

### 1. Mandatory Progress Initialization

Every orchestrator script that processes multiple units **MUST** call `Start-OrcTaskProgress` at the beginning:

```powershell
. scripts/orchestrator/core/Orc.Progress.ps1

$items = Get-Content "registry/orchestrator/reports/duplicates-expand.json" | ConvertFrom-Json
$total = $items.Count

Start-OrcTaskProgress -TaskId "PHASE4_DUPLICATES_PREVIEW" `
                      -Name "Phase 4 – Duplicates Preview" `
                      -Mode "PREPARE_ONLY" `
                      -TotalUnits $total
```

**Required Parameters**:
- `TaskId`: Unique identifier (e.g., "PHASE4_DUPLICATES_PREVIEW")
- `Name`: Human-readable name
- `Mode`: Execution mode ("ANALYZE", "APPLY", "PREPARE_ONLY", etc.)
- `TotalUnits`: Total number of units to process (MUST be > 0)

### 2. Periodic Progress Updates

During execution, update progress periodically:

```powershell
$index = 0
foreach ($item in $items) {
    $index++
    
    # ... actual processing logic ...
    
    # Update every N items or at completion
    if ($index % 50 -eq 0 -or $index -eq $total) {
        Update-OrcTaskProgress -CurrentUnits $index -Message "Processing items..."
    }
}
```

**Update Frequency**:
- **Small batches** (< 100 items): Update every 10 items or at completion
- **Medium batches** (100-1000 items): Update every 50 items
- **Large batches** (> 1000 items): Update every 100-500 items
- **Always update** at completion (even if not on a multiple)

### 3. Mandatory Completion

Always call `Complete-OrcTaskProgress` at the end:

```powershell
try {
    # ... processing ...
    Complete-OrcTaskProgress -Status "Completed"
} catch {
    Complete-OrcTaskProgress -Status "Failed" -Message $_.Exception.Message
    throw
}
```

**Status Values**:
- `"Completed"`: Task finished successfully
- `"Failed"`: Task encountered an error
- `"Cancelled"`: Task was cancelled/interrupted

---

## 📊 Progress State Structure

The progress state is stored in `registry/orchestrator/state/progress/orc-progress.json`:

```json
{
  "taskId": "PHASE4_DUPLICATES_PREVIEW",
  "name": "Phase 4 – Duplicates Preview",
  "mode": "PREPARE_ONLY",
  "total": 1000,
  "current": 500,
  "percent": 50,
  "status": "Running",
  "startedAt": "2025-12-07T14:30:22.123Z",
  "updatedAt": "2025-12-07T14:35:45.678Z",
  "elapsedSec": 323,
  "remainingSec": 323,
  "message": "Processing items..."
}
```

**Fields**:
- `taskId`: Unique task identifier
- `name`: Human-readable task name
- `mode`: Execution mode
- `total`: Total units to process
- `current`: Current units completed
- `percent`: Completion percentage (0-100)
- `status`: Current status ("Running", "Completed", "Failed", "Cancelled")
- `startedAt`: ISO 8601 timestamp when task started
- `updatedAt`: ISO 8601 timestamp of last update
- `elapsedSec`: Total elapsed time in seconds
- `remainingSec`: Estimated remaining time in seconds (ETA)
- `message`: Optional status message

---

## 🖥️ User Interface

### PowerShell Progress Bar

The system automatically displays a PowerShell progress bar using `Write-Progress`:

```
Activity: Phase 4 – Duplicates Preview
Status: Processing items... - 50% (500/1000) - Elapsed: 5m 23s, ETA: 5m 23s
[████████████████████████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░] 50%
```

### Terminal Log Messages

Progress updates are logged to the terminal:

```
[INFO ] [ORC-PROGRESS] Started: Phase 4 – Duplicates Preview (TaskId: PHASE4_DUPLICATES_PREVIEW, Total: 1000 units)
[ OK  ] [ORC-PROGRESS] PHASE4_DUPLICATES_PREVIEW → Completed (Elapsed: 10m 46s)
```

---

## 🔍 External Monitoring

### Reading Progress State

Any external tool (ORC, PDDR, monitoring scripts) can read the progress state:

```powershell
. scripts/orchestrator/core/Orc.Progress.ps1
$progress = Get-OrcTaskProgress

if ($progress) {
    Write-Host "Task: $($progress.name)"
    Write-Host "Progress: $($progress.current)/$($progress.total) ($($progress.percent)%)"
    Write-Host "Elapsed: $($progress.elapsedSec)s"
    Write-Host "ETA: $($progress.remainingSec)s"
    Write-Host "Status: $($progress.status)"
}
```

### JSON File Location

The progress file is always located at:
```
registry/orchestrator/state/progress/orc-progress.json
```

This path is **standardized** and **must not be changed** to ensure external tools can reliably find it.

---

## 🚫 Enforcement Rules

### Rule 1: No Batch Without TotalUnits

**Any script that processes multiple items MUST define `TotalUnits` before starting.**

❌ **Forbidden**:
```powershell
# Missing TotalUnits - script will fail
Start-OrcTaskProgress -TaskId "TASK1" -Name "Task 1" -Mode "ANALYZE" -TotalUnits 0
```

✅ **Required**:
```powershell
$items = @(...)
$total = $items.Count
Start-OrcTaskProgress -TaskId "TASK1" -Name "Task 1" -Mode "ANALYZE" -TotalUnits $total
```

### Rule 2: No Script Without Progress Tracking

**Any new orchestrator script that processes multiple items is considered non-compliant if it doesn't use the progress system.**

Compliance check:
- ✅ Script calls `Start-OrcTaskProgress` at the beginning
- ✅ Script calls `Update-OrcTaskProgress` during execution
- ✅ Script calls `Complete-OrcTaskProgress` at the end

### Rule 3: Progress File Must Be Writable

**The progress directory must exist and be writable.**

The system automatically creates `registry/orchestrator/state/progress/` if it doesn't exist, but scripts should handle errors gracefully.

---

## 🔗 Integration Points

### Core Module Location

The progress module is located at:
```
scripts/orchestrator/core/Orc.Progress.ps1
```

### Dot-Source Pattern

All orchestrator scripts should dot-source this module:

```powershell
# At the top of the script, after other core modules
. scripts/orchestrator/core/Orc.Progress.ps1
```

### Integration with Other Systems

- **ORC (Orchestrator)**: Reads `orc-progress.json` to display current task status
- **PDDR (Progress Dashboard)**: Can poll the JSON file to show real-time progress
- **Health Checks**: Can verify that long-running tasks are making progress
- **Session Management**: Progress state is tied to orchestrator sessions

---

## 📝 Example: Complete Script Pattern

```powershell
# ======================================================
# Example: Phase 4 Duplicates Preview
# ======================================================

# Load core modules
. scripts/orchestrator/core/Orc.Progress.ps1
. scripts/orchestrator/core/logging.ps1

# Load data
$items = Get-Content "registry/orchestrator/reports/duplicates-expand.json" | ConvertFrom-Json
$total = $items.Count

# Start progress tracking
Start-OrcTaskProgress -TaskId "PHASE4_DUPLICATES_PREVIEW" `
                      -Name "Phase 4 – Duplicates Preview" `
                      -Mode "PREPARE_ONLY" `
                      -TotalUnits $total

try {
    $index = 0
    foreach ($item in $items) {
        $index++
        
        # ... actual processing logic ...
        Process-Item $item
        
        # Update progress periodically
        if ($index % 50 -eq 0 -or $index -eq $total) {
            Update-OrcTaskProgress -CurrentUnits $index -Message "Processing item $index of $total"
        }
    }
    
    # Complete successfully
    Complete-OrcTaskProgress -Status "Completed" -Message "Processed $total items successfully"
    
} catch {
    # Complete with failure
    Complete-OrcTaskProgress -Status "Failed" -Message $_.Exception.Message
    throw
}
```

---

## ✅ Compliance Checklist

For any new orchestrator script, verify:

- [ ] Script dot-sources `Orc.Progress.ps1`
- [ ] Script calls `Start-OrcTaskProgress` with valid parameters
- [ ] Script calls `Update-OrcTaskProgress` during execution (periodically)
- [ ] Script calls `Complete-OrcTaskProgress` at the end (in try/catch if needed)
- [ ] `TotalUnits` is calculated correctly (not 0, not negative)
- [ ] Progress updates occur at reasonable intervals
- [ ] Error handling includes `Complete-OrcTaskProgress -Status "Failed"`

---

## 🚀 Status

**Status**: ✅ **IMPLEMENTED**

**Version**: 1.0

**Last Updated**: 2025-12-07

**Enforcement Level**: **MANDATORY**

**Implementation File**: `scripts/orchestrator/core/Orc.Progress.ps1`

---

## 📚 Related Documentation

- **Orchestrator Architecture**: `docs/governance/orchestrator/ORCHESTRATOR-ARCHITECTURE-PART1-2025-12-07.md`
- **Orchestrator Activation Charter**: `docs/governance/orchestrator/ORCHESTRATOR-ACTIVATION-CHARTER-2025-12-07.md`
- **Rule X (Task Decomposition)**: `scripts/orchestrator/core/rules/Rule_Task_Decomposition_Guard.md`

