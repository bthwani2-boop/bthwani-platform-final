param(
    [string]$RepoRoot = (Get-Location).Path
)

$ErrorActionPreference = "Stop"

$root = (Resolve-Path -LiteralPath $RepoRoot).ProviderPath
Set-Location $root

$moves = @(
    @{ Source = "scripts\bthwani-agent-git-orchestrator.ps1";   Target = "scripts\orchestrator\bthwani-agent-git-orchestrator.ps1" },
    @{ Source = "scripts\ops-coverage-orchestrator.ps1";        Target = "scripts\orchestrator\ops-coverage-orchestrator.ps1" },
    @{ Source = "scripts\repo-orchestrator-self-check.ps1";     Target = "scripts\orchestrator\repo-orchestrator-self-check.ps1" },
    @{ Source = "scripts\repo-orchestrator.ps1";                Target = "scripts\orchestrator\repo-orchestrator.ps1" },
    @{ Source = "scripts\run-repo-orchestrator.ps1";            Target = "scripts\orchestrator\run-repo-orchestrator.ps1" }
)

Write-Host "=== Moving orchestrator files into scripts/orchestrator ===" -ForegroundColor Cyan
Write-Host "RepoRoot: $root"
Write-Host ""

foreach ($m in $moves) {
    $src = Join-Path $root $m.Source
    $dst = Join-Path $root $m.Target

    if (-not (Test-Path $src)) {
        Write-Host "[SKIP] Source not found: $($m.Source)" -ForegroundColor Yellow
        continue
    }

    $dstDir = Split-Path -Parent $dst
    if (-not (Test-Path $dstDir)) {
        New-Item -ItemType Directory -Path $dstDir | Out-Null
    }

    if (Test-Path $dst) {
        Write-Host "[SKIP] Target already exists: $($m.Target)" -ForegroundColor Yellow
        continue
    }

    Write-Host "[MOVE] $($m.Source) -> $($m.Target)" -ForegroundColor Green
    Move-Item -LiteralPath $src -Destination $dst
}

Write-Host ""
Write-Host "Done. Review git status and run your validation script again." -ForegroundColor Cyan
