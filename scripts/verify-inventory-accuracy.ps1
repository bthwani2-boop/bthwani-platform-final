# ============================================
# BThwani Platform - Inventory Accuracy Verification (100% Digital)
# ============================================
# التحقق من دقة ملفات الجرد بدقة 100% رقمية
# ============================================

param(
    [switch]$Fix,
    [switch]$Verbose,
    [switch]$Help
)

$ErrorActionPreference = "Continue"
$RepoRoot = Get-Location | Select-Object -ExpandProperty Path

if ($Help) {
    Write-Host @"
BThwani Platform - Inventory Accuracy Verification (100% Digital)

الاستخدام:
  .\verify-inventory-accuracy.ps1              # التحقق فقط
  .\verify-inventory-accuracy.ps1 -Fix        # التحقق + إصلاح تلقائي
  .\verify-inventory-accuracy.ps1 -Verbose    # عرض تفاصيل إضافية
  .\verify-inventory-accuracy.ps1 -Help       # عرض هذه المساعدة

"@
    exit 0
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Inventory Accuracy Verification (100% Digital)" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Repository: $RepoRoot" -ForegroundColor Green
Write-Host ""

# ============================================
# Step 1: Get Actual Files from Git
# ============================================

Write-Host "[STEP 1] جلب الملفات الفعلية من Git..." -ForegroundColor Yellow
Write-Host "        Getting actual files from Git..." -ForegroundColor Gray

$gitFilesOutput = git ls-files --full-name 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Error "❌ Failed to get git files: $gitFilesOutput"
    exit 1
}

$actualFiles = @()
if ($gitFilesOutput) {
    if ($gitFilesOutput -is [array]) {
        $actualFiles = $gitFilesOutput | Where-Object { $_.Trim() -ne '' }
    } else {
        $actualFiles = ($gitFilesOutput -split "`n") | Where-Object { $_.Trim() -ne '' }
    }
}

$actualCount = $actualFiles.Count
Write-Host "  ✓ Found $actualCount tracked files in Git" -ForegroundColor Green
Write-Host ""

# ============================================
# Step 2: Read Inventory Files
# ============================================

Write-Host "[STEP 2] قراءة ملفات الجرد..." -ForegroundColor Yellow
Write-Host "        Reading inventory files..." -ForegroundColor Gray

$InventoryJsonPath = Join-Path $RepoRoot "registry\FILE_INVENTORY_COMPLETE.json"
$InventoryTxtPath = Join-Path $RepoRoot "registry\FILE_INVENTORY_COMPLETE.txt"

$inventoryJsonFiles = @()
$inventoryTxtFiles = @()

# Read JSON
if (Test-Path $InventoryJsonPath) {
    try {
        $jsonContent = Get-Content $InventoryJsonPath -Raw | ConvertFrom-Json
        $inventoryJsonFiles = $jsonContent.files | ForEach-Object { $_.path }
        $jsonCount = $inventoryJsonFiles.Count
        Write-Host "  ✓ JSON inventory: $jsonCount files" -ForegroundColor Green
    } catch {
        Write-Error "❌ Error reading JSON inventory: $_"
        exit 1
    }
} else {
    Write-Error "❌ JSON inventory file not found: $InventoryJsonPath"
    exit 1
}

# Read TXT
if (Test-Path $InventoryTxtPath) {
    try {
        $txtContent = Get-Content $InventoryTxtPath
        $inventoryTxtFiles = $txtContent | Where-Object { $_.Trim() -ne '' }
        $txtCount = $inventoryTxtFiles.Count
        Write-Host "  ✓ TXT inventory: $txtCount files" -ForegroundColor Green
    } catch {
        Write-Error "❌ Error reading TXT inventory: $_"
        exit 1
    }
} else {
    Write-Error "❌ TXT inventory file not found: $InventoryTxtPath"
    exit 1
}

Write-Host ""

# ============================================
# Step 3: Compare (100% Digital Accuracy)
# ============================================

Write-Host "[STEP 3] المقارنة الرقمية الدقيقة 100%..." -ForegroundColor Yellow
Write-Host "        100% Digital Accuracy Comparison..." -ForegroundColor Gray

# Convert to sets for comparison
$actualSet = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
foreach ($file in $actualFiles) {
    $actualSet.Add($file) | Out-Null
}

$jsonSet = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
foreach ($file in $inventoryJsonFiles) {
    $jsonSet.Add($file) | Out-Null
}

$txtSet = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
foreach ($file in $inventoryTxtFiles) {
    $txtSet.Add($file) | Out-Null
}

# Find differences
$inGitNotInJson = @()
$inJsonNotInGit = @()
$inGitNotInTxt = @()
$inTxtNotInGit = @()

foreach ($file in $actualFiles) {
    if (-not $jsonSet.Contains($file)) {
        $inGitNotInJson += $file
    }
    if (-not $txtSet.Contains($file)) {
        $inGitNotInTxt += $file
    }
}

foreach ($file in $inventoryJsonFiles) {
    if (-not $actualSet.Contains($file)) {
        $inJsonNotInGit += $file
    }
}

foreach ($file in $inventoryTxtFiles) {
    if (-not $actualSet.Contains($file)) {
        $inTxtNotInGit += $file
    }
}

# ============================================
# Step 4: Report Results
# ============================================

Write-Host "[RESULTS] النتائج:" -ForegroundColor Yellow
Write-Host ""

$allAccurate = $true

# Count comparison
Write-Host "  Count Comparison:" -ForegroundColor Cyan
Write-Host "    Git tracked files:     $actualCount" -ForegroundColor Gray
Write-Host "    JSON inventory files: $($inventoryJsonFiles.Count)" -ForegroundColor Gray
Write-Host "    TXT inventory files:   $($inventoryTxtFiles.Count)" -ForegroundColor Gray
Write-Host ""

if ($actualCount -eq $inventoryJsonFiles.Count -and $actualCount -eq $inventoryTxtFiles.Count) {
    Write-Host "  ✓ Count Match: All counts match!" -ForegroundColor Green
} else {
    Write-Host "  ✗ Count Mismatch:" -ForegroundColor Red
    if ($actualCount -ne $inventoryJsonFiles.Count) {
        Write-Host "    - Git vs JSON: $actualCount vs $($inventoryJsonFiles.Count) (difference: $($actualCount - $inventoryJsonFiles.Count))" -ForegroundColor Yellow
        $allAccurate = $false
    }
    if ($actualCount -ne $inventoryTxtFiles.Count) {
        Write-Host "    - Git vs TXT: $actualCount vs $($inventoryTxtFiles.Count) (difference: $($actualCount - $inventoryTxtFiles.Count))" -ForegroundColor Yellow
        $allAccurate = $false
    }
}

Write-Host ""

# Content comparison
Write-Host "  Content Comparison:" -ForegroundColor Cyan

if ($inGitNotInJson.Count -eq 0 -and $inJsonNotInGit.Count -eq 0) {
    Write-Host "    ✓ JSON: Perfect match with Git!" -ForegroundColor Green
} else {
    Write-Host "    ✗ JSON: Mismatches found!" -ForegroundColor Red
    $allAccurate = $false
    if ($inGitNotInJson.Count -gt 0) {
        Write-Host "      - Files in Git but NOT in JSON: $($inGitNotInJson.Count)" -ForegroundColor Yellow
        if ($Verbose -and $inGitNotInJson.Count -le 20) {
            $inGitNotInJson | ForEach-Object { Write-Host "        • $_" -ForegroundColor Gray }
        } elseif ($inGitNotInJson.Count -gt 20) {
            Write-Host "        (showing first 10)" -ForegroundColor Gray
            $inGitNotInJson | Select-Object -First 10 | ForEach-Object { Write-Host "        • $_" -ForegroundColor Gray }
        }
    }
    if ($inJsonNotInGit.Count -gt 0) {
        Write-Host "      - Files in JSON but NOT in Git: $($inJsonNotInGit.Count)" -ForegroundColor Yellow
        if ($Verbose -and $inJsonNotInGit.Count -le 20) {
            $inJsonNotInGit | ForEach-Object { Write-Host "        • $_" -ForegroundColor Gray }
        } elseif ($inJsonNotInGit.Count -gt 20) {
            Write-Host "        (showing first 10)" -ForegroundColor Gray
            $inJsonNotInGit | Select-Object -First 10 | ForEach-Object { Write-Host "        • $_" -ForegroundColor Gray }
        }
    }
}

if ($inGitNotInTxt.Count -eq 0 -and $inTxtNotInGit.Count -eq 0) {
    Write-Host "    ✓ TXT: Perfect match with Git!" -ForegroundColor Green
} else {
    Write-Host "    ✗ TXT: Mismatches found!" -ForegroundColor Red
    $allAccurate = $false
    if ($inGitNotInTxt.Count -gt 0) {
        Write-Host "      - Files in Git but NOT in TXT: $($inGitNotInTxt.Count)" -ForegroundColor Yellow
        if ($Verbose -and $inGitNotInTxt.Count -le 20) {
            $inGitNotInTxt | ForEach-Object { Write-Host "        • $_" -ForegroundColor Gray }
        } elseif ($inGitNotInTxt.Count -gt 20) {
            Write-Host "        (showing first 10)" -ForegroundColor Gray
            $inGitNotInTxt | Select-Object -First 10 | ForEach-Object { Write-Host "        • $_" -ForegroundColor Gray }
        }
    }
    if ($inTxtNotInGit.Count -gt 0) {
        Write-Host "      - Files in TXT but NOT in Git: $($inTxtNotInGit.Count)" -ForegroundColor Yellow
        if ($Verbose -and $inTxtNotInGit.Count -le 20) {
            $inTxtNotInGit | ForEach-Object { Write-Host "        • $_" -ForegroundColor Gray }
        } elseif ($inTxtNotInGit.Count -gt 20) {
            Write-Host "        (showing first 10)" -ForegroundColor Gray
            $inTxtNotInGit | Select-Object -First 10 | ForEach-Object { Write-Host "        • $_" -ForegroundColor Gray }
        }
    }
}

Write-Host ""

# ============================================
# Step 5: Final Verdict
# ============================================

Write-Host "========================================" -ForegroundColor Cyan

if ($allAccurate) {
    Write-Host "✓ دقة 100% - جميع الملفات متطابقة!" -ForegroundColor Green
    Write-Host "✓ 100% Accurate - All files match!" -ForegroundColor Green
    Write-Host ""
    Write-Host "  Total Files: $actualCount" -ForegroundColor Gray
    Write-Host "  JSON Match: ✓" -ForegroundColor Green
    Write-Host "  TXT Match: ✓" -ForegroundColor Green
} else {
    Write-Host "✗ عدم تطابق - الملفات غير دقيقة 100%" -ForegroundColor Red
    Write-Host "✗ Mismatch - Files are NOT 100% accurate" -ForegroundColor Red
    Write-Host ""
    Write-Host "  Issues Found:" -ForegroundColor Yellow
    if ($inGitNotInJson.Count -gt 0) {
        Write-Host "    - $($inGitNotInJson.Count) files in Git but missing in JSON" -ForegroundColor Yellow
    }
    if ($inJsonNotInGit.Count -gt 0) {
        Write-Host "    - $($inJsonNotInGit.Count) files in JSON but not in Git" -ForegroundColor Yellow
    }
    if ($inGitNotInTxt.Count -gt 0) {
        Write-Host "    - $($inGitNotInTxt.Count) files in Git but missing in TXT" -ForegroundColor Yellow
    }
    if ($inTxtNotInGit.Count -gt 0) {
        Write-Host "    - $($inTxtNotInGit.Count) files in TXT but not in Git" -ForegroundColor Yellow
    }
    
    if ($Fix) {
        Write-Host ""
        Write-Host "[FIX] إصلاح تلقائي..." -ForegroundColor Yellow
        Write-Host "      Auto-fixing..." -ForegroundColor Gray
        
        $InventoryScript = Join-Path $RepoRoot "scripts\generate-complete-file-inventory.ps1"
        if (Test-Path $InventoryScript) {
            try {
                & pwsh -ExecutionPolicy Bypass -File $InventoryScript
                if ($LASTEXITCODE -eq 0) {
                    Write-Host "  ✓ تم تحديث الجرد بنجاح" -ForegroundColor Green
                    Write-Host ""
                    Write-Host "  [VERIFY] إعادة التحقق..." -ForegroundColor Yellow
                    & pwsh -ExecutionPolicy Bypass -File $PSCommandPath -Verbose:$Verbose
                } else {
                    Write-Host "  ✗ فشل تحديث الجرد" -ForegroundColor Red
                }
            } catch {
                Write-Host "  ✗ فشل تحديث الجرد: $_" -ForegroundColor Red
            }
        } else {
            Write-Host "  ✗ لم يتم العثور على سكربت الجرد" -ForegroundColor Red
        }
    } else {
        Write-Host ""
        Write-Host "  💡 Tip: Run with -Fix to auto-update inventory" -ForegroundColor Cyan
        Write-Host "         أو استخدم -Fix لتحديث الجرد تلقائياً" -ForegroundColor Cyan
    }
}

Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
