# Performance Cache System for BThwani Scripts
# This system caches expensive operations to improve script performance

$script:CacheDir = Join-Path $PSScriptRoot "..\cache"
$script:CacheExpiryHours = 24  # Cache expires after 24 hours

function Get-CachePath {
    param([string]$CacheKey)
    return Join-Path $script:CacheDir ("{0}.cache.json" -f $CacheKey)
}

function Test-CacheValid {
    param([string]$CachePath)

    if (-not (Test-Path $CachePath)) {
        return $false
    }

    $cacheAge = (Get-Date) - (Get-Item $CachePath).LastWriteTime
    return $cacheAge.TotalHours -lt $script:CacheExpiryHours
}

function Get-CachedData {
    param([string]$CacheKey)

    $cachePath = Get-CachePath $CacheKey

    if (Test-CacheValid $cachePath) {
        try {
            $cachedData = Get-Content $cachePath -Raw | ConvertFrom-Json
            Write-Host "Using cached data for: $CacheKey"
            return $cachedData
        } catch {
            Write-Warning "Failed to read cache: $CacheKey"
        }
    }

    return $null
}

function Set-CachedData {
    param(
        [string]$CacheKey,
        [object]$Data
    )

    $cachePath = Get-CachePath $CacheKey

    try {
        $Data | ConvertTo-Json -Depth 10 | Out-File $cachePath -Encoding UTF8
        Write-Host "Cached data for: $CacheKey"
    } catch {
        Write-Warning "Failed to write cache: $CacheKey"
    }
}

function Get-UniverseData {
    $cacheKey = "universe_data"
    $cached = Get-CachedData $cacheKey

    if ($cached) {
        return $cached
    }

    $universePath = Join-Path $PSScriptRoot "..\registry\master\Master_OPERATIONS_UNIVERSE.csv"
    if (Test-Path $universePath) {
        $data = Import-Csv $universePath
        Set-CachedData $cacheKey $data
        return $data
    }

    return @()
}

function Get-TracesData {
    $cacheKey = "traces_data"
    $cached = Get-CachedData $cacheKey

    if ($cached) {
        return $cached
    }

    $tracesPath = Join-Path $PSScriptRoot "..\final_traces.json"
    if (Test-Path $tracesPath) {
        $data = Get-Content $tracesPath -Raw | ConvertFrom-Json
        Set-CachedData $cacheKey $data
        return $data
    }

    return @()
}

function Get-OasData {
    $cacheKey = "oas_data"
    $cached = Get-CachedData $cacheKey

    if ($cached) {
        return $cached
    }

    $oasPath = Join-Path $PSScriptRoot "..\registry\master\Master_OAS_OPERATIONS.csv"
    if (Test-Path $oasPath) {
        $data = Import-Csv $oasPath
        Set-CachedData $cacheKey $data
        return $data
    }

    return @()
}

function Clear-AllCache {
    Write-Host "Clearing all cache files..."
    Get-ChildItem $script:CacheDir -Filter "*.cache.json" | Remove-Item -Force
    Write-Host "Cache cleared."
}

# Export functions
Export-ModuleMember -Function Get-UniverseData, Get-TracesData, Get-OasData, Clear-AllCache
