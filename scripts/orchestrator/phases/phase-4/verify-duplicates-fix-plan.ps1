# Quick verification script for duplicates-fix-plan.csv

$plan = Import-Csv "registry\ssot\remediation\duplicates-fix-plan.csv"

Write-Host "=== Duplicates Fix Plan Verification ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "Total Rows: $($plan.Count)" -ForegroundColor Gray
Write-Host ""

Write-Host "Required Fields Check:" -ForegroundColor Yellow
$requiredFields = @('duplicate_group_id', 'file', 'row_key', 'action_type', 'canonical_row_key', 'record_status_after', 'reason')
foreach ($field in $requiredFields) {
    $exists = $plan[0].PSObject.Properties.Name -contains $field
    $status = if ($exists) { '✓' } else { '✗' }
    $color = if ($exists) { 'Green' } else { 'Red' }
    Write-Host "  $field : $status" -ForegroundColor $color
}

Write-Host ""
Write-Host "Action Types Distribution:" -ForegroundColor Yellow
$plan | Group-Object action_type | ForEach-Object {
    Write-Host "  $($_.Name): $($_.Count)" -ForegroundColor Gray
}

Write-Host ""
Write-Host "Canonical Rows (KEEP_ACTIVE):" -ForegroundColor Yellow
$canonical = ($plan | Where-Object { $_.action_type -eq 'KEEP_ACTIVE' }).Count
Write-Host "  Total: $canonical" -ForegroundColor Gray

Write-Host ""
Write-Host "Groups Analysis:" -ForegroundColor Yellow
$groups = ($plan | Select-Object -Unique duplicate_group_id).Count
Write-Host "  Total Groups: $groups" -ForegroundColor Gray
$groupsWithCanonical = ($plan | Where-Object { $_.action_type -eq 'KEEP_ACTIVE' } | Select-Object -Unique duplicate_group_id).Count
Write-Host "  Groups with KEEP_ACTIVE: $groupsWithCanonical" -ForegroundColor Gray

Write-Host ""
Write-Host "Critical Duplicates:" -ForegroundColor Yellow
$critical = ($plan | Where-Object { $_.is_critical -eq 'True' }).Count
Write-Host "  Total Critical Actions: $critical" -ForegroundColor Gray
$criticalKeep = ($plan | Where-Object { $_.is_critical -eq 'True' -and $_.action_type -eq 'KEEP_ACTIVE' }).Count
Write-Host "  Critical KEEP_ACTIVE: $criticalKeep" -ForegroundColor Gray
$criticalMove = ($plan | Where-Object { $_.is_critical -eq 'True' -and $_.action_type -in @('MOVE_TO_LEGACY', 'MOVE_TO_TOBEREMOVED') }).Count
Write-Host "  Critical MOVE_TO_LEGACY/TOBEREMOVED: $criticalMove" -ForegroundColor Gray

Write-Host ""
Write-Host "✅ Verification Complete" -ForegroundColor Green

