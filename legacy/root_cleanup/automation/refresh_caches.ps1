param([string]$RepoRoot = "$(Split-Path $PSCommandPath -Parent | Split-Path -Parent)")

Write-Host "Cache Refresh Automation"
Write-Host "========================"
Write-Host "Time: $(Get-Date)"

$cacheDir = Join-Path $RepoRoot "cache"
if (-not (Test-Path $cacheDir)) {
    New-Item -ItemType Directory -Path $cacheDir -Force | Out-Null
}

# Refresh Universe cache
$universePath = Join-Path $RepoRoot "registry\master\Master_OPERATIONS_UNIVERSE.csv"
$universeCachePath = Join-Path $cacheDir "universe_operations.cache"

if (Test-Path $universePath) {
    $universe = Import-Csv $universePath
    $universe | ConvertTo-Json -Depth 3 | Out-File $universeCachePath -Encoding UTF8
    Write-Host "âœ… Universe cache refreshed: $($universe.Count) operations"
}

# Refresh Traces cache
$tracesPath = Join-Path $RepoRoot "final_traces.json"
$tracesCachePath = Join-Path $cacheDir "final_traces.cache"

if (Test-Path $tracesPath) {
    $traces = Get-Content $tracesPath -Raw | ConvertFrom-Json
    $traces | ConvertTo-Json -Depth 3 | Out-File $tracesCachePath -Encoding UTF8
    Write-Host "âœ… Traces cache refreshed: $($traces.Count) operations"
}

Write-Host "Cache refresh completed!"
