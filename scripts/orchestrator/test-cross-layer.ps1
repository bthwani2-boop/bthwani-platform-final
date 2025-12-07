#!/usr/bin/env pwsh
Write-Host "Test script starting..." -ForegroundColor Green

$RepoRoot = "C:\Users\b\Documents\GitHub\bthwani-platform"
Write-Host "Repo Root: $RepoRoot" -ForegroundColor Cyan

# Test if we can access files
$testFile = Join-Path $RepoRoot "package.json"
if (Test-Path $testFile) {
    Write-Host "✓ Can access repo files" -ForegroundColor Green
} else {
    Write-Host "✗ Cannot access repo files" -ForegroundColor Red
    exit 1
}

# Test if analysis script exists
$analysisScript = Join-Path $RepoRoot "scripts" "orchestrator" "analysis" "cross-layer-deep-audit.ps1"
if (Test-Path $analysisScript) {
    Write-Host "✓ Analysis script exists" -ForegroundColor Green
} else {
    Write-Host "✗ Analysis script not found: $analysisScript" -ForegroundColor Red
    exit 1
}

# Try to dot-source it
try {
    Write-Host "Loading analysis script..." -ForegroundColor Yellow
    . $analysisScript
    Write-Host "✓ Analysis script loaded" -ForegroundColor Green
} catch {
    Write-Host "✗ Failed to load analysis script: $_" -ForegroundColor Red
    exit 1
}

# Test if function exists
if (Get-Command Invoke-CrossLayerDeepAudit -ErrorAction SilentlyContinue) {
    Write-Host "✓ Function Invoke-CrossLayerDeepAudit exists" -ForegroundColor Green
} else {
    Write-Host "✗ Function Invoke-CrossLayerDeepAudit not found" -ForegroundColor Red
    exit 1
}

# Try to run a minimal version
Write-Host ""
Write-Host "Starting minimal audit test..." -ForegroundColor Yellow

# Import logging
$coreDir = Join-Path $RepoRoot "scripts" "orchestrator" "core"
if (Test-Path (Join-Path $coreDir "logging.ps1")) {
    . (Join-Path $coreDir "logging.ps1")
    Write-Host "✓ Logging functions loaded" -ForegroundColor Green
} else {
    function Write-Info { param([string]$Message) Write-Host "[INFO] $Message" -ForegroundColor Cyan }
    function Save-Json { param($Data, $Path) $Data | ConvertTo-Json -Depth 20 | Out-File -FilePath $Path -Encoding UTF8 }
    Write-Host "✓ Using fallback functions" -ForegroundColor Yellow
}

# Create reports directory
$reportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports"
if (-not (Test-Path $reportsDir)) {
    New-Item -ItemType Directory -Path $reportsDir -Force | Out-Null
}

Write-Host "Reports directory: $reportsDir" -ForegroundColor Cyan

# Try Phase 1 only
Write-Host ""
Write-Host "=== Phase 1: Discovery ===" -ForegroundColor Yellow

try {
    Write-Host "Testing OpenAPI Discovery..." -ForegroundColor Cyan
    $openApiResult = Invoke-OpenAPIDiscovery -RepoRoot $RepoRoot
    Write-Host "✓ OpenAPI Discovery completed" -ForegroundColor Green
    Write-Host "  Found $($openApiResult.filesFound) files, $($openApiResult.totalOperations) operations" -ForegroundColor White
} catch {
    Write-Host "✗ OpenAPI Discovery failed: $_" -ForegroundColor Red
    Write-Host "Stack: $($_.ScriptStackTrace)" -ForegroundColor Red
}

Write-Host ""
Write-Host "Test completed!" -ForegroundColor Green
