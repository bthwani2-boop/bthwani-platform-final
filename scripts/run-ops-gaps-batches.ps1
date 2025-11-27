param(
    [ValidateSet("Wave0","Wave1","Wave2","Wave3","Wave4","Wave5","All")]
    [string]$Wave = "Wave1"
)

$ErrorActionPreference = "Stop"

$RepoRoot   = (Resolve-Path "$PSScriptRoot\..").Path
$ReportsDir = Join-Path $RepoRoot "reports\ops-full"
$Workbench  = Join-Path $RepoRoot "scripts\run-ops-gap-workbench.ps1"

Write-Host "============================================================"
Write-Host "  BThwani - OPS Gaps Batch Runner (MN-01)"
Write-Host "  RepoRoot : $RepoRoot"
Write-Host "  Wave     : $Wave"
Write-Host "  Time     : $(Get-Date)"
Write-Host "============================================================"

if (-not (Test-Path $Workbench)) {
    throw "run-ops-gap-workbench.ps1 not found at: $Workbench"
}

function Invoke-GapExtract {
    param(
        [string]$ServiceCode,
        [string]$Bucket
    )

    if ([string]::IsNullOrWhiteSpace($ServiceCode) -or [string]::IsNullOrWhiteSpace($Bucket)) {
        return
    }

    Write-Host "------------------------------------------------------------"
    Write-Host ("[EXTRACT] Service='{0}' Bucket='{1}'" -f $ServiceCode, $Bucket)
    Write-Host "------------------------------------------------------------"

    try {
        & $Workbench -Mode extract -ServiceCode $ServiceCode -Bucket $Bucket
    }
    catch {
        Write-Warning ("[SKIP] Service='{0}' Bucket='{1}' error: {2}" -f $ServiceCode, $Bucket, $_.Exception.Message)
    }
}

$items = @()

switch ($Wave) {

    "Wave0" {
        Write-Host "[Wave0] Baseline only. Use run-ops-full-suite.ps1 + run-ops-coverage-review.ps1 + run-ops-gap-workbench.ps1 -Mode summary."
    }

    "Wave1" {
        # Core Apps + DSH + Ops Hub
        $items = @(
            @{ Service = "BThwani Platform - User App API";          Bucket = "E_MISSING_RUNTIME_VARS" },
            @{ Service = "BThwani Platform - Web App API";           Bucket = "E_MISSING_RUNTIME_VARS" },
            @{ Service = "BThwani Platform - Website API";           Bucket = "E_MISSING_RUNTIME_VARS" },
            @{ Service = "BThwani Platform - Captain App API";       Bucket = "E_MISSING_RUNTIME_VARS" },
            @{ Service = "BThwani Platform - Field Agent App API";   Bucket = "E_MISSING_RUNTIME_VARS" },
            @{ Service = "DSH";                                      Bucket = "B_UI_ONLY_NO_OAS" },
            @{ Service = "HUB_DASH_OPS_TRACEABILITY";                Bucket = "B_UI_ONLY_NO_OAS" }
        )
    }

    "Wave2" {
        # Partner Domain
        $items = @(
            @{ Service = "BThwani Platform - Partner App API";       Bucket = "E_MISSING_RUNTIME_VARS" },
            @{ Service = "BThwani Platform - Partner Portal API";    Bucket = "E_MISSING_RUNTIME_VARS" },
            @{ Service = "BThwani Platform - Partner Portal APIs";   Bucket = "A_OAS_ONLY_NO_UI" },
            @{ Service = "BThwani Platform - Partner Portal APIs";   Bucket = "E_MISSING_RUNTIME_VARS" },
            @{ Service = "DASH-SERVICES - Service Consoles API";     Bucket = "E_MISSING_RUNTIME_VARS" },
            @{ Service = "PARTNER";                                  Bucket = "B_UI_ONLY_NO_OAS" },
            @{ Service = "HUB_DASH_SERVICES_TRACEABILITY";           Bucket = "B_UI_ONLY_NO_OAS" }
        )
    }

    "Wave3" {
        # Dashboards & Analytics & Governance
        $items = @(
            @{ Service = "BThwani Platform - Business Intelligence Dashboard APIs"; Bucket = "E_MISSING_RUNTIME_VARS" },
            @{ Service = "BThwani Platform - Data & Analytics Dashboard APIs";      Bucket = "A_OAS_ONLY_NO_UI" },
            @{ Service = "BThwani Platform - Data & Analytics Dashboard APIs";      Bucket = "E_MISSING_RUNTIME_VARS" },
            @{ Service = "BThwani Platform - Fleet Dashboard APIs";                 Bucket = "E_MISSING_RUNTIME_VARS" },
            @{ Service = "BThwani Platform - HR Dashboard APIs";                    Bucket = "E_MISSING_RUNTIME_VARS" },
            @{ Service = "BThwani Platform - Marketing Dashboard API";              Bucket = "E_MISSING_RUNTIME_VARS" },
            @{ Service = "BThwani Platform - Support and CRM Dashboard APIs";       Bucket = "E_MISSING_RUNTIME_VARS" },
            @{ Service = "BThwani Platform - Technology & Experience APIs";         Bucket = "E_MISSING_RUNTIME_VARS" },
            @{ Service = "BThwani Platform - Governance & Platform Management APIs"; Bucket = "E_MISSING_RUNTIME_VARS" },
            @{ Service = "BThwani Platform - Operations Dashboard APIs";            Bucket = "E_MISSING_RUNTIME_VARS" },
            @{ Service = "BThwani Platform - Products & Catalog Dashboard APIs";    Bucket = "A_OAS_ONLY_NO_UI" },
            @{ Service = "BThwani Platform - Products & Catalog Dashboard APIs";    Bucket = "E_MISSING_RUNTIME_VARS" },
            @{ Service = "BThwani Platform - Complete Master Dashboard APIs";       Bucket = "A_OAS_ONLY_NO_UI" },
            @{ Service = "BThwani Platform - Complete Master Dashboard APIs";       Bucket = "E_MISSING_RUNTIME_VARS" },
            @{ Service = "BThwani Platform APIs";                                   Bucket = "A_OAS_ONLY_NO_UI" },
            @{ Service = "HUB_DASH_ADMIN_TRACEABILITY";                             Bucket = "B_UI_ONLY_NO_OAS" },
            @{ Service = "HUB_DASH_FINANCE_TRACEABILITY";                           Bucket = "B_UI_ONLY_NO_OAS" },
            @{ Service = "HUB_DASH_GOV_PLATFORM_TRACEABILITY";                      Bucket = "B_UI_ONLY_NO_OAS" }
        )
    }

    "Wave4" {
        # Backend Services
        $items = @(
            @{ Service = "FIN";      Bucket = "B_UI_ONLY_NO_OAS" },
            @{ Service = "WLT";      Bucket = "A_OAS_ONLY_NO_UI" },
            @{ Service = "AMN";      Bucket = "A_OAS_ONLY_NO_UI" },
            @{ Service = "AMN";      Bucket = "D_MISSING_SCREEN" },
            @{ Service = "ARB";      Bucket = "A_OAS_ONLY_NO_UI" },
            @{ Service = "ARB";      Bucket = "D_MISSING_SCREEN" },
            @{ Service = "ESF";      Bucket = "A_OAS_ONLY_NO_UI" },
            @{ Service = "MRF";      Bucket = "A_OAS_ONLY_NO_UI" },
            @{ Service = "KWD";      Bucket = "A_OAS_ONLY_NO_UI" },
            @{ Service = "KWD";      Bucket = "D_MISSING_SCREEN" },
            @{ Service = "KNZ";      Bucket = "A_OAS_ONLY_NO_UI" },
            @{ Service = "SND";      Bucket = "A_OAS_ONLY_NO_UI" },
            @{ Service = "SUPPORT";  Bucket = "A_OAS_ONLY_NO_UI" },
            @{ Service = "ASSETS";   Bucket = "B_UI_ONLY_NO_OAS" },
            @{ Service = "BI";       Bucket = "A_OAS_ONLY_NO_UI" },
            @{ Service = "NOTIF";    Bucket = "A_OAS_ONLY_NO_UI" },
            @{ Service = "PRIVACY";  Bucket = "A_OAS_ONLY_NO_UI" }
        )
    }

    "Wave5" {
        # UNKNOWN / Sweep
        $items = @(
            @{ Service = "UNKNOWN_SERVICE"; Bucket = "B_UI_ONLY_NO_OAS" },
            @{ Service = "UNKNOWN_SERVICE"; Bucket = "A_OAS_ONLY_NO_UI" },
            @{ Service = "UNKNOWN_SERVICE"; Bucket = "D_MISSING_SCREEN" }
        )
    }

    "All" {
        # Extract for all service_code + bucket pairs from latest summary
        $summaryPath = Get-ChildItem -LiteralPath $ReportsDir -Filter "OPS_EXCEPTIONS_SUMMARY_OPS_FULL_*.csv" |
            Sort-Object LastWriteTime -Descending |
            Select-Object -First 1

        if (-not $summaryPath) {
            throw "No OPS_EXCEPTIONS_SUMMARY_OPS_FULL_*.csv found in $ReportsDir"
        }

        Write-Host ("[All] Using summary file: {0}" -f $summaryPath.FullName)
        $rows = Import-Csv $summaryPath.FullName

        $items = @()
        foreach ($row in $rows) {
            $svc    = $row.service_code
            $bucket = $row.bucket
            if ([string]::IsNullOrWhiteSpace($svc) -or [string]::IsNullOrWhiteSpace($bucket)) { continue }
            $items += @{ Service = $svc; Bucket = $bucket }
        }
    }
}

if ($items -and $items.Count -gt 0) {
    foreach ($item in $items) {
        Invoke-GapExtract -ServiceCode $item.Service -Bucket $item.Bucket
    }
}
else {
    Write-Host ("No items configured for wave '{0}'." -f $Wave)
}
