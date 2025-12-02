[CmdletBinding()]
param(
    [string]$RepoRoot = (Get-Location).Path
)

$ErrorActionPreference = 'Stop'

Write-Host "============================================================"
Write-Host "  BThwani - OPS Exceptions Analyzer"
Write-Host "  RepoRoot: $RepoRoot"
Write-Host "  Time    : $(Get-Date)"
Write-Host "============================================================"

$opsFullDir = Join-Path $RepoRoot "reports\ops-full"

if (-not (Test-Path $opsFullDir)) {
    Write-Error "reports\ops-full not found. Run run-ops-full-suite.ps1 first."
    exit 1
}

$exceptionFiles = Get-ChildItem -Path $opsFullDir -Filter "OPS_EXCEPTIONS_*.csv" -File |
    Sort-Object LastWriteTime -Descending

if (-not $exceptionFiles -or $exceptionFiles.Count -eq 0) {
    Write-Error "No OPS_EXCEPTIONS_*.csv files found in $opsFullDir"
    exit 1
}

$latest = $exceptionFiles[0]
Write-Host "Using exceptions file:"
Write-Host "  $($latest.FullName)"
Write-Host ""

# نستخدم Import-Csv العادي هنا لأن الملف مخرَج من سكربتنا
$rows = Import-Csv -Path $latest.FullName

if (-not $rows -or $rows.Count -eq 0) {
    Write-Error "OPS_EXCEPTIONS file is empty."
    exit 1
}

Write-Host "Total exception rows (operations with mismatch): $($rows.Count)"
Write-Host ""

# تصنيف حسب حالة OpenAPI/Trace
$onlyOas   = $rows | Where-Object { $_.InOpenAPI -eq 'True'  -and $_.InTrace -ne 'True' }
$onlyTrace = $rows | Where-Object { $_.InOpenAPI -ne 'True'  -and $_.InTrace -eq 'True' }
$noneBoth  = $rows | Where-Object { $_.InOpenAPI -ne 'True'  -and $_.InTrace -ne 'True' }

Write-Host "------------------------------------------------------------"
Write-Host "  Coverage Types Summary"
Write-Host "------------------------------------------------------------"
Write-Host ("Only in OpenAPI (no Trace) : {0}" -f $onlyOas.Count)
Write-Host ("Only in Trace (no OpenAPI) : {0}" -f $onlyTrace.Count)
Write-Host ("Neither OpenAPI nor Trace  : {0}" -f $noneBoth.Count)
Write-Host ""

# تجميع حسب الـ Hub
Write-Host "------------------------------------------------------------"
Write-Host "  Top Hubs by exceptions (Hubs column)"
Write-Host "------------------------------------------------------------"

$hubGroups = $rows |
    Select-Object OperationId, Hubs |
    ForEach-Object {
        $hubs = ($_.'Hubs' -split ';' | ForEach-Object { $_.Trim() }) | Where-Object { $_ }
        if (-not $hubs -or $hubs.Count -eq 0) {
            [pscustomobject]@{
                Hub         = '[NONE]'
                OperationId = $_.OperationId
            }
        } else {
            foreach ($h in $hubs) {
                [pscustomobject]@{
                    Hub         = $h
                    OperationId = $_.OperationId
                }
            }
        }
    } |
    Group-Object Hub |
    Sort-Object Count -Descending

$topHubs = $hubGroups | Select-Object -First 20

foreach ($g in $topHubs) {
    Write-Host ("{0,-45} : {1,5}" -f $g.Name, $g.Count)
}

Write-Host ""

# تجميع حسب الـ ServiceTag لو موجود
if ($rows | Get-Member -Name 'Services' -MemberType NoteProperty) {
    Write-Host "------------------------------------------------------------"
    Write-Host "  Top Services by exceptions (Services column)"
    Write-Host "------------------------------------------------------------"

    $svcGroups = $rows |
        Select-Object OperationId, Services |
        ForEach-Object {
            $svcs = ($_.'Services' -split ';' | ForEach-Object { $_.Trim() }) | Where-Object { $_ }
            if (-not $svcs -or $svcs.Count -eq 0) {
                [pscustomobject]@{
                    Service     = '[NONE]'
                    OperationId = $_.OperationId
                }
            } else {
                foreach ($s in $svcs) {
                    [pscustomobject]@{
                        Service     = $s
                        OperationId = $_.OperationId
                    }
                }
            }
        } |
        Group-Object Service |
        Sort-Object Count -Descending

    $topSvcs = $svcGroups | Select-Object -First 20

    foreach ($g in $topSvcs) {
        Write-Host ("{0,-25} : {1,5}" -f $g.Name, $g.Count)
    }
} else {
    Write-Host "No 'Services' column found in exceptions CSV. Skipping services grouping."
}

Write-Host ""
Write-Host "Done. Use this summary to decide which Hubs/Services to fix first."
