# ======================================================
# Cache Manager - Analysis Result Caching
# ======================================================
# Orchestrator Charter v1.0 - Performance Optimization
# ======================================================

function Get-AnalysisCachePath {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RegistryRoot,
        [Parameter(Mandatory = $true)]
        [string]$CacheKey
    )
    
    $cacheDir = Join-Path $RegistryRoot "orchestrator" "cache"
    if (-not (Test-Path $cacheDir)) {
        New-Item -ItemType Directory -Path $cacheDir -Force | Out-Null
    }
    
    $safeKey = $CacheKey -replace '[^\w\-]', '_'
    return Join-Path $cacheDir "$safeKey.json"
}

function Test-AnalysisCacheValid {
    param(
        [Parameter(Mandatory = $true)]
        [string]$CachePath,
        [Parameter(Mandatory = $false)]
        [int]$MaxAgeHours = 24
    )
    
    if (-not (Test-Path $CachePath)) {
        return $false
    }
    
    try {
        $cacheData = Get-Content $CachePath -Raw | ConvertFrom-Json
        $cacheTime = [DateTime]::Parse($cacheData.cachedAt)
        $age = (Get-Date) - $cacheTime
        
        if ($age.TotalHours -gt $MaxAgeHours) {
            return $false
        }
        
        # Check if cache has required metadata
        if (-not $cacheData.cachedAt -or -not $cacheData.data) {
            return $false
        }
        
        return $true
    } catch {
        return $false
    }
}

function Get-CachedAnalysis {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RegistryRoot,
        [Parameter(Mandatory = $true)]
        [string]$CacheKey,
        [Parameter(Mandatory = $false)]
        [int]$MaxAgeHours = 24
    )
    
    $cachePath = Get-AnalysisCachePath -RegistryRoot $RegistryRoot -CacheKey $CacheKey
    
    if (Test-AnalysisCacheValid -CachePath $cachePath -MaxAgeHours $MaxAgeHours) {
        try {
            $cacheData = Get-Content $cachePath -Raw | ConvertFrom-Json
            Write-Info "Using cached analysis: $CacheKey (age: $([Math]::Round(((Get-Date) - [DateTime]::Parse($cacheData.cachedAt)).TotalHours, 1)) hours)"
            return $cacheData.data
        } catch {
            Write-Warn "Failed to read cache: $CacheKey - $_"
        }
    }
    
    return $null
}

function Set-CachedAnalysis {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RegistryRoot,
        [Parameter(Mandatory = $true)]
        [string]$CacheKey,
        [Parameter(Mandatory = $true)]
        [object]$Data,
        [Parameter(Mandatory = $false)]
        [hashtable]$Metadata = @{}
    )
    
    $cachePath = Get-AnalysisCachePath -RegistryRoot $RegistryRoot -CacheKey $CacheKey
    
    try {
        $cacheData = [PSCustomObject]@{
            cachedAt = (Get-Date).ToString("o")
            cacheKey = $CacheKey
            metadata = $Metadata
            data = $Data
        }
        
        $json = $cacheData | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $cachePath -Encoding UTF8
        Write-Info "Cached analysis: $CacheKey"
    } catch {
        Write-Warn "Failed to write cache: $CacheKey - $_"
    }
}

function Clear-AnalysisCache {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RegistryRoot,
        [Parameter(Mandatory = $false)]
        [string]$Pattern = "*"
    )
    
    $cacheDir = Join-Path $RegistryRoot "orchestrator" "cache"
    if (-not (Test-Path $cacheDir)) {
        return
    }
    
    $files = Get-ChildItem -Path $cacheDir -Filter "$Pattern.json" -ErrorAction SilentlyContinue
    $count = ($files | Measure-Object).Count
    
    foreach ($file in $files) {
        Remove-Item -Path $file.FullName -Force -ErrorAction SilentlyContinue
    }
    
    Write-Info "Cleared $count cache files matching pattern: $Pattern"
}

function Get-IncrementalAnalysisKey {
    param(
        [Parameter(Mandatory = $true)]
        [string]$AnalysisType,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $false)]
        [string]$GitCommit = $null
    )
    
    # Use git commit if available for precise cache invalidation
    if ($GitCommit) {
        return "$AnalysisType-$GitCommit"
    }
    
    # Fallback: use directory hash
    $dirHash = (Get-ChildItem -Path $RepoRoot -Recurse -File -ErrorAction SilentlyContinue |
        Select-Object -First 100 | 
        ForEach-Object { $_.LastWriteTime.Ticks } |
        Measure-Object -Sum).Sum
    
    return "$AnalysisType-$dirHash"
}

