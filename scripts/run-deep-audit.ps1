# ============================================
# BThwani Platform - Deep Audit Runner Script
# ============================================
# سكربت تشغيل الفحص العميق الشامل
# ============================================

param(
    [switch]$SkipInventory,
    [switch]$Verbose,
    [switch]$Help
)

$ErrorActionPreference = "Continue"

if ($Help) {
    Write-Host @"
BThwani Platform - Deep Cross-Layer Audit Runner

الاستخدام:
  .\run-deep-audit.ps1              # تشغيل كامل (جرد + فحص)
  .\run-deep-audit.ps1 -SkipInventory  # فحص فقط (بدون تحديث الجرد)
  .\run-deep-audit.ps1 -Verbose       # عرض تفاصيل إضافية
  .\run-deep-audit.ps1 -Help          # عرض هذه المساعدة

الخيارات:
  -SkipInventory    تخطي تحديث جرد الملفات (أسرع)
  -Verbose          عرض تفاصيل إضافية أثناء التنفيذ
  -Help             عرض هذه المساعدة

"@
    exit 0
}

$RepoRoot = Get-Location | Select-Object -ExpandProperty Path

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "BThwani Platform - Deep Audit Runner" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Repository: $RepoRoot" -ForegroundColor Green
Write-Host ""

# Step 1: Update Inventory (unless skipped)
if (-not $SkipInventory) {
    Write-Host "[1/2] تحديث جرد الملفات..." -ForegroundColor Yellow
    Write-Host "      Updating file inventory..." -ForegroundColor Gray
    
    $InventoryScript = Join-Path $RepoRoot "scripts\generate-complete-file-inventory.ps1"
    if (Test-Path $InventoryScript) {
        try {
            & pwsh -ExecutionPolicy Bypass -File $InventoryScript
            if ($LASTEXITCODE -eq 0) {
                Write-Host "      ✓ تم تحديث الجرد بنجاح" -ForegroundColor Green
            } else {
                Write-Warning "      ⚠️  حدث خطأ أثناء تحديث الجرد (متابعة...)"

            }
        } catch {
            Write-Warning "      ⚠️  فشل تحديث الجرد: $_ (متابعة...)"
        }
    } else {
        Write-Warning "      ⚠️  لم يتم العثور على سكربت الجرد: $InventoryScript"
    }
    Write-Host ""
} else {
    Write-Host "[1/2] تخطي تحديث الجرد (--SkipInventory)" -ForegroundColor Yellow
    Write-Host ""
}

# Step 2: Run Deep Audit
Write-Host "[2/2] تشغيل الفحص العميق الشامل..." -ForegroundColor Yellow
Write-Host "      Running deep cross-layer audit..." -ForegroundColor Gray
Write-Host ""

$AuditScript = Join-Path $RepoRoot "scripts\deep-cross-layer-audit-comprehensive.ts"

if (-not (Test-Path $AuditScript)) {
    Write-Error "❌ لم يتم العثور على سكربت الفحص: $AuditScript"
    exit 1
}

# Build command - use pnpm tsx (now that tsx is installed)
$Command = "pnpm tsx `"$AuditScript`""
if (-not $SkipInventory) {
    $Command += " --update-inventory"
}

if ($Verbose) {
    Write-Host "Command: $Command" -ForegroundColor Gray
    Write-Host ""
}

# Execute
try {
    Invoke-Expression $Command
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "========================================" -ForegroundColor Cyan
        Write-Host "✓ اكتمل الفحص بنجاح!" -ForegroundColor Green
        Write-Host "✓ Audit completed successfully!" -ForegroundColor Green
        Write-Host "========================================" -ForegroundColor Cyan
        Write-Host ""
        
        # Show results
        Write-Host "التحقق من النتائج | Check Results:" -ForegroundColor Cyan
        Write-Host ""
        
        $SummaryPath = Join-Path $RepoRoot "registry\orchestrator\reports\deep-audit-summary.md"
        if (Test-Path $SummaryPath) {
            Write-Host "  ✓ Summary: $SummaryPath" -ForegroundColor Green
        }
        
        $JsonPath = Join-Path $RepoRoot "registry\orchestrator\reports\deep-audit-comprehensive.json"
        if (Test-Path $JsonPath) {
            $JsonSize = (Get-Item $JsonPath).Length / 1KB
            Write-Host "  ✓ Full Report: $JsonPath ($([math]::Round($JsonSize, 2)) KB)" -ForegroundColor Green
        }
        
        $CertPath = Join-Path $RepoRoot "registry\orchestrator\reports\DEEP_AUDIT_COMPLETE_CERTIFICATION.md"
        if (Test-Path $CertPath) {
            Write-Host "  ✓ Certificate: $CertPath" -ForegroundColor Green
        }
        
        Write-Host ""
    } else {
        Write-Warning "⚠️  انتهى السكربت برمز خروج: $LASTEXITCODE"
    }
} catch {
    Write-Error "❌ فشل تشغيل الفحص: $_"
    exit 1
}

Write-Host ""
