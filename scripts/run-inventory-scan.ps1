# ======================================================
# Run Complete Inventory Scan
# ======================================================

param(
    [switch]$Wait = $true
)

$ErrorActionPreference = "Continue"

Write-Host "=" -NoNewline -ForegroundColor Cyan
Write-Host ("=" * 59) -ForegroundColor Cyan
Write-Host "Complete Repository Inventory Generator" -ForegroundColor Cyan
Write-Host "=" -NoNewline -ForegroundColor Cyan
Write-Host ("=" * 59) -ForegroundColor Cyan
Write-Host ""

$scriptPath = Join-Path $PSScriptRoot "generate-repo-inventory-full.js"

if (-not (Test-Path $scriptPath)) {
    Write-Host "❌ Script not found: $scriptPath" -ForegroundColor Red
    exit 1
}

Write-Host "Starting complete disk scan..." -ForegroundColor Yellow
Write-Host "This may take several minutes for large repositories..." -ForegroundColor Yellow
Write-Host ""

$startTime = Get-Date

if ($Wait) {
    # Run synchronously and show output
    & node $scriptPath
    $exitCode = $LASTEXITCODE
} else {
    # Run in background
    $job = Start-Job -ScriptBlock {
        param($script)
        & node $script
    } -ArgumentList $scriptPath
    
    Write-Host "Scan started in background. Job ID: $($job.Id)" -ForegroundColor Green
    Write-Host "Check status with: Get-Job -Id $($job.Id)" -ForegroundColor Gray
    Write-Host "Get output with: Receive-Job -Id $($job.Id)" -ForegroundColor Gray
    return
}

$endTime = Get-Date
$duration = ($endTime - $startTime).TotalSeconds

Write-Host ""
Write-Host "=" -NoNewline -ForegroundColor Cyan
Write-Host ("=" * 59) -ForegroundColor Cyan

if ($exitCode -eq 0) {
    Write-Host "✅ Scan completed successfully!" -ForegroundColor Green
    Write-Host "Duration: $([math]::Round($duration, 1)) seconds" -ForegroundColor Cyan
    
    # Check result
    $inventoryPath = Join-Path (Split-Path $PSScriptRoot -Parent) "registry\REPO_FILE_INVENTORY.json"
    if (Test-Path $inventoryPath) {
        $content = Get-Content $inventoryPath -Raw | ConvertFrom-Json
        Write-Host ""
        Write-Host "Inventory Statistics:" -ForegroundColor Cyan
        Write-Host "  Version: $($content.metadata.version)"
        Write-Host "  Scan type: $($content.metadata.scanType)"
        Write-Host "  Total files: $($content.metadata.totalFiles)"
        Write-Host "  Total directories: $($content.metadata.totalDirectories)"
        if ($content.metadata.statistics) {
            Write-Host "  Git tracked: $($content.metadata.statistics.gitTracked)"
            Write-Host "  Git ignored: $($content.metadata.statistics.gitIgnored)"
            Write-Host "  Untracked: $($content.metadata.statistics.untracked)"
        }
    }
} else {
    Write-Host "❌ Scan failed with exit code: $exitCode" -ForegroundColor Red
}

Write-Host "=" -NoNewline -ForegroundColor Cyan
Write-Host ("=" * 59) -ForegroundColor Cyan
