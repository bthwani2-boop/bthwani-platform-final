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
        "validate-orchestrator-paths", "cross-layer-analysis", "cross-layer-deep-audit",
        "cross-layer-deep-analysis"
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

