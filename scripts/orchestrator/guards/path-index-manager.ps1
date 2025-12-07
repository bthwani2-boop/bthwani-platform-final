# ======================================================
# Layer 11: Path Index Manager
# ======================================================
# Orchestrator Charter v1.0 - Path Index System (Section G.49-55)
# ======================================================

function Load-PathIndex {
    param(
        [Parameter(Mandatory = $true)]
        [string]$PathIndexPath
    )
    
    if (Test-Path $PathIndexPath) {
        try {
            $json = Get-Content $PathIndexPath -Raw -ErrorAction Stop
            return $json | ConvertFrom-Json -ErrorAction Stop
        } catch {
            Write-Warn "Failed to load PATH_INDEX.json: $_"
            return $null
        }
    }
    return $null
}

function Update-PathIndex {
    param(
        [Parameter(Mandatory = $true)]
        [string]$PathIndexPath,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [psobject]$OrchestratorConfig
    )
    
    Write-Info "Updating PATH_INDEX from STRUCT_REPO_TREE_TARGET and keyDirs."
    
    $index = [PSCustomObject]@{
        version     = "1.0"
        updatedAt   = (Get-Date).ToString("o")
        paths       = @()
        sources     = @()
    }
    
    # Add paths from STRUCT_REPO_TREE_TARGET
    if (Test-Path $OrchestratorConfig.treeStructPath) {
        try {
            $treeJson = Get-Content $OrchestratorConfig.treeStructPath -Raw -ErrorAction Stop
            $tree = $treeJson | ConvertFrom-Json -ErrorAction Stop
            if ($tree.expectedPaths) {
                foreach ($path in $tree.expectedPaths) {
                    $index.paths += [PSCustomObject]@{
                        path   = $path
                        source = "STRUCT_REPO_TREE_TARGET"
                        exists = (Test-Path (Join-Path $RepoRoot $path))
                    }
                }
                $index.sources += "STRUCT_REPO_TREE_TARGET"
            }
        } catch {
            Write-Warn "Failed to read STRUCT_REPO_TREE_TARGET: $_"
        }
    }
    
    # Add keyDirs
    foreach ($dir in $OrchestratorConfig.keyDirs) {
        $relPath = $dir
        $exists = $index.paths | Where-Object { $_.path -eq $relPath }
        if (-not $exists) {
            $index.paths += [PSCustomObject]@{
                path   = $relPath
                source = "keyDirs"
                exists = (Test-Path (Join-Path $RepoRoot $relPath))
            }
        }
    }
    $index.sources += "keyDirs"
    
    # Add canonical SSoT files
    foreach ($ssotFile in $OrchestratorConfig.canonicalSSoTFiles) {
        $relPath = $ssotFile.Replace($RepoRoot, "").TrimStart('\','/')
        $exists = $index.paths | Where-Object { $_.path -eq $relPath }
        if (-not $exists) {
            $index.paths += [PSCustomObject]@{
                path   = $relPath
                source = "canonicalSSoT"
                exists = (Test-Path $ssotFile)
            }
        }
    }
    $index.sources += "canonicalSSoT"
    
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $index -Path $PathIndexPath | Out-Null
    } else {
        $json = $index | ConvertTo-Json -Depth 20
        $dir = Split-Path -Parent $PathIndexPath
        if (-not (Test-Path $dir)) {
            New-Item -ItemType Directory -Path $dir -Force | Out-Null
        }
        $json | Out-File -FilePath $PathIndexPath -Encoding UTF8
    }
    
    Write-Info "PATH_INDEX updated with $($index.paths.Count) paths."
    return $index
}

function Invoke-TaskSyncPathIndex {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $true)]
        [psobject]$OrchestratorConfig,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir,
        [Parameter(Mandatory = $true)]
        [string]$PathIndexPath
    )
    
    if ($Mode -eq "apply") {
        Write-Warn "Task=sync-path-index only supports Mode=analyze."
        return
    }
    
    $index = Update-PathIndex -PathIndexPath $PathIndexPath -RepoRoot $RepoRoot -OrchestratorConfig $OrchestratorConfig
    
    $report = [PSCustomObject]@{
        type      = "sync-path-index"
        mode      = $Mode
        timestamp = (Get-Date).ToString("o")
        index     = $index
    }
    
    $reportPath = Join-Path $ReportsDir ("sync-path-index-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".json")
    
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $report -Path $reportPath | Out-Null
    } else {
        $json = $report | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $reportPath -Encoding UTF8
    }
    
    Write-Info "Path index sync completed."
    Write-Host "Report saved to: $reportPath" -ForegroundColor Green
}

