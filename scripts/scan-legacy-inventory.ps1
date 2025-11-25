[CmdletBinding()]
param(
    [int]$DaysOld = 30,
    [string]$OutputCsv = "reports\legacy-inventory.csv"
)

$ErrorActionPreference = "Stop"

Write-Host "=== [SCAN] Repo inventory & legacy candidates ===" -ForegroundColor Cyan

# تحديد مسار السكربت والجذر
$scriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot   = Split-Path -Parent $scriptRoot

Set-Location $repoRoot

# تجهيز مجلد التقارير
$fullOutputPath = Join-Path $repoRoot $OutputCsv
$fullOutputDir  = Split-Path -Parent $fullOutputPath

if (-not (Test-Path $fullOutputDir)) {
    New-Item -ItemType Directory -Path $fullOutputDir -Force | Out-Null
}

$cutoff = (Get-Date).AddDays(-$DaysOld)

# مقاطع مسارات يتم تجاهلها في الجرد (ليست أهداف تنظيف، مثل .git / node_modules)
$ignoredSegments = @(
    "\.git\",
    "\.github\",
    "\node_modules\",
    "\.turbo\",
    "\dist\",
    "\build\",
    "\coverage\",
    "\.next\",
    "\.cache\",
    "\.eas\",
    "\android\",
    "\ios\",
    "\.expo\",
    "\.expo-shared\"
)

$legacyRoot = Join-Path $repoRoot "legacy"

$results = New-Object System.Collections.Generic.List[object]

Write-Host "Repo root : $repoRoot"
Write-Host "Output    : $fullOutputPath"
Write-Host "Cutoff    : Older than $DaysOld day(s)"
Write-Host ""

# جرد كل شيء (ملفات + مجلدات) مع تصفية المقاطع التي لا نهتم بها
Get-ChildItem -Path $repoRoot -Recurse -Force -ErrorAction SilentlyContinue |
    ForEach-Object {
        $item = $_
        $full = $item.FullName

        # تخطي نفس جذر المستودع
        if ($full -eq $repoRoot) { return }

        # تجاهل المجلدات/المسارات النظامية الكبيرة (node_modules، .git، الخ)
        foreach ($seg in $ignoredSegments) {
            if ($full -like "*$seg*") { return }
        }

        # حساب المسار النسبي
        $relative = $full.Substring($repoRoot.Length + 1)

        # نوع العنصر
        $kind = if ($item.PSIsContainer) { "Directory" } else { "File" }

        # بيانات الزمن والحجم
        $lastWrite = $item.LastWriteTime
        $ageDays   = [math]::Round(((Get-Date) - $lastWrite).TotalDays, 1)
        $sizeKB    = if ($item.PSIsContainer) { 0 } else { [math]::Round($item.Length / 1KB, 1) }

        # تصنيف مبدئي
        $category = "active"

        # 1) ما هو موجود أصلًا تحت legacy
        if ($relative -like "legacy\*") {
            $category = "already-legacy"

        # 2) مجلدات/مسارات أسماؤها تدل على أنها نسخ قديمة أو احتياطية
        } elseif ($relative -match "(^|\\)(backup|backups|old|archive|tmp|temp|drafts?)(\\|$)") {
            if ($ageDays -gt $DaysOld) {
                $category = "legacy-candidate(name+age)"
            } else {
                $category = "possibly-legacy(name)"
            }

        # 3) تقارير قديمة تحت reports\
        } elseif (-not $item.PSIsContainer -and $relative -like "reports\*") {
            if ($ageDays -gt $DaysOld) {
                $category = "legacy-candidate(old-report)"
            } else {
                $category = "report-recent"
            }

        # 4) ملفات تخطيط/مستندات تحت docs / notes / plans
        } elseif (-not $item.PSIsContainer -and $relative -match "^(docs|notes|plans|designs|specs)\\") {
            if ($ageDays -gt $DaysOld) {
                $category = "legacy-candidate(old-doc)"
            } else {
                $category = "doc-recent"
            }

        # 5) أي مسار يحتوي كلمات مثل draft / scratch / playground
        } elseif ($relative -match "(draft|scratch|playground|sandbox)") {
            if ($ageDays -gt $DaysOld) {
                $category = "legacy-candidate(draft-playground)"
            } else {
                $category = "playground"
            }
        }

        # إضافة للسجل
        $results.Add([PSCustomObject]@{
            RelativePath = $relative
            Kind         = $kind
            SizeKB       = $sizeKB
            LastWrite    = $lastWrite
            AgeDays      = $ageDays
            CategoryHint = $category
        }) | Out-Null
    }

# حفظ النتيجة
$results
| Sort-Object CategoryHint, Kind, RelativePath
| Export-Csv -Path $fullOutputPath -NoTypeInformation -Encoding UTF8

Write-Host ""
Write-Host "Inventory written to: $fullOutputPath" -ForegroundColor Green
Write-Host "فلترة أولية مقترحة: CategoryHint like 'legacy-candidate*' لمراجعة ما يُقترح نقله إلى legacy\" -ForegroundColor Yellow
