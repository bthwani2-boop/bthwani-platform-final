param(
    [string]$RepoRoot = "$(Split-Path $PSCommandPath -Parent | Split-Path -Parent)"
)

Write-Host "============================================================"
Write-Host "  Wave 14: تحليل service_code UNKNOWN في Universe"
Write-Host "  RepoRoot : $RepoRoot"
Write-Host "  Time     : $(Get-Date)"
Write-Host "============================================================`n"

$reportDir = Join-Path $RepoRoot "reports"
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

# تحميل البيانات
$universePath = Join-Path $RepoRoot "registry\master\Master_OPERATIONS_UNIVERSE.csv"
$universe = Import-Csv $universePath

$unknownOps = $universe | Where-Object { $_.service_code -eq 'UNKNOWN' }

Write-Host ("Analyzing {0} UNKNOWN operations:" -f $unknownOps.Count) -ForegroundColor Cyan

# تصنيف بناءً على prefix المسار
$pathPrefixes = @{
    '/api/dsh/' = 'DSH'
    '/api/knz/' = 'KNZ'
    '/api/amn/' = 'AMN'
    '/api/arb/' = 'ARB'
    '/api/wlt/' = 'WLT'
    '/api/fin/' = 'FIN'
    '/api/hr/' = 'HR'
    '/api/esf/' = 'ESF'
    '/api/mrf/' = 'MRF'
    '/api/snd/' = 'SND'
    '/api/kwd/' = 'KWD'
    '/api/dls/' = 'APP-PARTNER'
    '/api/captain/' = 'APP-CAPTAIN'
    '/api/field/' = 'APP-FIELD'
    '/api/control-plane/' = 'CONTROLPLANE'
    '/api/user/' = 'APP-USER'
    '/api/admin/' = 'DASH-ADMIN'
    '/api/dashboard/' = 'DASH-GENERIC'
}

$classifiedOps = @()
$unclassifiedOps = @()

foreach ($op in $unknownOps) {
    $classified = $false
    foreach ($prefix in $pathPrefixes.Keys) {
        if ($op.path_or_route -like "*$prefix*") {
            $classifiedOps += [PSCustomObject]@{
                op_uid = $op.op_uid
                path_or_route = $op.path_or_route
                http_method = $op.http_method
                current_service = $op.service_code
                suggested_service = $pathPrefixes[$prefix]
                confidence = 'HIGH'
            }
            $classified = $true
            break
        }
    }

    if (-not $classified) {
        $unclassifiedOps += $op
    }
}

Write-Host ("Classified operations: {0}" -f $classifiedOps.Count)
Write-Host ("Unclassified operations: {0}" -f $unclassifiedOps.Count)

# كتابة التقارير
$classifiedPath = Join-Path $reportDir "wave_14_unknown_classified.csv"
$unclassifiedPath = Join-Path $reportDir "wave_14_unknown_unclassified.csv"

$classifiedOps | Export-Csv $classifiedPath -NoTypeInformation -Encoding UTF8
$unclassifiedOps | Export-Csv $unclassifiedPath -NoTypeInformation -Encoding UTF8

Write-Host "`nReports written:"
Write-Host "  $classifiedPath"
Write-Host "  $unclassifiedPath"

Write-Host "`n============================================================"
Write-Host "Wave 14: Analysis completed"
Write-Host "============================================================"
