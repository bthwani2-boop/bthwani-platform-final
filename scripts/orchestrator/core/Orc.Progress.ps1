# ======================================================
# Universal Progress Guard - Progress & ETA Standard
# ======================================================
# Rule Y - Universal Progress Guard Implementation
# ======================================================
# Centralized progress tracking for all orchestrator tasks
# ======================================================
#
# DEPENDENCIES:
#   This module requires logging.ps1 to be loaded first:
#     . scripts/orchestrator/core/logging.ps1
#     . scripts/orchestrator/core/Orc.Progress.ps1
#
# USAGE:
#   See Orc.Progress.README.md for quick start guide
#   See Rule_Y_Universal_Progress_Guard.md for full documentation
# ======================================================

# Global progress file path
$script:OrcProgressFile = "registry/orchestrator/state/progress/orc-progress.json"

# Global progress state
$global:OrcProgress = $null

<#
.SYNOPSIS
    Starts a new orchestrator task progress session.

.DESCRIPTION
    Initializes a new progress tracking session for an orchestrator task.
    This function must be called at the beginning of any orchestrator script
    that performs batch operations or long-running tasks.

.PARAMETER TaskId
    Unique identifier for the task (e.g., "PHASE4_DUPLICATES_PREVIEW")

.PARAMETER Name
    Human-readable name for the task (e.g., "Phase 4 – Duplicates Preview")

.PARAMETER Mode
    Execution mode (e.g., "ANALYZE", "APPLY", "PREPARE_ONLY")

.PARAMETER TotalUnits
    Total number of units to process (e.g., number of items, files, operations)

.EXAMPLE
    Start-OrcTaskProgress -TaskId "PHASE4_DUPLICATES_PREVIEW" `
                          -Name "Phase 4 – Duplicates Preview" `
                          -Mode "PREPARE_ONLY" `
                          -TotalUnits 1000
#>
function Start-OrcTaskProgress {
    param(
        [Parameter(Mandatory = $true)]
        [string]$TaskId,
        
        [Parameter(Mandatory = $true)]
        [string]$Name,
        
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        
        [Parameter(Mandatory = $true)]
        [int]$TotalUnits
    )

    if ($TotalUnits -le 0) {
        Write-Warn "TotalUnits must be greater than 0. Setting to 1."
        $TotalUnits = 1
    }

    $global:OrcProgress = [ordered]@{
        taskId        = $TaskId
        name          = $Name
        mode          = $Mode
        total         = $TotalUnits
        current       = 0
        percent       = 0
        status        = "Running"
        startedAt     = (Get-Date).ToString("o")
        updatedAt     = (Get-Date).ToString("o")
        elapsedSec    = 0
        remainingSec  = $null
        message       = "Initialized"
    }

    # Ensure directory exists
    $dir = Split-Path $script:OrcProgressFile -Parent
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
        Write-Info "Created progress directory: $dir"
    }

    # Save initial state
    $global:OrcProgress | ConvertTo-Json -Depth 5 | Set-Content $script:OrcProgressFile -Encoding UTF8

    Write-Info "[ORC-PROGRESS] Started: $Name (TaskId: $TaskId, Total: $TotalUnits units)"
}

<#
.SYNOPSIS
    Updates the progress of the current orchestrator task.

.DESCRIPTION
    Updates the current progress state with the number of units completed.
    Calculates percentage, elapsed time, and estimated remaining time (ETA).
    Updates both the JSON file and the PowerShell progress bar.

.PARAMETER CurrentUnits
    Current number of units completed

.PARAMETER Message
    Optional status message to display

.EXAMPLE
    Update-OrcTaskProgress -CurrentUnits 500 -Message "Processing items..."
#>
function Update-OrcTaskProgress {
    param(
        [Parameter(Mandatory = $true)]
        [int]$CurrentUnits,
        
        [Parameter(Mandatory = $false)]
        [string]$Message = ""
    )

    if (-not $global:OrcProgress) {
        Write-Warn "[ORC-PROGRESS] No active progress session. Call Start-OrcTaskProgress first."
        return
    }

    $now = Get-Date
    $start = [datetime]::Parse($global:OrcProgress.startedAt)
    $elapsed = $now - $start

    $total = [double]$global:OrcProgress.total
    if ($total -le 0) { $total = 1 }

    # Calculate percentage (capped at 100)
    $percent = [int](($CurrentUnits / $total) * 100)
    if ($percent -gt 100) { $percent = 100 }

    # Calculate ETA (Estimated Time Remaining)
    $eta = $null
    if ($CurrentUnits -gt 0) {
        $rate = $elapsed.TotalSeconds / $CurrentUnits
        $remaining = $total - $CurrentUnits
        if ($remaining -gt 0) {
            $eta = [int]($remaining * $rate)
        } else {
            $eta = 0
        }
    }

    # Update global state
    $global:OrcProgress.current      = $CurrentUnits
    $global:OrcProgress.percent       = $percent
    $global:OrcProgress.updatedAt     = $now.ToString("o")
    $global:OrcProgress.elapsedSec    = [int]$elapsed.TotalSeconds
    $global:OrcProgress.remainingSec  = $eta
    if ($Message) {
        $global:OrcProgress.message = $Message
    }

    # Save to file
    $global:OrcProgress | ConvertTo-Json -Depth 5 | Set-Content $script:OrcProgressFile -Encoding UTF8

    # Format ETA for display
    $etaDisplay = if ($eta -ne $null) {
        if ($eta -lt 60) {
            "${eta}s"
        } elseif ($eta -lt 3600) {
            "$([int]($eta / 60))m ${($eta % 60)}s"
        } else {
            "$([int]($eta / 3600))h $([int](($eta % 3600) / 60))m"
        }
    } else {
        "calculating..."
    }

    # Format elapsed time
    $elapsedDisplay = if ($elapsed.TotalSeconds -lt 60) {
        "$([int]$elapsed.TotalSeconds)s"
    } elseif ($elapsed.TotalSeconds -lt 3600) {
        "$([int]($elapsed.TotalSeconds / 60))m $([int]($elapsed.TotalSeconds % 60))s"
    } else {
        "$([int]($elapsed.TotalSeconds / 3600))h $([int](($elapsed.TotalSeconds % 3600) / 60))m"
    }

    # Update PowerShell progress bar
    $statusText = if ($Message) {
        "$Message - $percent% ($CurrentUnits/$($global:OrcProgress.total)) - Elapsed: $elapsedDisplay, ETA: $etaDisplay"
    } else {
        "$percent% ($CurrentUnits/$($global:OrcProgress.total)) - Elapsed: $elapsedDisplay, ETA: $etaDisplay"
    }

    Write-Progress `
        -Activity $global:OrcProgress.name `
        -Status $statusText `
        -PercentComplete $percent `
        -Id 1
}

<#
.SYNOPSIS
    Completes the current orchestrator task progress session.

.DESCRIPTION
    Marks the progress session as completed (or failed/cancelled) and
    updates the final state. Closes the PowerShell progress bar.

.PARAMETER Status
    Final status: "Completed", "Failed", or "Cancelled" (default: "Completed")

.PARAMETER Message
    Optional final message

.EXAMPLE
    Complete-OrcTaskProgress -Status "Completed"
    
.EXAMPLE
    Complete-OrcTaskProgress -Status "Failed" -Message "Error occurred during processing"
#>
function Complete-OrcTaskProgress {
    param(
        [Parameter(Mandatory = $false)]
        [ValidateSet("Completed", "Failed", "Cancelled")]
        [string]$Status = "Completed",
        
        [Parameter(Mandatory = $false)]
        [string]$Message = ""
    )

    if (-not $global:OrcProgress) {
        Write-Warn "[ORC-PROGRESS] No active progress session."
        return
    }

    $now = Get-Date
    $start = [datetime]::Parse($global:OrcProgress.startedAt)
    $elapsed = $now - $start

    $global:OrcProgress.status        = $Status
    $global:OrcProgress.percent       = 100
    $global:OrcProgress.current       = $global:OrcProgress.total
    $global:OrcProgress.updatedAt     = $now.ToString("o")
    $global:OrcProgress.elapsedSec    = [int]$elapsed.TotalSeconds
    $global:OrcProgress.remainingSec  = 0
    if ($Message) {
        $global:OrcProgress.message = $Message
    }

    # Save final state
    $global:OrcProgress | ConvertTo-Json -Depth 5 | Set-Content $script:OrcProgressFile -Encoding UTF8

    # Close progress bar
    Write-Progress -Activity $global:OrcProgress.name -Completed -Status $Status

    # Log completion
    $elapsedDisplay = if ($elapsed.TotalSeconds -lt 60) {
        "$([int]$elapsed.TotalSeconds)s"
    } elseif ($elapsed.TotalSeconds -lt 3600) {
        "$([int]($elapsed.TotalSeconds / 60))m $([int]($elapsed.TotalSeconds % 60))s"
    } else {
        "$([int]($elapsed.TotalSeconds / 3600))h $([int](($elapsed.TotalSeconds % 3600) / 60))m"
    }

    $logMessage = "[ORC-PROGRESS] $($global:OrcProgress.taskId) → $Status (Elapsed: $elapsedDisplay)"
    if ($Message) {
        $logMessage += " - $Message"
    }

    if ($Status -eq "Completed") {
        Write-Ok $logMessage
    } elseif ($Status -eq "Failed") {
        Write-Error $logMessage
    } else {
        Write-Warn $logMessage
    }

    # Clear global state
    $global:OrcProgress = $null
}

<#
.SYNOPSIS
    Reads the current progress state from the JSON file.

.DESCRIPTION
    Returns the current progress state as a PowerShell object.
    Useful for external scripts or tools that need to monitor progress.

.EXAMPLE
    $progress = Get-OrcTaskProgress
    Write-Host "Current: $($progress.current)/$($progress.total) ($($progress.percent)%)"
#>
function Get-OrcTaskProgress {
    if (-not (Test-Path $script:OrcProgressFile)) {
        return $null
    }

    try {
        $content = Get-Content $script:OrcProgressFile -Raw -Encoding UTF8
        return $content | ConvertFrom-Json
    } catch {
        Write-Warn "[ORC-PROGRESS] Failed to read progress file: $_"
        return $null
    }
}

<#
.SYNOPSIS
    Resets/clears the progress state.

.DESCRIPTION
    Clears the current progress session and removes the progress file.
    Useful for cleanup or when starting a fresh session.

.EXAMPLE
    Reset-OrcTaskProgress
#>
function Reset-OrcTaskProgress {
    $global:OrcProgress = $null
    
    if (Test-Path $script:OrcProgressFile) {
        Remove-Item $script:OrcProgressFile -Force
        Write-Info "[ORC-PROGRESS] Progress state reset."
    }
}

