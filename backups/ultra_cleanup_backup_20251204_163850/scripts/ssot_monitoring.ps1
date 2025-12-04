# SSoT Automatic Monitoring Script
# Monitors SSoT health and quality metrics

Write-Host "🔍 SSoT Monitoring Started..." -ForegroundColor Green

# Check Universe operations
$universeCount = (Import-Csv "registry/master/Master_OPERATIONS_UNIVERSE.csv").Count
Write-Host "📊 Universe Operations: $universeCount" -ForegroundColor Cyan

# Check Traces
$tracesCount = (Get-Content "final_traces.json" | ConvertFrom-Json).Count
Write-Host "🔄 Traces Count: $tracesCount" -ForegroundColor Cyan

# Check Traceability
$traceableCount = (Import-Csv "missing_traceability.csv" | Where-Object { $_.OperationId -and $_.OperationId -ne '""' }).Count
$totalScreens = (Import-Csv "missing_traceability.csv").Count
Write-Host "🎯 Traceability: $traceableCount/$totalScreens screens" -ForegroundColor Cyan

# Check UNKNOWN operations
$unknownCount = (Import-Csv "missing_oas_operations.csv" | Where-Object { $_.ServiceTag -eq "UNKNOWN" }).Count
Write-Host "❓ UNKNOWN Operations: $unknownCount" -ForegroundColor Cyan

# Check AUTO operations
$autoCount = (Get-Content "final_traces.json" | Select-String -Pattern "AUTO_" -AllMatches).Matches.Count
Write-Host "🤖 AUTO Operations: $autoCount" -ForegroundColor Cyan

# Overall health score
$healthScore = 100
if ($unknownCount -gt 0) { $healthScore -= 10 }
if ($autoCount -gt 0) { $healthScore -= 10 }
if ($traceableCount -lt $totalScreens) { $healthScore -= 5 }

Write-Host "🏥 Overall Health Score: $healthScore/100" -ForegroundColor $(if ($healthScore -ge 95) { "Green" } elseif ($healthScore -ge 85) { "Yellow" } else { "Red" })

Write-Host "✅ SSoT Monitoring Complete" -ForegroundColor Green
