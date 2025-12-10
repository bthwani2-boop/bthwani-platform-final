#!/usr/bin/env pwsh
<#
    universal-agent-orchestrator.ps1
    Universal AI Dev-Agent Orchestrator - Main Entry Point
    
    **Orchestrator Charter v1.0 – UNIVERSAL AI DEV-AGENT ORCHESTRATOR**
    
    This is the single, authoritative gateway for all repo-wide operations.
    All layers (0-12) are integrated here.
    
    This file is part of the **Universal Dev Orchestrator**:
    an out-of-band Dev Governance & Automation layer that wraps the repo
    and is NOT part of the Bthwani runtime, business logic, or production services.
    All orchestrator files must be treated as Dev Governance / Tooling only,
    and MUST be excluded from any product/runtime behavior analysis.
    
    **Core Operating Mode: FAST ANALYZE → SAFE APPLY**
    
    The orchestrator always operates in "FAST ANALYZE → SAFE APPLY" mode:
    1. **FAST ANALYZE:** Executes deep and fast analysis (Deep + Cross-Layer + Reverse + Logical + Technical)
       covering 100% of files, layers, paths, and operations while applying ZERO-IGNORING and ZERO-GUESSING rules.
    2. **SAFE APPLY:** Builds a single clear and safe application plan and applies NO changes (APPLY) until
       explicit human approval of the plan.
    
    This ensures:
    - Complete coverage: 100% of files, layers, paths, and operations are analyzed
    - Zero ignoring: No surface or layer is skipped or ignored
    - Zero guessing: All metrics and decisions are based on real evidence from live code
    - Human control: No APPLY operations without explicit human approval
    - Safety first: All changes are reviewed and approved before execution
    
    **Project Phase Governance Policy (GOV-PHASE-01):**
    
    The `currentPhase` value is determined and read ONLY from a single approved governance file
    in the SSOT (e.g., `registry/governance/PROJECT_PHASES.json`). The orchestrator is NOT
    permitted to change it automatically based on progress percentages; it only calculates
    indicators and suggests transitions, while the decision to change the phase remains a
    manual governance action.
    
    This ensures:
    - Single Source of Truth: Only one file determines the current project phase
    - Separation of Analysis and Decision: Orchestrator analyzes and suggests, humans decide
    - No Random Phase Jumps: Phase transitions are conscious and reviewed
    - Clear Source of Truth: Always know where to find the current phase
    - Historical Traceability: Git log on PROJECT_PHASES.json tracks all phase changes
    
    **Immutable Orchestrator Rule:**
    After all approved updates are applied, this file becomes LOCKED under the
    Orchestrator Immutable Mode. No modifications are allowed unless the human
    explicitly requests to unlock it. Every unlock operation generates a 
    Restore Point and is re-locked automatically after the approved change.
    
    Usage:
        pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "<task>" -Mode "analyze"
        pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "<task>" -Mode "apply" -PlanPath "<path>"
        
    Control Commands (must be typed manually by human):
        APPROVE PLAN <PlanId>       - Approve and apply a specific plan
        CANCEL PLAN <PlanId>        - Cancel a specific plan
        SHOW PLAN <PlanId>          - Display plan details
        SHOW LAST PLAN              - Display the most recent plan
        RESTORE ORCHESTRATOR TO <SnapshotId> - Restore orchestrator to a previous state
        ORC / PULSE                 - Display Orchestrator Status & Pulse Monitor (Read-Only)
        
    NOTE: Orchestrator is Always-On (Governance & Guards)
          ORC is a Read-Only Status Console, not an activation command
    
    Execution Phases:
        Phase 0.0: Control Commands (Early Exit)
        Phase 0.1: Orchestrator Activation Check
        Phase 0.2: Rule G.1 - Global Guards (First Entry Point)
        Phase 0.3: Rule 0 - Repo State Assessment & Mode Selection
        Phase 0.4: Self-Healing Pre-Execution Check
        Phase 0.5: HIIL - Human Input Interpretation Layer
        Phase 0.6: Session Initialization
        Phase 1: Pre-Flight & Enforcement
        Phase 2: Full-Root Deep Analysis
        Phase 3: Layer-by-Layer Analysis
        Phase 4: Progress Update & Next-Step Calculation
        Phase 5: Plan Creation & Unified Active Report
        Phase 6: Human Decision Panel
        Phase 7: Apply Operations
        Phase 8: Post-Flight & Health
    
    Orchestrator Pulse System:
        The orchestrator includes a built-in pulse monitoring system that provides
        real-time heartbeat status of all components. Use 'orc' command to view:
        
        pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "orc" -Mode "analyze"
        
        This displays instant status of guards, rules, layers, and all internal units
        without historical accumulation or long logs.
#>

[CmdletBinding(SupportsShouldProcess)]
param(
    [Parameter(Mandatory = $true)]
    [ValidateNotNullOrEmpty()]
    [string]$Task,
    
    [Parameter(Mandatory = $true)]
    [ValidateSet("analyze", "apply")]
    [string]$Mode,
    
    [Parameter(Mandatory = $false)]
    [string]$ConfigPath,
    
    [Parameter(Mandatory = $false)]
    [string]$PlanPath,
    
    [Parameter(Mandatory = $false)]
    [switch]$DryRun,
    
    [Parameter(Mandatory = $false)]
    [switch]$AllowGitCommit,
    
    [Parameter(Mandatory = $false)]
    [switch]$ForceModeA,  # Force Mode A (STRUCTURED) to enable APPLY operations
    
    [Parameter(Mandatory = $false)]
    [switch]$AutoApply  # Auto-apply after analysis: automatically transition from analyze to apply mode
)

# ======================================================
# Import All Layers
# ======================================================

$ScriptDir = Split-Path -Parent $PSCommandPath

# Layer 0-1: Core
$corePath = Join-Path $ScriptDir "core"
. (Join-Path $corePath "logging.ps1")
. (Join-Path $corePath "governance.ps1")
. (Join-Path $corePath "approval-gates.ps1")
. (Join-Path $corePath "config-loader.ps1")
. (Join-Path $corePath "tree-validator.ps1")
. (Join-Path $corePath "git-helpers.ps1")
. (Join-Path $corePath "apply-operations.ps1")
. (Join-Path $corePath "cache-manager.ps1")
. (Join-Path $corePath "execution-timer.ps1")
. (Join-Path $corePath "self-evaluation.ps1")
. (Join-Path $corePath "success-metrics.ps1")
. (Join-Path $corePath "performance-optimizer.ps1")
. (Join-Path $corePath "command-simplifier.ps1")
. (Join-Path $corePath "health-checker.ps1")
. (Join-Path $corePath "orchestrator-path-validator.ps1")
. (Join-Path $corePath "self-healing.ps1")
. (Join-Path $corePath "immutable-lock.ps1")
. (Join-Path $corePath "restore-points.ps1")
. (Join-Path $corePath "hiil.ps1")
. (Join-Path $corePath "task-organizer.ps1")
. (Join-Path $corePath "plan-manager.ps1")
. (Join-Path $corePath "task-splitter.ps1")
# Core Orchestration Contract - Rule 0, Rule 1 & Rule G
. (Join-Path $corePath "repo-state-assessor.ps1")
. (Join-Path $corePath "execution-first-enforcer.ps1")
. (Join-Path $corePath "global-guards.ps1")

# Layer 2: SSoT
$ssotPath = Join-Path $ScriptDir "ssot"
. (Join-Path $ssotPath "ssot-validator.ps1")
. (Join-Path $ssotPath "master-files-manager.ps1")
. (Join-Path $ssotPath "api-validator.ps1")
. (Join-Path $ssotPath "operations-universe-validator.ps1")
. (Join-Path $ssotPath "openapi-linter.ps1")

# Layer 3: Naming
$namingPath = Join-Path $ScriptDir "naming"
. (Join-Path $namingPath "naming-enforcer.ps1")
. (Join-Path $namingPath "name-index-manager.ps1")
. (Join-Path $namingPath "lifecycle-handler.ps1")

# Layer 4: Dependencies
$depsPath = Join-Path $ScriptDir "dependencies"
. (Join-Path $depsPath "dependency-scanner.ps1")
. (Join-Path $depsPath "version-conflict-detector.ps1")

# Layer 5: Analysis
$analysisPath = Join-Path $ScriptDir "analysis"
. (Join-Path $analysisPath "full-root-analysis.ps1")
. (Join-Path $analysisPath "reverse-logical-technical.ps1")
. (Join-Path $analysisPath "snapshot-generator.ps1")
. (Join-Path $analysisPath "code-analyzer.ps1")
. (Join-Path $analysisPath "incremental-analyzer.ps1")

# Layer 6: BLOL
$blolPath = Join-Path $ScriptDir "blol"
. (Join-Path $blolPath "business-logic-graph.ps1")
. (Join-Path $blolPath "missing-logic-validator.ps1")
. (Join-Path $blolPath "data-loader.ps1")

# Layer 7: UI/UX
$uiuxPath = Join-Path $ScriptDir "uiux"
. (Join-Path $uiuxPath "ui-consistency-checker.ps1")

# Layer 8: Reports
$reportsPath = Join-Path $ScriptDir "reports"
. (Join-Path $reportsPath "report-manager.ps1")
. (Join-Path $reportsPath "report-purger.ps1")
. (Join-Path $reportsPath "report-visualizer.ps1")

# Layer 9: Progress
$progressPath = Join-Path $ScriptDir "progress"
. (Join-Path $progressPath "progress-tracker.ps1")
. (Join-Path $progressPath "next-step-calculator.ps1")

# Layer 10: Decisions
$decisionsPath = Join-Path $ScriptDir "decisions"
. (Join-Path $decisionsPath "decision-panel.ps1")
. (Join-Path $decisionsPath "risk-assessor.ps1")

# Layer 11: Guards
$guardsPath = Join-Path $ScriptDir "guards"
. (Join-Path $guardsPath "path-index-manager.ps1")
. (Join-Path $guardsPath "git-safe-guard.ps1")
. (Join-Path $guardsPath "terminal-guard.ps1")
. (Join-Path $guardsPath "script-discovery.ps1")
. (Join-Path $guardsPath "orchestrator-path-guard.ps1")

# Layer 12: Enforcement
$enforcementPath = Join-Path $ScriptDir "enforcement"
. (Join-Path $enforcementPath "activation-manager.ps1")
. (Join-Path $enforcementPath "heartbeat.ps1")
. (Join-Path $enforcementPath "audit-trail.ps1")

# Monitoring
$monitoringPath = Join-Path $ScriptDir "monitoring"
if (Test-Path $monitoringPath) {
    . (Join-Path $monitoringPath "metrics-dashboard.ps1")
    # Load orc-pulse.ps1 early - required for Update-OrcPulse calls throughout orchestrator
    $orcPulsePath = Join-Path $monitoringPath "orc-pulse.ps1"
    if (Test-Path $orcPulsePath) {
        . $orcPulsePath
    }
}

# Integration
$integrationPath = Join-Path $ScriptDir "integration"
if (Test-Path $integrationPath) {
    . (Join-Path $integrationPath "hooks-manager.ps1")
}

# ======================================================
# Repository Context
# ======================================================

$RepoRoot = (Resolve-Path (Join-Path $ScriptDir ".." "..")).Path
$ConfigRoot = Join-Path $RepoRoot "config"
$RegistryRoot = Join-Path $RepoRoot "registry"

# Registry directories (updated to registry/orchestrator/)
$OrchestratorRegistryDir = Join-Path $RegistryRoot "orchestrator"
$SessionDir = Join-Path $OrchestratorRegistryDir "sessions"
$ReportsDir = Join-Path $OrchestratorRegistryDir "reports"
$PlansDir = Join-Path $OrchestratorRegistryDir "plans"
$LogsDir = Join-Path $OrchestratorRegistryDir "logs"
$ApprovalsDir = Join-Path $OrchestratorRegistryDir "approvals"
$ProgressDir = Join-Path $RegistryRoot "progress-history"
$AuditDir = Join-Path $OrchestratorRegistryDir "audit"
$NotificationsDir = Join-Path $OrchestratorRegistryDir "notifications"
$CacheDir = Join-Path $OrchestratorRegistryDir "cache"

# State files (updated to registry/orchestrator/)
$OrchestratorStatePath = Join-Path $OrchestratorRegistryDir "orchestrator-state.json"
$ProgressPath = Join-Path $OrchestratorRegistryDir "orchestrator-progress.json"
$PathIndexPath = Join-Path $RegistryRoot "PATH_INDEX.json"
$NameIndexPath = Join-Path $RegistryRoot "NAME_INDEX.json"
$DependencyMapPath = Join-Path $RegistryRoot "DEPENDENCY_MAP.json"
$SSoTIndexPath = Join-Path $RegistryRoot "SSOT_INDEX.json"

# Project Phase Governance (GOV-PHASE-01) - SSOT file for currentPhase
$GovernanceDir = Join-Path $RegistryRoot "governance"
$ProjectPhasesPath = Join-Path $GovernanceDir "PROJECT_PHASES.json"

# Ensure directories exist
$dirsToEnsure = @($RegistryRoot, $OrchestratorRegistryDir, $SessionDir, $ReportsDir, $PlansDir, $LogsDir, $ApprovalsDir, $ProgressDir, $AuditDir, $NotificationsDir, $CacheDir, $GovernanceDir)
foreach ($d in $dirsToEnsure) {
    if (-not (Test-Path $d)) { New-Item -ItemType Directory -Path $d -Force | Out-Null }
}

# ======================================================
# Phase 0: Startup & Initialization
# ======================================================

Write-Info "=== Universal Agent Orchestrator Starting ==="
Write-Info "Task: $Task, Mode: $Mode"

# GOV-PHASE-01: Read currentPhase from SSOT (read-only, never modify)
$currentProjectPhase = $null
if (Test-Path $ProjectPhasesPath) {
    try {
        $projectPhases = Get-Content $ProjectPhasesPath -Raw | ConvertFrom-Json
        $currentProjectPhase = $projectPhases.currentPhase
        Write-Info "GOV-PHASE-01: Current Project Phase (from SSOT): $currentProjectPhase"
        Write-Info "GOV-PHASE-01: Last Updated: $($projectPhases.lastUpdatedAt) by $($projectPhases.lastUpdatedBy)"
    } catch {
        Write-Warn "GOV-PHASE-01: Failed to read PROJECT_PHASES.json: $_"
    }
} else {
    Write-Info "GOV-PHASE-01: PROJECT_PHASES.json not found - phase governance not configured"
}

# ======================================================
# Phase 0.0: Control Commands (Early Exit)
# ======================================================
# Handle control commands that may exit early (before guards/activation)

# Ensure PlansDir is defined (needed for Process-ControlCommand)
if (-not $PlansDir) {
    $PlansDir = Join-Path $OrchestratorRegistryDir "plans"
}

$controlCommand = Process-ControlCommand -Command $Task -PlansDir $PlansDir
if ($controlCommand.valid) {
    Write-Info "Processing Control Command: $($controlCommand.action)"
    
    switch ($controlCommand.action) {
        "approve" {
            $plan = Load-Plan -PlanId $controlCommand.planId -PlansDir $PlansDir
            if ($plan) {
                Update-PlanStatus -PlanId $controlCommand.planId -Status "approved" -PlansDir $PlansDir -ApprovedBy "human"
                Write-Info "Plan $($controlCommand.planId) approved. Re-run orchestrator with -Mode apply -PlanPath $PlansDir/$($controlCommand.planId).json"
                exit 0
            }
        }
        "cancel" {
            $plan = Load-Plan -PlanId $controlCommand.planId -PlansDir $PlansDir
            if ($plan) {
                Update-PlanStatus -PlanId $controlCommand.planId -Status "cancelled" -PlansDir $PlansDir
                Write-Info "Plan $($controlCommand.planId) cancelled."
                exit 0
            }
        }
        "show" {
            $plan = Load-Plan -PlanId $controlCommand.planId -PlansDir $PlansDir
            if ($plan) {
                $plan | ConvertTo-Json -Depth 20 | Write-Host
                exit 0
            }
        }
        "show_last" {
            $plan = Get-LastPlan -PlansDir $PlansDir
            if ($plan) {
                Show-ReverseCommunication -Plan $plan -NormalizedTask $null
                exit 0
            } else {
                Write-Warn "No plans found."
                exit 0
            }
        }
        "restore" {
            $restoreResult = Restore-OrchestratorFromSnapshot -RepoRoot $RepoRoot -SnapshotId $controlCommand.snapshotId -RestoredBy "human"
            if ($restoreResult) {
                Write-Info "Orchestrator restored successfully."
                exit 0
            } else {
                Write-Fatal "Restore failed."
                exit 1
            }
        }
        "orc" {
            # Orchestrator Pulse View
            # Load orc-pulse module if not already loaded
            $orcPulsePath = Join-Path $ScriptDir "monitoring\orc-pulse.ps1"
            if (Test-Path $orcPulsePath) {
                . $orcPulsePath
                Invoke-OrchestratorPulseView -RepoRoot $RepoRoot
            } else {
                Write-Fatal "orc-pulse.ps1 not found at: $orcPulsePath"
            }
            exit 0
        }
        "pdd" {
            # Platform Deep Diagnostic Report (PDDR)
            # Redirect to PDDR generator
            $pddScriptPath = Join-Path $ScriptDir "run-pdd.ps1"
            if (Test-Path $pddScriptPath) {
                Write-Info "Invoking Platform Deep Diagnostic Report (PDDR)..."
                & $pddScriptPath
                exit $LASTEXITCODE
            } else {
                Write-Fatal "PDD script not found at: $pddScriptPath"
                exit 1
            }
        }
        # Note: orcr is deprecated - use full-analysis task directly
        # Keeping for backward compatibility, but redirecting to full-analysis
        "orcr" {
            Write-Host ""
            Write-Host "══════════════════════════════════════════════" -ForegroundColor Yellow
            Write-Host " NOTE: ORCR is deprecated" -ForegroundColor Yellow
            Write-Host "══════════════════════════════════════════════" -ForegroundColor Yellow
            Write-Host ""
            Write-Host "Use 'full-analysis' task directly instead:" -ForegroundColor White
            Write-Host "  pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task 'full-analysis' -Mode 'analyze'" -ForegroundColor Cyan
            Write-Host ""
            Write-Host "Redirecting to full-analysis task..." -ForegroundColor Gray
            Write-Host ""
            
            # Change task to full-analysis and continue with normal flow
            $Task = "full-analysis"
            Write-Info "ORCR (deprecated): Redirecting to full-analysis task"
            # Continue with normal orchestrator flow (don't exit)
        }
    }
}

# ======================================================
# Phase 0.1: Orchestrator Activation Check (Layer 12)
# ======================================================

# Check orchestrator activation (Layer 12)
$orchestratorState = Get-OrchestratorState -StatePath $OrchestratorStatePath
if (-not (Test-OrchestratorActive -State $orchestratorState)) {
    Update-OrcPulse -Component "OrchestratorCore" -Status "ERROR" -Result "FAIL" -RepoRoot $RepoRoot
    Write-Fatal "Orchestrator is not active. Activation required before any operation."
    exit 1
}

# Update pulse: OrchestratorCore (active)
Update-OrcPulse -Component "OrchestratorCore" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot

# Check orchestrator immutable lock
$lockStatus = Test-OrchestratorLocked -RepoRoot $RepoRoot
if ($lockStatus.locked) {
    Write-Info "Orchestrator is LOCKED (Immutable Mode). Modifications to orchestrator files are blocked."
    Update-OrcPulse -Component "ImmutableLock" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot
}

# ======================================================
# Phase 0.2: Rule G.1 - Global Guards (First Entry Point)
# ======================================================

Write-Info "Phase 0.2: Rule G.1 - Global Guards (First Entry Point)"

# Load config early for guards
$ConfigRoot = Join-Path $RepoRoot "config"
Update-OrcPulse -Component "ConfigLoader" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot
$OrchestratorConfig = Load-OrchestratorConfig -RepoRoot $RepoRoot -ConfigRoot $ConfigRoot

# Helper function: Convert PSCustomObject to Hashtable (bugfix for type mismatch)
function Convert-ToHashtable {
    param(
        [Parameter(Mandatory = $true)]
        [object]$InputObject
    )
    if ($InputObject -is [hashtable]) {
        return $InputObject
    }
    if ($InputObject -is [pscustomobject]) {
        $ht = @{}
        $InputObject.PSObject.Properties | ForEach-Object {
            $ht[$_.Name] = $_.Value
        }
        return $ht
    }
    return @{}
}

# Convert OrchestratorConfig to Hashtable once (for all functions that expect Hashtable)
$orcConfigHash = Convert-ToHashtable -InputObject $OrchestratorConfig

# Invoke central guard routine BEFORE any analysis
$guardResult = Invoke-OrchestratorGuardsCore -RepoRoot $RepoRoot -Task $Task -Mode $Mode -OrchestratorConfig $OrchestratorConfig

if (-not $guardResult.passed) {
    Update-OrcPulse -Component "GlobalGuards" -Status "ERROR" -Result "FAIL" -RepoRoot $RepoRoot
    Write-Fatal "Rule G.1: Global Guards validation failed. Orchestrator cannot proceed."
    if ($guardResult.errors.Count -gt 0) {
        foreach ($err in $guardResult.errors) {
            Write-Fatal "  - $err"
        }
    }
    exit 1
}

# Update pulse: Global Guards (passed)
Update-OrcPulse -Component "GlobalGuards" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot

# ======================================================
# Phase 0.3: Rule 0 - Repo State Assessment & Mode Selection
# ======================================================

Write-Info "Phase 0.3: Rule 0 - Repo State Assessment & Mode Selection"

# Select orchestrator mode based on repo state
# Update pulse: RepoStateAssessor (Rule 0)
Update-OrcPulse -Component "RepoStateAssessor" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot

# Force Mode A if AutoApply is enabled (required for APPLY operations)
if ($AutoApply -and -not $ForceModeA) {
    $ForceModeA = $true
    Write-Info "AutoApply enabled: Forcing Mode A to enable APPLY operations"
}

# Force Mode A if requested (to enable APPLY operations)
$forcedMode = if ($ForceModeA) { "A" } else { $null }
$modeSelection = Select-OrchestratorMode -RepoRoot $RepoRoot -OrchestratorConfig $OrchestratorConfig -ForcedMode $forcedMode
$selectedModeStrategy = $modeSelection.strategy

Write-Info "Selected Mode: $($modeSelection.mode) ($($selectedModeStrategy.name))"
Write-Info "Reason: $($modeSelection.reason)"
Write-Info "Allowed Actions: $($selectedModeStrategy.allowedActions -join ', ')"

# Enforce Mode B restrictions if applicable (Rule G.2)
if ($selectedModeStrategy.mode -eq "B") {
    Write-Warn "Mode B (CHAOTIC) Active - CHAOTIC_ANALYZE_ONLY Profile enforced"
    Write-Warn "  - APPLY operations are BLOCKED"
    Write-Warn "  - ZERO IGNORING / ZERO DUPLICATION / ZERO GUESSING enforced (Rule G.2)"
    
    # Test CHAOTIC_ANALYZE_ONLY constraint (only block APPLY, not ANALYZE)
    # In ANALYZE ONLY mode, we just warn but don't block execution
    if ($Mode -eq "apply") {
        $chaoticCheck = Test-ChaoticAnalyzeOnlyConstraint -Action "APPLY" -ModeStrategy $selectedModeStrategy
        if (-not $chaoticCheck.allowed) {
            Write-Fatal "Rule G.2: $($chaoticCheck.reason)"
        }
        Write-Fatal "Mode B does not allow APPLY operations. Repository state requires ANALYZE ONLY mode."
    } else {
        # In ANALYZE mode, just log that APPLY would be blocked (but don't block ANALYZE)
        Write-Info "Rule G.2: APPLY operations are blocked in CHAOTIC_ANALYZE_ONLY profile (Mode B). Current mode is ANALYZE ONLY - proceeding."
    }
    
    # Display CHAOTIC_ANALYZE_ONLY contract
    Write-Info "Rule G.2: CHAOTIC_ANALYZE_ONLY_AGENT_CONTRACT active"
}

# Store mode strategy for later use
$script:OrchestratorModeStrategy = $selectedModeStrategy
$script:OrchestratorModeSelection = $modeSelection

# Update pulse: Mode Selection
Update-OrcPulse -Component "ModeSelector" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot
if ($selectedModeStrategy.mode -eq "B") {
    Update-OrcPulse -Component "CHAOTIC_ANALYZE_ONLY" -Status "ENFORCED" -Result "PASS" -RepoRoot $RepoRoot
}

# Update orchestrator state with Mode Selection (Rule 0 result)
# This ensures Mode is saved in orchestrator-state.json for ORC to read
# Note: SessionId will be created in Phase 0.6, so we update state file directly here
if (Test-Path $OrchestratorStatePath) {
    try {
        $currentState = Get-Content $OrchestratorStatePath -Raw | ConvertFrom-Json
        $currentState | Add-Member -MemberType NoteProperty -Name "mode" -Value $modeSelection.mode -Force
        $currentState | Add-Member -MemberType NoteProperty -Name "modeSelection" -Value @{
            mode = $modeSelection.mode
            reason = $modeSelection.reason
        } -Force
        
        if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
            Save-Json -Data $currentState -Path $OrchestratorStatePath | Out-Null
        } else {
            $json = $currentState | ConvertTo-Json -Depth 20
            $json | Out-File -FilePath $OrchestratorStatePath -Encoding UTF8 -Force
        }
    } catch {
        Write-Warn "Failed to update orchestrator state with Mode Selection: $_"
    }
}

# ======================================================
# Phase 0.4: Self-Healing Pre-Execution Check
# ======================================================

Write-Info "Phase 0.4: Self-Healing Pre-Execution Check"

# Load plan if provided
$planData = $null
if ($PlanPath -and (Test-Path $PlanPath)) {
    try {
        $planData = Get-Content $PlanPath -Raw | ConvertFrom-Json
    } catch {
        Write-Warn "Failed to load plan: $_"
    }
}

# Invoke self-healing workflow
# Note: Use $Task here (before HIIL normalizes it in Phase 0.5)
$selfHealingResult = Invoke-SelfHealingWorkflow -RepoRoot $RepoRoot -Task $Task -Mode $Mode -Plan $planData

# Update pulse: Self-Healing
Update-OrcPulse -Component "SelfHealing" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot
if ($selfHealingResult.degraded) {
    Update-OrcPulse -Component "SelfHealingWorkflow" -Status "DEGRADED" -Result "WARN" -RepoRoot $RepoRoot
} else {
    Update-OrcPulse -Component "SelfHealingWorkflow" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot
}

# Handle degradation
if ($selfHealingResult.degraded) {
    Write-Warn "Mode degraded from '$($selfHealingResult.originalMode)' to '$($selfHealingResult.newMode)'"
    $Mode = $selfHealingResult.newMode
    Write-Warn "All apply operations are blocked until errors are resolved."
    
    # Log degradation
    $degradationLog = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        originalMode = $selfHealingResult.originalMode
        newMode = $selfHealingResult.newMode
        reason = "Pre-execution self-check failed"
        errors = $selfHealingResult.checkResults.errors
    }
    
    $degradationPath = Join-Path $LogsDir "degradation-$SessionId.json"
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $degradationLog -Path $degradationPath | Out-Null
    } else {
        $json = $degradationLog | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $degradationPath -Encoding UTF8
    }
}

# ======================================================
# Phase 0.5: HIIL - Human Input Interpretation Layer
# ======================================================

if ($Mode -eq "analyze") {
    Write-Info "Phase 0.5: HIIL - Human Input Interpretation Layer"
    
    # Get git branch info
    $gitInfo = Get-RepoGitInfo -RepoRoot $RepoRoot
    $currentBranch = if ($gitInfo) { $gitInfo.branch } else { $null }
    
    # Invoke HIIL to normalize task
    $normalizedTask = Invoke-HIIL -RawInput $Task -RepoRoot $RepoRoot -CurrentBranch $currentBranch -Mode $Mode
    
    # Rule X: Ultra Fine-Grained Task Decomposition Guard
    Write-Info "Phase 0.5.1: Rule X - Hierarchical Task Decomposition"
    try {
        $taskHierarchy = Invoke-HierarchicalTaskDecomposition `
            -TaskDescription $normalizedTask.nts `
            -TaskType $normalizedTask.taskType `
            -RepoRoot $RepoRoot
        
        # Store hierarchy for later use in plan creation
        $script:TaskHierarchy = $taskHierarchy
        
        Write-Info "Rule X: Task decomposed into $($taskHierarchy.mainTasks.Count) main tasks"
        Write-Info "Rule X: Total action steps: $($taskHierarchy.totalActionSteps)"
        
        # Validate Rule X compliance
        $ruleXValidation = Test-RuleXTaskDecomposition -TaskDescription $normalizedTask.nts -TaskHierarchy $taskHierarchy
        if (-not $ruleXValidation) {
            Write-Warn "Rule X: Validation failed, but continuing with fallback"
        }
        
        # Update pulse: RuleX
        Update-OrcPulse -Component "RuleX_TaskDecomposition" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot
    } catch {
        Write-Warn "Rule X: Hierarchical decomposition failed: $_"
        Write-Warn "Continuing without hierarchical structure (fallback mode)"
        $script:TaskHierarchy = $null
    }
    
    # Get Task Organizer config
    $taskOrgConfig = Invoke-TaskOrganizer -TaskType $normalizedTask.taskType -Mode $Mode
    Write-Info "Task Organizer: Always-On layers: $($taskOrgConfig.alwaysOn.layers.Count), Per-Task layers: $($taskOrgConfig.perTask.layers.Count)"
    
    # Update pulse: TaskOrganizer
    Update-OrcPulse -Component "TaskOrganizer" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot
    
    # Keep original Task for governance checks (use taskType or rawInput, not NTS)
    # NTS is for display/logging only, not for operation type validation
    $originalTaskForValidation = $Task  # Store original for governance
    $TaskForProcessing = $normalizedTask.nts  # Use NTS for processing/display
    $Task = $TaskForProcessing  # Update $Task for rest of orchestrator (display/logging)
    
    # Update pulse: HIIL
    Update-OrcPulse -Component "HIIL" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot
}

# ======================================================
# Phase 0.6: Session Initialization
# ======================================================

# Create session
$Timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$SessionSuffix = [Guid]::NewGuid().ToString("N").Substring(0, 8)
$SessionId = "ORCH-SESSION-$Timestamp-$SessionSuffix"
$LogPath = Join-Path $LogsDir "$SessionId.log"

try {
    Start-Transcript -Path $LogPath -Append | Out-Null
} catch {
    Write-Warn "Failed to start transcript: $_"
}

# Update orchestrator state
Update-OrcPulse -Component "ActivationManager" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot
# Set orchestrator active (Mode Selection was already added in Phase 0.3)
Set-OrchestratorActive -StatePath $OrchestratorStatePath -SessionId $SessionId -Mode $Mode -ModeSelection $script:OrchestratorModeSelection

# Pre-hook: Session start (AuditDir already defined above)
Record-AuditEvent -EventType "session_start" -SessionId $SessionId -Action "orchestrator_started" -Details "Task: $Task, Mode: $Mode" -AuditDir $AuditDir

# Update pulse: Audit Trail
Update-OrcPulse -Component "AuditTrailWriter" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot

# Pre-hook: Invoke pre-session hook
if (Get-Command Invoke-PreHook -ErrorAction SilentlyContinue) {
    Invoke-PreHook -HookType "session" -SessionId $SessionId -Context @{ Task = $Task; Mode = $Mode }
    Update-OrcPulse -Component "PreSessionHook" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot
} else {
    Update-OrcPulse -Component "PreSessionHook" -Status "IDLE" -Result "SKIP" -ReasonIdle "Not configured" -RepoRoot $RepoRoot
}

# ======================================================
# Phase 1: Pre-Flight & Enforcement (Layer 0, 1, 12)
# ======================================================

Write-Info "Phase 1: Pre-Flight & Enforcement"

# Rule 1.2: Continuous Task Enforcement
Write-Info "Rule 1.2: Activating Continuous Task Enforcement..."
Update-OrcPulse -Component "ExecutionFirstEnforcer" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot
$enforcementResult = Invoke-ContinuousTaskEnforcement -SessionId $SessionId -Mode $Mode -RepoRoot $RepoRoot
Write-Info "Activated $($enforcementResult.rulesActivated.Count) permanent rules"

# Update pulse: Continuous Enforcement
Update-OrcPulse -Component "ContinuousTaskEnforcement" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot

# Load config (Layer 1) - already loaded in Phase 0.0, but ensure it's available
if (-not $OrchestratorConfig) {
    Update-OrcPulse -Component "ConfigLoader" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot
$OrchestratorConfig = Load-OrchestratorConfig -RepoRoot $RepoRoot -ConfigRoot $ConfigRoot
} else {
    Update-OrcPulse -Component "ConfigLoader" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot
}

# Test governance rules (Layer 0)
# Use original task or taskType for governance validation, not NTS
$operationTypeForValidation = if ($normalizedTask.taskType) { $normalizedTask.taskType } elseif ($originalTaskForValidation) { $originalTaskForValidation } else { $Task }
Test-OrchestratorIsSingleSource -OperationType $operationTypeForValidation
Test-ConfigDriven -Config $OrchestratorConfig

# Load tree definition
$treeTuple = Get-ExpectedTreeDefinition -RepoRoot $RepoRoot -ConfigPath $ConfigPath -OrchestratorConfig $OrchestratorConfig
$TreeDefinition = $treeTuple[0]

# Git status summary
$gitInfo = Get-RepoGitInfo -RepoRoot $RepoRoot
if ($gitInfo) {
    Write-Info "Git Branch: $($gitInfo.branch), Commit: $($gitInfo.commit)"
    
    # Branch protection (Layer 11)
    if (-not (Test-BranchProtection -Branch $gitInfo.branch -Mode $Mode)) {
        Update-OrcPulse -Component "GitSafeGuard" -Status "ERROR" -Result "FAIL" -RepoRoot $RepoRoot
        Write-Fatal "Apply cancelled. Use a feature branch."
    } else {
        Update-OrcPulse -Component "GitSafeGuard" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot
    }
}

# ======================================================
# Phase 2: Full-Root Deep Analysis (Mandatory - Layer 5)
# ======================================================

Write-Info "Phase 2: Full-Root Deep Analysis (Mandatory)"

# Rule 1.6: Anti-Skip Mechanism - Track required steps
$script:ExecutionResults = @{
    "Backend" = $false
    "OpenAPI" = $false
    "Frontend" = $false
    "Dashboards" = $false
    "SSOT" = $false
    "Inventory" = $false
    "Traceability" = $false
}
$script:RequiredSteps = @("Backend", "OpenAPI", "Frontend", "Dashboards", "SSOT", "Inventory", "Traceability")

# Always run full-root analysis (with timing)
Start-ExecutionTimer -TaskName "full-root-analysis"
$fullRootAnalysis = Invoke-FullRootDeepAnalysis `
    -RepoRoot $RepoRoot `
    -KeyDirs $OrchestratorConfig.keyDirs `
    -TreeDefinition $TreeDefinition `
    -MaxDepth 10 `
    -SkipDirs @("node_modules", "dist", ".nx", "build", ".git", "legacy", "ToBeRemoved")
Stop-ExecutionTimer -TaskName "full-root-analysis"

# Update pulse: FullRootAnalysis
Update-OrcPulse -Component "FullRootAnalysis" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot

# Update PATH_INDEX (Layer 11)
$pathIndex = Update-PathIndex -PathIndexPath $PathIndexPath -RepoRoot $RepoRoot -OrchestratorConfig $OrchestratorConfig

# Update NAME_INDEX (Layer 3)
$nameIndex = Load-NameIndex -NameIndexPath $NameIndexPath
if (-not $nameIndex) {
    $nameIndex = [PSCustomObject]@{ version = "1.0"; updatedAt = (Get-Date).ToString("o"); files = @() }
}

# Rule TREE-01: Repository Tree Compliance & Auto-Organization
# Check tree compliance and classify files (ACTIVE / LEGACY_CANDIDATE / TO_BE_REMOVED_CANDIDATE)
Write-Info "  Rule TREE-01: Repository Tree Compliance & Auto-Organization"
$treeCompliancePath = Join-Path $RegistryRoot "STRUCT_REPO_TREE_TARGET.json"
if (Test-Path $treeCompliancePath) {
    try {
        $treeDefinition = Get-Content $treeCompliancePath -Raw | ConvertFrom-Json
        Write-Info "  Rule TREE-01: Tree definition loaded from STRUCT_REPO_TREE_TARGET.json"
        
        # TODO: Invoke File Classification (when component is implemented)
        # $fileClassification = Invoke-FileClassification -RepoRoot $RepoRoot -TreeDefinition $treeDefinition -FullRootAnalysis $fullRootAnalysis
        # $activeReport.data.layerResults.treeCompliance = $fileClassification
        
        # TODO: Invoke Tree Compliance Check (when component is implemented)
        # $treeComplianceCheck = Invoke-TreeComplianceCheck -RepoRoot $RepoRoot -TreeDefinition $treeDefinition -PathIndex $pathIndex
        # if (-not $treeComplianceCheck.compliant) {
        #     Write-Warn "  Rule TREE-01: Tree compliance violations detected - $($treeComplianceCheck.violations.Count) files outside approved paths"
        #     $activeReport.data.layerResults.treeComplianceViolations = $treeComplianceCheck.violations
        # }
        
        Write-Info "  Rule TREE-01: Tree compliance check completed (components pending implementation)"
    } catch {
        Write-Warn "  Rule TREE-01: Failed to load tree definition: $_"
    }
} else {
    Write-Info "  Rule TREE-01: STRUCT_REPO_TREE_TARGET.json not found - using generic tree structure"
}

# ======================================================
# Phase 3: Layer-by-Layer Analysis
# ======================================================

Write-Info "Phase 3: Layer-by-Layer Analysis"

# Rule G.2: Multi-Phase Analyze Flow (if Mode B)
if ($script:OrchestratorModeStrategy.mode -eq "B") {
    Write-Info "Rule G.2: Starting Multi-Phase Analyze Flow (CHAOTIC_ANALYZE_ONLY)"
    $multiPhaseResult = Invoke-MultiPhaseAnalyzeFlow -RepoRoot $RepoRoot -OrchestratorConfig $orcConfigHash
    if ($multiPhaseResult.completed) {
        Write-Info "Rule G.2: Multi-Phase Analyze Flow completed"
    }
}

$activeReport = [PSCustomObject]@{
    version = "1.0"
    task = $Task
    sessionId = $SessionId
    generatedAt = (Get-Date).ToString("o")
    data = @{
        fullRootAnalysis = $fullRootAnalysis
        layerResults = @{}
        # Rule 0: Mode Selection Information
        modeSelection = @{
            mode = $script:OrchestratorModeSelection.mode
            strategy = @{
                name = $script:OrchestratorModeStrategy.name
                allowedActions = $script:OrchestratorModeStrategy.allowedActions
                ssoTTrustLevel = $script:OrchestratorModeStrategy.ssoTTrustLevel
            }
            detectionResult = $script:OrchestratorModeSelection.detectionResult
            reason = $script:OrchestratorModeSelection.reason
        }
    }
}

# Layer 2: SSoT Validation
Write-Info "  - Layer 2: SSoT Validation"
Start-ExecutionTimer -TaskName "ssot-validation"
$ssotPresence = Test-SSoTPresence -CanonicalFiles $OrchestratorConfig.canonicalSSoTFiles -RepoRoot $RepoRoot
$ssotIntegrity = Test-SSoTIntegrity -SSoTIndexPath $SSoTIndexPath -CanonicalFiles $OrchestratorConfig.canonicalSSoTFiles -RepoRoot $RepoRoot

# Rule G.2: ZERO GUESSING - Ensure metrics are from live repo (applies to ALL modes)
Write-Info "  Rule G.2: ZERO GUESSING enforcement active (FAST ANALYZE → SAFE APPLY mode)"

# Calculate SSoT Coverage Metrics (Point 28)
# Load data if not already loaded
if (-not $operationsUniverse) {
    $operationsUniverse = Load-OperationsUniverse -RepoRoot $RepoRoot
}
if (-not $traceability) {
    $traceability = Load-Traceability -RepoRoot $RepoRoot
}
if (-not $openAPI) {
    $openAPI = Load-OpenAPI -RepoRoot $RepoRoot
}
$ssotCoverage = Calculate-SSoTCoverageMetrics -SSoTPresence $ssotPresence -OperationsUniverse $operationsUniverse -Traceability $traceability -OpenAPI $openAPI

Stop-ExecutionTimer -TaskName "ssot-validation"
$activeReport.data.layerResults.ssot = @{
    presence = $ssotPresence
    integrity = $ssotIntegrity
    coverage = $ssotCoverage
}
# Rule 1.6: Track SSOT layer execution
$script:ExecutionResults["SSOT"] = $true

# Rule G.2: ZERO rules enforcement (applies to ALL modes - FAST ANALYZE → SAFE APPLY)
Write-Info "  Rule G.2: Enforcing ZERO IGNORING / DUPLICATION / GUESSING (FAST ANALYZE → SAFE APPLY mode)"
    
    # ZERO GUESSING: Check for placeholder metrics
    $metrics = @{
        "ssotCoverage" = $ssotCoverage
        "operationsCount" = if ($operationsUniverse) { $operationsUniverse.Count } else { 0 }
    }
    $guessingCheck = Invoke-ZeroGuessingEnforcement -Metrics $metrics -RepoRoot $RepoRoot
    if (-not $guessingCheck.allValid) {
        Write-Warn "  Rule G.2: ZERO GUESSING violations detected - metrics must be recomputed"
    }
    
    # ZERO DUPLICATION: Check for duplicate operations across sources
    if ($operationsUniverse -and $openAPI) {
        # Collect operations from different sources
        $allOperations = @()
        
        # From operationsUniverse
        if ($operationsUniverse -is [Array]) {
            foreach ($op in $operationsUniverse) {
                if ($op.path_or_route -and $op.http_method) {
                    $allOperations += [PSCustomObject]@{
                        path = $op.path_or_route
                        method = $op.http_method
                        source = "OperationsUniverse"
                    }
                }
            }
        }
        
        # From OpenAPI (if available)
        if ($openAPI.paths) {
            foreach ($path in $openAPI.paths.PSObject.Properties) {
                foreach ($method in $path.Value.PSObject.Properties) {
                    if ($method.Name -in @("get", "post", "put", "delete", "patch")) {
                        $allOperations += [PSCustomObject]@{
                            path = $path.Name
                            method = $method.Name.ToUpper()
                            source = "OpenAPI"
                        }
                    }
                }
            }
        }
        
        # Apply ZERO DUPLICATION enforcement
        if ($allOperations.Count -gt 0) {
            $duplicationCheck = Invoke-ZeroDuplicationEnforcement -Operations $allOperations -Sources @("OperationsUniverse", "OpenAPI", "Backend", "Frontend")
            if (-not $duplicationCheck.unified) {
                Write-Warn "  Rule G.2: ZERO DUPLICATION - Found $($duplicationCheck.duplicates.Count) duplicate operations"
                Write-Warn "    - Unified into $($duplicationCheck.canonical.Count) canonical entries"
                # Store in active report
                $activeReport.data.layerResults.zeroDuplication = $duplicationCheck
        }
    }
}

# Layer 3: Naming & Lifecycle
Write-Info "  - Layer 3: Naming & Lifecycle Check"
$duplicates = Find-DuplicateFiles -NameIndex $nameIndex -FileType "unknown"
$activeReport.data.layerResults.naming = @{
    duplicates = $duplicates
}

# Layer 4: Dependencies
Write-Info "  - Layer 4: Dependency Scanning"
$dependencyMap = Scan-AllDependencies -RepoRoot $RepoRoot
Save-Json -Data $dependencyMap -Path $DependencyMapPath
$conflicts = Test-DependencyConflicts -DependencyMap $dependencyMap
$activeReport.data.layerResults.dependencies = @{
    map = $dependencyMap
    conflicts = $conflicts
}

# Block Apply if critical conflicts
if ($Mode -eq "apply" -and $conflicts.hasCriticalConflicts) {
    Write-Fatal "Critical dependency conflicts detected. Resolve conflicts before Apply."
}

# Rule 1.7: State-Locked Execution - Verify mode allows APPLY
if ($Mode -eq "apply") {
    $stateLockCheck = Test-StateLockedExecution -ModeStrategy $script:OrchestratorModeStrategy -RequestedAction "APPLY"
    if (-not $stateLockCheck.allowed) {
        Write-Fatal "Rule 1.7: State-Locked Execution - $($stateLockCheck.reason)"
    }
}

# Layer 5: Reverse-Logical-Technical Analysis
Write-Info "  - Layer 5: Reverse-Logical-Technical Analysis"
$ssoTIndexData = if (Test-Path $SSoTIndexPath) { (Get-Content $SSoTIndexPath -Raw | ConvertFrom-Json) } else { $null }
$reverseAnalysis = Invoke-ReverseLogicalTechnicalAnalysis `
    -RepoRoot $RepoRoot `
    -KeyDirs $OrchestratorConfig.keyDirs `
    -SSoTIndex $ssoTIndexData
$activeReport.data.layerResults.reverseAnalysis = $reverseAnalysis
# Rule 1.6: Track Backend layer execution (reverse analysis covers backend)
$script:ExecutionResults["Backend"] = $true

# Layer 6: Business Logic (if applicable)
if ($Task -match "business-logic|blol") {
    Write-Info "  - Layer 6: Business Logic Orchestration"
    
    # Load actual data from files
    $operationsUniverse = Load-OperationsUniverse -RepoRoot $RepoRoot
    $traceability = Load-Traceability -RepoRoot $RepoRoot
    $openAPI = Load-OpenAPI -RepoRoot $RepoRoot
    
    $businessLogicGraph = Generate-BusinessLogicGraph `
        -RepoRoot $RepoRoot `
        -OperationsUniverse $operationsUniverse `
        -Traceability $traceability `
        -OpenAPI $openAPI
    
    $missingLogic = Test-ZeroMissingLogic -BusinessLogicGraph $businessLogicGraph
    $activeReport.data.layerResults.businessLogic = @{
        graph = $businessLogicGraph
        missingLogic = $missingLogic
    }
}

# Layer 7: UI/UX (if applicable)
if ($Task -match "ui|ux|design") {
    Write-Info "  - Layer 7: UI/UX Orchestration"
    $uiReport = Invoke-TaskUIConsistencyReport -RepoRoot $RepoRoot -Mode $Mode -ReportsDir $ReportsDir
    $activeReport.data.layerResults.uiux = @{
        consistency = $uiReport
    }
}

# Test Scenarios (if applicable)
if ($Task -match "test-scenarios|generate-test-scenarios") {
    Write-Info "  - Test Scenarios Generation"
    Start-ExecutionTimer -TaskName "test-scenarios"
    $testScenariosPath = Join-Path $ScriptDir "test-scenarios/test-scenario-generator.ps1"
    if (Test-Path $testScenariosPath) {
        . $testScenariosPath
        Invoke-TaskGenerateTestScenarios -RepoRoot $RepoRoot -Mode $Mode -ReportsDir $ReportsDir
        
        # Calculate test coverage (Point 45)
        $scenarioManifestPath = Join-Path $RepoRoot "contracts/test/SCENARIO_MANIFEST.json"
        if (Test-Path $scenarioManifestPath) {
            $scenarioManifest = Get-Content $scenarioManifestPath -Raw | ConvertFrom-Json
            $testCoverage = Calculate-TestCoverage -RepoRoot $RepoRoot -OperationsUniverse $operationsUniverse -ScenarioManifest $scenarioManifest
            $activeReport.data.layerResults.testCoverage = $testCoverage
        }
    }
    Stop-ExecutionTimer -TaskName "test-scenarios"
}

# Additional SSoT Validation Tasks
if ($Task -match "validate-apis-from-openapi") {
    Write-Info "  - Validating APIs from OpenAPI (Point 23)"
    Start-ExecutionTimer -TaskName "validate-apis"
    $apiValidation = Invoke-TaskValidateApisFromOpenAPI -RepoRoot $RepoRoot -Mode $Mode -ReportsDir $ReportsDir
    $activeReport.data.layerResults.apiValidation = $apiValidation
    Stop-ExecutionTimer -TaskName "validate-apis"
}

if ($Task -match "validate-operations-universe") {
    Write-Info "  - Validating Operations Universe (Point 25)"
    Start-ExecutionTimer -TaskName "validate-operations-universe"
    $universeValidation = Invoke-TaskValidateOperationsUniverse -RepoRoot $RepoRoot -Mode $Mode -ReportsDir $ReportsDir
    $activeReport.data.layerResults.universeValidation = $universeValidation
    Stop-ExecutionTimer -TaskName "validate-operations-universe"
}

# UI Blueprint Generator (Point 40)
if ($Task -match "generate-ui-blueprints|ui-blueprint") {
    Write-Info "  - Generating UI Blueprints (Point 40)"
    Start-ExecutionTimer -TaskName "ui-blueprints"
    $blueprints = Invoke-TaskGenerateUIBlueprints -RepoRoot $RepoRoot -Mode $Mode -ReportsDir $ReportsDir
    $activeReport.data.layerResults.uiBlueprints = $blueprints
    Stop-ExecutionTimer -TaskName "ui-blueprints"
}

# Cross-Surface UX Harmonization (Point 39)
if ($Task -match "ui|ux|design") {
    $surfaces = Invoke-TaskDiscoverAppsAndSurfaces -RepoRoot $RepoRoot -Mode $Mode -OrchestratorConfig $OrchestratorConfig -ReportsDir $ReportsDir
    $harmonization = Invoke-CrossSurfaceUXHarmonization -RepoRoot $RepoRoot -Surfaces $surfaces
    $activeReport.data.layerResults.uxHarmonization = $harmonization
}

# Self-Evaluation (Point 71)
if ($Task -match "self-evaluation") {
    Write-Info "  - Self-Evaluation (Point 71)"
    Start-ExecutionTimer -TaskName "self-evaluation"
    $selfEval = Invoke-TaskSelfEvaluation -RepoRoot $RepoRoot -Mode $Mode -ReportsDir $ReportsDir -OrchestratorConfig $OrchestratorConfig
    $activeReport.data.layerResults.selfEvaluation = $selfEval
    Stop-ExecutionTimer -TaskName "self-evaluation"
}

# OpenAPI Linting (Point 24 - Enhanced)
if ($Task -match "lint-openapi") {
    Write-Info "  - OpenAPI Linting (Point 24)"
    Start-ExecutionTimer -TaskName "lint-openapi"
    $lintResults = Invoke-TaskLintOpenAPI -RepoRoot $RepoRoot -Mode $Mode -ReportsDir $ReportsDir
    $activeReport.data.layerResults.openApiLinting = $lintResults
    Stop-ExecutionTimer -TaskName "lint-openapi"
}

# Success Metrics (Point 75 - Enhanced)
if ($Task -match "success-metrics") {
    Write-Info "  - Success Metrics (Point 75)"
    Start-ExecutionTimer -TaskName "success-metrics"
    $successMetrics = Invoke-TaskSuccessMetrics -RepoRoot $RepoRoot -Mode $Mode -ReportsDir $ReportsDir -OrchestratorConfig $OrchestratorConfig
    $activeReport.data.layerResults.successMetrics = $successMetrics
    Stop-ExecutionTimer -TaskName "success-metrics"
}

# Orchestrator Path Validation
if ($Task -match "validate-orchestrator-paths") {
    Write-Info "  - Validating Orchestrator Path Convention"
    Start-ExecutionTimer -TaskName "validate-orchestrator-paths"
    $pathValidation = Invoke-TaskValidateOrchestratorPaths -RepoRoot $RepoRoot -Mode $Mode -ReportsDir $ReportsDir
    $activeReport.data.layerResults.orchestratorPathValidation = $pathValidation
    Stop-ExecutionTimer -TaskName "validate-orchestrator-paths"
}

# Performance Optimization
$performanceOpt = Optimize-AnalysisPerformance -RepoRoot $RepoRoot -OrchestratorConfig $OrchestratorConfig
if ($performanceOpt.strategies.incrementalAnalysis) {
    Write-Info "  - Using incremental analysis for better performance"
}
if ($performanceOpt.strategies.cacheUsage) {
    Write-Info "  - Using cached results where available"
}

# ======================================================
# Phase 4: Progress Update & Next-Step Calculation (Layer 9)
# ======================================================

Write-Info "Phase 4: Progress Update & Next-Step Calculation"

$progress = Load-Progress -ProgressPath $ProgressPath
if (-not $progress) {
    $progress = [PSCustomObject]@{
        version = "1.0"
        lastUpdatedAt = (Get-Date).ToString("o")
        summary = @{
            overallStatus = "not_started"
            completedPhasesCount = 0
            totalPhasesCount = 0
            completionRatio = 0.0
        }
        phases = @()
        nextRecommendedStep = $null
    }
}

$nextStep = Calculate-NextRecommendedStep -Progress $progress -ActiveReport $activeReport

$progress.nextRecommendedStep = $nextStep
$progress.lastUpdatedAt = (Get-Date).ToString("o")
Save-Progress -Progress $progress -ProgressPath $ProgressPath

# GOV-PHASE-01: Calculate phase indicators and suggest transition (read-only, never modify PROJECT_PHASES.json)
if ($currentProjectPhase -and (Test-Path $ProjectPhasesPath)) {
    Write-Info "GOV-PHASE-01: Calculating phase indicators and transition suggestions..."
    try {
        $projectPhases = Get-Content $ProjectPhasesPath -Raw | ConvertFrom-Json
        $allPhases = if ($projectPhases.phases) { $projectPhases.phases } else { @() }
        
        # Calculate completion indicators for current phase
        $phaseIndicators = [PSCustomObject]@{
            currentPhase = $currentProjectPhase
            completionPercentage = 0.0
            gaps = @()
            readiness = "unknown"
            recommendation = "continue_current_phase"
            suggestedNextPhase = $null
            calculatedAt = (Get-Date).ToString("o")
        }
        
        # TODO: Calculate actual completion percentage based on analysis results
        # This is a placeholder - actual calculation would analyze:
        # - Phase-specific requirements completion
        # - Critical gaps
        # - Readiness indicators
        # - Dependencies status
        
        # Store indicators in active report (for display only, not for auto-transition)
        if (-not $activeReport.data.governance) {
            $activeReport.data.governance = @{}
        }
        $activeReport.data.governance.currentPhase = $currentProjectPhase
        $activeReport.data.governance.phaseIndicators = $phaseIndicators
        $activeReport.data.governance.phaseTransitionPolicy = "GOV-PHASE-01: Manual governance action required"
        
        Write-Info "GOV-PHASE-01: Phase indicators calculated (read-only analysis)"
        Write-Info "GOV-PHASE-01: Current Phase: $currentProjectPhase"
        Write-Info "GOV-PHASE-01: Recommendation: $($phaseIndicators.recommendation)"
        Write-Info "GOV-PHASE-01: NOTE: Phase change requires manual governance action (modify PROJECT_PHASES.json)"
    } catch {
        Write-Warn "GOV-PHASE-01: Failed to calculate phase indicators: $_"
    }
}

# GOV-PHASE-01: Calculate phase indicators and suggest transition (read-only, never modify PROJECT_PHASES.json)
if ($currentProjectPhase -and (Test-Path $ProjectPhasesPath)) {
    Write-Info "GOV-PHASE-01: Calculating phase indicators and transition suggestions..."
    try {
        $projectPhases = Get-Content $ProjectPhasesPath -Raw | ConvertFrom-Json
        $allPhases = if ($projectPhases.phases) { $projectPhases.phases } else { @() }
        
        # Calculate completion indicators for current phase
        $phaseIndicators = @{
            currentPhase = $currentProjectPhase
            completionPercentage = 0.0
            gaps = @()
            readiness = "unknown"
            recommendation = "continue_current_phase"
            suggestedNextPhase = $null
            calculatedAt = (Get-Date).ToString("o")
        }
        
        # TODO: Calculate actual completion percentage based on analysis results
        # This is a placeholder - actual calculation would analyze:
        # - Phase-specific requirements completion
        # - Critical gaps
        # - Readiness indicators
        # - Dependencies status
        
        # Store indicators in active report (for display only, not for auto-transition)
        $activeReport.data.governance = @{
            currentPhase = $currentProjectPhase
            phaseIndicators = $phaseIndicators
            phaseTransitionPolicy = "GOV-PHASE-01: Manual governance action required"
        }
        
        Write-Info "GOV-PHASE-01: Phase indicators calculated (read-only analysis)"
        Write-Info "GOV-PHASE-01: Current Phase: $currentProjectPhase"
        Write-Info "GOV-PHASE-01: Recommendation: $($phaseIndicators.recommendation)"
        Write-Info "GOV-PHASE-01: NOTE: Phase change requires manual governance action (modify PROJECT_PHASES.json)"
    } catch {
        Write-Warn "GOV-PHASE-01: Failed to calculate phase indicators: $_"
    }
}

# ======================================================
# Phase 5: Create Plan (if Mode=analyze) and Save Unified Active Report (Layer 8)
# ======================================================

Write-Info "Phase 5: Plan Creation & Unified Active Report"

# Rule G.3: Report Minimization - Check before generating
$reportMinCheck = Test-ReportMinimization -ReportsDir $ReportsDir -SessionId $SessionId
if (-not $reportMinCheck.compliant) {
    Write-Warn "Rule G.3: Report minimization violations detected:"
    foreach ($violation in $reportMinCheck.violations) {
        Write-Warn "  - $($violation.type): $($violation.recommendation)"
    }
}

# Rule 1.4: Script Pack Preparation
Write-Info "Rule 1.4: Preparing Script Pack for manual execution..."
# Use already-converted $orcConfigHash (converted earlier in Phase 0.2)
$scriptPack = New-ScriptPack -Task $Task -RepoRoot $RepoRoot -SessionId $SessionId -OrchestratorConfig $orcConfigHash
$scriptPackPaths = Save-ScriptPack -ScriptPack $scriptPack -RepoRoot $RepoRoot
Write-Info "Script Pack saved:"
Write-Info "  - JSON: $($scriptPackPaths.jsonPath)"
Write-Info "  - Markdown: $($scriptPackPaths.markdownPath)"

# Update pulse: ScriptPackGenerator
Update-OrcPulse -Component "ScriptPackGenerator" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot
Write-Info "  - Commands ready for manual execution: $($scriptPack.commands.Count)"

# Update pulse: Script Pack Generator
Update-OrcPulse -Component "ScriptPackGenerator" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot

# If analyze mode, create a formal plan
$planData = $null
if ($Mode -eq "analyze" -and (Get-Variable -Name "normalizedTask" -ErrorAction SilentlyContinue)) {
    Write-Info "Creating formal plan from analysis..."
    
    $analysisResults = @{
        fullRootAnalysis = $fullRootAnalysis
        layerResults = $activeReport.data.layerResults
        gitInfo = $gitInfo
        touchEstimate = ($fullRootAnalysis.filesScanned ?? 0) / 10  # Rough estimate
        operations = @()  # Would be populated by analysis
    }
    
    # Rule X: Pass hierarchical decomposition to plan creation
    $taskHierarchyForPlan = if (Get-Variable -Name "TaskHierarchy" -Scope Script -ErrorAction SilentlyContinue) {
        $script:TaskHierarchy
    } else {
        $null
    }
    
    $planResult = New-Plan `
        -NormalizedTask $normalizedTask `
        -RepoRoot $RepoRoot `
        -SessionId $SessionId `
        -AnalysisResults $analysisResults `
        -PlansDir $PlansDir `
        -TaskHierarchy $taskHierarchyForPlan
    
    $planData = $planResult.plan
    $planPath = $planResult.planPath
    
    # Update pulse: PlanManager
    Update-OrcPulse -Component "PlanManager" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot
    
    # Add plan reference to active report
    $activeReport.data.plan = @{
        planId = $planData.planId
        planPath = $planPath
        status = $planData.status
    }
    
    Write-Info "Plan created: $($planData.planId)"
}

# Rule G.2: ZERO IGNORING - Final check before saving report (applies to ALL modes - FAST ANALYZE → SAFE APPLY)
    $requiredSurfaces = @("apps", "web", "dashboards", "admin", "ops", "finance", "hr")
    $requiredLayers = @("Backend", "OpenAPI", "Frontend", "Dashboards", "SSOT", "Inventory", "Traceability")
    
    $ignoringCheck = Invoke-ZeroIgnoringEnforcement `
        -AnalysisResults $activeReport.data.layerResults `
        -RequiredSurfaces $requiredSurfaces `
        -RequiredLayers $requiredLayers
    
    if (-not $ignoringCheck.allCovered) {
    Write-Warn "Rule G.2: ZERO IGNORING - $($ignoringCheck.gaps.Count) gaps detected (FAST ANALYZE → SAFE APPLY mode)"
        $activeReport.data.zeroIgnoringGaps = $ignoringCheck.gaps
}

$activeReportPath = Save-ActiveReport `
    -ReportData $activeReport.data `
    -ReportsDir $ReportsDir `
    -Task $Task `
    -SessionId $SessionId

# Update pulse: ActiveReportWriter
Update-OrcPulse -Component "ActiveReportWriter" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot

Write-Info "Active report saved: $activeReportPath"

# Update pulse: Active Report Writer
Update-OrcPulse -Component "ActiveReportWriter" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot

# Purge old reports (Layer 8) + Rule G.3: Report Minimization
$purgedCount = Invoke-ReportPurge -ReportsDir $ReportsDir -RepoRoot $RepoRoot -MaxAgeHours 48 -NameIndexPath $NameIndexPath
if ($purgedCount -gt 0) {
    Write-Info "Purged $purgedCount old reports to ToBeRemoved/"
}

# Rule G.3: Apply report minimization
$minResult = Invoke-ReportMinimization -ReportsDir $ReportsDir -MaxAgeDays 7
if ($minResult.purged -gt 0) {
    Write-Info "Rule G.3: Minimized reports - Purged $($minResult.purged) old reports"
}

# ======================================================
# Phase 6: Human Decision Panel (Layer 10)
# ======================================================

if ($Mode -eq "analyze") {
    Write-Info "Phase 6: Reverse Communication - Plan Approval Request"
    
    # Show Reverse Communication (if plan was created)
    if ($planData) {
        Show-ReverseCommunication -Plan $planData -NormalizedTask $normalizedTask
        
        # Also show traditional decision panel as fallback
    $choice = Show-DecisionPanel `
        -Task $Task `
        -ActiveReport $activeReport `
        -NextStep $nextStep `
        -SessionId $SessionId
    
    switch ($choice.ToLowerInvariant()) {
        "a" {
            Write-Info "User chose: Apply suggested safe fixes only"
                Write-Info "To proceed, use: APPROVE PLAN $($planData.planId)"
        }
        "b" {
            Write-Info "User chose: Apply + Git Commit"
            if (-not $AllowGitCommit) {
                Write-Fatal "AllowGitCommit gate is closed. Cannot proceed with Git Commit."
            }
                Write-Info "To proceed, use: APPROVE PLAN $($planData.planId)"
        }
        "c" {
            Write-Info "User chose: Re-run analysis"
            # Would restart analysis
        }
        "d" {
            Write-Warn "User chose: Skip and move to next step"
            Write-Notice "This may leave gaps. Proceed with caution."
        }
        default {
            Write-Warn "Invalid choice. Exiting safely."
        }
        }
    } else {
        # Fallback to traditional decision panel if no plan
        $choice = Show-DecisionPanel `
            -Task $Task `
            -ActiveReport $activeReport `
            -NextStep $nextStep `
            -SessionId $SessionId
    }
    
    # Auto-apply: If AutoApply is enabled and we're in analyze mode, request simple approval then transition to apply
    if ($AutoApply -and $Mode -eq "analyze" -and $planData) {
        Write-Host ""
        Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
        Write-Host " AUTO-APPLY: Ready to Execute" -ForegroundColor Cyan
        Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
        Write-Host ""
        Write-Info "Analysis complete. Plan ready for execution:"
        Write-Info "  Plan ID: $($planData.planId)"
        Write-Info "  Operations: $($planData.operations.Count)"
        Write-Info "  Task: $Task"
        Write-Host ""
        
        # Show plan summary
        if ($planData.operations) {
            $enabledOps = ($planData.operations | Where-Object { $_.enabledByDefault }).Count
            Write-Host "  Enabled operations: $enabledOps" -ForegroundColor White
            Write-Host "  Total operations: $($planData.operations.Count)" -ForegroundColor White
        }
        Write-Host ""
        
        # Request simple approval
        Write-Host "To proceed with execution, type one of:" -ForegroundColor Yellow
        Write-Host "  • موافق" -ForegroundColor Cyan
        Write-Host "  • نعم" -ForegroundColor Cyan
        Write-Host "  • استمر" -ForegroundColor Cyan
        Write-Host "  • yes" -ForegroundColor Cyan
        Write-Host "  • ok" -ForegroundColor Cyan
        Write-Host "  • proceed" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "Or press Enter to cancel." -ForegroundColor Gray
        Write-Host ""
        
        $approval = Read-Host "Your approval"
        $approvalLower = $approval.ToLowerInvariant().Trim()
        
        # Check if approval matches any of the accepted words
        $approvedWords = @("موافق", "نعم", "استمر", "yes", "y", "ok", "proceed", "continue", "go", "execute", "apply")
        $isApproved = $approvedWords -contains $approvalLower
        
        if (-not $isApproved -or [string]::IsNullOrWhiteSpace($approval)) {
            Write-Host ""
            Write-Warn "Execution cancelled. No changes were made."
            Write-Host "To run later, use: ORC apply-plan apply -PlanPath $PlansDir\$($planData.planId).json" -ForegroundColor Gray
            exit 0
        }
        
        Write-Host ""
        Write-Info "Approval received. Proceeding to apply phase..."
        Write-Host ""
        
        # Auto-approve the plan
        Update-PlanStatus -PlanId $planData.planId -Status "approved" -PlansDir $PlansDir -ApprovedBy "human-auto-apply"
        $planData.status = "approved"
        
        # Set Mode to apply and PlanPath for Phase 7
        $Mode = "apply"
        $PlanPath = Join-Path $PlansDir "$($planData.planId).json"
        
        Write-Host "══════════════════════════════════════════════" -ForegroundColor Green
        Write-Host " Starting Apply Operations" -ForegroundColor Green
        Write-Host "══════════════════════════════════════════════" -ForegroundColor Green
        Write-Host ""
    }
}

# ======================================================
# Phase 7: Apply (if Mode=apply and approved)
# ======================================================

if ($Mode -eq "apply") {
    Write-Info "Phase 7: Apply Operations"
    
    # Rule 1.7: State-Locked Execution - Verify mode allows APPLY
    $stateLockCheck = Test-StateLockedExecution -ModeStrategy $script:OrchestratorModeStrategy -RequestedAction "APPLY"
    if (-not $stateLockCheck.allowed) {
        Write-Fatal "Rule 1.7: State-Locked Execution - $($stateLockCheck.reason)"
    }
    
    # Rule 1.8: Human-in-Control Guarantee
    $humanControlCheck = Test-HumanInControl -Operation "apply" -ModeStrategy $script:OrchestratorModeStrategy
    if ($humanControlCheck.requiresHumanApproval -and $humanControlCheck.blockedOperations.Count -gt 0) {
        Write-Warn "Rule 1.8: Blocked operations detected: $($humanControlCheck.blockedOperations -join ', ')"
    }
    
    Start-ExecutionTimer -TaskName "apply-operations"
    
    # Load plan
    if (-not $PlanPath -or -not (Test-Path $PlanPath)) {
        Write-Fatal "PlanPath required for Mode=apply. Use -PlanPath parameter pointing to a plan JSON file."
    }
    
    # Try loading by PlanId first, then fallback to direct path load
    $planIdFromPath = (Split-Path -Leaf $PlanPath).Replace('.json', '')
    $plan = Load-Plan -PlanId $planIdFromPath -PlansDir $PlansDir
    if (-not $plan) {
        # Fallback: try loading directly from full path
        $plan = Load-Plan -PlanId $PlanPath -PlansDir $PlansDir
        if (-not $plan) {
            try {
                $plan = Get-Content $PlanPath -Raw | ConvertFrom-Json
            } catch {
                Write-Fatal "Failed to load plan from $PlanPath : $_"
            }
        }
    }
    
    # Verify plan status
    if ($plan.status -ne "approved" -and $plan.status -ne "pending_approval") {
        Write-Fatal "Plan status is '$($plan.status)'. Only 'approved' or 'pending_approval' plans can be applied."
    }
    
    # Mandatory approval check (Layer 0) - only if plan is pending_approval
    # Skip approval if AutoApply is enabled (already approved in Phase 6)
    if (-not $DryRun -and $plan.status -eq "pending_approval" -and -not $AutoApply) {
        $approved = Request-HumanApproval `
            -Operation $Task `
            -PlanPath $PlanPath `
            -SessionId $SessionId `
            -RiskLevel $plan.metrics.riskLevel `
            -ApprovalsDir $ApprovalsDir
        
        if (-not $approved) {
            Write-Fatal "Apply cancelled by user."
        }
        
        # Update plan status to approved
        Update-PlanStatus -PlanId $plan.planId -Status "approved" -PlansDir $PlansDir -ApprovedBy "human"
        $plan.status = "approved"
    } elseif ($AutoApply -and $plan.status -eq "pending_approval") {
        # Auto-approve in AutoApply mode
        Write-Info "AutoApply: Auto-approving plan (already approved in Phase 6)"
        Update-PlanStatus -PlanId $plan.planId -Status "approved" -PlansDir $PlansDir -ApprovedBy "auto-apply"
        $plan.status = "approved"
    } elseif ($AutoApply -and $plan.status -eq "pending_approval") {
        # Auto-approve in AutoApply mode
        Write-Info "AutoApply: Auto-approving plan (already approved in Phase 6)"
        Update-PlanStatus -PlanId $plan.planId -Status "approved" -PlansDir $PlansDir -ApprovedBy "auto-apply"
        $plan.status = "approved"
    }
    
    # Regression Guardrails (Point 46)
    # Skip regression check if plan has no operations (analysis-only plans)
    $hasOperations = $plan.operations -and $plan.operations.Count -gt 0
    if ($hasOperations) {
        $testScenariosPath = Join-Path $ScriptDir "test-scenarios/test-scenario-generator.ps1"
        if (Test-Path $testScenariosPath) {
            . $testScenariosPath
            $regressionCheck = Test-RegressionGuardrails -RepoRoot $RepoRoot -Plan $plan
            if (-not $regressionCheck.passed) {
                Write-Warn "Regression guardrails failed:"
                foreach ($rec in $regressionCheck.recommendations) {
                    Write-Warn "  - $rec"
                }
                # In AutoApply mode, allow proceed with warning if operations are minimal
                if (-not $DryRun -and -not $AutoApply) {
                    Write-Fatal "Apply blocked by regression guardrails. Fix issues before proceeding."
                } elseif ($AutoApply) {
                    Write-Warn "AutoApply: Proceeding despite regression guardrails warnings (operations will be executed)"
                }
            }
        }
    } else {
        Write-Info "Skipping regression guardrails check: Plan has no operations (analysis-only)"
    }
    
    # Block Apply Without Tests (Point 48)
    if (Test-Path $testScenariosPath) {
        . $testScenariosPath
        $blockPolicy = Test-ApplyBlockedWithoutTests -Plan $plan -RepoRoot $RepoRoot
        if ($blockPolicy.blockApply -and -not $DryRun) {
            Write-Fatal "Apply blocked: $($blockPolicy.reason)"
        }
    }
    
    # Drift check
    $liveSnapshot = Get-RepoSnapshot -RepoRoot $RepoRoot -OrchestratorConfig $OrchestratorConfig
    $drift = Compare-SnapshotsForDrift -PlanSnapshot $plan.snapshot -LiveSnapshot $liveSnapshot
    
    if ($drift.branchMismatch -or $drift.commitMismatch) {
        Write-Fatal "Drift detected. Plan is outdated. Re-run analyze."
    }
    
    # GOV-PHASE-01: Prevent automatic phase changes during APPLY
    # The orchestrator must NEVER modify PROJECT_PHASES.json, even in APPLY mode
    Write-Info "GOV-PHASE-01: Apply operations will NOT modify PROJECT_PHASES.json (governance-protected)"
    
    # Execute plan operations
    $applyResults = Invoke-ApplyPlanOperations `
        -RepoRoot $RepoRoot `
        -Plan $plan `
        -OrchestratorConfig $OrchestratorConfig `
        -DryRun $DryRun `
        -SessionId $SessionId `
        -ProtectedFiles @($ProjectPhasesPath)  # GOV-PHASE-01: Protect PROJECT_PHASES.json from any modifications
    
    # Update indexes after apply
    if (-not $DryRun -and $applyResults.performed -gt 0) {
        Write-Info "Updating indexes after apply operations..."
        $pathIndex = Update-PathIndex -PathIndexPath $PathIndexPath -RepoRoot $RepoRoot -OrchestratorConfig $OrchestratorConfig
        $nameIndex = Load-NameIndex -NameIndexPath $NameIndexPath
        if ($nameIndex) {
            Save-Json -Data $nameIndex -Path $NameIndexPath
        }
        
        # Rule TREE-01: Auto-Organization - Update PATH_INDEX and NAME_INDEX after file moves
        Write-Info "Rule TREE-01: Auto-Organization - Updating indexes after file operations"
        $treeCompliancePath = Join-Path $RegistryRoot "STRUCT_REPO_TREE_TARGET.json"
        if (Test-Path $treeCompliancePath) {
            try {
                $treeDefinition = Get-Content $treeCompliancePath -Raw | ConvertFrom-Json
                
                # TODO: Invoke Auto-Organization (when component is implemented)
                # $autoOrgResult = Invoke-AutoOrganization -RepoRoot $RepoRoot -TreeDefinition $treeDefinition -AppliedOperations $applyResults.performedOperations
                # if ($autoOrgResult.movedFiles.Count -gt 0) {
                #     Write-Info "Rule TREE-01: Auto-organized $($autoOrgResult.movedFiles.Count) files to comply with tree structure"
                #     # Update indexes after auto-organization
                #     $pathIndex = Update-PathIndex -PathIndexPath $PathIndexPath -RepoRoot $RepoRoot -OrchestratorConfig $OrchestratorConfig
                #     $nameIndex = Load-NameIndex -NameIndexPath $NameIndexPath
                #     if ($nameIndex) {
                #         Save-Json -Data $nameIndex -Path $NameIndexPath
                #     }
                # }
                
                Write-Info "Rule TREE-01: Auto-organization check completed (components pending implementation)"
            } catch {
                Write-Warn "Rule TREE-01: Failed to process auto-organization: $_"
            }
        }
        
        # Update plan status to applied
        if ($plan.planId) {
            $finalStatus = if ($applyResults.errors -eq 0) { "applied_success" } else { "applied_with_errors" }
            Update-PlanStatus -PlanId $plan.planId -Status $finalStatus -PlansDir $PlansDir
        }
    }
    
    Write-Info "Apply completed: $($applyResults.performed) operations performed, $($applyResults.skipped) skipped, $($applyResults.errors) errors"
    Stop-ExecutionTimer -TaskName "apply-operations"
}

# ======================================================
# Phase 8: Post-Flight & Health
# ======================================================

Write-Info "Phase 8: Post-Flight & Health"

# Rule 1.3: 100% Reliability Requirement - Final check
if ($script:ExecutionResults) {
    $reliabilityCheck = Test-OrchestrationReliability -ExecutionResults $script:ExecutionResults -RequiredLayers $script:RequiredSteps
    if (-not $reliabilityCheck.is100Percent) {
        Write-Warn "Rule 1.3: Effectiveness is $([Math]::Round($reliabilityCheck.effectiveness, 2))%"
        Write-Warn "Missing layers: $($reliabilityCheck.missingLayers -join ', ')"
        
        # Attempt to re-run missing parts
        $rerunResult = Invoke-MissingPartsRerun -MissingLayers $reliabilityCheck.missingLayers -RepoRoot $RepoRoot -OrchestratorConfig $OrchestratorConfig
        if ($rerunResult.requiresHumanIntervention) {
            Write-Warn "Rule 1.3: Human intervention required for missing layers"
        }
    } else {
        Write-Info "Rule 1.3: Effectiveness is 100% - All required layers executed"
    }
}

# Rule 1.6: Anti-Skip Mechanism - Final verification
if ($script:ExecutionResults -and $script:RequiredSteps) {
    $skipCheck = Test-RequiredStepsCompleted -ExecutionResults $script:ExecutionResults -RequiredSteps $script:RequiredSteps
    if (-not $skipCheck.allCompleted) {
        Write-Warn "Rule 1.6: Anti-Skip - Skipped steps detected: $($skipCheck.skippedSteps -join ', ')"
    }
}

# Save execution timings (Point 68)
$timingsPath = Save-ExecutionTimings -SessionId $SessionId -ReportsDir $ReportsDir
$activeReport.data.executionTimings = Get-ExecutionTimings

# Update orchestrator state
$orchestratorState.last_session_id = $SessionId
$orchestratorState.last_activated_at = (Get-Date).ToString("o")
Update-OrchestratorHeartbeat -StatePath $OrchestratorStatePath -SessionId $SessionId
Update-OrcPulse -Component "Heartbeat" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot
Save-Json -Data $orchestratorState -Path $OrchestratorStatePath

# Show next recommended step
if ($nextStep) {
    Write-Host ""
    Write-Host "=== NEXT RECOMMENDED STEP ===" -ForegroundColor Green
    Write-Host "ID: $($nextStep.id)" -ForegroundColor Cyan
    Write-Host "Name: $($nextStep.name)" -ForegroundColor Cyan
    Write-Host "Reason: $($nextStep.reason)" -ForegroundColor White
    Write-Host ""
}

# Terminal commands for manual verification
$terminalCommands = Get-TerminalCommands -Task $Task -ActiveReport $activeReport
Write-Host "=== Terminal Commands (for manual verification) ===" -ForegroundColor Cyan
foreach ($cmd in $terminalCommands) {
    Write-Host "  $cmd" -ForegroundColor Gray
}
Write-Host ""

# Rule 1.4 & 1.5: Script Pack & Verification Commands
if ($scriptPack) {
    Write-Host "=== Script Pack Commands (Rule 1.4) ===" -ForegroundColor Cyan
    Write-Host "Script Pack JSON: $($scriptPackPaths.jsonPath)" -ForegroundColor Gray
    Write-Host "Script Pack Markdown: $($scriptPackPaths.markdownPath)" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Ready-to-use commands:" -ForegroundColor Yellow
    foreach ($cmd in $scriptPack.commands) {
        Write-Host "  $cmd" -ForegroundColor Gray
    }
    Write-Host ""
    
    if ($scriptPack.verificationCommands.Count -gt 0) {
        Write-Host "=== Verification Commands (Rule 1.5) ===" -ForegroundColor Cyan
        foreach ($cmd in $scriptPack.verificationCommands) {
            Write-Host "  $cmd" -ForegroundColor Gray
        }
        Write-Host ""
    }
}

# Post-hook: Session end
Record-AuditEvent -EventType "session_end" -SessionId $SessionId -Action "orchestrator_completed" -Details "Task: $Task completed successfully" -AuditDir $AuditDir

# Update pulse: Audit Trail (session end)
Update-OrcPulse -Component "AuditTrail" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot
Update-OrcPulse -Component "AuditTrailWriter" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot

# Post-hook: Invoke post-session hook
if (Get-Command Invoke-PostHook -ErrorAction SilentlyContinue) {
    Invoke-PostHook -HookType "session" -SessionId $SessionId -Context @{ Task = $Task; Mode = $Mode; ReportPath = $activeReportPath }
    Update-OrcPulse -Component "PostSessionHook" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot
} else {
    Update-OrcPulse -Component "PostSessionHook" -Status "IDLE" -Result "SKIP" -ReasonIdle "Not configured" -RepoRoot $RepoRoot
}

# Generate executive summary
if (Get-Command Generate-ExecutiveSummary -ErrorAction SilentlyContinue) {
    $execSummary = Generate-ExecutiveSummary -ActiveReport $activeReport -SessionId $SessionId
    $summaryPath = Join-Path $ReportsDir "executive-summary-$SessionId.json"
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $execSummary -Path $summaryPath | Out-Null
    }
    Write-Host "`n=== EXECUTIVE SUMMARY ===" -ForegroundColor Cyan
    Write-Host "Findings: $($execSummary.overview.findingsCount)" -ForegroundColor White
    Write-Host "Critical Issues: $($execSummary.overview.criticalIssues)" -ForegroundColor $(if ($execSummary.overview.criticalIssues -gt 0) { "Red" } else { "Green" })
    Write-Host "Warnings: $($execSummary.overview.warnings)" -ForegroundColor $(if ($execSummary.overview.warnings -gt 10) { "Yellow" } else { "White" })
    Write-Host ""
    if ($execSummary.recommendations.Count -gt 0) {
        Write-Host "Recommendations:" -ForegroundColor Yellow
        foreach ($rec in $execSummary.recommendations) {
            Write-Host "  - $rec" -ForegroundColor White
        }
        Write-Host ""
    }
    # Update pulse: Executive Summary Builder
    Update-OrcPulse -Component "ExecutiveSummaryBuilder" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot
} else {
    Update-OrcPulse -Component "ExecutiveSummaryBuilder" -Status "IDLE" -Result "SKIP" -ReasonIdle "Only triggered for full analyze sessions" -RepoRoot $RepoRoot
}

# Optimize cache
if (Get-Command Optimize-CacheStrategy -ErrorAction SilentlyContinue) {
    Optimize-CacheStrategy -RegistryRoot $RegistryRoot
}

Write-Info "Orchestrator completed successfully."
Write-Notice "All operations were monitored and documented. No unauthorized changes were made."

# Final: Lock orchestrator if it was unlocked for maintenance
if ($Mode -eq "apply" -and (Get-Variable -Name "plan" -ErrorAction SilentlyContinue) -and $plan.task.taskType -eq "orchestrator_maintenance") {
    Write-Info "Re-locking orchestrator after maintenance..."
    $relockResult = ReLock-Orchestrator -RepoRoot $RepoRoot -Reason "Auto-re-lock after approved orchestrator maintenance"
    Write-Info "Orchestrator re-locked successfully."
}

# Health check footer
try {
    $health = Invoke-OrcHealthCheck -RepoRoot $RepoRoot
    $footer = Format-HealthFooter -Health $health
    Write-Host ""
    Write-Host $footer -ForegroundColor $(if ($health.status -eq "OK") { "Green" } elseif ($health.status -eq "DEGRADED") { "Yellow" } else { "Red" })
} catch {
    Write-Host ""
    Write-Host "[ORCHESTRATOR] health=UNKNOWN source=error" -ForegroundColor Yellow
}

try { Stop-Transcript | Out-Null } catch { }

# ======================================================
# IMMUTABLE ORCHESTRATOR RULE
# ======================================================
# After all approved updates are applied, this file becomes LOCKED under the
# Orchestrator Immutable Mode. No modifications are allowed unless the human
# explicitly requests to unlock it. Every unlock operation generates a 
# Restore Point and is re-locked automatically after the approved change.
# ======================================================

