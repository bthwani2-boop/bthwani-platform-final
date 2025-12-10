# ======================================================
# Layer 0: Core Governance Rules
# ======================================================
# Orchestrator Charter v1.0 - Governance & Safety Foundation
# ======================================================

# Rule 1: Single Source Orchestrator
function Test-OrchestratorIsSingleSource {
    param([string]$OperationType)
    
    $allowedOperations = @(
        "analyze", "apply", "plan", "validate", 
        "snapshot", "check", "sync", "generate",
        "self-test", "show-config", "validate-config",
        "check-tree", "detect-duplicates", "find-gaps",
        "orchestrator-health", "analyze-agent-failure",
        "git-status-summary", "sync-path-index",
        "deep-analysis", "reverse-logical-technical-analysis",
        "validate-apis-from-openapi", "validate-operations-universe", "validate-ssot-coverage",
        "generate-ui-blueprints", "ui-blueprint",
        "validate-ssot-index", "discover-apps-and-surfaces",
        "map-screens-to-routes", "validate-screens-vs-screen-catalog",
        "ui-consistency-report", "business-logic-graph",
        "generate-test-scenarios", "run-scenarios-for-operation",
        "self-evaluation", "plan-tree-cleanup", "plan-bootstrap-structure",
        "discover-guard-scripts",
        "apply-plan", "full-analysis", "dependency-scan",
        "lint-openapi", "success-metrics", "metrics-dashboard", "quick-analysis",
        "validate-orchestrator-paths", "general_analysis"
    )
    
    if ($OperationType -notin $allowedOperations) {
        Write-Fatal "Operation '$OperationType' must go through orchestrator. Direct execution blocked."
    }
    return $true
}

# Rule 2: Config-Driven (no hard-coding)
function Test-ConfigDriven {
    param([psobject]$Config)
    
    if (-not $Config) {
        Write-Fatal "Orchestrator requires config. No hard-coded defaults allowed."
    }
    return $true
}

# Rule 3: Supervised Agent (no autopilot)
function Test-SupervisedAgent {
    param([string]$Mode, [bool]$HasHumanApproval)
    
    if ($Mode -eq "apply" -and -not $HasHumanApproval) {
        Write-Fatal "Apply operations require explicit human approval. Autopilot blocked."
    }
    return $true
}

# Rule 4: Live Repo Only
function Test-LiveRepoOnly {
    param([psobject]$Snapshot)
    
    $maxAgeMinutes = 5
    if (-not $Snapshot -or -not $Snapshot.timestamp) {
        return $false
    }
    
    $snapshotAge = ((Get-Date) - ([DateTime]::Parse($Snapshot.timestamp))).TotalMinutes
    
    if ($snapshotAge -gt $maxAgeMinutes) {
        Write-Warn "Snapshot is older than $maxAgeMinutes minutes. Regenerating..."
        return $false
    }
    return $true
}

# Rule 5: Safe Failure First
function Invoke-SafeFailure {
    param(
        [scriptblock]$Action,
        [string]$ErrorMessage
    )
    
    try {
        & $Action
    } catch {
        Write-Warn "Safe failure: $ErrorMessage"
        Write-Warn "No repository changes were made."
        # Never throw - always safe failure
        return $false
    }
    return $true
}

# Rule X: Ultra Fine-Grained Task Decomposition Guard
# See: scripts/orchestrator/core/rules/Rule_Task_Decomposition_Guard.md
function Test-RuleXTaskDecomposition {
    <#
    .SYNOPSIS
        Rule X: Enforces hierarchical task decomposition
        Phase → Drive → Wave → Segment → Main Task → Sub-Task → Action Step → Verification Command
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$TaskDescription,
        
        [Parameter(Mandatory = $false)]
        [psobject]$TaskHierarchy = $null
    )
    
    # If hierarchy is provided, validate it
    if ($TaskHierarchy) {
        # Check mandatory fields
        if (-not $TaskHierarchy.mainTasks -or $TaskHierarchy.mainTasks.Count -eq 0) {
            Write-Warn "Rule X: Task hierarchy has no main tasks"
            return $false
        }
        
        # Check for verification commands
        $missingVerification = @()
        foreach ($mainTask in $TaskHierarchy.mainTasks) {
            if ([string]::IsNullOrWhiteSpace($mainTask.verificationCommand)) {
                $missingVerification += $mainTask.taskId
            }
        }
        
        if ($missingVerification.Count -gt 0) {
            Write-Warn "Rule X: Missing verification commands for tasks: $($missingVerification -join ', ')"
            return $false
        }
        
        return $true
    }
    
    # If no hierarchy, check if task is monolithic
    if (Get-Command Test-AntiMonolithEnforcement -ErrorAction SilentlyContinue) {
        $monolithCheck = Test-AntiMonolithEnforcement -Task $TaskDescription
        if ($monolithCheck.isMonolith) {
            Write-Fatal "Rule X Violation: Monolithic task detected - $($monolithCheck.reason)"
            return $false
        }
    }
    
    return $true
}

