# ======================================================
# Immutable Lock System for Orchestrator
# ======================================================
# Orchestrator Charter v2.0 - Orchestrator Protection
# ======================================================
# This system protects orchestrator files from unauthorized modifications
# ======================================================

$Script:ORCHESTRATOR_LOCK_FILE = "orchestrator.lock.json"
$Script:ORCHESTRATOR_IMMUTABLE = $true  # Always immutable by default

function Test-OrchestratorLocked {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $lockPath = Join-Path $RepoRoot "registry/orchestrator" $ORCHESTRATOR_LOCK_FILE
    
    if (-not (Test-Path $lockPath)) {
        # No lock file = not locked (should be locked by default after initial setup)
        return [PSCustomObject]@{
            locked = $ORCHESTRATOR_IMMUTABLE
            lockPath = $lockPath
            lockData = $null
        }
    }
    
    try {
        $lockData = Get-Content $lockPath -Raw | ConvertFrom-Json
        return [PSCustomObject]@{
            locked = $lockData.locked -eq $true
            lockPath = $lockPath
            lockData = $lockData
        }
    } catch {
        Write-Warn "Failed to read lock file: $_"
        return [PSCustomObject]@{
            locked = $ORCHESTRATOR_IMMUTABLE
            lockPath = $lockPath
            lockData = $null
        }
    }
}

function Lock-Orchestrator {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $false)]
        [string]$Reason = "Default protection after setup",
        [Parameter(Mandatory = $false)]
        [string]$LockedBy = "system"
    )
    
    $lockDir = Join-Path $RepoRoot "registry/orchestrator"
    if (-not (Test-Path $lockDir)) {
        New-Item -ItemType Directory -Path $lockDir -Force | Out-Null
    }
    
    $lockPath = Join-Path $lockDir $ORCHESTRATOR_LOCK_FILE
    
    $lockData = [PSCustomObject]@{
        locked = $true
        lockedAt = (Get-Date).ToString("o")
        lockedBy = $LockedBy
        reason = $Reason
        orchestratorFiles = @()
        hashes = @{}
    }
    
    # Calculate hashes for all orchestrator files
    $orchestratorDir = Join-Path $RepoRoot "scripts/orchestrator"
    if (Test-Path $orchestratorDir) {
        $files = Get-ChildItem -Path $orchestratorDir -Recurse -Filter "*.ps1" -File
        foreach ($file in $files) {
            $relPath = $file.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            $lockData.orchestratorFiles += $relPath
            
            try {
                $hash = (Get-FileHash -Path $file.FullName -Algorithm SHA256).Hash
                $lockData.hashes[$relPath] = $hash
            } catch {
                Write-Warn "Failed to hash file $relPath : $_"
            }
        }
    }
    
    # Save lock
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $lockData -Path $lockPath | Out-Null
    } else {
        $json = $lockData | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $lockPath -Encoding UTF8
    }
    
    Write-Info "Orchestrator locked: $lockPath"
    Write-Info "Protected $($lockData.orchestratorFiles.Count) files"
    
    return $lockData
}

function Unlock-Orchestrator {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$UnlockReason,
        [Parameter(Mandatory = $false)]
        [string]$UnlockedBy = "human",
        [Parameter(Mandatory = $false)]
        [string]$ApprovalId = $null
    )
    
    # MANDATORY: Unlock requires explicit human approval
    if ($UnlockedBy -ne "human" -and -not $ApprovalId) {
        Write-Fatal "Unlock requires explicit human approval. Cannot unlock automatically."
        return $false
    }
    
    Write-Info "=== UNLOCKING ORCHESTRATOR ==="
    Write-Info "Reason: $UnlockReason"
    Write-Info "Unlocked by: $UnlockedBy"
    
    # Ensure restore-points.ps1 is loaded
    if (-not (Get-Command New-RestorePoint -ErrorAction SilentlyContinue)) {
        $restorePointsPath = Join-Path (Split-Path -Parent $PSScriptRoot) "core" "restore-points.ps1"
        if (Test-Path $restorePointsPath) {
            . $restorePointsPath
        }
    }
    
    # Create restore point before unlock
    $restorePoint = New-RestorePoint -RepoRoot $RepoRoot -Reason "Pre-unlock snapshot" -TriggeredBy $UnlockedBy
    
    $lockDir = Join-Path $RepoRoot "registry/orchestrator"
    $lockPath = Join-Path $lockDir $ORCHESTRATOR_LOCK_FILE
    
    if (-not (Test-Path $lockPath)) {
        Write-Warn "Lock file not found. Orchestrator may already be unlocked."
        return $true
    }
    
    # Load current lock
    $lockData = Get-Content $lockPath -Raw | ConvertFrom-Json
    
    # Update lock status
    $lockData.locked = $false
    $lockData.unlockedAt = (Get-Date).ToString("o")
    $lockData.unlockedBy = $UnlockedBy
    $lockData.unlockReason = $UnlockReason
    $lockData.unlockRestorePointId = $restorePoint.snapshotId
    
    # Save updated lock
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $lockData -Path $lockPath | Out-Null
    } else {
        $json = $lockData | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $lockPath -Encoding UTF8
    }
    
    Write-Info "Orchestrator unlocked. Restore Point: $($restorePoint.snapshotId)"
    Write-Warn "⚠️  Modifications to orchestrator files are now allowed."
    Write-Warn "⚠️  Lock will be re-enabled automatically after approved changes."
    
    return [PSCustomObject]@{
        unlocked = $true
        restorePointId = $restorePoint.snapshotId
        lockData = $lockData
    }
}

function Test-OrchestratorModification {
    param(
        [Parameter(Mandatory = $true)]
        [string]$FilePath,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    # Check if file is orchestrator-related
    $relPath = $FilePath.Replace($RepoRoot, "").TrimStart('\','/')
    $relPathNormalized = $relPath -replace '\\', '/'
    
    if ($relPathNormalized -notmatch "scripts/orchestrator/") {
        return [PSCustomObject]@{ isOrchestrator = $false; blocked = $false }
    }
    
    # Check lock status
    $lockStatus = Test-OrchestratorLocked -RepoRoot $RepoRoot
    
    if ($lockStatus.locked) {
        Write-Fatal @"
ORCHESTRATOR IMMUTABLE MODE VIOLATION

Attempted to modify protected orchestrator file:
  File: $relPath

Orchestrator is LOCKED. Modifications are not allowed.

To unlock (requires explicit human approval):
  UNLOCK ORCHESTRATOR FOR "<reason>"

This will:
  1. Create a Restore Point
  2. Temporarily unlock orchestrator
  3. Auto-re-lock after approved changes

Current lock status: $($lockStatus.locked)
"@
        return [PSCustomObject]@{ isOrchestrator = $true; blocked = $true }
    }
    
    return [PSCustomObject]@{ isOrchestrator = $true; blocked = $false }
}

function ReLock-Orchestrator {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $false)]
        [string]$Reason = "Auto-re-lock after approved changes"
    )
    
    Write-Info "Re-locking orchestrator..."
    return Lock-Orchestrator -RepoRoot $RepoRoot -Reason $Reason -LockedBy "system"
}
