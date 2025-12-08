# ======================================================
# Rule 0: Repo State Assessment & Adaptive Strategy
# ======================================================
# Core Orchestration Contract - Rule 0
# كشف حالة الريبو وتكييف طريقة العمل
# ======================================================

<#
.SYNOPSIS
    Rule 0: Repo State Assessment & Adaptive Strategy
    Detects repository state and selects appropriate mode (A or B)

.DESCRIPTION
    This module implements Rule 0 from the Core Orchestration Contract:
    - 0.0: Time-Agnostic Principle
    - 0.1: Repo State Detection
    - 0.2: Mode A - STRUCTURED/CLEAN REPO
    - 0.3: Mode B - CHAOTIC/PARTIALLY BROKEN REPO (Default)
    - 0.4: Mode Switching

    Mode A: ANALYZE + APPLY (with human confirmation)
    Mode B: ANALYZE ONLY (strict, no apply)
#>

# ======================================================
# 0.0 Time-Agnostic Principle
# ======================================================
# This rule applies at any stage of the repository lifecycle

# ======================================================
# 0.1 Repo State Detection
# ======================================================

function Invoke-RepoStateDetection {
    <#
    .SYNOPSIS
        Detects current repository state through read-only ANALYZE checks
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [hashtable]$OrchestratorConfig
    )
    
    Write-Info "Rule 0.1: Repo State Detection - Starting read-only analysis..."
    
    $detectionResult = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        inventoryVsGit = $null
        ssotArtifacts = $null
        orchestratorHealth = $null
        chaosIndicators = @()
        overallState = "UNKNOWN"
        recommendedMode = "B"  # Default to Mode B (CHAOTIC)
    }
    
    # 1. Inventory vs Git
    Write-Info "  - Checking Inventory vs Git..."
    $inventoryCheck = Test-InventoryVsGit -RepoRoot $RepoRoot
    $detectionResult.inventoryVsGit = $inventoryCheck
    
    # 2. SSoT Artifacts Presence & Shape
    Write-Info "  - Checking SSoT Artifacts..."
    $ssotCheck = Test-SSoTArtifactsPresence -RepoRoot $RepoRoot -OrchestratorConfig $OrchestratorConfig
    $detectionResult.ssotArtifacts = $ssotCheck
    
    # 3. Orchestrator Health Signals
    Write-Info "  - Checking Orchestrator Health..."
    $healthCheck = Test-OrchestratorHealthSignals -RepoRoot $RepoRoot
    $detectionResult.orchestratorHealth = $healthCheck
    
    # 4. Chaos Indicators
    Write-Info "  - Detecting Chaos Indicators..."
    $chaosCheck = Test-ChaosIndicators -RepoRoot $RepoRoot -OrchestratorConfig $OrchestratorConfig
    $detectionResult.chaosIndicators = $chaosCheck.indicators
    $detectionResult.chaosScore = $chaosCheck.score
    
    # Determine overall state and recommended mode
    $detectionResult.overallState = Select-RepoState -InventoryCheck $inventoryCheck -SSoTCheck $ssotCheck -HealthCheck $healthCheck -ChaosCheck $chaosCheck
    $detectionResult.recommendedMode = if ($detectionResult.overallState -eq "STRUCTURED") { "A" } else { "B" }
    
    Write-Info "Rule 0.1: Detection complete - Recommended Mode: $($detectionResult.recommendedMode)"
    
    return $detectionResult
}

function Test-InventoryVsGit {
    param(
        [string]$RepoRoot
    )
    
    $result = [PSCustomObject]@{
        gitTrackedCount = 0
        inventoryCount = 0
        mismatch = 0
        mismatchPercent = 0.0
        acceptable = $false
        margin = 5  # 5% acceptable margin
    }
    
    # Get Git tracked files count
    try {
        Push-Location $RepoRoot
        $gitFiles = git ls-files 2>$null
        if ($gitFiles) {
            $result.gitTrackedCount = ($gitFiles | Measure-Object -Line).Lines
        }
    } catch {
        Write-Warn "Failed to get git tracked files: $_"
    } finally {
        Pop-Location
    }
    
    # Get FILE_INVENTORY count
    $inventoryJsonPath = Join-Path $RepoRoot "registry\FILE_INVENTORY_COMPLETE.json"
    $inventoryTxtPath = Join-Path $RepoRoot "registry\FILE_INVENTORY_COMPLETE.txt"
    
    if (Test-Path $inventoryJsonPath) {
        try {
            $inventoryData = Get-Content $inventoryJsonPath -Raw | ConvertFrom-Json
            if ($inventoryData.files) {
                $result.inventoryCount = $inventoryData.files.Count
            } elseif ($inventoryData.metadata) {
                # Try to get count from metadata if available
                $result.inventoryCount = $inventoryData.metadata.totalFiles ?? 0
            }
        } catch {
            Write-Warn "Failed to parse inventory JSON: $_"
        }
    } elseif (Test-Path $inventoryTxtPath) {
        # Fallback to TXT file line count
        try {
            $result.inventoryCount = (Get-Content $inventoryTxtPath | Measure-Object -Line).Lines
        } catch {
            Write-Warn "Failed to read inventory TXT: $_"
        }
    }
    
    # Calculate mismatch
    if ($result.gitTrackedCount -gt 0) {
        $result.mismatch = [Math]::Abs($result.inventoryCount - $result.gitTrackedCount)
        $result.mismatchPercent = ($result.mismatch / $result.gitTrackedCount) * 100
        $result.acceptable = $result.mismatchPercent -le $result.margin
    } else {
        $result.acceptable = $false
    }
    
    return $result
}

function Test-SSoTArtifactsPresence {
    param(
        [string]$RepoRoot,
        [hashtable]$OrchestratorConfig
    )
    
    $result = [PSCustomObject]@{
        artifacts = @{}
        allPresent = $false
        allValid = $false
        issues = @()
    }
    
    # Define required SSoT artifacts
    $requiredArtifacts = @{
        "Master_OpenAPI.yaml" = @(
            (Join-Path $RepoRoot "contracts\Master_OpenAPI.yaml"),
            (Join-Path $RepoRoot "registry\master\Master_OpenAPI.yaml"),
            (Join-Path $RepoRoot "oas\Master_OpenAPI.yaml")
        )
        "Master_Operations_Universe.csv" = @(
            (Join-Path $RepoRoot "registry\master\Master_OPERATIONS_UNIVERSE.csv"),
            (Join-Path $RepoRoot "registry\master\Master_OPERATIONS_UNIVERSE_normalized.csv")
        )
        "Master_SCREENS_CATALOG.csv" = @(
            (Join-Path $RepoRoot "registry\master\Master_SCREENS_CATALOG.csv")
        )
        "TRACEABILITY" = @(
            (Join-Path $RepoRoot "registry\master\Master_TRACEABILITY.csv"),
            (Join-Path $RepoRoot "registry\TRACEABILITY")
        )
    }
    
    foreach ($artifactName in $requiredArtifacts.Keys) {
        $paths = $requiredArtifacts[$artifactName]
        $found = $false
        $valid = $false
        $foundPath = $null
        
        foreach ($path in $paths) {
            if (Test-Path $path) {
                $found = $true
                $foundPath = $path
                
                # Basic validation
                if ($path -match "\.(yaml|yml)$") {
                    try {
                        $content = Get-Content $path -Raw
                        if ($content -match "openapi|swagger" -or $content.Length -gt 100) {
                            $valid = $true
                        }
                    } catch {
                        $result.issues += "Failed to validate $artifactName at $path : $_"
                    }
                } elseif ($path -match "\.csv$") {
                    try {
                        $csv = Import-Csv $path -ErrorAction Stop
                        if ($csv.Count -gt 0) {
                            $valid = $true
                        }
                    } catch {
                        $result.issues += "Failed to validate $artifactName at $path : $_"
                    }
                } elseif (Test-Path $path -PathType Container) {
                    $files = Get-ChildItem $path -Recurse -File | Measure-Object
                    if ($files.Count -gt 0) {
                        $valid = $true
                    }
                } else {
                    $valid = $true  # Assume valid if file exists
                }
                break
            }
        }
        
        $result.artifacts[$artifactName] = [PSCustomObject]@{
            found = $found
            valid = $valid
            path = $foundPath
        }
    }
    
    $result.allPresent = ($result.artifacts.Values | Where-Object { $_.found }).Count -eq $requiredArtifacts.Count
    $result.allValid = ($result.artifacts.Values | Where-Object { $_.valid }).Count -eq $requiredArtifacts.Count
    
    return $result
}

function Test-OrchestratorHealthSignals {
    param(
        [string]$RepoRoot
    )
    
    $result = [PSCustomObject]@{
        reportsFound = $false
        criticalIssues = @()
        warnings = @()
        healthStatus = "UNKNOWN"
    }
    
    $orchestratorDir = Join-Path $RepoRoot "registry\orchestrator"
    $reportsDir = Join-Path $orchestratorDir "reports"
    $plansDir = Join-Path $orchestratorDir "plans"
    
    # Check for existing reports
    if (Test-Path $reportsDir) {
        $reports = Get-ChildItem $reportsDir -Filter "*.md" -Recurse | Select-Object -First 10
        $result.reportsFound = $reports.Count -gt 0
        
        # Scan recent reports for critical issues
        foreach ($report in $reports) {
            $content = Get-Content $report.FullName -Raw
            if ($content -match "(?i)(critical|fatal|error|parity.*fail|missing.*traceability|broken.*contract)") {
                $result.criticalIssues += "Found in $($report.Name)"
            }
            if ($content -match "(?i)(warning|gap|unresolved|placeholder)") {
                $result.warnings += "Found in $($report.Name)"
            }
        }
    }
    
    # Determine health status
    if ($result.criticalIssues.Count -eq 0 -and $result.warnings.Count -lt 5) {
        $result.healthStatus = "HEALTHY"
    } elseif ($result.criticalIssues.Count -eq 0) {
        $result.healthStatus = "DEGRADED"
    } else {
        $result.healthStatus = "CRITICAL"
    }
    
    return $result
}

function Test-ChaosIndicators {
    param(
        [string]$RepoRoot,
        [hashtable]$OrchestratorConfig
    )
    
    $result = [PSCustomObject]@{
        indicators = @()
        score = 0
        level = "LOW"
    }
    
    $indicators = @()
    $score = 0
    
    # Indicator 1: Large inventory mismatch (already checked, but add to chaos)
    # This will be passed from detection result
    
    # Indicator 2: Fragmented OpenAPI
    $openapiPaths = @(
        (Join-Path $RepoRoot "contracts\Master_OpenAPI.yaml"),
        (Join-Path $RepoRoot "registry\master\Master_OpenAPI.yaml"),
        (Join-Path $RepoRoot "oas\Master_OpenAPI.yaml")
    )
    $openapiFiles = Get-ChildItem $RepoRoot -Recurse -Filter "*openapi*.yaml" -ErrorAction SilentlyContinue | Where-Object { $_.FullName -notmatch "node_modules|dist|\.git" }
    if ($openapiFiles.Count -gt 3) {
        $indicators += "Multiple OpenAPI files found ($($openapiFiles.Count)) - potential fragmentation"
        $score += 2
    }
    
    # Indicator 3: Inconsistent naming
    $namingIssues = @()
    $srcDirs = @("apps", "libs", "services")
    foreach ($dir in $srcDirs) {
        $dirPath = Join-Path $RepoRoot $dir
        if (Test-Path $dirPath) {
            $items = Get-ChildItem $dirPath -Directory -ErrorAction SilentlyContinue
            $namingPatterns = $items | ForEach-Object { 
                if ($_.Name -match "^[a-z]") { "lowercase" }
                elseif ($_.Name -match "^[A-Z]") { "uppercase" }
                elseif ($_.Name -match "-") { "kebab" }
                elseif ($_.Name -match "_") { "snake" }
                else { "mixed" }
            }
            $uniquePatterns = $namingPatterns | Select-Object -Unique
            if ($uniquePatterns.Count -gt 2) {
                $namingIssues += "Inconsistent naming in $dir"
            }
        }
    }
    if ($namingIssues.Count -gt 0) {
        $indicators += "Inconsistent naming patterns: $($namingIssues -join ', ')"
        $score += 1
    }
    
    # Indicator 4: Legacy/experimental folders
    $legacyFolders = @("legacy", "old", "deprecated", "experimental", "test", "temp", "tmp", "ToBeRemoved")
    $foundLegacy = @()
    foreach ($folder in $legacyFolders) {
        $folderPath = Join-Path $RepoRoot $folder
        if (Test-Path $folderPath) {
            $foundLegacy += $folder
        }
    }
    if ($foundLegacy.Count -gt 2) {
        $indicators += "Multiple legacy/experimental folders found: $($foundLegacy -join ', ')"
        $score += 1
    }
    
    $result.indicators = $indicators
    $result.score = $score
    
    if ($score -ge 5) {
        $result.level = "HIGH"
    } elseif ($score -ge 2) {
        $result.level = "MEDIUM"
    } else {
        $result.level = "LOW"
    }
    
    return $result
}

function Select-RepoState {
    param(
        [PSCustomObject]$InventoryCheck,
        [PSCustomObject]$SSoTCheck,
        [PSCustomObject]$HealthCheck,
        [PSCustomObject]$ChaosCheck
    )
    
    # Mode A conditions (STRUCTURED)
    $modeAConditions = @(
        ($InventoryCheck.acceptable -eq $true),
        ($SSoTCheck.allPresent -eq $true),
        ($SSoTCheck.allValid -eq $true),
        ($HealthCheck.healthStatus -ne "CRITICAL"),
        ($ChaosCheck.level -ne "HIGH")
    )
    
    $modeAScore = ($modeAConditions | Where-Object { $_ -eq $true }).Count
    
    # If 4 or more conditions met, consider STRUCTURED
    if ($modeAScore -ge 4) {
        return "STRUCTURED"
    } else {
        return "CHAOTIC"
    }
}

# ======================================================
# 0.2 Mode A - STRUCTURED / CLEAN REPO
# ======================================================

function Get-ModeAStrategy {
    <#
    .SYNOPSIS
        Returns Mode A strategy configuration
    #>
    return [PSCustomObject]@{
        mode = "A"
        name = "STRUCTURED_CLEAN"
        allowedActions = @("ANALYZE", "APPLY")
        requiresHumanConfirmation = $true
        ssoTTrustLevel = "HIGH"
        allowedAutoCleanup = $true
        maxAutoCleanupFiles = 10
        gitOperationsAllowed = $false  # Still requires manual git operations
    }
}

# ======================================================
# 0.3 Mode B - CHAOTIC / PARTIALLY BROKEN REPO
# ======================================================

function Get-ModeBStrategy {
    <#
    .SYNOPSIS
        Returns Mode B strategy configuration (Default)
    #>
    return [PSCustomObject]@{
        mode = "B"
        name = "CHAOTIC_PARTIALLY_BROKEN"
        allowedActions = @("ANALYZE")
        requiresHumanConfirmation = $false  # ANALYZE doesn't need confirmation
        ssoTTrustLevel = "LOW"
        allowedAutoCleanup = $false
        gitOperationsAllowed = $false
        zeroIgnoring = $true
        zeroDuplication = $true
        zeroGuessing = $true
    }
}

# ======================================================
# 0.4 Mode Selection & Enforcement
# ======================================================

function Select-OrchestratorMode {
    <#
    .SYNOPSIS
        Selects orchestrator mode (A or B) based on repo state detection
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [hashtable]$OrchestratorConfig,
        
        [Parameter(Mandatory = $false)]
        [string]$ForcedMode = $null  # Allow manual override for testing
    )
    
    if ($ForcedMode -in @("A", "B")) {
        Write-Info "Rule 0.4: Mode forced to $ForcedMode (manual override)"
        $strategy = if ($ForcedMode -eq "A") { Get-ModeAStrategy } else { Get-ModeBStrategy }
        return [PSCustomObject]@{
            mode = $ForcedMode
            strategy = $strategy
            detectionResult = $null
            reason = "Manual override"
        }
    }
    
    # Run detection
    $detectionResult = Invoke-RepoStateDetection -RepoRoot $RepoRoot -OrchestratorConfig $OrchestratorConfig
    
    $selectedMode = $detectionResult.recommendedMode
    $strategy = if ($selectedMode -eq "A") { Get-ModeAStrategy } else { Get-ModeBStrategy }
    
    Write-Info "Rule 0.4: Selected Mode $selectedMode ($($strategy.name))"
    Write-Info "  - Allowed Actions: $($strategy.allowedActions -join ', ')"
    Write-Info "  - SSoT Trust Level: $($strategy.ssoTTrustLevel)"
    
    return [PSCustomObject]@{
        mode = $selectedMode
        strategy = $strategy
        detectionResult = $detectionResult
        reason = "Automatic detection: $($detectionResult.overallState)"
    }
}

function Test-ModeAllowsAction {
    <#
    .SYNOPSIS
        Tests if current mode allows a specific action
    #>
    param(
        [Parameter(Mandatory = $true)]
        [PSCustomObject]$ModeStrategy,
        
        [Parameter(Mandatory = $true)]
        [string]$Action  # "ANALYZE" or "APPLY"
    )
    
    return $Action -in $ModeStrategy.allowedActions
}

function Test-ModeAllowsGitOperation {
    <#
    .SYNOPSIS
        Tests if current mode allows git operations (always false per Rule 0)
    #>
    param(
        [Parameter(Mandatory = $true)]
        [PSCustomObject]$ModeStrategy
    )
    
    # Per Rule 0, git operations are NEVER allowed automatically
    return $false
}

# Functions are available via dot-sourcing (no Export-ModuleMember needed)
# Available functions:
# - Invoke-RepoStateDetection
# - Select-OrchestratorMode
# - Test-ModeAllowsAction
# - Test-ModeAllowsGitOperation
# - Get-ModeAStrategy
# - Get-ModeBStrategy
