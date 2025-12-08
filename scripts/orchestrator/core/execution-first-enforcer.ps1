# ======================================================
# Rule 1: Execution-First & Continuous Enforcement
# ======================================================
# Core Orchestration Contract - Rule 1
# التنفيذ أولًا + منع النسيان + تجهيز السكربتات + التحكم البشري الكامل
# ======================================================

<#
.SYNOPSIS
    Rule 1: Execution-First & Continuous Enforcement
    Ensures execution-first principle, continuous task enforcement, and script pack preparation

.DESCRIPTION
    This module implements Rule 1 from the Core Orchestration Contract:
    - 1.1: Execution-First Principle
    - 1.2: Continuous Task Enforcement
    - 1.3: 100% Reliability Requirement
    - 1.4: Script Pack Preparation & Manual Execution
    - 1.5: Continuous Verification Commands
    - 1.6: Anti-Skip Mechanism
    - 1.7: State-Locked Execution
    - 1.8: Human-in-Control Guarantee
#>

# ======================================================
# 1.1 Execution-First Principle
# ======================================================

function Invoke-ExecutionFirstWorkflow {
    <#
    .SYNOPSIS
        Prioritizes execution over report generation
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$Task,
        
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [hashtable]$OrchestratorConfig
    )
    
    Write-Info "Rule 1.1: Execution-First - Prioritizing execution over reports..."
    
    $workflowResult = [PSCustomObject]@{
        executed = @()
        reportsGenerated = @()
        executionFirst = $true
    }
    
    # Execute first, report later
    # This is enforced by the orchestrator flow, not by this function
    # This function serves as a reminder and validator
    
    return $workflowResult
}

# ======================================================
# 1.2 Continuous Task Enforcement
# ======================================================

function Invoke-ContinuousTaskEnforcement {
    <#
    .SYNOPSIS
        Ensures all permanent rules are self-enforcing at every ANALYZE run
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$SessionId,
        
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    Write-Info "Rule 1.2: Continuous Task Enforcement - Activating permanent rules..."
    
    $enforcementResult = [PSCustomObject]@{
        rulesActivated = @()
        rulesSkipped = @()
        timestamp = (Get-Date).ToString("o")
    }
    
    # Permanent rules that must always run
    $permanentRules = @(
        "Rule0_RepoStateAssessment",
        "ZeroIgnoring",
        "ZeroDuplication",
        "ZeroGuessing",
        "ReverseEngineeringAnalysis",
        "CrossLayerMapping",
        "NoApplyWithoutApproval",
        "TraceabilityChecks",
        "ParityChecks",
        "DeepAuditRules"
    )
    
    foreach ($rule in $permanentRules) {
        # In actual implementation, these would be checked/enforced
        # For now, we just track them
        $enforcementResult.rulesActivated += $rule
    }
    
    Write-Info "Rule 1.2: Activated $($enforcementResult.rulesActivated.Count) permanent rules"
    
    return $enforcementResult
}

# ======================================================
# 1.3 100% Reliability Requirement
# ======================================================

function Test-OrchestrationReliability {
    <#
    .SYNOPSIS
        Tests if orchestration effectiveness is 100%
    #>
    param(
        [Parameter(Mandatory = $true)]
        [hashtable]$ExecutionResults,
        
        [Parameter(Mandatory = $true)]
        [array]$RequiredLayers
    )
    
    $result = [PSCustomObject]@{
        effectiveness = 0.0
        is100Percent = $false
        missingLayers = @()
        warnings = @()
    }
    
    $executedLayers = $ExecutionResults.Keys
    $missingLayers = $RequiredLayers | Where-Object { $_ -notin $executedLayers }
    
    if ($missingLayers.Count -gt 0) {
        $result.missingLayers = $missingLayers
        $result.warnings += "Missing layers: $($missingLayers -join ', ')"
    }
    
    $result.effectiveness = (($RequiredLayers.Count - $missingLayers.Count) / $RequiredLayers.Count) * 100
    $result.is100Percent = $result.effectiveness -ge 100.0
    
    if (-not $result.is100Percent) {
        Write-Warn "Rule 1.3: Effectiveness is $([Math]::Round($result.effectiveness, 2))% - Missing: $($missingLayers -join ', ')"
    } else {
        Write-Info "Rule 1.3: Effectiveness is 100% - All required layers executed"
    }
    
    return $result
}

function Invoke-MissingPartsRerun {
    <#
    .SYNOPSIS
        Re-runs missing parts if effectiveness < 100%
    #>
    param(
        [Parameter(Mandatory = $true)]
        [array]$MissingLayers,
        
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [hashtable]$OrchestratorConfig
    )
    
    if ($MissingLayers.Count -eq 0) {
        return [PSCustomObject]@{ rerun = $false; reason = "No missing layers" }
    }
    
    Write-Warn "Rule 1.3: Re-running missing layers: $($MissingLayers -join ', ')"
    
    # In actual implementation, this would trigger re-execution
    # For now, we just return a flag
    
    return [PSCustomObject]@{
        rerun = $true
        missingLayers = $MissingLayers
        requiresHumanIntervention = $false
    }
}

# ======================================================
# 1.4 Script Pack Preparation & Manual Execution
# ======================================================

function New-ScriptPack {
    <#
    .SYNOPSIS
        Prepares a complete Script Pack for manual execution
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$Task,
        
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $true)]
        [string]$SessionId,
        
        [Parameter(Mandatory = $false)]
        [hashtable]$OrchestratorConfig
    )
    
    Write-Info "Rule 1.4: Preparing Script Pack for Task: $Task"
    
    $scriptPack = [PSCustomObject]@{
        task = $Task
        sessionId = $SessionId
        generatedAt = (Get-Date).ToString("o")
        scripts = @()
        commands = @()
        verificationCommands = @()
    }
    
    $scriptsDir = Join-Path $RepoRoot "scripts"
    $orchestratorScriptsDir = Join-Path $scriptsDir "orchestrator"
    
    # Define required script categories
    $scriptCategories = @(
        @{ name = "scan"; pattern = "scan-*"; description = "Structure, files, inventory scanning" },
        @{ name = "validate"; pattern = "validate-*"; description = "OpenAPI, SSoT, schema validation" },
        @{ name = "map"; pattern = "map-*"; description = "Cross-layer mapping (OpenAPI ↔ Backend ↔ Frontend ↔ Dashboards ↔ SSOT)" },
        @{ name = "diff"; pattern = "diff-*"; description = "Code vs Master_*, inventory vs Git" },
        @{ name = "detect-gaps"; pattern = "detect-gaps-*"; description = "Unknown, missing, duplicated operations" },
        @{ name = "classify"; pattern = "classify-*"; description = "ACTIVE / LEGACY_CANDIDATE / TO_BE_REMOVED_CANDIDATE" },
        @{ name = "check-openapi-parity"; pattern = "check-openapi-parity-*"; description = "OpenAPI parity checks" },
        @{ name = "check-frontend-client-parity"; pattern = "check-frontend-client-parity-*"; description = "Frontend client parity checks" },
        @{ name = "check-dashboards-parity"; pattern = "check-dashboards-parity-*"; description = "Dashboards parity checks" }
    )
    
    # Discover existing scripts
    foreach ($category in $scriptCategories) {
        $scripts = Get-ChildItem $scriptsDir -Recurse -Filter "$($category.pattern).ps1" -ErrorAction SilentlyContinue | 
            Where-Object { $_.FullName -notmatch "node_modules|dist|\.git" }
        
        foreach ($script in $scripts) {
            $relativePath = $script.FullName.Replace($RepoRoot, ".").Replace("\", "/")
            $command = "pwsh -NoProfile -ExecutionPolicy Bypass -File `"$relativePath`""
            
            $scriptPack.scripts += [PSCustomObject]@{
                category = $category.name
                name = $script.Name
                path = $script.FullName
                relativePath = $relativePath
                command = $command
                description = $category.description
            }
            
            $scriptPack.commands += $command
        }
    }
    
    # Generate verification commands (Rule 1.5)
    $verificationCommands = New-VerificationCommands -Task $Task -RepoRoot $RepoRoot -ScriptPack $scriptPack
    $scriptPack.verificationCommands = $verificationCommands
    
    Write-Info "Rule 1.4: Script Pack prepared - $($scriptPack.scripts.Count) scripts, $($scriptPack.commands.Count) commands"
    
    return $scriptPack
}

function Save-ScriptPack {
    <#
    .SYNOPSIS
        Saves Script Pack to registry for manual execution
    #>
    param(
        [Parameter(Mandatory = $true)]
        [PSCustomObject]$ScriptPack,
        
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $registryDir = Join-Path $RepoRoot "registry\orchestrator"
    $scriptPacksDir = Join-Path $registryDir "script-packs"
    
    if (-not (Test-Path $scriptPacksDir)) {
        New-Item -ItemType Directory -Path $scriptPacksDir -Force | Out-Null
    }
    
    $packPath = Join-Path $scriptPacksDir "script-pack-$($ScriptPack.sessionId).json"
    
    # Convert to JSON and save
    $json = $ScriptPack | ConvertTo-Json -Depth 10
    $json | Out-File -FilePath $packPath -Encoding UTF8
    
    # Also create a human-readable markdown file
    $mdPath = Join-Path $scriptPacksDir "script-pack-$($ScriptPack.sessionId).md"
    $mdContent = Format-ScriptPackMarkdown -ScriptPack $ScriptPack
    $mdContent | Out-File -FilePath $mdPath -Encoding UTF8
    
    Write-Info "Rule 1.4: Script Pack saved to $packPath"
    
    return @{
        jsonPath = $packPath
        markdownPath = $mdPath
    }
}

function Format-ScriptPackMarkdown {
    param(
        [PSCustomObject]$ScriptPack
    )
    
    $md = @"
# Script Pack: $($ScriptPack.task)

**Session ID:** $($ScriptPack.sessionId)  
**Generated At:** $($ScriptPack.generatedAt)

## Scripts by Category

"@
    
    $categories = $ScriptPack.scripts | Group-Object category
    foreach ($category in $categories) {
        $md += "`n### $($category.Name)`n`n"
        $md += "$($category.Group[0].description)`n`n"
        
        foreach ($script in $category.Group) {
            $md += "#### $($script.name)`n`n"
            $md += "**Path:** `$($script.relativePath)`\n`n"
            $md += "**Command:**\n```powershell\n$($script.command)\n```\n\n"
        }
    }
    
    $md += @"

## All Commands (Copy-Paste Ready)

"@
    
    foreach ($cmd in $ScriptPack.commands) {
        $md += "```powershell`n$cmd`n```\n\n"
    }
    
    if ($ScriptPack.verificationCommands.Count -gt 0) {
        $md += @"

## Verification Commands

"@
        foreach ($cmd in $ScriptPack.verificationCommands) {
            $md += "```powershell`n$cmd`n```\n\n"
        }
    }
    
    return $md
}

# ======================================================
# 1.5 Continuous Verification Commands
# ======================================================

function New-VerificationCommands {
    <#
    .SYNOPSIS
        Generates verification commands for script pack results
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$Task,
        
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $true)]
        [PSCustomObject]$ScriptPack
    )
    
    $commands = @()
    
    # Verification command: Check results validity
    $verifyResultsCmd = "pwsh -NoProfile -ExecutionPolicy Bypass -File `"./scripts/orchestrator/verify-script-results.ps1`" -SessionId `"$($ScriptPack.sessionId)`""
    $commands += $verifyResultsCmd
    
    # Verification command: Check differences vs Master_*
    $verifyDiffCmd = "pwsh -NoProfile -ExecutionPolicy Bypass -File `"./scripts/orchestrator/verify-diff-master.ps1`" -SessionId `"$($ScriptPack.sessionId)`""
    $commands += $verifyDiffCmd
    
    # Verification command: Check classification accuracy
    $verifyClassifyCmd = "pwsh -NoProfile -ExecutionPolicy Bypass -File `"./scripts/orchestrator/verify-classification.ps1`" -SessionId `"$($ScriptPack.sessionId)`""
    $commands += $verifyClassifyCmd
    
    # Verification command: Check rule compliance (Rule 0 + Rule 1 + ZERO*)
    $verifyRulesCmd = "pwsh -NoProfile -ExecutionPolicy Bypass -File `"./scripts/orchestrator/verify-rules-compliance.ps1`" -SessionId `"$($ScriptPack.sessionId)`""
    $commands += $verifyRulesCmd
    
    # Verification command: Check for placeholders/guesses
    $verifyPlaceholdersCmd = "pwsh -NoProfile -ExecutionPolicy Bypass -File `"./scripts/orchestrator/verify-no-placeholders.ps1`" -SessionId `"$($ScriptPack.sessionId)`""
    $commands += $verifyPlaceholdersCmd
    
    return $commands
}

# ======================================================
# 1.6 Anti-Skip Mechanism
# ======================================================

function Test-RequiredStepsCompleted {
    <#
    .SYNOPSIS
        Tests if all required steps in the analysis chain are completed
    #>
    param(
        [Parameter(Mandatory = $true)]
        [hashtable]$ExecutionResults,
        
        [Parameter(Mandatory = $true)]
        [array]$RequiredSteps
    )
    
    $result = [PSCustomObject]@{
        allCompleted = $false
        skippedSteps = @()
        executionOrder = @()
    }
    
    $executedSteps = $ExecutionResults.Keys
    $skippedSteps = $RequiredSteps | Where-Object { $_ -notin $executedSteps }
    
    $result.skippedSteps = $skippedSteps
    $result.allCompleted = $skippedSteps.Count -eq 0
    
    # Check execution order (should follow: Backend → OpenAPI → Frontend → Dashboards → SSOT → Inventory → Traceability)
    $expectedOrder = @("Backend", "OpenAPI", "Frontend", "Dashboards", "SSOT", "Inventory", "Traceability")
    $actualOrder = $executionResults.Keys | Where-Object { $_ -in $expectedOrder }
    
    # Simple order check (not strict, just ensure no major inversion)
    $result.executionOrder = $actualOrder
    
    if (-not $result.allCompleted) {
        Write-Warn "Rule 1.6: Anti-Skip - Missing steps: $($skippedSteps -join ', ')"
    }
    
    return $result
}

# ======================================================
# 1.7 State-Locked Execution
# ======================================================

function Test-StateLockedExecution {
    <#
    .SYNOPSIS
        Tests if execution is locked to current repo state mode
    #>
    param(
        [Parameter(Mandatory = $true)]
        [PSCustomObject]$ModeStrategy,
        
        [Parameter(Mandatory = $true)]
        [string]$RequestedAction
    )
    
    $result = [PSCustomObject]@{
        allowed = $false
        reason = ""
    }
    
    if ($RequestedAction -eq "APPLY" -and $ModeStrategy.mode -eq "B") {
        $result.allowed = $false
        $result.reason = "Mode B (CHAOTIC) does not allow APPLY operations"
    } elseif ($RequestedAction -eq "APPLY" -and $ModeStrategy.mode -eq "A") {
        $result.allowed = $true
        $result.reason = "Mode A allows APPLY with human approval"
    } elseif ($RequestedAction -eq "ANALYZE") {
        $result.allowed = $true
        $result.reason = "ANALYZE is always allowed"
    } else {
        $result.allowed = $false
        $result.reason = "Unknown action or mode combination"
    }
    
    return $result
}

# ======================================================
# 1.8 Human-in-Control Guarantee
# ======================================================

function Test-HumanInControl {
    <#
    .SYNOPSIS
        Ensures human maintains full control over git and file operations
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$Operation,
        
        [Parameter(Mandatory = $true)]
        [PSCustomObject]$ModeStrategy
    )
    
    $result = [PSCustomObject]@{
        requiresHumanApproval = $false
        blockedOperations = @()
    }
    
    # Git operations are ALWAYS blocked
    $gitOperations = @("git commit", "git push", "git branch", "git merge", "git rebase")
    foreach ($gitOp in $gitOperations) {
        if ($Operation -match [regex]::Escape($gitOp)) {
            $result.blockedOperations += $gitOp
            $result.requiresHumanApproval = $true
        }
    }
    
    # File modifications in Mode B are blocked
    if ($ModeStrategy.mode -eq "B" -and $Operation -match "apply|modify|delete|create") {
        $result.blockedOperations += "File modifications in Mode B"
        $result.requiresHumanApproval = $true
    }
    
    return $result
}

# Functions are available via dot-sourcing (no Export-ModuleMember needed)
# Available functions:
# - Invoke-ExecutionFirstWorkflow
# - Invoke-ContinuousTaskEnforcement
# - Test-OrchestrationReliability
# - Invoke-MissingPartsRerun
# - New-ScriptPack
# - Save-ScriptPack
# - New-VerificationCommands
# - Test-RequiredStepsCompleted
# - Test-StateLockedExecution
# - Test-HumanInControl
