# ======================================================
# Layer 6: Zero Missing Logic Validator
# ======================================================
# Orchestrator Charter v1.0 - Zero Missing Logic Rule
# ======================================================

function Test-ZeroMissingLogic {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$BusinessLogicGraph
    )
    
    $gaps = @{
        operationsWithoutUI = @()
        operationsWithoutAPI = @()
        operationsWithoutFinancial = @()
        operationsWithoutTraceability = @()
        screensWithoutOperations = @()
    }
    
    foreach ($op in $BusinessLogicGraph.operations) {
        # Check UI coverage
        $hasUI = ($op.surfaces.user.screens.Count -gt 0) -or
                 ($op.surfaces.partner.screens.Count -gt 0) -or
                 ($op.surfaces.captain.screens.Count -gt 0) -or
                 ($op.surfaces.admin.dashboards.Count -gt 0)
        
        if (-not $hasUI) {
            $gaps.operationsWithoutUI += $op.operation_key
        }
        
        # Check API coverage
        if (-not $op.api.endpoint) {
            $gaps.operationsWithoutAPI += $op.operation_key
        }
        
        # Check Traceability
        if (-not $op.traceability) {
            $gaps.operationsWithoutTraceability += $op.operation_key
        }
    }
    
    $hasGaps = ($gaps.operationsWithoutUI.Count -gt 0) -or
               ($gaps.operationsWithoutAPI.Count -gt 0) -or
               ($gaps.operationsWithoutTraceability.Count -gt 0)
    
    return [PSCustomObject]@{
        hasGaps = $hasGaps
        gaps = $gaps
        recommendation = if ($hasGaps) { "Fix gaps before proceeding" } else { "Zero Missing Logic: OK" }
    }
}

