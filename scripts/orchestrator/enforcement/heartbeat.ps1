# ======================================================
# Layer 12: Orchestrator Heartbeat System
# ======================================================
# Orchestrator Charter v1.0 - Continuous Monitoring
# ======================================================

function Update-OrchestratorHeartbeat {
    param(
        [Parameter(Mandatory = $true)]
        [string]$StatePath,
        [Parameter(Mandatory = $true)]
        [string]$SessionId
    )
    
    $state = Get-OrchestratorState -StatePath $StatePath
    if (-not $state) {
        return $false
    }
    
    # Ensure property exists (bugfix for missing property error)
    if (-not ($state.PSObject.Properties.Name -contains 'last_heartbeat')) {
        $state | Add-Member -NotePropertyName 'last_heartbeat' -NotePropertyValue $null -Force
    }
    if (-not ($state.PSObject.Properties.Name -contains 'last_session_id')) {
        $state | Add-Member -NotePropertyName 'last_session_id' -NotePropertyValue $null -Force
    }
    
    $state.last_heartbeat = (Get-Date).ToString("o")
    $state.last_session_id = $SessionId
    
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $state -Path $StatePath
    } else {
        $json = $state | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $StatePath -Encoding UTF8
    }
    
    return $true
}

function Test-OrchestratorHeartbeat {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$State,
        [Parameter(Mandatory = $false)]
        [int]$MaxAgeSeconds = 300
    )
    
    if (-not $State -or -not $State.last_heartbeat) {
        return $false
    }
    
    $heartbeatAge = ((Get-Date) - ([DateTime]::Parse($State.last_heartbeat))).TotalSeconds
    
    if ($heartbeatAge -gt $MaxAgeSeconds) {
        Write-Warn "Orchestrator heartbeat is stale (age: $heartbeatAge seconds). May need reactivation."
        return $false
    }
    
    return $true
}

