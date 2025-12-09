#!/usr/bin/env pwsh
<#
    force-fix-orc.ps1
    Force fixes ORC command - removes old function, updates profile, reloads
#>

$ErrorActionPreference = "Stop"

Write-Host "`n══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " FORCE FIX ORC COMMAND" -ForegroundColor Cyan
Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Get profile path
$profilePath = $PROFILE
Write-Host "Profile: $profilePath" -ForegroundColor Gray
Write-Host ""

# Step 1: Remove old function from memory
Write-Host "[1/5] Removing old ORC function from memory..." -ForegroundColor Yellow
Remove-Item Function:ORC -ErrorAction SilentlyContinue
Remove-Item Function:ORCR -ErrorAction SilentlyContinue
Write-Host "  ✓ Done" -ForegroundColor Green

# Step 2: Read current profile
Write-Host "[2/5] Reading current profile..." -ForegroundColor Yellow
if (-not (Test-Path $profilePath)) {
    Write-Host "  ✗ Profile not found. Creating..." -ForegroundColor Yellow
    $profileDir = Split-Path -Parent $profilePath
    if (-not (Test-Path $profileDir)) {
        New-Item -ItemType Directory -Path $profileDir -Force | Out-Null
    }
    New-Item -ItemType File -Path $profilePath -Force | Out-Null
    $existingContent = ""
} else {
    $existingContent = Get-Content $profilePath -Raw
}
Write-Host "  ✓ Done" -ForegroundColor Green

# Step 3: Remove all old ORC/ORCR functions
Write-Host "[3/5] Removing old ORC/ORCR functions from profile..." -ForegroundColor Yellow
$lines = $existingContent -split "`r?`n"
$newLines = @()
$inFunction = $false
$skipFunction = $false

foreach ($line in $lines) {
    if ($line -match '^function\s+(ORC|ORCR)\b') {
        $inFunction = $true
        $skipFunction = $true
        continue
    }
    
    if ($skipFunction) {
        if ($line -match '^\s*}\s*$' -or $line -match '^}\s*$') {
            $inFunction = $false
            $skipFunction = $false
            continue
        }
        continue
    }
    
    $newLines += $line
}

$existingContent = $newLines -join "`n"
Write-Host "  ✓ Done" -ForegroundColor Green

# Step 4: Get repo root and paths
Write-Host "[4/5] Preparing new ORC function..." -ForegroundColor Yellow
$repoRoot = $PWD
if (-not (Test-Path (Join-Path $repoRoot "scripts\orchestrator\monitoring\orc-pulse.ps1"))) {
    # Try to find repo root
    $current = $PWD
    while ($current -and $current -ne (Split-Path $current)) {
        if (Test-Path (Join-Path $current "scripts\orchestrator\monitoring\orc-pulse.ps1")) {
            $repoRoot = $current
            break
        }
        $current = Split-Path $current
    }
}

$orcPulsePath = Join-Path $repoRoot "scripts\orchestrator\monitoring\orc-pulse.ps1"
$orchestratorPath = Join-Path $repoRoot "scripts\orchestrator\universal-agent-orchestrator.ps1"

if (-not (Test-Path $orcPulsePath)) {
    Write-Host "  ✗ orc-pulse.ps1 not found at: $orcPulsePath" -ForegroundColor Red
    exit 1
}

# Create new ORC function
$orcFunction = @"

# ======================================================
# ORCHESTRATOR STATUS CONSOLE (ORC)
# ======================================================
# ORC = Universal Orchestrator Status & Pulse Monitor
# ======================================================
# NOTE: Orchestrator is Always-On (Governance & Guards)
# ORC is a Read-Only Status Console, not an activation command
# ======================================================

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

# Step 5: Write updated profile
Write-Host "[5/5] Writing updated profile..." -ForegroundColor Yellow
$newContent = $existingContent
if (-not $newContent.EndsWith("`n") -and -not [string]::IsNullOrWhiteSpace($newContent)) {
    $newContent += "`n"
}
$newContent += $orcFunction

try {
    $newContent | Out-File -FilePath $profilePath -Encoding UTF8 -Force
    Write-Host "  ✓ Done" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Failed: $_" -ForegroundColor Red
    exit 1
}

# Reload profile
Write-Host ""
Write-Host "Reloading profile..." -ForegroundColor Cyan
. $profilePath

# Verify
Write-Host ""
Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " VERIFICATION" -ForegroundColor Cyan
Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$orcCmd = Get-Command ORC -ErrorAction SilentlyContinue
if ($orcCmd) {
    Write-Host "✅ ORC function loaded" -ForegroundColor Green
    
    $hasReactivate = $orcCmd.Parameters.ContainsKey('Reactivate')
    $hasFullAnalysis = $orcCmd.Parameters.ContainsKey('FullAnalysis')
    
    Write-Host ""
    if ($hasReactivate) {
        Write-Host "  ✅ -Reactivate parameter: Available" -ForegroundColor Green
    } else {
        Write-Host "  ❌ -Reactivate parameter: MISSING" -ForegroundColor Red
    }
    
    if ($hasFullAnalysis) {
        Write-Host "  ✅ -FullAnalysis parameter: Available" -ForegroundColor Green
    } else {
        Write-Host "  ❌ -FullAnalysis parameter: MISSING" -ForegroundColor Red
    }
    
    Write-Host ""
    if ($hasReactivate -and $hasFullAnalysis) {
        Write-Host "✅ SUCCESS! ORC command is fully configured." -ForegroundColor Green
        Write-Host ""
        Write-Host "Available commands:" -ForegroundColor Cyan
        Write-Host "  ORC                 - Status & Pulse View" -ForegroundColor White
        Write-Host "  ORC -FullAnalysis   - Status + Full Analysis suggestion" -ForegroundColor White
        Write-Host "  ORC -Reactivate     - Full Orchestrator Reactivation" -ForegroundColor White
    } else {
        Write-Host "⚠️  Some parameters are still missing. Try:" -ForegroundColor Yellow
        Write-Host "  . `$PROFILE" -ForegroundColor White
    }
} else {
    Write-Host "❌ ORC function not found after reload!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please manually reload your profile:" -ForegroundColor Yellow
    Write-Host "  . `$PROFILE" -ForegroundColor White
    exit 1
}

Write-Host ""
