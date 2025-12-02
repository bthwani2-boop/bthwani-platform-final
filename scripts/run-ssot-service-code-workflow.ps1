[CmdletBinding()]
param(
    [ValidateSet("prepare","apply")]
    [string]$Mode = "prepare",
    [string]$RepoRoot = (Get-Location).Path
)

$ErrorActionPreference = "Stop"

Write-Host "============================================================"
Write-Host "  BThwani - SSOT Service Code Workflow ($Mode)"
Write-Host "  RepoRoot: $RepoRoot"
Write-Host "  Time    : $(Get-Date)"
Write-Host "============================================================"

$scriptDir      = Join-Path $RepoRoot "scripts"
$gapsDir        = Join-Path $RepoRoot "reports\\gaps"
$registryMaster = Join-Path $RepoRoot "registry\\master"

$checkGapsScript   = Join-Path $scriptDir "check-ssot-gaps-full.ps1"
$analyzeDeepScript = Join-Path $scriptDir "analyze-ssot-gaps-deep.ps1"
$mappingScript     = Join-Path $scriptDir "ssot-gaps-mapping.ps1"

$svcMapTemplate = Join-Path $gapsDir "service_code_gaps_mapping_template.csv"

function Assert-FileExists {
    param(
        [string]$Path,
        [string]$Label
    )
    if (-not (Test-Path $Path)) {
        Write-Error "$Label not found at: $Path"
        throw
    }
}

function Invoke-GapsCheck {
    Write-Host ""
    Write-Host "------------------------------"
    Write-Host "[STEP] Run check-ssot-gaps-full.ps1"
    Write-Host "------------------------------"
    Assert-FileExists -Path $checkGapsScript -Label "check-ssot-gaps-full.ps1"
    powershell -ExecutionPolicy Bypass -File $checkGapsScript

    Write-Host ""
    Write-Host "------------------------------"
    Write-Host "[STEP] Run analyze-ssot-gaps-deep.ps1"
    Write-Host "------------------------------"
    Assert-FileExists -Path $analyzeDeepScript -Label "analyze-ssot-gaps-deep.ps1"
    powershell -ExecutionPolicy Bypass -File $analyzeDeepScript
}

function Invoke-MappingBuild {
    Write-Host ""
    Write-Host "------------------------------"
    Write-Host "[STEP] Run ssot-gaps-mapping.ps1 -Mode build"
    Write-Host "------------------------------"
    Assert-FileExists -Path $mappingScript -Label "ssot-gaps-mapping.ps1"
    powershell -ExecutionPolicy Bypass -File $mappingScript -Mode build
}

function Invoke-MappingApply {
    Write-Host ""
    Write-Host "------------------------------"
    Write-Host "[STEP] Run ssot-gaps-mapping.ps1 -Mode apply"
    Write-Host "------------------------------"
    Assert-FileExists -Path $mappingScript -Label "ssot-gaps-mapping.ps1"
    powershell -ExecutionPolicy Bypass -File $mappingScript -Mode apply
}

function Show-ServiceCodeReference {
    Write-Host ""
    Write-Host "------------------------------"
    Write-Host "[REF] Service Codes Reference (for service_code_target)"
    Write-Host "------------------------------"
    Write-Host ("{0,-12} {1}" -f "Code","Description")
    Write-Host ("{0,-12} {1}" -f "----","-----------")
    Write-Host ("{0,-12} {1}" -f "DLS","SRV-DSH-01 Delivery & Shopping (مطاعم، مقاضي، خضار، طلبات عامة، ثواني/Thwani)")
    Write-Host ("{0,-12} {1}" -f "KNZ","SRV-KNZ-01 Marketplace (كنز  Listings, Classifieds)")
    Write-Host ("{0,-12} {1}" -f "AMN","SRV-AMN-01 Safe Taxi / الركوب")
    Write-Host ("{0,-12} {1}" -f "ARB","SRV-ARB-01 خدمة عربون (Escrow/Booking)")
    Write-Host ("{0,-12} {1}" -f "WLT","SRV-WLT-01 Wallet & Ledger (المحفظة)")
    Write-Host ("{0,-12} {1}" -f "SND","SRV-SND-01 خدمات متخصصة (بدون تحصيل داخل التطبيق)")
    Write-Host ("{0,-12} {1}" -f "ESF","SRV-ESF-01 إسعفني / التبرع بالدم")
    Write-Host ("{0,-12} {1}" -f "MRF","SRV-MRF-01 مفقوداتي / Lost & Found")
    Write-Host ("{0,-12} {1}" -f "KWD","SRV-KWD-01 كوادر / KoWADER – منصّة الوظائف")
    Write-Host ("{0,-12} {1}" -f "FIN","Finance Core (لوحات وإجراءات Finance العامة)")
    Write-Host ("{0,-12} {1}" -f "HR","HR Core (لوحات وإجراءات HR  حضور، رواتب، إلخ)")
    Write-Host ""
    Write-Host "أمثلة عملية سريعة:"
    Write-Host " - أي op_uid فيه AmnTrip* أو export const Amn*  service_code_target = AMN"
    Write-Host " - أي op_uid/path لشاشات Arb* (مثل ArbChat)  service_code_target = ARB"
    Write-Host " - أي Delivery & Shopping / DLS / طلبات / سوبرماركت  service_code_target = DLS"
    Write-Host " - أي /api/mrf أو Mrf*  service_code_target = MRF"
    Write-Host " - أي /api/knz أو Listings/Ads  service_code_target = KNZ"
}

if ($Mode -eq "prepare") {
    # 1) تشغيل فحص الفجوات وبناء الـ summaries
    Invoke-GapsCheck

    # 2) بناء قوالب الـ mapping (templates)
    Invoke-MappingBuild

    # 3) طباعة جدول الأكواد المرجعية وتعليمات التعبئة
    Show-ServiceCodeReference

    Write-Host ""
    Write-Host "============================================================"
    Write-Host " PREPARE DONE."
    Write-Host " - افتح الملف التالي وابدأ بتعبئة عمود service_code_target:"
    Write-Host "   $svcMapTemplate"
    Write-Host "   لكل صف (service_domain + surface_id + uid_prefix) ضع كود الخدمة الصحيح (DLS, AMN, ARB, KNZ, ...)."
    Write-Host ""
    Write-Host " بعد الانتهاء من تعبئة القيم، شغّل:"
    Write-Host "   powershell -ExecutionPolicy Bypass -File `"$($scriptDir)\run-ssot-service-code-workflow.ps1`" -Mode apply"
    Write-Host "============================================================"
    return
}

if ($Mode -eq "apply") {
    # 1) تطبيق تعيينات service_code_target على Master_OPERATIONS_UNIVERSE_normalized.csv
    Invoke-MappingApply

    # 2) إعادة تشغيل فحص الفجوات لرؤية النتيجة الجديدة
    Invoke-GapsCheck

    Write-Host ""
    Write-Host "============================================================"
    Write-Host " APPLY DONE."
    Write-Host " - تم تطبيق التعيينات وإعادة فحص الفجوات."
    Write-Host " - راقب أرقام Empty/UNKNOWN service_code وتأكد أنها انخفضت عن 45.48."
    Write-Host " - يمكنك تكرار دورة (تعبئة template  Mode apply) حتى تقترب النسبة من 0."
    Write-Host "============================================================"
    return
}
