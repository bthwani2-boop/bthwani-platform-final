param(
    [string]$RepoRoot = "",
    [ValidateSet("RootStructure","SSOTFiles","MasterCounts","ScreensIntegrity","TraceabilityIntegrity","GuardsProxy","All")]
    [string]$Task = "All"
)

$ErrorActionPreference = "Stop"

if (-not $RepoRoot -or $RepoRoot.Trim() -eq "") {
    $RepoRoot = (Get-Location).ProviderPath
}

$tracesDir = Join-Path $RepoRoot "traces"
if (-not (Test-Path $tracesDir)) {
    New-Item -ItemType Directory -Path $tracesDir | Out-Null
}
$reportPath = Join-Path $tracesDir ("deep_ssot_full_audit_{0:yyyyMMdd_HHmmss}.txt" -f (Get-Date))

function Write-Section {
    param(
        [string]$Title
    )
    $line = ("==================== {0} ====================" -f $Title)
    Write-Host ""
    Write-Host $line -ForegroundColor Cyan
    $line | Out-File -FilePath $reportPath -Encoding UTF8 -Append
}

function Write-Log {
    param(
        [string]$Message,
        [string]$Level = "INFO"
    )
    $prefix = "[{0}] {1}" -f $Level.ToUpper(), $Message
    switch ($Level.ToUpper()) {
        "WARN" { Write-Warning $Message }
        "ERROR" { Write-Host $Message -ForegroundColor Red }
        "OK" { Write-Host $Message -ForegroundColor Green }
        default { Write-Host $Message }
    }
    $prefix | Out-File -FilePath $reportPath -Encoding UTF8 -Append
}

function Get-SSOTIndex {
    param([string]$RepoRoot)

    $indexPath = Join-Path $RepoRoot "registry\SSOT_INDEX.json"
    if (-not (Test-Path $indexPath)) {
        Write-Log "SSOT_INDEX.json not found at $indexPath" "ERROR"
        return $null
    }

    try {
        $json = Get-Content $indexPath -Raw | ConvertFrom-Json
        Write-Log "Loaded SSOT_INDEX.json" "OK"
        return $json
    } catch {
        Write-Log "Failed to parse SSOT_INDEX.json: $($_.Exception.Message)" "ERROR"
        return $null
    }
}

function Test-RootStructure {
    param([string]$RepoRoot)

    Write-Section "Root Structure"

    $expectedDirs = @(
        "apps",
        "web",
        "services",
        "registry",
        "contracts",
        "scripts",
        "TRACEABILITY",
        "config",
        "ci",
        "tools",
        "security",
        "snapshots",
        "legacy",
        "backups"
    )

    foreach ($d in $expectedDirs) {
        $p = Join-Path $RepoRoot $d
        if (Test-Path $p) {
            Write-Log "OK - Directory exists: $d" "OK"
        } else {
            Write-Log "MISSING - Directory not found: $d" "WARN"
        }
    }

    $structPath = Join-Path $RepoRoot "config\STRUCT_REPO_TREE_TARGET.json"
    if (Test-Path $structPath) {
        Write-Log "STRUCT_REPO_TREE_TARGET.json exists at config/STRUCT_REPO_TREE_TARGET.json" "OK"
    } else {
        Write-Log "STRUCT_REPO_TREE_TARGET.json missing at config/STRUCT_REPO_TREE_TARGET.json" "WARN"
    }
}

function Test-SSOTFiles {
    param([string]$RepoRoot)

    Write-Section "SSOT Files Existence"

    $paths = @(
        "contracts\master\Master_OpenAPI.yaml",
        "contracts\ui\Master_SCREENS_CATALOG.csv",
        "contracts\trace\Master_TRACEABILITY.csv",
        "contracts\runtime\Master_RUNTIME_VARS_CATALOG.csv",
        "contracts\runtime\Master_RUNTIME_VARS_CATALOG.json",
        "registry\master-ops\Master_OPERATIONS_UNIVERSE_normalized.csv",
        "registry\SSOT_INDEX.json"
    )

    foreach ($rel in $paths) {
        $full = Join-Path $RepoRoot $rel
        if (Test-Path $full) {
            Write-Log "OK - Found $rel" "OK"
        } else {
            Write-Log "MISSING - Not found: $rel" "WARN"
        }
    }
}

function Test-MasterCounts {
    param([string]$RepoRoot)

    Write-Section "Master Counts & SSOT_INDEX Comparison"

    $idx = Get-SSOTIndex -RepoRoot $RepoRoot

    # 1) OpenAPI operations (تقريبية عبر عدد أسطر operationId)
    $oasPath = Join-Path $RepoRoot "contracts\master\Master_OpenAPI.yaml"
    $oasCount = $null
    if (Test-Path $oasPath) {
        $lines = Get-Content $oasPath
        $oasCount = ($lines | Where-Object { $_ -match '^\s*operationId\s*:' }).Count
        Write-Log "Master_OpenAPI.yaml operationId line count (approx operations) = $oasCount" "INFO"
    } else {
        Write-Log "Master_OpenAPI.yaml not found at contracts/master/Master_OpenAPI.yaml" "WARN"
    }

    # 2) Universe rows
    $universePath = Join-Path $RepoRoot "registry\master-ops\Master_OPERATIONS_UNIVERSE_normalized.csv"
    $universeCount = $null
    if (Test-Path $universePath) {
        $lines = Get-Content $universePath
        $dataLines = $lines | Where-Object { -not ($_ -match '^\s*#') -and $_.Trim() -ne "" }
        $csv = $dataLines | ConvertFrom-Csv
        $universeCount = $csv.Count
        Write-Log "Universe normalized rows (Master_OPERATIONS_UNIVERSE_normalized) = $universeCount" "INFO"
    } else {
        Write-Log "Universe CSV not found at registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv" "WARN"
    }

    # 3) Screens count
    $screensPath = Join-Path $RepoRoot "contracts\ui\Master_SCREENS_CATALOG.csv"
    $screensCount = $null
    if (Test-Path $screensPath) {
        $lines = Get-Content $screensPath
        $dataLines = $lines | Where-Object { -not ($_ -match '^\s*#') -and $_.Trim() -ne "" }
        $csv = $dataLines | ConvertFrom-Csv
        $screensCount = $csv.Count
        Write-Log "Screens rows (Master_SCREENS_CATALOG) = $screensCount" "INFO"
    } else {
        Write-Log "Master_SCREENS_CATALOG.csv not found" "WARN"
    }

    # 4) Traceability count
    $tracePath = Join-Path $RepoRoot "contracts\trace\Master_TRACEABILITY.csv"
    $traceCount = $null
    if (Test-Path $tracePath) {
        $lines = Get-Content $tracePath
        $dataLines = $lines | Where-Object { -not ($_ -match '^\s*#') -and $_.Trim() -ne "" }
        $csv = $dataLines | ConvertFrom-Csv
        $traceCount = $csv.Count
        Write-Log "Traceability rows (Master_TRACEABILITY) = $traceCount" "INFO"
    } else {
        Write-Log "Master_TRACEABILITY.csv not found" "WARN"
    }

    if ($idx -ne $null) {
        try {
            $totalOpsExpected      = $idx.ssot_current_locations.contracts_ssot.final_approval.total_operations
            $totalUniverseExpected = $idx.ssot_current_locations.contracts_ssot.final_approval.total_universe_operations
            $totalScreensExpected  = $idx.ssot_current_locations.contracts_ssot.final_approval.total_screens
            $totalTraceExpected    = $idx.ssot_current_locations.contracts_ssot.final_approval.total_traceability_records
        } catch {
            Write-Log "Could not read some final_approval totals from SSOT_INDEX.json: $($_.Exception.Message)" "WARN"
        }

        if ($oasCount -ne $null -and $totalOpsExpected) {
            if ($oasCount -eq $totalOpsExpected) {
                Write-Log "OpenAPI operations count matches SSOT_INDEX ($oasCount)" "OK"
            } else {
                Write-Log "OpenAPI operations count mismatch: file=$oasCount vs SSOT_INDEX=$totalOpsExpected" "WARN"
            }
        }

        if ($universeCount -ne $null -and $totalUniverseExpected) {
            if ($universeCount -eq $totalUniverseExpected) {
                Write-Log "Universe row count matches SSOT_INDEX ($universeCount)" "OK"
            } else {
                Write-Log "Universe row count mismatch: file=$universeCount vs SSOT_INDEX=$totalUniverseExpected" "WARN"
            }
        }

        if ($screensCount -ne $null -and $totalScreensExpected) {
            if ($screensCount -eq $totalScreensExpected) {
                Write-Log "Screens rows count matches SSOT_INDEX ($screensCount)" "OK"
            } else {
                Write-Log "Screens rows count mismatch: file=$screensCount vs SSOT_INDEX=$totalScreensExpected" "WARN"
            }
        }

        if ($traceCount -ne $null -and $totalTraceExpected) {
            if ($traceCount -eq $totalTraceExpected) {
                Write-Log "Traceability rows count matches SSOT_INDEX ($traceCount)" "OK"
            } else {
                Write-Log "Traceability rows count mismatch: file=$traceCount vs SSOT_INDEX=$totalTraceExpected" "WARN"
            }
        }
    } else {
        Write-Log "SSOT_INDEX.json not loaded; skipping comparison with SSOT metadata." "WARN"
    }
}

function Test-ScreensIntegrity {
    param([string]$RepoRoot)

    Write-Section "Master_SCREENS_CATALOG Integrity"

    $screensPath = Join-Path $RepoRoot "contracts\ui\Master_SCREENS_CATALOG.csv"
    if (-not (Test-Path $screensPath)) {
        Write-Log "Master_SCREENS_CATALOG.csv not found" "WARN"
        return
    }

    $lines = Get-Content $screensPath
    $dataLines = $lines | Where-Object { -not ($_ -match '^\s*#') -and $_.Trim() -ne "" }
    $csv = $dataLines | ConvertFrom-Csv

    $total = $csv.Count
    Write-Log "Total non-comment rows in Master_SCREENS_CATALOG = $total" "INFO"

    if ($total -eq 0) {
        Write-Log "No data rows found in Master_SCREENS_CATALOG after skipping comments." "WARN"
        return
    }

    if (-not ($csv | Get-Member -Name "ScreenId" -MemberType NoteProperty)) {
        Write-Log "Column 'ScreenId' not found in Master_SCREENS_CATALOG header." "ERROR"
        return
    }

    $emptyScreenId = $csv | Where-Object { -not $_.ScreenId -or $_.ScreenId.Trim() -eq "" }
    if ($emptyScreenId.Count -gt 0) {
        Write-Log "Found $($emptyScreenId.Count) rows with empty ScreenId." "WARN"
    } else {
        Write-Log "No empty ScreenId values detected." "OK"
    }

    $dupGroups = $csv | Group-Object ScreenId | Where-Object { $_.Name -and $_.Count -gt 1 }
    if ($dupGroups.Count -gt 0) {
        Write-Log "Duplicate ScreenId values detected (possibly due to HUB-level duplication):" "WARN"
        foreach ($g in $dupGroups) {
            Write-Log ("  ScreenId={0} has {1} rows" -f $g.Name, $g.Count) "WARN"
        }
    } else {
        Write-Log "No duplicate ScreenId detected." "OK"
    }
}

function Test-TraceabilityIntegrity {
    param([string]$RepoRoot)

    Write-Section "Master_TRACEABILITY Integrity"

    $tracePath = Join-Path $RepoRoot "contracts\trace\Master_TRACEABILITY.csv"
    if (-not (Test-Path $tracePath)) {
        Write-Log "Master_TRACEABILITY.csv not found" "WARN"
        return
    }

    $lines = Get-Content $tracePath
    $dataLines = $lines | Where-Object { -not ($_ -match '^\s*#') -and $_.Trim() -ne "" }
    $csv = $dataLines | ConvertFrom-Csv

    $total = $csv.Count
    Write-Log "Total non-comment rows in Master_TRACEABILITY = $total" "INFO"

    if ($total -eq 0) {
        Write-Log "No data rows found in Master_TRACEABILITY after skipping comments." "WARN"
        return
    }

    $requiredCols = @("SourceFile","Surface","ScreenId","OperationId","Method","Path")
    foreach ($c in $requiredCols) {
        if (-not ($csv | Get-Member -Name $c -MemberType NoteProperty)) {
            Write-Log "Required column '$c' not found in Master_TRACEABILITY." "ERROR"
        }
    }

    $emptyOp = $csv | Where-Object { -not $_.OperationId -or $_.OperationId.Trim() -eq "" }
    if ($emptyOp.Count -gt 0) {
        Write-Log "Found $($emptyOp.Count) rows with empty OperationId." "WARN"
    } else {
        Write-Log "No empty OperationId values detected." "OK"
    }

    $emptyScreen = $csv | Where-Object { -not $_.ScreenId -or $_.ScreenId.Trim() -eq "" }
    if ($emptyScreen.Count -gt 0) {
        Write-Log "Found $($emptyScreen.Count) rows with empty ScreenId (may be backend-only operations)." "INFO"
    }

    # Duplicate combo (OperationId + ScreenId + Surface)
    $dupCombo = $csv | Group-Object @{Expression={ "$($_.OperationId)|$($_.ScreenId)|$($_.Surface)" }} | Where-Object { $_.Name -and $_.Count -gt 1 }
    if ($dupCombo.Count -gt 0) {
        Write-Log "Duplicate OperationId+ScreenId+Surface combinations detected (may be expected for HUBs, but needs review):" "WARN"
        foreach ($g in $dupCombo | Select-Object -First 20) {
            Write-Log ("  Combo={0} has {1} rows" -f $g.Name, $g.Count) "WARN"
        }
        if ($dupCombo.Count -gt 20) {
            Write-Log ("  ... and {0} more duplicated combos." -f ($dupCombo.Count - 20)) "WARN"
        }
    } else {
        Write-Log "No duplicate (OperationId+ScreenId+Surface) combos detected." "OK"
    }
}

function Invoke-GuardsProxy {
    param([string]$RepoRoot)

    Write-Section "Guards Proxy (UniverseGuard, RuntimeVarsGuard, ServicesClassification)"

    $guardsScript = Join-Path $RepoRoot "scripts\ssot-core-guards.ps1"
    if (-not (Test-Path $guardsScript)) {
        Write-Log "ssot-core-guards.ps1 not found at scripts/ssot-core-guards.ps1. Skipping guards proxy." "WARN"
        return
    }

    Write-Log "Running UniverseGuard from ssot-core-guards.ps1" "INFO"
    & $guardsScript -RepoRoot $RepoRoot -Task UniverseGuard

    Write-Log "Running RuntimeVarsGuard from ssot-core-guards.ps1" "INFO"
    & $guardsScript -RepoRoot $RepoRoot -Task RuntimeVarsGuard

    Write-Log "Running ServicesClassification from ssot-core-guards.ps1" "INFO"
    & $guardsScript -RepoRoot $RepoRoot -Task ServicesClassification
}

Write-Host "============================================================"
Write-Host "  BThwani - Deep SSOT & Repo Full Audit"
Write-Host "  RepoRoot : $RepoRoot"
Write-Host "  Task     : $Task"
Write-Host "  Report   : $reportPath"
Write-Host "  Time     : $(Get-Date)"
Write-Host "============================================================"
"Deep SSOT & Repo Full Audit started at $(Get-Date)" | Out-File -FilePath $reportPath -Encoding UTF8

switch ($Task) {
    "RootStructure" {
        Test-RootStructure -RepoRoot $RepoRoot
    }
    "SSOTFiles" {
        Test-SSOTFiles -RepoRoot $RepoRoot
    }
    "MasterCounts" {
        Test-MasterCounts -RepoRoot $RepoRoot
    }
    "ScreensIntegrity" {
        Test-ScreensIntegrity -RepoRoot $RepoRoot
    }
    "TraceabilityIntegrity" {
        Test-TraceabilityIntegrity -RepoRoot $RepoRoot
    }
    "GuardsProxy" {
        Invoke-GuardsProxy -RepoRoot $RepoRoot
    }
    "All" {
        Test-RootStructure         -RepoRoot $RepoRoot
        Test-SSOTFiles             -RepoRoot $RepoRoot
        Test-MasterCounts          -RepoRoot $RepoRoot
        Test-ScreensIntegrity      -RepoRoot $RepoRoot
        Test-TraceabilityIntegrity -RepoRoot $RepoRoot
        Invoke-GuardsProxy         -RepoRoot $RepoRoot
    }
}

Write-Host ""
Write-Host "Deep audit finished. See report file:" -ForegroundColor Green
Write-Host "  $reportPath"
"Deep SSOT & Repo Full Audit finished at $(Get-Date)" | Out-File -FilePath $reportPath -Encoding UTF8 -Append
