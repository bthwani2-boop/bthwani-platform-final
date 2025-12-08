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

# Check if ORC function already exists
if ($existingContent -match "function ORC") {
    Write-Host "ORC function already exists in profile." -ForegroundColor Yellow
    $response = Read-Host "Do you want to replace it? (y/N)"
    if ($response -ne "y" -and $response -ne "Y") {
        Write-Host "Setup cancelled." -ForegroundColor Yellow
        exit 0
    }
    
    # Remove existing ORC function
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

# Add ORC function to profile
$orcFunction = @"

# --- ORC shortcut for Orchestrator Pulse View ---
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

"@

# Append to profile
$newContent = $existingContent
if (-not $newContent.EndsWith("`n") -and -not [string]::IsNullOrWhiteSpace($newContent)) {
    $newContent += "`n"
}
$newContent += $orcFunction

# Write to profile
try {
    $newContent | Out-File -FilePath $profilePath -Encoding UTF8 -Force
    Write-Host "✅ ORC function added to PowerShell profile!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "  1. Close and reopen your terminal" -ForegroundColor White
    Write-Host "  2. Run: ORC" -ForegroundColor White
    Write-Host ""
    Write-Host "To test immediately (without restarting terminal):" -ForegroundColor Cyan
    Write-Host "  . `$PROFILE" -ForegroundColor Gray
    Write-Host "  ORC" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "Error writing to profile: $_" -ForegroundColor Red
    exit 1
}

