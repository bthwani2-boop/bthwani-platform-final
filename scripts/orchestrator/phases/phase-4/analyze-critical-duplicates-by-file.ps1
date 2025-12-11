# Analyze critical duplicates by file
$duplicatesReport = Get-Content 'registry\orchestrator\reports\phase-4-task-4.2-duplicates.json' -Raw | ConvertFrom-Json

$criticalByFile = @{}

foreach ($type in $duplicatesReport.duplicatesByType.PSObject.Properties.Name) {
    $duplicates = $duplicatesReport.duplicatesByType.$type
    foreach ($dup in $duplicates) {
        if ($dup.severity -eq "CRITICAL") {
            $file = $dup.file
            if (-not $criticalByFile.ContainsKey($file)) {
                $criticalByFile[$file] = @{
                    count = 0
                    groups = @()
                    totalRows = 0
                }
            }
            $criticalByFile[$file].count++
            $criticalByFile[$file].groups += $dup
            $criticalByFile[$file].totalRows += $dup.occurrences
        }
    }
}

Write-Host "`n=== CRITICAL DUPLICATES BY FILE ===" -ForegroundColor Cyan
foreach ($file in $criticalByFile.Keys | Sort-Object) {
    $info = $criticalByFile[$file]
    Write-Host "`n$file" -ForegroundColor Yellow
    Write-Host "  Groups: $($info.count)" -ForegroundColor Cyan
    Write-Host "  Total Rows Affected: $($info.totalRows)" -ForegroundColor Cyan
}

Write-Host "`n=== SUMMARY ===" -ForegroundColor Green
Write-Host "Total Files with Critical Duplicates: $($criticalByFile.Count)" -ForegroundColor Cyan
$totalGroups = ($criticalByFile.Values | Measure-Object -Property count -Sum).Sum
$totalRows = ($criticalByFile.Values | Measure-Object -Property totalRows -Sum).Sum
Write-Host "Total Critical Groups: $totalGroups" -ForegroundColor Cyan
Write-Host "Total Rows Affected: $totalRows" -ForegroundColor Cyan


