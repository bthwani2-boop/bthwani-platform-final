param(
    [string]$RepoRootParam
)

if (-not $RepoRootParam) {
    # نفترض أن السكربت داخل مجلد scripts تحت الريبو
    $RepoRoot = Split-Path -Parent $PSScriptRoot
} else {
    $RepoRoot = $RepoRootParam
}

Write-Host "============================================================"
Write-Host "  BThwani - Master Global Consistency Scan"
Write-Host "  RepoRoot: $RepoRoot"
Write-Host "  Time    : $(Get-Date)"
Write-Host "============================================================"
Write-Host ""

function Find-SingleFile {
    param(
        [string]$Root,
        [string]$Pattern,
        [switch]$AllowMultiple
    )
    $files = Get-ChildItem -Path $Root -Recurse -File -Filter $Pattern -ErrorAction SilentlyContinue
    if (-not $files) {
        Write-Warning "لم يتم العثور على أي ملف يطابق: $Pattern"
        return $null
    }
    if (-not $AllowMultiple -and $files.Count -gt 1) {
        Write-Warning "تم العثور على أكثر من ملف يطابق: $Pattern"
        $files | ForEach-Object { Write-Host " - $($_.FullName)" }
        # نرجّع أول واحد لكن مع تحذير
        return $files[0]
    }
    return $files
}

function Resolve-Column {
    param(
        [object]$SampleRow,
        [string[]]$Candidates
    )
    if (-not $SampleRow) { return $null }
    $cols = $SampleRow.PSObject.Properties.Name
    foreach ($c in $Candidates) {
        if ($cols -contains $c) { return $c }
    }
    return $null
}

# ------------------------------------------------------------
# 1) العثور على ملفات Master الأساسية
# ------------------------------------------------------------
Write-Host "------------------------------------------------------------"
Write-Host "[STEP 1] Locate Master files" -ForegroundColor Yellow
Write-Host "------------------------------------------------------------"

# استخدام ملفات contracts/ كمصدر رسمي لـ SSoT (Phase 3 migration)
$contractsDir = Join-Path $RepoRoot "contracts"
$registryMasterDir = Join-Path $RepoRoot "registry/master"

$masterOperationsUniverseFile = Get-Item (Join-Path $registryMasterDir "Master_OPERATIONS_UNIVERSE_normalized.csv") -ErrorAction SilentlyContinue
$masterOperationsSurfacesFile = Get-Item (Join-Path $registryMasterDir "Master_OPERATIONS_UNIVERSE_surfaces_normalized.csv") -ErrorAction SilentlyContinue
$masterOASFile                 = Get-Item (Join-Path $contractsDir "master/Master_OAS_OPERATIONS.csv") -ErrorAction SilentlyContinue
$masterTraceFile               = Get-Item (Join-Path $contractsDir "trace/Master_TRACEABILITY.csv") -ErrorAction SilentlyContinue
$iaMapFiles                    = Find-SingleFile -Root $RepoRoot -Pattern "IA_MAP.json" -AllowMultiple

Write-Host ""
Write-Host "Master_OPERATIONS_UNIVERSE_normalized: $($masterOperationsUniverseFile?.FullName)"
Write-Host "Master_OPERATIONS_UNIVERSE_surfaces  : $($masterOperationsSurfacesFile?.FullName)"
Write-Host "Master_OAS_OPERATIONS                : $($masterOASFile?.FullName)"
Write-Host "Master_TRACEABILITY                  : $($masterTraceFile?.FullName)"
Write-Host ""

# ------------------------------------------------------------
# 2) مقارنة ملفات IA_MAP.json عبر SHA256
# ------------------------------------------------------------
Write-Host "------------------------------------------------------------"
Write-Host "[STEP 2] IA_MAP.json Hash Groups" -ForegroundColor Yellow
Write-Host "------------------------------------------------------------"

if ($iaMapFiles) {
    $iaHashes = $iaMapFiles | ForEach-Object {
        $h = Get-FileHash -Path $_.FullName -Algorithm SHA256
        [PSCustomObject]@{
            Path = $_.FullName
            Hash = $h.Hash
        }
    }

    $grouped = $iaHashes | Group-Object -Property Hash

    foreach ($g in $grouped) {
        Write-Host ""
        Write-Host "Hash: $($g.Name)"
        Write-Host "عدد الملفات في هذه المجموعة: $($g.Count)"
        $g.Group | ForEach-Object {
            Write-Host " - $($_.Path)"
        }
    }

    Write-Host ""
    Write-Host ("إجمالي ملفات IA_MAP.json      : {0}" -f $iaHashes.Count)
    Write-Host ("عدد المجموعات المختلفة (Hash) : {0}" -f $grouped.Count)
} else {
    Write-Warning "لا توجد ملفات IA_MAP.json في الريبو."
}

# ------------------------------------------------------------
# 3) إحصاءات Master_OPERATIONS_UNIVERSE_normalized + conflict_resolved
# ------------------------------------------------------------
Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host "[STEP 3] Operations Universe stats" -ForegroundColor Yellow
Write-Host "------------------------------------------------------------"

if ($masterOperationsUniverseFile -and (Test-Path $masterOperationsUniverseFile.FullName)) {
    $universeRows = Import-Csv -Path $masterOperationsUniverseFile.FullName
    $totalUniverse = $universeRows.Count

    $srvCol = Resolve-Column -SampleRow $universeRows[0] -Candidates @("service_code","ServiceCode","service","serviceId")
    $confCol = Resolve-Column -SampleRow $universeRows[0] -Candidates @("conflict_resolved","conflictResolved","ConflictResolved")
    $opUidCol = Resolve-Column -SampleRow $universeRows[0] -Candidates @("op_uid","opUid","OpUid","operation_uid")

    $withService = if ($srvCol) { ($universeRows | Where-Object { $_.$srvCol -and $_.$srvCol -ne "UNKNOWN" }).Count } else { 0 }
    $unknownService = if ($srvCol) { ($universeRows | Where-Object { -not $_.$srvCol -or $_.$srvCol -eq "UNKNOWN" }).Count } else { $totalUniverse }

    $confTrue = if ($confCol) { ($universeRows | Where-Object { $_.$confCol -match '^(?i:true)$' }).Count } else { 0 }
    $confFalse = if ($confCol) { ($universeRows | Where-Object { $_.$confCol -match '^(?i:false)$' }).Count } else { 0 }

    $opUidDuplicates = 0
    if ($opUidCol) {
        $opUidGroups = $universeRows | Group-Object -Property $opUidCol
        $opUidDuplicates = ($opUidGroups | Where-Object { $_.Count -gt 1 }).Count
    }

    Write-Host ("إجمالي صفوف الكون                  : {0}" -f $totalUniverse)
    Write-Host ("صفوف لديها خدمة معرّفة ( UNKNOWN) : {0}" -f $withService)
    Write-Host ("صفوف UNKNOWN أو بدون خدمة          : {0}" -f $unknownService)
    if ($totalUniverse -gt 0) {
        Write-Host ("نسبة الصفوف ذات خدمة معرّفة        : {0:N2}%" -f (($withService / $totalUniverse) * 100))
    }
    Write-Host ""
    Write-Host ("conflict_resolved = true  : {0}" -f $confTrue)
    Write-Host ("conflict_resolved = false : {0}" -f $confFalse)
    if ($confTrue + $confFalse -gt 0) {
        Write-Host ("نسبة resolved (true)      : {0:N2}%" -f (($confTrue / ($confTrue + $confFalse)) * 100))
    }
    Write-Host ""
    Write-Host ("عدد op_uid التي لها أكثر من صف     : {0}" -f $opUidDuplicates)
} else {
    Write-Warning "لم يتم تحميل Master_OPERATIONS_UNIVERSE_normalized.csv"
}

# ------------------------------------------------------------
# 4) OAS vs Surfaces vs TRACEABILITY تغطية العمليات
# ------------------------------------------------------------
Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host "[STEP 4] OAS vs Surfaces vs TRACEABILITY coverage" -ForegroundColor Yellow
Write-Host "------------------------------------------------------------"

# -- 4.1 تحميل OAS operations
$oasRows = $null
$methodCol = $null
$pathCol = $null

if ($masterOASFile -and (Test-Path $masterOASFile.FullName)) {
    $oasRows = Import-Csv -Path $masterOASFile.FullName
    if ($oasRows.Count -gt 0) {
        $methodCol = Resolve-Column -SampleRow $oasRows[0] -Candidates @("method","Method","http_method")
        $pathCol   = Resolve-Column -SampleRow $oasRows[0] -Candidates @("path","Path","route","Route")
    }
    Write-Host ("إجمالي عمليات OAS (HTTP)            : {0}" -f $oasRows.Count)
    Write-Host "حقل method المستخدم في OAS          : $methodCol"
    Write-Host "حقل path المستخدم في OAS            : $pathCol"
} else {
    Write-Warning "لم يتم تحميل Master_OAS_OPERATIONS.csv"
}

# -- 4.2 تحميل Surfaces
$surfacesRows = $null
$surfMethodCol = $null
$surfPathCol = $null

if ($masterOperationsSurfacesFile -and (Test-Path $masterOperationsSurfacesFile.FullName)) {
    $surfacesRows = Import-Csv -Path $masterOperationsSurfacesFile.FullName
    if ($surfacesRows.Count -gt 0) {
        $surfMethodCol = Resolve-Column -SampleRow $surfacesRows[0] -Candidates @("http_method","method","Method")
        $surfPathCol   = Resolve-Column -SampleRow $surfacesRows[0] -Candidates @("path_or_route","path","route","Path","Route")
    }
    Write-Host ("إجمالي عمليات Surfaces (HTTP-ish)   : {0}" -f $surfacesRows.Count)
    Write-Host "حقل method المستخدم في Surfaces     : $surfMethodCol"
    Write-Host "حقل path المستخدم في Surfaces       : $surfPathCol"
} else {
    Write-Warning "لم يتم تحميل Master_OPERATIONS_UNIVERSE_surfaces_normalized.csv"
}

# -- 4.3 تحميل TRACEABILITY
$traceRows = $null
$traceMethodCol = $null
$tracePathCol = $null

if ($masterTraceFile -and (Test-Path $masterTraceFile.FullName)) {
    $traceRows = Import-Csv -Path $masterTraceFile.FullName
    if ($traceRows.Count -gt 0) {
        $traceMethodCol = Resolve-Column -SampleRow $traceRows[0] -Candidates @("Method","method","http_method")
        $tracePathCol   = Resolve-Column -SampleRow $traceRows[0] -Candidates @("Path","path","route","Route")
    }
    Write-Host ("إجمالي صفوف Master_TRACEABILITY    : {0}" -f $traceRows.Count)
    Write-Host "حقل Method في TRACE                 : $traceMethodCol"
    Write-Host "حقل Path   في TRACE                 : $tracePathCol"
} else {
    Write-Warning "لم يتم تحميل Master_TRACEABILITY.csv"
}

# -- 4.4 بناء المفاتيح والمقارنات
if ($oasRows -and $methodCol -and $pathCol) {
    $oasKeys = $oasRows | ForEach-Object {
        "$($_.$methodCol.ToUpper())|$($_.$pathCol)"
    }

    $oasKeySet = [System.Collections.Generic.HashSet[string]]::new()
    foreach ($k in $oasKeys) { $oasKeySet.Add($k) | Out-Null }

    # Surfaces keys
    $surfKeySet = $null
    if ($surfacesRows -and $surfMethodCol -and $surfPathCol) {
        $surfKeySet = [System.Collections.Generic.HashSet[string]]::new()
        foreach ($row in $surfacesRows) {
            $m = $row.$surfMethodCol
            $p = $row.$surfPathCol
            if ($m -and $p) {
                $surfKeySet.Add(("$($m.ToUpper())|$p")) | Out-Null
            }
        }
    }

    # Trace keys
    $traceKeySet = $null
    if ($traceRows -and $traceMethodCol -and $tracePathCol) {
        $traceKeySet = [System.Collections.Generic.HashSet[string]]::new()
        foreach ($row in $traceRows) {
            $m = $row.$traceMethodCol
            $p = $row.$tracePathCol
            if ($m -and $p) {
                $traceKeySet.Add(("$($m.ToUpper())|$p")) | Out-Null
            }
        }
    }

    $oasCount = $oasKeySet.Count
    Write-Host ""
    Write-Host ("عدد مفاتيح OAS الفريدة             : {0}" -f $oasCount)

    if ($surfKeySet) {
        $surfCount = $surfKeySet.Count
        $oasInSurf = 0
        foreach ($k in $oasKeySet) {
            if ($surfKeySet.Contains($k)) { $oasInSurf++ }
        }
        $surfNotInOas = 0
        foreach ($k in $surfKeySet) {
            if (-not $oasKeySet.Contains($k)) { $surfNotInOas++ }
        }

        Write-Host ("عدد مفاتيح Surfaces الفريدة        : {0}" -f $surfCount)
        Write-Host ("عمليات OAS الموجودة في Surfaces    : {0}" -f $oasInSurf)
        if ($oasCount -gt 0) {
            Write-Host ("نسبة تغطية OAS داخل Surfaces       : {0:N2}%" -f (($oasInSurf / $oasCount) * 100))
        }
        Write-Host ("عدد مفاتيح Surfaces بلا مقابل في OAS: {0}" -f $surfNotInOas)
    }

    if ($traceKeySet) {
        $traceCount = $traceKeySet.Count
        $oasInTrace = 0
        foreach ($k in $oasKeySet) {
            if ($traceKeySet.Contains($k)) { $oasInTrace++ }
        }

        Write-Host ""
        Write-Host ("عدد مفاتيح TRACE الفريدة           : {0}" -f $traceCount)
        Write-Host ("عمليات OAS الموجودة في TRACE       : {0}" -f $oasInTrace)
        if ($oasCount -gt 0) {
            Write-Host ("نسبة تغطية OAS داخل TRACE          : {0:N2}%" -f (($oasInTrace / $oasCount) * 100))
        }

        # عمليات موجودة في TRACE وليست في OAS
        $traceNotInOas = 0
        foreach ($k in $traceKeySet) {
            if (-not $oasKeySet.Contains($k)) { $traceNotInOas++ }
        }
        Write-Host ("مفاتيح TRACE بلا مقابل في OAS      : {0}" -f $traceNotInOas)
    }
} else {
    Write-Warning "لا يمكن حساب تغطية OAS لأن method/path لم يتم التعرف عليهما."
}

Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host "Scan finished."
Write-Host "استخدم هذه الأرقام لصياغة مهام إغلاق نهائية لاحقًا."
Write-Host "------------------------------------------------------------"
