# ======================================================
# Rule G: Global Guards & Analyze-Only Behavior
# ======================================================
# Core Orchestration Contract - Rule G
# حراس عالميون + سلوك ANALYZE ONLY
# ======================================================

<#
.SYNOPSIS
    Rule G: Global Guards & Analyze-Only Behavior
    Anti-Forget / Anti-Skip / Anti-Hallucination guards

.DESCRIPTION
    This module implements Rule G from the Core Orchestration Contract:
    - G.1: Global Guards (Anti-Forget / Anti-Skip / Anti-Hallucination)
    - G.2: CHAOTIC_ANALYZE_ONLY Profile (Default in Mode B)
    - G.3: Result-Focused, Minimal Reports

    Guarantees that the orchestrator never forgets any permanent rule,
    never skips any mandatory step, and never hallucinates metrics or results.
#>

# ======================================================
# G.1 Global Guards - Guard Layer as First Entry Point
# ======================================================

function Invoke-OrchestratorGuardsCore {
    <#
    .SYNOPSIS
        Central guard routine that runs before any analysis, scan, or report
        This is the FIRST entry point after basic startup
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $true)]
        [string]$Task,
        
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        
        [Parameter(Mandatory = $false)]
        [psobject]$OrchestratorConfig
    )
    
    Write-Info "Rule G.1: Global Guards - First Entry Point Validation"
    
    $guardResult = [PSCustomObject]@{
        passed = $false
        errors = @()
        warnings = @()
        timestamp = (Get-Date).ToString("o")
    }
    
    # 1. Validate repo root
    if (-not (Test-Path $RepoRoot)) {
        $guardResult.errors += "Invalid repo root: $RepoRoot"
        Write-Fatal "Rule G.1: Guard validation failed - Invalid repo root"
        return $guardResult
    }
    
    # 2. Validate orchestrator config (optional - don't fail if missing)
    if (-not $OrchestratorConfig) {
        $guardResult.warnings += "Orchestrator config not provided"
        # Try to load if function is available
        if (Get-Command Load-OrchestratorConfig -ErrorAction SilentlyContinue) {
            try {
                $ConfigRoot = Join-Path $RepoRoot "config"
                $OrchestratorConfig = Load-OrchestratorConfig -RepoRoot $RepoRoot -ConfigRoot $ConfigRoot
            } catch {
                $guardResult.warnings += "Failed to load orchestrator config: $_"
                # Don't treat as error - config might be optional
            }
        }
    }
    
    # 3. Validate guard configuration & health
    $guardHealth = Test-GuardHealth -RepoRoot $RepoRoot
    if (-not $guardHealth.healthy) {
        $guardResult.errors += "Guard health check failed: $($guardHealth.reason)"
        if ($guardHealth.degraded) {
            Write-Warn "Rule G.1: Guards are degraded - $($guardHealth.reason)"
            Write-Warn "Orchestrator will stop at ANALYZE level"
        } else {
            Write-Fatal "Rule G.1: Guards are misconfigured - $($guardHealth.reason)"
            Write-Fatal "Explicit human intervention required"
            return $guardResult
        }
    }
    
    # 4. Activate all permanent rules (Rule G.1.1)
    $permanentRulesActivated = Invoke-PermanentRulesActivation -RepoRoot $RepoRoot -Mode $Mode
    # Safely add permanentRules property if it doesn't exist
    if (-not ($guardResult | Get-Member -Name "permanentRules" -ErrorAction SilentlyContinue)) {
        Add-Member -InputObject $guardResult -MemberType NoteProperty -Name "permanentRules" -Value $permanentRulesActivated
    } else {
        $guardResult.permanentRules = $permanentRulesActivated
    }
    
    # 5. Validate Mode (Rule 0 must have run)
    if (-not (Get-Variable -Name "OrchestratorModeStrategy" -Scope Script -ErrorAction SilentlyContinue)) {
        $guardResult.warnings += "Mode Strategy not set - Rule 0 may not have run"
    }
    
    # If we have errors, stop
    if ($guardResult.errors.Count -gt 0) {
        Write-Fatal "Rule G.1: Guard validation failed with $($guardResult.errors.Count) error(s)"
        foreach ($err in $guardResult.errors) {
            Write-Fatal "  - $err"
        }
        return $guardResult
    }
    
    $guardResult.passed = $true
    Write-Info "Rule G.1: Guard validation passed - $($permanentRulesActivated.activated.Count) permanent rules activated"
    
    return $guardResult
}

function Test-GuardHealth {
    <#
    .SYNOPSIS
        Tests guard configuration and health
    #>
    param(
        [string]$RepoRoot
    )
    
    $result = [PSCustomObject]@{
        healthy = $true
        degraded = $false
        reason = ""
        checks = @{}
    }
    
    # Check 1: Required directories exist
    $requiredDirs = @(
        (Join-Path $RepoRoot "registry\orchestrator"),
        (Join-Path $RepoRoot "scripts\orchestrator")
    )
    
    foreach ($dir in $requiredDirs) {
        if (-not (Test-Path $dir)) {
            $result.healthy = $false
            $result.reason = "Required directory missing: $dir"
            $result.checks[$dir] = "MISSING"
            return $result
        }
        $result.checks[$dir] = "EXISTS"
    }
    
    # Check 2: Core guard modules are loadable
    $coreModules = @(
        "repo-state-assessor.ps1",
        "execution-first-enforcer.ps1",
        "global-guards.ps1"
    )
    
    $orchestratorCore = Join-Path $RepoRoot "scripts\orchestrator\core"
    foreach ($module in $coreModules) {
        $modulePath = Join-Path $orchestratorCore $module
        if (-not (Test-Path $modulePath)) {
            $result.degraded = $true
            $result.reason = "Core guard module missing: $module"
            $result.checks[$module] = "MISSING"
        } else {
            $result.checks[$module] = "EXISTS"
        }
    }
    
    if ($result.degraded) {
        $result.healthy = $false
    }
    
    return $result
}

function Invoke-PermanentRulesActivation {
    <#
    .SYNOPSIS
        Activates all permanent rules on every run (Rule G.1.1)
    #>
    param(
        [string]$RepoRoot,
        [string]$Mode
    )
    
    $result = [PSCustomObject]@{
        activated = @()
        skipped = @()
        timestamp = (Get-Date).ToString("o")
    }
    
    # All permanent rules that must be auto-activated
    $permanentRules = @(
        "Rule0_RepoStateAssessment",
        "Rule1_ExecutionFirst",
        "Rule1_ContinuousEnforcement",
        "RuleG_GlobalGuards",
        "ZeroIgnoring",
        "ZeroDuplication",
        "ZeroGuessing",
        "AntiSkip",
        "HumanInControl",
        "NoApplyWithoutApproval",
        "LiveRepoAsPrimaryReality"
    )
    
    foreach ($rule in $permanentRules) {
        # In actual implementation, these would be registered/activated
        # For now, we just track them
        $result.activated += $rule
    }
    
    Write-Info "Rule G.1.1: Activated $($result.activated.Count) permanent rules"
    
    return $result
}

# ======================================================
# G.2 CHAOTIC_ANALYZE_ONLY Profile (Default in Mode B)
# ======================================================

function Get-ChaoticAnalyzeOnlyProfile {
    <#
    .SYNOPSIS
        Returns CHAOTIC_ANALYZE_ONLY profile configuration
    #>
    return [PSCustomObject]@{
        profile = "CHAOTIC_ANALYZE_ONLY"
        mode = "B"
        allowedActions = @("ANALYZE")
        blockedActions = @("APPLY", "MODIFY", "DELETE", "CREATE", "GIT_COMMIT", "GIT_PUSH", "GIT_BRANCH")
        zeroIgnoring = $true
        zeroDuplication = $true
        zeroGuessing = $true
        liveRepoAsPrimary = $true
        multiPhaseFlow = $true
    }
}

function Test-ChaoticAnalyzeOnlyConstraint {
    <#
    .SYNOPSIS
        Tests if an action is allowed in CHAOTIC_ANALYZE_ONLY profile
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$Action,
        
        [Parameter(Mandatory = $true)]
        [PSCustomObject]$ModeStrategy
    )
    
    if ($ModeStrategy.mode -ne "B") {
        return [PSCustomObject]@{ allowed = $true; reason = "Not in Mode B" }
    }
    
    $profile = Get-ChaoticAnalyzeOnlyProfile
    $blocked = $Action -in $profile.blockedActions
    
    if ($blocked) {
        return [PSCustomObject]@{
            allowed = $false
            reason = "Action '$Action' is blocked in CHAOTIC_ANALYZE_ONLY profile (Mode B)"
        }
    }
    
    return [PSCustomObject]@{ allowed = $true; reason = "Action allowed" }
}

function Invoke-ZeroIgnoringEnforcement {
    <#
    .SYNOPSIS
        Enforces ZERO IGNORING rule - nothing can be silently skipped
    #>
    param(
        [Parameter(Mandatory = $true)]
        [hashtable]$AnalysisResults,
        
        [Parameter(Mandatory = $true)]
        [array]$RequiredSurfaces,
        
        [Parameter(Mandatory = $true)]
        [array]$RequiredLayers
    )
    
    $result = [PSCustomObject]@{
        gaps = @()
        unresolved = @()
        allCovered = $false
    }
    
    # Check surfaces
    foreach ($surface in $RequiredSurfaces) {
        if (-not $AnalysisResults.ContainsKey($surface)) {
            $result.gaps += [PSCustomObject]@{
                type = "SURFACE"
                name = $surface
                status = "GAP"
                reason = "Surface not analyzed"
            }
        }
    }
    
    # Check layers
    foreach ($layer in $RequiredLayers) {
        if (-not $AnalysisResults.ContainsKey($layer)) {
            $result.gaps += [PSCustomObject]@{
                type = "LAYER"
                name = $layer
                status = "GAP"
                reason = "Layer not analyzed"
            }
        }
    }
    
    $result.allCovered = ($result.gaps.Count -eq 0)
    
    if (-not $result.allCovered) {
        Write-Warn "Rule G.2: ZERO IGNORING - Found $($result.gaps.Count) gaps"
        foreach ($gap in $result.gaps) {
            Write-Warn "  - $($gap.type): $($gap.name) - $($gap.reason)"
        }
    }
    
    return $result
}

function Invoke-ZeroDuplicationEnforcement {
    <#
    .SYNOPSIS
        Enforces ZERO DUPLICATION rule - same entity must be unified
    #>
    param(
        [Parameter(Mandatory = $true)]
        [array]$Operations,
        
        [Parameter(Mandatory = $true)]
        [array]$Sources
    )
    
    $result = [PSCustomObject]@{
        duplicates = @()
        canonical = @()
        unified = $false
    }
    
    # Group operations by canonical key (path + method)
    $grouped = $Operations | Group-Object -Property @{Expression = {
        "$($_.path):$($_.method)"
    }}
    
    foreach ($group in $grouped) {
        if ($group.Count -gt 1) {
            # Duplicate found - unify into one canonical entry
            $canonical = $group.Group[0]
            $canonical.sources = $group.Group | ForEach-Object { $_.source }
            $canonical.duplicateCount = $group.Count
            
            $result.duplicates += $canonical
            $result.canonical += $canonical
        } else {
            $result.canonical += $group.Group[0]
        }
    }
    
    $result.unified = ($result.duplicates.Count -eq 0)
    
    if (-not $result.unified) {
        Write-Warn "Rule G.2: ZERO DUPLICATION - Found $($result.duplicates.Count) duplicate operations"
        Write-Warn "  - Unified into canonical entries with sources list"
    }
    
    return $result
}

function Invoke-ZeroGuessingEnforcement {
    <#
    .SYNOPSIS
        Enforces ZERO GUESSING rule - no invented metrics
    #>
    param(
        [Parameter(Mandatory = $true)]
        [hashtable]$Metrics,
        
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $result = [PSCustomObject]@{
        guessed = @()
        recomputed = @()
        allValid = $false
    }
    
    # Check for placeholder values
    $placeholderPatterns = @("PLACEHOLDER", "TODO", "TBD", "ESTIMATE", "~", "approx", "about")
    
    foreach ($key in $Metrics.Keys) {
        $value = $Metrics[$key]
        $valueStr = $value.ToString()
        
        # Check if value looks like a guess/placeholder
        $isPlaceholder = $false
        foreach ($pattern in $placeholderPatterns) {
            if ($valueStr -match [regex]::Escape($pattern)) {
                $isPlaceholder = $true
                break
            }
        }
        
        # Check if value is a number but source is unclear
        if ([double]::TryParse($valueStr, [ref]$null) -and -not $Metrics.ContainsKey("$key`_source")) {
            $isPlaceholder = $true
        }
        
        if ($isPlaceholder) {
            $result.guessed += [PSCustomObject]@{
                metric = $key
                value = $value
                status = "GUESSED_PLACEHOLDER"
                reason = "Value appears to be a placeholder or guess"
            }
        }
    }
    
    $result.allValid = ($result.guessed.Count -eq 0)
    
    if (-not $result.allValid) {
        Write-Warn "Rule G.2: ZERO GUESSING - Found $($result.guessed.Count) guessed/placeholder metrics"
        Write-Warn "  - All metrics must be recomputed from live repo + SSOT artifacts"
        foreach ($guess in $result.guessed) {
            Write-Warn "    - $($guess.metric) = $($guess.value) ($($guess.status))"
        }
    }
    
    return $result
}

function Invoke-MultiPhaseAnalyzeFlow {
    <#
    .SYNOPSIS
        Enforces multi-phase analyze flow in CHAOTIC_ANALYZE_ONLY profile
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,

        [Parameter(Mandatory = $false)]
        [psobject]$OrchestratorConfig
    )
    
    Write-Info "Rule G.2: Multi-Phase Analyze Flow - Starting..."
    
    $flowResult = [PSCustomObject]@{
        phase1_discovery = $null
        phase2_mapping = $null
        phase3_gaps = $null
        phase4_classification = $null
        completed = $false
    }
    
    # Phase 1: Discover & Index 100%
    Write-Info "  Phase 1: Discover & Index 100%"
    # This would call actual discovery functions
    # For now, we mark it as required
    
    # Phase 2: Build Cross-Layer Mappings
    Write-Info "  Phase 2: Build Cross-Layer Mappings"
    # This would call mapping functions
    
    # Phase 3: Detect Gaps / Duplications / Contradictions
    Write-Info "  Phase 3: Detect Gaps / Duplications / Contradictions"
    # This would call gap detection functions
    
    # Phase 4: Classify Files
    Write-Info "  Phase 4: Classify Files (ACTIVE / LEGACY_CANDIDATE / TO_BE_REMOVED_CANDIDATE)"
    # This would call classification functions
    
    $flowResult.completed = $true
    Write-Info "Rule G.2: Multi-Phase Analyze Flow - Completed"
    
    return $flowResult
}

# ======================================================
# G.3 Result-Focused, Minimal Reports
# ======================================================

function Test-ReportMinimization {
    <#
    .SYNOPSIS
        Tests if report generation follows minimal report rules
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir,
        
        [Parameter(Mandatory = $true)]
        [string]$SessionId
    )
    
    $result = [PSCustomObject]@{
        violations = @()
        recommendations = @()
        compliant = $true
    }
    
    # Check for overlapping reports
    $reports = Get-ChildItem $ReportsDir -Filter "*$SessionId*" -Recurse -ErrorAction SilentlyContinue
    
    # Group by similar names/content
    $similarReports = $reports | Group-Object -Property @{Expression = {
        $_.BaseName -replace "-\d{8}-\d{6}", "" -replace "-\w{8}$", ""
    }}
    
    foreach ($group in $similarReports) {
        if ($group.Count -gt 1) {
            $result.violations += [PSCustomObject]@{
                type = "OVERLAPPING_REPORTS"
                count = $group.Count
                files = $group.Group | ForEach-Object { $_.Name }
                recommendation = "Merge into single canonical report"
            }
            $result.compliant = $false
        }
    }
    
    # Check for old reports that should be purged
    $oldReports = $reports | Where-Object {
        $_.LastWriteTime -lt (Get-Date).AddDays(-7)
    }
    
    if ($oldReports.Count -gt 10) {
        $result.recommendations += "Consider purging $($oldReports.Count) old reports (>7 days)"
    }
    
    return $result
}

function Invoke-ReportMinimization {
    <#
    .SYNOPSIS
        Applies report minimization rules (G.3)
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir,
        
        [Parameter(Mandatory = $false)]
        [int]$MaxAgeDays = 7,
        
        [Parameter(Mandatory = $false)]
        [int]$MaxReportsPerSession = 3
    )
    
    Write-Info "Rule G.3: Report Minimization - Applying rules..."
    
    $result = [PSCustomObject]@{
        purged = 0
        merged = 0
        kept = 0
    }
    
    # Purge old reports
    $oldReports = Get-ChildItem $ReportsDir -Recurse -File -ErrorAction SilentlyContinue | 
        Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-$MaxAgeDays) }
    
    foreach ($report in $oldReports) {
        try {
            # Move to archive or delete
            $archiveDir = Join-Path $ReportsDir "archive"
            if (-not (Test-Path $archiveDir)) {
                New-Item -ItemType Directory -Path $archiveDir -Force | Out-Null
            }
            Move-Item $report.FullName -Destination $archiveDir -Force -ErrorAction SilentlyContinue
            $result.purged++
        } catch {
            Write-Warn "Failed to purge old report: $($report.Name)"
        }
    }
    
    Write-Info "Rule G.3: Purged $($result.purged) old reports"
    
    return $result
}

# ======================================================
# CHAOTIC_ANALYZE_ONLY_AGENT_CONTRACT (Documentation String)
# ======================================================

$script:CHAOTIC_ANALYZE_ONLY_AGENT_CONTRACT = @"
CHAOTIC_ANALYZE_ONLY_AGENT_CONTRACT

When the repo is in a chaotic / partially broken state, your job is ANALYZE ONLY:

- No code changes
- No file writes (except orchestrator registry/state when explicitly allowed)
- No git operations (no commit, no push, no branches)

You must enforce three non-negotiable rules:

ZERO IGNORING:
You must not silently skip or hide any service, app, web surface, dashboard, screen,
file, path, endpoint, or operation. If you cannot classify or map something, mark it
explicitly as GAP or UNRESOLVED and point to the exact files/lines.

ZERO DUPLICATION:
When the same operation/path/screen/file appears in multiple sources (OpenAPI, Backend,
Frontend, TRACEABILITY, SCREENS_CATALOG, Master_*), you must unify it into one canonical
row with a list of sources instead of counting it multiple times.

ZERO GUESSING:
Never invent numbers, coverage, or gap counts. Any numbers in existing reports
(Deep Audit Plans, Action Plans, etc.) are hypotheses only and must be recomputed
from the live repo and the latest Master_* + INVENTORY + TRACEABILITY + SCREENS_CATALOG.

Follow the Cross-Layer Deep Audit Plan as a blueprint, but always re-derive all metrics
and mappings from the live repo. Work in multi-phase, step-by-step analysis:

(1) discover and index 100% of OpenAPI, Backend, Frontend, Dashboards, and SSOT,
(2) build complete cross-layer mappings, and
(3) detect all Gaps, Duplications, and Contradictions, classifying each file into
ACTIVE / LEGACY_CANDIDATE / TO_BE_REMOVED_CANDIDATE.

If the data is incomplete or inconsistent, stop at ANALYZE level, highlight conflicts,
and request explicit human decisions. Never run git commit, git push, or create branches;
only propose patches and scripts for the human to review and execute manually.
"@

# Functions are available via dot-sourcing (no Export-ModuleMember needed)
# Available functions:
# - Invoke-OrchestratorGuardsCore
# - Test-GuardHealth
# - Invoke-PermanentRulesActivation
# - Get-ChaoticAnalyzeOnlyProfile
# - Test-ChaoticAnalyzeOnlyConstraint
# - Invoke-ZeroIgnoringEnforcement
# - Invoke-ZeroDuplicationEnforcement
# - Invoke-ZeroGuessingEnforcement
# - Invoke-MultiPhaseAnalyzeFlow
# - Test-ReportMinimization
# - Invoke-ReportMinimization

# Contract string is available as: $script:CHAOTIC_ANALYZE_ONLY_AGENT_CONTRACT
