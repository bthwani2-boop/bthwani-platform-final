# ============================================
# BThwani Platform - Fix Inventory to 100% Accuracy
# ============================================

$RepoRoot = Get-Location | Select-Object -ExpandProperty Path

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Fixing Inventory to 100% Accuracy" -ForegroundColor Cyan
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

# Read current inventory
Write-Host "`n[2] قراءة الجرد الحالي..." -ForegroundColor Yellow
$jsonPath = Join-Path $RepoRoot "registry\FILE_INVENTORY_COMPLETE.json"
$txtPath = Join-Path $RepoRoot "registry\FILE_INVENTORY_COMPLETE.txt"

$currentJsonFiles = @()
if (Test-Path $jsonPath) {
    $jsonContent = Get-Content $jsonPath -Raw | ConvertFrom-Json
    $currentJsonFiles = $jsonContent.files | ForEach-Object { $_.path }
    Write-Host "  ✓ Current JSON: $($currentJsonFiles.Count) files" -ForegroundColor Gray
}

# Find missing files
Write-Host "`n[3] اكتشاف الملفات المفقودة..." -ForegroundColor Yellow
$actualSet = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
$actualFiles | ForEach-Object { $actualSet.Add($_) | Out-Null }

$currentSet = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
$currentJsonFiles | ForEach-Object { $currentSet.Add($_) | Out-Null }

$missingFiles = @()
foreach ($file in $actualFiles) {
    if (-not $currentSet.Contains($file)) {
        $missingFiles += $file
    }
}

if ($missingFiles.Count -gt 0) {
    Write-Host "  ⚠️  Found $($missingFiles.Count) missing files:" -ForegroundColor Yellow
    $missingFiles | Select-Object -First 10 | ForEach-Object {
        Write-Host "    • $_" -ForegroundColor Gray
    }
    if ($missingFiles.Count -gt 10) {
        Write-Host "    ... and $($missingFiles.Count - 10) more" -ForegroundColor Gray
    }
} else {
    Write-Host "  ✓ No missing files found" -ForegroundColor Green
}

Write-Host ""

# Update inventory
Write-Host "[4] تحديث الجرد..." -ForegroundColor Yellow
$InventoryScript = Join-Path $RepoRoot "scripts\generate-complete-file-inventory.ps1"
if (Test-Path $InventoryScript) {
    try {
        & pwsh -ExecutionPolicy Bypass -File $InventoryScript
        if ($LASTEXITCODE -eq 0) {
            Write-Host "  ✓ تم تحديث الجرد بنجاح" -ForegroundColor Green
        } else {
            Write-Host "  ✗ فشل تحديث الجرد (exit code: $LASTEXITCODE)" -ForegroundColor Red
            exit 1
        }
    } catch {
        Write-Error "Failed to update inventory: $_"
        exit 1
    }
} else {
    Write-Error "Inventory script not found: $InventoryScript"
    exit 1
}

Write-Host ""

# Verify again
Write-Host "[5] التحقق من الدقة بعد التحديث..." -ForegroundColor Yellow
Start-Sleep -Seconds 1

$newJsonContent = Get-Content $jsonPath -Raw | ConvertFrom-Json
$newJsonFiles = $newJsonContent.files | ForEach-Object { $_.path }
$newJsonCount = $newJsonFiles.Count

$newTxtContent = Get-Content $txtPath
$newTxtFiles = $newTxtContent | Where-Object { $_.Trim() -ne '' }
$newTxtCount = $newTxtFiles.Count

Write-Host "  Git:    $actualCount" -ForegroundColor Gray
Write-Host "  JSON:   $newJsonCount" -ForegroundColor Gray
Write-Host "  TXT:    $newTxtCount" -ForegroundColor Gray
Write-Host ""

if ($actualCount -eq $newJsonCount -and $actualCount -eq $newTxtCount) {
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "✓ دقة 100% - تم التحديث بنجاح!" -ForegroundColor Green
    Write-Host "✓ 100% ACCURATE - Updated successfully!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Cyan
} else {
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "⚠️  لا يزال هناك عدم تطابق" -ForegroundColor Yellow
    Write-Host "⚠️  Still has mismatches" -ForegroundColor Yellow
    Write-Host "========================================" -ForegroundColor Cyan
}

Write-Host ""
