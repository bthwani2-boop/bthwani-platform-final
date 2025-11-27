Param(
    [string]$Wave = "Wave1"  # Wave1, Wave2, Wave3, Wave4, Wave5, All
)

$ErrorActionPreference = "Stop"

# تحديد جذر المستودع
$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $repoRoot

Write-Host "============================================================"
Write-Host "  BThwani - Ops Gaps Batches Runner"
Write-Host "  RepoRoot : $repoRoot"
Write-Host ("  Time     : {0}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"))
Write-Host ("  Wave     : {0}" -f $Wave)
Write-Host "  Guards   : " -NoNewline
if ($Env:BTHWANI_GUARDS_MODE) {
    Write-Host $Env:BTHWANI_GUARDS_MODE
} else {
    Write-Host "(default)"
}
Write-Host "============================================================"
Write-Host ""

# مسار سكربت الـ Workbench
$workbenchPath = Join-Path $repoRoot "scripts\run-ops-gap-workbench.ps1"
if (-not (Test-Path $workbenchPath)) {
    Write-Host "[ERROR] scripts\\run-ops-gap-workbench.ps1 غير موجود." -ForegroundColor Red
    Write-Host "        تأكد من وجوده ثم أعد تشغيل هذا السكربت."
    exit 1
}

# خريطة (System -> ServiceCode)
$serviceCodeMap = @{
    # Wave1  Core Apps + DSH + Ops Dash (كلها على خدمة DSH)
    "BThwani Platform - User App API"          = "DSH"
    "BThwani Platform - Web App API"           = "DSH"
    "BThwani Platform - Website API"           = "DSH"
    "BThwani Platform - Captain App API"       = "DSH"
    "BThwani Platform - Field Agent App API"   = "DSH"
    "DSH"                                      = "DSH"
    "HUB_DASH_OPS_TRACEABILITY"                = "DSH"

    # Wave2  Partner Domain (شريك على DSH أيضًا في هذه المرحلة)
    "BThwani Platform - Partner App API"       = "DSH"
    "BThwani Platform - Partner Portal API"    = "DSH"
    "BThwani Platform - Partner Portal APIs"   = "DSH"
    "DASH-SERVICES - Service Consoles API"     = "DSH"
    "PARTNER"                                  = "DSH"
    "HUB_DASH_SERVICES_TRACEABILITY"           = "DSH"

    # Wave3  Dashboards / Governance / Analytics
    "HUB_DASH_ADMIN_TRACEABILITY"              = "PLATFORM"
    "HUB_DASH_FINANCE_TRACEABILITY"            = "FIN"
    "HUB_DASH_GOV_PLATFORM_TRACEABILITY"       = "PLATFORM"
    "HUB_DASH_HR_TRACEABILITY"                 = "HR"
    "HUB_DASH_BI_TRACEABILITY"                 = "BI"

    # Wave4  Backend Services
    "DSH"      = "DSH"
    "FIN"      = "FIN"
    "WLT"      = "WLT"
    "AMN"      = "AMN"
    "ARB"      = "ARB"
    "ESF"      = "ESF"
    "MRF"      = "MRF"
    "KWD"      = "KWD"
    "KNZ"      = "KNZ"
    "SND"      = "SND"
    "SUPPORT"  = "SUPPORT"
    "ASSETS"   = "ASSETS"
    "BI"       = "BI"
    "NOTIF"    = "NOTIF"
    "PRIVACY"  = "PRIVACY"

    # Wave5  UNKNOWN_SERVICE
    "UNKNOWN_SERVICE" = "UNKNOWN_SERVICE"
}

# تعريف موجات العمل (Wave  Systems + Buckets)
$waves = [ordered]@{

    # --------------------------------------------------------
    # Wave1  Core Apps + DSH + Ops Dash
    # --------------------------------------------------------
    "Wave1" = @(
        @{
            System  = "BThwani Platform - User App API"
            Buckets = @("E_MISSING_RUNTIME_VARS","B_UI_ONLY_NO_OAS")
        },
        @{
            System  = "BThwani Platform - Web App API"
            Buckets = @("E_MISSING_RUNTIME_VARS","B_UI_ONLY_NO_OAS")
        },
        @{
            System  = "BThwani Platform - Website API"
            Buckets = @("E_MISSING_RUNTIME_VARS","B_UI_ONLY_NO_OAS")
        },
        @{
            System  = "BThwani Platform - Captain App API"
            Buckets = @("E_MISSING_RUNTIME_VARS","B_UI_ONLY_NO_OAS")
        },
        @{
            System  = "BThwani Platform - Field Agent App API"
            Buckets = @("E_MISSING_RUNTIME_VARS","B_UI_ONLY_NO_OAS")
        },
        @{
            System  = "DSH"
            Buckets = @("B_UI_ONLY_NO_OAS")
        },
        @{
            System  = "HUB_DASH_OPS_TRACEABILITY"
            Buckets = @("E_MISSING_RUNTIME_VARS","B_UI_ONLY_NO_OAS")
        }
    )

    # --------------------------------------------------------
    # Wave2  Partner Domain (App + Portal + Service Consoles)
    # --------------------------------------------------------
    "Wave2" = @(
        @{
            System  = "BThwani Platform - Partner App API"
            Buckets = @("E_MISSING_RUNTIME_VARS","A_OAS_ONLY_NO_UI","B_UI_ONLY_NO_OAS")
        },
        @{
            System  = "BThwani Platform - Partner Portal API"
            Buckets = @("E_MISSING_RUNTIME_VARS","A_OAS_ONLY_NO_UI","B_UI_ONLY_NO_OAS")
        },
        @{
            System  = "BThwani Platform - Partner Portal APIs"
            Buckets = @("E_MISSING_RUNTIME_VARS","A_OAS_ONLY_NO_UI","B_UI_ONLY_NO_OAS")
        },
        @{
            System  = "DASH-SERVICES - Service Consoles API"
            Buckets = @("E_MISSING_RUNTIME_VARS","A_OAS_ONLY_NO_UI","B_UI_ONLY_NO_OAS")
        },
        @{
            System  = "PARTNER"
            Buckets = @("E_MISSING_RUNTIME_VARS","A_OAS_ONLY_NO_UI","B_UI_ONLY_NO_OAS")
        },
        @{
            System  = "HUB_DASH_SERVICES_TRACEABILITY"
            Buckets = @("E_MISSING_RUNTIME_VARS","A_OAS_ONLY_NO_UI","B_UI_ONLY_NO_OAS")
        }
    )

    # --------------------------------------------------------
    # Wave3  Dashboards / Analytics / Governance
    # --------------------------------------------------------
    "Wave3" = @(
        @{
            System  = "HUB_DASH_ADMIN_TRACEABILITY"
            Buckets = @("E_MISSING_RUNTIME_VARS","A_OAS_ONLY_NO_UI","B_UI_ONLY_NO_OAS")
        },
        @{
            System  = "HUB_DASH_FINANCE_TRACEABILITY"
            Buckets = @("E_MISSING_RUNTIME_VARS","A_OAS_ONLY_NO_UI","B_UI_ONLY_NO_OAS")
        },
        @{
            System  = "HUB_DASH_GOV_PLATFORM_TRACEABILITY"
            Buckets = @("E_MISSING_RUNTIME_VARS","A_OAS_ONLY_NO_UI","B_UI_ONLY_NO_OAS")
        },
        @{
            System  = "HUB_DASH_HR_TRACEABILITY"
            Buckets = @("E_MISSING_RUNTIME_VARS","A_OAS_ONLY_NO_UI","B_UI_ONLY_NO_OAS")
        },
        @{
            System  = "HUB_DASH_BI_TRACEABILITY"
            Buckets = @("E_MISSING_RUNTIME_VARS","A_OAS_ONLY_NO_UI","B_UI_ONLY_NO_OAS")
        }
    )

    # --------------------------------------------------------
    # Wave4  Backend Services (DSH, FIN, WLT, AMN, ARB...)
    # --------------------------------------------------------
    "Wave4" = @(
        @{
            System  = "DSH"
            Buckets = @("A_OAS_ONLY_NO_UI","D_MISSING_SCREEN","B_UI_ONLY_NO_OAS","E_MISSING_RUNTIME_VARS")
        },
        @{
            System  = "FIN"
            Buckets = @("A_OAS_ONLY_NO_UI","D_MISSING_SCREEN","B_UI_ONLY_NO_OAS","E_MISSING_RUNTIME_VARS")
        },
        @{
            System  = "WLT"
            Buckets = @("A_OAS_ONLY_NO_UI","D_MISSING_SCREEN","B_UI_ONLY_NO_OAS","E_MISSING_RUNTIME_VARS")
        },
        @{
            System  = "AMN"
            Buckets = @("A_OAS_ONLY_NO_UI","D_MISSING_SCREEN","B_UI_ONLY_NO_OAS","E_MISSING_RUNTIME_VARS")
        },
        @{
            System  = "ARB"
            Buckets = @("A_OAS_ONLY_NO_UI","D_MISSING_SCREEN","B_UI_ONLY_NO_OAS","E_MISSING_RUNTIME_VARS")
        },
        @{
            System  = "ESF"
            Buckets = @("A_OAS_ONLY_NO_UI","D_MISSING_SCREEN","B_UI_ONLY_NO_OAS","E_MISSING_RUNTIME_VARS")
        },
        @{
            System  = "MRF"
            Buckets = @("A_OAS_ONLY_NO_UI","D_MISSING_SCREEN","B_UI_ONLY_NO_OAS","E_MISSING_RUNTIME_VARS")
        },
        @{
            System  = "KWD"
            Buckets = @("A_OAS_ONLY_NO_UI","D_MISSING_SCREEN","B_UI_ONLY_NO_OAS")
        },
        @{
            System  = "KNZ"
            Buckets = @("A_OAS_ONLY_NO_UI","D_MISSING_SCREEN","B_UI_ONLY_NO_OAS")
        },
        @{
            System  = "SND"
            Buckets = @("A_OAS_ONLY_NO_UI","D_MISSING_SCREEN","B_UI_ONLY_NO_OAS")
        },
        @{
            System  = "SUPPORT"
            Buckets = @("A_OAS_ONLY_NO_UI","D_MISSING_SCREEN","B_UI_ONLY_NO_OAS")
        },
        @{
            System  = "ASSETS"
            Buckets = @("A_OAS_ONLY_NO_UI","D_MISSING_SCREEN","B_UI_ONLY_NO_OAS")
        },
        @{
            System  = "BI"
            Buckets = @("A_OAS_ONLY_NO_UI","D_MISSING_SCREEN","B_UI_ONLY_NO_OAS")
        },
        @{
            System  = "NOTIF"
            Buckets = @("A_OAS_ONLY_NO_UI","D_MISSING_SCREEN","B_UI_ONLY_NO_OAS")
        },
        @{
            System  = "PRIVACY"
            Buckets = @("A_OAS_ONLY_NO_UI","D_MISSING_SCREEN","B_UI_ONLY_NO_OAS")
        }
    )

    # --------------------------------------------------------
    # Wave5  UNKNOWN_SERVICE (المكنسة النهائية)
    # --------------------------------------------------------
    "Wave5" = @(
        @{
            System  = "UNKNOWN_SERVICE"
            Buckets = @("B_UI_ONLY_NO_OAS","A_OAS_ONLY_NO_UI","D_MISSING_SCREEN")
        }
    )
}

# تحديد الموجات المستهدفة
if ($Wave -eq "All") {
    $targetWaves = $waves.Keys
} else {
    if (-not $waves.Contains($Wave)) {
        Write-Host "[ERROR] Wave غير معروفة: $Wave" -ForegroundColor Red
        Write-Host "        استخدم: Wave1, Wave2, Wave3, Wave4, Wave5, All"
        exit 1
    }
    $targetWaves = @($Wave)
}

foreach ($w in $targetWaves) {
    Write-Host ""
    Write-Host "------------------ Running Wave: $w -----------------------"
    $items = $waves[$w]

    foreach ($item in $items) {
        $system = $item.System
        $buckets = $item.Buckets

        if (-not $serviceCodeMap.ContainsKey($system)) {
            Write-Host ("[WARN] لا يوجد ServiceCode معرف للنظام: {0} - سيتم تخطيه" -f $system) -ForegroundColor Yellow
            continue
        }

        $serviceCode = $serviceCodeMap[$system]

        foreach ($bucket in $buckets) {
            Write-Host ""
            Write-Host ("[STEP] Extracting OPS GAPS for System='{0}', ServiceCode='{1}', Bucket='{2}'" -f $system, $serviceCode, $bucket)

            $args = @(
                "-Mode","extract",
                "-System",$system,
                "-Bucket",$bucket,
                "-ServiceCode",$serviceCode
            )

            powershell -ExecutionPolicy Bypass -File $workbenchPath @args
        }
    }
}

Write-Host ""
Write-Host "============================================================"
Write-Host "[INFO] تم تنفيذ جميع أوامر Wave المحددة. تفقد ملفات OPS_GAPS_*"
Write-Host "      داخل reports\\ops-full أو المسار الذي يكتبه workbench."
Write-Host "============================================================"
