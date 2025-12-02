param(
    [ValidateSet("analyze", "scan+analyze")]
    [string]$Mode = "scan+analyze"
)

# ============================================================
#  BThwani - OPS Coverage Review Orchestrator (Wave-1 / MN-01)
# ============================================================

$ErrorActionPreference = "Stop"

$RepoRoot   = (Resolve-Path "$PSScriptRoot\..").Path
$ScriptsDir = Join-Path $RepoRoot "scripts"
$ReportsDir = Join-Path $RepoRoot "reports\ops-full"

Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  BThwani - OPS Coverage Review (Wave-1 / MN-01)" -ForegroundColor Cyan
Write-Host "  RepoRoot : $RepoRoot"
Write-Host "  Mode     : $Mode"
Write-Host "  Time     : $(Get-Date)"
Write-Host "============================================================" -ForegroundColor Cyan

function Get-LatestCoverageMatrix {
    param(
        [string]$DirPath
    )
    $dir = Get-Item -LiteralPath $DirPath -ErrorAction Stop
    $files = Get-ChildItem -LiteralPath $dir.FullName -Filter "OPS_COVERAGE_MATRIX_OPS_FULL_*.csv" |
        Sort-Object LastWriteTime -Descending
    if (-not $files) {
        throw "No OPS_COVERAGE_MATRIX_OPS_FULL_*.csv found in $($dir.FullName)"
    }
    return $files[0]
}

function Invoke-OpsFullScan {
    $runOpsFullSuite = Join-Path $ScriptsDir "run-ops-full-suite.ps1"
    if (-not (Test-Path $runOpsFullSuite)) {
        throw "run-ops-full-suite.ps1 not found at $runOpsFullSuite"
    }

    Write-Host "------------------------------------------------------------" -ForegroundColor Yellow
    Write-Host "[STEP] Running run-ops-full-suite.ps1 -Mode scan" -ForegroundColor Yellow
    Write-Host "------------------------------------------------------------" -ForegroundColor Yellow

    Push-Location $RepoRoot
    try {
        powershell -ExecutionPolicy Bypass -File $runOpsFullSuite -Mode scan
    }
    finally {
        Pop-Location
    }
}

function Invoke-OpsExceptionsAnalyze {
    $pyScript = Join-Path $ScriptsDir "ops_full_analyze_exceptions.py"
    if (-not (Test-Path $pyScript)) {
        throw "Python script not found: $pyScript"
    }

    Write-Host "------------------------------------------------------------" -ForegroundColor Green
    Write-Host "[STEP] Locate latest OPS_COVERAGE_MATRIX..." -ForegroundColor Green
    Write-Host "------------------------------------------------------------" -ForegroundColor Green

    $latest = Get-LatestCoverageMatrix -DirPath $ReportsDir
    Write-Host ("Latest matrix: " + $latest.FullName) -ForegroundColor Green

    Write-Host "------------------------------------------------------------" -ForegroundColor Green
    Write-Host "[STEP] Run ops_full_analyze_exceptions.py" -ForegroundColor Green
    Write-Host "------------------------------------------------------------" -ForegroundColor Green

    Push-Location $RepoRoot
    try {
        python "$pyScript" 2>&1
    }
    finally {
        Pop-Location
    }
}

switch ($Mode) {
    "scan+analyze" {
        Invoke-OpsFullScan
        Invoke-OpsExceptionsAnalyze
    }
    "analyze" {
        Invoke-OpsExceptionsAnalyze
    }
}
