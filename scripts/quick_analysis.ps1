# Quick analysis of SSoT state
Write-Host "🔍 Quick SSoT Analysis" -ForegroundColor Green
Write-Host "=" * 50 -ForegroundColor Yellow

# 1. Master_OPERATIONS_UNIVERSE_normalized
Write-Host "`n1. Master_OPERATIONS_UNIVERSE_normalized" -ForegroundColor Cyan
$data = Import-Csv "registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv"
Write-Host "   Rows: $($data.Count)" -ForegroundColor White

$resolved = $data | Where-Object { $_.conflict_resolved -eq "true" }
Write-Host "   Resolved conflicts: $($resolved.Count)/$($data.Count)" -ForegroundColor $(if ($resolved.Count -eq $data.Count) { "Green" } else { "Red" })

$duplicates = $data | Group-Object op_uid | Where-Object { $_.Count -gt 1 }
Write-Host "   Duplicate op_uid: $($duplicates.Count)" -ForegroundColor $(if ($duplicates.Count -eq 0) { "Green" } else { "Red" })

# 2. OAS ↔ Surfaces
Write-Host "`n2. OAS ↔ Surfaces" -ForegroundColor Cyan
$oas = Import-Csv "contracts/master/Master_OAS_OPERATIONS.csv"
$surfaces = Import-Csv "registry/master/Master_OPERATIONS_UNIVERSE_surfaces_normalized.csv"

$oasKeys = $oas | ForEach-Object { "$($_.method) $($_.path)" } | Sort-Object | Get-Unique
$surfacesKeys = $surfaces | ForEach-Object { "$($_.http_method) $($_.path_or_route)" } | Sort-Object | Get-Unique

$intersection = Compare-Object -ReferenceObject $oasKeys -DifferenceObject $surfacesKeys -IncludeEqual |
    Where-Object { $_.SideIndicator -eq "==" }

Write-Host "   OAS unique keys: $($oasKeys.Count)" -ForegroundColor White
Write-Host "   Surfaces unique keys: $($surfacesKeys.Count)" -ForegroundColor White
Write-Host "   Common keys: $($intersection.Count)" -ForegroundColor White
Write-Host "   OAS without Surfaces: $($oasKeys.Count - $intersection.Count)" -ForegroundColor $(if (($oasKeys.Count - $intersection.Count) -gt 0) { "Yellow" } else { "Green" })
Write-Host "   Surfaces without OAS: $($surfacesKeys.Count - $intersection.Count)" -ForegroundColor $(if (($surfacesKeys.Count - $intersection.Count) -gt 0) { "Yellow" } else { "Green" })

# 3. OAS ↔ TRACEABILITY
Write-Host "`n3. OAS ↔ TRACEABILITY" -ForegroundColor Cyan
$trace = Import-Csv "contracts/trace/Master_TRACEABILITY.csv"

$traceKeys = $trace | Where-Object { $_.Method -and $_.Path } | ForEach-Object { "$($_.Method) $($_.Path)" } | Sort-Object | Get-Unique

$traceIntersection = Compare-Object -ReferenceObject $oasKeys -DifferenceObject $traceKeys -IncludeEqual |
    Where-Object { $_.SideIndicator -eq "==" }

Write-Host "   TRACE unique keys: $($traceKeys.Count)" -ForegroundColor White
Write-Host "   OAS covered in TRACE: $($traceIntersection.Count)" -ForegroundColor White
Write-Host "   OAS without TRACE: $($oasKeys.Count - $traceIntersection.Count)" -ForegroundColor $(if (($oasKeys.Count - $traceIntersection.Count) -gt 0) { "Yellow" } else { "Green" })
Write-Host "   TRACE without OAS: $($traceKeys.Count - $traceIntersection.Count)" -ForegroundColor $(if (($traceKeys.Count - $traceIntersection.Count) -gt 0) { "Yellow" } else { "Green" })

$coverage = [math]::Round(($traceIntersection.Count / $oasKeys.Count) * 100, 2)
Write-Host "   Coverage: $coverage%" -ForegroundColor $(if ($coverage -ge 65) { "Green" } else { "Yellow" })

# 4. File structure check
Write-Host "`n4. File Structure Check" -ForegroundColor Cyan

$masterFiles = Get-ChildItem "registry/master" -Filter "Master_*.csv" | Measure-Object | Select-Object -ExpandProperty Count
Write-Host "   Master files in registry/master: $masterFiles" -ForegroundColor White

$opsFiles = Get-ChildItem "registry/master-ops" -Filter "Master_*.csv" | Measure-Object | Select-Object -ExpandProperty Count
Write-Host "   Master files in registry/master-ops: $opsFiles" -ForegroundColor White

$legacyFiles = Get-ChildItem "legacy" -Filter "Master_*.csv" -Recurse | Measure-Object | Select-Object -ExpandProperty Count
Write-Host "   Legacy Master files: $legacyFiles" -ForegroundColor White

# Summary
Write-Host "`n📋 SUMMARY" -ForegroundColor Green
Write-Host "=" * 50 -ForegroundColor Yellow

$issues = 0
if ($resolved.Count -ne $data.Count) { $issues++ }
if ($duplicates.Count -gt 0) { $issues++ }
if (($oasKeys.Count - $intersection.Count) -gt 0) { $issues++ }
if (($surfacesKeys.Count - $intersection.Count) -gt 0) { $issues++ }
if (($oasKeys.Count - $traceIntersection.Count) -gt 0) { $issues++ }
if (($traceKeys.Count - $traceIntersection.Count) -gt 0) { $issues++ }

Write-Host "Critical Issues: $issues" -ForegroundColor $(if ($issues -eq 0) { "Green" } else { "Red" })
Write-Host "Overall Status: $(if ($issues -eq 0) { "EXCELLENT" } elseif ($issues -le 3) { "GOOD" } else { "NEEDS ATTENTION" })" -ForegroundColor $(if ($issues -eq 0) { "Green" } elseif ($issues -le 3) { "Yellow" } else { "Red" })

Write-Host "`n✅ Analysis Complete" -ForegroundColor Green
