<#

.SYNOPSIS

  Run all checks related to the main dashboards (admin/ops/fin/hr/…).

.DESCRIPTION

  This script:

  - Verifies repo root.

  - Runs global guards (parity + UI tokens).

  - Ensures SCREENS_CATALOG.csv exists.

  - For each dashboard under "dashboards/dash-*":

      * Installs dependencies if needed.

      * Runs lint, type-check, and build.

  - Exits with code 0 if everything passes, 1 otherwise.

#>

param(

  # Repo root (auto-detected; override if needed)

  [string]$RepoRoot = $PSScriptRoot

)

$ErrorActionPreference = "Stop"

[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

# Try to normalize RepoRoot (if script is inside /scripts, go one level up)

if (-not (Test-Path (Join-Path $RepoRoot "package.json"))) {

  $possibleRoot = Join-Path $PSScriptRoot ".."

  if (Test-Path (Join-Path $possibleRoot "package.json")) {

    $RepoRoot = (Resolve-Path $possibleRoot).Path

  }

}

Write-Host "============================================================"

Write-Host "  BThwani - Main Dashboards Check Script"

Write-Host "  RepoRoot: $RepoRoot"

Write-Host "  Time    : $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"

Write-Host "============================================================"

Write-Host ""



if (-not (Test-Path (Join-Path $RepoRoot "package.json"))) {

  Write-Host "ERROR: package.json not found at '$RepoRoot'." -ForegroundColor Red

  exit 1

}

Set-Location $RepoRoot

# Collect failed steps for summary

$FailedSteps = New-Object System.Collections.Generic.List[string]

function Run-Step {

  param(

    [string]$Context,

    [string]$StepName,

    [scriptblock]$Action

  )



  Write-Host "------------------------------------------------------------"

  Write-Host "[$Context] $StepName"

  Write-Host "------------------------------------------------------------"



  & $Action

  $exitCode = $LASTEXITCODE



  if ($exitCode -ne 0) {

    $msg = "[$Context] $StepName FAILED (exit code = $exitCode)"

    Write-Host $msg -ForegroundColor Red

    $script:FailedSteps.Add($msg) | Out-Null

  } else {

    Write-Host "[$Context] $StepName OK" -ForegroundColor Green

  }

  Write-Host ""

}

# 1) Environment info

Run-Step -Context "GLOBAL" -StepName "Show Node & pnpm versions" -Action {

  node -v

  pnpm -v

}

# 2) Global parity check (includes dashboard routes)

Run-Step -Context "GLOBAL" -StepName "Routes parity guard (check:parity)" -Action {

  pnpm run check:parity

}

# 3) UI tokens guard (branding + DSYS)

Run-Step -Context "GLOBAL" -StepName "UI tokens guard (guards:ui-tokens)" -Action {

  pnpm run guards:ui-tokens

}

# 4) Screens catalog check

Run-Step -Context "GLOBAL" -StepName "Screens catalog presence (dashboards/screens/SCREENS_CATALOG.csv)" -Action {

  $screensPath = Join-Path $RepoRoot "dashboards/screens/SCREENS_CATALOG.csv"

  if (-not (Test-Path $screensPath)) {

    Write-Host "SCREENS_CATALOG.csv NOT FOUND at $screensPath" -ForegroundColor Red

    $global:LASTEXITCODE = 1

    return

  }

  $lines = Get-Content $screensPath

  if ($lines.Count -le 1) {

    Write-Host "SCREENS_CATALOG.csv exists but seems empty (no data rows)." -ForegroundColor Red

    $global:LASTEXITCODE = 1

    return

  }

  Write-Host "SCREENS_CATALOG.csv OK (rows including header: $($lines.Count))"

  $global:LASTEXITCODE = 0

  return

}

# 5) Dashboards (dash-admin, dash-ops, dash-fin, dash-hr, dash-mkt, dash-fleet, dash-partner, dash-sec, dash-ssot, dash-support, dash-bi, ...)

$dashRoot = Join-Path $RepoRoot "dashboards"

if (-not (Test-Path $dashRoot)) {

  Write-Host "WARNING: dashboards folder not found at '$dashRoot'. Skipping dashboard-specific checks." -ForegroundColor Yellow

} else {

  $dashApps = Get-ChildItem -Path $dashRoot -Directory -Filter "dash-*"

  if ($dashApps.Count -eq 0) {

    Write-Host "WARNING: No dash-* directories found under '$dashRoot'." -ForegroundColor Yellow

  } else {

    foreach ($dash in $dashApps) {

      $appName = $dash.Name

      $appPath = $dash.FullName

      Write-Host "============================================================"

      Write-Host " Dashboard: $appName"

      Write-Host " Path     : $appPath"

      Write-Host "============================================================"

      Write-Host ""

      Push-Location $appPath

      # Ensure package.json exists

      if (-not (Test-Path "package.json")) {

        Write-Host "WARNING: package.json not found in $appName. Skipping." -ForegroundColor Yellow

        Pop-Location

        continue

      }

      # Install dependencies if node_modules is missing

      Run-Step -Context $appName -StepName "Install dependencies (if needed)" -Action {

        if (-not (Test-Path "node_modules")) {

          Write-Host "node_modules not found, running 'pnpm install'..."

          pnpm install

        } else {

          Write-Host "node_modules already present. Skipping 'pnpm install'."

        }

      }

      # Lint

      Run-Step -Context $appName -StepName "Lint" -Action {

        pnpm lint

      }

      # Type-check (if script exists)

      Run-Step -Context $appName -StepName "Type-check" -Action {

        # Check if "type-check" script exists in package.json

        $pkgJson = Get-Content "package.json" -Raw | ConvertFrom-Json

        if ($pkgJson.scripts.PSObject.Properties.Name -contains "type-check") {

          pnpm run type-check

        } else {

          Write-Host "type-check script not defined. Skipping."

          exit 0

        }

      }

      # Build

      Run-Step -Context $appName -StepName "Build" -Action {

        pnpm build

      }

      Pop-Location

    }

  }

}

# Final summary

Write-Host "============================================================"

Write-Host " Main Dashboards Check - Summary"

Write-Host "============================================================"

if ($FailedSteps.Count -eq 0) {

  Write-Host "ALL CHECKS PASSED for main dashboards." -ForegroundColor Green

  exit 0

} else {

  Write-Host "Some checks FAILED:" -ForegroundColor Red

  foreach ($f in $FailedSteps) {

    Write-Host " - $f" -ForegroundColor Red

  }

  exit 1

}
