# ======================================================
# Layer 12: Orchestrator Activation Manager
# ======================================================
# Orchestrator Charter v1.0 - Enforcement & Activation Indicator
# ======================================================

function Get-OrchestratorState {
    param(
        [Parameter(Mandatory = $true)]
        [string]$StatePath
    )
    
    if (-not (Test-Path $StatePath)) {
        return [PSCustomObject]@{
            orchestrator_active = $false
            last_activated_at = $null
            last_session_id = $null
            approved_mode = $null
            protection_level = "strict"
        }
    }
    
    try {
        $json = Get-Content $StatePath -Raw -ErrorAction Stop
        return $json | ConvertFrom-Json -ErrorAction Stop
    } catch {
        Write-Warn "Failed to load orchestrator state: $_"
        return $null
    }
}

function Set-OrchestratorActive {
    param(
        [Parameter(Mandatory = $true)]
        [string]$StatePath,
        [Parameter(Mandatory = $true)]
        [string]$SessionId,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $false)]
        [psobject]$ModeSelection = $null  # Optional: Mode Selection result from Rule 0
    )
    
    $state = [PSCustomObject]@{
        orchestrator_active = $true
        last_activated_at = (Get-Date).ToString("o")
        last_session_id = $SessionId
        approved_mode = $Mode
        protection_level = "strict"
    }
    
    # Add Mode Selection if provided (from Rule 0)
    if ($ModeSelection) {
        Add-Member -InputObject $state -MemberType NoteProperty -Name "mode" -Value $ModeSelection.mode
        Add-Member -InputObject $state -MemberType NoteProperty -Name "modeSelection" -Value @{
            mode = $ModeSelection.mode
            reason = $ModeSelection.reason
        }
    }
    
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $state -Path $StatePath
    } else {
        $json = $state | ConvertTo-Json -Depth 20
        $dir = Split-Path -Parent $StatePath
        if (-not (Test-Path $dir)) {
            New-Item -ItemType Directory -Path $dir -Force | Out-Null
        }
        $json | Out-File -FilePath $StatePath -Encoding UTF8
    }
    
    Write-Info "Orchestrator activated: Session $SessionId, Mode $Mode"
    return $state
}

function Test-OrchestratorActive {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$State
    )
    
    if (-not $State -or -not $State.orchestrator_active) {
        Write-Host "`n" + ("=" * 80) -ForegroundColor Red
        Write-Host "ORCHESTRATOR NOT ACTIVE - HIGH RISK" -ForegroundColor Red
        Write-Host ("=" * 80) -ForegroundColor Red
        Write-Host ""
        Write-Host "Orchestrator is not active." -ForegroundColor Yellow
        Write-Host "Any execution now may be random/uncontrolled." -ForegroundColor Yellow
        Write-Host "Strongly recommended to activate orchestrator before any work." -ForegroundColor Yellow
        Write-Host ""
        Write-Host "To activate:" -ForegroundColor Cyan
        Write-Host "  pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task bootstrap -Mode analyze" -ForegroundColor Gray
        Write-Host ""
        return $false
    }
    
    Write-Host "`n" + ("=" * 80) -ForegroundColor Green
    Write-Host "ORCHESTRATOR: ACTIVE (Strict Mode)" -ForegroundColor Green
    Write-Host ("=" * 80) -ForegroundColor Green
    Write-Host "All operations are monitored" -ForegroundColor White
    Write-Host "All execution is documented" -ForegroundColor White
    Write-Host "No execution outside governance" -ForegroundColor White
    Write-Host "Last activated: $($State.last_activated_at)" -ForegroundColor Gray
    Write-Host "Last session: $($State.last_session_id)" -ForegroundColor Gray
    Write-Host ""
    return $true
}

function Show-OrchestratorStatus {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$State
    )
    
    if ($State -and $State.orchestrator_active) {
        Write-Host "[ORCHESTRATOR: ACTIVE]" -ForegroundColor Green -NoNewline
        Write-Host " | Session: $($State.last_session_id) | Mode: $($State.approved_mode)" -ForegroundColor Gray
    } else {
        Write-Host "[ORCHESTRATOR: INACTIVE]" -ForegroundColor Red -NoNewline
        Write-Host " | HIGH RISK - Activate before proceeding" -ForegroundColor Yellow
    }
}

