param(
    [ValidateSet("plan", "dry-run", "delete")]
    [string]$Mode = "plan"
)

# ============================================================
#  BThwani - Master OPS Migration Orchestrator (MN-01)
#  Modes:
#    plan     : Build candidate list of legacy OPS/OAS files that can be removed
#    dry-run  : Show summary (count/size) of candidates in the plan file
#    delete   : Delete all files listed in the plan file (after manual review)
# ============================================================

$ErrorActionPreference = "Stop"

$RepoRoot   = (Resolve-Path "$PSScriptRoot\..").Path
$MasterDir  = Join-Path $RepoRoot "registry\master-ops"
$PlanPath   = Join-Path $MasterDir "MASTER_OPS_DELETE_CANDIDATES.txt"

Write-Host "============================================================"
Write-Host "  BThwani - Master OPS Migration"
Write-Host "  RepoRoot : $RepoRoot"
Write-Host "  MasterDir: $MasterDir"
Write-Host "  Mode     : $Mode"
Write-Host "  Time     : $(Get-Date)"
Write-Host "============================================================"

function Assert-MasterOpsExists {
    if (-not (Test-Path $MasterDir)) {
        throw "MasterDir not found: $MasterDir. Run sync-master-ops-registry.ps1 first."
    }

    $requiredFiles = @(
        "Master_OpenAPI.yaml",
        "Master_OAS_OPERATIONS.csv",
        "Master_SCREENS_CATALOG.csv",
        "Master_TRACEABILITY.csv",
        "Master_RUNTIME_VARS_CATALOG.csv"
    )

    foreach ($name in $requiredFiles) {
        $full = Join-Path $MasterDir $name
        if (-not (Test-Path $full)) {
            throw "Required master file missing: $full"
        }
    }
}

function Show-MasterOpsSummary {
    $inspectScript = Join-Path $RepoRoot "scripts\inspect-master-ops-registry.ps1"
    if (Test-Path $inspectScript) {
        Write-Host "------------------------------------------------------------"
        Write-Host "[STEP] Inspect Master OPS Registry (counts)"
        Write-Host "------------------------------------------------------------"
        powershell -ExecutionPolicy Bypass -File $inspectScript
    }
    else {
        Write-Host "inspect-master-ops-registry.ps1 not found. Skipping detailed summary." -ForegroundColor Yellow
    }
}

function Build-DeletePlan {
    Write-Host "------------------------------------------------------------"
    Write-Host "[STEP] Build delete candidates plan (PLAN mode)"
    Write-Host "------------------------------------------------------------"

    $candidates = New-Object System.Collections.Generic.List[string]

    # 1) OAS service-level YAMLs (exclude Master_OpenAPI)
    $oasRoot = Join-Path $RepoRoot "oas"
    if (Test-Path $oasRoot) {
        $oasFiles = Get-ChildItem -LiteralPath $oasRoot -Recurse -Include @("*.yaml","*.yml") |
            Where-Object {
                $_.FullName -notlike "*Master_OpenAPI.yaml" -and
                $_.FullName -notlike "*registry\master-ops*"
            }
        foreach ($f in $oasFiles) {
            $candidates.Add($f.FullName)
        }
    }

    # 2) ops-full reports (can be regenerated later from master)
    $opsReports = Join-Path $RepoRoot "reports\ops-full"
    if (Test-Path $opsReports) {
        $reportFiles = Get-ChildItem -LiteralPath $opsReports -Recurse -File
        foreach ($f in $reportFiles) {
            $candidates.Add($f.FullName)
        }
    }

    # 3) Dashboards traceability/screens CSVs (we now have union master copies)
    $dashRoot = Join-Path $RepoRoot "dashboards"
    if (Test-Path $dashRoot) {
        $dashFiles = Get-ChildItem -LiteralPath $dashRoot -Recurse -File |
            Where-Object {
                $_.Name -like "*TRACEABILITY*.csv" -or
                $_.Name -like "*SCREENS_CATALOG*.csv"
            }
        foreach ($f in $dashFiles) {
            $candidates.Add($f.FullName)
        }
    }

    # 4) Old runtime vars catalog files at repo level
    $runtimeRoot = Join-Path $RepoRoot "runtime"
    if (Test-Path $runtimeRoot) {
        $runtimeFiles = Get-ChildItem -LiteralPath $runtimeRoot -Recurse -File |
            Where-Object {
                $_.Name -like "RUNTIME_VARS_CATALOG*.csv" -or
                $_.Name -like "RUNTIME_VARS_CATALOG*.json"
            }
        foreach ($f in $runtimeFiles) {
            $candidates.Add($f.FullName)
        }
    }

    # Deduplicate + sort
    $unique = $candidates | Sort-Object -Unique

    if ($unique.Count -eq 0) {
        Write-Host "No delete candidates discovered. Plan file will not be created." -ForegroundColor Yellow
        return
    }

    # Write plan file
    $header = @(
        "# MASTER_OPS_DELETE_CANDIDATES",
        "# RepoRoot : $RepoRoot",
        "# Generated: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')",
        "# NOTE: Review this list manually BEFORE using Mode=delete.",
        ""
    )
    $header + $unique | Set-Content -Path $PlanPath -Encoding UTF8

    Write-Host ("  Candidates written to: " + $PlanPath)
    Write-Host ("  Total candidates     : " + $unique.Count)
}

function Show-DeletePlanSummary {
    if (-not (Test-Path $PlanPath)) {
        throw "Plan file not found: $PlanPath. Run Mode=plan first."
    }

    Write-Host "------------------------------------------------------------"
    Write-Host "[STEP] DRY-RUN summary for delete candidates"
    Write-Host "------------------------------------------------------------"

    $lines = Get-Content -Path $PlanPath -Encoding UTF8 | Where-Object {$_ -and ($_ -notmatch '^#')}
    if (-not $lines -or $lines.Count -eq 0) {
        Write-Host "Plan file has no candidate paths (non-comment lines)." -ForegroundColor Yellow
        return
    }

    $totalCount = 0
    $totalBytes = 0

    foreach ($path in $lines) {
        if (Test-Path $path) {
            $fi = Get-Item -LiteralPath $path -ErrorAction SilentlyContinue
            if ($fi -and -not $fi.PSIsContainer) {
                $totalCount++
                $totalBytes += $fi.Length
            }
        }
        else {
            Write-Host "[WARN] Path in plan does not exist on disk: $path" -ForegroundColor Yellow
        }
    }

    $totalMB = [math]::Round($totalBytes / 1MB, 2)

    Write-Host ("  Files in plan   : {0}" -f $totalCount)
    Write-Host ("  Total size (MB) : {0}" -f $totalMB)
    Write-Host ""
    Write-Host "Also review the plan file itself:"
    Write-Host "  $PlanPath"
}

function Apply-DeletePlan {
    if (-not (Test-Path $PlanPath)) {
        throw "Plan file not found: $PlanPath. Run Mode=plan first."
    }

    Write-Host "------------------------------------------------------------"
    Write-Host "[STEP] DELETE - Applying delete candidates from plan"
    Write-Host "------------------------------------------------------------"
    Write-Host "WARNING: This will DELETE all files listed in:"
    Write-Host "  $PlanPath"
    Write-Host ""
    $confirm = Read-Host "Type YES (in uppercase) to confirm delete"
    if ($confirm -ne "YES") {
        Write-Host "Delete cancelled. Nothing was removed." -ForegroundColor Yellow
        return
    }

    $lines = Get-Content -Path $PlanPath -Encoding UTF8 | Where-Object {$_ -and ($_ -notmatch '^#')}

    $deleted = 0
    $missing = 0

    foreach ($path in $lines) {
        if (Test-Path $path) {
            try {
                Remove-Item -LiteralPath $path -Force
                Write-Host ("[DEL] {0}" -f $path)
                $deleted++
            }
            catch {
                Write-Host ("[ERR] Failed to delete: {0} - {1}" -f $path, $_.Exception.Message) -ForegroundColor Red
            }
        }
        else {
            Write-Host ("[SKIP] Not found: {0}" -f $path)
            $missing++
        }
    }

    Write-Host "------------------------------------------------------------"
    Write-Host ("Deleted files : {0}" -f $deleted)
    Write-Host ("Missing files : {0}" -f $missing)
    Write-Host "------------------------------------------------------------"
}

# ================= MAIN FLOW ===============================

Assert-MasterOpsExists
Show-MasterOpsSummary

switch ($Mode) {
    "plan" {
        Build-DeletePlan
    }
    "dry-run" {
        Show-DeletePlanSummary
    }
    "delete" {
        Show-DeletePlanSummary
        Apply-DeletePlan
    }
}
