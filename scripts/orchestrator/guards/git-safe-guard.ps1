# ======================================================
# Layer 11: Git Safety Guard
# ======================================================
# Orchestrator Charter v1.0 - Git Safety & Branch Protection
# GIT_MANUAL_ONLY: All git commit/push operations must be manual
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
    
    # ============================================================
    # GIT_MANUAL_ONLY: This function is DISABLED
    # All git commit operations must be executed manually
    # ============================================================
    
    Write-Host "`n=== GIT_MANUAL_ONLY: Commit Operation Blocked ===" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "The orchestrator cannot execute git commit operations." -ForegroundColor Cyan
    Write-Host "All git operations must be performed manually from the terminal." -ForegroundColor Cyan
    Write-Host ""
    
    # Show current status and suggested commands
    try {
        Push-Location $RepoRoot | Out-Null
        
        $diff = git diff --stat 2>$null
        if ($diff) {
            Write-Host "=== Current Changes Summary ===" -ForegroundColor Cyan
            Write-Host $diff
            Write-Host ""
        }
        
        $status = git status --short 2>$null
        if ($status) {
            Write-Host "=== Suggested Manual Git Steps ===" -ForegroundColor Green
            Write-Host ""
            Write-Host "1) Review changes:" -ForegroundColor White
            Write-Host "   git status" -ForegroundColor Gray
            Write-Host "   git diff" -ForegroundColor Gray
            Write-Host ""
            Write-Host "2) Stage files:" -ForegroundColor White
            Write-Host "   git add <paths>" -ForegroundColor Gray
            Write-Host "   # or: git add -A" -ForegroundColor Gray
            Write-Host ""
            Write-Host "3) Commit:" -ForegroundColor White
            Write-Host "   git commit -m `"$Message`"" -ForegroundColor Gray
            Write-Host ""
            Write-Host "4) Push (if needed):" -ForegroundColor White
            $branch = git branch --show-current 2>$null
            if ($branch) {
                Write-Host "   git push origin $branch" -ForegroundColor Gray
            } else {
                Write-Host "   git push origin <branch>" -ForegroundColor Gray
            }
            Write-Host ""
        }
        
        Pop-Location | Out-Null
    } catch {
        Write-Warn "Error showing git status: $_"
        try { Pop-Location | Out-Null } catch { }
    }
    
    Write-Warn "Invoke-SafeGitCommit is disabled per GIT_MANUAL_ONLY policy."
    return $false
}

function Test-GitPushAllowed {
    param()
    
    Write-Fatal "Git Push is NEVER allowed via orchestrator. Manual push only."
    return $false
}

