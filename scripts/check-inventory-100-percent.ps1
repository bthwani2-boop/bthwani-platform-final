# ============================================
# BThwani Platform - 100% Digital Accuracy Check
# ============================================

$RepoRoot = Get-Location | Select-Object -ExpandProperty Path

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "100% Digital Accuracy Verification" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Get actual files from Git
Write-Host "[1] جلب الملفات الفعلية من Git..." -ForegroundColor Yellow
$gitFiles = git ls-files --full-name 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Error "Failed to get git files"
    exit 1
}

$actualFiles = @()
if ($gitFiles -is [array]) {
    $actualFiles = $gitFiles | Where-Object { $_.Trim() -ne '' }
} else {
    $actualFiles = ($gitFiles -split "`n") | Where-Object { $_.Trim() -ne '' }
}

$actualCount = $actualFiles.Count
Write-Host "  ✓ Git tracked files: $actualCount" -ForegroundColor Green

# Read JSON inventory
Write-Host "`n[2] قراءة ملف الجرد JSON..." -ForegroundColor Yellow
$jsonPath = Join-Path $RepoRoot "registry\FILE_INVENTORY_COMPLETE.json"
if (-not (Test-Path $jsonPath)) {
    Write-Error "JSON inventory not found"
    exit 1
}

$jsonContent = Get-Content $jsonPath -Raw | ConvertFrom-Json
$jsonFiles = $jsonContent.files | ForEach-Object { $_.path }
$jsonCount = $jsonFiles.Count
Write-Host "  ✓ JSON inventory files: $jsonCount" -ForegroundColor Green

# Read TXT inventory
Write-Host "`n[3] قراءة ملف الجرد TXT..." -ForegroundColor Yellow
$txtPath = Join-Path $RepoRoot "registry\FILE_INVENTORY_COMPLETE.txt"
if (-not (Test-Path $txtPath)) {
    Write-Error "TXT inventory not found"
    exit 1
}

$txtContent = Get-Content $txtPath
$txtFiles = $txtContent | Where-Object { $_.Trim() -ne '' }
$txtCount = $txtFiles.Count
Write-Host "  ✓ TXT inventory files: $txtCount" -ForegroundColor Green

# Compare
Write-Host "`n[4] المقارنة الرقمية الدقيقة..." -ForegroundColor Yellow

$actualSet = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
$actualFiles | ForEach-Object { $actualSet.Add($_) | Out-Null }

$jsonSet = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
$jsonFiles | ForEach-Object { $jsonSet.Add($_) | Out-Null }

$txtSet = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
$txtFiles | ForEach-Object { $txtSet.Add($_) | Out-Null }

# Find differences
$missingInJson = @()
$extraInJson = @()
$missingInTxt = @()
$extraInTxt = @()

foreach ($file in $actualFiles) {
    if (-not $jsonSet.Contains($file)) {
        $missingInJson += $file
    }
    if (-not $txtSet.Contains($file)) {
        $missingInTxt += $file
    }
}

foreach ($file in $jsonFiles) {
    if (-not $actualSet.Contains($file)) {
        $extraInJson += $file
    }
}

foreach ($file in $txtFiles) {
    if (-not $actualSet.Contains($file)) {
        $extraInTxt += $file
    }
}

# Results
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "RESULTS | النتائج:" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$isAccurate = $true

# Count check
Write-Host "Count Comparison:" -ForegroundColor Yellow
Write-Host "  Git:    $actualCount" -ForegroundColor Gray
Write-Host "  JSON:   $jsonCount" -ForegroundColor Gray
Write-Host "  TXT:    $txtCount" -ForegroundColor Gray
Write-Host ""

if ($actualCount -eq $jsonCount -and $actualCount -eq $txtCount) {
    Write-Host "  ✓ Count: MATCH" -ForegroundColor Green
} else {
    Write-Host "  ✗ Count: MISMATCH" -ForegroundColor Red
    $isAccurate = $false
}

Write-Host ""

# Content check
Write-Host "Content Comparison:" -ForegroundColor Yellow

if ($missingInJson.Count -eq 0 -and $extraInJson.Count -eq 0) {
    Write-Host "  ✓ JSON: 100% MATCH" -ForegroundColor Green
} else {
    Write-Host "  ✗ JSON: MISMATCH" -ForegroundColor Red
    $isAccurate = $false
    if ($missingInJson.Count -gt 0) {
        Write-Host "    - Missing in JSON: $($missingInJson.Count)" -ForegroundColor Yellow
    }
    if ($extraInJson.Count -gt 0) {
        Write-Host "    - Extra in JSON: $($extraInJson.Count)" -ForegroundColor Yellow
    }
}

if ($missingInTxt.Count -eq 0 -and $extraInTxt.Count -eq 0) {
    Write-Host "  ✓ TXT:  100% MATCH" -ForegroundColor Green
} else {
    Write-Host "  ✗ TXT:  MISMATCH" -ForegroundColor Red
    $isAccurate = $false
    if ($missingInTxt.Count -gt 0) {
        Write-Host "    - Missing in TXT: $($missingInTxt.Count)" -ForegroundColor Yellow
    }
    if ($extraInTxt.Count -gt 0) {
        Write-Host "    - Extra in TXT: $($extraInTxt.Count)" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan

if ($isAccurate) {
    Write-Host "✓ دقة 100% - جميع الملفات متطابقة!" -ForegroundColor Green
    Write-Host "✓ 100% ACCURATE - All files match!" -ForegroundColor Green
} else {
    Write-Host "✗ عدم تطابق - الملفات غير دقيقة 100%" -ForegroundColor Red
    Write-Host "✗ NOT 100% ACCURATE - Mismatches found" -ForegroundColor Red
    Write-Host ""
    Write-Host "To fix, run:" -ForegroundColor Yellow
    Write-Host "  pwsh -ExecutionPolicy Bypass -File scripts\generate-complete-file-inventory.ps1" -ForegroundColor Cyan
}

Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
