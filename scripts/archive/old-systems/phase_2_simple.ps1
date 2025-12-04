param(
    [string]$RepoRoot = "$(Split-Path $PSCommandPath -Parent | Split-Path -Parent)"
)

Write-Host "============================================================"
Write-Host "  Phase 2: Surface Completion - Simple Version"
Write-Host "  RepoRoot : $RepoRoot"
Write-Host "  Time     : $(Get-Date)"
Write-Host "============================================================`n"

$universePath = Join-Path $RepoRoot "registry\master\Master_OPERATIONS_UNIVERSE.csv"
$reportDir = Join-Path $RepoRoot "reports"

# Load data
$universe = Import-Csv $universePath
$missingSurface = $universe | Where-Object { [string]::IsNullOrWhiteSpace($_.surface_id) }

Write-Host ("Loaded {0} operations from Universe" -f $universe.Count)
Write-Host ("Found {0} operations missing surface_id" -f $missingSurface.Count)

$updatedCount = 0

# Simple surface assignments
foreach ($op in $universe) {
    if ([string]::IsNullOrWhiteSpace($op.surface_id)) {
        $serviceCode = $op.service_code
        $path = $op.path_or_route.ToLower()

        $assignedSurface = $null

        # Simple logic
        if ($serviceCode -eq 'DSH') {
            if ($path -like '*captain*') { $assignedSurface = 'CAPTAIN' }
            elseif ($path -like '*partner*') { $assignedSurface = 'PARTNER' }
            else { $assignedSurface = 'USER' }
        }
        elseif ($serviceCode -eq 'AMN') { $assignedSurface = 'USER' }
        elseif ($serviceCode -eq 'KNZ') { $assignedSurface = 'USER' }
        elseif ($serviceCode -eq 'ARB') { $assignedSurface = 'USER' }
        elseif ($serviceCode -eq 'WLT') { $assignedSurface = 'USER' }
        elseif ($serviceCode -eq 'FIN') { $assignedSurface = 'ADMIN' }
        elseif ($serviceCode -eq 'HR') { $assignedSurface = 'ADMIN' }
        else { $assignedSurface = 'USER' }

        if ($assignedSurface) {
            $op.surface_id = $assignedSurface
            $updatedCount++
        }
    }
}

Write-Host ("Applied {0} surface assignments" -f $updatedCount)

# Save updated Universe
$universe | Export-Csv $universePath -NoTypeInformation -Encoding UTF8
Write-Host "Updated Master_OPERATIONS_UNIVERSE.csv saved"

# Final stats
$finalMissing = $universe | Where-Object { [string]::IsNullOrWhiteSpace($_.surface_id) }
$completionRate = [math]::Round((($universe.Count - $finalMissing.Count) / $universe.Count) * 100, 2)

Write-Host ("Completion rate: {0}%" -f $completionRate)
Write-Host ("Still missing: {0}" -f $finalMissing.Count)

Write-Host "`n============================================================"
Write-Host "Phase 2 Simple: COMPLETED!"
Write-Host "============================================================"
