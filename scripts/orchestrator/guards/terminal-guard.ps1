# ======================================================
# Layer 11: Terminal Command Guard - Phase-Aware
# ======================================================
# Orchestrator Charter v1.0 - Terminal Safety with Phase Awareness
# ======================================================
# This guard reads the current phase from orchestrator-state.json
# and applies phase-specific rules from the 12-Phase Blueprint
# ======================================================

# Helper functions if not already defined
if (-not (Get-Command Write-Warn -ErrorAction SilentlyContinue)) {
    function Write-Warn { param([string]$Message) Write-Host $Message -ForegroundColor Yellow }
}
if (-not (Get-Command Write-Fatal -ErrorAction SilentlyContinue)) {
    function Write-Fatal { param([string]$Message) Write-Host $Message -ForegroundColor Red }
}

function Get-CurrentPhase {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $statePath = Join-Path $RepoRoot "registry/orchestrator/orchestrator-state.json"
    $blueprintPath = Join-Path $RepoRoot "registry/orchestrator/blueprints/phases-12-blueprint.json"
    
    $phase = "PHASE_0"
    $phaseConfig = $null
    
    # Try to read phase from state
    if (Test-Path $statePath) {
        try {
            $state = Get-Content $statePath -Raw | ConvertFrom-Json
            if ($state.currentPhase) {
                $phase = $state.currentPhase
            }
        } catch {
            Write-Warn "Failed to read phase from state: $_"
        }
    }
    
    # Load phase configuration from blueprint
    if (Test-Path $blueprintPath) {
        try {
            $blueprint = Get-Content $blueprintPath -Raw | ConvertFrom-Json
            $phaseConfig = $blueprint.phases.$phase
        } catch {
            Write-Warn "Failed to load blueprint: $_"
        }
    }
    
    return [PSCustomObject]@{
        phase = $phase
        config = $phaseConfig
    }
}

function Test-TerminalCommandAllowed {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Command,
        
        [Parameter(Mandatory = $false)]
        [string]$RepoRoot = $PWD,
        
        [Parameter(Mandatory = $false)]
        [switch]$TestMode = $false
    )
    
    # Get current phase
    $phaseInfo = Get-CurrentPhase -RepoRoot $RepoRoot
    $phaseConfig = $phaseInfo.config
    
    # Always block dangerous patterns
    $blockedPatterns = @(
        "git push --force",
        "git reset --hard",
        "rm -rf",
        "Remove-Item -Recurse -Force",
        "del /s /q",
        "format",
        "fdisk"
    )
    
    foreach ($pattern in $blockedPatterns) {
        if ($Command -like "*$pattern*") {
            if ($TestMode) {
                Write-Warn "Command blocked: '$Command' contains dangerous pattern: '$pattern'"
            } else {
                Write-Fatal "Command blocked: '$Command' contains dangerous pattern: '$pattern'"
            }
            return $false
        }
    }
    
    # Apply phase-specific rules if phase config is available
    if ($phaseConfig -and $phaseConfig.terminalBehavior) {
        $terminalBehavior = $phaseConfig.terminalBehavior
        
        # Check blocked commands
        if ($terminalBehavior.commandInterception.blockedCommands) {
            foreach ($blocked in $terminalBehavior.commandInterception.blockedCommands) {
                if ($Command -like "*$blocked*") {
                    if ($TestMode) {
                        Write-Warn "Command blocked by phase $($phaseInfo.phase): '$Command' matches blocked pattern: '$blocked'"
                    } else {
                        Write-Fatal "Command blocked by phase $($phaseInfo.phase): '$Command' matches blocked pattern: '$blocked'"
                    }
                    return $false
                }
            }
        }
        
        # Check warned commands
        if ($terminalBehavior.commandInterception.warnedCommands) {
            foreach ($warned in $terminalBehavior.commandInterception.warnedCommands) {
                if ($Command -like "*$warned*") {
                    Write-Warn "⚠️  Phase $($phaseInfo.phase) Warning: Command '$Command' matches warned pattern: '$warned'"
                }
            }
        }
        
        # Display phase banner if configured
        if ($terminalBehavior.banner.show) {
            $bannerColor = $terminalBehavior.banner.color
            Write-Host ""
            Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor $bannerColor
            Write-Host " $($terminalBehavior.banner.message)" -ForegroundColor $bannerColor
            Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor $bannerColor
            Write-Host ""
        }
    }
    
    return $true
}

function Invoke-SafeTerminalCommand {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Command,
        [Parameter(Mandatory = $true)]
        [string]$Description,
        [Parameter(Mandatory = $false)]
        [bool]$RequiresApproval = $false
    )
    
    # Point 64: Error Loop Detection
    $errorHistoryPath = Join-Path $env:TEMP "orchestrator-error-history.json"
    $errorHistory = @{}
    
    if (Test-Path $errorHistoryPath) {
        try {
            $errorHistory = Get-Content $errorHistoryPath -Raw | ConvertFrom-Json
        } catch {
            $errorHistory = @{}
        }
    }
    
    # Check for repeated failures
    $commandHash = $Command.GetHashCode().ToString()
    if ($errorHistory.ContainsKey($commandHash)) {
        $failureCount = $errorHistory[$commandHash].failureCount
        $lastFailure = [DateTime]::Parse($errorHistory[$commandHash].lastFailure)
        $timeSinceFailure = (Get-Date) - $lastFailure
        
        if ($failureCount -ge 2 -and $timeSinceFailure.TotalMinutes -lt 10) {
            Write-Fatal "Error loop detected: Command '$Command' failed $failureCount times. Change strategy before retrying."
            return $null
        }
    }
    
    # Check if command is allowed
    if (-not (Test-TerminalCommandAllowed -Command $Command)) {
        return $null
    }
    
    # Request approval if needed
    if ($RequiresApproval) {
        Write-Host "`n=== Command Approval Required ===" -ForegroundColor Yellow
        Write-Host "Description: $Description" -ForegroundColor Cyan
        Write-Host "Command: $Command" -ForegroundColor Gray
        Write-Host ""
        
        $confirm = Read-Host "Type 'EXECUTE' to proceed, or press Enter to cancel"
        
        if ($confirm -ne "EXECUTE") {
            Write-Warn "Command execution cancelled."
            return $null
        }
    }
    
    # Execute command
    try {
        $output = Invoke-Expression $Command 2>&1
        
        # Clear error history on success
        if ($errorHistory.ContainsKey($commandHash)) {
            $errorHistory.Remove($commandHash)
            $errorHistory | ConvertTo-Json | Out-File -FilePath $errorHistoryPath -Encoding UTF8
        }
        
        return $output
    } catch {
        # Record failure
        if (-not $errorHistory.ContainsKey($commandHash)) {
            $errorHistory[$commandHash] = @{
                command = $Command
                failureCount = 0
                lastFailure = $null
            }
        }
        
        $errorHistory[$commandHash].failureCount++
        $errorHistory[$commandHash].lastFailure = (Get-Date).ToString("o")
        $errorHistory | ConvertTo-Json | Out-File -FilePath $errorHistoryPath -Encoding UTF8
        
        Write-Warn "Command execution failed: $_"
        return $null
    }
}

