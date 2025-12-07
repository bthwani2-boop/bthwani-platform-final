# ======================================================
# Git & Snapshot Helpers
# ======================================================
# Shared utilities for Git operations and snapshots
# ======================================================

function Get-RepoGitInfo {
    param([string]$RepoRoot)
    
    if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
        Write-Warn "git not found on PATH. Git-based info will be null."
        return $null
    }
    
    try {
        Push-Location $RepoRoot | Out-Null
        
        $branch = (git branch --show-current 2>$null)
        $commit = (git rev-parse HEAD 2>$null)
        $statusShort = (git status --short 2>$null)
        
        Pop-Location | Out-Null
        
        return [PSCustomObject]@{
            branch = $branch
            commit = $commit
            status = $statusShort
        }
    } catch {
        Write-Warn "Failed to get git info: $_"
        try { Pop-Location | Out-Null } catch { }
        return $null
    }
}

function Get-RepoSnapshot {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [psobject]$OrchestratorConfig
    )
    
    $gitInfo = Get-RepoGitInfo -RepoRoot $RepoRoot
    
    $dirStats = @{}
    
    foreach ($dir in $OrchestratorConfig.keyDirs) {
        if ([string]::IsNullOrWhiteSpace($dir)) { continue }
        
        $path = Join-Path $RepoRoot $dir
        if (Test-Path $path) {
            # Skip huge/irrelevant dirs for performance
            if ($dir -in @("node_modules", "dist", "build", "coverage")) {
                $dirStats[$dir] = [PSCustomObject]@{
                    exists    = $true
                    fileCount = $null
                    sizeBytes = $null
                    sampled   = $false
                }
                continue
            }
            
            $files = Get-ChildItem -Path $path -Recurse -File -ErrorAction SilentlyContinue
            $fileCount = ($files | Measure-Object).Count
            $sizeBytes = ($files | Measure-Object -Property Length -Sum).Sum
            $dirStats[$dir] = [PSCustomObject]@{
                exists    = $true
                fileCount = $fileCount
                sizeBytes = $sizeBytes
                sampled   = $true
            }
        } else {
            $dirStats[$dir] = [PSCustomObject]@{
                exists    = $false
                fileCount = 0
                sizeBytes = 0
                sampled   = $false
            }
        }
    }
    
    $snapshot = [PSCustomObject]@{
        snapshotId = [Guid]::NewGuid().ToString("N")
        timestamp  = (Get-Date).ToString("o")
        repoRoot   = $RepoRoot
        git        = $gitInfo
        keyDirs    = $dirStats
    }
    
    return $snapshot
}

function Compare-SnapshotsForDrift {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$PlanSnapshot,
        [Parameter(Mandatory = $true)]
        [psobject]$LiveSnapshot
    )
    
    $drift = [PSCustomObject]@{
        branchMismatch   = $false
        commitMismatch   = $false
        keyDirMismatches = @()
    }
    
    if ($PlanSnapshot.git -and $LiveSnapshot.git) {
        if ($PlanSnapshot.git.branch -ne $LiveSnapshot.git.branch) {
            $drift.branchMismatch = $true
        }
        if ($PlanSnapshot.git.commit -ne $LiveSnapshot.git.commit) {
            $drift.commitMismatch = $true
        }
    }
    
    foreach ($entry in $PlanSnapshot.keyDirs.PSObject.Properties) {
        $dirName = $entry.Name
        $planInfo = $entry.Value
        $liveInfo = $LiveSnapshot.keyDirs.$dirName
        
        if ($null -eq $liveInfo) { continue }
        
        if ($planInfo.exists -ne $liveInfo.exists -or
            $planInfo.fileCount -ne $liveInfo.fileCount) {
            
            $drift.keyDirMismatches += [PSCustomObject]@{
                dir        = $dirName
                planExists = $planInfo.exists
                liveExists = $liveInfo.exists
                planCount  = $planInfo.fileCount
                liveCount  = $liveInfo.fileCount
            }
        }
    }
    
    return $drift
}

function Get-ProtectedPaths {
    param([psobject]$OrchestratorConfig)
    return $OrchestratorConfig.protectedPaths
}

function Is-PathProtected {
    param(
        [Parameter(Mandatory = $true)]
        [string]$FullPath,
        [Parameter(Mandatory = $true)]
        [string[]]$ProtectedRoots
    )
    
    foreach ($root in $ProtectedRoots) {
        if ($FullPath.StartsWith($root, [System.StringComparison]::OrdinalIgnoreCase)) {
            return $true
        }
    }
    return $false
}

