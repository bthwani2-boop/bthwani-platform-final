# Simple Service Code Gaps Fix Script

Write-Host "🔧 Starting Simple Service Code Gaps Fix..." -ForegroundColor Green

$gaps = Import-Csv "reports/gaps/service_code_gaps.csv"
$fixed = 0

Write-Host "📊 Processing UNKNOWN service_code gaps..." -ForegroundColor Yellow

# KNZ paths
$knzCount = ($gaps | Where-Object { $_.path_or_route -match "^/knz/" -and $_.service_code -eq "UNKNOWN" }).Count
if ($knzCount -gt 0) {
    $gaps | Where-Object { $_.path_or_route -match "^/knz/" -and $_.service_code -eq "UNKNOWN" } | ForEach-Object {
        $_.service_code = "KNZ"
        $fixed++
    }
    Write-Host "✅ Fixed $knzCount KNZ operations" -ForegroundColor Green
}

# Partner paths
$partnerCount = ($gaps | Where-Object { ($_.path_or_route -match "^/partner/" -or $_.path_or_route -match "/api/partner/") -and $_.service_code -eq "UNKNOWN" }).Count
if ($partnerCount -gt 0) {
    $gaps | Where-Object { ($_.path_or_route -match "^/partner/" -or $_.path_or_route -match "/api/partner/") -and $_.service_code -eq "UNKNOWN" } | ForEach-Object {
        $_.service_code = "PARTNER"
        $fixed++
    }
    Write-Host "✅ Fixed $partnerCount PARTNER operations" -ForegroundColor Green
}

# Finance paths
$financeCount = ($gaps | Where-Object { ($_.path_or_route -match "^/fin/" -or $_.path_or_route -match "/api/finance/") -and $_.service_code -eq "UNKNOWN" }).Count
if ($financeCount -gt 0) {
    $gaps | Where-Object { ($_.path_or_route -match "^/fin/" -or $_.path_or_route -match "/api/finance/") -and $_.service_code -eq "UNKNOWN" } | ForEach-Object {
        $_.service_code = "FIN"
        $fixed++
    }
    Write-Host "✅ Fixed $financeCount FIN operations" -ForegroundColor Green
}

# DLS/DSH paths
$dlsCount = ($gaps | Where-Object { ($_.path_or_route -match "^/dls/" -or $_.path_or_route -match "/api/dls/") -and $_.service_code -eq "UNKNOWN" }).Count
if ($dlsCount -gt 0) {
    $gaps | Where-Object { ($_.path_or_route -match "^/dls/" -or $_.path_or_route -match "/api/dls/") -and $_.service_code -eq "UNKNOWN" } | ForEach-Object {
        $_.service_code = "DSH"
        $fixed++
    }
    Write-Host "✅ Fixed $dlsCount DSH operations" -ForegroundColor Green
}

# HR paths
$hrCount = ($gaps | Where-Object { $_.path_or_route -match "/api/hr/" -and $_.service_code -eq "UNKNOWN" }).Count
if ($hrCount -gt 0) {
    $gaps | Where-Object { $_.path_or_route -match "/api/hr/" -and $_.service_code -eq "UNKNOWN" } | ForEach-Object {
        $_.service_code = "HR"
        $fixed++
    }
    Write-Host "✅ Fixed $hrCount HR operations" -ForegroundColor Green
}

# Support paths
$supportCount = ($gaps | Where-Object { $_.path_or_route -match "/api/support/" -and $_.service_code -eq "UNKNOWN" }).Count
if ($supportCount -gt 0) {
    $gaps | Where-Object { $_.path_or_route -match "/api/support/" -and $_.service_code -eq "UNKNOWN" } | ForEach-Object {
        $_.service_code = "CONTROLPLANE"
        $fixed++
    }
    Write-Host "✅ Fixed $supportCount CONTROLPLANE operations" -ForegroundColor Green
}

# Save updated file
$gaps | Export-Csv "reports/gaps/service_code_gaps_fixed.csv" -NoTypeInformation -Encoding UTF8

Write-Host "🎉 Total fixed: $fixed operations" -ForegroundColor Green
Write-Host "💾 Saved to: reports/gaps/service_code_gaps_fixed.csv" -ForegroundColor Green

# Check remaining
$remainingUnknown = ($gaps | Where-Object { $_.service_code -eq "UNKNOWN" }).Count
$remainingEmpty = ($gaps | Where-Object { [string]::IsNullOrEmpty($_.service_code) }).Count

Write-Host "📈 Remaining gaps:" -ForegroundColor Yellow
Write-Host "   UNKNOWN: $remainingUnknown" -ForegroundColor $(if ($remainingUnknown -eq 0) { "Green" } else { "Red" })
Write-Host "   Empty: $remainingEmpty" -ForegroundColor $(if ($remainingEmpty -eq 0) { "Green" } else { "Red" })

Write-Host "✅ Service Code Gaps Fix completed!" -ForegroundColor Green
