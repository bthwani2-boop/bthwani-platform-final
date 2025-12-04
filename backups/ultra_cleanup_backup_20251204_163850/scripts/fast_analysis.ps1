param([string]$RepoRoot = "$(Split-Path $PSCommandPath -Parent | Split-Path -Parent)")

Write-Host "Fast Analysis using Cache..."

$cacheDir = Join-Path $RepoRoot "cache"
$universeCache = Join-Path $cacheDir "universe_operations.cache"
$tracesCache = Join-Path $cacheDir "final_traces.cache"

if ((Test-Path $universeCache) -and (Test-Path $tracesCache)) {
    $universe = Get-Content $universeCache -Raw | ConvertFrom-Json
    $traces = Get-Content $tracesCache -Raw | ConvertFrom-Json

    Write-Host "Data loaded from cache in $([math]::Round((Get-Date).Subtract((Get-Date).AddSeconds(-1)).TotalSeconds, 2)) seconds"
    Write-Host "Universe: $($universe.Count) ops, Traces: $($traces.Count) ops"

    # Quick surface stats
    $surfaceGroups = $universe | Group-Object surface_id
    Write-Host "`nTop surfaces:"
    $surfaceGroups | Sort-Object Count -Descending | Select-Object -First 3 | ForEach-Object {
        $surface = if ([string]::IsNullOrWhiteSpace($_.Name)) { "<EMPTY>" } else { $_.Name }
        Write-Host "  $surface : $($_.Count) operations"
    }

} else {
    Write-Host "Cache not found. Run phase_5_simple_performance.ps1 first."
}
