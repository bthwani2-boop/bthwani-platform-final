# ======================================================
# Layer 11: Git Safety Guard
# ======================================================
# Orchestrator Charter v1.0 - Git Safety & Branch Protection
# ======================================================

function Test-BranchProtection {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Branch,
        [Parameter(Mandatory = $true)]
        [string]$Mode
    )
    
    if ($Mode -eq "apply" -and $Branch -match "^(main|master)$") {
        Write-Warn "Apply operations on protected branch '$Branch' are restricted."
        Write-Warn "Use a feature branch for Apply operations."
        return $false
    }
    
    return $true
}

function Test-GitCommitAllowed {
    param(
        [Parameter(Mandatory = $true)]
        [bool]$AllowGitCommit,
        [Parameter(Mandatory = $true)]
        [string]$Operation
    )
    
    if (-not $AllowGitCommit) {
        Write-Warn "Git Commit Gate is CLOSED. No git commit allowed for operation: $Operation"
        return $false
    }
    
    return $true
}

function Invoke-SafeGitCommit {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Message,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$SessionId,
        [Parameter(Mandatory = $true)]
        [string]$ApprovalsDir
    )
    
    if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
        Write-Warn "git not found. Cannot commit."
        return $false
    }
    
    try {
        Push-Location $RepoRoot | Out-Null
        
        # Show diff summary
        $diff = git diff --stat 2>$null
        if ($diff) {
            Write-Host "`n=== Git Diff Summary ===" -ForegroundColor Cyan
            Write-Host $diff
            Write-Host ""
        }
        
        # Confirm commit
        Write-Host "Commit Message: $Message" -ForegroundColor Yellow
        $confirm = Read-Host "Type 'COMMIT' to proceed, or press Enter to cancel"
        
        if ($confirm -ne "COMMIT") {
            Write-Warn "Git commit cancelled by user."
            Pop-Location | Out-Null
            return $false
        }
        
        # Stage all changes
        git add -A 2>$null
        
        # Commit
        git commit -m $Message 2>$null
        
        if ($LASTEXITCODE -eq 0) {
            Write-Info "Git commit successful: $Message"
            
            # Record approval
            if (Get-Command Record-Approval -ErrorAction SilentlyContinue) {
                Record-Approval -SessionId $SessionId -Task "git-commit" -Decision "approved" -Notes "Commit: $Message" -ApprovalsDir $ApprovalsDir
            }
            
            Pop-Location | Out-Null
            return $true
        } else {
            Write-Warn "Git commit failed. Check git status."
            Pop-Location | Out-Null
            return $false
        }
    } catch {
        Write-Warn "Git commit error: $_"
        try { Pop-Location | Out-Null } catch { }
        return $false
    }
}

function Test-GitPushAllowed {
    param()
    
    Write-Fatal "Git Push is NEVER allowed via orchestrator. Manual push only."
    return $false
}

