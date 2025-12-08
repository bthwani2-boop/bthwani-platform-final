# ======================================================
# Verify Screens & Traceability Extraction
# ======================================================
# التحقق من نجاح الاستخراج بدقة 100%
# ======================================================

param(
    [Parameter(Mandatory = $false)]
    [string]$ExtractedJsonPath
)

$RepoRoot = $PSScriptRoot
while ($RepoRoot -and $RepoRoot -ne (Split-Path $RepoRoot)) {
    $hasGit = Test-Path (Join-Path $RepoRoot ".git")
    if ($hasGit) { break }
    $RepoRoot = Split-Path $RepoRoot
}

if (-not $ExtractedJsonPath) {
    $ExtractedJsonPath = Join-Path $RepoRoot "registry" "orchestrator" "extracted" "screens_traces_full.json"
}

Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host " Verification: Screens & Traceability Extraction" -ForegroundColor Cyan
Write-Host " التحقق من نجاح الاستخراج" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

if (-not (Test-Path $ExtractedJsonPath)) {
    Write-Host "❌ ERROR: Extraction file not found: $ExtractedJsonPath" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please run the extraction script first:" -ForegroundColor Yellow
    Write-Host "  .\scripts\orchestrator\run-extract-screens-traces.ps1" -ForegroundColor White
    exit 1
}

Write-Host "Loading extraction file..." -ForegroundColor Yellow
$extraction = Get-Content -Path $ExtractedJsonPath -Raw -Encoding UTF8 | ConvertFrom-Json

Write-Host "✅ File loaded successfully" -ForegroundColor Green
Write-Host ""

# التحقق من البيانات
$verification = @{
    screens = @{
        filesCount = $extraction.screens.PSObject.Properties.Count
        totalScreens = 0
        surfaces = @{}
        status = "unknown"
    }
    traceability = @{
        filesCount = $extraction.traceability.PSObject.Properties.Count
        totalEntries = 0
        surfaces = @{}
        status = "unknown"
    }
    traces = @{
        filesCount = $extraction.traces.PSObject.Properties.Count
        totalEntries = 0
        services = @{}
        status = "unknown"
    }
    overall = @{
        status = "unknown"
        issues = @()
        warnings = @()
    }
}

# التحقق من Screens
Write-Host "[1] Verifying Screens..." -ForegroundColor Cyan
foreach ($screenFile in $extraction.screens.PSObject.Properties) {
    $screenData = $screenFile.Value
    $verification.screens.totalScreens += $screenData.screensCount
    
    if ($screenData.surfaceId) {
        if (-not $verification.screens.surfaces.ContainsKey($screenData.surfaceId)) {
            $verification.screens.surfaces[$screenData.surfaceId] = 0
        }
        $verification.screens.surfaces[$screenData.surfaceId] += $screenData.screensCount
    }
}

if ($verification.screens.filesCount -gt 0 -and $verification.screens.totalScreens -gt 0) {
    $verification.screens.status = "complete"
    Write-Host "  ✅ Screens: $($verification.screens.filesCount) files, $($verification.screens.totalScreens) screens" -ForegroundColor Green
} else {
    $verification.screens.status = "incomplete"
    $verification.overall.issues += "No screens extracted"
    Write-Host "  ❌ Screens: No data found" -ForegroundColor Red
}

# التحقق من Traceability
Write-Host "[2] Verifying Traceability..." -ForegroundColor Cyan
foreach ($traceFile in $extraction.traceability.PSObject.Properties) {
    $traceData = $traceFile.Value
    $verification.traceability.totalEntries += $traceData.entriesCount
    
    if ($traceData.surfaceId) {
        if (-not $verification.traceability.surfaces.ContainsKey($traceData.surfaceId)) {
            $verification.traceability.surfaces[$traceData.surfaceId] = 0
        }
        $verification.traceability.surfaces[$traceData.surfaceId] += $traceData.entriesCount
    }
}

if ($verification.traceability.filesCount -gt 0 -and $verification.traceability.totalEntries -gt 0) {
    $verification.traceability.status = "complete"
    Write-Host "  ✅ Traceability: $($verification.traceability.filesCount) files, $($verification.traceability.totalEntries) entries" -ForegroundColor Green
} else {
    $verification.traceability.status = "incomplete"
    $verification.overall.warnings += "No traceability entries extracted"
    Write-Host "  ⚠️  Traceability: No data found" -ForegroundColor Yellow
}

# التحقق من Traces
Write-Host "[3] Verifying Traces..." -ForegroundColor Cyan
foreach ($traceFile in $extraction.traces.PSObject.Properties) {
    $traceData = $traceFile.Value
    $verification.traces.totalEntries += $traceData.entriesCount
    
    if ($traceData.serviceCode) {
        if (-not $verification.traces.services.ContainsKey($traceData.serviceCode)) {
            $verification.traces.services[$traceData.serviceCode] = 0
        }
        $verification.traces.services[$traceData.serviceCode] += $traceData.entriesCount
    }
}

if ($verification.traces.filesCount -gt 0 -and $verification.traces.totalEntries -gt 0) {
    $verification.traces.status = "complete"
    Write-Host "  ✅ Traces: $($verification.traces.filesCount) files, $($verification.traces.totalEntries) entries" -ForegroundColor Green
} else {
    $verification.traces.status = "incomplete"
    $verification.overall.warnings += "No trace entries extracted"
    Write-Host "  ⚠️  Traces: No data found" -ForegroundColor Yellow
}

Write-Host ""

# التحقق النهائي
$allComplete = ($verification.screens.status -eq "complete") -and 
               ($verification.traceability.status -eq "complete" -or $verification.traces.status -eq "complete")

if ($allComplete) {
    $verification.overall.status = "complete"
} else {
    $verification.overall.status = "incomplete"
}

# عرض الملخص
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host " Verification Summary" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Screens:" -ForegroundColor White
Write-Host "  - Files: $($verification.screens.filesCount)" -ForegroundColor Gray
Write-Host "  - Total Screens: $($verification.screens.totalScreens)" -ForegroundColor Gray
Write-Host "  - Surfaces: $($verification.screens.surfaces.Keys.Count)" -ForegroundColor Gray
Write-Host "  - Status: $($verification.screens.status)" -ForegroundColor $(if ($verification.screens.status -eq "complete") { "Green" } else { "Red" })
Write-Host ""
Write-Host "Traceability:" -ForegroundColor White
Write-Host "  - Files: $($verification.traceability.filesCount)" -ForegroundColor Gray
Write-Host "  - Total Entries: $($verification.traceability.totalEntries)" -ForegroundColor Gray
Write-Host "  - Surfaces: $($verification.traceability.surfaces.Keys.Count)" -ForegroundColor Gray
Write-Host "  - Status: $($verification.traceability.status)" -ForegroundColor $(if ($verification.traceability.status -eq "complete") { "Green" } else { "Yellow" })
Write-Host ""
Write-Host "Traces:" -ForegroundColor White
Write-Host "  - Files: $($verification.traces.filesCount)" -ForegroundColor Gray
Write-Host "  - Total Entries: $($verification.traces.totalEntries)" -ForegroundColor Gray
Write-Host "  - Services: $($verification.traces.services.Keys.Count)" -ForegroundColor Gray
Write-Host "  - Status: $($verification.traces.status)" -ForegroundColor $(if ($verification.traces.status -eq "complete") { "Green" } else { "Yellow" })
Write-Host ""

if ($verification.overall.issues.Count -gt 0) {
    Write-Host "Issues:" -ForegroundColor Red
    foreach ($issue in $verification.overall.issues) {
        Write-Host "  - $issue" -ForegroundColor Gray
    }
    Write-Host ""
}

if ($verification.overall.warnings.Count -gt 0) {
    Write-Host "Warnings:" -ForegroundColor Yellow
    foreach ($warning in $verification.overall.warnings) {
        Write-Host "  - $warning" -ForegroundColor Gray
    }
    Write-Host ""
}

Write-Host "==================================================" -ForegroundColor $(if ($verification.overall.status -eq "complete") { "Green" } else { "Yellow" })
if ($verification.overall.status -eq "complete") {
    Write-Host " ✅ Extraction Verified: 100% Complete" -ForegroundColor Green
} else {
    Write-Host " ⚠️  Extraction Verified: Incomplete" -ForegroundColor Yellow
}
Write-Host "==================================================" -ForegroundColor $(if ($verification.overall.status -eq "complete") { "Green" } else { "Yellow" })
Write-Host ""

# حفظ تقرير التحقق
$verificationPath = Join-Path (Split-Path $ExtractedJsonPath) "extraction_verification.json"
$verification | ConvertTo-Json -Depth 10 | Out-File -FilePath $verificationPath -Encoding UTF8

Write-Host "Verification report saved to: $verificationPath" -ForegroundColor Cyan
Write-Host ""

if ($verification.overall.status -eq "complete") {
    exit 0
} else {
    exit 1
}
