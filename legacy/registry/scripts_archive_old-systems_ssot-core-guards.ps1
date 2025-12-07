param(
    [string]$RepoRoot = "",
    [ValidateSet("UniverseGuard","RuntimeVarsGuard","ServicesClassification","All")]
    [string]$Task = "UniverseGuard"
)

$ErrorActionPreference = "Stop"

if (-not $RepoRoot -or $RepoRoot.Trim() -eq "") {
    $RepoRoot = (Get-Location).ProviderPath
}

Write-Host "============================================================"
Write-Host "  BThwani - Core SSOT Guards & Classification"
Write-Host "  RepoRoot : $RepoRoot"
Write-Host "  Task     : $Task"
Write-Host "  Time     : $(Get-Date)"
Write-Host "============================================================"

function Get-SSOTIndex {
    param([string]$RepoRoot)

    $indexPath = Join-Path $RepoRoot "registry\SSOT_INDEX.json"
    if (-not (Test-Path $indexPath)) {
        throw "SSOT index file not found at: $indexPath"
    }

    $json = Get-Content $indexPath -Raw | ConvertFrom-Json
    return $json
}

function Invoke-UniverseGuard {
    param([string]$RepoRoot)

    $universePath = Join-Path $RepoRoot "registry\master-ops\Master_OPERATIONS_UNIVERSE_normalized.csv"
    if (-not (Test-Path $universePath)) {
        throw "Universe file not found at: $universePath"
    }

    Write-Host "[UniverseGuard] Loading Universe from $universePath"

    $lines = Get-Content $universePath
    $dataLines = $lines | Where-Object { -not ($_ -match '^\s*#') -and $_.Trim() -ne "" }
    $csv = $dataLines | ConvertFrom-Csv

    $total  = $csv.Count
    $unique = ($csv | Select-Object -ExpandProperty op_uid -Unique).Count
    $conflicts = $csv | Where-Object { $_.conflict_resolved -ne "true" }

    $idx = Get-SSOTIndex -RepoRoot $RepoRoot

    $expectedUniverseTotal = $null
    try {
        $expectedUniverseTotal = $idx.ssot_current_locations.contracts_ssot.final_approval.total_universe_operations
    } catch {
        Write-Warning "[UniverseGuard] Could not read expected universe total from SSOT_INDEX.json"
    }

    Write-Host "[UniverseGuard] Total rows            : $total"
    Write-Host "[UniverseGuard] Unique op_uid         : $unique"
    if ($expectedUniverseTotal) {
        Write-Host "[UniverseGuard] Expected total (SSOT) : $expectedUniverseTotal"
    }

    $issues = @()

    if ($total -ne $unique) {
        $issues += "Duplicate op_uid detected (total $total vs unique $unique)."
        $dupGroups = $csv | Group-Object op_uid | Where-Object { $_.Count -gt 1 }
        foreach ($g in $dupGroups) {
            foreach ($row in $g.Group) {
                $issues += "DUPLICATE: op_uid=$($row.op_uid); service_code=$($row.service_code); http_method=$($row.http_method); path_or_route=$($row.path_or_route)"
            }
        }
    }

    if ($conflicts.Count -gt 0) {
        $issues += "Found $($conflicts.Count) rows with conflict_resolved <> 'true'."
    }

    if ($expectedUniverseTotal -and $total -ne $expectedUniverseTotal) {
        $issues += "Universe row count ($total) does not match SSOT_INDEX.final_approval.total_universe_operations ($expectedUniverseTotal)."
    }

    $reportDir = Join-Path $RepoRoot "traces"
    if (-not (Test-Path $reportDir)) {
        New-Item -ItemType Directory -Path $reportDir | Out-Null
    }

    $reportPath = Join-Path $reportDir ("universe_guard_report_{0:yyyyMMdd_HHmmss}.txt" -f (Get-Date))

    if ($issues.Count -eq 0) {
        $msg = "[UniverseGuard] PASS - No issues detected. Rows=$total, Unique op_uid=$unique."
        Write-Host $msg -ForegroundColor Green
        $msg | Out-File -FilePath $reportPath -Encoding UTF8
    } else {
        Write-Warning "[UniverseGuard] FOUND $($issues.Count) issue lines. See $reportPath."
        "Universe Guard Issues:" | Out-File -FilePath $reportPath -Encoding UTF8
        $issues | Out-File -FilePath $reportPath -Encoding UTF8 -Append
    }
}

function Invoke-RuntimeVarsGuard {
    param([string]$RepoRoot)

    $varsPath = Join-Path $RepoRoot "contracts\runtime\Master_RUNTIME_VARS_CATALOG.csv"
    if (-not (Test-Path $varsPath)) {
        throw "Runtime vars file not found at: $varsPath"
    }

    Write-Host "[RuntimeVarsGuard] Loading runtime vars from $varsPath"

    $lines = Get-Content $varsPath
    $dataLines = $lines | Where-Object { -not ($_ -match '^\s*#') -and $_.Trim() -ne "" }
    $csv = $dataLines | ConvertFrom-Csv

    if ($csv.Count -eq 0) {
        throw "[RuntimeVarsGuard] No data rows found after header."
    }

    $validStatuses = @("used_in_code","planned","deprecated")
    $badStatus = $csv | Where-Object { $validStatuses -notcontains $_.status }

    $total      = $csv.Count
    $uniqueKeys = ($csv | Select-Object -ExpandProperty key -Unique).Count
    $dupKeys    = $csv | Group-Object key | Where-Object { $_.Count -gt 1 }

    Write-Host "[RuntimeVarsGuard] Total vars  : $total"
    Write-Host "[RuntimeVarsGuard] Unique keys : $uniqueKeys"

    $reportDir = Join-Path $RepoRoot "traces"
    if (-not (Test-Path $reportDir)) {
        New-Item -ItemType Directory -Path $reportDir | Out-Null
    }

    $reportPath = Join-Path $reportDir ("runtime_vars_guard_report_{0:yyyyMMdd_HHmmss}.txt" -f (Get-Date))

    $issues = @()

    if ($dupKeys.Count -gt 0) {
        $issues += "Duplicate runtime var keys detected:"
        foreach ($g in $dupKeys) {
            foreach ($row in $g.Group) {
                $issues += "DUPLICATE: key=$($row.key); status=$($row.status); usage_context=$($row.usage_context)"
            }
        }
    }

    if ($badStatus.Count -gt 0) {
        $issues += "Invalid status values detected:"
        foreach ($row in $badStatus) {
            $issues += "BAD_STATUS: key=$($row.key); status=$($row.status); usage_context=$($row.usage_context)"
        }
    }

    if ($issues.Count -eq 0) {
        $msg = "[RuntimeVarsGuard] PASS - No issues detected. Vars=$total, Unique keys=$uniqueKeys."
        Write-Host $msg -ForegroundColor Green
        $msg | Out-File -FilePath $reportPath -Encoding UTF8
    } else {
        Write-Warning "[RuntimeVarsGuard] FOUND $($issues.Count) issue lines. See $reportPath."
        "Runtime Vars Guard Issues:" | Out-File -FilePath $reportPath -Encoding UTF8
        $issues | Out-File -FilePath $reportPath -Encoding UTF8 -Append
    }
}

function Invoke-ServicesClassificationReport {
    param([string]$RepoRoot)

    $servicesRoot = Join-Path $RepoRoot "services"
    if (-not (Test-Path $servicesRoot)) {
        throw "services directory not found at: $servicesRoot"
    }

    $classification = @(
        @{ code = "DSH"; type = "vertical";        role = "Delivery & Shopping vertical";                             dir = "srv-dsh" },
        @{ code = "AMN"; type = "vertical";        role = "Safe Taxi / Transport vertical";                           dir = "srv-amn" },
        @{ code = "KNZ"; type = "vertical";        role = "Marketplace vertical (KNZ)";                               dir = "srv-knz" },
        @{ code = "ESF"; type = "vertical";        role = "Blood / Emergency support vertical (ESF)";                 dir = "srv-esf" },
        @{ code = "MRF"; type = "vertical";        role = "Lost & Found vertical (MRF)";                              dir = "srv-mrf" },
        @{ code = "KWD"; type = "vertical";        role = "Jobs / KoWADER vertical (KWD)";                            dir = "srv-kwd" },
        @{ code = "SND"; type = "vertical";        role = "Specialized/support services vertical (SND)";              dir = "srv-snd" },
        @{ code = "ARB"; type = "vertical";        role = "Escrow / Booking vertical (ARB)";                          dir = "srv-arb" },

        @{ code = "WLT"; type = "horizontal-core"; role = "Wallet / Ledger core (platform-wide finance primitive)";  dir = "srv-wlt" },
        @{ code = "FIN"; type = "horizontal-core"; role = "Finance & settlements across all services";               dir = "srv-fin" },
        @{ code = "HR";  type = "horizontal-core"; role = "HRMS / Payroll / Attendance across the platform";         dir = "srv-hr" },

        @{ code = "ASSETS";       type = "infrastructure"; role = "Assets / media infrastructure";                    dir = "srv-assets" },
        @{ code = "CONTROLPLANE"; type = "infrastructure"; role = "Control plane / registry / orchestration";        dir = "srv-controlplane" },
        @{ code = "PARTNER";      type = "infrastructure"; role = "Partner service (B2B partners)";                   dir = "srv-partner" },
        @{ code = "SHARED";       type = "shared-lib";     role = "Shared components / cross-service logic";         dir = "srv-shared" }
    )

    $rows = @()

    foreach ($item in $classification) {
        $servicePath = Join-Path $servicesRoot $item.dir
        $exists = Test-Path $servicePath

        $rows += [PSCustomObject]@{
            service_code = $item.code
            kind         = $item.type
            role         = $item.role
            dir          = $item.dir
            path         = $servicePath
            exists       = $exists
        }
    }

    $reportDir = Join-Path $RepoRoot "traces"
    if (-not (Test-Path $reportDir)) {
        New-Item -ItemType Directory -Path $reportDir | Out-Null
    }

    $csvPath = Join-Path $reportDir ("services_classification_report_{0:yyyyMMdd_HHmmss}.csv" -f (Get-Date))
    $rows | Export-Csv -Path $csvPath -NoTypeInformation -Encoding UTF8

    Write-Host "[ServicesClassification] Report written to $csvPath" -ForegroundColor Green
    Write-Host ""
    Write-Host "Summary by kind:"
    $rows | Group-Object kind | ForEach-Object {
        Write-Host ("  {0} : {1} services" -f $_.Name, $_.Count)
    }
}

switch ($Task) {
    "UniverseGuard" {
        Invoke-UniverseGuard -RepoRoot $RepoRoot
    }
    "RuntimeVarsGuard" {
        Invoke-RuntimeVarsGuard -RepoRoot $RepoRoot
    }
    "ServicesClassification" {
        Invoke-ServicesClassificationReport -RepoRoot $RepoRoot
    }
    "All" {
        Invoke-UniverseGuard -RepoRoot $RepoRoot
        Invoke-RuntimeVarsGuard -RepoRoot $RepoRoot
        Invoke-ServicesClassificationReport -RepoRoot $RepoRoot
    }
}
