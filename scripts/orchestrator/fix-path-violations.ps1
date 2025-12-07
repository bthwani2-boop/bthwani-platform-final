# ======================================================
# Fix Orchestrator Path Violations
# ======================================================
# Moves registry files to registry/orchestrator/
# ======================================================

[CmdletBinding(SupportsShouldProcess)]
param(
    [Parameter(Mandatory = $false)]
    [switch]$DryRun
)

$ErrorActionPreference = "Stop"

Write-Host "`n=== Fix Orchestrator Path Violations ===" -ForegroundColor Cyan
Write-Host ""

$RepoRoot = $PWD
$RegistryRoot = Join-Path $RepoRoot "registry"
$TargetRoot = Join-Path $RegistryRoot "orchestrator"

# Ensure target directory exists
if (-not (Test-Path $TargetRoot)) {
    if ($DryRun) {
        Write-Host "[DRY] Would create: $TargetRoot" -ForegroundColor Yellow
    } else {
        New-Item -ItemType Directory -Path $TargetRoot -Force | Out-Null
        Write-Host "✅ Created: $TargetRoot" -ForegroundColor Green
    }
}

# Files and directories to move
$itemsToMove = @(
    @{ Source = "orchestrator-state.json"; Target = "orchestrator-state.json" }
    @{ Source = "orchestrator-heartbeat.json"; Target = "orchestrator-heartbeat.json" }
    @{ Source = "orchestrator-sessions"; Target = "sessions" }
    @{ Source = "orchestrator-reports"; Target = "reports" }
    @{ Source = "orchestrator-plans"; Target = "plans" }
    @{ Source = "orchestrator-logs"; Target = "logs" }
    @{ Source = "orchestrator-approvals"; Target = "approvals" }
    @{ Source = "orchestrator-audit"; Target = "audit" }
    @{ Source = "orchestrator-notifications"; Target = "notifications" }
    @{ Source = "orchestrator-cache"; Target = "cache" }
)

$moved = 0
$skipped = 0
$errors = 0

foreach ($item in $itemsToMove) {
    $sourcePath = Join-Path $RegistryRoot $item.Source
    $targetPath = Join-Path $TargetRoot $item.Target
    
    if (-not (Test-Path $sourcePath)) {
        Write-Host "[SKIP] Not found: $($item.Source)" -ForegroundColor Gray
        $skipped++
        continue
    }
    
    if (Test-Path $targetPath) {
        Write-Host "[SKIP] Already exists: $($item.Target)" -ForegroundColor Yellow
        $skipped++
        continue
    }
    
    try {
        if ($DryRun) {
            Write-Host "[DRY] Would move: $($item.Source) -> orchestrator/$($item.Target)" -ForegroundColor Yellow
        } else {
            if (Test-Path $sourcePath -PathType Container) {
                Move-Item -Path $sourcePath -Destination $targetPath -Force
                Write-Host "✅ Moved directory: $($item.Source) -> orchestrator/$($item.Target)" -ForegroundColor Green
            } else {
                Move-Item -Path $sourcePath -Destination $targetPath -Force
                Write-Host "✅ Moved file: $($item.Source) -> orchestrator/$($item.Target)" -ForegroundColor Green
            }
            $moved++
        }
    } catch {
        Write-Host "❌ Error moving $($item.Source): $_" -ForegroundColor Red
        $errors++
    }
}

Write-Host ""
Write-Host "=== Summary ===" -ForegroundColor Cyan
Write-Host "Moved: $moved" -ForegroundColor $(if ($moved -gt 0) { "Green" } else { "Gray" })
Write-Host "Skipped: $skipped" -ForegroundColor Gray
Write-Host "Errors: $errors" -ForegroundColor $(if ($errors -gt 0) { "Red" } else { "Gray" })

if ($DryRun) {
    Write-Host ""
    Write-Host "This was a DRY RUN. To actually move files, run without -DryRun" -ForegroundColor Yellow
} else {
    Write-Host ""
    Write-Host "⚠️ IMPORTANT: Update all code references to use new paths!" -ForegroundColor Yellow
    Write-Host "  - registry/orchestrator-state.json → registry/orchestrator/orchestrator-state.json" -ForegroundColor Gray
    Write-Host "  - registry/orchestrator-* → registry/orchestrator/*" -ForegroundColor Gray
}

