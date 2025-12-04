param(

    # عدد الأيام الذي نعتبر بعده الملف "قديماً" للمساعدة في التصنيف

    [int]$AgeThresholdDaysForOld = 7,

    # لو أردت تضمين node_modules/dist/build/coverage في التحليل ضع هذا السويتش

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

        [double]$AgeDays,

        [string]$ContentHints

    )

    $lowerPath = $RelativePath.ToLowerInvariant()

    $lowerName = $Name.ToLowerInvariant()

    $lowerHints = if ($ContentHints) { $ContentHints.ToLowerInvariant() } else { "" }

    # أي شيء تحت legacy\ نعتبره أرشيف موجود

    if ($TopLevel -eq "legacy" -or $lowerPath.StartsWith("legacy\")) {

        return "legacy-existing"

    }

    # محتوى يشير صراحة إلى أنه قديم/Deprecated

    if ($lowerHints -like "*legacy_word*" -or

        $lowerHints -like "*deprecated_word*" -or

        $lowerHints -like "*content_legacy*") {

        return "content-suggests-legacy"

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

        "legacy-existing"                { "keep-in-legacy" }

        "dash-00-archive-candidate"      { "candidate-move-to-legacy" }

        "reports-archive-candidate"      { "candidate-move-to-legacy" }

        "name-suggests-legacy"           { "candidate-review-maybe-legacy" }

        "path-suggests-legacy"           { "candidate-review-maybe-legacy" }

        "file-name-suggests-legacy"      { "candidate-review-maybe-legacy" }

        "content-suggests-legacy"        { "candidate-review-maybe-legacy" }

        "old-log-or-temp"                { "candidate-delete-or-ignore" }

        "build-or-cache"                 { "generated-build-or-cache" }

        "node-modules"                   { "node-modules-ignore-in-git" }

        default                          { "keep" }

    }

}

$now = Get-Date

Write-Host "Scanning files and directories (this may take some time)..." -ForegroundColor Yellow

# نستخدم Escape للفاصل حتى لا يسبب مشكلة Regex عند كونه '\'

$sepRegex = [regex]::Escape([IO.Path]::DirectorySeparatorChar)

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

    $segments = $relative -split $sepRegex

    $topLevel = if ($segments.Length -gt 0) { $segments[0] } else { "" }

    $depth    = $segments.Length

    $name     = $item.Name

    $ext      = if ($isDir) { "" } else { $item.Extension }

    $sizeKB    = if ($isDir) { 0 } else { [math]::Round($item.Length / 1KB, 1) }

    $lastWrite = $item.LastWriteTime

    $ageDays   = [math]::Round(($now - $lastWrite).TotalDays, 1)

    # عوامل من محتوى الملف (لنطبقها فقط على ملفات نصية وصغيرة)

    $contentHints = ""

    $firstLine    = ""

    if (-not $isDir -and $sizeKB -le 256 -and $ext -in @(".md",".txt",".json",".yaml",".yml",".csv",".ps1",".psm1",".ts",".tsx",".js",".jsx",".yml")) {

        try {

            $linesToRead = 40

            $textLines = Get-Content -LiteralPath $full -TotalCount $linesToRead -ErrorAction Stop

            if ($textLines) {

                $firstLine = $textLines[0].Trim()

                if ($firstLine.Length -gt 200) {

                    $firstLine = $firstLine.Substring(0,200)

                }

                $textJoined = ($textLines -join " ")

                if ($textJoined -match '(?i)\blegacy\b') {

                    $contentHints += "LEGACY_WORD;"

                }

                if ($textJoined -match '(?i)\bdeprecated\b') {

                    $contentHints += "DEPRECATED_WORD;"

                }

                if ($textJoined -match '(?i)\bdash-00\b') {

                    $contentHints += "DASH00_REF;"

                }

                if ($textJoined -match '(?i)\bexperimental\b') {

                    $contentHints += "EXPERIMENTAL;"

                }

                if ($textJoined -match '(?i)\bssot\b') {

                    $contentHints += "SSOT;"

                }

                if ($textJoined -match '(?i)\bparity\b') {

                    $contentHints += "PARITY;"

                }

            }

        } catch {

            $firstLine = "[[READ_ERROR]]"

            if ([string]::IsNullOrEmpty($contentHints)) {

                $contentHints = "READ_ERROR"

            } else {

                $contentHints += "READ_ERROR;"

            }

        }

    }

    $category = Get-LegacyCategory -RelativePath $relative -IsDirectory:$isDir -Name $name -TopLevel $topLevel -Extension $ext -AgeDays $ageDays -ContentHints $contentHints

    $decision = Get-DecisionHint -CategoryHint $category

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

        ContentHint  = $contentHints

        FirstLine    = $firstLine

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

Write-Host "Tip: افتح project_inventory.csv في Excel أو VS Code لتصفية الأعمدة (CategoryHint / DecisionHint / ContentH