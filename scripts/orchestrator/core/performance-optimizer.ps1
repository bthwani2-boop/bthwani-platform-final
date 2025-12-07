# ======================================================
# Performance Optimizer - Enhanced Caching & Incremental Analysis
# ======================================================
# Performance Enhancement: Advanced caching and incremental analysis
# ======================================================

function Optimize-AnalysisPerformance {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [psobject]$OrchestratorConfig,
        [Parameter(Mandatory = $false)]
        [int]$MaxCacheAgeHours = 24
    )
    
    Write-Info "Optimizing analysis performance..."
    
    $optimization = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        strategies = @{
            incrementalAnalysis = $false
            cacheUsage = $false
            parallelProcessing = $false
        }
        recommendations = @()
    }
    
    # Check if incremental analysis is beneficial
    $gitInfo = Get-RepoGitInfo -RepoRoot $RepoRoot
    if ($gitInfo) {
        # Check for recent changes
        try {
            Push-Location $RepoRoot | Out-Null
            $recentCommits = git log --since="24 hours ago" --oneline 2>$null
            Pop-Location | Out-Null
            
            if ($recentCommits -and ($recentCommits | Measure-Object).Count -lt 50) {
                $optimization.strategies.incrementalAnalysis = $true
                $optimization.recommendations += "Use incremental analysis: Only $($recentCommits.Count) commits in last 24 hours"
            }
        } catch {
            try { Pop-Location | Out-Null } catch { }
        }
    }
    
    # Check cache availability
    $cacheDir = Join-Path $RepoRoot "registry/orchestrator/cache"
    if (Test-Path $cacheDir) {
        $cacheFiles = Get-ChildItem -Path $cacheDir -Filter "*.json" -ErrorAction SilentlyContinue
        $recentCache = $cacheFiles | Where-Object {
            $_.LastWriteTime -gt (Get-Date).AddHours(-$MaxCacheAgeHours)
        }
        
        if ($recentCache.Count -gt 0) {
            $optimization.strategies.cacheUsage = $true
            $optimization.recommendations += "Cache available: $($recentCache.Count) recent cache files"
        }
    }
    
    # Check for parallel processing opportunities
    $cpuCount = (Get-CimInstance Win32_ComputerSystem).NumberOfLogicalProcessors
    if ($cpuCount -gt 4) {
        $optimization.strategies.parallelProcessing = $true
        $optimization.recommendations += "Parallel processing recommended: $cpuCount CPU cores available"
    }
    
    return $optimization
}

function Invoke-IncrementalAnalysisOptimized {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string[]]$KeyDirs,
        [Parameter(Mandatory = $false)]
        [int]$HoursBack = 24
    )
    
    Write-Info "Running optimized incremental analysis (last $HoursBack hours)..."
    
    # Use incremental analyzer if available
    $incrementalAnalyzerPath = Join-Path $RepoRoot "scripts/orchestrator/analysis/incremental-analyzer.ps1"
    if (Test-Path $incrementalAnalyzerPath) {
        . $incrementalAnalyzerPath
        $changedFiles = Get-ChangedFiles -RepoRoot $RepoRoot -HoursBack $HoursBack
        return $changedFiles
    }
    
    # Fallback: use git to find changes
    try {
        Push-Location $RepoRoot | Out-Null
        $changedFiles = git diff --name-only HEAD@{($HoursBack).hours.ago} HEAD 2>$null
        Pop-Location | Out-Null
        
        return $changedFiles
    } catch {
        try { Pop-Location | Out-Null } catch { }
        return @()
    }
}

function Optimize-CacheStrategy {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RegistryRoot,
        [Parameter(Mandatory = $false)]
        [int]$MaxCacheSizeMB = 500
    )
    
    $cacheDir = Join-Path $RegistryRoot "orchestrator/cache"
    if (-not (Test-Path $cacheDir)) {
        return
    }
    
    $cacheFiles = Get-ChildItem -Path $cacheDir -Filter "*.json" -ErrorAction SilentlyContinue |
        Sort-Object LastWriteTime -Descending
    
    $totalSize = ($cacheFiles | Measure-Object -Property Length -Sum).Sum / 1MB
    
    if ($totalSize -gt $MaxCacheSizeMB) {
        Write-Info "Cache size ($([Math]::Round($totalSize, 2)) MB) exceeds limit ($MaxCacheSizeMB MB). Cleaning old cache..."
        
        $filesToKeep = 50  # Keep 50 most recent files
        $filesToDelete = $cacheFiles | Select-Object -Skip $filesToKeep
        
        foreach ($file in $filesToDelete) {
            Remove-Item -Path $file.FullName -Force -ErrorAction SilentlyContinue
        }
        
        Write-Info "Cleaned $($filesToDelete.Count) old cache files"
    }
}

