# Quick verification script for duplicates-fix-preview.json

$preview = Get-Content "registry\ssot\remediation\duplicates-fix-preview.json" -Raw | ConvertFrom-Json

Write-Host "=== Duplicates Fix Preview Verification ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "Summary:" -ForegroundColor Yellow
Write-Host "  Total Actions: $($preview.summary.totalActions)" -ForegroundColor Gray
Write-Host "  Total Groups: $($preview.preview.Count)" -ForegroundColor Gray
Write-Host "  Files Affected: $($preview.summary.filesAffected)" -ForegroundColor Gray
Write-Host ""

Write-Host "Actions by Type:" -ForegroundColor Yellow
foreach ($type in $preview.summary.actionsByType.PSObject.Properties) {
    Write-Host "  $($type.Name): $($type.Value)" -ForegroundColor Gray
}

Write-Host ""
Write-Host "Groups by Severity:" -ForegroundColor Yellow
Write-Host "  CRITICAL: $($preview.summary.groupsBySeverity.CRITICAL)" -ForegroundColor $(if ($preview.summary.groupsBySeverity.CRITICAL -eq 0) { 'Green' } else { 'Red' })
Write-Host "  LOW: $($preview.summary.groupsBySeverity.LOW)" -ForegroundColor Gray

Write-Host ""
Write-Host "Preview Structure Check:" -ForegroundColor Yellow
if ($preview.preview.Count -gt 0) {
    $sampleRow = $preview.preview[0].rows[0]
    $hasBefore = $sampleRow.PSObject.Properties.Name -contains 'before'
    $hasAfter = $sampleRow.PSObject.Properties.Name -contains 'after'
    Write-Host "  Has 'before' field: $(if ($hasBefore) { '✓' } else { '✗' })" -ForegroundColor $(if ($hasBefore) { 'Green' } else { 'Red' })
    Write-Host "  Has 'after' field: $(if ($hasAfter) { '✓' } else { '✗' })" -ForegroundColor $(if ($hasAfter) { 'Green' } else { 'Red' })
    
    if ($hasBefore -and $sampleRow.before.full_row) {
        Write-Host "  'before' has full_row: ✓" -ForegroundColor Green
    }
    if ($hasAfter -and $sampleRow.after.full_row) {
        Write-Host "  'after' has full_row: ✓" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "Sample Preview Item:" -ForegroundColor Yellow
if ($preview.preview.Count -gt 0) {
    $sample = $preview.preview[0]
    Write-Host "  Group ID: $($sample.duplicate_group_id)" -ForegroundColor Gray
    Write-Host "  File: $($sample.file)" -ForegroundColor Gray
    Write-Host "  Key Type: $($sample.key_type)" -ForegroundColor Gray
    Write-Host "  Severity: $($sample.severity)" -ForegroundColor Gray
    Write-Host "  Is Critical: $($sample.is_critical)" -ForegroundColor Gray
    Write-Host "  Rows in Group: $($sample.rows.Count)" -ForegroundColor Gray
    
    if ($sample.rows.Count -gt 0) {
        $firstRow = $sample.rows[0]
        Write-Host ""
        Write-Host "  First Row:" -ForegroundColor Gray
        Write-Host "    Row Key: $($firstRow.row_key)" -ForegroundColor Gray
        Write-Host "    Row Number: $($firstRow.row_number)" -ForegroundColor Gray
        Write-Host "    Action Type: $($firstRow.action_type)" -ForegroundColor Gray
        Write-Host "    Record Status After: $($firstRow.record_status_after)" -ForegroundColor Gray
    }
}

Write-Host ""
Write-Host "Actions by File:" -ForegroundColor Yellow
foreach ($file in $preview.summary.actionsByFile.PSObject.Properties) {
    Write-Host "  $($file.Name): $($file.Value)" -ForegroundColor Gray
}

Write-Host ""
Write-Host "✅ Verification Complete" -ForegroundColor Green

