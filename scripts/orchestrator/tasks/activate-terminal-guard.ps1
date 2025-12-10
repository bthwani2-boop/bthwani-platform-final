# ======================================================
# Task: Activate Terminal Guard (Phase-Aware)
# ======================================================
# تفعيل حارس التيرمنال (واعي بالمرحلة)
# ======================================================
# This task activates the phase-aware terminal guard
# based on the current phase from orchestrator-state.json
# ======================================================

$ErrorActionPreference = "Stop"
$RepoRoot = $PWD

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " TERMINAL GUARD ACTIVATION - Phase-Aware" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Load terminal guard
$terminalGuardPath = Join-Path $RepoRoot "scripts/orchestrator/guards/terminal-guard.ps1"
if (-not (Test-Path $terminalGuardPath)) {
    Write-Fatal "Terminal guard not found: $terminalGuardPath"
    exit 1
}

. $terminalGuardPath

# Load phase evaluator to get current phase
$phaseEvaluatorPath = Join-Path $RepoRoot "scripts/orchestrator/core/phase-evaluator.ps1"
if (Test-Path $phaseEvaluatorPath) {
    . $phaseEvaluatorPath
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

# Get current phase
$statePath = Join-Path $RepoRoot "registry/orchestrator/orchestrator-state.json"
$blueprintPath = Join-Path $RepoRoot "registry/orchestrator/blueprints/phases-12-blueprint.json"

$currentPhase = "PHASE_0"
$phaseConfig = $null

# Read phase from state
if (Test-Path $statePath) {
    try {
        $state = Get-Content $statePath -Raw | ConvertFrom-Json
        if ($state.currentPhase) {
            $currentPhase = $state.currentPhase
        }
    } catch {
        Write-Warn "Failed to read phase from state: $_"
    }
}

# Load phase configuration from blueprint
if (Test-Path $blueprintPath) {
    try {
        $blueprint = Get-Content $blueprintPath -Raw | ConvertFrom-Json
        $phaseConfig = $blueprint.phases.$currentPhase
    } catch {
        Write-Warn "Failed to load blueprint: $_"
    }
}

Write-Host "Current Phase: $currentPhase" -ForegroundColor Cyan
if ($phaseConfig) {
    Write-Host "Phase Name: $($phaseConfig.phaseName) / $($phaseConfig.phaseNameAr)" -ForegroundColor Cyan
    Write-Host "Phase Objective: $($phaseConfig.phaseObjective)" -ForegroundColor Gray
    Write-Host ""
    
    # Display terminal behavior
    if ($phaseConfig.terminalBehavior) {
        $tb = $phaseConfig.terminalBehavior
        Write-Host "Terminal Guard Configuration:" -ForegroundColor Yellow
        Write-Host "  Strictness: $($tb.terminalGuard.strictness)" -ForegroundColor Gray
        Write-Host "  Mode: $($tb.commandInterception.mode)" -ForegroundColor Gray
        Write-Host "  Banner: $($tb.banner.message)" -ForegroundColor Gray
        Write-Host ""
        
        if ($tb.banner.show) {
            $bannerColor = $tb.banner.color
            Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor $bannerColor
            Write-Host " $($tb.banner.message)" -ForegroundColor $bannerColor
            Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor $bannerColor
            Write-Host ""
        }
        
        # Show blocked commands
        if ($tb.commandInterception.blockedCommands -and $tb.commandInterception.blockedCommands.Count -gt 0) {
            Write-Host "Blocked Commands:" -ForegroundColor Red
            foreach ($blocked in $tb.commandInterception.blockedCommands) {
                Write-Host "  ❌ $blocked" -ForegroundColor Red
            }
            Write-Host ""
        }
        
        # Show warned commands
        if ($tb.commandInterception.warnedCommands -and $tb.commandInterception.warnedCommands.Count -gt 0) {
            Write-Host "Warned Commands:" -ForegroundColor Yellow
            foreach ($warned in $tb.commandInterception.warnedCommands) {
                Write-Host "  ⚠️  $warned" -ForegroundColor Yellow
            }
            Write-Host ""
        }
        
        # Show allowed commands
        if ($tb.commandInterception.allowedCommands -and $tb.commandInterception.allowedCommands.Count -gt 0) {
            Write-Host "Allowed Commands:" -ForegroundColor Green
            foreach ($allowed in $tb.commandInterception.allowedCommands) {
                Write-Host "  ✅ $allowed" -ForegroundColor Green
            }
            Write-Host ""
        }
    }
}

Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host " ✅ Terminal Guard Activated - Phase-Aware Mode" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host ""
Write-Host "The terminal guard is now active and will:" -ForegroundColor Cyan
Write-Host "  - Read current phase from orchestrator-state.json" -ForegroundColor Gray
Write-Host "  - Apply phase-specific rules from 12-Phase Blueprint" -ForegroundColor Gray
Write-Host "  - Block/warn commands according to phase configuration" -ForegroundColor Gray
Write-Host "  - Display phase banner when configured" -ForegroundColor Gray
Write-Host ""
Write-Host "To test a command, use:" -ForegroundColor Cyan
Write-Host "  Test-TerminalCommandAllowed -Command '<command>' -RepoRoot '$RepoRoot'" -ForegroundColor Gray
Write-Host ""

return [PSCustomObject]@{
    phase = $currentPhase
    phaseConfig = $phaseConfig
    terminalGuardActive = $true
}

