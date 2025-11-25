param(
    # عدد الأيام الذي نعتبر بعده الملف "قديم" للمساعدة في التصنيف
    [int]$AgeThresholdDaysForOld = 7,
    # لو أردت تضمين node_modules/dist/build في التحليل ضع هذا السويتش
    [switch]$IncludeNodeModules
)

$ErrorActionPreference = "Stop"

Write-Host "=== [SCAN] Full project inventory & legacy candidates ===" -ForegroundColor Cyan

# تحديد مجلد السكربت والجذر
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot  = Split-Path -Parent $scriptDir

Set-Location $repoRoot

$reportsDir = Join-Path $repoRoot "reports"
if (-not (Test-Path $reportsDir)) {
    New-Item -ItemType Directory -Path $reportsDir | Out-Null
}

$inventoryCsv = Join-Path $reportsDir "project_inventory.csv"

Write-Host "Repo root    : $repoRoot"
Write-Host "Reports path : $inventoryCsv"
Write-Host ""

# مجلدات نريد تجاهلها كـ "جذور" (لا ندخل فيها) في التحليل الافتراضي
$excludeRootNames = @(
    ".git",
    ".github",
    ".vscode",
    ".idea",
    ".turbo",
    ".expo",
    ".next",
    ".cache",
    ".pnpm-store"
)

if (-not $IncludeNodeModules) {
    $excludeRootNames += @(
        "node_modules",
        "dist",
        "build",
        "coverage"
    )
}

# حوّلها إلى مسارات كاملة لسهولة المقارنة
$excludeRoots = $excludeRootNames |
    ForEach-Object { Join-Path $repoRoot $_ } |
    Where-Object { Test-Path $_ }

# دالة لتحديد هل مسار ما داخل مجلد مستبعد
function Test-IsUnderExcludedRoot {
    param(
        [string]$FullPath,
        [string[]]$ExcludeRoots
    )

    foreach ($root in $ExcludeRoots) {
        if ($FullPath.StartsWith($root, [System.StringComparison]::OrdinalIgnoreCase)) {
            return $true
        }
    }
    return $false
}

# دالة لتصنيف المسار إلى فئة
function Get-LegacyCategory {
    param(
        [string]$RelativePath,
        [bool]$IsDirectory,
        [string]$Name,
        [string]$TopLevel,
        [string]$Extension,
        [double]$AgeDays
    )

    $lowerPath = $RelativePath.ToLowerInvariant()
    $lowerName = $Name.ToLowerInvariant()

    # أي شيء تحت legacy\ نعتبره أرشيف موجود
    if ($TopLevel -eq "legacy" -or $lowerPath.StartsWith("legacy\")) {
        return "legacy-existing"
    }

    # تقارير dashboards القديمة (مثال dash-00) - يمكنك تعديل المسار لاحقاً
    if ($lowerPath -like "reports\dash-00\*" -and $AgeDays -ge $AgeThresholdDaysForOld) {
        return "dash-00-archive-candidate"
    }

    # أسماء مجلدات/ملفات توحي بأنها قديمة/نسخة احتياطية
    if ($lowerName -match '^(backup|backups|archive|archived|old|tmp|temp)$') {
        return "name-suggests-legacy"
    }

    if ($lowerPath -match '\\(backup|backups|archive|archived|old|tmp|temp)\\') {
        return "path-suggests-legacy"
    }

    if ($lowerName -match '(backup|_old|\.old|copy|\.bak)') {
        return "file-name-suggests-legacy"
    }

    # ملفات لوج/تيمب قديمة
    if ($Extension -in @(".log",".tmp",".bak") -and $AgeDays -ge $AgeThresholdDaysForOld) {
        return "old-log-or-temp"
    }

    # node_modules / dist / build / coverage / cache (في حال لم تُستثنَ من الأصل)
    if ($lowerPath -like "node_modules\*" -or $lowerPath -like "*\node_modules\*") {
        return "node-modules"
    }

    if ($TopLevel -in @("dist","build","coverage",".expo",".turbo",".next",".cache")) {
        return "build-or-cache"
    }

    # تقارير عامة قديمة في reports\
    if ($lowerPath -like "reports\*" -and $AgeDays -ge $AgeThresholdDaysForOld) {
        return "reports-archive-candidate"
    }

    return "current-core-or-unknown"
}

# دالة لاقتراح قرار بناءً على الفئة
function Get-DecisionHint {
    param(
        [string]$CategoryHint
    )

    switch ($CategoryHint) {
        "legacy-existing"           { "keep-in-legacy" }
        "dash-00-archive-candidate" { "candidate-move-to-legacy" }
        "reports-archive-candidate" { "candidate-move-to-legacy" }
        "name-suggests-legacy"      { "candidate-review-maybe-legacy" }
        "path-suggests-legacy"      { "candidate-review-maybe-legacy" }
        "file-name-suggests-legacy" { "candidate-review-maybe-legacy" }
        "old-log-or-temp"           { "candidate-delete-or-ignore" }
        "build-or-cache"            { "generated-build-or-cache" }
        "node-modules"              { "node-modules-ignore-in-git" }
        default                     { "keep" }
    }
}

$now = Get-Date

Write-Host "Scanning files and directories (this may take some time)..." -ForegroundColor Yellow

$items = Get-ChildItem -Path $repoRoot -Recurse -Force -ErrorAction SilentlyContinue

$rows = @()

foreach ($item in $items) {
    $full = $item.FullName

    # تجاهل أي شيء تحت جذور مستبعدة
    if (Test-IsUnderExcludedRoot -FullPath $full -ExcludeRoots $excludeRoots) {
        continue
    }

    $isDir = $item.PSIsContainer

    # relative path من جذر المستودع
    $relative = $full.Substring($repoRoot.Length).TrimStart('\','/')

    if ([string]::IsNullOrWhiteSpace($relative)) {
        continue
    }

    # إصلاح الـ split (استخدام Regex.Escape بدلاً من "\" مباشرة)
    $sep      = [Regex]::Escape([IO.Path]::DirectorySeparatorChar)
    $segments = $relative -split $sep

    $topLevel = if ($segments.Length -gt 0) { $segments[0] } else { "" }
    $depth    = $segments.Length
    $name     = $item.Name
    $ext      = if ($isDir) { "" } else { $item.Extension }

    $sizeKB    = if ($isDir) { 0 } else { [math]::Round($item.Length / 1KB, 1) }
    $lastWrite = $item.LastWriteTime
    $ageDays   = [math]::Round(($now - $lastWrite).TotalDays, 1)

    $category  = Get-LegacyCategory -RelativePath $relative -IsDirectory:$isDir -Name $name -TopLevel $topLevel -Extension $ext -AgeDays $ageDays
    $decision  = Get-DecisionHint -CategoryHint $category

    $rows += [PSCustomObject]@{
        Type         = if ($isDir) { "Directory" } else { "File" }
        RelativePath = $relative
        TopLevel     = $topLevel
        Depth        = $depth
        Name         = $name
        Extension    = $ext
        SizeKB       = $sizeKB
        LastWrite    = $lastWrite
        AgeDays      = $ageDays
        CategoryHint = $category
        DecisionHint = $decision
    }
}

if ($rows.Count -eq 0) {
    Write-Host "No items found after applying filters." -ForegroundColor Yellow
    exit 0
}

# تصدير إلى CSV
$rows |
    Sort-Object TopLevel, Type, RelativePath |
    Export-Csv -Path $inventoryCsv -NoTypeInformation -Encoding UTF8

Write-Host ""
Write-Host "Inventory written to: $inventoryCsv" -ForegroundColor Green

# ملخّص بالفئات (للاستيعاب السريع)
Write-Host ""
Write-Host "Summary by CategoryHint:" -ForegroundColor Cyan

$rows |
    Group-Object CategoryHint |
    Sort-Object Count -Descending |
    Select-Object Name, Count |
    Format-Table -AutoSize

Write-Host ""
Write-Host "Summary by DecisionHint:" -ForegroundColor Cyan

$rows |
    Group-Object DecisionHint |
    Sort-Object Count -Descending |
    Select-Object Name, Count |
    Format-Table -AutoSize

Write-Host ""
Write-Host "Tip: Open 'reports\project_inventory.csv' in Excel or VS Code and filter by CategoryHint / DecisionHint / AgeDays / TopLevel to decide what to move under 'legacy\'." -ForegroundColor Yellow
