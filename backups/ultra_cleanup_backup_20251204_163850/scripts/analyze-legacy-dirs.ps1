param(
    [string[]]$Candidates,
    [switch]$AutoDiscover,
    [string]$Output = "reports\legacy-analysis.csv"
)

$ErrorActionPreference = "Stop"

$root = (Resolve-Path ".").Path
Write-Host "=== [ANALYZE] Legacy directory candidates ===" -ForegroundColor Cyan
Write-Host "Root        : $root"
Write-Host "Output CSV  : $Output"
Write-Host ""

# تجهيز مسار التقرير
$reportPath = Join-Path $root $Output
$reportDir  = Split-Path $reportPath -Parent
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

# تحميل ملفات الـ workspace كـ نص واحد
$workspaceText = ""
$workspaceFiles = @("pnpm-workspace.yaml","nx.json","workspace.json")

foreach ($wfRel in $workspaceFiles) {
    $wf = Join-Path $root $wfRel
    if (Test-Path $wf) {
        Write-Host "[FOUND workspace config] $wf"
        $workspaceText += "`n" + (Get-Content -LiteralPath $wf -Raw)
    } else {
        Write-Host "[MISS  workspace config] $wf"
    }
}
Write-Host ""

# إذا لم تُمرَّر Candidates أو تم تفعيل AutoDiscover => اكتشاف آلي
if ($AutoDiscover -or -not $Candidates -or $Candidates.Count -eq 0) {
    Write-Host "AutoDiscover is ON. Scanning for candidate directories..." -ForegroundColor Cyan

    # جذور منطقية فقط
    $allowedRoots = @(
        "apps",
        "web",
        "services",
        "dashboards",
        "shared",
        "config",
        "backup",
        "backups"
    )

    # أنماط الأسماء المرشَّحة لتكون legacy/مؤقتة
    $pattern = 'TempProject|Temp$|temp$|backup|bak$|old$|legacy|web-site'

    # جمع المجلدات تحت الجذور المسموحة فقط، مع استثناء node_modules وما شابه
    $rootDirs = Get-ChildItem -Path $root -Directory -ErrorAction SilentlyContinue |
                Where-Object { $allowedRoots -contains $_.Name }

    $allDirs = @()

    foreach ($rd in $rootDirs) {
        $allDirs += Get-ChildItem -Path $rd.FullName -Recurse -Directory -ErrorAction SilentlyContinue |
            Where-Object {
                $_.FullName -notlike "*\node_modules\*" -and
                $_.FullName -notlike "*\.git\*" -and
                $_.FullName -notlike "*\.nx\workspace-data\*" -and
                $_.FullName -notlike "*\.next\*" -and
                $_.FullName -notlike "*\dist\*" -and
                $_.FullName -notlike "*\build\*" -and
                $_.FullName -notlike "*\coverage\*"
            }
    }

    # إضافة مجلدات backup/backups في الجذر (إن وجدت)
    foreach ($name in @("backup","backups")) {
        $p = Join-Path $root $name
        if (Test-Path $p) {
            $allDirs += (Get-Item $p)
        }
    }

    $autoCandidates = @()

    foreach ($d in $allDirs) {
        if ($d.Name -match $pattern) {
            $relPath = $d.FullName.Substring($root.Length + 1)
            $autoCandidates += $relPath
        }
    }

    # تقليل التكرار: نحتفظ بأعلى مستوى فقط
    $autoCandidates = $autoCandidates | Sort-Object { $_.Length }

    $collapsed = @()
    foreach ($p in $autoCandidates) {
        $isChild = $false
        foreach ($parent in $collapsed) {
            if ($p.StartsWith($parent + [IO.Path]::DirectorySeparatorChar)) {
                $isChild = $true
                break
            }
        }
        if (-not $isChild) {
            $collapsed += $p
        }
    }

    $autoCandidates = $collapsed | Sort-Object -Unique

    if ($autoCandidates.Count -eq 0) {
        Write-Host "No auto-discovered candidates (after filters). Nothing to analyze." -ForegroundColor Yellow

        # مهم: لا نريد استعمال تقرير قديم
        if (Test-Path $reportPath) {
            Remove-Item -LiteralPath $reportPath -Force -ErrorAction SilentlyContinue
            Write-Host "Old analysis file removed: $reportPath" -ForegroundColor DarkYellow
        }

        return
    }

    Write-Host "Auto-discovered candidates:" -ForegroundColor Yellow
    $autoCandidates | ForEach-Object { Write-Host "  - $_" }

    $Candidates = $autoCandidates
} else {
    Write-Host "Using explicit Candidates from parameters:" -ForegroundColor Cyan
    $Candidates | ForEach-Object { Write-Host "  - $_" }
}

Write-Host ""
Write-Host ("Will write analysis to: " + $reportPath) -ForegroundColor Green
Write-Host ""

# تجميع النتائج
$results = @()

foreach ($rel in $Candidates) {
    $full = Join-Path $root $rel

    Write-Host ("-> Analyzing: {0}" -f $rel) -ForegroundColor White

    if (-not (Test-Path $full)) {
        Write-Host ("   [SKIP] Directory does not exist: {0}" -f $full) -ForegroundColor DarkYellow
        continue
    }

    # البحث عن package.json تحت هذا المجلد
    $pkgPath = $null
    $pkgName = ""
    $pkgVersion = ""
    $pkgFile = Get-ChildItem -Path $full -Filter "package.json" -File -Recurse -ErrorAction SilentlyContinue |
               Select-Object -First 1

    if ($pkgFile) {
        $pkgPath = $pkgFile.FullName
        try {
            $pkgJson = Get-Content -LiteralPath $pkgPath -Raw | ConvertFrom-Json
            if ($pkgJson.name)    { $pkgName    = [string]$pkgJson.name }
            if ($pkgJson.version) { $pkgVersion = [string]$pkgJson.version }

            Write-Host ("   package.json   : {0}" -f $pkgPath)
            Write-Host ("   name={0} version={1}" -f $pkgName, $pkgVersion)
        } catch {
            Write-Host ("   [WARN] Failed to parse package.json: " + $_.Exception.Message) -ForegroundColor DarkYellow
        }
    } else {
        Write-Host "   [INFO] No package.json found under this directory." -ForegroundColor DarkYellow
    }

    # WorkspaceRef: هل هذا المجلد/الحزمة مذكورة في ملفات الـ workspace؟
    $workspaceRef = $false
    if ($workspaceText -ne "") {
        if ($pkgName -and ($workspaceText -like ("*" + $pkgName + "*"))) {
            $workspaceRef = $true
        } elseif ($rel -and ($workspaceText -like ("*" + $rel.Replace("\","/") + "*"))) {
            $workspaceRef = $true
        }
    }
    Write-Host ("   WorkspaceRef   : {0}" -f $workspaceRef)

    # ImportCount: هل يوجد استيراد لهذه الحزمة في كود المشروع؟
    $importCount = 0
    if ($pkgName -and -not [string]::IsNullOrEmpty($pkgName)) {
        Write-Host ("   Scanning for imports of '{0}' ..." -f $pkgName)

        $codeRoots = @("apps","web","services","dashboards","shared")
        $codeFiles = @()

        foreach ($cr in $codeRoots) {
            $crPath = Join-Path $root $cr
            if (Test-Path $crPath) {
                $codeFiles += Get-ChildItem -Path $crPath -Recurse -File -Include *.ts,*.tsx,*.js,*.jsx -ErrorAction SilentlyContinue |
                    Where-Object {
                        $_.FullName -notlike "*\node_modules\*" -and
                        $_.FullName -notlike "*\.git\*" -and
                        $_.FullName -notlike "*\dist\*" -and
                        $_.FullName -notlike "*\build\*" -and
                        $_.FullName -notlike "*\coverage\*" -and
                        $_.FullName -notlike ($full + "*")
                    }
            }
        }

        foreach ($file in $codeFiles) {
            $lines = Get-Content -LiteralPath $file.FullName -ErrorAction SilentlyContinue
            foreach ($line in $lines) {
                if ($line -like ("*'" + $pkgName + "'*") -or $line -like ('*"' + $pkgName + '"*')) {
                    $importCount++
                    break
                }
            }
            if ($importCount -ge 20) {
                break   # حد علشان الأداء
            }
        }
    }
    Write-Host ("   ImportCount    : {0}" -f $importCount)

    # GitLastCommit: آخر كومِت لمسار هذا المجلد
    $gitLastCommit = "<none>"
    $gitOutput = git -C $root log -1 --format="%ci" -- $rel 2>$null
    if ($LASTEXITCODE -eq 0 -and $gitOutput) {
        $gitLastCommit = $gitOutput.Trim()
    }
    Write-Host ("   GitLastCommit  : {0}" -f $gitLastCommit)

    # CategoryHint: تصنيف نهائي آمن
    $category = "unknown"
    if ($workspaceRef -or $importCount -gt 0) {
        $category = "active-or-referenced"
    } elseif ($gitLastCommit -ne "<none>") {
        $category = "isolated-with-git-history"
    } else {
        $category = "isolated-untracked"
    }
    Write-Host ("   CategoryHint   : {0}" -f $category)
    Write-Host ""

    # بناء صف للـ CSV
    $obj = New-Object PSObject
    $obj | Add-Member -NotePropertyName "RelativePath"   -NotePropertyValue $rel
    $obj | Add-Member -NotePropertyName "FullPath"       -NotePropertyValue $full
    $obj | Add-Member -NotePropertyName "PackageName"    -NotePropertyValue $pkgName
    $obj | Add-Member -NotePropertyName "PackageVersion" -NotePropertyValue $pkgVersion
    $obj | Add-Member -NotePropertyName "WorkspaceRef"   -NotePropertyValue $workspaceRef
    $obj | Add-Member -NotePropertyName "ImportCount"    -NotePropertyValue $importCount
    $obj | Add-Member -NotePropertyName "GitLastCommit"  -NotePropertyValue $gitLastCommit
    $obj | Add-Member -NotePropertyName "CategoryHint"   -NotePropertyValue $category

    $results += $obj
}

if ($results.Count -eq 0) {
    Write-Host "No results to write (no existing candidates processed)." -ForegroundColor Yellow

    if (Test-Path $reportPath) {
        Remove-Item -LiteralPath $reportPath -Force -ErrorAction SilentlyContinue
        Write-Host "Old analysis file removed: $reportPath" -ForegroundColor DarkYellow
    }

    return
}

$results | Export-Csv -LiteralPath $reportPath -NoTypeInformation -Encoding UTF8

Write-Host ""
Write-Host "Summary by CategoryHint:" -ForegroundColor Cyan
$results |
    Group-Object CategoryHint |
    Sort-Object Count -Descending |
    ForEach-Object {
        "{0,-24} {1,4}" -f $_.Name, $_.Count
    } | Write-Host

Write-Host ""
Write-Host ("Analysis written to: " + $reportPath) -ForegroundColor Green
