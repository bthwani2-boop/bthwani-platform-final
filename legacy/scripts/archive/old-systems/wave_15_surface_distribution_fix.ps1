param(
    [string]$RepoRoot = "$(Split-Path $PSCommandPath -Parent | Split-Path -Parent)"
)

Write-Host "============================================================"
Write-Host "  Wave 15: إعادة توزيع surface_id في Universe"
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

$missingSurface = $universe | Where-Object { [string]::IsNullOrWhiteSpace($_.surface_id) }

Write-Host ("Analyzing {0} operations without surface_id:" -f $missingSurface.Count) -ForegroundColor Cyan

# قواعد التوزيع بناءً على service_code ومسار
$surfaceRules = @{
    # Apps
    'APP-USER' = @('USER')
    'APP-PARTNER' = @('PARTNER')
    'APP-CAPTAIN' = @('CAPTAIN')
    'APP-FIELD' = @('FIELD')

    # Services
    'DSH' = @('USER', 'PARTNER', 'CAPTAIN', 'FIELD')
    'KNZ' = @('USER', 'PARTNER')
    'AMN' = @('USER', 'CAPTAIN')
    'ARB' = @('USER', 'PARTNER')
    'WLT' = @('USER', 'PARTNER', 'CAPTAIN', 'FIELD')
    'FIN' = @('ADMIN', 'PARTNER')
    'HR' = @('ADMIN', 'EMPLOYEE')
    'ESF' = @('USER', 'ADMIN')
    'MRF' = @('USER', 'ADMIN')
    'SND' = @('USER', 'PARTNER', 'ADMIN')
    'KWD' = @('USER', 'EMPLOYEE')

    # Control Plane
    'CONTROLPLANE' = @('ADMIN')
}

$surfaceAssignments = @()

foreach ($op in $missingSurface) {
    $serviceCode = $op.service_code
    $path = $op.path_or_route.ToLower()

    $suggestedSurfaces = @()

    # منطق التوزيع بناءً على المسار والخدمة
    if ($serviceCode -eq 'DSH') {
        if ($path -like '*captain*') { $suggestedSurfaces += 'CAPTAIN' }
        elseif ($path -like '*partner*' -or $path -like '*store*') { $suggestedSurfaces += 'PARTNER' }
        elseif ($path -like '*field*') { $suggestedSurfaces += 'FIELD' }
        else { $suggestedSurfaces += 'USER' }
    }
    elseif ($serviceCode -eq 'KNZ') {
        if ($path -like '*partner*') { $suggestedSurfaces += 'PARTNER' }
        else { $suggestedSurfaces += 'USER' }
    }
    elseif ($serviceCode -eq 'AMN') {
        $suggestedSurfaces += 'USER'
    }
    elseif ($serviceCode -eq 'ARB') {
        if ($path -like '*booking*') { $suggestedSurfaces += 'USER' }
        else { $suggestedSurfaces += 'PARTNER' }
    }
    elseif ($serviceCode -eq 'WLT') {
        if ($path -like '*captain*') { $suggestedSurfaces += 'CAPTAIN' }
        elseif ($path -like '*partner*') { $suggestedSurfaces += 'PARTNER' }
        else { $suggestedSurfaces += 'USER' }
    }
    elseif ($serviceCode -eq 'FIN') {
        $suggestedSurfaces += 'ADMIN'
    }
    elseif ($serviceCode -eq 'HR') {
        $suggestedSurfaces += 'ADMIN'
    }
    elseif ($serviceCode -eq 'CONTROLPLANE') {
        $suggestedSurfaces += 'ADMIN'
    }
    else {
        # Default fallback
        $suggestedSurfaces += 'USER'
    }

    foreach ($surface in $suggestedSurfaces | Select-Object -Unique) {
        $surfaceAssignments += [PSCustomObject]@{
            op_uid = $op.op_uid
            service_code = $op.service_code
            path_or_route = $op.path_or_route
            current_surface = $op.surface_id
            suggested_surface = $surface
            confidence = 'MEDIUM'
            reasoning = "Based on service_code: $serviceCode and path analysis"
        }
    }
}

Write-Host ("اقتراحات التوزيع: {0}" -f $surfaceAssignments.Count)

# كتابة التقرير
$surfaceFixPath = Join-Path $reportDir "wave_15_surface_distribution_fixes.csv"
$surfaceAssignments | Export-Csv $surfaceFixPath -NoTypeInformation -Encoding UTF8

Write-Host "`nالتقرير المكتوب:"
Write-Host "  $surfaceFixPath"

Write-Host "`n============================================================"
Write-Host "Wave 15: إكتمل التحليل"
Write-Host "============================================================"
