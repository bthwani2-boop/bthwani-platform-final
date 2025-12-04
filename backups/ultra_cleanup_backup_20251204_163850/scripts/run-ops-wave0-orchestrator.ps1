param(
    [ValidateSet("Scan", "Review", "Summary", "All")]
    [string]$Step = "Scan"
)

$ErrorActionPreference = "Stop"

function Write-Header {
    param([string]$Title)

    Write-Host "============================================================"
    Write-Host "  BThwani - Ops Wave0 Orchestrator"
    Write-Host "  RepoRoot: $((Get-Location).Path)"
    Write-Host "  Step    : $Title"
    Write-Host "  Time    : $(Get-Date)"
    Write-Host "============================================================"
}

function Run-Scan {
    Write-Header "Scan (run-ops-full-suite.ps1 -Mode scan)"
    try {
        # تشغيل الفحص الكامل وبناء الماتريكس/التقارير
        & "$PSScriptRoot\run-ops-full-suite.ps1" -Mode scan
    }
    catch {
        Write-Error "Wave0 Scan failed: $($_.Exception.Message)"
        throw
    }
}

function Run-Review {
    Write-Header "Review (run-ops-coverage-review.ps1 -Mode analyze)"
    try {
        # تحليل الـ Buckets
        & "$PSScriptRoot\run-ops-coverage-review.ps1" -Mode analyze
    }
    catch {
        Write-Error "Wave0 Review failed: $($_.Exception.Message)"
        throw
    }
}

function Run-Summary {
    Write-Header "Summary (run-ops-gap-workbench.ps1 -Mode summary)"
    try {
        # ملخص الثغرات / GAPS summary
        & "$PSScriptRoot\run-ops-gap-workbench.ps1" -Mode summary
    }
    catch {
        Write-Error "Wave0 Summary failed: $($_.Exception.Message)"
        throw
    }
}

switch ($Step) {
    "Scan" {
        Run-Scan
    }
    "Review" {
        Run-Review
    }
    "Summary" {
        Run-Summary
    }
    "All" {
        # تحذير: هذا أثقل وضع؛ شغّله فقط عندما تكون مستعدًا
        Run-Scan
        Run-Review
        Run-Summary
    }
}
