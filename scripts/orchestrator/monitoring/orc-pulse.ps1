# ======================================================
# Orchestrator Pulse System - Real-Time Heartbeat Model
# ======================================================
# نظام نبضات الأوركسترا - نموذج نبضات القلب اللحظي
# ======================================================

<#
.SYNOPSIS
    Orchestrator Pulse System - Real-Time Heartbeat Model
    Provides instant, accurate view of orchestrator state without historical accumulation

.DESCRIPTION
    This module implements the Orchestrator Pulse System:
    - Lightweight pulse recording (last run, result, status)
    - Single pulse state file (orc-pulse.json)
    - Instant pulse view via 'orc' command
    - No historical data, no counters, no long logs

    Each operational unit (Guard, Rule, Layer, Analysis, Protection) sends a "Pulse"
    when executed, recording only:
    - Last execution time
    - Execution result
    - Current activity status
#>

# ======================================================
# Pulse State File Path
# ======================================================

function Get-OrcPulsePath {
    <#
    .SYNOPSIS
        Returns the path to the orchestrator pulse state file
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $pulseDir = Join-Path $RepoRoot "registry\orchestrator"
    if (-not (Test-Path $pulseDir)) {
        New-Item -ItemType Directory -Path $pulseDir -Force | Out-Null
    }
    
    return Join-Path $pulseDir "orc-pulse.json"
}

# ======================================================
# Update Pulse
# ======================================================

function Update-OrcPulse {
    <#
    .SYNOPSIS
        Updates the pulse state for a component
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$Component,
        
        [Parameter(Mandatory = $true)]
        [ValidateSet("ACTIVE", "IDLE", "ERROR", "NEVER_RUN")]
        [string]$Status,
        
        [Parameter(Mandatory = $false)]
        [ValidateSet("PASS", "FAIL", "WARN", "SKIP")]
        [string]$Result = "PASS",
        
        [Parameter(Mandatory = $false)]
        [string]$ReasonIdle = $null,
        
        [Parameter(Mandatory = $false)]
        [string]$RepoRoot = $null
    )
    
    if (-not $RepoRoot) {
        $RepoRoot = (Get-Location).ProviderPath
    }
    
    $pulsePath = Get-OrcPulsePath -RepoRoot $RepoRoot
    
    # Load existing pulse state
    $pulseState = @{
        version = "1.0"
        lastUpdated = (Get-Date).ToString("o")
        components = @{}
    }
    
    if (Test-Path $pulsePath) {
        try {
            $existing = Get-Content $pulsePath -Raw | ConvertFrom-Json
            if ($existing.components) {
                # Convert PSCustomObject to hashtable
                $componentsHash = @{}
                $existing.components.PSObject.Properties | ForEach-Object {
                    $componentsHash[$_.Name] = $_.Value
                }
                $pulseState.components = $componentsHash
            }
        } catch {
            Write-Warn "Failed to load existing pulse state: $_"
        }
    }
    
    # Update component pulse
    $pulseState.components[$Component] = @{
        status = $Status
        lastRun = (Get-Date).ToString("o")
        lastResult = $Result
        reasonIdle = $ReasonIdle
    }
    
    # Save pulse state
    try {
        $json = $pulseState | ConvertTo-Json -Depth 10
        $json | Out-File -FilePath $pulsePath -Encoding UTF8 -Force
    } catch {
        Write-Warn "Failed to save pulse state: $_"
    }
}

# ======================================================
# Pulse View - Display
# ======================================================

function Invoke-OrchestratorPulseView {
    <#
    .SYNOPSIS
        Displays the Orchestrator Pulse View (invoked by 'orc' command)
    #>
    param(
        [Parameter(Mandatory = $false)]
        [string]$RepoRoot = $null
    )
    
    if (-not $RepoRoot) {
        $RepoRoot = (Get-Location).ProviderPath
    }
    
    $pulsePath = Get-OrcPulsePath -RepoRoot $RepoRoot
    
    # Load pulse state
    $pulseState = $null
    if (Test-Path $pulsePath) {
        try {
            $pulseState = Get-Content $pulsePath -Raw | ConvertFrom-Json
        } catch {
            Write-Warn "Failed to load pulse state: $_"
        }
    }
    
    # Get expected components list (even if no pulse data yet)
    # Organized by orchestrator layers and components
    $expectedComponents = @{
        # === CORE LAYER (Layer 1) ===
        "OrchestratorCore" = "Core orchestrator activation and state"
        "ImmutableLock" = "Orchestrator immutable lock status"
        "ConfigLoader" = "Orchestrator configuration loader"
        "CacheManager" = "Cache management system"
        "ExecutionTimer" = "Execution timing and performance tracking"
        "SelfEvaluation" = "Self-evaluation and metrics"
        "SuccessMetrics" = "Success metrics tracking"
        "PerformanceOptimizer" = "Performance optimization"
        "CommandSimplifier" = "Command simplification layer"
        "HealthChecker" = "Orchestrator health checking"
        "OrchestratorPathValidator" = "Orchestrator path validation"
        "SelfHealing" = "Self-healing mechanisms"
        "RestorePoints" = "Restore points management"
        "HIIL" = "Human Input Interpretation Layer"
        "TaskOrganizer" = "Task organization and planning"
        "PlanManager" = "Plan management system"
        "RepoStateAssessor" = "Repository state assessment (Rule 0)"
        "ExecutionFirstEnforcer" = "Execution-first enforcement (Rule 1)"
        "GlobalGuards" = "Global guards validation (Rule G.1)"
        
        # === SSoT LAYER (Layer 2) ===
        "SSoTValidator" = "Single Source of Truth validator"
        "MasterFilesManager" = "Master files management"
        "APIValidator" = "API validation"
        "OperationsUniverseValidator" = "Operations universe validation"
        "OpenAPILinter" = "OpenAPI linting"
        
        # === NAMING LAYER (Layer 3) ===
        "NamingEnforcer" = "Naming convention enforcement"
        "NameIndexManager" = "Name index management"
        "LifecycleHandler" = "Lifecycle handling"
        
        # === DEPENDENCIES LAYER (Layer 4) ===
        "DependencyScanner" = "Dependency scanning"
        "VersionConflictDetector" = "Version conflict detection"
        
        # === ANALYSIS LAYER (Layer 5) ===
        "FullRootAnalysis" = "Full root analysis"
        "ReverseLogicalTechnical" = "Reverse logical-technical analysis"
        "SnapshotGenerator" = "Snapshot generation"
        "CodeAnalyzer" = "Code analysis"
        "IncrementalAnalyzer" = "Incremental analysis"
        
        # === BLOL LAYER (Layer 6) ===
        "BusinessLogicGraph" = "Business logic graph"
        "MissingLogicValidator" = "Missing logic validation"
        "DataLoader" = "Data loading"
        
        # === UI/UX LAYER (Layer 7) ===
        "UIConsistencyChecker" = "UI consistency checking"
        
        # === REPORTS LAYER (Layer 8) ===
        "ReportManager" = "Report management"
        "ReportPurger" = "Report purging"
        "ReportVisualizer" = "Report visualization"
        "ActiveReportWriter" = "Active report generation"
        "ExecutiveSummaryBuilder" = "Executive summary generation"
        
        # === PROGRESS LAYER (Layer 9) ===
        "ProgressTracker" = "Progress tracking"
        "NextStepCalculator" = "Next step calculation"
        
        # === DECISIONS LAYER (Layer 10) ===
        "DecisionPanel" = "Decision panel"
        "RiskAssessor" = "Risk assessment"
        
        # === GUARDS LAYER (Layer 11) ===
        "PathIndexManager" = "Path index management"
        "GitSafeGuard" = "Git operations safety guard"
        "TerminalGuard" = "Terminal operations guard"
        "ScriptDiscovery" = "Script discovery"
        "OrchestratorPathGuard" = "Orchestrator path validation guard"
        
        # === ENFORCEMENT LAYER (Layer 12) ===
        "ActivationManager" = "Activation management"
        "Heartbeat" = "Heartbeat tracking"
        "AuditTrail" = "Audit trail recording"
        "AuditTrailWriter" = "Audit trail writing"
        
        # === MODE & STRATEGY ===
        "ModeSelector" = "Repo state assessment and mode selection (Rule 0)"
        "CHAOTIC_ANALYZE_ONLY" = "CHAOTIC_ANALYZE_ONLY profile enforcement"
        "SelfHealingWorkflow" = "Self-healing pre-execution check"
        "ContinuousTaskEnforcement" = "Continuous task enforcement (Rule 1.2)"
        "ScriptPackGenerator" = "Script pack preparation (Rule 1.4)"
        
        # === INTEGRATION & HOOKS ===
        "PreSessionHook" = "Pre-session hook execution"
        "PostSessionHook" = "Post-session hook execution"
        "HooksManager" = "Hooks management"
        
        # === MONITORING ===
        "MetricsDashboard" = "Metrics dashboard"
    }
    
    # If no pulse data, show expected components as NEVER_RUN
    if (-not $pulseState -or -not $pulseState.components) {
        Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
        Write-Host " UNIVERSAL ORCHESTRATOR PULSE MONITOR  (orc)" -ForegroundColor Cyan
        Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
        Write-Host "Time   : $((Get-Date).ToString('o'))" -ForegroundColor White
        Write-Host "Status : ? NO PULSE DATA YET" -ForegroundColor Yellow
        Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "[EXPECTED COMPONENTS - NEVER RUN]" -ForegroundColor Yellow
        Write-Host "The following components are expected but have not run yet:" -ForegroundColor Gray
        Write-Host ""
        
        foreach ($compName in $expectedComponents.Keys) {
            Write-Host "  ? $($compName.PadRight(30)) : NEVER_RUN" -ForegroundColor Yellow
            Write-Host "     Description : $($expectedComponents[$compName])" -ForegroundColor Gray
            Write-Host "     Reason Idle? : Run orchestrator at least once to generate pulse data" -ForegroundColor Gray
            Write-Host ""
        }
        
        Write-Host "[SUMMARY]" -ForegroundColor Yellow
        Write-Host "  Orchestrator Status : ? NO DATA" -ForegroundColor Yellow
        Write-Host "  Components          : $($expectedComponents.Count) expected, 0 with pulse data" -ForegroundColor White
        Write-Host "  Recommendation      : Run a full orchestrator session to initialize pulse data" -ForegroundColor Gray
        Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
        Write-Host "End of Orchestrator Pulse (orc)" -ForegroundColor Cyan
        Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
        Write-Host ""
        return
    }
    
    # Get current session info
    $orchestratorStatePath = Join-Path $RepoRoot "registry\orchestrator\orchestrator-state.json"
    $currentSession = $null
    $currentMode = "UNKNOWN"
    
    if (Test-Path $orchestratorStatePath) {
        try {
            $state = Get-Content $orchestratorStatePath -Raw | ConvertFrom-Json
            $currentSession = $state.last_session_id
            $currentMode = if ($state.mode) { $state.mode } else { "UNKNOWN" }
        } catch {
            # Ignore
        }
    }
    
    # Calculate age helper
    function Get-PulseAge {
        param([string]$LastRun)
        if (-not $LastRun) { return "UNKNOWN" }
        try {
            $lastRunTime = [DateTime]::Parse($LastRun)
            $age = (Get-Date) - $lastRunTime
            if ($age.TotalSeconds -lt 60) {
                return "$([Math]::Round($age.TotalSeconds))s ago"
            } elseif ($age.TotalMinutes -lt 60) {
                return "$([Math]::Round($age.TotalMinutes))m ago"
            } elseif ($age.TotalHours -lt 24) {
                return "$([Math]::Round($age.TotalHours))h ago"
            } else {
                return "$([Math]::Round($age.TotalDays))d ago"
            }
        } catch {
            return "UNKNOWN"
        }
    }
    
    # Get status symbol
    function Get-StatusSymbol {
        param([string]$Status)
        switch ($Status) {
            "ACTIVE" { return "♥" }
            "IDLE" { return "◯" }
            "ERROR" { return "!" }
            "NEVER_RUN" { return "?" }
            default { return "○" }
        }
    }
    
    # Determine overall status
    $overallStatus = "STABLE"
    $statusColor = "Green"
    $statusSymbol = "♥"
    
    if ($components.Count -gt 0) {
        $errorComponents = $components | Where-Object { 
            $data = if ($_.Value -is [PSCustomObject]) { $_.Value } else { $_.Value }
            $data.status -eq "ERROR" 
        }
        if ($errorComponents.Count -gt 0) {
            $overallStatus = "DEGRADED"
            $statusColor = "Red"
            $statusSymbol = "!"
        } elseif ($components.Count -lt 5) {
            $overallStatus = "INITIALIZING"
            $statusColor = "Yellow"
            $statusSymbol = "◯"
        }
    } else {
        $overallStatus = "NO DATA"
        $statusColor = "Yellow"
        $statusSymbol = "?"
    }
    
    # Display header
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host " UNIVERSAL ORCHESTRATOR PULSE MONITOR  (orc)" -ForegroundColor Cyan
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host "Time   : $((Get-Date).ToString('o'))" -ForegroundColor White
    if ($currentSession) {
        Write-Host "Session: $currentSession" -ForegroundColor White
    }
    Write-Host "Mode   : $currentMode" -ForegroundColor White
    Write-Host "Status : $statusSymbol $overallStatus" -ForegroundColor $statusColor
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host ""
    
    # Group components by category
    # Handle both hashtable and PSCustomObject formats
    $components = @()
    if ($pulseState.components -is [hashtable]) {
        foreach ($key in $pulseState.components.Keys) {
            $components += [PSCustomObject]@{
                Name = $key
                Value = $pulseState.components[$key]
            }
        }
    } elseif ($pulseState.components -is [PSCustomObject]) {
        $components = $pulseState.components.PSObject.Properties | ForEach-Object {
            [PSCustomObject]@{
                Name = $_.Name
                Value = $_.Value
            }
        }
    } else {
        # Fallback: try to enumerate
        $components = $pulseState.components | Get-Member -MemberType NoteProperty | ForEach-Object {
            [PSCustomObject]@{
                Name = $_.Name
                Value = $pulseState.components.$($_.Name)
            }
        }
    }
    
    # Helper function to display component
    function Display-Component {
        param(
            [string]$Name,
            [object]$Data,
            [string]$Description = $null
        )
        
        $status = if ($Data.status) { $Data.status } else { "NEVER_RUN" }
        $symbol = Get-StatusSymbol -Status $status
        $lastRun = if ($Data.lastRun) { $Data.lastRun } else { "NEVER" }
        $age = if ($lastRun -ne "NEVER") { Get-PulseAge -LastRun $lastRun } else { "NEVER" }
        $lastResult = if ($Data.lastResult) { $Data.lastResult } else { "UNKNOWN" }
        
        $color = switch ($status) {
            "ACTIVE" { "Green" }
            "ERROR" { "Red" }
            "IDLE" { "Yellow" }
            default { "Yellow" }
        }
        
        Write-Host "  $symbol $($Name.PadRight(30)) : $status" -ForegroundColor $color
        if ($Description) {
            Write-Host "     Description : $Description" -ForegroundColor Gray
        }
        if ($lastRun -ne "NEVER") {
            Write-Host "     Last Run     : $lastRun ($age)" -ForegroundColor Gray
            if ($lastResult -ne "UNKNOWN") {
                Write-Host "     Result       : $lastResult" -ForegroundColor $(if ($lastResult -eq "PASS") { "Green" } else { "Yellow" })
            }
        }
        if ($Data.reasonIdle) {
            Write-Host "     Reason Idle? : $($Data.reasonIdle)" -ForegroundColor Gray
        }
    }
    
    # Helper function to display layer section
    function Display-LayerSection {
        param(
            [string]$LayerName,
            [array]$ComponentNames,
            [array]$Components,
            [hashtable]$ExpectedComponents
        )
        
        Write-Host "[$LayerName]" -ForegroundColor Yellow
        
        $foundAny = $false
        foreach ($compName in $ComponentNames) {
            $comp = $Components | Where-Object { $_.Name -eq $compName }
            if ($comp) {
                $foundAny = $true
                $data = if ($comp.Value -is [PSCustomObject]) { $comp.Value } else { $comp.Value }
                $desc = if ($ExpectedComponents.ContainsKey($compName)) { $ExpectedComponents[$compName] } else { $null }
                Display-Component -Name $compName -Data $data -Description $desc
            } elseif ($ExpectedComponents.ContainsKey($compName)) {
                # Show as NEVER_RUN if expected but not found
                $desc = $ExpectedComponents[$compName]
                Display-Component -Name $compName -Data @{status="NEVER_RUN"; reasonIdle="Not executed yet"} -Description $desc
            }
        }
        
        if (-not $foundAny) {
            Write-Host "  (No components with pulse data)" -ForegroundColor Gray
        }
        Write-Host ""
    }
    
    # === LAYER 1: CORE ===
    Display-LayerSection -LayerName "LAYER 1: CORE" `
        -ComponentNames @("OrchestratorCore", "ImmutableLock", "ConfigLoader", "CacheManager", "ExecutionTimer", "SelfEvaluation", "SuccessMetrics", "PerformanceOptimizer", "CommandSimplifier", "HealthChecker", "OrchestratorPathValidator", "SelfHealing", "RestorePoints", "HIIL", "TaskOrganizer", "PlanManager", "RepoStateAssessor", "ExecutionFirstEnforcer", "GlobalGuards") `
        -Components $components `
        -ExpectedComponents $expectedComponents
    
    # === MODE & STRATEGY ===
    Display-LayerSection -LayerName "MODE & STRATEGY" `
        -ComponentNames @("ModeSelector", "CHAOTIC_ANALYZE_ONLY", "SelfHealingWorkflow", "ContinuousTaskEnforcement", "ScriptPackGenerator") `
        -Components $components `
        -ExpectedComponents $expectedComponents
    
    # === LAYER 2: SSoT ===
    Display-LayerSection -LayerName "LAYER 2: SSoT (Single Source of Truth)" `
        -ComponentNames @("SSoTValidator", "MasterFilesManager", "APIValidator", "OperationsUniverseValidator", "OpenAPILinter") `
        -Components $components `
        -ExpectedComponents $expectedComponents
    
    # === LAYER 3: NAMING ===
    Display-LayerSection -LayerName "LAYER 3: NAMING" `
        -ComponentNames @("NamingEnforcer", "NameIndexManager", "LifecycleHandler") `
        -Components $components `
        -ExpectedComponents $expectedComponents
    
    # === LAYER 4: DEPENDENCIES ===
    Display-LayerSection -LayerName "LAYER 4: DEPENDENCIES" `
        -ComponentNames @("DependencyScanner", "VersionConflictDetector") `
        -Components $components `
        -ExpectedComponents $expectedComponents
    
    # === LAYER 5: ANALYSIS ===
    Display-LayerSection -LayerName "LAYER 5: ANALYSIS" `
        -ComponentNames @("FullRootAnalysis", "ReverseLogicalTechnical", "SnapshotGenerator", "CodeAnalyzer", "IncrementalAnalyzer") `
        -Components $components `
        -ExpectedComponents $expectedComponents
    
    # === LAYER 6: BLOL ===
    Display-LayerSection -LayerName "LAYER 6: BLOL (Business Logic)" `
        -ComponentNames @("BusinessLogicGraph", "MissingLogicValidator", "DataLoader") `
        -Components $components `
        -ExpectedComponents $expectedComponents
    
    # === LAYER 7: UI/UX ===
    Display-LayerSection -LayerName "LAYER 7: UI/UX" `
        -ComponentNames @("UIConsistencyChecker") `
        -Components $components `
        -ExpectedComponents $expectedComponents
    
    # === LAYER 8: REPORTS ===
    Display-LayerSection -LayerName "LAYER 8: REPORTS" `
        -ComponentNames @("ReportManager", "ReportPurger", "ReportVisualizer", "ActiveReportWriter", "ExecutiveSummaryBuilder") `
        -Components $components `
        -ExpectedComponents $expectedComponents
    
    # === LAYER 9: PROGRESS ===
    Display-LayerSection -LayerName "LAYER 9: PROGRESS" `
        -ComponentNames @("ProgressTracker", "NextStepCalculator") `
        -Components $components `
        -ExpectedComponents $expectedComponents
    
    # === LAYER 10: DECISIONS ===
    Display-LayerSection -LayerName "LAYER 10: DECISIONS" `
        -ComponentNames @("DecisionPanel", "RiskAssessor") `
        -Components $components `
        -ExpectedComponents $expectedComponents
    
    # === LAYER 11: GUARDS ===
    Display-LayerSection -LayerName "LAYER 11: GUARDS" `
        -ComponentNames @("PathIndexManager", "GitSafeGuard", "TerminalGuard", "ScriptDiscovery", "OrchestratorPathGuard") `
        -Components $components `
        -ExpectedComponents $expectedComponents
    
    # === LAYER 12: ENFORCEMENT ===
    Display-LayerSection -LayerName "LAYER 12: ENFORCEMENT" `
        -ComponentNames @("ActivationManager", "Heartbeat", "AuditTrail", "AuditTrailWriter") `
        -Components $components `
        -ExpectedComponents $expectedComponents
    
    # === INTEGRATION & HOOKS ===
    Display-LayerSection -LayerName "INTEGRATION & HOOKS" `
        -ComponentNames @("PreSessionHook", "PostSessionHook", "HooksManager") `
        -Components $components `
        -ExpectedComponents $expectedComponents
    
    # === MONITORING ===
    Display-LayerSection -LayerName "MONITORING" `
        -ComponentNames @("MetricsDashboard") `
        -Components $components `
        -ExpectedComponents $expectedComponents
    
    # 7. Summary
    Write-Host "[SUMMARY]" -ForegroundColor Yellow
    $activeCount = ($components | Where-Object { 
        $data = if ($_.Value -is [PSCustomObject]) { $_.Value } else { $_.Value }
        $data.status -eq "ACTIVE" 
    }).Count
    $idleCount = ($components | Where-Object { 
        $data = if ($_.Value -is [PSCustomObject]) { $_.Value } else { $_.Value }
        $data.status -eq "IDLE" 
    }).Count
    $errorCount = ($components | Where-Object { 
        $data = if ($_.Value -is [PSCustomObject]) { $_.Value } else { $_.Value }
        $data.status -eq "ERROR" 
    }).Count
    $neverRunCount = ($components | Where-Object { 
        $data = if ($_.Value -is [PSCustomObject]) { $_.Value } else { $_.Value }
        $data.status -eq "NEVER_RUN" 
    }).Count
    
    # Determine summary status
    $summaryStatus = if ($errorCount -gt 0) { "DEGRADED" } elseif ($activeCount -gt 0) { "HEALTHY" } else { "NO DATA" }
    $summarySymbol = if ($errorCount -gt 0) { "!" } elseif ($activeCount -gt 0) { "♥" } else { "?" }
    $summaryColor = if ($errorCount -gt 0) { "Red" } elseif ($activeCount -gt 0) { "Green" } else { "Yellow" }
    
    Write-Host "  Orchestrator Status : $summarySymbol $summaryStatus" -ForegroundColor $summaryColor
    Write-Host "  Components          : $activeCount ACTIVE, $idleCount IDLE, $errorCount ERROR, $neverRunCount NEVER_RUN" -ForegroundColor White
    if ($components.Count -gt 0) {
        $healingComponents = $components | Where-Object { $_.Name -match "SelfHealing" }
        if ($healingComponents.Count -gt 0) {
            $healingData = if ($healingComponents[0].Value -is [PSCustomObject]) { $healingComponents[0].Value } else { $healingComponents[0].Value }
            $healingStatus = if ($healingData.status) { $healingData.status } else { "UNKNOWN" }
            Write-Host "  Self-Healing        : $healingStatus" -ForegroundColor $(if ($healingStatus -eq "READY" -or $healingStatus -eq "HEALTHY") { "Green" } else { "Yellow" })
        } else {
            Write-Host "  Self-Healing        : NEVER_RUN" -ForegroundColor Yellow
        }
    } else {
        Write-Host "  Self-Healing        : NO DATA" -ForegroundColor Yellow
    }
    Write-Host "  Mode                : $currentMode" -ForegroundColor White
    Write-Host "  Human Risk          : NO auto-commit, NO auto-apply" -ForegroundColor Green
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host "End of Orchestrator Pulse (orc)" -ForegroundColor Cyan
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host ""
}

# Functions are available via dot-sourcing (no Export-ModuleMember needed)
# Available functions:
# - Update-OrcPulse
# - Invoke-OrchestratorPulseView
# - Get-OrcPulsePath
