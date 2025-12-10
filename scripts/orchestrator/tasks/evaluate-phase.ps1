# ======================================================
# Task: Evaluate Current Phase
# ======================================================
# تقييم المرحلة الحالية
# ======================================================
# This task evaluates the current orchestrator phase based on
# the 12-Phase Blueprint and updates orchestrator-state.json
# ======================================================

$ErrorActionPreference = "Stop"
$RepoRoot = $PWD

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " PHASE EVALUATION - 12 Phase Blueprint Assessment" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Load phase evaluator
$phaseEvaluatorPath = Join-Path $RepoRoot "scripts/orchestrator/core/phase-evaluator.ps1"
if (-not (Test-Path $phaseEvaluatorPath)) {
    Write-Fatal "Phase evaluator not found: $phaseEvaluatorPath"
    exit 1
}

. $phaseEvaluatorPath

# Load helper functions if available
$corePath = Join-Path $RepoRoot "scripts/orchestrator/core"
if (Test-Path (Join-Path $corePath "governance.ps1")) {
    . (Join-Path $corePath "governance.ps1")
}

# Define helper functions if not loaded
if (-not (Get-Command Write-Info -ErrorAction SilentlyContinue)) {
    function Write-Info { param([string]$Message) Write-Host $Message -ForegroundColor Cyan }
}
if (-not (Get-Command Write-Warn -ErrorAction SilentlyContinue)) {
    function Write-Warn { param([string]$Message) Write-Host $Message -ForegroundColor Yellow }
}
if (-not (Get-Command Write-Fatal -ErrorAction SilentlyContinue)) {
    function Write-Fatal { param([string]$Message) Write-Host $Message -ForegroundColor Red }
}

# Run phase evaluation
$statePath = Join-Path $RepoRoot "registry/orchestrator/orchestrator-state.json"
$reportsPath = Join-Path $RepoRoot "registry/orchestrator/reports"

$evaluationResult = Evaluate-OrchestratorPhase -RepoRoot $RepoRoot -StatePath $statePath -ReportsPath $reportsPath

if (-not $evaluationResult) {
    Write-Fatal "Phase evaluation failed"
    exit 1
}

# Update orchestrator-state.json with current phase
if (Test-Path $statePath) {
    try {
        $stateJson = Get-Content $statePath -Raw | ConvertFrom-Json
        # Convert to hashtable for easier modification
        $state = @{}
        $stateJson.PSObject.Properties | ForEach-Object {
            $state[$_.Name] = $_.Value
        }
    } catch {
        Write-Warn "Failed to load state, creating new one..."
        $state = @{
            orchestrator_active = $true
            last_activated_at = (Get-Date).ToString("o")
            mode = "B"
            protection_level = "strict"
        }
    }
} else {
    $state = @{
        orchestrator_active = $true
        last_activated_at = (Get-Date).ToString("o")
        mode = "B"
        protection_level = "strict"
    }
}

# Add phase information
$state.currentPhase = $evaluationResult.phase
$state.phaseStatus = $evaluationResult.phaseStatus
$state.phaseEvaluatedAt = $evaluationResult.evaluatedAt
$state.nextPhase = $evaluationResult.nextPhase
$state.nextPhaseMissing = $evaluationResult.nextPhaseMissing
$state.requiredGuards = $evaluationResult.requiredGuards

# Save updated state
$stateDir = Split-Path $statePath
if (-not (Test-Path $stateDir)) {
    New-Item -ItemType Directory -Path $stateDir -Force | Out-Null
}

$state | ConvertTo-Json -Depth 10 | Out-File -FilePath $statePath -Encoding UTF8

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host " ✅ Phase Evaluation Complete" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host ""
Write-Host "Current Phase: $($evaluationResult.phase)" -ForegroundColor Cyan
Write-Host "Phase Status: $($evaluationResult.phaseStatus)" -ForegroundColor $(if ($evaluationResult.phaseStatus -eq "complete") { "Green" } else { "Yellow" })
Write-Host "Next Phase: $($evaluationResult.nextPhase)" -ForegroundColor Cyan
Write-Host ""
Write-Host "State updated: $statePath" -ForegroundColor Gray
Write-Host ""

# Save evaluation report
$reportPath = Join-Path $reportsPath "phase-evaluation-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
$evaluationResult | ConvertTo-Json -Depth 10 | Out-File -FilePath $reportPath -Encoding UTF8
Write-Host "Evaluation report saved: $reportPath" -ForegroundColor Gray
Write-Host ""

return $evaluationResult

