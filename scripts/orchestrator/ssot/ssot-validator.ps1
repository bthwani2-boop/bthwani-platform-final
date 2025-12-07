# ======================================================
# Layer 2: SSoT Validator
# ======================================================
# Orchestrator Charter v1.0 - SSoT & Master Artifacts Layer
# ======================================================

function Test-SSoTPresence {
    param(
        [Parameter(Mandatory = $true)]
        [string[]]$CanonicalFiles,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $results = @{
        present = @()
        missing = @()
        stale = @()
    }
    
    $staleThreshold = (Get-Date).AddDays(-30)
    
    foreach ($file in $CanonicalFiles) {
        $fullPath = if ([System.IO.Path]::IsPathRooted($file)) {
            $file
        } else {
            Join-Path $RepoRoot $file
        }
        
        if (Test-Path $fullPath) {
            $item = Get-Item $fullPath
            $relPath = $fullPath.Replace($RepoRoot, "").TrimStart('\','/')
            
            $fileInfo = [PSCustomObject]@{
                path = $relPath
                exists = $true
                lastWrite = $item.LastWriteTimeUtc
                sizeBytes = if ($item.PSIsContainer) { 0 } else { $item.Length }
                isStale = $item.LastWriteTimeUtc -lt $staleThreshold
            }
            
            $results.present += $fileInfo
            
            if ($fileInfo.isStale) {
                $results.stale += $relPath
            }
        } else {
            $relPath = $fullPath.Replace($RepoRoot, "").TrimStart('\','/')
            $results.missing += [PSCustomObject]@{
                path = $relPath
                exists = $false
            }
        }
    }
    
    return $results
}

function Test-SSoTIntegrity {
    param(
        [Parameter(Mandatory = $true)]
        [string]$SSoTIndexPath,
        [Parameter(Mandatory = $true)]
        [string[]]$CanonicalFiles,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    if (-not (Test-Path $SSoTIndexPath)) {
        Write-Warn "SSOT_INDEX.json not found."
        return $null
    }
    
    try {
        $index = Get-Content $SSoTIndexPath -Raw | ConvertFrom-Json
        
        $issues = @{
            entriesInIndex = 0
            entriesExist = 0
            entriesMissing = @()
            masterFilesMissing = @()
        }
        
        if ($index.entries) {
            $issues.entriesInIndex = $index.entries.Count
            foreach ($entry in $index.entries) {
                if ($entry.path) {
                    $fullPath = Join-Path $RepoRoot $entry.path
                    if (Test-Path $fullPath) {
                        $issues.entriesExist++
                    } else {
                        $issues.entriesMissing += [PSCustomObject]@{
                            path = $entry.path
                            type = $entry.type
                        }
                    }
                }
            }
        }
        
        # Check canonical files
        foreach ($canonical in $CanonicalFiles) {
            $fullPath = if ([System.IO.Path]::IsPathRooted($canonical)) {
                $canonical
            } else {
                Join-Path $RepoRoot $canonical
            }
            
            if (-not (Test-Path $fullPath)) {
                $rel = $fullPath.Replace($RepoRoot, "").TrimStart('\','/')
                $issues.masterFilesMissing += $rel
            }
        }
        
        return $issues
    } catch {
        Write-Warn "Failed to parse SSOT_INDEX: $_"
        return $null
    }
}

function Invoke-TaskFindGaps {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $true)]
        [psobject]$Snapshot,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir,
        [Parameter(Mandatory = $true)]
        [psobject]$OrchestratorConfig
    )
    
    if ($Mode -eq "apply") {
        Write-Warn "Task=find-gaps only supports Mode=analyze."
        return
    }
    
    Write-Info "Running SSoT presence / drift skeleton (contracts, docs, registry)."
    
    $gapResults = [PSCustomObject]@{
        notes = @(
            "This is a generic scaffold. It checks presence of common SSoT-like locations.",
            "Deeper parity checks (API vs backend vs frontend vs dashboards vs runtime) ",
            "should be implemented per-project using domain-specific scripts."
        )
        presence = @{}
    }
    
    # Start from canonical SSoT files if configured
    $pathsToCheck = @()
    
    foreach ($full in $OrchestratorConfig.canonicalSSoTFiles) {
        $rel = $full.Replace($RepoRoot, "").TrimStart('\','/')
        $pathsToCheck += $rel
    }
    
    # Add some common defaults if none provided
    if (-not $pathsToCheck -or $pathsToCheck.Count -eq 0) {
        $pathsToCheck = @(
            "contracts/master/Master_OpenAPI.yaml",
            "contracts/ui/Master_SCREENS_CATALOG.csv",
            "contracts/trace/Master_TRACEABILITY.csv",
            "contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv",
            "contracts/ia/IA_MAP.json",
            "registry/SSOT_INDEX.json",
            "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
        )
    }
    
    foreach ($rel in $pathsToCheck | Select-Object -Unique) {
        $full = Join-Path $RepoRoot $rel
        if (Test-Path $full) {
            $item = Get-Item $full -ErrorAction SilentlyContinue
            $gapResults.presence[$rel] = [PSCustomObject]@{
                exists    = $true
                isDir     = $item.PSIsContainer
                sizeBytes = (if ($item.PSIsContainer) { 0 } else { $item.Length })
                lastWrite = $item.LastWriteTimeUtc
            }
        } else {
            $gapResults.presence[$rel] = [PSCustomObject]@{
                exists    = $false
                isDir     = $null
                sizeBytes = 0
                lastWrite = $null
            }
        }
    }
    
    return $gapResults
}

function Calculate-SSoTCoverageMetrics {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$SSoTPresence,
        [Parameter(Mandatory = $true)]
        [psobject]$OperationsUniverse,
        [Parameter(Mandatory = $true)]
        [psobject]$Traceability,
        [Parameter(Mandatory = $true)]
        [psobject]$OpenAPI
    )
    
    # Point 28: SSoT Coverage Metrics
    $metrics = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        coverage = @{
            ssoTFilePresence = 0
            operationsDocumented = 0
            screensLinked = 0
            runtimeVarsCatalogued = 0
        }
        percentages = @{}
    }
    
    # SSoT File Presence Percentage
    $totalSSoTFiles = $SSoTPresence.present.Count + $SSoTPresence.missing.Count
    if ($totalSSoTFiles -gt 0) {
        $metrics.coverage.ssoTFilePresence = [Math]::Round(($SSoTPresence.present.Count / $totalSSoTFiles) * 100, 1)
    }
    
    # Operations Documentation Percentage
    $totalOps = $OperationsUniverse.operations.Count
    $opsInOpenAPI = 0
    foreach ($op in $OperationsUniverse.operations) {
        $inOpenAPI = $OpenAPI.operations | Where-Object { 
            $_.operationId -eq $op.operation_key 
        } | Select-Object -First 1
        if ($inOpenAPI) { $opsInOpenAPI++ }
    }
    if ($totalOps -gt 0) {
        $metrics.coverage.operationsDocumented = [Math]::Round(($opsInOpenAPI / $totalOps) * 100, 1)
    }
    
    # Screens Linked Percentage
    $totalScreens = ($Traceability.entries | Select-Object -ExpandProperty screen_id -Unique).Count
    $screensWithOps = ($Traceability.entries | Where-Object { $_.operation_key } | Select-Object -ExpandProperty screen_id -Unique).Count
    if ($totalScreens -gt 0) {
        $metrics.coverage.screensLinked = [Math]::Round(($screensWithOps / $totalScreens) * 100, 1)
    }
    
    $metrics.percentages = [PSCustomObject]@{
        ssoTFilePresence = "$($metrics.coverage.ssoTFilePresence)%"
        operationsDocumented = "$($metrics.coverage.operationsDocumented)%"
        screensLinked = "$($metrics.coverage.screensLinked)%"
    }
    
    return $metrics
}

