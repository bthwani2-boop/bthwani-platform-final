# ======================================================
# Layer 0: Approval Gates
# ======================================================
# Orchestrator Charter v1.0 - Human Approval System
# ======================================================

function Request-HumanApproval {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Operation,
        [Parameter(Mandatory = $true)]
        [string]$PlanPath,
        [Parameter(Mandatory = $true)]
        [string]$SessionId,
        [Parameter(Mandatory = $false)]
        [string]$RiskLevel = "medium",
        [Parameter(Mandatory = $false)]
        [string]$ApprovalsDir
    )
    
    Write-Host "`n=== HUMAN APPROVAL REQUIRED ===" -ForegroundColor Yellow
    Write-Host "Operation: $Operation" -ForegroundColor Cyan
    Write-Host "Plan: $PlanPath" -ForegroundColor Cyan
    Write-Host "Risk Level: $RiskLevel" -ForegroundColor $(if ($RiskLevel -eq "high") { "Red" } else { "Yellow" })
    Write-Host ""
    
    $confirmation = Read-Host "Type 'APPROVE' to proceed, or press Enter to cancel"
    
    if ($confirmation -ne "APPROVE") {
        Write-Fatal "Operation cancelled by user. No changes were made."
    }
    
    # Record approval
    if ($ApprovalsDir) {
        Record-Approval -SessionId $SessionId -Task $Operation -Decision "approved" -PlanPath $PlanPath -ApprovalsDir $ApprovalsDir
    }
    
    return $true
}

function Test-GitCommitGate {
    param([bool]$AllowGitCommit)
    
    if (-not $AllowGitCommit) {
        Write-Warn "Git Commit Gate is CLOSED. No git commit allowed."
        return $false
    }
    return $true
}

function Record-Approval {
    param(
        [Parameter(Mandatory = $true)]
        [string]$SessionId,
        [Parameter(Mandatory = $true)]
        [string]$Task,
        [Parameter(Mandatory = $true)]
        [string]$Decision,
        [Parameter(Mandatory = $false)]
        [string]$PlanPath,
        [Parameter(Mandatory = $false)]
        [string]$Approver = "human",
        [Parameter(Mandatory = $false)]
        [string]$Notes,
        [Parameter(Mandatory = $false)]
        [string]$ApprovalsDir
    )
    
    if (-not $ApprovalsDir) {
        Write-Warn "ApprovalsDir not provided. Cannot record approval."
        return $null
    }
    
    $approval = [PSCustomObject]@{
        approvalId = [Guid]::NewGuid().ToString("N")
        sessionId  = $SessionId
        task       = $Task
        decision   = $Decision
        approver   = $Approver
        timestamp  = (Get-Date).ToString("o")
        planPath   = $PlanPath
        notes      = $Notes
    }
    
    $approvalPath = Join-Path $ApprovalsDir ("approval-$SessionId-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".json")
    
    # Use Save-Json if available, otherwise simple save
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $approval -Path $approvalPath | Out-Null
    } else {
        $json = $approval | ConvertTo-Json -Depth 20
        $dir = Split-Path -Parent $approvalPath
        if (-not (Test-Path $dir)) {
            New-Item -ItemType Directory -Path $dir -Force | Out-Null
        }
        $json | Out-File -FilePath $approvalPath -Encoding UTF8
    }
    
    return $approval
}

