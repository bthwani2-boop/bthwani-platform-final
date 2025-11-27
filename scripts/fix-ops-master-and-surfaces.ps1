param(
    [switch]$FixMaster,
    [switch]$FillSurfaceIds
)

# إذا لم تُمرر أي سوئيتش، نفّذ المهمتين معًا
if (-not $FixMaster -and -not $FillSurfaceIds) {
    $FixMaster = $true
    $FillSurfaceIds = $true
}

Write-Host "============================================================"
Write-Host "  BThwani - Wave0 G0 Fix (Master & Surfaces)"
Write-Host "  RepoRoot: $PSScriptRoot"
Write-Host "  Time    : $(Get-Date)"
Write-Host "============================================================"

$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $repoRoot

function Ensure-Directory {
    param(
        [string]$Path
    )
    if (-not (Test-Path $Path)) {
        New-Item -ItemType Directory -Path $Path | Out-Null
    }
}

function Backup-And-Copy {
    param(
        [string]$Source,
        [string]$Dest,
        [string]$BackupDir
    )

    if (-not (Test-Path $Source)) {
        Write-Warning "  [SKIP] Source not found: $Source"
        return
    }

    Ensure-Directory -Path (Split-Path $Dest -Parent)
    Ensure-Directory -Path $BackupDir

    if (Test-Path $Dest) {
        $fileName = Split-Path $Dest -Leaf
        $timestamp = (Get-Date -Format "yyyyMMdd_HHmmss")
        $backupPath = Join-Path $BackupDir "$fileName.bak_$timestamp"
        Write-Host "  [BACKUP] $Dest -> $backupPath"
        Move-Item -Path $Dest -Destination $backupPath
    }

    Write-Host "  [COPY] $Source -> $Dest"
    Copy-Item -Path $Source -Destination $Dest
}

if ($FixMaster) {
    Write-Host "------------------------------------------------------------"
    Write-Host "[G0] Fix Master Dashboard CSV files (SCREENS + TRACE)"
    Write-Host "------------------------------------------------------------"

    $masterDir   = Join-Path $repoRoot "master"
    $registryDir = Join-Path $repoRoot "registry\master-ops"
    $legacyRoot  = Join-Path $repoRoot "legacy\master-dashboard"

    Ensure-Directory -Path $masterDir
    Ensure-Directory -Path $legacyRoot

    # 1) إصلاح Master_dashboard SCREENS_CATALOG.csv
    $srcScreens = Join-Path $registryDir "Master_SCREENS_CATALOG.csv"
    $dstScreens = Join-Path $masterDir "Master_dashboard SCREENS_CATALOG.csv"
    Backup-And-Copy -Source $srcScreens -Dest $dstScreens -BackupDir $legacyRoot

    # 2) إصلاح Master_dashboard TRACEABILITY.csv
    $srcTrace = Join-Path $registryDir "Master_TRACEABILITY.csv"
    $dstTrace = Join-Path $masterDir "Master_dashboard TRACEABILITY.csv"
    Backup-And-Copy -Source $srcTrace -Dest $dstTrace -BackupDir $legacyRoot

    Write-Host "  [OK] Master dashboard CSVs now mirror registry\master-ops as SSoT."
}

# دالة لمساعدة: محاولة قراءة CSV بأكثر من احتمال بسيط للهيدر
function Import-Csv-Safe {
    param(
        [string]$Path
    )

    try {
        return Import-Csv -Path $Path
    } catch {
        Write-Warning "  [WARN] Failed to Import-Csv: $Path. $_"
        return $null
    }
}

if ($FillSurfaceIds) {
    Write-Host "------------------------------------------------------------"
    Write-Host "[G0] Normalize & Fill surfaceId in TRACEABILITY CSVs"
    Write-Host "------------------------------------------------------------"

    # 1) بناء خريطة screenId -> surfaceId من كل SCREENS_CATALOG
    $screensFiles = Get-ChildItem -Path $repoRoot -Recurse -File |
        Where-Object {
            $_.Name -like "*SCREENS_CATALOG*.csv" -and
            $_.FullName -notmatch "\\legacy\\"
        }

    $screenToSurface = @{}
    $totalScreens = 0

    foreach ($file in $screensFiles) {
        Write-Host "  [SCREENS] Loading: $($file.FullName)"
        $rows = Import-Csv-Safe -Path $file.FullName
        if (-not $rows) { continue }

        foreach ($row in $rows) {
            # محاولة اكتشاف أسماء الأعمدة المحتملة
            $screenId   = $null
            $surfaceId  = $null

            if ($row.PSObject.Properties.Name -contains 'screenId') {
                $screenId = $row.screenId
            } elseif ($row.PSObject.Properties.Name -contains 'screen_id') {
                $screenId = $row.screen_id
            }

            if ($row.PSObject.Properties.Name -contains 'surfaceId') {
                $surfaceId = $row.surfaceId
            } elseif ($row.PSObject.Properties.Name -contains 'surface_id') {
                $surfaceId = $row.surface_id
            }

            if ([string]::IsNullOrWhiteSpace($screenId)) { continue }
            if ([string]::IsNullOrWhiteSpace($surfaceId)) { continue }

            # خزّن أول قيمة غير فارغة
            if (-not $screenToSurface.ContainsKey($screenId)) {
                $screenToSurface[$screenId] = $surfaceId
                $totalScreens++
            }
        }
    }

    Write-Host "  [MAP] Collected surfaceId for $totalScreens unique screenId(s)."

    # 2) المرور على كل ملفات TRACEABILITY وتعبئة surfaceId إن أمكن
    $traceFiles = Get-ChildItem -Path $repoRoot -Recurse -File |
        Where-Object {
            $_.Name -like "*TRACEABILITY*.csv" -and
            $_.FullName -notmatch "\\legacy\\"
        }

    foreach ($file in $traceFiles) {
        Write-Host "  [TRACE] Normalizing: $($file.FullName)"

        $rows = Import-Csv-Safe -Path $file.FullName
        if (-not $rows) { continue }

        if (-not $rows.Count) {
            Write-Warning "    [SKIP] Empty CSV: $($file.FullName)"
            continue
        }

        # اكتشاف أعمدة الشاشة والسطح
        $hasSurfaceId = $rows[0].PSObject.Properties.Name -contains 'surfaceId'
        $hasSurface_id = $rows[0].PSObject.Properties.Name -contains 'surface_id'
        $hasScreenId = $rows[0].PSObject.Properties.Name -contains 'screenId' -or
                       $rows[0].PSObject.Properties.Name -contains 'screen_id'

        # إذا لا يوجد عمود surfaceId أو surface_id، أنشئه
        if (-not $hasSurfaceId -and -not $hasSurface_id) {
            foreach ($row in $rows) {
                # إضافة خاصية surfaceId ديناميكياً
                $row | Add-Member -NotePropertyName "surfaceId" -NotePropertyValue "" -Force
            }
            $hasSurfaceId = $true
        }

        $updated = 0
        foreach ($row in $rows) {
            # جلب screenId
            $screenId = $null
            if ($row.PSObject.Properties.Name -contains 'screenId') {
                $screenId = $row.screenId
            } elseif ($row.PSObject.Properties.Name -contains 'screen_id') {
                $screenId = $row.screen_id
            }

            if ([string]::IsNullOrWhiteSpace($screenId)) { continue }

            # جلب surfaceId الحالي
            $currentSurface = $null
            if ($row.PSObject.Properties.Name -contains 'surfaceId') {
                $currentSurface = $row.surfaceId
            } elseif ($row.PSObject.Properties.Name -contains 'surface_id') {
                $currentSurface = $row.surface_id
            }

            # إذا فارغ ويوجد mapping، عبّه
            if ([string]::IsNullOrWhiteSpace($currentSurface) -and
                $screenToSurface.ContainsKey($screenId)) {

                $newValue = $screenToSurface[$screenId]

                if ($row.PSObject.Properties.Name -contains 'surfaceId') {
                    $row.surfaceId = $newValue
                } elseif ($row.PSObject.Properties.Name -contains 'surface_id') {
                    $row.surface_id = $newValue
                } else {
                    # احتياط: إذا أضفنا surfaceId قبل قليل
                    $row.surfaceId = $newValue
                }

                $updated++
            }
        }

        Write-Host "    [OK] Updated $updated row(s) with surfaceId from SCREENS_CATALOG."

        # إعادة التصدير بصيغة CSV (UTF8)
        try {
            $rows | Export-Csv -Path $file.FullName -NoTypeInformation -Encoding UTF8
        } catch {
            Write-Warning "    [WARN] Failed to Export-Csv: $($file.FullName). $_"
        }
    }

    Write-Host "  [DONE] TRACEABILITY surfaceId normalization complete."
}

Write-Host "============================================================"
Write-Host "  Wave0 G0 Fix finished. Now re-run Wave0Lite to verify."
Write-Host "============================================================"
