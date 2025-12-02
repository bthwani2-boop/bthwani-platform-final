[CmdletBinding()]
param(
    [string]$RepoRoot = (Get-Location).Path
)

$ErrorActionPreference = "Stop"

Write-Host "============================================================"
Write-Host "  BThwani - Deep SSOT Gaps Analysis"
Write-Host "  RepoRoot: $RepoRoot"
Write-Host "  Time    : $(Get-Date)"
Write-Host "============================================================"

$gapsDir = Join-Path $RepoRoot "reports\\gaps"
if (-not (Test-Path $gapsDir)) {
    Write-Error "Gaps directory not found: $gapsDir. Run check-ssot-gaps-full.ps1 first."
    return
}

$svcGapsPath    = Join-Path $gapsDir "service_code_gaps.csv"
$parityUniPath  = Join-Path $gapsDir "parity_universe_only.csv"
$tracesNoUniPath= Join-Path $gapsDir "traces_not_in_universe.csv"

function Load-CsvIfExists {
    param(
        [string]$Path,
        [string]$Label
    )
    if (-not (Test-Path $Path)) {
        Write-Warning "[WARN] $Label not found at: $Path"
        return @()
    }
    try {
        return Import-Csv $Path
    }
    catch {
        Write-Warning "[WARN] Failed to Import-Csv for $Label at $Path : $($_.Exception.Message)"
        return @()
    }
}

Write-Host ""
Write-Host "------------------------------"
Write-Host "[1] Deep analysis of service_code_gaps"
Write-Host "------------------------------"

$svcGaps = Load-CsvIfExists -Path $svcGapsPath -Label "service_code_gaps"
if ($svcGaps.Count -gt 0) {
    # استنتاج prefix من op_uid (قبل أول نقطتين)
    $svcGapsEnriched = $svcGaps | ForEach-Object {
        $uid = $_.op_uid
        $prefix = $null
        if ($uid -and $uid.Contains(":")) {
            $prefix = $uid.Split(":",2)[0]
        }
        [PSCustomObject]@{
            op_uid        = $_.op_uid
            http_method   = $_.http_method
            path_or_route = $_.path_or_route
            service_code  = $_.service_code
            service_domain= $_.service_domain
            surface_id    = $_.surface_id
            uid_prefix    = $prefix
        }
    }

    $svcSummaryPath = Join-Path $gapsDir "service_code_gaps_summary.csv"
    $svcGapsEnriched |
        Group-Object service_domain, surface_id, uid_prefix |
        Sort-Object Count -Descending |
        Select-Object @{Name='service_domain';Expression={$_.Group[0].service_domain}},
                      @{Name='surface_id';Expression={$_.Group[0].surface_id}},
                      @{Name='uid_prefix';Expression={$_.Group[0].uid_prefix}},
                      @{Name='count';Expression={$_.Count}} |
        Export-Csv -Path $svcSummaryPath -NoTypeInformation -Encoding UTF8

    Write-Host ("[OUT] service_code gaps summary written to: {0}" -f $svcSummaryPath)
} else {
    Write-Host "[INFO] No rows in service_code_gaps.csv"
}

Write-Host ""
Write-Host "------------------------------"
Write-Host "[2] Deep analysis of parity_universe_only"
Write-Host "------------------------------"

$parityUni = Load-CsvIfExists -Path $parityUniPath -Label "parity_universe_only"
if ($parityUni.Count -gt 0) {
    $paritySummaryPath = Join-Path $gapsDir "parity_universe_only_summary.csv"
    $parityUni |
        Group-Object service_code, surface_id |
        Sort-Object Count -Descending |
        Select-Object @{Name='service_code';Expression={$_.Group[0].service_code}},
                      @{Name='surface_id';Expression={$_.Group[0].surface_id}},
                      @{Name='count';Expression={$_.Count}} |
        Export-Csv -Path $paritySummaryPath -NoTypeInformation -Encoding UTF8

    Write-Host ("[OUT] Universe-only parity summary written to: {0}" -f $paritySummaryPath)
} else {
    Write-Host "[INFO] No rows in parity_universe_only.csv"
}

Write-Host ""
Write-Host "------------------------------"
Write-Host "[3] Deep analysis of traces_not_in_universe"
Write-Host "------------------------------"

$trNoUni = Load-CsvIfExists -Path $tracesNoUniPath -Label "traces_not_in_universe"
if ($trNoUni.Count -gt 0) {
    # استنتاج prefix من path: أول جزئين (مثل /api/dls, /api/amn)
    $trEnriched = $trNoUni | ForEach-Object {
        $path = $_.path
        $prefix = $null
        if ($path) {
            $parts = $path.Split("/", [System.StringSplitOptions]::RemoveEmptyEntries)
            if ($parts.Length -ge 2) {
                $prefix = "/" + $parts[0] + "/" + $parts[1]
            } elseif ($parts.Length -eq 1) {
                $prefix = "/" + $parts[0]
            }
        }
        [PSCustomObject]@{
            surface_id = $_.surface_id
            screen_id  = $_.screen_id
            action_id  = $_.action_id
            method     = $_.method
            path       = $_.path
            prefix     = $prefix
        }
    }

    $trSummaryPath = Join-Path $gapsDir "traces_not_in_universe_summary.csv"
    $trEnriched |
        Group-Object surface_id, prefix |
        Sort-Object Count -Descending |
        Select-Object @{Name='surface_id';Expression={$_.Group[0].surface_id}},
                      @{Name='prefix';Expression={$_.Group[0].prefix}},
                      @{Name='count';Expression={$_.Count}} |
        Export-Csv -Path $trSummaryPath -NoTypeInformation -Encoding UTF8

    Write-Host ("[OUT] Traces-not-in-universe summary written to: {0}" -f $trSummaryPath)
} else {
    Write-Host "[INFO] No rows in traces_not_in_universe.csv"
}

Write-Host ""
Write-Host "============================================================"
Write-Host " Deep SSOT Gaps Analysis - DONE"
Write-Host " Summary CSVs in: $gapsDir"
Write-Host "============================================================"
