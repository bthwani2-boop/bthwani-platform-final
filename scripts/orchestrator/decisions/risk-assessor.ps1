# ======================================================
# Layer 10: Risk Assessor
# ======================================================
# Orchestrator Charter v1.0 - Risk Assessment for Operations
# ======================================================

function Assess-OperationRisk {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Operation,
        [Parameter(Mandatory = $true)]
        [psobject]$Plan,
        [Parameter(Mandatory = $true)]
        [string]$Branch
    )
    
    $risk = [PSCustomObject]@{
        level = "low"
        score = 0
        factors = @()
        recommendations = @()
    }
    
    # Factor 1: Branch protection
    if ($Branch -match "^(main|master)$") {
        $risk.score += 50
        $risk.factors += "Operating on protected branch: $Branch"
        $risk.recommendations += "Use a feature branch for Apply operations"
    }
    
    # Factor 2: Protected paths
    $protectedOps = $Plan.operations | Where-Object { 
        $_.type -in @("modify-file", "delete-file") -and 
        $_.targetPath -like "*contracts/master/*" 
    }
    
    if ($protectedOps.Count -gt 0) {
        $risk.score += 30
        $risk.factors += "Operations on protected paths: $($protectedOps.Count)"
        $risk.recommendations += "Double-check all protected path operations"
    }
    
    # Factor 3: Number of operations
    if ($Plan.operations.Count -gt 100) {
        $risk.score += 20
        $risk.factors += "Large number of operations: $($Plan.operations.Count)"
        $risk.recommendations += "Consider breaking into smaller batches"
    }
    
    # Factor 4: File deletions
    $deleteOps = $Plan.operations | Where-Object { $_.type -eq "delete-file" }
    if ($deleteOps.Count -gt 10) {
        $risk.score += 25
        $risk.factors += "Multiple file deletions: $($deleteOps.Count)"
        $risk.recommendations += "Verify all deletions are intentional"
    }
    
    # Determine risk level
    if ($risk.score -ge 70) {
        $risk.level = "high"
    } elseif ($risk.score -ge 40) {
        $risk.level = "medium"
    } else {
        $risk.level = "low"
    }
    
    return $risk
}

