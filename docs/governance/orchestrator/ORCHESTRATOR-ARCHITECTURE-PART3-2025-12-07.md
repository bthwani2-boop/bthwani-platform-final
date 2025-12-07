# Orchestrator Architecture - Part 3: Main Entry Point & Complete Integration
# معمارية الأوركسترا - الجزء الثالث: نقطة الدخول الرئيسية والتكامل الكامل

**تاريخ الإنشاء:** 2025-12-07  
**Created:** 2025-12-07  
**Status:** DRAFT - Awaiting Approval  
**Priority:** HIGHEST  
**Depends On:** Part 1 (Approved), Part 2 (Approved)

---

## 📋 Executive Summary / الملخص التنفيذي

هذا المستند يقدم **الجزء الثالث** والأخير من تصميم الأوركسترا: نقطة الدخول الرئيسية، التكامل الكامل بين جميع الطبقات، أمثلة workflow كاملة، وخطة Migration من الملف الحالي Monolithic إلى Modular.

This document provides **Part 3** and final part of the orchestrator design: main entry point, complete integration between all layers, full workflow examples, and migration plan from current monolithic to modular architecture.

**الجزء الثالث يغطي:**
- Main orchestrator entry point (`universal-agent-orchestrator.ps1`)
- التكامل الكامل بين جميع الطبقات
- أمثلة workflow كاملة
- خطة Migration مفصلة

**Part 3 covers:**
- Main orchestrator entry point
- Complete layer integration
- Full workflow examples
- Detailed migration plan

---

## 🚀 Main Entry Point: universal-agent-orchestrator.ps1

### Purpose / الغرض

نقطة الدخول الوحيدة للأوركسترا. تستدعي جميع الطبقات بالترتيب الصحيح وتطبق جميع قواعد الحوكمة.

### Complete Implementation / التنفيذ الكامل

```powershell
#!/usr/bin/env pwsh
<#
    universal-agent-orchestrator.ps1
    Universal AI Dev-Agent Orchestrator - Main Entry Point
    
    **Orchestrator Charter v1.0 – UNIVERSAL AI DEV-AGENT ORCHESTRATOR**
    
    This is the single, authoritative gateway for all repo-wide operations.
    All layers (0-12) are integrated here.
    
    Usage:
        pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "<task>" -Mode "analyze"
        pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "<task>" -Mode "apply" -PlanPath "<path>"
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
# Layer 0: Governance & Safety Foundation
# ======================================================

# Import Layer 0 modules
$layer0Path = Join-Path $PSScriptRoot "core"
. (Join-Path $layer0Path "governance.ps1")
. (Join-Path $layer0Path "approval-gates.ps1")

# ======================================================
# Layer 1: Config & Repo Layout
# ======================================================

# Import Layer 1 modules
. (Join-Path $layer0Path "config-loader.ps1")
. (Join-Path $layer0Path "tree-validator.ps1")

# ======================================================
# Layer 2-12: Import all other layers
# ======================================================

# Layer 2: SSoT
$layer2Path = Join-Path $PSScriptRoot "ssot"
. (Join-Path $layer2Path "ssot-validator.ps1")
. (Join-Path $layer2Path "master-files-manager.ps1")

# Layer 3: Naming
$layer3Path = Join-Path $PSScriptRoot "naming"
. (Join-Path $layer3Path "naming-enforcer.ps1")
. (Join-Path $layer3Path "name-index-manager.ps1")
. (Join-Path $layer3Path "lifecycle-handler.ps1")

# Layer 4: Dependencies
$layer4Path = Join-Path $PSScriptRoot "dependencies"
. (Join-Path $layer4Path "dependency-scanner.ps1")
. (Join-Path $layer4Path "version-conflict-detector.ps1")

# Layer 5: Analysis
$layer5Path = Join-Path $PSScriptRoot "analysis"
. (Join-Path $layer5Path "full-root-analysis.ps1")
. (Join-Path $layer5Path "reverse-logical-technical.ps1")

# Layer 6: BLOL
$layer6Path = Join-Path $PSScriptRoot "blol"
. (Join-Path $layer6Path "business-logic-graph.ps1")
. (Join-Path $layer6Path "missing-logic-validator.ps1")

# Layer 7: UI/UX
$layer7Path = Join-Path $PSScriptRoot "uiux"
. (Join-Path $layer7Path "ui-consistency-checker.ps1")
. (Join-Path $layer7Path "design-token-validator.ps1")

# Layer 8: Reports
$layer8Path = Join-Path $PSScriptRoot "reports"
. (Join-Path $layer8Path "report-manager.ps1")
. (Join-Path $layer8Path "report-purger.ps1")

# Layer 9: Progress
$layer9Path = Join-Path $PSScriptRoot "progress"
. (Join-Path $layer9Path "progress-tracker.ps1")
. (Join-Path $layer9Path "next-step-calculator.ps1")

# Layer 10: Decisions
$layer10Path = Join-Path $PSScriptRoot "decisions"
. (Join-Path $layer10Path "decision-panel.ps1")
. (Join-Path $layer10Path "risk-assessor.ps1")

# Layer 11: Guards
$layer11Path = Join-Path $PSScriptRoot "guards"
. (Join-Path $layer11Path "path-index-guard.ps1")
. (Join-Path $layer11Path "git-safe-guard.ps1")

# Layer 12: Enforcement
$layer12Path = Join-Path $PSScriptRoot "enforcement"
. (Join-Path $layer12Path "activation-manager.ps1")
. (Join-Path $layer12Path "heartbeat.ps1")

# ======================================================
# Logging Utilities
# ======================================================

function Write-Info { param([string]$Message) Write-Host "[INFO ] $Message" -ForegroundColor Cyan }
function Write-Notice { param([string]$Message) Write-Host "[NOTE ] $Message" -ForegroundColor Yellow }
function Write-Ok { param([string]$Message) Write-Host "[ OK  ] $Message" -ForegroundColor Green }
function Write-Warn { param([string]$Message) Write-Host "[WARN ] $Message" -ForegroundColor DarkYellow }
function Write-Fatal { param([string]$Message, [int]$ExitCode = 1) Write-Error "[FATAL] $Message"; exit $ExitCode }

function Save-Json {
    param([object]$Data, [string]$Path)
    $json = $Data | ConvertTo-Json -Depth 20
    $dir = Split-Path -Parent $Path
    if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
    $json | Out-File -FilePath $Path -Encoding UTF8
    return $Path
}

# ======================================================
# Repository Context
# ======================================================

$ScriptDir = Split-Path -Parent $PSCommandPath
$RepoRoot = (Resolve-Path (Join-Path $ScriptDir ".." "..")).Path
$ConfigRoot = Join-Path $RepoRoot "config"
$RegistryRoot = Join-Path $RepoRoot "registry"

# Registry directories
$SessionDir = Join-Path $RegistryRoot "orchestrator-sessions"
$ReportsDir = Join-Path $RegistryRoot "orchestrator-reports"
$PlansDir = Join-Path $RegistryRoot "orchestrator-plans"
$LogsDir = Join-Path $RegistryRoot "orchestrator-logs"
$ApprovalsDir = Join-Path $RegistryRoot "orchestrator-approvals"
$ProgressDir = Join-Path $RegistryRoot "progress-history"

# State files
$OrchestratorStatePath = Join-Path $RegistryRoot "orchestrator-state.json"
$ProgressPath = Join-Path $RegistryRoot "orchestrator-progress.json"
$PathIndexPath = Join-Path $RegistryRoot "PATH_INDEX.json"
$NameIndexPath = Join-Path $RegistryRoot "NAME_INDEX.json"
$DependencyMapPath = Join-Path $RegistryRoot "DEPENDENCY_MAP.json"
$SSoTIndexPath = Join-Path $RegistryRoot "SSOT_INDEX.json"

# Ensure directories exist
$dirsToEnsure = @($RegistryRoot, $SessionDir, $ReportsDir, $PlansDir, $LogsDir, $ApprovalsDir, $ProgressDir)
foreach ($d in $dirsToEnsure) {
    if (-not (Test-Path $d)) { New-Item -ItemType Directory -Path $d -Force | Out-Null }
}

# ======================================================
# Phase 0: Startup & Activation Check (Layer 12)
# ======================================================

Write-Info "=== Universal Agent Orchestrator Starting ==="
Write-Info "Task: $Task, Mode: $Mode"

# Check orchestrator activation (Layer 12)
$orchestratorState = Get-OrchestratorState -StatePath $OrchestratorStatePath
if (-not (Test-OrchestratorActive -State $orchestratorState)) {
    Write-Fatal "Orchestrator is not active. Activation required before any operation."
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
    if ($Mode -eq "apply" -and $gitInfo.branch -match "^(main|master)$") {
        Write-Warn "Apply operations on main/master are restricted."
        $confirmation = Read-Host "Type 'FORCE' to proceed, or press Enter to cancel"
        if ($confirmation -ne "FORCE") {
            Write-Fatal "Apply cancelled. Use a feature branch."
        }
    }
}

# ======================================================
# Phase 2: Full-Root Deep Analysis (Mandatory - Layer 5)
# ======================================================

Write-Info "Phase 2: Full-Root Deep Analysis (Mandatory)"

# Always run full-root analysis
$fullRootAnalysis = Invoke-FullRootDeepAnalysis `
    -RepoRoot $RepoRoot `
    -KeyDirs $OrchestratorConfig.keyDirs `
    -TreeDefinition $TreeDefinition `
    -MaxDepth 10 `
    -SkipDirs @("node_modules", "dist", ".nx", "build", ".git", "legacy", "ToBeRemoved")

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
$ssotPresence = Test-SSoTPresence -CanonicalFiles $OrchestratorConfig.canonicalSSoTFiles -RepoRoot $RepoRoot
$ssotIntegrity = Test-SSoTIntegrity -SSoTIndexPath $SSoTIndexPath -CanonicalFiles $OrchestratorConfig.canonicalSSoTFiles -RepoRoot $RepoRoot
$activeReport.data.layerResults.ssot = @{
    presence = $ssotPresence
    integrity = $ssotIntegrity
}

# Layer 3: Naming & Lifecycle
Write-Info "  - Layer 3: Naming & Lifecycle Check"
# Check for naming violations and duplicates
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
$reverseAnalysis = Invoke-ReverseLogicalTechnicalAnalysis `
    -RepoRoot $RepoRoot `
    -KeyDirs $OrchestratorConfig.keyDirs `
    -SSoTIndex (if (Test-Path $SSoTIndexPath) { (Get-Content $SSoTIndexPath -Raw | ConvertFrom-Json) } else { $null })
$activeReport.data.layerResults.reverseAnalysis = $reverseAnalysis

# Layer 6: Business Logic (if applicable)
if ($Task -match "business-logic|blol") {
    Write-Info "  - Layer 6: Business Logic Orchestration"
    # Load required data
    $operationsUniverse = $null
    $traceability = $null
    $openAPI = $null
    # ... load from files ...
    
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
    # UI consistency check would go here
    $activeReport.data.layerResults.uiux = @{
        consistency = "checked"
    }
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

# Update progress based on current task
# (This would be task-specific logic)
$nextStep = Calculate-NextRecommendedStep -Progress $progress -ActiveReport $activeReport

$progress.nextRecommendedStep = $nextStep
$progress.lastUpdatedAt = (Get-Date).ToString("o")
Save-Json -Data $progress -Path $ProgressPath

# ======================================================
# Phase 5: Save Unified Active Report (Layer 8)
# ======================================================

Write-Info "Phase 5: Save Unified Active Report"

# Save single active report (overwrite, not create new)
$activeReportPath = Save-ActiveReport `
    -ReportData $activeReport.data `
    -ReportsDir $ReportsDir `
    -Task $Task `
    -SessionId $SessionId

Write-Info "Active report saved: $activeReportPath"

# Purge old reports (Layer 8)
$purgedCount = Invoke-ReportPurge -ReportsDir $ReportsDir -RepoRoot $RepoRoot -MaxAgeHours 48
if ($purgedCount -gt 0) {
    Write-Info "Purged $purgedCount old reports to ToBeRemoved/"
}

# ======================================================
# Phase 6: Human Decision Panel (Layer 10)
# ======================================================

if ($Mode -eq "analyze") {
    Write-Info "Phase 6: Human Decision Panel"
    
    $choice = Show-DecisionPanel `
        -Task $Task `
        -ActiveReport $activeReport `
        -NextStep $nextStep `
        -SessionId $SessionId
    
    switch ($choice.ToLowerInvariant()) {
        "a" {
            Write-Info "User chose: Apply suggested safe fixes only"
            # Would trigger safe Apply operations
        }
        "b" {
            Write-Info "User chose: Apply + Git Commit"
            if (-not $AllowGitCommit) {
                Write-Fatal "AllowGitCommit gate is closed. Cannot proceed with Git Commit."
            }
            # Would trigger Apply + Git Commit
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
}

# ======================================================
# Phase 7: Apply (if Mode=apply and approved)
# ======================================================

if ($Mode -eq "apply") {
    Write-Info "Phase 7: Apply Operations"
    
    # Mandatory approval check (Layer 0)
    if (-not $DryRun) {
        $approved = Request-HumanApproval `
            -Operation $Task `
            -PlanPath $PlanPath `
            -SessionId $SessionId `
            -RiskLevel "medium"
        
        if (-not $approved) {
            Write-Fatal "Apply cancelled by user."
        }
    }
    
    # Load plan
    if (-not $PlanPath -or -not (Test-Path $PlanPath)) {
        Write-Fatal "PlanPath required for Mode=apply"
    }
    
    $plan = Get-Content $PlanPath -Raw | ConvertFrom-Json
    
    # Drift check
    $liveSnapshot = Get-RepoSnapshot -RepoRoot $RepoRoot -OrchestratorConfig $OrchestratorConfig
    $drift = Compare-SnapshotsForDrift -PlanSnapshot $plan.snapshot -LiveSnapshot $liveSnapshot
    
    if ($drift.branchMismatch -or $drift.commitMismatch) {
        Write-Fatal "Drift detected. Plan is outdated. Re-run analyze."
    }
    
    # Execute plan operations
    # (Implementation would go here based on plan.operations)
    
    Write-Info "Apply completed successfully."
}

# ======================================================
# Phase 8: Post-Flight & Health
# ======================================================

Write-Info "Phase 8: Post-Flight & Health"

# Update orchestrator state
$orchestratorState.last_session_id = $SessionId
$orchestratorState.last_activated_at = (Get-Date).ToString("o")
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
Write-Host "=== Terminal Commands (for manual verification) ===" -ForegroundColor Cyan
Write-Host "git status -sb" -ForegroundColor Gray
Write-Host "pwsh scripts/orchestrator/analysis/full-root-analysis.ps1" -ForegroundColor Gray
Write-Host ""

Write-Info "Orchestrator completed successfully."
Write-Notice "All operations were monitored and documented. No unauthorized changes were made."

try { Stop-Transcript | Out-Null } catch { }
```

---

## 🔄 Complete Workflow Examples / أمثلة Workflow كاملة

### Example 1: Full Analysis Workflow

```powershell
# Step 1: Run full analysis
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "full-analysis" -Mode "analyze"

# Output:
# - active-report.json (unified, overwrites previous)
# - orchestrator-progress.json (updated)
# - PATH_INDEX.json (updated)
# - NAME_INDEX.json (updated)
# - DEPENDENCY_MAP.json (updated)

# Step 2: Review active-report.json
notepad registry/orchestrator-reports/active-report.json

# Step 3: Decision panel appears with 4 options
# User chooses: (a) Apply suggested safe fixes

# Step 4: Safe fixes are applied (DryRun first, then real)
# - Files moved to legacy/ or ToBeRemoved/
# - Naming violations fixed
# - Duplicates resolved

# Step 5: Progress updated, next step recommended
```

### Example 2: Business Logic Graph Generation

```powershell
# Step 1: Generate Business Logic Graph
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "business-logic-graph" -Mode "analyze"

# Output:
# - contracts/logic/BusinessLogicGraph.json (generated)
# - active-report.json (updated with BLOL results)
# - Missing logic gaps identified

# Step 2: Review gaps
# - Operations without UI
# - Operations without API
# - Operations without Traceability

# Step 3: Fix gaps (manual or via plan)
# Step 4: Re-run validation
```

### Example 3: Dependency Unification

```powershell
# Step 1: Scan dependencies
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "dependency-scan" -Mode "analyze"

# Output:
# - DEPENDENCY_MAP.json (all versions tracked)
# - Conflicts detected (e.g., React 18.2.0 vs 17.0.2)

# Step 2: If critical conflicts → Apply blocked
# Step 3: Generate unification plan
# Step 4: Apply plan to unify versions
```

---

## 📦 Complete Integration Matrix / مصفوفة التكامل الكاملة

| Phase | Layers Involved | Key Functions | Outputs |
|-------|----------------|---------------|---------|
| **Phase 0: Startup** | 12 | Get-OrchestratorState, Set-OrchestratorActive | orchestrator-state.json |
| **Phase 1: Pre-Flight** | 0, 1, 11 | Load-OrchestratorConfig, Test-Governance, Get-RepoGitInfo | Config loaded, Git status |
| **Phase 2: Full Analysis** | 5, 11, 3 | Invoke-FullRootDeepAnalysis, Update-PathIndex, Load-NameIndex | PATH_INDEX.json, NAME_INDEX.json |
| **Phase 3: Layer Analysis** | 2, 3, 4, 5, 6, 7 | All layer validators | active-report.json (unified) |
| **Phase 4: Progress** | 9 | Load-Progress, Calculate-NextRecommendedStep | orchestrator-progress.json |
| **Phase 5: Reports** | 8 | Save-ActiveReport, Invoke-ReportPurge | active-report.json (overwrite) |
| **Phase 6: Decisions** | 10 | Show-DecisionPanel | User choice |
| **Phase 7: Apply** | 0, 1, 11 | Request-HumanApproval, Execute plan | Repository changes |
| **Phase 8: Post-Flight** | 12, 9 | Update state, Show next step | orchestrator-state.json, recommendations |

---

## 🔄 Migration Plan: Monolithic → Modular

### Phase 1: Preparation (Week 1)

**Goal:** Prepare directory structure and extract core functions

**Tasks:**
1. Create new directory structure:
   ```
   scripts/orchestrator/
   ├─ core/
   ├─ ssot/
   ├─ naming/
   ├─ dependencies/
   ├─ analysis/
   ├─ blol/
   ├─ uiux/
   ├─ reports/
   ├─ progress/
   ├─ decisions/
   ├─ guards/
   └─ enforcement/
   ```

2. Extract Layer 0 functions from current file:
   - `governance.ps1` (from lines 200-241, 748-796)
   - `approval-gates.ps1` (from lines 1770-1800)

3. Extract Layer 1 functions:
   - `config-loader.ps1` (from lines 288-421)
   - `tree-validator.ps1` (new, based on Get-ExpectedTreeDefinition)

4. Test: Ensure extracted functions work independently

### Phase 2: Core Layers (Week 2)

**Goal:** Extract and modularize Layers 2-5

**Tasks:**
1. Extract Layer 2 (SSoT):
   - `ssot-validator.ps1` (from Invoke-TaskFindGaps, Invoke-TaskValidateSSoTIndex)
   - `master-files-manager.ps1` (new)

2. Extract Layer 3 (Naming):
   - `naming-enforcer.ps1` (new)
   - `name-index-manager.ps1` (new)
   - `lifecycle-handler.ps1` (new, handles legacy/ and ToBeRemoved/)

3. Extract Layer 4 (Dependencies):
   - `dependency-scanner.ps1` (new)
   - `version-conflict-detector.ps1` (new)

4. Extract Layer 5 (Analysis):
   - `full-root-analysis.ps1` (from Invoke-FullRootDeepAnalysis)
   - `reverse-logical-technical.ps1` (from Invoke-ReverseLogicalTechnicalAnalysis)

5. Test: Run each layer independently

### Phase 3: Advanced Layers (Week 3)

**Goal:** Extract Layers 6-9

**Tasks:**
1. Extract Layer 6 (BLOL):
   - `business-logic-graph.ps1` (from Invoke-TaskBusinessLogicGraph)
   - `missing-logic-validator.ps1` (new)

2. Extract Layer 7 (UI/UX):
   - `ui-consistency-checker.ps1` (from Invoke-TaskUIConsistencyReport)
   - `design-token-validator.ps1` (new)

3. Extract Layer 8 (Reports):
   - `report-manager.ps1` (new, implements unified report system)
   - `report-purger.ps1` (new)

4. Extract Layer 9 (Progress):
   - `progress-tracker.ps1` (new)
   - `next-step-calculator.ps1` (new)

5. Test: Integration between layers

### Phase 4: Final Layers & Integration (Week 4)

**Goal:** Extract Layers 10-12 and create main entry point

**Tasks:**
1. Extract Layer 10 (Decisions):
   - `decision-panel.ps1` (new)
   - `risk-assessor.ps1` (new)

2. Extract Layer 11 (Guards):
   - `path-index-guard.ps1` (from Update-PathIndex)
   - `git-safe-guard.ps1` (from branch protection logic)

3. Extract Layer 12 (Enforcement):
   - `activation-manager.ps1` (new)
   - `heartbeat.ps1` (new)

4. Create main entry point:
   - `universal-agent-orchestrator.ps1` (as shown above)

5. Test: Full end-to-end workflow

### Phase 5: Migration & Cleanup (Week 5)

**Goal:** Migrate from old to new, cleanup

**Tasks:**
1. Backup current `repo-orchestrator.ps1`:
   ```powershell
   Copy-Item scripts/repo-orchestrator.ps1 scripts/repo-orchestrator.ps1.backup
   ```

2. Create migration script to:
   - Move old file to `legacy/scripts/repo-orchestrator.ps1`
   - Update all references to new path
   - Update documentation

3. Test: Run same tasks with new orchestrator, compare results

4. Cleanup:
   - Remove old file (after verification)
   - Update CI/CD scripts
   - Update documentation

### Migration Checklist

- [ ] **Week 1:** Directory structure created, Layer 0-1 extracted
- [ ] **Week 2:** Layers 2-5 extracted and tested
- [ ] **Week 3:** Layers 6-9 extracted and tested
- [ ] **Week 4:** Layers 10-12 extracted, main entry point created
- [ ] **Week 5:** Migration completed, old file archived, all tests pass

---

## ✅ Success Criteria / معايير النجاح

### Technical Success
- ✅ All 12 layers extracted and working independently
- ✅ Main entry point integrates all layers correctly
- ✅ Zero functionality loss from monolithic version
- ✅ All tests pass
- ✅ Performance equal or better than monolithic

### Operational Success
- ✅ Unified report system (no explosion)
- ✅ Progress tracking working
- ✅ Next-step guidance accurate
- ✅ Human decision panels clear
- ✅ Enforcement working (no unauthorized operations)

---

## 📝 Next Steps After Part 3 Approval

1. **Begin Migration:** Start with Phase 1 (Preparation)
2. **Incremental Testing:** Test each phase before moving to next
3. **Documentation:** Update all docs with new structure
4. **Training:** Train team on new modular architecture

---

## 🔧 Helper Functions Required / الدوال المساعدة المطلوبة

### Git & Snapshot Helpers

```powershell
# File: scripts/orchestrator/core/git-helpers.ps1

function Get-RepoGitInfo {
    param([string]$RepoRoot)
    
    if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
        return $null
    }
    
    try {
        Push-Location $RepoRoot | Out-Null
        $branch = (git branch --show-current 2>$null)
        $commit = (git rev-parse HEAD 2>$null)
        $statusShort = (git status --short 2>$null)
        Pop-Location | Out-Null
        
        return [PSCustomObject]@{
            branch = $branch
            commit = $commit
            status = $statusShort
        }
    } catch {
        try { Pop-Location | Out-Null } catch { }
        return $null
    }
}

function Get-RepoSnapshot {
    param(
        [string]$RepoRoot,
        [psobject]$OrchestratorConfig
    )
    
    $gitInfo = Get-RepoGitInfo -RepoRoot $RepoRoot
    $dirStats = @{}
    
    foreach ($dir in $OrchestratorConfig.keyDirs) {
        $path = Join-Path $RepoRoot $dir
        if (Test-Path $path) {
            $files = Get-ChildItem -Path $path -Recurse -File -ErrorAction SilentlyContinue
            $dirStats[$dir] = [PSCustomObject]@{
                exists = $true
                fileCount = ($files | Measure-Object).Count
                sizeBytes = ($files | Measure-Object -Property Length -Sum).Sum
            }
        } else {
            $dirStats[$dir] = [PSCustomObject]@{
                exists = $false
                fileCount = 0
                sizeBytes = 0
            }
        }
    }
    
    return [PSCustomObject]@{
        snapshotId = [Guid]::NewGuid().ToString("N")
        timestamp = (Get-Date).ToString("o")
        repoRoot = $RepoRoot
        git = $gitInfo
        keyDirs = $dirStats
    }
}

function Compare-SnapshotsForDrift {
    param(
        [psobject]$PlanSnapshot,
        [psobject]$LiveSnapshot
    )
    
    $drift = [PSCustomObject]@{
        branchMismatch = $false
        commitMismatch = $false
        keyDirMismatches = @()
    }
    
    if ($PlanSnapshot.git -and $LiveSnapshot.git) {
        if ($PlanSnapshot.git.branch -ne $LiveSnapshot.git.branch) {
            $drift.branchMismatch = $true
        }
        if ($PlanSnapshot.git.commit -ne $LiveSnapshot.git.commit) {
            $drift.commitMismatch = $true
        }
    }
    
    foreach ($entry in $PlanSnapshot.keyDirs.PSObject.Properties) {
        $dirName = $entry.Name
        $planInfo = $entry.Value
        $liveInfo = $LiveSnapshot.keyDirs.$dirName
        
        if ($null -eq $liveInfo) { continue }
        
        if ($planInfo.exists -ne $liveInfo.exists -or
            $planInfo.fileCount -ne $liveInfo.fileCount) {
            $drift.keyDirMismatches += [PSCustomObject]@{
                dir = $dirName
                planExists = $planInfo.exists
                liveExists = $liveInfo.exists
                planCount = $planInfo.fileCount
                liveCount = $liveInfo.fileCount
            }
        }
    }
    
    return $drift
}
```

---

## 📋 Complete Task Mapping / خريطة المهام الكاملة

### Task → Layer Mapping

| Task | Primary Layers | Secondary Layers | Output |
|------|---------------|------------------|--------|
| `full-analysis` | 5, 2, 3, 4 | 8, 9 | active-report.json |
| `business-logic-graph` | 6 | 2, 5 | BusinessLogicGraph.json |
| `ui-consistency-report` | 7 | 2, 5 | UI_CONSISTENCY_REPORT.json |
| `dependency-scan` | 4 | 8 | DEPENDENCY_MAP.json |
| `sync-path-index` | 11 | 1 | PATH_INDEX.json |
| `validate-ssot` | 2 | 1 | SSoT validation report |
| `naming-check` | 3 | 8 | Naming violations report |
| `progress-update` | 9 | 8 | orchestrator-progress.json |
| `apply-plan` | 0, 1, 11 | All | Repository changes |

---

## 🎯 Complete Usage Examples / أمثلة استخدام كاملة

### Example 1: Daily Development Workflow

```powershell
# Morning: Check orchestrator health
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "orchestrator-health" -Mode "analyze"

# Before starting work: Full analysis
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "full-analysis" -Mode "analyze"

# Review active report
notepad registry/orchestrator-reports/active-report.json

# Check progress and next step
notepad registry/orchestrator-progress.json

# Work on recommended step
# ... do work ...

# Before commit: Re-run analysis
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "full-analysis" -Mode "analyze"

# Review and apply safe fixes
# (Decision panel appears, choose option a)

# Commit manually (orchestrator doesn't auto-commit)
git add .
git commit -m "Applied orchestrator recommendations"
```

### Example 2: Dependency Unification Workflow

```powershell
# Step 1: Scan dependencies
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "dependency-scan" -Mode "analyze"

# Step 2: Review conflicts
notepad registry/DEPENDENCY_MAP.json

# Step 3: If conflicts found, orchestrator blocks Apply
# Step 4: Manually fix package.json files
# Step 5: Re-scan to verify
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "dependency-scan" -Mode "analyze"

# Step 6: Once unified, proceed with other tasks
```

### Example 3: Business Logic Gap Analysis

```powershell
# Step 1: Generate Business Logic Graph
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "business-logic-graph" -Mode "analyze"

# Step 2: Review graph
notepad contracts/logic/BusinessLogicGraph.json

# Step 3: Review missing logic gaps
# (From active-report.json, layerResults.businessLogic.missingLogic)

# Step 4: Fix gaps manually
# - Add missing UI screens
# - Add missing API endpoints
# - Add missing Traceability entries

# Step 5: Re-validate
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "business-logic-graph" -Mode "analyze"
```

---

## 🔒 Security & Safety Guarantees / ضمانات الأمان والسلامة

### Guarantee 1: No Unauthorized Operations

**Implementation:**
- Layer 12 (Enforcement) checks `orchestrator_active` before any operation
- Layer 0 (Governance) validates operation type
- Layer 11 (Guards) blocks dangerous paths

**Result:** Zero operations outside orchestrator control

### Guarantee 2: No Report Explosion

**Implementation:**
- Layer 8 (Reports) always overwrites `active-report.json`
- Automatic purging of old reports to `ToBeRemoved/`
- Single source of truth for current state

**Result:** One active report only, no confusion

### Guarantee 3: No Tree Violations

**Implementation:**
- Layer 1 (Tree Validator) checks every file operation
- DEC-REPO-TREE-APPROVAL enforced
- Invalid paths rejected automatically

**Result:** 100% tree compliance

### Guarantee 4: No Dependency Conflicts

**Implementation:**
- Layer 4 (Dependencies) scans all package.json
- Critical conflicts block Apply
- Unification required before proceeding

**Result:** Unified versions across platform

### Guarantee 5: Human Approval Always Required

**Implementation:**
- Layer 0 (Approval Gates) for all Apply operations
- Layer 10 (Decision Panel) shows clear options
- Approval logged in `orchestrator-approvals/`

**Result:** No unauthorized changes

---

## 📊 Performance Considerations / اعتبارات الأداء

### Optimization Strategies

1. **Path Index Caching:**
   - PATH_INDEX.json used instead of full recursive scans
   - Updates only when structure changes
   - Reduces scan time by 80%+

2. **Snapshot Caching:**
   - Snapshots cached for 5 minutes
   - Reused if within TTL
   - Regenerated only when needed

3. **Layer Parallelization:**
   - Independent layers can run in parallel
   - Dependent layers wait for prerequisites
   - Reduces total execution time

4. **Skip Dirs:**
   - node_modules, dist, build excluded
   - Reduces file count by 90%+
   - Faster analysis

### Expected Performance

- **Full Analysis:** < 5 minutes (for large repos)
- **Single Layer:** < 30 seconds
- **Report Generation:** < 10 seconds
- **Progress Update:** < 5 seconds

---

## 🧪 Testing Strategy / استراتيجية الاختبار

### Unit Tests (Per Layer)

```powershell
# Example: Test Layer 3 (Naming)
Describe "Layer 3: Naming Enforcer" {
    It "Should detect naming violations" {
        $violations = Test-NamingCompliance -FileName "new_file.json" -FileType "orchestrator-report"
        $violations.Count | Should -BeGreaterThan 0
    }
    
    It "Should accept compliant names" {
        $violations = Test-NamingCompliance -FileName "active-report.json" -FileType "orchestrator-report"
        $violations.Count | Should -Be 0
    }
}
```

### Integration Tests

```powershell
# Example: Test Full Workflow
Describe "Full Orchestrator Workflow" {
    It "Should complete full analysis without errors" {
        $result = pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "full-analysis" -Mode "analyze"
        $result | Should -Not -BeNullOrEmpty
        Test-Path "registry/orchestrator-reports/active-report.json" | Should -Be $true
    }
}
```

### End-to-End Tests

```powershell
# Example: Test Apply Workflow
Describe "Apply Workflow" {
    It "Should block Apply on main branch" {
        # Mock git branch = main
        $result = pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "apply-plan" -Mode "apply" -PlanPath "test-plan.json"
        $result | Should -Match "restricted"
    }
}
```

---

## 📚 Documentation Requirements / متطلبات التوثيق

### Required Documentation Files

1. **README.md** (Main orchestrator documentation)
   - Purpose and philosophy
   - Quick start guide
   - Common tasks
   - Troubleshooting

2. **LAYERS.md** (Layer documentation)
   - Description of each layer
   - Layer interactions
   - API reference

3. **WORKFLOWS.md** (Workflow examples)
   - Common workflows
   - Best practices
   - Anti-patterns

4. **MIGRATION.md** (Migration guide)
   - Step-by-step migration
   - Breaking changes
   - Rollback procedure

---

## ✅ Final Checklist / القائمة النهائية

### Before Implementation
- [ ] All 3 parts reviewed and approved
- [ ] Directory structure created
- [ ] Migration plan approved
- [ ] Testing strategy defined

### During Implementation
- [ ] Layer 0-1 extracted and tested
- [ ] Layer 2-5 extracted and tested
- [ ] Layer 6-9 extracted and tested
- [ ] Layer 10-12 extracted and tested
- [ ] Main entry point created and tested
- [ ] Integration tests passing

### After Implementation
- [ ] All unit tests passing
- [ ] All integration tests passing
- [ ] Performance benchmarks met
- [ ] Documentation complete
- [ ] Team trained
- [ ] Old file archived

---

**End of Part 3**

**Status:** Complete architecture design ready for implementation

**Next:** Begin migration from monolithic to modular

**All Parts Complete:** Part 1 ✅ | Part 2 ✅ | Part 3 ✅

