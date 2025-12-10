# ======================================================
# Setup ORC Command - PowerShell Profile Setup
# ======================================================
# This script sets up the ORC command in PowerShell profile
# ORC = Unified Orchestrator Interface (Reactivate + Task/Mode)
# ======================================================

$ErrorActionPreference = "Stop"

Write-Host "`n=== ORC Command Setup ===" -ForegroundColor Cyan
Write-Host ""

# Get PowerShell profile path
$profilePath = $PROFILE

if (-not $profilePath) {
    Write-Host "PowerShell profile path not found." -ForegroundColor Red
    Write-Host "Please run this script from PowerShell 7." -ForegroundColor Yellow
    exit 1
}

Write-Host "Profile path: $profilePath" -ForegroundColor White

# Check if profile exists
$profileExists = Test-Path $profilePath

if (-not $profileExists) {
    Write-Host "Profile does not exist. Creating..." -ForegroundColor Yellow
    $profileDir = Split-Path -Parent $profilePath
    if (-not (Test-Path $profileDir)) {
        New-Item -ItemType Directory -Path $profileDir -Force | Out-Null
    }
    New-Item -ItemType File -Path $profilePath -Force | Out-Null
    Write-Host "Profile created." -ForegroundColor Green
}

# Read existing profile
$existingContent = ""
if ($profileExists) {
    $existingContent = Get-Content $profilePath -Raw -ErrorAction SilentlyContinue
}

# Check if ORC/ORCCORE functions already exist
$hasOrc = $existingContent -match "function ORC[^R]"
$hasOrccore = $existingContent -match "function ORCCORE"

if ($hasOrc -or $hasOrccore) {
    Write-Host "ORC/ORCCORE function already exists in profile." -ForegroundColor Yellow
    $response = Read-Host "Do you want to replace it? (y/N)"
    if ($response -ne "y" -and $response -ne "Y") {
        Write-Host "Setup cancelled." -ForegroundColor Yellow
        exit 0
    }
    
    # Remove existing ORC and ORCCORE functions
    $lines = $existingContent -split "`n"
    $newLines = @()
    $skipUntilEnd = $false
    $currentFunction = $null
    
    foreach ($line in $lines) {
        if ($line -match "^function (ORC|ORCCORE)") {
            $skipUntilEnd = $true
            $currentFunction = $matches[1]
            continue
        }
        if ($skipUntilEnd -and ($line -match "^}$" -or $line -match "^function ")) {
            $skipUntilEnd = $false
            if ($line -notmatch "^function (ORC|ORCCORE)") {
                $newLines += $line
            }
            continue
        }
        if (-not $skipUntilEnd) {
            $newLines += $line
        }
    }
    
    $existingContent = $newLines -join "`n"
}

# Get repo root (assume we're running from repo root)
$repoRoot = $PWD
if (-not (Test-Path (Join-Path $repoRoot "scripts\orchestrator\monitoring\orc-pulse.ps1"))) {
    Write-Host "Warning: orc-pulse.ps1 not found in current directory." -ForegroundColor Yellow
    $repoRoot = Read-Host "Enter repository root path (or press Enter to use: $repoRoot)"
    if ([string]::IsNullOrWhiteSpace($repoRoot)) {
        $repoRoot = $PWD
    }
}

$orcPulsePath = Join-Path $repoRoot "scripts\orchestrator\monitoring\orc-pulse.ps1"
$orchestratorPath = Join-Path $repoRoot "scripts\orchestrator\universal-agent-orchestrator.ps1"

if (-not (Test-Path $orcPulsePath)) {
    Write-Host "Error: orc-pulse.ps1 not found at: $orcPulsePath" -ForegroundColor Red
    exit 1
}

# Add ORCCORE (original ORC logic) and new unified ORC function
$orcFunctions = @"

# ======================================================
# ORCHESTRATOR UNIFIED INTERFACE (ORC)
# ======================================================
# ORC = Universal Orchestrator Command (Reactivate + Task/Mode)
# ORCCORE = Core orchestrator execution logic (internal)
# ======================================================

# --- ORCCORE: Core Orchestrator Execution Logic (Internal) ---
function ORCCORE {
    param(
        [Parameter(Mandatory = `$false)]
        [string]`$RepoRoot = "$repoRoot",
        
        [Parameter(Mandatory = `$false)]
        [string]`$Task = "full-analysis",
        
        [Parameter(Mandatory = `$false)]
        [ValidateSet("analyze", "plan", "apply")]
        [string]`$Mode = "analyze",
        
        [Parameter(Mandatory = `$false)]
        [switch]`$FullAnalysis,
        
        [Parameter(Mandatory = `$false)]
        [switch]`$Reactivate,
        
        [Parameter(Mandatory = `$false)]
        [switch]`$ForceModeA,  # Force Mode A (STRUCTURED) to enable APPLY operations
        
        [Parameter(Mandatory = `$false)]
        [switch]`$AutoApply  # Auto-apply after analysis: automatically transition from analyze to apply mode
    )

    try {
        # Load orc-pulse module
        . "$orcPulsePath"
        
        # If -Reactivate switch is provided, run full reactivation cycle
        if (`$Reactivate) {
            Write-Host ""
            Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
            Write-Host " ORCHESTRATOR REACTIVATION MODE" -ForegroundColor Cyan
            Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
            Write-Host ""
            Write-Host "This will perform a complete orchestrator reactivation:" -ForegroundColor White
            Write-Host "  • Run ALL guards, rules, and components (ANALYZE ONLY)" -ForegroundColor Gray
            Write-Host "  • Execute Rule 0 (Repo State Assessment & Mode Selection)" -ForegroundColor Gray
            Write-Host "  • Run Full-Root Deep Analysis + SSoT Validation" -ForegroundColor Gray
            Write-Host "  • Run Reverse Analysis to discover orchestrator issues" -ForegroundColor Gray
            Write-Host "  • Update Heartbeat and health indicators with REAL results" -ForegroundColor Gray
            Write-Host "  • Generate Script Pack + Active Report + Next Step" -ForegroundColor Gray
            Write-Host ""
            Write-Host "Digital Honesty:" -ForegroundColor Yellow
            Write-Host "  • Components that actually run → ACTIVE with real results" -ForegroundColor Gray
            Write-Host "  • Components waiting for events → READY/IDLE with explicit reason" -ForegroundColor Gray
            Write-Host "  • Components with errors → DEGRADED/ERROR with accurate description" -ForegroundColor Gray
            Write-Host ""
            Write-Host "No code modifications allowed. Only state/report files in registry/orchestrator will be updated." -ForegroundColor Green
            Write-Host ""
            
            `$confirm = Read-Host "Continue with reactivation? (y/N)"
            if (`$confirm -ne "y" -and `$confirm -ne "Y") {
                Write-Host "Reactivation cancelled." -ForegroundColor Yellow
                return
            }
            
            Write-Host ""
            Write-Host "Starting orchestrator reactivation..." -ForegroundColor Cyan
            Write-Host ""
            
            try {
                Push-Location `$RepoRoot
                `$forceModeAParam = if (`$ForceModeA) { "-ForceModeA" } else { "" }
                `$autoApplyParam = if (`$AutoApply) { "-AutoApply" } else { "" }
                & pwsh $orchestratorPath -Task "full-analysis" -Mode "analyze" `$forceModeAParam `$autoApplyParam
                Pop-Location
                
                Write-Host ""
                Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
                Write-Host " REACTIVATION COMPLETED" -ForegroundColor Green
                Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
                Write-Host ""
                Write-Host "All orchestrator components have been reactivated." -ForegroundColor Green
                Write-Host "Pulse data updated with real execution results." -ForegroundColor Green
                Write-Host ""
                Write-Host "Displaying updated pulse view..." -ForegroundColor Cyan
                Write-Host ""
            }
            catch {
                Write-Host "[ORCCORE] FAILED to run reactivation." -ForegroundColor Red
                Write-Warning `$_
                Pop-Location -ErrorAction SilentlyContinue
                return
            }
        }
        
        # If Task is specified (not just Reactivate), run the task
        if (`$Task -and `$Task -ne "full-analysis" -and -not `$Reactivate) {
            Write-Host ""
            Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
            Write-Host " ORCHESTRATOR TASK EXECUTION" -ForegroundColor Cyan
            Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
            Write-Host ""
            Write-Host "Task: `$Task" -ForegroundColor White
            Write-Host "Mode: `$Mode" -ForegroundColor White
            Write-Host ""
            
            try {
                Push-Location `$RepoRoot
                `$forceModeAParam = if (`$ForceModeA) { "-ForceModeA" } else { "" }
                `$autoApplyParam = if (`$AutoApply) { "-AutoApply" } else { "" }
                & pwsh $orchestratorPath -Task `$Task -Mode `$Mode `$forceModeAParam `$autoApplyParam
                Pop-Location
            }
            catch {
                Write-Host "[ORCCORE] FAILED to run task." -ForegroundColor Red
                Write-Warning `$_
                Pop-Location -ErrorAction SilentlyContinue
                return
            }
        }
        
        # Display Pulse View (Read-Only Status) only if:
        # - Not running Reactivate (Reactivate already shows pulse at end)
        # - Not running a specific task (tasks show their own output)
        # - Only when called directly without parameters
        if (-not `$Reactivate -and (-not `$Task -or `$Task -eq "full-analysis")) {
            Invoke-OrchestratorPulseView -RepoRoot `$RepoRoot
        }
        
        # If -FullAnalysis switch is provided, suggest running full-analysis task
        if (`$FullAnalysis -and -not `$Reactivate) {
            Write-Host ""
            Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
            Write-Host " FULL ANALYSIS TASK SUGGESTION" -ForegroundColor Cyan
            Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
            Write-Host ""
            Write-Host "To run a complete deep analysis cycle:" -ForegroundColor White
            Write-Host "  ORC" -ForegroundColor Yellow
            Write-Host ""
            Write-Host "Or use reactivation mode for complete refresh:" -ForegroundColor White
            Write-Host "  ORC -Reactivate" -ForegroundColor Yellow
            Write-Host ""
        }
    }
    catch {
        Write-Host "[ORCCORE] FAILED to execute." -ForegroundColor Red
        Write-Warning `$_
        Write-Host ""
        Write-Host "Alternative: Run via orchestrator:" -ForegroundColor Yellow
        Write-Host "  pwsh $orchestratorPath -Task `"`$Task`" -Mode `"`$Mode`"" -ForegroundColor Gray
    }
}

# --- ORC: Unified Orchestrator Interface ---
function ORC {
    [CmdletBinding(DefaultParameterSetName = "Default")]
    param(
        # Task name (positional parameter 0)
        [Parameter(ParameterSetName = "Default", Position = 0)]
        [string]`$Task = "full-analysis",
        
        # Mode (positional parameter 1)
        [Parameter(ParameterSetName = "Default", Position = 1)]
        [ValidateSet("analyze", "plan", "apply")]
        [string]`$Mode = "analyze",
        
        # Reactivate only (no task execution)
        [Parameter(ParameterSetName = "Reactivate", Mandatory = `$true)]
        [switch]`$Reactivate,
        
        # Skip Reactivate (advanced: run task without reactivation)
        [Parameter(ParameterSetName = "Default")]
        [switch]`$SkipReactivate,
        
        # Force Mode A to enable APPLY operations
        [Parameter(ParameterSetName = "Default")]
        [switch]`$ForceModeA,
        
        # Auto-apply after analysis
        [Parameter(ParameterSetName = "Default")]
        [switch]`$AutoApply
    )
    
    `$RepoRoot = "$repoRoot"
    
    # Case 1: User wrote "ORC -Reactivate" → Reactivate only
    if (`$Reactivate) {
        ORCCORE -RepoRoot `$RepoRoot -Reactivate
        return
    }
    
    # Case 2: Default case - ORC or ORC <Task> <Mode>
    # If Task is default (full-analysis), Reactivate already runs it, so just do Reactivate
    # BUT: If AutoApply is specified, we need to run the task directly with AutoApply
    if (`$Task -eq "full-analysis" -and `$Mode -eq "analyze" -and -not `$AutoApply) {
        # ORC without parameters = Reactivate (which runs full-analysis/analyze)
        ORCCORE -RepoRoot `$RepoRoot -Reactivate
        return
    }
    
    # If AutoApply is enabled, skip reactivation and run task directly
    if (`$AutoApply) {
        ORCCORE -RepoRoot `$RepoRoot -Task `$Task -Mode `$Mode -ForceModeA:`$ForceModeA -AutoApply:`$AutoApply
        return
    }
    
    # For other tasks: First Reactivate, then run the task
    # First: Reactivate (unless SkipReactivate is specified)
    if (-not `$SkipReactivate) {
        Write-Host ""
        Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
        Write-Host " ORC: UNIFIED ORCHESTRATOR INTERFACE" -ForegroundColor Cyan
        Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "Step 1/2: Reactivating orchestrator..." -ForegroundColor Yellow
        Write-Host ""
        # Run Reactivate silently (no confirmation, no pulse view at end)
        # We'll show pulse view after task execution
        `$confirm = Read-Host "Continue with reactivation? (y/N)"
        if (`$confirm -ne "y" -and `$confirm -ne "Y") {
            Write-Host "Cancelled." -ForegroundColor Yellow
            return
        }
        Write-Host ""
        Write-Host "Starting orchestrator reactivation..." -ForegroundColor Cyan
        Write-Host ""
        try {
            Push-Location `$RepoRoot
            & pwsh $orchestratorPath -Task "full-analysis" -Mode "analyze"
            Pop-Location
        }
        catch {
            Write-Host "[ORC] FAILED to run reactivation." -ForegroundColor Red
            Write-Warning `$_
            Pop-Location -ErrorAction SilentlyContinue
            return
        }
    }
    
    # Second: Run the requested task
    Write-Host ""
    Write-Host "Step 2/2: Running task: `$Task (Mode: `$Mode)..." -ForegroundColor Yellow
    Write-Host ""
    ORCCORE -RepoRoot `$RepoRoot -Task `$Task -Mode `$Mode -ForceModeA:`$ForceModeA -AutoApply:`$AutoApply
}

"@

# Append to profile
$newContent = $existingContent
if (-not $newContent.EndsWith("`n") -and -not [string]::IsNullOrWhiteSpace($newContent)) {
    $newContent += "`n"
}
$newContent += $orcFunctions

# Write to profile
try {
    $newContent | Out-File -FilePath $profilePath -Encoding UTF8 -Force
    Write-Host "✅ ORC function added to PowerShell profile!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Available commands:" -ForegroundColor Cyan
    Write-Host "  • ORC                 - Reactivate + full-analysis/analyze (default)" -ForegroundColor White
    Write-Host "  • ORC <Task>          - Reactivate + Task/analyze" -ForegroundColor White
    Write-Host "  • ORC <Task> <Mode>   - Reactivate + Task/Mode" -ForegroundColor White
    Write-Host "  • ORC -Reactivate     - Reactivate only (no task)" -ForegroundColor White
    Write-Host "  • ORC <Task> -SkipReactivate - Run task without reactivation (advanced)" -ForegroundColor White
    Write-Host ""
    Write-Host "Examples:" -ForegroundColor Cyan
    Write-Host "  ORC                    → Reactivate + full-analysis/analyze" -ForegroundColor Gray
    Write-Host "  ORC dls                → Reactivate + dls/analyze" -ForegroundColor Gray
    Write-Host "  ORC dls apply          → Reactivate + dls/apply" -ForegroundColor Gray
    Write-Host "  ORC -Reactivate        → Reactivate only" -ForegroundColor Gray
    Write-Host ""
    Write-Host "⚠️  IMPORTANT: You must reload your profile to use the updated ORC function!" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "  1. Reload profile in your current terminal:" -ForegroundColor White
    Write-Host "     . `$PROFILE" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "  2. Or run the reload script:" -ForegroundColor White
    Write-Host "     pwsh scripts/orchestrator/reload-orc-profile.ps1" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "  3. Then test:" -ForegroundColor White
    Write-Host "     ORC                 (Reactivate + full-analysis)" -ForegroundColor Gray
    Write-Host "     ORC dls             (Reactivate + dls/analyze)" -ForegroundColor Gray
    Write-Host "     ORC dls apply       (Reactivate + dls/apply)" -ForegroundColor Gray
    Write-Host "     ORC -Reactivate     (Reactivate only)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "Error writing to profile: $_" -ForegroundColor Red
    exit 1
}
