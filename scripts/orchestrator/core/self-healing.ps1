# ======================================================
# Self-Healing System - The Self-Correcting Doctor
# ======================================================
# Pre-Execution Self-Check, Auto-Repair Loop, Safe Apply Gate
# ======================================================

function Invoke-PreExecutionSelfCheck {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Task,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $false)]
        [psobject]$Plan = $null
    )
    
    Write-Info "=== Pre-Execution Self-Check ==="
    
    $checkResults = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        passed = $true
        errors = @()
        warnings = @()
        checks = @{}
    }
    
    # Check 1: Syntax Parse for Orchestrator Scripts
    Write-Info "  - Checking orchestrator scripts syntax..."
    $syntaxCheck = Test-OrchestratorScriptsSyntax -RepoRoot $RepoRoot
    $checkResults.checks.syntax = $syntaxCheck
    if (-not $syntaxCheck.passed) {
        $checkResults.passed = $false
        $checkResults.errors += "Syntax errors found in orchestrator scripts"
        foreach ($error in $syntaxCheck.errors) {
            $checkResults.errors += "  - $error"
        }
    }
    
    # Check 2: ORC Health Check
    Write-Info "  - Checking orchestrator health (ORC)..."
    $healthCheck = Invoke-OrcHealthCheck -RepoRoot $RepoRoot
    $checkResults.checks.health = $healthCheck
    if ($healthCheck.status -ne "OK") {
        $checkResults.passed = $false
        $checkResults.errors += "Orchestrator health is not OK: $($healthCheck.status)"
        if ($healthCheck.issues) {
            foreach ($issue in $healthCheck.issues) {
                $checkResults.errors += "  - $issue"
            }
        }
    }
    
    # Check 3: Dry-Run Validation (if Plan provided)
    if ($Plan -and $Mode -eq "apply") {
        Write-Info "  - Validating plan with dry-run..."
        $dryRunCheck = Test-PlanDryRun -Plan $Plan -RepoRoot $RepoRoot
        $checkResults.checks.dryRun = $dryRunCheck
        if (-not $dryRunCheck.passed) {
            $checkResults.passed = $false
            $checkResults.errors += "Dry-run validation failed"
            foreach ($error in $dryRunCheck.errors) {
                $checkResults.errors += "  - $error"
            }
        }
    }
    
    # Check 4: Path Convention Validation
    Write-Info "  - Checking orchestrator path convention..."
    $pathCheck = Test-OrchestratorPathConvention -RepoRoot $RepoRoot
    $checkResults.checks.pathConvention = $pathCheck
    if (-not $pathCheck.isCompliant) {
        $checkResults.warnings += "Path convention violations: $($pathCheck.violationsCount)"
        # Path violations are warnings, not blocking errors
    }
    
    # Check 5: Required Files and Directories
    Write-Info "  - Checking required files and directories..."
    $filesCheck = Test-RequiredOrchestratorFiles -RepoRoot $RepoRoot
    $checkResults.checks.requiredFiles = $filesCheck
    if (-not $filesCheck.passed) {
        $checkResults.passed = $false
        $checkResults.errors += "Required files missing"
        foreach ($missing in $filesCheck.missing) {
            $checkResults.errors += "  - $missing"
        }
    }
    
    return $checkResults
}

function Test-OrchestratorScriptsSyntax {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $result = [PSCustomObject]@{
        passed = $true
        errors = @()
        checkedFiles = 0
    }
    
    $orchestratorDir = Join-Path $RepoRoot "scripts/orchestrator"
    if (-not (Test-Path $orchestratorDir)) {
        $result.passed = $false
        $result.errors += "Orchestrator directory not found: $orchestratorDir"
        return $result
    }
    
    $scripts = Get-ChildItem -Path $orchestratorDir -Recurse -Filter "*.ps1" -ErrorAction SilentlyContinue
    
    foreach ($script in $scripts) {
        $result.checkedFiles++
        try {
            # Use PowerShell's built-in parser
            $null = [System.Management.Automation.PSParser]::Tokenize((Get-Content $script.FullName -Raw), [ref]$null)
        } catch {
            $result.passed = $false
            $relPath = $script.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            $result.errors += "$relPath : $_"
        }
    }
    
    return $result
}

function Test-PlanDryRun {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$Plan,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $result = [PSCustomObject]@{
        passed = $true
        errors = @()
        warnings = @()
    }
    
    if (-not $Plan.operations -or $Plan.operations.Count -eq 0) {
        return $result
    }
    
    foreach ($op in $Plan.operations) {
        # Validate operation structure
        if (-not $op.kind) {
            $result.passed = $false
            $result.errors += "Operation missing 'kind' property"
            continue
        }
        
        # Check for required properties based on kind
        switch ($op.kind) {
            "move-file" {
                if (-not $op.sourceRel -and -not $op.source) {
                    $result.passed = $false
                    $result.errors += "move-file operation missing source"
                }
                if (-not $op.targetRel -and -not $op.target) {
                    $result.passed = $false
                    $result.errors += "move-file operation missing target"
                }
            }
            "create-file" {
                if (-not $op.targetRel -and -not $op.target) {
                    $result.passed = $false
                    $result.errors += "create-file operation missing target"
                }
            }
        }
        
        # Check orchestrator path convention for target paths
        if ($op.targetRel -or $op.target) {
            $targetPath = if ($op.targetRel) { $op.targetRel } else { $op.target }
            $targetFull = Join-Path $RepoRoot $targetPath
            
            # Check if it's orchestrator-related
            if ($targetPath -match "orchestrator|orchestra|^orc") {
                $pathValidation = Test-OrchestratorPath -Path $targetFull -RepoRoot $RepoRoot
                if (-not $pathValidation.isValid) {
                    $result.passed = $false
                    $result.errors += "Operation violates path convention: $targetPath -> $($pathValidation.recommendedPath)"
                }
            }
        }
    }
    
    return $result
}

function Test-RequiredOrchestratorFiles {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $result = [PSCustomObject]@{
        passed = $true
        missing = @()
    }
    
    $requiredFiles = @(
        "scripts/orchestrator/universal-agent-orchestrator.ps1",
        "scripts/orchestrator/core/logging.ps1",
        "scripts/orchestrator/core/governance.ps1",
        "registry/orchestrator/orchestrator-state.json"
    )
    
    foreach ($file in $requiredFiles) {
        $fullPath = Join-Path $RepoRoot $file
        if (-not (Test-Path $fullPath)) {
            $result.passed = $false
            $result.missing += $file
        }
    }
    
    return $result
}

function Invoke-AutoRepairLoop {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [psobject]$CheckResults,
        [Parameter(Mandatory = $false)]
        [int]$MaxIterations = 5
    )
    
    Write-Info "=== Auto-Repair Loop ==="
    Write-Info "Starting auto-repair with max $MaxIterations iterations..."
    
    $repairLog = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        iterations = @()
        finalStatus = "unknown"
        repaired = $false
    }
    
    $currentIteration = 0
    $currentErrors = $CheckResults.errors
    
    while ($currentIteration -lt $MaxIterations -and $currentErrors.Count -gt 0) {
        $currentIteration++
        Write-Info "  - Repair iteration $currentIteration/$MaxIterations"
        
        $iteration = [PSCustomObject]@{
            iteration = $currentIteration
            timestamp = (Get-Date).ToString("o")
            errorsBefore = $currentErrors.Count
            repairs = @()
            errorsAfter = 0
        }
        
        # Analyze errors and attempt repairs
        foreach ($error in $currentErrors) {
            $repair = Invoke-RepairError -Error $error -RepoRoot $RepoRoot
            if ($repair) {
                $iteration.repairs += $repair
            }
        }
        
        # Re-run checks
        $newCheckResults = Invoke-PreExecutionSelfCheck -RepoRoot $RepoRoot -Task "self-healing" -Mode "analyze"
        $iteration.errorsAfter = $newCheckResults.errors.Count
        $currentErrors = $newCheckResults.errors
        
        $repairLog.iterations += $iteration
        
        if ($newCheckResults.passed) {
            Write-Info "  ✅ All errors resolved after $currentIteration iteration(s)"
            $repairLog.finalStatus = "success"
            $repairLog.repaired = $true
            break
        }
    }
    
    if ($currentErrors.Count -gt 0) {
        Write-Warn "  ⚠️ Some errors remain after $MaxIterations iterations"
        $repairLog.finalStatus = "partial"
        $repairLog.remainingErrors = $currentErrors
    }
    
    return $repairLog
}

function Invoke-RepairError {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Error,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $repair = [PSCustomObject]@{
        error = $Error
        attempted = $false
        success = $false
        action = $null
    }
    
    # Pattern matching for common errors and their repairs
    
    # Missing file error
    if ($Error -match "missing|not found") {
        $repair.attempted = $true
        # Try to identify which file and create placeholder
        if ($Error -match "registry/orchestrator/orchestrator-state\.json") {
            $statePath = Join-Path $RepoRoot "registry/orchestrator/orchestrator-state.json"
            $stateDir = Split-Path -Parent $statePath
            if (-not (Test-Path $stateDir)) {
                New-Item -ItemType Directory -Path $stateDir -Force | Out-Null
            }
            # Don't create state file automatically - requires activation
            $repair.action = "Created directory structure for state file"
            $repair.success = $true
        }
    }
    
    # Syntax error
    if ($Error -match "syntax|parse") {
        $repair.attempted = $true
        $repair.action = "Syntax errors require manual review"
        $repair.success = $false
    }
    
    # Health check error
    if ($Error -match "health|ORC") {
        $repair.attempted = $true
        # Try to reactivate orchestrator
        $activateScript = Join-Path $RepoRoot "scripts/orchestrator/activate-orchestrator.ps1"
        if (Test-Path $activateScript) {
            try {
                & $activateScript -Force
                $repair.action = "Attempted orchestrator reactivation"
                $repair.success = $true
            } catch {
                $repair.action = "Reactivation failed: $_"
                $repair.success = $false
            }
        }
    }
    
    return $repair
}

function Test-SafeApplyGate {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$CheckResults,
        [Parameter(Mandatory = $true)]
        [psobject]$RepairLog,
        [Parameter(Mandatory = $true)]
        [string]$Mode
    )
    
    if ($Mode -ne "apply") {
        return [PSCustomObject]@{
            allowed = $true
            reason = "Mode is not 'apply', gate not applicable"
        }
    }
    
    Write-Info "=== Safe Apply Gate Check ==="
    
    $gate = [PSCustomObject]@{
        allowed = $false
        reason = ""
        checks = @{}
    }
    
    # Gate 1: Pre-Execution Self-Check must pass
    if (-not $CheckResults.passed) {
        $gate.reason = "Pre-execution self-check failed"
        $gate.checks.selfCheck = $false
        return $gate
    }
    $gate.checks.selfCheck = $true
    
    # Gate 2: Health must be OK
    if ($CheckResults.checks.health.status -ne "OK") {
        $gate.reason = "Orchestrator health is not OK: $($CheckResults.checks.health.status)"
        $gate.checks.health = $false
        return $gate
    }
    $gate.checks.health = $true
    
    # Gate 3: No syntax errors
    if (-not $CheckResults.checks.syntax.passed) {
        $gate.reason = "Syntax errors found in orchestrator scripts"
        $gate.checks.syntax = $false
        return $gate
    }
    $gate.checks.syntax = $true
    
    # Gate 4: Auto-repair must have succeeded (if attempted)
    if ($RepairLog -and $RepairLog.finalStatus -eq "partial") {
        $gate.reason = "Auto-repair did not resolve all errors"
        $gate.checks.autoRepair = $false
        return $gate
    }
    if ($RepairLog) {
        $gate.checks.autoRepair = $true
    }
    
    # Gate 5: Required files must exist
    if (-not $CheckResults.checks.requiredFiles.passed) {
        $gate.reason = "Required files missing"
        $gate.checks.requiredFiles = $false
        return $gate
    }
    $gate.checks.requiredFiles = $true
    
    # All gates passed
    $gate.allowed = $true
    $gate.reason = "All safety gates passed"
    
    Write-Info "✅ Safe Apply Gate: PASSED"
    
    return $gate
}

function Invoke-SelfHealingWorkflow {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Task,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $false)]
        [psobject]$Plan = $null
    )
    
    Write-Info "=== Self-Healing Workflow ==="
    
    # Step 1: Pre-Execution Self-Check
    $checkResults = Invoke-PreExecutionSelfCheck -RepoRoot $RepoRoot -Task $Task -Mode $Mode -Plan $Plan
    
    # Step 2: If errors found, enter Auto-Repair Loop
    $repairLog = $null
    if (-not $checkResults.passed) {
        Write-Warn "Errors detected. Entering auto-repair loop..."
        $repairLog = Invoke-AutoRepairLoop -RepoRoot $RepoRoot -CheckResults $checkResults
        
        # Re-run checks after repair
        $checkResults = Invoke-PreExecutionSelfCheck -RepoRoot $RepoRoot -Task $Task -Mode $Mode -Plan $Plan
    }
    
    # Step 3: If Mode is apply, check Safe Apply Gate
    $gateResult = $null
    if ($Mode -eq "apply") {
        $gateResult = Test-SafeApplyGate -CheckResults $checkResults -RepairLog $repairLog -Mode $Mode
        
        if (-not $gateResult.allowed) {
            Write-Fatal "Safe Apply Gate BLOCKED: $($gateResult.reason). Apply operations are not allowed until all checks pass."
        }
    }
    
    # Step 4: Degrade to analyze-only if still errors
    if (-not $checkResults.passed -and $Mode -eq "apply") {
        Write-Warn "Forcing mode degradation: apply -> analyze"
        Write-Warn "Apply operations are blocked until all errors are resolved."
        return [PSCustomObject]@{
            degraded = $true
            originalMode = $Mode
            newMode = "analyze"
            checkResults = $checkResults
            repairLog = $repairLog
            gateResult = $gateResult
        }
    }
    
    return [PSCustomObject]@{
        degraded = $false
        checkResults = $checkResults
        repairLog = $repairLog
        gateResult = $gateResult
    }
}

