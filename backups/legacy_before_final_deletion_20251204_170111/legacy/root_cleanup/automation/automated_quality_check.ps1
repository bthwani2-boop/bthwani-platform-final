param([string]$RepoRoot = "$(Split-Path $PSCommandPath -Parent | Split-Path -Parent)")

Write-Host "Automated Quality Assurance Check"
Write-Host "=================================="
Write-Host "Time: $(Get-Date)"
Write-Host ""

# Basic health checks
$universePath = Join-Path $RepoRoot "registry\master\Master_OPERATIONS_UNIVERSE.csv"
$tracesPath = Join-Path $RepoRoot "final_traces.json"

$checksPassed = 0
$warnings = 0
$checksFailed = 0

Write-Host "Checking critical files..."
if ((Test-Path $universePath) -and (Test-Path $tracesPath)) {
    Write-Host "âœ… Critical files exist"
    $checksPassed++
} else {
    Write-Host "âŒ Critical files missing"
    $checksFailed++
}

Write-Host "Checking cache system..."
$cacheDir = Join-Path $RepoRoot "cache"
if (Test-Path $cacheDir) {
    $cacheFiles = Get-ChildItem $cacheDir -Filter "*.cache"
    Write-Host "âœ… Cache system active ($($cacheFiles.Count) cache files)"
    $checksPassed++
} else {
    Write-Host "âš ï¸  Cache system not initialized"
    $warnings++
}

Write-Host ""
Write-Host "Quality Check Summary:"
Write-Host "======================"
Write-Host "âœ… Checks passed: $checksPassed"
Write-Host "âš ï¸  Warnings: $warnings"
Write-Host "âŒ Checks failed: $checksFailed"

$status = if ($checksFailed -eq 0) { "PASS" } else { "FAIL" }
Write-Host ""
Write-Host "Overall Status: $status"

exit $(if ($status -eq "PASS") { 0 } else { 1 })
