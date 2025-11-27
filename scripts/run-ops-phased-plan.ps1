param(
    [ValidateSet(
        "Wave0Lite",
        "CoverageLite",
        "GapsSummaryLite",
        "Wave1Extract",
        "Wave2Extract",
        "Wave3Extract",
        "Wave4Extract",
        "Wave5Extract",
        "AllWavesExtract"
    )]
    [string]$Mode = "Wave0Lite"
)

$ErrorActionPreference = "Stop"

function Write-HeaderLite {
    param([string]$Title)

    Write-Host "============================================================"
    Write-Host "  BThwani - Ops Phased Plan (Lite)"
    Write-Host "  RepoRoot: $((Get-Location).Path)"
    Write-Host "  Mode    : $Title"
    Write-Host "  Time    : $(Get-Date)"
    Write-Host "============================================================"
}

# Helpers لاستدعاء السكربتات الأخرى بدون فتح PowerShell جديد
function Invoke-OpsLite {
    param(
        [ValidateSet("OAS","Trace","Screens","Vars","Coverage")]
        [string]$Target
    )

    Write-Host ""
    Write-Host ">>> [OpsLite] Target = $Target"
    & ".\scripts\run-ops-lite-suite.ps1" -Target $Target
}

function Invoke-GapsBatches {
    param(
        [string]$Wave
    )

    Write-Host ""
    Write-Host ">>> [GapsBatches] Wave = $Wave"
    & ".\scripts\run-ops-gaps-batches.ps1" -Wave $Wave
}

function Invoke-GapsSummaryLite {
    Write-Host ""
    Write-Host ">>> [GapsSummaryLite] summary ONLY (بدون full scan)"

    # نفترض أن هذه السكربتات تستطيع العمل على الـ Matrix/GAPS الموجودة مسبقاً
    if (Test-Path ".\scripts\run-ops-coverage-review.ps1") {
        try {
            & ".\scripts\run-ops-coverage-review.ps1" -Mode "analyze"
        }
        catch {
            Write-Warning "run-ops-coverage-review.ps1 failed (يمكن تجاهلها مؤقتاً لو كانت ثقيلة): $($_.Exception.Message)"
        }
    }
    else {
        Write-Warning "run-ops-coverage-review.ps1 غير موجود."
    }

    if (Test-Path ".\scripts\run-ops-gap-workbench.ps1") {
        try {
            & ".\scripts\run-ops-gap-workbench.ps1" -Mode "summary"
        }
        catch {
            Write-Warning "run-ops-gap-workbench.ps1 failed (يمكن تجاهلها مؤقتاً لو كانت ثقيلة): $($_.Exception.Message)"
        }
    }
    else {
        Write-Warning "run-ops-gap-workbench.ps1 غير موجود."
    }
}

# ==============================
#           MAIN
# ==============================

Set-Location "C:\Users\b\Documents\GitHub\bthwani-platform"
Write-HeaderLite $Mode

switch ($Mode) {

    "Wave0Lite" {
        # Baseline خفيف: OAS + Trace + Screens + Vars + Coverage
        Invoke-OpsLite -Target "OAS"
        Invoke-OpsLite -Target "Trace"
        Invoke-OpsLite -Target "Screens"
        Invoke-OpsLite -Target "Vars"
        Invoke-OpsLite -Target "Coverage"
    }

    "CoverageLite" {
        # إعادة حساب التغطية فقط بعد أي تعديلات
        Invoke-OpsLite -Target "Coverage"
    }

    "GapsSummaryLite" {
        # محاولة استخدام ملخص GAPS الحالي بدون full scan
        Invoke-GapsSummaryLite
    }

    "Wave1Extract" {
        # Core Apps + DSH
        Invoke-GapsBatches -Wave "Wave1"
    }

    "Wave2Extract" {
        # Partner Domain
        Invoke-GapsBatches -Wave "Wave2"
    }

    "Wave3Extract" {
        # Dashboards & Governance & BI
        Invoke-GapsBatches -Wave "Wave3"
    }

    "Wave4Extract" {
        # Backend Services
        Invoke-GapsBatches -Wave "Wave4"
    }

    "Wave5Extract" {
        # UNKNOWN_SERVICE + المكنسة النهائية
        Invoke-GapsBatches -Wave "Wave5"
    }

    "AllWavesExtract" {
        # تشغيل كل Waves استخراج فقط (بدون full scan)
        Invoke-GapsBatches -Wave "Wave1"
        Invoke-GapsBatches -Wave "Wave2"
        Invoke-GapsBatches -Wave "Wave3"
        Invoke-GapsBatches -Wave "Wave4"
        Invoke-GapsBatches -Wave "Wave5"
    }
}
