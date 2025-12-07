# ======================================================
# Restore Points System for Orchestrator
# ======================================================
# Orchestrator Charter v1.0 - Restore Points & Immutability
# ======================================================
# Creates snapshots of orchestrator files before any modification
# Allows restoration to previous states if issues occur
# ======================================================

function New-RestorePoint {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $true)]
        [string]$Reason,
        
        [Parameter(Mandatory = $false)]
        [string]$TriggeredBy = "system",
        
        [Parameter(Mandatory = $false)]
        [string]$LinkedGitRef = $null
    )
    
    Write-Info "=== Creating Restore Point ==="
    Write-Info "Reason: $Reason"
    
    $snapshotsDir = Join-Path $RepoRoot "registry/orchestrator/snapshots"
    if (-not (Test-Path $snapshotsDir)) {
        New-Item -ItemType Directory -Path $snapshotsDir -Force | Out-Null
    }
    
    $timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
    $snapshotId = "SNAP-$timestamp-$(New-Guid | ForEach-Object { $_.ToString('N').Substring(0, 8) })"
    $snapshotDir = Join-Path $snapshotsDir $snapshotId
    
    New-Item -ItemType Directory -Path $snapshotDir -Force | Out-Null
    
    $orchestratorDir = Join-Path $RepoRoot "scripts/orchestrator"
    $snapshotData = [PSCustomObject]@{
        snapshotId = $snapshotId
        timestamp = (Get-Date).ToString("o")
        reason = $Reason
        triggeredBy = $TriggeredBy
        linkedGitRef = $LinkedGitRef
        orchestratorFiles = @()
        hashes = @{}
        description = $null
    }
    
    # Get git reference if not provided
    if (-not $LinkedGitRef) {
        try {
            Push-Location $RepoRoot
            $gitCommit = git rev-parse HEAD 2>$null
            $gitBranch = git rev-parse --abbrev-ref HEAD 2>$null
            if ($gitCommit) {
                $snapshotData.linkedGitRef = "$gitBranch@$($gitCommit.Substring(0, 7))"
            }
        } catch {
            Write-Warn "Could not get git reference: $_"
        } finally {
            Pop-Location
        }
    }
    
    # Copy orchestrator files and calculate hashes
    if (Test-Path $orchestratorDir) {
        $files = Get-ChildItem -Path $orchestratorDir -Recurse -Filter "*.ps1" -File
        $filesRelDir = Join-Path $snapshotDir "files"
        New-Item -ItemType Directory -Path $filesRelDir -Force | Out-Null
        
        foreach ($file in $files) {
            $relPath = $file.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            $snapshotData.orchestratorFiles += $relPath
            
            try {
                $hash = (Get-FileHash -Path $file.FullName -Algorithm SHA256).Hash
                $snapshotData.hashes[$relPath] = $hash
                
                # Copy file to snapshot
                $targetFile = Join-Path $filesRelDir $relPath
                $targetDir = Split-Path -Parent $targetFile
                if (-not (Test-Path $targetDir)) {
                    New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
                }
                Copy-Item -Path $file.FullName -Destination $targetFile -Force
            } catch {
                Write-Warn "Failed to snapshot file $relPath : $_"
            }
        }
    }
    
    # Save snapshot manifest
    $manifestPath = Join-Path $snapshotDir "manifest.json"
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $snapshotData -Path $manifestPath | Out-Null
    } else {
        $json = $snapshotData | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $manifestPath -Encoding UTF8
    }
    
    Write-Info "Restore Point created: $snapshotId"
    Write-Info "Protected $($snapshotData.orchestratorFiles.Count) orchestrator files"
    Write-Info "Location: $snapshotDir"
    
    return [PSCustomObject]@{
        snapshotId = $snapshotId
        snapshotDir = $snapshotDir
        manifest = $snapshotData
        success = $true
    }
}

function Restore-OrchestratorFromSnapshot {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $true)]
        [string]$SnapshotId,
        
        [Parameter(Mandatory = $false)]
        [string]$RestoreReason = "Manual restoration",
        
        [Parameter(Mandatory = $false)]
        [string]$RestoredBy = "human"
    )
    
    Write-Info "=== Restoring Orchestrator from Snapshot ==="
    Write-Info "Snapshot ID: $SnapshotId"
    
    # MANDATORY: Restore requires explicit human approval
    if ($RestoredBy -ne "human") {
        Write-Fatal "Restore operations require explicit human approval. Cannot restore automatically."
        return $false
    }
    
    $snapshotsDir = Join-Path $RepoRoot "registry/orchestrator/snapshots"
    $snapshotDir = Join-Path $snapshotsDir $SnapshotId
    
    if (-not (Test-Path $snapshotDir)) {
        Write-Fatal "Snapshot not found: $SnapshotId"
        return $false
    }
    
    $manifestPath = Join-Path $snapshotDir "manifest.json"
    if (-not (Test-Path $manifestPath)) {
        Write-Fatal "Snapshot manifest not found: $manifestPath"
        return $false
    }
    
    try {
        $manifest = Get-Content $manifestPath -Raw | ConvertFrom-Json
    } catch {
        Write-Fatal "Failed to load snapshot manifest: $_"
        return $false
    }
    
    Write-Warn "⚠️  This will OVERWRITE all orchestrator files with snapshot state."
    Write-Warn "⚠️  Current orchestrator files will be replaced."
    
    # Create restore point of CURRENT state before restoring
    $preRestoreSnapshot = New-RestorePoint -RepoRoot $RepoRoot -Reason "Pre-restore snapshot (before restoring to $SnapshotId)" -TriggeredBy $RestoredBy
    
    $filesRelDir = Join-Path $snapshotDir "files"
    $orchestratorDir = Join-Path $RepoRoot "scripts/orchestrator"
    
    $restored = 0
    $errors = 0
    
    foreach ($fileRelPath in $manifest.orchestratorFiles) {
        $snapshotFile = Join-Path $filesRelDir $fileRelPath
        $targetFile = Join-Path $RepoRoot $fileRelPath
        
        if (-not (Test-Path $snapshotFile)) {
            Write-Warn "Snapshot file missing: $snapshotFile"
            $errors++
            continue
        }
        
        try {
            $targetDir = Split-Path -Parent $targetFile
            if (-not (Test-Path $targetDir)) {
                New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
            }
            
            Copy-Item -Path $snapshotFile -Destination $targetFile -Force
            $restored++
        } catch {
            Write-Warn "Failed to restore file $fileRelPath : $_"
            $errors++
        }
    }
    
    Write-Info "Restoration completed: $restored files restored, $errors errors"
    Write-Info "Pre-restore snapshot: $($preRestoreSnapshot.snapshotId)"
    
    # Record restore in audit trail
    $auditDir = Join-Path $RepoRoot "registry/orchestrator/audit"
    if (Test-Path $auditDir) {
        if (Get-Command Record-AuditEvent -ErrorAction SilentlyContinue) {
            Record-AuditEvent -EventType "orchestrator_restore" -SessionId "RESTORE-$SnapshotId" -Action "restored_from_snapshot" -Details "Snapshot: $SnapshotId, Reason: $RestoreReason, Restored: $restored files, Errors: $errors" -AuditDir $auditDir
        }
    }
    
    return [PSCustomObject]@{
        success = ($errors -eq 0)
        restored = $restored
        errors = $errors
        snapshotId = $SnapshotId
        preRestoreSnapshotId = $preRestoreSnapshot.snapshotId
    }
}

function Get-AvailableRestorePoints {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [int]$Limit = 20
    )
    
    $snapshotsDir = Join-Path $RepoRoot "registry/orchestrator/snapshots"
    if (-not (Test-Path $snapshotsDir)) {
        return @()
    }
    
    $snapshots = @()
    $dirs = Get-ChildItem -Path $snapshotsDir -Directory -ErrorAction SilentlyContinue | Sort-Object Name -Descending | Select-Object -First $Limit
    
    foreach ($dir in $dirs) {
        $manifestPath = Join-Path $dir.FullName "manifest.json"
        if (Test-Path $manifestPath) {
            try {
                $manifest = Get-Content $manifestPath -Raw | ConvertFrom-Json
                $snapshots += [PSCustomObject]@{
                    snapshotId = $manifest.snapshotId
                    timestamp = $manifest.timestamp
                    reason = $manifest.reason
                    triggeredBy = $manifest.triggeredBy
                    linkedGitRef = $manifest.linkedGitRef
                    filesCount = $manifest.orchestratorFiles.Count
                }
            } catch {
                Write-Warn "Failed to load snapshot manifest from $dir : $_"
            }
        }
    }
    
    return $snapshots
}
