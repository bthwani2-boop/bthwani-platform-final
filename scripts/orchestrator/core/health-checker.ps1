# ======================================================
# Orchestrator Health Checker - Core Module
# ======================================================
# Used by orchestrator and agents to check health
# ======================================================

function Get-OrchestratorHealth {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $health = [PSCustomObject]@{
        status = "UNKNOWN"
        source = "manual"
        allOk = $false
        stateActive = $false
        heartbeatAgeMinutes = $null
        issues = @()
        timestamp = (Get-Date).ToString("o")
    }
    
    try {
    $statePath = Join-Path $RepoRoot "registry\orchestrator\orchestrator-state.json"
    $hbPath = Join-Path $RepoRoot "registry\orchestrator\orchestrator-heartbeat.json"
        $orcMain = Join-Path $RepoRoot "scripts\orchestrator\universal-agent-orchestrator.ps1"
        
        # Check if main script exists
        if (-not (Test-Path $orcMain)) {
            $health.status = "BROKEN"
            $health.issues += "Main orchestrator script not found"
            return $health
        }
        
        # Check state file
        if (Test-Path $statePath) {
            try {
                $stateJson = Get-Content $statePath -Raw | ConvertFrom-Json
                if ($stateJson.orchestrator_active) {
                    $health.stateActive = $stateJson.orchestrator_active
                }
            } catch {
                $health.issues += "Failed to parse state file: $_"
            }
        } else {
            $health.issues += "State file not found"
        }
        
        # Check heartbeat
        if (Test-Path $hbPath) {
            try {
                $hbJson = Get-Content $hbPath -Raw | ConvertFrom-Json
                $rawDate = $hbJson.last_heartbeat
                if (-not $rawDate) {
                    $rawDate = $hbJson.lastHeartbeat
                }
                if ($rawDate) {
                    $dt = [DateTime]::Parse($rawDate)
                    $health.heartbeatAgeMinutes = ([DateTime]::Now - $dt).TotalMinutes
                }
            } catch {
                $health.issues += "Failed to parse heartbeat: $_"
            }
        } else {
            $health.issues += "Heartbeat file not found"
        }
        
        # Determine status
        if ($health.stateActive -and ($health.heartbeatAgeMinutes -eq $null -or $health.heartbeatAgeMinutes -lt 30)) {
            $health.status = "OK"
            $health.allOk = $true
        } elseif ($health.stateActive -and $health.heartbeatAgeMinutes -lt 60) {
            $health.status = "DEGRADED"
            $health.allOk = $true
        } elseif (-not $health.stateActive) {
            $health.status = "BROKEN"
        } else {
            $health.status = "DEGRADED"
        }
        
        $health.source = "manual-json"
        
    } catch {
        $health.status = "BROKEN"
        $health.issues += "Unexpected error: $_"
    }
    
    return $health
}

function Invoke-OrcHealthCheck {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    # Try to use ORC command if available
    if (Get-Command ORC -ErrorAction SilentlyContinue) {
        try {
            $output = & ORC -RepoRoot $RepoRoot 2>&1
            $exitCode = $LASTEXITCODE
            
            if ($exitCode -eq 0) {
                return [PSCustomObject]@{
                    status = "OK"
                    source = "ORC"
                    allOk = $true
                    output = $output
                }
            } elseif ($exitCode -eq 2) {
                return [PSCustomObject]@{
                    status = "DEGRADED"
                    source = "ORC"
                    allOk = $false
                    output = $output
                }
            } else {
                return [PSCustomObject]@{
                    status = "BROKEN"
                    source = "ORC"
                    allOk = $false
                    output = $output
                }
            }
        } catch {
            # Fall back to manual check
        }
    }
    
    # Fall back to manual check
    return Get-OrchestratorHealth -RepoRoot $RepoRoot
}

function Format-HealthFooter {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$Health
    )
    
    $status = $Health.status
    $source = $Health.source
    
    $footer = "[ORCHESTRATOR] health=$status source=$source"
    
    return $footer
}

