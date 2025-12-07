# Simple Cross-Layer Audit - نسخة مبسطة
param(
    [string]$RepoRoot = $PSScriptRoot + "\..\..\.."
)

$RepoRoot = (Resolve-Path $RepoRoot).Path
$ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports"
if (-not (Test-Path $ReportsDir)) {
    New-Item -ItemType Directory -Path $ReportsDir -Force | Out-Null
}

$logFile = Join-Path $ReportsDir "cross-layer-audit-log.txt"
$results = @{
    timestamp = (Get-Date).ToString("o")
    repoRoot = $RepoRoot
    phase1 = @{}
    phase2 = @{}
    phase3 = @{}
}

function Write-Log {
    param([string]$Message)
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    "$timestamp - $Message" | Out-File -FilePath $logFile -Append -Encoding UTF8
    Write-Host $Message
}

Write-Log "=== Cross-Layer Deep Audit Starting ==="
Write-Log "Repo Root: $RepoRoot"

# Phase 1: Discovery
Write-Log "Phase 1: Discovery & Indexing"

# 1.1 OpenAPI
Write-Log "  Scanning OpenAPI files..."
$openApiFiles = Get-ChildItem -Path $RepoRoot -Recurse -Include "*.yaml", "*.yml" -ErrorAction SilentlyContinue |
    Where-Object { 
        $_.FullName -match "(openapi|api|contract)" -and 
        $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" 
    }

$openApiCount = $openApiFiles.Count
Write-Log "    Found $openApiCount OpenAPI files"

$results.phase1.openapi = @{
    filesFound = $openApiCount
    files = $openApiFiles | ForEach-Object { $_.FullName.Replace($RepoRoot, "").TrimStart('\', '/') }
}

# 1.2 Backend Controllers
Write-Log "  Scanning Backend controllers..."
$controllerFiles = Get-ChildItem -Path (Join-Path $RepoRoot "services") -Recurse -Include "*.controller.ts" -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" }

$controllerCount = $controllerFiles.Count
Write-Log "    Found $controllerCount controller files"

$results.phase1.backend = @{
    controllersFound = $controllerCount
    controllers = $controllerFiles | ForEach-Object { $_.FullName.Replace($RepoRoot, "").TrimStart('\', '/') }
}

# 1.3 Frontend
Write-Log "  Scanning Frontend files..."
$frontendDirs = @(
    "apps/app-user",
    "apps/app-partner", 
    "apps/app-field",
    "apps/app-captain",
    "web/webapp",
    "web/website",
    "web/dashboards"
)

$frontendFiles = @()
foreach ($dir in $frontendDirs) {
    $fullPath = Join-Path $RepoRoot $dir
    if (Test-Path $fullPath) {
        $files = Get-ChildItem -Path $fullPath -Recurse -Include "*.ts", "*.tsx" -ErrorAction SilentlyContinue |
            Where-Object { $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" }
        $frontendFiles += $files
    }
}

$frontendCount = $frontendFiles.Count
Write-Log "    Found $frontendCount frontend files"

$results.phase1.frontend = @{
    filesFound = $frontendCount
    files = $frontendFiles | Select-Object -First 100 | ForEach-Object { $_.FullName.Replace($RepoRoot, "").TrimStart('\', '/') }
}

# 1.4 SSOT
Write-Log "  Scanning SSOT files..."
$traceabilityFiles = Get-ChildItem -Path (Join-Path $RepoRoot "TRACEABILITY") -Recurse -Include "*.json" -ErrorAction SilentlyContinue
$catalogFiles = Get-ChildItem -Path $RepoRoot -Recurse -Include "SCREENS_CATALOG.csv" -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" }
$masterFiles = Get-ChildItem -Path $RepoRoot -Recurse -Include "Master_*.yaml", "Master_*.json" -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -notmatch "(node_modules|dist|\.git|legacy|ToBeRemoved)" }

Write-Log "    Found $($traceabilityFiles.Count) TRACEABILITY files"
Write-Log "    Found $($catalogFiles.Count) SCREENS_CATALOG files"
Write-Log "    Found $($masterFiles.Count) Master files"

$results.phase1.ssot = @{
    traceabilityFiles = $traceabilityFiles.Count
    catalogFiles = $catalogFiles.Count
    masterFiles = $masterFiles.Count
}

# Save results
$resultsPath = Join-Path $ReportsDir "cross-layer-audit-simple.json"
$results | ConvertTo-Json -Depth 10 | Out-File -FilePath $resultsPath -Encoding UTF8

Write-Log ""
Write-Log "=== Audit Completed ==="
Write-Log "Results saved to: $resultsPath"
Write-Log "Log saved to: $logFile"

Write-Host ""
Write-Host "Summary:" -ForegroundColor Cyan
Write-Host "  OpenAPI files: $openApiCount" -ForegroundColor White
Write-Host "  Controllers: $controllerCount" -ForegroundColor White
Write-Host "  Frontend files: $frontendCount" -ForegroundColor White
Write-Host "  TRACEABILITY files: $($traceabilityFiles.Count)" -ForegroundColor White
Write-Host "  SCREENS_CATALOG files: $($catalogFiles.Count)" -ForegroundColor White
Write-Host "  Master files: $($masterFiles.Count)" -ForegroundColor White
Write-Host ""
Write-Host "Check reports in: $ReportsDir" -ForegroundColor Yellow
