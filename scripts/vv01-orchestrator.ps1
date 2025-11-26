param(
    [ValidateSet("Scan", "Cleanup", "Guards", "All")]
    [string]$Mode = "All"
)

$ErrorActionPreference = "Stop"

# Helper: section header
function Write-Section {
    param(
        [string]$Title
    )
    Write-Host "------------------------------------------------------------"
    Write-Host $Title
    Write-Host "------------------------------------------------------------"
}

# حدد جذر المستودع (مجلد أعلى من scripts)
$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $repoRoot

Write-Host "============================================================"
Write-Host "  BThwani - vv01 Orchestrator (Scan / Cleanup / Guards)"
Write-Host "  RepoRoot: $repoRoot"
Write-Host "  Time    : $(Get-Date)"
Write-Host "============================================================"
Write-Host ""

# =========================
# SCAN
# =========================
if ($Mode -eq "Scan" -or $Mode -eq "All") {
    Write-Section "[SCAN] Global tools versions (node / pnpm)"
    node -v
    pnpm -v
    Write-Host "[OK] node & pnpm versions shown."
    Write-Host ""

    Write-Section "[SCAN] Repo health"
    if (Test-Path "$repoRoot\scripts\scan-repo-health.ps1") {
        & "$repoRoot\scripts\scan-repo-health.ps1"
    } else {
        Write-Host "scan-repo-health.ps1 not found; skipping." -ForegroundColor Yellow
    }
    Write-Host ""

    Write-Section "[SCAN] Legacy inventory"
    if (Test-Path "$repoRoot\scripts\scan-legacy-inventory.ps1") {
        Write-Section "[LEGACY] Scan legacy inventory"
        & "$repoRoot\scripts\scan-legacy-inventory.ps1"
    } else {
        Write-Host "scan-legacy-inventory.ps1 not found; skipping." -ForegroundColor Yellow
    }
    Write-Host ""
}

# =========================
# CLEANUP
# =========================
if ($Mode -eq "Cleanup" -or $Mode -eq "All") {
    Write-Section "[CLEANUP] Legacy dirs & accidental files"
    if (Test-Path "$repoRoot\scripts\cleanup-legacy-dirs.ps1") {
        & "$repoRoot\scripts\cleanup-legacy-dirs.ps1"
    } else {
        Write-Host "cleanup-legacy-dirs.ps1 not found; skipping." -ForegroundColor Yellow
    }

    if (Test-Path "$repoRoot\scripts\cleanup-accidental-files.ps1") {
        & "$repoRoot\scripts\cleanup-accidental-files.ps1"
    } else {
        Write-Host "cleanup-accidental-files.ps1 not found; skipping." -ForegroundColor Yellow
    }

    Write-Section "[CLEANUP] Master_OpenAPI & lock files"
    if (Test-Path "$repoRoot\scripts\cleanup-master-openapi.ps1") {
        & "$repoRoot\scripts\cleanup-master-openapi.ps1"
    } else {
        Write-Host "cleanup-master-openapi.ps1 not found; skipping." -ForegroundColor Yellow
    }

    if (Test-Path "$repoRoot\scripts\cleanup-pnpm-locks.ps1") {
        & "$repoRoot\scripts\cleanup-pnpm-locks.ps1"
    } else {
        Write-Host "cleanup-pnpm-locks.ps1 not found; skipping." -ForegroundColor Yellow
    }

    Write-Section "[CLEANUP] Archive obsolete reports"
    if (Test-Path "$repoRoot\scripts\archive-obsolete-reports.ps1") {
        & "$repoRoot\scripts\archive-obsolete-reports.ps1"
    } else {
        Write-Host "archive-obsolete-reports.ps1 not found; skipping." -ForegroundColor Yellow
    }

    Write-Section "[CLEANUP] vv01 repo cleanup bundle"
    if (Test-Path "$repoRoot\scripts\vv01-repo-cleanup.ps1") {
        & "$repoRoot\scripts\vv01-repo-cleanup.ps1"
    } else {
        Write-Host "vv01-repo-cleanup.ps1 not found; skipping." -ForegroundColor Yellow
    }

    Write-Host ""
}

# =========================
# GUARDS
# =========================
if ($Mode -eq "Guards" -or $Mode -eq "All") {
    Write-Section "[GUARDS] Baseline SSoT / versions / dashboards"
    if (Test-Path "$repoRoot\scripts\check-baseline-ssot.ps1") {
        & "$repoRoot\scripts\check-baseline-ssot.ps1"
    } else {
        Write-Host "check-baseline-ssot.ps1 not found; skipping." -ForegroundColor Yellow
    }

    if (Test-Path "$repoRoot\scripts\check-ssot-package-versions.ps1") {
        & "$repoRoot\scripts\check-ssot-package-versions.ps1"
    } else {
        Write-Host "check-ssot-package-versions.ps1 not found; skipping." -ForegroundColor Yellow
    }

    if (Test-Path "$repoRoot\scripts\check-versions.ps1") {
        & "$repoRoot\scripts\check-versions.ps1"
    } else {
        Write-Host "check-versions.ps1 not found; skipping." -ForegroundColor Yellow
    }

    Write-Section "[GUARDS] Lock files, legacy dirs, and main guards"
    if (Test-Path "$repoRoot\scripts\guard-lock-files.ps1") {
        & "$repoRoot\scripts\guard-lock-files.ps1"
    } else {
        Write-Host "guard-lock-files.ps1 not found; skipping." -ForegroundColor Yellow
    }

    if (Test-Path "$repoRoot\scripts\guard-legacy-dirs.ps1") {
        & "$repoRoot\scripts\guard-legacy-dirs.ps1"
    } else {
        Write-Host "guard-legacy-dirs.ps1 not found; skipping." -ForegroundColor Yellow
    }

    if (Test-Path "$repoRoot\scripts\check-all-guards.ps1") {
        & "$repoRoot\scripts\check-all-guards.ps1"
    } else {
        Write-Host "check-all-guards.ps1 not found; skipping." -ForegroundColor Yellow
    }

    Write-Host ""
}
if ($Mode -eq 'Struct' -or $Mode -eq 'All') {
  Write-Host "------------------------------------------------------------"
  Write-Host "[STRUCT] Run surfaces struct catalog"
  Write-Host "------------------------------------------------------------"
  & "$PSScriptRoot\vv01-struct-surfaces.ps1" -RepoRoot $RepoRoot
}


Write-Host "============================================================"
Write-Host "  vv01 Orchestrator finished. Mode: $Mode"
Write-Host "============================================================"
