# ======================================================
# Layer 9: Next-Step Calculator
# ======================================================
# Orchestrator Charter v1.0 - Intelligent Next-Step Guidance
# ======================================================

function Calculate-NextRecommendedStep {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$Progress,
        [Parameter(Mandatory = $true)]
        [psobject]$ActiveReport
    )
    
    # Find phases that are done
    $donePhases = $Progress.phases | Where-Object { $_.status -eq "done" } | ForEach-Object { $_.id }
    
    # Find phases that are in progress
    $inProgressPhases = $Progress.phases | Where-Object { $_.status -eq "in_progress" } | ForEach-Object { $_.id }
    
    # Find phases that are blocked
    $blockedPhases = $Progress.phases | Where-Object { $_.status -eq "blocked" } | ForEach-Object { $_.id }
    
    # Find phases that are not started
    $notStartedPhases = $Progress.phases | Where-Object { $_.status -eq "not_started" } | ForEach-Object { $_.id }
    
    # Priority order (from Charter)
    $phaseOrder = @("A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L")
    
    # Strategy:
    # 1. If there are blocked phases, recommend fixing them first
    # 2. If there are in-progress phases, recommend completing them
    # 3. Otherwise, recommend the next not-started phase in order
    
    $nextStep = $null
    
    if ($blockedPhases.Count -gt 0) {
        $firstBlocked = $blockedPhases | Sort-Object { $phaseOrder.IndexOf($_) } | Select-Object -First 1
        $blockedPhase = $Progress.phases | Where-Object { $_.id -eq $firstBlocked } | Select-Object -First 1
        
        $nextStep = [PSCustomObject]@{
            id = $firstBlocked
            name = $blockedPhase.name
            reason = "Phase is blocked. Fix blocking issues first: $($blockedPhase.blockingIssues -join ', ')"
            dependsOn = $donePhases
            preconditionsVerified = $false
        }
    } elseif ($inProgressPhases.Count -gt 0) {
        $firstInProgress = $inProgressPhases | Sort-Object { $phaseOrder.IndexOf($_) } | Select-Object -First 1
        $inProgressPhase = $Progress.phases | Where-Object { $_.id -eq $firstInProgress } | Select-Object -First 1
        
        $nextStep = [PSCustomObject]@{
            id = $firstInProgress
            name = $inProgressPhase.name
            reason = "Phase is in progress. Complete it before moving to next phase."
            dependsOn = $donePhases
            preconditionsVerified = $true
        }
    } elseif ($notStartedPhases.Count -gt 0) {
        $firstNotStarted = $notStartedPhases | Sort-Object { $phaseOrder.IndexOf($_) } | Select-Object -First 1
        $notStartedPhase = $Progress.phases | Where-Object { $_.id -eq $firstNotStarted } | Select-Object -First 1
        
        $nextStep = [PSCustomObject]@{
            id = $firstNotStarted
            name = $notStartedPhase.name
            reason = "Next phase in sequence. All prerequisites are complete."
            dependsOn = $donePhases
            preconditionsVerified = $true
        }
    } else {
        # All phases done
        $nextStep = [PSCustomObject]@{
            id = "COMPLETE"
            name = "All phases complete"
            reason = "All phases are done. Ready for final closeout."
            dependsOn = $donePhases
            preconditionsVerified = $true
        }
    }
    
    return $nextStep
}

