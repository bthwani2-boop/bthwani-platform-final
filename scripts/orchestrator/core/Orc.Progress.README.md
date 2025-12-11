# Universal Progress Guard - Quick Start Guide

## Overview

The Universal Progress Guard (`Orc.Progress.ps1`) provides centralized progress tracking for all orchestrator tasks. It ensures visibility, predictability, and consistency across all orchestrator scripts.

## Quick Usage

### 1. Load the Module

At the top of your orchestrator script:

```powershell
. scripts/orchestrator/core/Orc.Progress.ps1
```

### 2. Start Progress Tracking

Before processing items:

```powershell
$items = Get-Content "path/to/data.json" | ConvertFrom-Json
$total = $items.Count

Start-OrcTaskProgress -TaskId "MY_TASK_ID" `
                      -Name "My Task Name" `
                      -Mode "ANALYZE" `
                      -TotalUnits $total
```

### 3. Update Progress During Execution

```powershell
$index = 0
foreach ($item in $items) {
    $index++
    
    # ... process item ...
    
    # Update every N items
    if ($index % 50 -eq 0 -or $index -eq $total) {
        Update-OrcTaskProgress -CurrentUnits $index -Message "Processing items..."
    }
}
```

### 4. Complete Progress Tracking

```powershell
try {
    # ... processing ...
    Complete-OrcTaskProgress -Status "Completed"
} catch {
    Complete-OrcTaskProgress -Status "Failed" -Message $_.Exception.Message
    throw
}
```

## Complete Example

```powershell
# ======================================================
# Example Script with Progress Tracking
# ======================================================

. scripts/orchestrator/core/Orc.Progress.ps1
. scripts/orchestrator/core/logging.ps1

# Load data
$items = Get-Content "registry/orchestrator/reports/duplicates-expand.json" | ConvertFrom-Json
$total = $items.Count

# Start progress
Start-OrcTaskProgress -TaskId "PHASE4_DUPLICATES_PREVIEW" `
                      -Name "Phase 4 – Duplicates Preview" `
                      -Mode "PREPARE_ONLY" `
                      -TotalUnits $total

try {
    $index = 0
    foreach ($item in $items) {
        $index++
        
        # Process item
        Process-Item $item
        
        # Update progress
        if ($index % 50 -eq 0 -or $index -eq $total) {
            Update-OrcTaskProgress -CurrentUnits $index -Message "Processed $index of $total"
        }
    }
    
    Complete-OrcTaskProgress -Status "Completed"
    
} catch {
    Complete-OrcTaskProgress -Status "Failed" -Message $_.Exception.Message
    throw
}
```

## Reading Progress from External Tools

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

## Progress File Location

The progress state is stored at:
```
registry/orchestrator/state/progress/orc-progress.json
```

## Functions Reference

### `Start-OrcTaskProgress`
Initializes a new progress session.

**Parameters:**
- `TaskId` (string, required): Unique task identifier
- `Name` (string, required): Human-readable task name
- `Mode` (string, required): Execution mode ("ANALYZE", "APPLY", etc.)
- `TotalUnits` (int, required): Total number of units to process

### `Update-OrcTaskProgress`
Updates the current progress.

**Parameters:**
- `CurrentUnits` (int, required): Current number of units completed
- `Message` (string, optional): Status message

### `Complete-OrcTaskProgress`
Marks the progress session as complete.

**Parameters:**
- `Status` (string, optional): Final status ("Completed", "Failed", "Cancelled")
- `Message` (string, optional): Final message

### `Get-OrcTaskProgress`
Reads the current progress state.

**Returns:** Progress object or `$null` if no active session

### `Reset-OrcTaskProgress`
Clears the progress state.

## Compliance

All orchestrator scripts that process multiple items **MUST** use this progress system. See `Rule_Y_Universal_Progress_Guard.md` for full requirements.

