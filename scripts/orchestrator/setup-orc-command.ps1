# ======================================================
# Setup ORC Command - PowerShell Profile Setup
# ======================================================
# This script sets up the ORC command in PowerShell profile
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

# Check if ORC/ORCR functions already exist
$hasOrc = $existingContent -match "function ORC[^R]"
$hasOrcr = $existingContent -match "function ORCR"

if ($hasOrc -or $hasOrcr) {
    Write-Host "ORC/ORCR functions already exist in profile." -ForegroundColor Yellow
    $response = Read-Host "Do you want to replace them? (y/N)"
    if ($response -ne "y" -and $response -ne "Y") {
        Write-Host "Setup cancelled." -ForegroundColor Yellow
        exit 0
    }
    
    # Remove existing ORC and ORCR functions
    $lines = $existingContent -split "`n"
    $newLines = @()
    $skipUntilEnd = $false
    
    foreach ($line in $lines) {
        if ($line -match "^function ORC") {
            $skipUntilEnd = $true
            continue
        }
        if ($skipUntilEnd -and ($line -match "^}$" -or $line -match "^function ")) {
            $skipUntilEnd = $false
            if ($line -notmatch "^function ORC") {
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

# Add ORC and ORCR functions to profile
$orcFunctions = @"

# ======================================================
# ORCHESTRATOR CONTROL COMMANDS
# ======================================================
# ORC  = Universal Orchestrator Control & Health Report (Pulse View)
# ORCR = Universal Orchestrator Full Re-Activation Run
# ======================================================

# --- ORC: Orchestrator Pulse View (Instant Health Report) ---
function ORC {
    param(
        [Parameter(Mandatory = `$false)]
        [string]`$RepoRoot = "$repoRoot"
    )

    try {
        # Load orc-pulse module
        . "$orcPulsePath"
        
        # Display Pulse View
        Invoke-OrchestratorPulseView -RepoRoot `$RepoRoot
    }
    catch {
        Write-Host "[ORC] FAILED to display pulse view." -ForegroundColor Red
        Write-Warning `$_
        Write-Host ""
        Write-Host "Alternative: Run via orchestrator:" -ForegroundColor Yellow
        Write-Host "  pwsh $orchestratorPath -Task `"orc`" -Mode `"analyze`"" -ForegroundColor Gray
    }
}

# --- ORCR: Full Re-Activation Run (Complete Orchestrator Refresh) ---
function ORCR {
    param(
        [Parameter(Mandatory = `$false)]
        [string]`$RepoRoot = "$repoRoot"
    )

    Write-Host ""
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host " ORCHESTRATOR FULL RE-ACTIVATION RUN (ORCR)" -ForegroundColor Cyan
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "This will perform a complete orchestrator refresh:" -ForegroundColor White
    Write-Host "  • Global Guards validation (Rule G.1)" -ForegroundColor Gray
    Write-Host "  • Mode Selection & CHAOTIC Profiles (Rule 0 / G.2)" -ForegroundColor Gray
    Write-Host "  • Self-Healing Pre-Check" -ForegroundColor Gray
    Write-Host "  • Full-Root Deep Analysis" -ForegroundColor Gray
    Write-Host "  • Layer-by-Layer Analysis" -ForegroundColor Gray
    Write-Host "  • Script Pack + Active Report + Next Step" -ForegroundColor Gray
    Write-Host "  • Reliability / Anti-Skip / Executive Summary" -ForegroundColor Gray
    Write-Host ""
    Write-Host "This will update all state files and pulse data." -ForegroundColor Yellow
    Write-Host "No Git operations will be performed automatically." -ForegroundColor Green
    Write-Host ""
    
    `$confirm = Read-Host "Continue? (y/N)"
    if (`$confirm -ne "y" -and `$confirm -ne "Y") {
        Write-Host "ORCR cancelled." -ForegroundColor Yellow
        return
    }
    
    Write-Host ""
    Write-Host "Starting full re-activation run..." -ForegroundColor Cyan
    Write-Host ""
    
    try {
        # Run orchestrator with full-analysis task
        # Change to repo root directory first
        Push-Location `$RepoRoot
        & pwsh $orchestratorPath -Task "full-analysis" -Mode "analyze"
        Pop-Location
        
        Write-Host ""
        Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
        Write-Host " ORCR COMPLETED" -ForegroundColor Green
        Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "All orchestrator components have been refreshed." -ForegroundColor Green
        Write-Host "Run 'ORC' to view the updated pulse status." -ForegroundColor Cyan
        Write-Host ""
    }
    catch {
        Write-Host "[ORCR] FAILED to run full re-activation." -ForegroundColor Red
        Write-Warning `$_
        Write-Host ""
        Write-Host "Manual alternative:" -ForegroundColor Yellow
        Write-Host "  pwsh $orchestratorPath -Task `"full-analysis`" -Mode `"analyze`"" -ForegroundColor Gray
    }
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
    Write-Host "✅ ORC and ORCR functions added to PowerShell profile!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Available commands:" -ForegroundColor Cyan
    Write-Host "  • ORC  - Orchestrator Pulse View (instant health report)" -ForegroundColor White
    Write-Host "  • ORCR - Full Re-Activation Run (complete refresh)" -ForegroundColor White
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "  1. Reload profile: . `$PROFILE" -ForegroundColor White
    Write-Host "  2. Run: ORC  (to view pulse status)" -ForegroundColor White
    Write-Host "  3. Run: ORCR (for full re-activation if needed)" -ForegroundColor White
    Write-Host ""
} catch {
    Write-Host "Error writing to profile: $_" -ForegroundColor Red
    exit 1
}

