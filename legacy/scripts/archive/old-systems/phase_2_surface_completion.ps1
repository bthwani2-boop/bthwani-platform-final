param(
    [string]$RepoRoot = "$(Split-Path $PSCommandPath -Parent | Split-Path -Parent)"
)

Write-Host "============================================================"
Write-Host "  Phase 2: Surface Completion - إكمال surface_id"
Write-Host "  RepoRoot : $RepoRoot"
Write-Host "  Time     : $(Get-Date)"
Write-Host "============================================================`n"

$reportDir = Join-Path $RepoRoot "reports"
$universePath = Join-Path $RepoRoot "registry\master\Master_OPERATIONS_UNIVERSE.csv"
$backupRoot = Join-Path $RepoRoot "backup"

if (-not (Test-Path $backupRoot)) {
    New-Item -ItemType Directory -Path $backupRoot -Force | Out-Null
}

# Load data
$universe = Import-Csv $universePath
$missingSurface = $universe | Where-Object { [string]::IsNullOrWhiteSpace($_.surface_id) }

Write-Host ("Loaded {0} operations from Universe" -f $universe.Count)
Write-Host ("Found {0} operations missing surface_id" -f $missingSurface.Count)

# Create backup
$backupPath = Join-Path $backupRoot ("Master_OPERATIONS_UNIVERSE_pre_surface_completion_{0:yyyyMMdd_HHmmss}.csv" -f (Get-Date))
Copy-Item $universePath $backupPath -Force
Write-Host ("Backup created: {0}" -f $backupPath)

# ------------------------------------------------------------ Step 2.1: Apply automatic surface assignments
# ------------------------------------------------------------
Write-Host "`nStep 2.1: Applying automatic surface assignments..." -ForegroundColor Yellow

$updatedCount = 0
$updatedOperations = @()

foreach ($op in $universe) {
    if ([string]::IsNullOrWhiteSpace($op.surface_id)) {
        $serviceCode = $op.service_code
        $path = $op.path_or_route.ToLower()
        $httpMethod = $op.http_method

        $assignedSurface = $null

        # Logic based on service_code and path analysis
        switch ($serviceCode) {
            'DSH' {
                if ($path -like '*captain*' -or $path -like '*driver*') {
                    $assignedSurface = 'CAPTAIN'
                } elseif ($path -like '*partner*' -or $path -like '*store*' -or $path -like '*merchant*') {
                    $assignedSurface = 'PARTNER'
                } elseif ($path -like '*field*' -or $path -like '*agent*') {
                    $assignedSurface = 'FIELD'
                } else {
                    $assignedSurface = 'USER'
                }
            }
            'KNZ' {
                if ($path -like '*partner*' -or $path -like '*sell*') {
                    $assignedSurface = 'PARTNER'
                } else {
                    $assignedSurface = 'USER'
                }
            }
            'AMN' {
                if ($path -like '*captain*' -or $path -like '*driver*') {
                    $assignedSurface = 'CAPTAIN'
                } else {
                    $assignedSurface = 'USER'
                }
            }
            'ARB' {
                if ($path -like '*booking*' -or $path -like '*reserve*') {
                    $assignedSurface = 'USER'
                } else {
                    $assignedSurface = 'PARTNER'
                }
            }
            'WLT' {
                if ($path -like '*captain*' -or $path -like '*driver*') {
                    $assignedSurface = 'CAPTAIN'
                } elseif ($path -like '*partner*') {
                    $assignedSurface = 'PARTNER'
                } else {
                    $assignedSurface = 'USER'
                }
            }
            'FIN' {
                if ($path -like '*admin*' -or $path -like '*report*') {
                    $assignedSurface = 'ADMIN'
                } else {
                    $assignedSurface = 'PARTNER'
                }
            }
            'HR' {
                $assignedSurface = 'ADMIN'
            }
            'ESF' {
                if ($path -like '*admin*') {
                    $assignedSurface = 'ADMIN'
                } else {
                    $assignedSurface = 'USER'
                }
            }
            'MRF' {
                $assignedSurface = 'ADMIN'
            }
            'SND' {
                if ($path -like '*partner*') {
                    $assignedSurface = 'PARTNER'
                } elseif ($path -like '*admin*') {
                    $assignedSurface = 'ADMIN'
                } else {
                    $assignedSurface = 'USER'
                }
            }
            'KWD' {
                if ($path -like '*admin*') {
                    $assignedSurface = 'ADMIN'
                } else {
                    $assignedSurface = 'USER'
                }
            }
            'CONTROLPLANE' {
                $assignedSurface = 'ADMIN'
            }
            default {
                # For operations that couldn't be classified
                $assignedSurface = 'USER'  # Default fallback
            }
        }

        if ($assignedSurface) {
            $op.surface_id = $assignedSurface
            $updatedCount++
            $updatedOperations += [PSCustomObject]@{
                op_uid = $op.op_uid
                service_code = $serviceCode
                old_surface = ""
                new_surface = $assignedSurface
                path = $op.path_or_route
                reasoning = "Auto-assigned based on service_code and path analysis"
            }
        }
    }
}

Write-Host ("Applied {0} automatic surface assignments" -f $updatedCount)

# ------------------------------------------------------------ Step 2.2: Generate manual review list
# ------------------------------------------------------------
Write-Host "`nStep 2.2: Generating manual review list..." -ForegroundColor Yellow

$stillMissing = $universe | Where-Object { [string]::IsNullOrWhiteSpace($_.surface_id) }
$manualReviewPath = Join-Path $reportDir "phase_2_manual_surface_review.csv"

$manualReview = @()
foreach ($op in $stillMissing) {
    $manualReview += [PSCustomObject]@{
        op_uid = $op.op_uid
        service_code = $op.service_code
        http_method = $op.http_method
        path_or_route = $op.path_or_route
        is_from_openapi = $op.is_from_openapi
        is_from_code = $op.is_from_code
        is_from_ui = $op.is_from_ui
        suggested_surface = "MANUAL_REVIEW"
        confidence = "LOW"
        notes = "Requires manual review - unclear surface assignment"
    }
}

$manualReview | Export-Csv $manualReviewPath -NoTypeInformation -Encoding UTF8
Write-Host ("Generated manual review list: {0} operations" -f $manualReview.Count)

# ------------------------------------------------------------ Step 2.3: Save updated Universe
# ------------------------------------------------------------
Write-Host "`nStep 2.3: Saving updated Universe..." -ForegroundColor Yellow

$universe | Export-Csv $universePath -NoTypeInformation -Encoding UTF8
Write-Host "Updated Master_OPERATIONS_UNIVERSE.csv saved"

# ------------------------------------------------------------ Step 2.4: Verification and Statistics
# ------------------------------------------------------------
Write-Host "`nStep 2.4: Verification and Statistics..." -ForegroundColor Yellow

$finalMissing = $universe | Where-Object { [string]::IsNullOrWhiteSpace($_.surface_id) }
$surfaceStats = $universe | Group-Object surface_id | ForEach-Object {
    [PSCustomObject]@{
        surface_id = if ([string]::IsNullOrWhiteSpace($_.Name)) { '<EMPTY>' } else { $_.Name }
        count = $_.Count
        percentage = [math]::Round(($_.Count / $universe.Count) * 100, 2)
    }
} | Sort-Object count -Descending

Write-Host "Final verification:"
Write-Host ("  Operations with surface_id assigned: {0}" -f ($universe.Count - $finalMissing.Count))
Write-Host ("  Operations still missing surface_id: {0}" -f $finalMissing.Count)
Write-Host ("  Completion rate: {0}%" -f [math]::Round((($universe.Count - $finalMissing.Count) / $universe.Count) * 100, 2))

Write-Host "`nSurface distribution after Phase 2:"
$surfaceStats | Select-Object -First 10 | ForEach-Object {
    Write-Host ("  " + $_.surface_id + " : " + $_.count + " operations (" + [math]::Round($_.percentage, 2) + "%)")
}

# ------------------------------------------------------------ Generate Reports
# ------------------------------------------------------------
$updatedOperationsPath = Join-Path $reportDir "phase_2_surface_assignments_applied.csv"
$phase2SummaryPath = Join-Path $reportDir "phase_2_surface_completion_summary.txt"

$updatedOperations | Export-Csv $updatedOperationsPath -NoTypeInformation -Encoding UTF8

$summary = @"
Phase 2: Surface Completion Summary
===================================

Execution Time: $(Get-Date)

Automatic Surface Assignments:
-----------------------------
- Operations processed: $($universe.Count)
- Surface assignments applied: $($updatedCount)
- Completion rate: $([math]::Round(($updatedCount / $missingSurface.Count) * 100, 2))%
- Still missing surface_id: $($finalMissing.Count)

Manual Review Required:
----------------------
- Operations needing manual review: $($manualReview.Count)
- Manual review file: $($manualReviewPath)

Files Generated:
---------------
- Updated assignments: $($updatedOperationsPath)
- Manual review list: $($manualReviewPath)

Next Steps:
----------
1. Review manual review list for edge cases
2. Consider running consistency analysis (Wave 19) again
3. Proceed to Phase 3: Synchronization improvements
"@

$summary | Out-File $phase2SummaryPath -Encoding UTF8

Write-Host "`n============================================================"
Write-Host "Phase 2: Surface Completion - COMPLETED!" -ForegroundColor Green
Write-Host "============================================================"
Write-Host ""
Write-Host "Summary saved to: $phase2SummaryPath"
Write-Host ""
Write-Host "Key Results:" -ForegroundColor Cyan
Write-Host ("  - Surface assignments applied: " + $updatedCount)
Write-Host ("  - Completion rate: " + [math]::Round((($universe.Count - $finalMissing.Count) / $universe.Count) * 100, 2) + "%")
Write-Host ("  - Manual review needed: " + $manualReview.Count)
Write-Host ""
Write-Host "Please review the changes and provide approval to proceed to Phase 3." -ForegroundColor Yellow
