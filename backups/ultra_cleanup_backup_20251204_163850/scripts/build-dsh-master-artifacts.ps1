param(
    [string]$RepoRoot = ""
)

if (-not $RepoRoot -or $RepoRoot.Trim() -eq "") {
    $RepoRoot = (Get-Location).ProviderPath
}

Write-Host "============================================================"
Write-Host "  BThwani - Build DSH Master Artifacts"
Write-Host "  RepoRoot : $RepoRoot"
Write-Host "  Time     : $(Get-Date)"
Write-Host "============================================================"

function Resolve-PathSafe([string]$relative) {
    return (Join-Path $RepoRoot $relative)
}

# المسارات الأساسية
$masterOpsPath      = Resolve-PathSafe "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
$masterScreensPath  = Resolve-PathSafe "registry/master-ops/Master_SCREENS_CATALOG.csv"
$masterTracePath    = Resolve-PathSafe "registry/master-ops/Master_TRACEABILITY.csv"

$outDir = Resolve-PathSafe "registry/master-ops/dsh"

if (-not (Test-Path $masterOpsPath)) {
    throw "لم يتم العثور على Master_OPERATIONS_UNIVERSE_normalized.csv في: $masterOpsPath"
}
if (-not (Test-Path $masterScreensPath)) {
    throw "لم يتم العثور على Master_SCREENS_CATALOG.csv في: $masterScreensPath"
}
if (-not (Test-Path $masterTracePath)) {
    throw "لم يتم العثور على Master_TRACEABILITY.csv في: $masterTracePath"
}

if (-not (Test-Path $outDir)) {
    New-Item -ItemType Directory -Path $outDir | Out-Null
}

Write-Host "[1/4] Loading Master_OPERATIONS_UNIVERSE_normalized.csv ..."
$opsAll = Import-Csv -Path $masterOpsPath
$opsDSH = $opsAll | Where-Object { $_.service_code -eq "DSH" }

$opsCount = $opsDSH.Count
Write-Host "      DSH operations count: $opsCount"

# بناء مفتاح الربط مع TRACE (Method + Path)
$opsDSHWithKey = $opsDSH | ForEach-Object {
    $key = ("{0} {1}" -f ($_.http_method.ToUpper().Trim()), ($_.path_or_route.Trim()))
    $_ | Add-Member -NotePropertyName key -NotePropertyValue $key -PassThru
}

# ---------------  ملف DSH_OPERATIONS_UNIVERSE.csv  ---------------
$outOpsPath = Join-Path $outDir "DSH_OPERATIONS_UNIVERSE.csv"
$opsDSH | Export-Csv -Path $outOpsPath -NoTypeInformation -Encoding UTF8
Write-Host "      -> Generated: $outOpsPath"

# ---------------  ملف DSH_SCREENS_CATALOG.csv  ---------------
Write-Host "[2/4] Loading Master_SCREENS_CATALOG.csv ..."
$screensAll = Import-Csv -Path $masterScreensPath
$screensDSH = $screensAll | Where-Object { $_.RelatedService -eq "DSH" }

$screensCount = $screensDSH.Count
Write-Host "      DSH screens count: $screensCount"

$outScreensPath = Join-Path $outDir "DSH_SCREENS_CATALOG.csv"
$screensDSH | Export-Csv -Path $outScreensPath -NoTypeInformation -Encoding UTF8
Write-Host "      -> Generated: $outScreensPath"

# ---------------  ملف DSH_TRACEABILITY.csv  ---------------
Write-Host "[3/4] Loading Master_TRACEABILITY.csv ..."
$traceAll = Import-Csv -Path $masterTracePath

# بناء مفتاح Method + Path في الـ Trace
$traceWithKey = $traceAll | ForEach-Object {
    # لو الحقول فارغة نتجاوز
    if (-not $_.Method -or -not $_.Path) { return $_ | Add-Member -NotePropertyName key -NotePropertyValue "" -PassThru }
    $key = ("{0} {1}" -f ($_.Method.ToUpper().Trim()), ($_.Path.Trim()))
    $_ | Add-Member -NotePropertyName key -NotePropertyValue $key -PassThru
}

# إنشاء Index للـ ops DSH حسب key
$opsIndex = @{}
foreach ($op in $opsDSHWithKey) {
    if (-not [string]::IsNullOrWhiteSpace($op.key)) {
        $opsIndex[$op.key] = $op
    }
}

Write-Host "      Joining Trace with DSH operations by (Method+Path) key ..."
$dshTraceRows = @()

foreach ($row in $traceWithKey) {
    if (-not $row.key) { continue }
    if ($opsIndex.ContainsKey($row.key)) {
        $op = $opsIndex[$row.key]
        $dshTraceRows += [PSCustomObject]@{
            SourceFile   = $row.SourceFile
            SourceType   = $row.SourceType
            Surface      = $row.Surface
            ScreenId     = $row.ScreenId
            OperationId  = $row.OperationId
            Method       = $row.Method
            Path         = $row.Path
            Interaction  = $row.Interaction
            surfaceId    = $row.surfaceId
            op_uid       = $op.op_uid
            service_code = $op.service_code
        }
    }
}

$traceCount = $dshTraceRows.Count
Write-Host "      DSH trace rows count: $traceCount"

$outTracePath = Join-Path $outDir "DSH_TRACEABILITY.csv"
$dshTraceRows | Export-Csv -Path $outTracePath -NoTypeInformation -Encoding UTF8
Write-Host "      -> Generated: $outTracePath"

# ---------------  ملف DSH_IA_SUMMARY.csv  ---------------
Write-Host "[4/4] Building DSH IA summary (surfaceId + ScreenId + operations list) ..."

# نستخدم Group-Object على surfaceId, ScreenId
$groups = $dshTraceRows | Where-Object { $_.surfaceId -and $_.ScreenId } | Group-Object -Property surfaceId, ScreenId

$iaRows = @()
foreach ($g in $groups) {
    $surfaceId = $g.Group[0].surfaceId
    $screenId  = $g.Group[0].ScreenId

    $opsForScreen = $g.Group | Select-Object -ExpandProperty op_uid -Unique
    $opsCount = $opsForScreen.Count
    $opsJoined = ($opsForScreen -join ";")

    $iaRows += [PSCustomObject]@{
        surfaceId       = $surfaceId
        ScreenId        = $screenId
        OperationsCount = $opsCount
        Operations      = $opsJoined
    }
}

$iaCount = $iaRows.Count
Write-Host "      IA rows (unique surfaceId+ScreenId): $iaCount"

$outIAPath = Join-Path $outDir "DSH_IA_SUMMARY.csv"
$iaRows | Sort-Object surfaceId, ScreenId | Export-Csv -Path $outIAPath -NoTypeInformation -Encoding UTF8
Write-Host "      -> Generated: $outIAPath"

Write-Host "============================================================"
Write-Host "  DONE - DSH Master Artifacts built successfully."
Write-Host "  Files:"
Write-Host "    - $outOpsPath"
Write-Host "    - $outScreensPath"
Write-Host "    - $outTracePath"
Write-Host "    - $outIAPath"
Write-Host "============================================================"
