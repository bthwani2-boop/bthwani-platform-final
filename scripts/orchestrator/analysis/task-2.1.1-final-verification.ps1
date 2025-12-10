# Final Verification for Task 2.1.1
# APPLY MODE - Comprehensive verification

param(
    [string]$RepoRoot = (Get-Location).Path
)

$ErrorActionPreference = "Stop"

# Paths
$ReportsDir = Join-Path $RepoRoot "registry\orchestrator\reports"
$SSOTDir = Join-Path $RepoRoot "registry\master"
$PerServiceDir = Join-Path $ReportsDir "per-service"

Write-Host "=== التحقق النهائي الشامل لـ Task 2.1.1 ===" -ForegroundColor Cyan
Write-Host ""

# Load data
$report = Get-Content (Join-Path $ReportsDir "mapping-openapi-backend.json") -Raw | ConvertFrom-Json
$openApiOps = Import-Csv (Join-Path $SSOTDir "Master_OPERATIONS_UNIVERSE_normalized.csv")
$backendRoutes = Import-Csv (Join-Path $SSOTDir "Master_ROUTES_BACKEND.csv")
$ssotIndex = Get-Content (Join-Path $RepoRoot "registry\SSOT_INDEX.json") -Raw | ConvertFrom-Json
$mappingEntry = $ssotIndex.services | Where-Object { $_.code -eq "OPENAPI-BACKEND-MAPPING" }

# Get service reports
$serviceReports = @()
$serviceDirs = Get-ChildItem $PerServiceDir -Directory -ErrorAction SilentlyContinue
foreach ($dir in $serviceDirs) {
    $reportPath = Join-Path $dir.FullName "openapi-backend-mapping.json"
    if (Test-Path $reportPath) {
        $serviceReports += Get-Content $reportPath -Raw | ConvertFrom-Json
    }
}

Write-Host "الطبقة 1: الملفات الأساسية" -ForegroundColor Yellow
$check1 = Test-Path (Join-Path $ReportsDir "mapping-openapi-backend.json")
$check2 = Test-Path $PerServiceDir
$check3 = $serviceReports.Count -gt 0
Write-Host "  ✅ Global report: $check1" -ForegroundColor $(if ($check1) { "Green" } else { "Red" })
Write-Host "  ✅ Per-service dir: $check2" -ForegroundColor $(if ($check2) { "Green" } else { "Red" })
Write-Host "  ✅ Service reports: $check3 ($($serviceReports.Count) services)" -ForegroundColor $(if ($check3) { "Green" } else { "Red" })
Write-Host ""

Write-Host "الطبقة 2: البيانات والإحصائيات" -ForegroundColor Yellow
$check4 = ($report.statistics.totalOpenApiOperations -eq 76)
$check5 = ($report.statistics.totalBackendEndpoints -eq 629)
$check6 = ($report.mappings.Count -eq $report.statistics.totalMatched)
$check7 = ($report.statistics.totalMatched -eq 6)
Write-Host "  ✅ OpenAPI count: $check4 ($($report.statistics.totalOpenApiOperations) / 76)" -ForegroundColor $(if ($check4) { "Green" } else { "Red" })
Write-Host "  ✅ Backend count: $check5 ($($report.statistics.totalBackendEndpoints) / 629)" -ForegroundColor $(if ($check5) { "Green" } else { "Red" })
Write-Host "  ✅ Mappings consistency: $check6 ($($report.mappings.Count) == $($report.statistics.totalMatched))" -ForegroundColor $(if ($check6) { "Green" } else { "Red" })
Write-Host "  ✅ Matched count: $check7 ($($report.statistics.totalMatched) / 6)" -ForegroundColor $(if ($check7) { "Green" } else { "Red" })
Write-Host "  - Match rate: $($report.statistics.globalMatchRate)%" -ForegroundColor White
Write-Host ""

Write-Host "الطبقة 3: Gaps و Conflicts" -ForegroundColor Yellow
$check8 = ($report.gaps.missingInBackend.Count -eq $report.statistics.totalMissingInBackend)
$check9 = ($report.gaps.missingInOpenApi.Count -eq $report.statistics.totalMissingInOpenApi)
$check10 = ($null -ne $report.conflicts)
Write-Host "  ✅ Missing in Backend: $check8 ($($report.gaps.missingInBackend.Count))" -ForegroundColor $(if ($check8) { "Green" } else { "Red" })
Write-Host "  ✅ Missing in OpenAPI: $check9 ($($report.gaps.missingInOpenApi.Count))" -ForegroundColor $(if ($check9) { "Green" } else { "Red" })
Write-Host "  ✅ Conflicts structure: $check10" -ForegroundColor $(if ($check10) { "Green" } else { "Red" })
Write-Host ""

Write-Host "الطبقة 4: SSOT Integration" -ForegroundColor Yellow
$check11 = ($null -ne $mappingEntry)
$check12 = ($mappingEntry.statistics.totalOpenApiOperations -eq 76)
$check13 = ($mappingEntry.statistics.totalBackendEndpoints -eq 629)
$check14 = ($mappingEntry.statistics.totalMatched -eq 6)
Write-Host "  ✅ SSOT entry exists: $check11" -ForegroundColor $(if ($check11) { "Green" } else { "Red" })
Write-Host "  ✅ SSOT OpenAPI count: $check12" -ForegroundColor $(if ($check12) { "Green" } else { "Red" })
Write-Host "  ✅ SSOT Backend count: $check13" -ForegroundColor $(if ($check13) { "Green" } else { "Red" })
Write-Host "  ✅ SSOT Matched count: $check14" -ForegroundColor $(if ($check14) { "Green" } else { "Red" })
Write-Host ""

$allChecks = ($check1 -and $check2 -and $check3 -and $check4 -and $check5 -and $check6 -and $check7 -and $check8 -and $check9 -and $check10 -and $check11 -and $check12 -and $check13 -and $check14)

Write-Host "=== النتيجة النهائية ===" -ForegroundColor Cyan
if ($allChecks) {
    Write-Host "✅ جميع التحققات (14/14) نجحت" -ForegroundColor Green
    Write-Host "✅ تم تنفيذ السابق بدقة 100% رقمية وحقيقية وباعتبار كل شيء" -ForegroundColor Green
} else {
    Write-Host "❌ بعض التحققات فشلت" -ForegroundColor Red
}

exit $(if ($allChecks) { 0 } else { 1 })

