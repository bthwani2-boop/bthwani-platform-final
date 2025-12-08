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
    $expectedComponents = @{
        "OrchestratorCore" = "Core orchestrator activation and state"
        "ImmutableLock" = "Orchestrator immutable lock status"
        "GlobalGuards" = "Global guards validation (Rule G.1)"
        "ModeSelector" = "Repo state assessment and mode selection (Rule 0)"
        "CHAOTIC_ANALYZE_ONLY" = "CHAOTIC_ANALYZE_ONLY profile enforcement"
        "SelfHealingWorkflow" = "Self-healing pre-execution check"
        "HIIL" = "Human Input Interpretation Layer"
        "ContinuousTaskEnforcement" = "Continuous task enforcement (Rule 1.2)"
        "GitSafeGuard" = "Git operations safety guard"
        "TerminalGuard" = "Terminal operations guard"
        "OrchestratorPathGuard" = "Orchestrator path validation guard"
        "ScriptPackGenerator" = "Script pack preparation (Rule 1.4)"
        "ActiveReportWriter" = "Active report generation"
        "AuditTrailWriter" = "Audit trail recording"
        "PreSessionHook" = "Pre-session hook execution"
        "PostSessionHook" = "Post-session hook execution"
        "ExecutiveSummaryBuilder" = "Executive summary generation"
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
    
    # 1. Core & Activation
    Write-Host "[CORE PULSE]" -ForegroundColor Yellow
    $coreComponents = $components | Where-Object { $_.Name -match "^(OrchestratorCore|Activation|Immutable)" }
    if ($coreComponents.Count -eq 0) {
        Write-Host "  ? OrchestratorCore          : NEVER_RUN" -ForegroundColor Yellow
        Write-Host "     Reason Idle? : Run orchestrator to initialize" -ForegroundColor Gray
        Write-Host "  ? ImmutableLock             : NEVER_RUN" -ForegroundColor Yellow
        Write-Host "     Reason Idle? : Run orchestrator to initialize" -ForegroundColor Gray
    } else {
        foreach ($comp in $coreComponents) {
            $data = if ($comp.Value -is [PSCustomObject]) { $comp.Value } else { $comp.Value }
            $status = if ($data.status) { $data.status } else { "UNKNOWN" }
            $symbol = Get-StatusSymbol -Status $status
            $lastRun = if ($data.lastRun) { $data.lastRun } else { "NEVER" }
            $age = if ($lastRun -ne "NEVER") { Get-PulseAge -LastRun $lastRun } else { "NEVER" }
            Write-Host "  $symbol $($comp.Name.PadRight(30)) : $status" -ForegroundColor $(if ($status -eq "ACTIVE") { "Green" } else { "Yellow" })
            Write-Host "     Last Pulse   : $lastRun" -ForegroundColor Gray
            Write-Host "     Age          : $age" -ForegroundColor Gray
            if ($data.reasonIdle) {
                Write-Host "     Reason Idle? : $($data.reasonIdle)" -ForegroundColor Gray
            }
        }
    }
    Write-Host ""
    
    # 2. Guards Pulse
    Write-Host "[GUARDS PULSE]" -ForegroundColor Yellow
    $guardComponents = $components | Where-Object { $_.Name -match "(Guard|Validator|Protection)" }
    if ($guardComponents.Count -eq 0) {
        Write-Host "  ? GlobalGuards              : NEVER_RUN" -ForegroundColor Yellow
        Write-Host "     Reason Idle? : Run orchestrator to initialize" -ForegroundColor Gray
        Write-Host "  ? GitSafeGuard              : NEVER_RUN" -ForegroundColor Yellow
        Write-Host "     Reason Idle? : Run orchestrator to initialize" -ForegroundColor Gray
        Write-Host "  ? TerminalGuard             : NEVER_RUN" -ForegroundColor Yellow
        Write-Host "     Reason Idle? : Run orchestrator to initialize" -ForegroundColor Gray
    } else {
        foreach ($comp in $guardComponents) {
            $data = if ($comp.Value -is [PSCustomObject]) { $comp.Value } else { $comp.Value }
            $status = if ($data.status) { $data.status } else { "UNKNOWN" }
            $symbol = Get-StatusSymbol -Status $status
            $lastRun = if ($data.lastRun) { $data.lastRun } else { "NEVER" }
            $lastResult = if ($data.lastResult) { $data.lastResult } else { "UNKNOWN" }
            $color = if ($status -eq "ACTIVE") { "Green" } elseif ($status -eq "ERROR") { "Red" } else { "Yellow" }
            Write-Host "  $symbol $($comp.Name.PadRight(30)) : $status" -ForegroundColor $color
            Write-Host "     Last Run     : $lastRun" -ForegroundColor Gray
            Write-Host "     Result       : $lastResult" -ForegroundColor $(if ($lastResult -eq "PASS") { "Green" } else { "Yellow" })
            if ($data.reasonIdle) {
                Write-Host "     Reason Idle? : $($data.reasonIdle)" -ForegroundColor Gray
            }
        }
    }
    Write-Host ""
    
    # 3. Mode & Profiles Pulse
    Write-Host "[MODE & PROFILES PULSE]" -ForegroundColor Yellow
    $modeComponents = $components | Where-Object { $_.Name -match "(Mode|Profile|HIIL|CHAOTIC)" }
    if ($modeComponents.Count -eq 0) {
        Write-Host "  ? ModeSelector              : NEVER_RUN" -ForegroundColor Yellow
        Write-Host "     Reason Idle? : Run orchestrator to initialize" -ForegroundColor Gray
        Write-Host "  ? CHAOTIC_ANALYZE_ONLY     : NEVER_RUN" -ForegroundColor Yellow
        Write-Host "     Reason Idle? : Run orchestrator to initialize" -ForegroundColor Gray
        Write-Host "  ? HIIL                      : NEVER_RUN" -ForegroundColor Yellow
        Write-Host "     Reason Idle? : Run orchestrator to initialize" -ForegroundColor Gray
    } else {
        foreach ($comp in $modeComponents) {
            $data = if ($comp.Value -is [PSCustomObject]) { $comp.Value } else { $comp.Value }
            $status = if ($data.status) { $data.status } else { "UNKNOWN" }
            $symbol = Get-StatusSymbol -Status $status
            $lastRun = if ($data.lastRun) { $data.lastRun } else { "NEVER" }
            Write-Host "  $symbol $($comp.Name.PadRight(30)) : $status" -ForegroundColor $(if ($status -eq "ACTIVE" -or $status -eq "ENFORCED") { "Green" } else { "Yellow" })
            Write-Host "     Last Run     : $lastRun" -ForegroundColor Gray
            if ($data.reasonIdle) {
                Write-Host "     Reason Idle? : $($data.reasonIdle)" -ForegroundColor Gray
            }
        }
    }
    Write-Host ""
    
    # 4. Self-Healing Pulse
    Write-Host "[SELF-HEALING PULSE]" -ForegroundColor Yellow
    $healingComponents = $components | Where-Object { $_.Name -match "(SelfHealing|Degradation)" }
    if ($healingComponents.Count -eq 0) {
        Write-Host "  ? SelfHealingWorkflow        : NEVER_RUN" -ForegroundColor Yellow
        Write-Host "     Reason Idle? : Run orchestrator to initialize" -ForegroundColor Gray
    } else {
        foreach ($comp in $healingComponents) {
            $data = if ($comp.Value -is [PSCustomObject]) { $comp.Value } else { $comp.Value }
            $status = if ($data.status) { $data.status } else { "UNKNOWN" }
            $symbol = Get-StatusSymbol -Status $status
            $lastRun = if ($data.lastRun) { $data.lastRun } else { "NEVER" }
            Write-Host "  $symbol $($comp.Name.PadRight(30)) : $status" -ForegroundColor $(if ($status -eq "READY" -or $status -eq "HEALTHY") { "Green" } elseif ($status -eq "DEGRADED") { "Red" } else { "Yellow" })
            Write-Host "     Last Run     : $lastRun" -ForegroundColor Gray
            if ($data.reasonIdle) {
                Write-Host "     Reason Idle? : $($data.reasonIdle)" -ForegroundColor Gray
            }
        }
    }
    Write-Host ""
    
    # 5. Reporting Pulse
    Write-Host "[REPORTING PULSE]" -ForegroundColor Yellow
    $reportComponents = $components | Where-Object { $_.Name -match "(Report|ScriptPack|Executive)" }
    if ($reportComponents.Count -eq 0) {
        Write-Host "  ? ActiveReportWriter         : NEVER_RUN" -ForegroundColor Yellow
        Write-Host "     Reason Idle? : Run orchestrator to initialize" -ForegroundColor Gray
        Write-Host "  ? ScriptPackGenerator        : NEVER_RUN" -ForegroundColor Yellow
        Write-Host "     Reason Idle? : Run orchestrator to initialize" -ForegroundColor Gray
    } else {
        foreach ($comp in $reportComponents) {
            $data = if ($comp.Value -is [PSCustomObject]) { $comp.Value } else { $comp.Value }
            $status = if ($data.status) { $data.status } else { "UNKNOWN" }
            $symbol = Get-StatusSymbol -Status $status
            $lastRun = if ($data.lastRun) { $data.lastRun } else { "NEVER" }
            Write-Host "  $symbol $($comp.Name.PadRight(30)) : $status" -ForegroundColor $(if ($status -eq "ACTIVE") { "Green" } else { "Yellow" })
            Write-Host "     Last Run     : $lastRun" -ForegroundColor Gray
            if ($data.reasonIdle) {
                Write-Host "     Reason Idle? : $($data.reasonIdle)" -ForegroundColor Gray
            }
        }
    }
    Write-Host ""
    
    # 6. Hooks & Audit Pulse
    Write-Host "[HOOKS & AUDIT PULSE]" -ForegroundColor Yellow
    $hookComponents = $components | Where-Object { $_.Name -match "(Hook|Audit|Trail)" }
    if ($hookComponents.Count -eq 0) {
        Write-Host "  ? AuditTrailWriter           : NEVER_RUN" -ForegroundColor Yellow
        Write-Host "     Reason Idle? : Run orchestrator to initialize" -ForegroundColor Gray
        Write-Host "  ? PreSessionHook            : NEVER_RUN" -ForegroundColor Yellow
        Write-Host "     Reason Idle? : Run orchestrator to initialize" -ForegroundColor Gray
    } else {
        foreach ($comp in $hookComponents) {
            $data = if ($comp.Value -is [PSCustomObject]) { $comp.Value } else { $comp.Value }
            $status = if ($data.status) { $data.status } else { "UNKNOWN" }
            $symbol = Get-StatusSymbol -Status $status
            $lastRun = if ($data.lastRun) { $data.lastRun } else { "NEVER" }
            Write-Host "  $symbol $($comp.Name.PadRight(30)) : $status" -ForegroundColor $(if ($status -eq "ACTIVE" -or $status -eq "REGISTERED") { "Green" } else { "Yellow" })
            Write-Host "     Last Run     : $lastRun" -ForegroundColor Gray
            if ($data.reasonIdle) {
                Write-Host "     Reason Idle? : $($data.reasonIdle)" -ForegroundColor Gray
            }
        }
    }
    Write-Host ""
    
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
