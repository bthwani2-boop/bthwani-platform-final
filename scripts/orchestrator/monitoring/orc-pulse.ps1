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
    - Auto-discovery of new components (extensible system)

    Each operational unit (Guard, Rule, Layer, Analysis, Protection) sends a "Pulse"
    when executed, recording only:
    - Last execution time
    - Execution result
    - Current activity status
    
    NEW COMPONENTS ARE AUTOMATICALLY DISCOVERED:
    - The system scans all .ps1 files in scripts/orchestrator
    - Finds all Update-OrcPulse calls with -Component parameter
    - Extracts component names and descriptions from code
    - New components appear in Pulse View automatically without manual configuration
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
        [ValidateSet("ACTIVE", "IDLE", "ERROR", "NEVER_RUN", "READY", "DEGRADED", "ENFORCED")]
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
# Auto-Discovery of Components
# ======================================================

function Get-AutoDiscoveredComponents {
    <#
    .SYNOPSIS
        Automatically discovers orchestrator components by scanning codebase
        This makes the Pulse System extensible - new components are detected automatically
        
    .DESCRIPTION
        Scans all .ps1 files in scripts/orchestrator to find Update-OrcPulse calls
        and extracts component names. Also checks existing pulse data for components.
        This ensures that any new component added to the orchestrator will automatically
        appear in the Pulse View without manual configuration.
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $discoveredComponents = @{}
    
    # 1. Discover components from Update-OrcPulse calls in codebase
    $orchestratorDir = Join-Path $RepoRoot "scripts\orchestrator"
    if (Test-Path $orchestratorDir) {
        $ps1Files = Get-ChildItem -Path $orchestratorDir -Filter "*.ps1" -Recurse -ErrorAction SilentlyContinue
        
        foreach ($file in $ps1Files) {
            try {
                $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
                if ($content) {
                    # Find all Update-OrcPulse calls with -Component parameter
                    # Pattern: Update-OrcPulse ... -Component "ComponentName" ...
                    $pattern = 'Update-OrcPulse\s+(?:[^`n]*-Component\s+["'']([^"'']+)["'']|["'']([^"'']+)["'']\s+[^`n]*-Component)'
                    $matches = [regex]::Matches($content, $pattern, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
                    
                    foreach ($match in $matches) {
                        # Try both capture groups (Component can be before or after -Component)
                        $componentName = if ($match.Groups[1].Success) { $match.Groups[1].Value } else { $match.Groups[2].Value }
                        
                        if ($componentName -and -not $discoveredComponents.ContainsKey($componentName)) {
                            # Try to extract description from nearby comments
                            $description = "Auto-discovered component"
                            
                            # Look for comment before the Update-OrcPulse call (within 10 lines)
                            $beforeMatch = $content.Substring([Math]::Max(0, $match.Index - 1000), [Math]::Min(1000, $match.Index))
                            $lines = $beforeMatch -split "`r?`n"
                            
                            # Search backwards from Update-OrcPulse call for comment lines
                            $foundDescription = $false
                            for ($i = $lines.Count - 1; $i -ge [Math]::Max(0, $lines.Count - 10); $i--) {
                                $line = $lines[$i].Trim()
                                
                                # Skip empty lines and code lines
                                if ([string]::IsNullOrWhiteSpace($line) -or $line -notmatch '^#') {
                                    continue
                                }
                                
                                # Pattern 1: # Update pulse: ComponentName description
                                if ($line -match '^#\s*Update\s+pulse[:\s]+(?:' + [regex]::Escape($componentName) + '[:\s]+)?(.+)$') {
                                    $desc = $matches[1].Trim()
                                    # Filter out code snippets
                                    if ($desc -and $desc.Length -gt 3 -and 
                                        $desc -notmatch '^\$|^if\s*\(|^function\s+|^Write-|^\s*\{|^\s*\[|^\s*\)|^\s*\}|\s*=\s*\$') {
                                        $description = $desc
                                        $foundDescription = $true
                                        break
                                    }
                                }
                                
                                # Pattern 2: # ComponentName: description (if Pattern 1 didn't work)
                                if (-not $foundDescription -and $line -match '^#\s*(?:' + [regex]::Escape($componentName) + '[:\s]+)?(.+)$') {
                                    $desc = $matches[1].Trim()
                                    # Filter out code snippets
                                    if ($desc -and $desc.Length -gt 5 -and 
                                        $desc -notmatch '^\$|^if\s*\(|^function\s+|^Write-|^\s*\{|^\s*\[|^\s*\)|^\s*\}|\s*=\s*\$') {
                                        $description = $desc
                                        $foundDescription = $true
                                        break
                                    }
                                }
                            }
                            
                            # If no good description found, try to infer from component name
                            if ($description -eq "Auto-discovered component") {
                                # Convert PascalCase to readable description
                                $readableName = $componentName -replace '([A-Z])', ' $1' -replace '^ ', ''
                                $description = "$readableName component"
                            }
                            
                            $discoveredComponents[$componentName] = $description
                        }
                    }
                }
            } catch {
                # Ignore errors in file reading
            }
        }
    }
    
    # 2. Discover components from existing pulse data
    $pulsePath = Get-OrcPulsePath -RepoRoot $RepoRoot
    if (Test-Path $pulsePath) {
        try {
            $pulseState = Get-Content $pulsePath -Raw | ConvertFrom-Json
            if ($pulseState -and $pulseState.components) {
                foreach ($componentName in $pulseState.components.PSObject.Properties.Name) {
                    if (-not $discoveredComponents.ContainsKey($componentName)) {
                        # Component exists in pulse data but not in code - mark as discovered from data
                        $discoveredComponents[$componentName] = "Component with pulse data (auto-discovered)"
                    }
                }
            }
        } catch {
            # Ignore errors in pulse file reading
        }
    }
    
    return $discoveredComponents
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
    
    # Get base expected components list (manually defined)
    # Organized by orchestrator layers and components
    $baseExpectedComponents = @{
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
    
    # Auto-discover additional components from codebase
    # This makes the Pulse System extensible - new components are automatically detected
    $autoDiscoveredComponents = Get-AutoDiscoveredComponents -RepoRoot $RepoRoot
    
    # Merge base expected components with auto-discovered ones
    # Auto-discovered components override base ones if they exist (to update descriptions)
    $expectedComponents = $baseExpectedComponents.Clone()
    foreach ($componentName in $autoDiscoveredComponents.Keys) {
        if (-not $expectedComponents.ContainsKey($componentName)) {
            # New component discovered - add it automatically
            $expectedComponents[$componentName] = $autoDiscoveredComponents[$componentName]
        } elseif ($autoDiscoveredComponents[$componentName] -notlike "*auto-discovered*" -and 
                  $autoDiscoveredComponents[$componentName] -notlike "*pulse data*") {
            # Update description if we found a better one from code (not just from pulse data)
            $expectedComponents[$componentName] = $autoDiscoveredComponents[$componentName]
        }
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
            # Try multiple possible fields for mode
            if ($state.modeSelection -and $state.modeSelection.mode) {
                $currentMode = $state.modeSelection.mode
            } elseif ($state.mode) {
                $currentMode = $state.mode
            } elseif ($state.approved_mode) {
                # approved_mode is the execution mode (analyze/apply), not the detected mode (A/B)
                # For display, we want the detected mode if available
                $currentMode = $state.approved_mode
            } else {
                $currentMode = "UNKNOWN"
            }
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
    
    # Group components by category
    # Handle both hashtable and PSCustomObject formats
    $components = @()
    if ($pulseState -and $pulseState.components) {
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
    }
    
    # Calculate statistics for all expected components (including those without pulse data)
    $totalComponents = $expectedComponents.Count
    $stats = @{
        ACTIVE = 0
        IDLE = 0
        ERROR = 0
        NEVER_RUN = 0
        ENFORCED = 0
        DEGRADED = 0
    }
    
    # Count components by status
    foreach ($componentName in $expectedComponents.Keys) {
        $componentData = $null
        if ($components) {
            $componentObj = $components | Where-Object { $_.Name -eq $componentName } | Select-Object -First 1
            if ($componentObj) {
                $componentData = if ($componentObj.Value -is [PSCustomObject]) { $componentObj.Value } else { $componentObj.Value }
            }
        }
        
        $status = if ($componentData -and $componentData.status) { $componentData.status } else { "NEVER_RUN" }
        
        if ($stats.ContainsKey($status)) {
            $stats[$status]++
        } else {
            $stats["NEVER_RUN"]++
        }
    }
    
    # Calculate percentages
    $activePercent = if ($totalComponents -gt 0) { [Math]::Round(($stats.ACTIVE / $totalComponents) * 100, 1) } else { 0 }
    $idlePercent = if ($totalComponents -gt 0) { [Math]::Round(($stats.IDLE / $totalComponents) * 100, 1) } else { 0 }
    $errorPercent = if ($totalComponents -gt 0) { [Math]::Round(($stats.ERROR / $totalComponents) * 100, 1) } else { 0 }
    $neverRunPercent = if ($totalComponents -gt 0) { [Math]::Round(($stats.NEVER_RUN / $totalComponents) * 100, 1) } else { 0 }
    $enforcedPercent = if ($totalComponents -gt 0) { [Math]::Round(($stats.ENFORCED / $totalComponents) * 100, 1) } else { 0 }
    
    # Determine overall status
    $overallStatus = "STABLE"
    $statusColor = "Green"
    $statusSymbol = "♥"
    
    if ($stats.ERROR -gt 0) {
        $overallStatus = "DEGRADED"
        $statusColor = "Red"
        $statusSymbol = "!"
    } elseif ($stats.ACTIVE -eq 0 -and $stats.NEVER_RUN -eq $totalComponents) {
        $overallStatus = "NO DATA"
        $statusColor = "Yellow"
        $statusSymbol = "?"
    } elseif ($stats.ACTIVE -lt ($totalComponents * 0.5)) {
        $overallStatus = "INITIALIZING"
        $statusColor = "Yellow"
        $statusSymbol = "◯"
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
    
    # Display Executive Summary (خلاصة تنفيذية)
    Write-Host "[EXECUTIVE SUMMARY]" -ForegroundColor Cyan
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host "Total Components    : $totalComponents" -ForegroundColor White
    Write-Host ""
    Write-Host "Component Status:" -ForegroundColor Yellow
    Write-Host "  ♥ ACTIVE          : $($stats.ACTIVE) ($activePercent%)" -ForegroundColor Green
    if ($stats.ENFORCED -gt 0) {
        Write-Host "  ✓ ENFORCED        : $($stats.ENFORCED) ($enforcedPercent%)" -ForegroundColor Cyan
    }
    Write-Host "  ◯ IDLE            : $($stats.IDLE) ($idlePercent%)" -ForegroundColor Yellow
    Write-Host "  ! ERROR           : $($stats.ERROR) ($errorPercent%)" -ForegroundColor $(if ($stats.ERROR -gt 0) { "Red" } else { "Gray" })
    Write-Host "  ? NEVER_RUN       : $($stats.NEVER_RUN) ($neverRunPercent%)" -ForegroundColor $(if ($stats.NEVER_RUN -gt 0) { "Yellow" } else { "Gray" })
    Write-Host ""
    
    # Health indicator
    $healthPercent = $activePercent + $enforcedPercent
    $healthColor = if ($healthPercent -ge 80) { "Green" } elseif ($healthPercent -ge 50) { "Yellow" } else { "Red" }
    Write-Host "Overall Health      : $healthPercent% active/enforced" -ForegroundColor $healthColor
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host ""
    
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
    
    # 7. Summary (using pre-calculated statistics)
    Write-Host "[SUMMARY]" -ForegroundColor Yellow
    Write-Host "  Orchestrator Status : $statusSymbol $overallStatus" -ForegroundColor $statusColor
    Write-Host "  Total Components    : $totalComponents" -ForegroundColor White
    Write-Host "  Active/Enforced     : $($stats.ACTIVE + $stats.ENFORCED) ($healthPercent%)" -ForegroundColor Green
    Write-Host "  Idle                : $($stats.IDLE) ($idlePercent%)" -ForegroundColor $(if ($stats.IDLE -gt 0) { "Yellow" } else { "Gray" })
    Write-Host "  Error               : $($stats.ERROR) ($errorPercent%)" -ForegroundColor $(if ($stats.ERROR -gt 0) { "Red" } else { "Gray" })
    Write-Host "  Never Run           : $($stats.NEVER_RUN) ($neverRunPercent%)" -ForegroundColor $(if ($stats.NEVER_RUN -gt 0) { "Yellow" } else { "Gray" })
    
    # Self-Healing status
    if ($components.Count -gt 0) {
        $healingComponents = $components | Where-Object { $_.Name -match "SelfHealing" }
        if ($healingComponents.Count -gt 0) {
            $healingData = if ($healingComponents[0].Value -is [PSCustomObject]) { $healingComponents[0].Value } else { $healingComponents[0].Value }
            $healingStatus = if ($healingData.status) { $healingData.status } else { "UNKNOWN" }
            Write-Host "  Self-Healing        : $healingStatus" -ForegroundColor $(if ($healingStatus -eq "ACTIVE" -or $healingStatus -eq "READY") { "Green" } else { "Yellow" })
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
