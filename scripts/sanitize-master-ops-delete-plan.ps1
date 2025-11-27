Param(
    [string]$PlanPath = "C:\Users\b\Documents\GitHub\bthwani-platform\registry\master-ops\MASTER_OPS_DELETE_CANDIDATES.txt"
)

Write-Host "============================================================"
Write-Host "  BThwani - Sanitize Master OPS Delete Plan"
Write-Host "  PlanPath : $PlanPath"
Write-Host "  Time     : $(Get-Date)"
Write-Host "============================================================"

if (-not (Test-Path $PlanPath)) {
    throw "Plan file not found: $PlanPath"
}

# نقرأ كل السطور
$lines = Get-Content -LiteralPath $PlanPath

$sanitized = @()
$keptCount  = 0
$candCount  = 0

foreach ($line in $lines) {
    # اترك التعليقات والسطور الفارغة كما هي
    if ($line.Trim().StartsWith("#") -or [string]::IsNullOrWhiteSpace($line)) {
        $sanitized += $line
        continue
    }

    $path = $line.Trim()

    # إذا كان المسار من الملفات المهمة → نعلّمه كـ KEEP
    if ($path -like "*\dashboards\*" -or
        $path -like "*\oas\*" -or
        $path -like "*\runtime\RUNTIME_VARS_CATALOG.csv") {

        $sanitized += "# KEEP " + $path
        $keptCount++
    }
    else {
        # هذا المسار يبقى مرشحًا للحذف (غالبًا reports\ops-full)
        $sanitized += $path
        $candCount++
    }
}

# نكتب الملف نفسه من جديد
$sanitized | Set-Content -LiteralPath $PlanPath -Encoding UTF8

Write-Host "------------------------------------------------------------"
Write-Host "Sanitize complete."
Write-Host "  Marked as KEEP (commented) : $keptCount"
Write-Host "  Still delete candidates    : $candCount"
Write-Host "Plan updated: $PlanPath"
Write-Host "------------------------------------------------------------"
