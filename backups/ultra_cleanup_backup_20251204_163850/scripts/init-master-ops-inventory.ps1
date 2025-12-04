Param()

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $repoRoot

Write-Host "============================================================"
Write-Host "  BThwani - Init MASTER_OPS_INVENTORY_raw.csv (Headers only)"
Write-Host "  RepoRoot : $repoRoot"
Write-Host ("  Time     : {0}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"))
Write-Host "============================================================"

$reportsDir = Join-Path $repoRoot "reports"
$opsFullDir = Join-Path $reportsDir "ops-full"
$inventoryPath = Join-Path $opsFullDir "MASTER_OPS_INVENTORY_raw.csv"

# إنشاء مجلدات التقارير لو غير موجودة
if (-not (Test-Path $reportsDir)) {
    New-Item -ItemType Directory -Path $reportsDir | Out-Null
    Write-Host "[INFO] Created directory: $reportsDir"
}

if (-not (Test-Path $opsFullDir)) {
    New-Item -ItemType Directory -Path $opsFullDir | Out-Null
    Write-Host "[INFO] Created directory: $opsFullDir"
}

# رؤوس الأعمدة المعتمدة للـ Master Inventory
$headers = @(
    "Source",          # من أين جاءت العملية؟ (OpenAPI | TRACE | Screens | Routes | GAPS | Manual ...)
    "System",          # النظام أو الـ Surface System (User App API, Web App API, DSH, HUB_DASH_OPS_TRACEABILITY ...)
    "ServiceCode",     # الخدمة (DSH, KNZ, AMN, ...)
    "SurfaceType",     # نوع السطح (APP_USER | WEB_APP | WEBSITE | DASHBOARD | ...)
    "SurfaceId",       # معرف الشاشة/التبويب (SCREEN_*, TAB_*, HUB_*, ...)
    "Route",           # المسار (API أو Web) مثل /api/dls/orders/{id}
    "Method",          # الطريقة (GET/POST/PUT/... أو فارغة لـ UI-only)
    "OperationIdRaw",  # الـ opId الخام من OpenAPI أو التقارير
    "CanonicalOpCode", # الكود الموحد النهائي (سيمتلئ في مرحلة لاحقة)
    "FlowName",        # اسم التدفق/العملية من SCREENS/TRACE إن وجد
    "Bucket",          # إن كانت العملية من تقارير GAPS/Parity (B_UI_ONLY_NO_OAS, E_MISSING_RUNTIME_VARS, ...)
    "GapStatus",       # حالة الفجوة (pending/ready/done...) في مراحل لاحقة
    "Owner",           # مالك العملية (Ops / Product / Tech ...) لاحقًا
    "Priority",        # أولوية المعالجة (P0/P1/P2/P3 ...)
    "Notes"            # ملاحظات إضافية
)

$headerLine = ($headers -join ",")

if (Test-Path $inventoryPath) {
    $existingContent = Get-Content -Path $inventoryPath -ErrorAction SilentlyContinue

    if ($existingContent -and $existingContent.Length -gt 0) {
        Write-Host "[INFO] MASTER_OPS_INVENTORY_raw.csv already exists and is not empty. No overwrite." -ForegroundColor Yellow
        Write-Host "[INFO] First existing line:"
        $existingContent | Select-Object -First 1
    }
    else {
        Write-Host "[INFO] File exists but empty. Writing headers..."
        $headerLine | Set-Content -Path $inventoryPath -Encoding UTF8
        Write-Host "[OK] Headers written to: $inventoryPath" -ForegroundColor Green
    }
}
else {
    Write-Host "[INFO] Creating new MASTER_OPS_INVENTORY_raw.csv with headers..."
    $headerLine | Set-Content -Path $inventoryPath -Encoding UTF8
    Write-Host "[OK] File created with headers: $inventoryPath" -ForegroundColor Green
}

Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [DEBUG] Current MASTER_OPS_INVENTORY_raw.csv (first 3 lines)"
Write-Host "------------------------------------------------------------"

if (Test-Path $inventoryPath) {
    Get-Content -Path $inventoryPath | Select-Object -First 3
}
else {
    Write-Host "[WARN] File not found after init (unexpected)." -ForegroundColor Yellow
}

Write-Host ""
Write-Host " [DONE] Init step completed. This file هو نقطة الجرد الموحّدة."
Write-Host "        في الخطوات القادمة سنبدأ بتعبئته من OpenAPI/TRACE/SCREENS/GAPS."
Write-Host "============================================================"
