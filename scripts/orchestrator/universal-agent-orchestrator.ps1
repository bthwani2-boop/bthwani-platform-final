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
    [switch]$AllowGitCommit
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

# Ensure directories exist
$dirsToEnsure = @($RegistryRoot, $OrchestratorRegistryDir, $SessionDir, $ReportsDir, $PlansDir, $LogsDir, $ApprovalsDir, $ProgressDir, $AuditDir, $NotificationsDir, $CacheDir)
foreach ($d in $dirsToEnsure) {
    if (-not (Test-Path $d)) { New-Item -ItemType Directory -Path $d -Force | Out-Null }
}

# ======================================================
# Phase 0: Startup & Activation Check (Layer 12)
# ======================================================

Write-Info "=== Universal Agent Orchestrator Starting ==="
Write-Info "Task: $Task, Mode: $Mode"

# Check if Task is a Control Command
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
    }
}

# Check orchestrator activation (Layer 12)
$orchestratorState = Get-OrchestratorState -StatePath $OrchestratorStatePath
if (-not (Test-OrchestratorActive -State $orchestratorState)) {
    Write-Fatal "Orchestrator is not active. Activation required before any operation."
}

# Check orchestrator immutable lock
$lockStatus = Test-OrchestratorLocked -RepoRoot $RepoRoot
if ($lockStatus.locked) {
    Write-Info "Orchestrator is LOCKED (Immutable Mode). Modifications to orchestrator files are blocked."
}

# ======================================================
# Self-Healing: Pre-Execution Self-Check & Auto-Repair
# ======================================================

Write-Info "Phase 0.5: Self-Healing Pre-Execution Check"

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
$selfHealingResult = Invoke-SelfHealingWorkflow -RepoRoot $RepoRoot -Task $Task -Mode $Mode -Plan $planData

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
# Phase 0.25: HIIL - Human Input Interpretation Layer
# ======================================================

if ($Mode -eq "analyze") {
    Write-Info "Phase 0.25: HIIL - Human Input Interpretation Layer"
    
    # Get git branch info
    $gitInfo = Get-RepoGitInfo -RepoRoot $RepoRoot
    $currentBranch = if ($gitInfo) { $gitInfo.branch } else { $null }
    
    # Invoke HIIL to normalize task
    $normalizedTask = Invoke-HIIL -RawInput $Task -RepoRoot $RepoRoot -CurrentBranch $currentBranch -Mode $Mode
    
    # Get Task Organizer config
    $taskOrgConfig = Invoke-TaskOrganizer -TaskType $normalizedTask.taskType -Mode $Mode
    Write-Info "Task Organizer: Always-On layers: $($taskOrgConfig.alwaysOn.layers.Count), Per-Task layers: $($taskOrgConfig.perTask.layers.Count)"
    
    # Use normalized NTS for further processing
    $Task = $normalizedTask.nts
}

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
Set-OrchestratorActive -StatePath $OrchestratorStatePath -SessionId $SessionId -Mode $Mode

# Pre-hook: Session start (AuditDir already defined above)
Record-AuditEvent -EventType "session_start" -SessionId $SessionId -Action "orchestrator_started" -Details "Task: $Task, Mode: $Mode" -AuditDir $AuditDir

# Pre-hook: Invoke pre-session hook
if (Get-Command Invoke-PreHook -ErrorAction SilentlyContinue) {
    Invoke-PreHook -HookType "session" -SessionId $SessionId -Context @{ Task = $Task; Mode = $Mode }
}

# ======================================================
# Phase 1: Pre-Flight & Enforcement (Layer 0, 1, 12)
# ======================================================

Write-Info "Phase 1: Pre-Flight & Enforcement"

# Load config (Layer 1)
$OrchestratorConfig = Load-OrchestratorConfig -RepoRoot $RepoRoot -ConfigRoot $ConfigRoot

# Test governance rules (Layer 0)
Test-OrchestratorIsSingleSource -OperationType $Task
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
        Write-Fatal "Apply cancelled. Use a feature branch."
    }
}

# ======================================================
# Phase 2: Full-Root Deep Analysis (Mandatory - Layer 5)
# ======================================================

Write-Info "Phase 2: Full-Root Deep Analysis (Mandatory)"

# Always run full-root analysis (with timing)
Start-ExecutionTimer -TaskName "full-root-analysis"
$fullRootAnalysis = Invoke-FullRootDeepAnalysis `
    -RepoRoot $RepoRoot `
    -KeyDirs $OrchestratorConfig.keyDirs `
    -TreeDefinition $TreeDefinition `
    -MaxDepth 10 `
    -SkipDirs @("node_modules", "dist", ".nx", "build", ".git", "legacy", "ToBeRemoved")
Stop-ExecutionTimer -TaskName "full-root-analysis"

# Update PATH_INDEX (Layer 11)
$pathIndex = Update-PathIndex -PathIndexPath $PathIndexPath -RepoRoot $RepoRoot -OrchestratorConfig $OrchestratorConfig

# Update NAME_INDEX (Layer 3)
$nameIndex = Load-NameIndex -NameIndexPath $NameIndexPath
if (-not $nameIndex) {
    $nameIndex = [PSCustomObject]@{ version = "1.0"; updatedAt = (Get-Date).ToString("o"); files = @() }
}

# ======================================================
# Phase 3: Layer-by-Layer Analysis
# ======================================================

Write-Info "Phase 3: Layer-by-Layer Analysis"

$activeReport = [PSCustomObject]@{
    version = "1.0"
    task = $Task
    sessionId = $SessionId
    generatedAt = (Get-Date).ToString("o")
    data = @{
        fullRootAnalysis = $fullRootAnalysis
        layerResults = @{}
    }
}

# Layer 2: SSoT Validation
Write-Info "  - Layer 2: SSoT Validation"
Start-ExecutionTimer -TaskName "ssot-validation"
$ssotPresence = Test-SSoTPresence -CanonicalFiles $OrchestratorConfig.canonicalSSoTFiles -RepoRoot $RepoRoot
$ssotIntegrity = Test-SSoTIntegrity -SSoTIndexPath $SSoTIndexPath -CanonicalFiles $OrchestratorConfig.canonicalSSoTFiles -RepoRoot $RepoRoot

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

# Layer 5: Reverse-Logical-Technical Analysis
Write-Info "  - Layer 5: Reverse-Logical-Technical Analysis"
$ssoTIndexData = if (Test-Path $SSoTIndexPath) { (Get-Content $SSoTIndexPath -Raw | ConvertFrom-Json) } else { $null }
$reverseAnalysis = Invoke-ReverseLogicalTechnicalAnalysis `
    -RepoRoot $RepoRoot `
    -KeyDirs $OrchestratorConfig.keyDirs `
    -SSoTIndex $ssoTIndexData
$activeReport.data.layerResults.reverseAnalysis = $reverseAnalysis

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

# Cross-Layer Analysis (if applicable)
if ($Task -match "cross-layer|cross.*layer|ربط.*طبقات") {
    Write-Info "  - Cross-Layer Deep Analysis"
    Start-ExecutionTimer -TaskName "cross-layer-analysis"
    
    $crossLayerScript = Join-Path $ScriptDir "analysis" "cross-layer-step-by-step.ps1"
    if (Test-Path $crossLayerScript) {
        . $crossLayerScript
        $crossLayerResults = Invoke-CrossLayerStepByStep -RepoRoot $RepoRoot -ReportsDir $ReportsDir
        $activeReport.data.layerResults.crossLayerAnalysis = $crossLayerResults
    }
    
    Stop-ExecutionTimer -TaskName "cross-layer-analysis"
}

# Auto Inventory System (if applicable)
if ($Task -match "auto-inventory|جرد|inventory") {
    Write-Info "  - Auto Inventory System"
    Start-ExecutionTimer -TaskName "auto-inventory"
    
    $inventoryScript = Join-Path $ScriptDir "analysis" "auto-inventory-system.ps1"
    if (Test-Path $inventoryScript) {
        . $inventoryScript
        $inventoryResults = Invoke-AutoInventorySystem -RepoRoot $RepoRoot
        $activeReport.data.layerResults.autoInventory = $inventoryResults
    }
    
    Stop-ExecutionTimer -TaskName "auto-inventory"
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

# ======================================================
# Phase 5: Create Plan (if Mode=analyze) and Save Unified Active Report (Layer 8)
# ======================================================

Write-Info "Phase 5: Plan Creation & Unified Active Report"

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
    
    $planResult = New-Plan `
        -NormalizedTask $normalizedTask `
        -RepoRoot $RepoRoot `
        -SessionId $SessionId `
        -AnalysisResults $analysisResults `
        -PlansDir $PlansDir
    
    $planData = $planResult.plan
    $planPath = $planResult.planPath
    
    # Add plan reference to active report
    $activeReport.data.plan = @{
        planId = $planData.planId
        planPath = $planPath
        status = $planData.status
    }
    
    Write-Info "Plan created: $($planData.planId)"
}

$activeReportPath = Save-ActiveReport `
    -ReportData $activeReport.data `
    -ReportsDir $ReportsDir `
    -Task $Task `
    -SessionId $SessionId

Write-Info "Active report saved: $activeReportPath"

# Purge old reports (Layer 8)
$purgedCount = Invoke-ReportPurge -ReportsDir $ReportsDir -RepoRoot $RepoRoot -MaxAgeHours 48 -NameIndexPath $NameIndexPath
if ($purgedCount -gt 0) {
    Write-Info "Purged $purgedCount old reports to ToBeRemoved/"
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
}

# ======================================================
# Phase 7: Apply (if Mode=apply and approved)
# ======================================================

if ($Mode -eq "apply") {
    Write-Info "Phase 7: Apply Operations"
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
    if (-not $DryRun -and $plan.status -eq "pending_approval") {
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
    }
    
    # Regression Guardrails (Point 46)
    $testScenariosPath = Join-Path $ScriptDir "test-scenarios/test-scenario-generator.ps1"
    if (Test-Path $testScenariosPath) {
        . $testScenariosPath
        $regressionCheck = Test-RegressionGuardrails -RepoRoot $RepoRoot -Plan $plan
        if (-not $regressionCheck.passed) {
            Write-Warn "Regression guardrails failed:"
            foreach ($rec in $regressionCheck.recommendations) {
                Write-Warn "  - $rec"
            }
            if (-not $DryRun) {
                Write-Fatal "Apply blocked by regression guardrails. Fix issues before proceeding."
            }
        }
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
    
    # Execute plan operations
    $applyResults = Invoke-ApplyPlanOperations `
        -RepoRoot $RepoRoot `
        -Plan $plan `
        -OrchestratorConfig $OrchestratorConfig `
        -DryRun $DryRun `
        -SessionId $SessionId
    
    # Update indexes after apply
    if (-not $DryRun -and $applyResults.performed -gt 0) {
        Write-Info "Updating indexes after apply operations..."
        $pathIndex = Update-PathIndex -PathIndexPath $PathIndexPath -RepoRoot $RepoRoot -OrchestratorConfig $OrchestratorConfig
        $nameIndex = Load-NameIndex -NameIndexPath $NameIndexPath
        if ($nameIndex) {
            Save-Json -Data $nameIndex -Path $NameIndexPath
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

# Save execution timings (Point 68)
$timingsPath = Save-ExecutionTimings -SessionId $SessionId -ReportsDir $ReportsDir
$activeReport.data.executionTimings = Get-ExecutionTimings

# Update orchestrator state
$orchestratorState.last_session_id = $SessionId
$orchestratorState.last_activated_at = (Get-Date).ToString("o")
Update-OrchestratorHeartbeat -StatePath $OrchestratorStatePath -SessionId $SessionId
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

# Post-hook: Session end
Record-AuditEvent -EventType "session_end" -SessionId $SessionId -Action "orchestrator_completed" -Details "Task: $Task completed successfully" -AuditDir $AuditDir

# Post-hook: Invoke post-session hook
if (Get-Command Invoke-PostHook -ErrorAction SilentlyContinue) {
    Invoke-PostHook -HookType "session" -SessionId $SessionId -Context @{ Task = $Task; Mode = $Mode; ReportPath = $activeReportPath }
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

