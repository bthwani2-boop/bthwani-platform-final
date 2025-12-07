param(
    [ValidateSet("summary","extract")]
    [string]$Mode = "summary",

    # used when Mode = extract
    [string]$ServiceCode,
    [string]$Bucket
)

# ============================================================
#  BThwani - OPS Gaps Workbench (MN-01)
#  - summary : show latest gaps summary per service/bucket
#  - extract : create a work CSV for a specific service+bucket
# ============================================================

$ErrorActionPreference = "Stop"

$RepoRoot   = (Resolve-Path "$PSScriptRoot\..").Path
$ReportsDir = Join-Path $RepoRoot "reports\ops-full"

Write-Host "============================================================"
Write-Host "  BThwani - OPS Gaps Workbench (MN-01)"
Write-Host "  RepoRoot : $RepoRoot"
Write-Host "  Mode     : $Mode"
Write-Host "  Time     : $(Get-Date)"
Write-Host "============================================================"

function Get-LatestFile {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Pattern
    )

    $files = Get-ChildItem -LiteralPath $ReportsDir -Filter $Pattern -ErrorAction SilentlyContinue |
        Sort-Object LastWriteTime -Descending

    if (-not $files -or $files.Count -eq 0) {
        throw "No files found in $ReportsDir matching pattern '$Pattern'"
    }

    return $files[0]
}

switch ($Mode) {

    "summary" {
        Write-Host "------------------------------------------------------------"
        Write-Host "[MODE=summary] Load latest OPS_EXCEPTIONS_SUMMARY_OPS_FULL_*.csv"
        Write-Host "------------------------------------------------------------"

        $latestSummary = Get-LatestFile -Pattern "OPS_EXCEPTIONS_SUMMARY_OPS_FULL_*.csv"
        Write-Host ("Latest summary file: " + $latestSummary.FullName)

        $rows = Import-Csv -LiteralPath $latestSummary.FullName

        Write-Host ""
        Write-Host "service_code | bucket                     | count"
        Write-Host "-------------+----------------------------+-------"

        $rows |
            Sort-Object service_code, bucket |
            ForEach-Object {
                $svc = $_.service_code
                $bkt = $_.bucket
                $cnt = $_.count
                Write-Host ("{0,-12} | {1,-26} | {2,5}" -f $svc, $bkt, $cnt)
            }

        Write-Host ""
        Write-Host "Tip: use Mode=extract with -ServiceCode and -Bucket to extract a work CSV."
    }

    "extract" {
        if (-not $ServiceCode) {
            throw "Mode=extract requires -ServiceCode (example: -ServiceCode DSH)"
        }
        if (-not $Bucket) {
            throw "Mode=extract requires -Bucket (example: -Bucket B_UI_ONLY_NO_OAS)"
        }

        Write-Host "------------------------------------------------------------"
        Write-Host "[MODE=extract] Extract work file"
        Write-Host "  ServiceCode : $ServiceCode"
        Write-Host "  Bucket      : $Bucket"
        Write-Host "------------------------------------------------------------"

        $latestBucketed = Get-LatestFile -Pattern "OPS_EXCEPTIONS_BUCKETED_OPS_FULL_*.csv"
        Write-Host ("Latest bucketed file: " + $latestBucketed.FullName)

        $ts      = Get-Date -Format "yyyyMMdd-HHmmss"
        $safeSvc = $ServiceCode -replace '[^A-Za-z0-9_-]', '_'
        $safeBkt = $Bucket      -replace '[^A-Za-z0-9_-]', '_'

        $outName = "WORK_{0}_{1}_{2}.csv" -f $safeSvc, $safeBkt, $ts
        $outPath = Join-Path $ReportsDir $outName

        $filtered = Import-Csv -LiteralPath $latestBucketed.FullName |
            Where-Object { $_.service_code -eq $ServiceCode -and $_.bucket -eq $Bucket }

        $count = ($filtered | Measure-Object).Count

        if ($count -eq 0) {
            Write-Host "No rows found for ServiceCode='$ServiceCode' and Bucket='$Bucket' in $($latestBucketed.Name)"
            return
        }

        $filtered | Export-Csv -LiteralPath $outPath -NoTypeInformation -Encoding UTF8

        Write-Host ("Written work file ({0} rows): {1}" -f $count, $outPath)

        if (Test-Path $outPath) {
# [AUTO-DISABLED-NOTEPAD]             Write-Host "Opening work file in notepad..."
# [AUTO-DISABLED-NOTEPAD]             notepad $outPath
        }
    }
}
