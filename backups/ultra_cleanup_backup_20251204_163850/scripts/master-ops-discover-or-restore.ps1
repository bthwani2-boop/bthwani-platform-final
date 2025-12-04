param(
    [string]$RepoRoot = ""
)

$ErrorActionPreference = "Stop"

if (-not $RepoRoot -or $RepoRoot.Trim() -eq "") {
    $RepoRoot = (Get-Location).ProviderPath
}

Write-Host "============================================================"
Write-Host "BThwani - Master OPERATIONS Discovery & Restore"
Write-Host ("RepoRoot: {0}" -f $RepoRoot)
Write-Host ("Time    : {0}" -f (Get-Date))
Write-Host "============================================================"

# 0) Define target path
$targetDir  = Join-Path $RepoRoot "registry/master"
$targetFile = Join-Path $targetDir "Master_OPERATIONS_UNIVERSE_normalized.csv"

if (-not (Test-Path $targetDir)) {
    Write-Host ("Creating directory: {0}" -f $targetDir)
    New-Item -ItemType Directory -Path $targetDir | Out-Null
}

# 1) If file already exists, just report and exit
if (Test-Path $targetFile) {
    Write-Host ("OK - Target file already exists: {0}" -f $targetFile) -ForegroundColor Green
    Write-Host "No further action required."
    return
}

Write-Host ""
Write-Host "Target file is missing:"
Write-Host (" -> {0}" -f $targetFile) -ForegroundColor Yellow

# 2) Search for candidate OPERATIONS CSV files in repo
Write-Host ""
Write-Host "Searching for candidate OPERATIONS CSV files in repo..."

$candidates = Get-ChildItem -Recurse -Path $RepoRoot -Include *OPERATIONS*.csv -File -ErrorAction SilentlyContinue

if (-not $candidates -or $candidates.Count -eq 0) {
    Write-Host "No *OPERATIONS*.csv files found anywhere in the repo." -ForegroundColor Red
    Write-Host ""
    Write-Host "Next step (manual decision):"
    Write-Host " - We will need to REBUILD Master_OPERATIONS_UNIVERSE_normalized.csv from Master_OpenAPI and/or code."
    Write-Host " - After that, re-run master-universe-deep-check.ps1."
    return
}

Write-Host ("Found {0} candidate file(s):" -f $candidates.Count) -ForegroundColor Yellow
$index = 0
foreach ($c in $candidates) {
    $index++
    Write-Host ("[{0}] Name={1}  Path={2}" -f $index, $c.Name, $c.FullName)
}

# 3) Try to detect exact-name candidate in another location
$exactNameCandidates = $candidates | Where-Object { $_.Name -eq "Master_OPERATIONS_UNIVERSE_normalized.csv" }

if ($exactNameCandidates -and $exactNameCandidates.Count -gt 0) {
    Write-Host ""
    Write-Host ("Found {0} candidate(s) with exact name 'Master_OPERATIONS_UNIVERSE_normalized.csv':" -f $exactNameCandidates.Count) -ForegroundColor Cyan
    $i = 0
    foreach ($c in $exactNameCandidates) {
        $i++
        Write-Host ("  ({0}) {1}" -f $i, $c.FullName)
    }

    if ($exactNameCandidates.Count -eq 1) {
        $source = $exactNameCandidates[0].FullName
        Write-Host ""
        Write-Host ("Auto-restore: copying from {0}" -f $source) -ForegroundColor Green
        Copy-Item -Path $source -Destination $targetFile -Force
        Write-Host ("RESTORED - Target file created: {0}" -f $targetFile) -ForegroundColor Green
        return
    }
    else {
        Write-Host ""
        Write-Host "Multiple exact-name candidates found. No auto-restore performed." -ForegroundColor Yellow
        Write-Host "Please inspect the list above and decide which one is the canonical source."
        return
    }
}
else {
    Write-Host ""
    Write-Host "No file with exact name 'Master_OPERATIONS_UNIVERSE_normalized.csv' found." -ForegroundColor Yellow
    Write-Host "Candidates above may be partial or old slices for specific services."
    Write-Host ""
    Write-Host "Next step (manual decision):"
    Write-Host " - Choose the correct source file (if any) to become the new Master_OPERATIONS_UNIVERSE_normalized.csv"
    Write-Host " - Or proceed to rebuild it from Master_OpenAPI and code (we will prepare a separate script)."
    return
}
