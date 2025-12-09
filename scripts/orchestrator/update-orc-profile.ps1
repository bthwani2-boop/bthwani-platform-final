#!/usr/bin/env pwsh
<#
    update-orc-profile.ps1
    Updates PowerShell profile to use Pulse View instead of health check
#>

$ErrorActionPreference = "Stop"

Write-Host "`n=== Updating ORC Command in PowerShell Profile ===" -ForegroundColor Cyan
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

# Get repo root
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

# Remove old ORC/ORCR functions (if exist)
$hasOrc = $existingContent -match "function ORC[^R]"
$hasOrcr = $existingContent -match "function ORCR"

if ($hasOrc -or $hasOrcr) {
    Write-Host "Removing old ORC/ORCR functions..." -ForegroundColor Yellow
    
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
    Write-Host "Old ORC/ORCR functions removed." -ForegroundColor Green
}

# Add new ORC function (Read-Only Status Console)
$orcFunctions = @"

# ======================================================
# ORCHESTRATOR STATUS CONSOLE (ORC)
# ======================================================
# ORC = Universal Orchestrator Status & Pulse Monitor
# ======================================================
# NOTE: Orchestrator is Always-On (Governance & Guards)
# ORC is a Read-Only Status Console, not an activation command
# ======================================================

# --- ORC: Orchestrator Status & Pulse Monitor (Read-Only) ---
function ORC {
    param(
        [Parameter(Mandatory = `$false)]
        [string]`$RepoRoot = "$repoRoot",
        
        [Parameter(Mandatory = `$false)]
        [switch]`$FullAnalysis,
        
        [Parameter(Mandatory = `$false)]
        [switch]`$Reactivate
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
                & pwsh $orchestratorPath -Task "full-analysis" -Mode "analyze"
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
                Write-Host "[ORC] FAILED to run reactivation." -ForegroundColor Red
                Write-Warning `$_
                Pop-Location -ErrorAction SilentlyContinue
                return
            }
        }
        
        # Display Pulse View (Read-Only Status)
        Invoke-OrchestratorPulseView -RepoRoot `$RepoRoot
        
        # If -FullAnalysis switch is provided, suggest running full-analysis task
        if (`$FullAnalysis -and -not `$Reactivate) {
            Write-Host ""
            Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
            Write-Host " FULL ANALYSIS TASK SUGGESTION" -ForegroundColor Cyan
            Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
            Write-Host ""
            Write-Host "To run a complete deep analysis cycle:" -ForegroundColor White
            Write-Host "  pwsh $orchestratorPath -Task `"full-analysis`" -Mode `"analyze`"" -ForegroundColor Yellow
            Write-Host ""
            Write-Host "Or use reactivation mode for complete refresh:" -ForegroundColor White
            Write-Host "  ORC -Reactivate" -ForegroundColor Yellow
            Write-Host ""
            Write-Host "This will:" -ForegroundColor Gray
            Write-Host "  • Run Global Guards (Rule G.1)" -ForegroundColor Gray
            Write-Host "  • Run Mode Selection & CHAOTIC Profiles (Rule 0 / G.2)" -ForegroundColor Gray
            Write-Host "  • Run Self-Healing Pre-Check" -ForegroundColor Gray
            Write-Host "  • Run Full-Root Deep Analysis" -ForegroundColor Gray
            Write-Host "  • Run Layer-by-Layer Analysis" -ForegroundColor Gray
            Write-Host "  • Generate Script Pack + Active Report + Next Step" -ForegroundColor Gray
            Write-Host "  • Run Reliability / Anti-Skip / Executive Summary" -ForegroundColor Gray
            Write-Host ""
            Write-Host "No Git operations will be performed automatically." -ForegroundColor Green
            Write-Host ""
        }
    }
    catch {
        Write-Host "[ORC] FAILED to display pulse view." -ForegroundColor Red
        Write-Warning `$_
        Write-Host ""
        Write-Host "Alternative: Run via orchestrator:" -ForegroundColor Yellow
        Write-Host "  pwsh $orchestratorPath -Task `"orc`" -Mode `"analyze`"" -ForegroundColor Gray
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
    Write-Host "✅ ORC function updated in PowerShell profile!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Available commands:" -ForegroundColor Cyan
    Write-Host "  • ORC                 - Orchestrator Status & Pulse Monitor (Read-Only)" -ForegroundColor White
    Write-Host "  • ORC -FullAnalysis   - Show status + suggest full-analysis task command" -ForegroundColor White
    Write-Host "  • ORC -Reactivate     - Full Orchestrator Reactivation (ANALYZE ONLY)" -ForegroundColor White
    Write-Host ""
    Write-Host "NOTE: Orchestrator is Always-On (Governance & Guards)" -ForegroundColor Yellow
    Write-Host "      ORC is a Read-Only Status Console by default" -ForegroundColor Yellow
    Write-Host "      ORC -Reactivate runs full cycle with digital honesty" -ForegroundColor Yellow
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
    Write-Host "     ORC                 (to view orchestrator status)" -ForegroundColor Gray
    Write-Host "     ORC -FullAnalysis   (to see full-analysis suggestion)" -ForegroundColor Gray
    Write-Host "     ORC -Reactivate     (for complete reactivation)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "Error writing to profile: $_" -ForegroundColor Red
    exit 1
}
