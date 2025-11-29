# SSoT Monthly Monitoring System
Write-Host "=========================================" -ForegroundColor Yellow
Write-Host "🔍 SSoT Monthly Monitoring System" -ForegroundColor Green
Write-Host "📅 Date: $(Get-Date -Format 'yyyy-MM-dd')" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Yellow

# Initialize counters
$criticalIssues = 0
$warnings = 0
$oasCount = 0
$traceCount = 0

# 1. Check Master Files Existence
Write-Host "`n📁 Phase 1: Master Files Check" -ForegroundColor Green
$masterFiles = @("contracts/master/Master_OAS_OPERATIONS.csv", "contracts/trace/Master_TRACEABILITY.csv", "registry/master/Master_OpenAPI.yaml")
foreach ($file in $masterFiles) {
    if (Test-Path $file) {
        Write-Host "✅ Found: $file" -ForegroundColor Green
    } else {
        Write-Host "❌ MISSING: $file" -ForegroundColor Red
        $criticalIssues++
    }
}

# 2. Check Record Counts
Write-Host "`n📊 Phase 2: Data Volume Check" -ForegroundColor Green
if (Test-Path "contracts/master/Master_OAS_OPERATIONS.csv") {
    $oasCount = (Import-Csv "contracts/master/Master_OAS_OPERATIONS.csv").Count
    Write-Host "📋 OAS Operations: $oasCount" -ForegroundColor Cyan
    if ($oasCount -lt 2300) { $warnings++ }
}
if (Test-Path "contracts/trace/Master_TRACEABILITY.csv") {
    $traceCount = (Import-Csv "contracts/trace/Master_TRACEABILITY.csv").Count
    Write-Host "🔗 Traceability Records: $traceCount" -ForegroundColor Cyan
    if ($traceCount -lt 55000) { $warnings++ }
}

# 3. Coverage Analysis
Write-Host "`n🎯 Phase 3: Coverage Analysis" -ForegroundColor Green
if ($oasCount -gt 0) {
    if ($traceCount -gt 0) {
        $coverage = [math]::Round(($oasCount / $traceCount) * 100, 2)
        Write-Host "📈 OAS-TRACE Coverage: $coverage%" -ForegroundColor Cyan
        if ($coverage -lt 65) { $warnings++ }
    }
}

# 4. Data Quality
Write-Host "`n🔍 Phase 4: Data Quality" -ForegroundColor Green
if (Test-Path "contracts/master/Master_OAS_OPERATIONS.csv") {
    $oasData = Import-Csv "contracts/master/Master_OAS_OPERATIONS.csv"
    $duplicates = $oasData | Group-Object operationId | Where-Object { $_.Count -gt 1 }
    if ($duplicates.Count -gt 0) {
        Write-Host "❌ Found $($duplicates.Count) duplicate operationIds" -ForegroundColor Red
        $criticalIssues++
    } else {
        Write-Host "✅ No duplicate operationIds" -ForegroundColor Green
    }
    $missingCodes = $oasData | Where-Object { !$_.service_code -or $_.service_code -eq "" }
    if ($missingCodes.Count -gt 0) {
        Write-Host "⚠️  Found $($missingCodes.Count) missing service_codes" -ForegroundColor Yellow
        $warnings++
    }
}

# 5. TRACE Gap Analysis (Phase 9)
Write-Host "`n🔍 Phase 9: TRACE Gap Analysis" -ForegroundColor Green

$traceWithoutOasFile = "reports/parity/TRACE_without_OAS_vv01_11.csv"
$traceGapIssues = 0

if (Test-Path $traceWithoutOasFile) {
    $traceData = Import-Csv $traceWithoutOasFile
    Write-Host "  TRACE entries without OAS: $($traceData.Count)" -ForegroundColor White

    # Count by trace_type (Phase 9 classification)
    $traceTypes = $traceData | Group-Object trace_type
    Write-Host "  TRACE classification breakdown:" -ForegroundColor White
    $traceTypes | ForEach-Object {
        $color = switch ($_.Name) {
            "frontend_flow_only" { "Blue" }
            "external_integration" { "Cyan" }
            "legacy" { "Yellow" }
            "typo" { "Red" }
            "needs_mapping" { "Magenta" }
            default { "White" }
        }
        Write-Host "    - $($_.Name): $($_.Count)" -ForegroundColor $color
    }

    # Check for high-priority gaps (needs_mapping with high volume)
    $needsMapping = $traceData | Where-Object { $_.trace_type -eq "needs_mapping" }
    if ($needsMapping.Count -gt 1000) {
        Write-Host "  ⚠️  High volume of unmapped TRACE entries ($($needsMapping.Count))" -ForegroundColor Yellow
        $warnings++
    }

    # Check for typos (should be minimal)
    $typos = $traceData | Where-Object { $_.trace_type -eq "typo" }
    if ($typos.Count -gt 100) {
        Write-Host "  ⚠️  High volume of potential typos ($($typos.Count))" -ForegroundColor Yellow
        $warnings++
    }

} else {
    Write-Host "  ❌ TRACE gap report not found: $traceWithoutOasFile" -ForegroundColor Red
    $warnings++
}

# 6. Documentation Check
Write-Host "`n📚 Phase 6: Documentation Check" -ForegroundColor Green
$docFiles = @("docs/ssot/README.md", "docs/ssot/Master_Files_SSoT.md", "docs/ssot/SSOT_CURRENT_STATUS.md")
foreach ($doc in $docFiles) {
    if (Test-Path $doc) {
        Write-Host "✅ Found: $(Split-Path $doc -Leaf)" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Missing: $(Split-Path $doc -Leaf)" -ForegroundColor Yellow
        $warnings++
    }
}

# 6. Health Score
Write-Host "`n🏥 Phase 6: Health Assessment" -ForegroundColor Green
$healthScore = 100 - ($criticalIssues * 20) - ($warnings * 5)
if ($healthScore -lt 0) { $healthScore = 0 }
$healthColor = if ($healthScore -ge 90) { "Green" } elseif ($healthScore -ge 70) { "Yellow" } else { "Red" }
Write-Host "🏆 Overall Health Score: $healthScore/100" -ForegroundColor $healthColor

# 7. Summary
Write-Host "`n📋 SUMMARY" -ForegroundColor Cyan
Write-Host "Critical Issues: $criticalIssues" -ForegroundColor $(if ($criticalIssues -eq 0) { "Green" } else { "Red" })
Write-Host "Warnings: $warnings" -ForegroundColor $(if ($warnings -eq 0) { "Green" } else { "Yellow" })

Write-Host "`n✅ SSoT Monthly Monitoring Complete" -ForegroundColor Green
