[CmdletBinding()]
param(
    [string]$RepoRoot = (Get-Location).Path
)

$ErrorActionPreference = "Stop"

Write-Host "============================================================"
Write-Host "  BThwani - SSOT Gaps & Weaknesses Full Check"
Write-Host "  RepoRoot: $RepoRoot"
Write-Host "  Time    : $(Get-Date)"
Write-Host "============================================================"

# -------------------------------------------------------------
# إعداد المسارات والتجهيز
# -------------------------------------------------------------
$registryMasterDir = Join-Path $RepoRoot "registry\\master"
$reportsDir        = Join-Path $RepoRoot "reports\\gaps"

if (-not (Test-Path $reportsDir)) {
    New-Item -ItemType Directory -Path $reportsDir -Force | Out-Null
}

# ملفات أساسية
$muNormPath   = Join-Path $registryMasterDir "Master_OPERATIONS_UNIVERSE_normalized.csv"
$muSurfPath   = Join-Path $registryMasterDir "Master_OPERATIONS_UNIVERSE_surfaces_normalized.csv"
$oasOpsPath   = Join-Path $registryMasterDir "Master_OAS_OPERATIONS.csv"
$screensPath  = Join-Path $registryMasterDir "Master_SCREENS_CATALOG.csv"
$traceTblPath = Join-Path $registryMasterDir "Master_TRACEABILITY.csv"

# final_traces.json (التعامل مع احتمال وجوده في الجذر أو مجلد traces)
$tracesJsonPath = Join-Path $RepoRoot "final_traces.json"
if (-not (Test-Path $tracesJsonPath)) {
    $tracesJsonPath = Join-Path $RepoRoot "traces\\final_traces.json"
}

# IA_MAP.json (محاولة في الجذر ثم في مجلد لوحات التحكم)
$iaMapPath = Join-Path $RepoRoot "IA_MAP.json"
if (-not (Test-Path $iaMapPath)) {
    $iaMapPath = Join-Path $RepoRoot "web\\dashboards\\config\\IA_MAP.json"
}

# -------------------------------------------------------------
# تحميل البيانات (مع حراسة على الملفات المفقودة)
# -------------------------------------------------------------
function Load-CsvSafe {
    param(
        [string]$Path,
        [string]$Label
    )
    if (-not (Test-Path $Path)) {
        Write-Warning "[WARN] $Label not found at: $Path"
        return @()
    }
    try {
        return Import-Csv $Path
    }
    catch {
        Write-Warning "[WARN] Failed to Import-Csv for $Label at $Path : $($_.Exception.Message)"
        return @()
    }
}

Write-Host ""
Write-Host "------------------------------"
Write-Host "[0] Loading core registry files"
Write-Host "------------------------------"

$muNorm   = Load-CsvSafe -Path $muNormPath   -Label "Master_OPERATIONS_UNIVERSE_normalized"
$muSurf   = Load-CsvSafe -Path $muSurfPath   -Label "Master_OPERATIONS_UNIVERSE_surfaces_normalized"
$oasOps   = Load-CsvSafe -Path $oasOpsPath   -Label "Master_OAS_OPERATIONS"
$screens  = Load-CsvSafe -Path $screensPath  -Label "Master_SCREENS_CATALOG"
$traceTbl = Load-CsvSafe -Path $traceTblPath -Label "Master_TRACEABILITY"

$traces = @()
if (Test-Path $tracesJsonPath) {
    try {
        $raw = Get-Content $tracesJsonPath -Raw | ConvertFrom-Json
        if ($raw.value) {
            $traces = $raw.value
        } else {
            $traces = $raw
        }
    }
    catch {
        Write-Warning "[WARN] Failed to load final_traces.json : $($_.Exception.Message)"
    }
} else {
    Write-Warning "[WARN] final_traces.json not found."
}

$iaMap = $null
if (Test-Path $iaMapPath) {
    try {
        $iaMap = Get-Content $iaMapPath -Raw | ConvertFrom-Json
    }
    catch {
        Write-Warning "[WARN] Failed to load IA_MAP.json : $($_.Exception.Message)"
    }
} else {
    Write-Warning "[WARN] IA_MAP.json not found."
}

# -------------------------------------------------------------
# [1] فجوات service_code في Master_OPERATIONS_UNIVERSE_normalized
# -------------------------------------------------------------
Write-Host ""
Write-Host "------------------------------"
Write-Host "[1] Service Code Gaps"
Write-Host "------------------------------"

if ($muNorm.Count -eq 0) {
    Write-Warning "[WARN] Master_OPERATIONS_UNIVERSE_normalized is empty or missing. Skipping service_code gaps."
} else {
    $totalMu = $muNorm.Count
    $emptyService = $muNorm | Where-Object { -not $_.service_code } 
    $unknownService = $muNorm | Where-Object { $_.service_code -eq 'UNKNOWN' }

    $emptyCount   = $emptyService.Count
    $unknownCount = $unknownService.Count

    Write-Host ("Total operations             : {0}" -f $totalMu)
    Write-Host ("Empty service_code (null)    : {0}" -f $emptyCount)
    Write-Host ("UNKNOWN service_code         : {0}" -f $unknownCount)
    Write-Host ("Unresolved service_code (%)  : {0:N2}%%" -f (($emptyCount + $unknownCount) * 100.0 / [Math]::Max(1,$totalMu)))

    # حفظ قائمة مفصلة للفجوات
    $svcGapsPath = Join-Path $reportsDir "service_code_gaps.csv"
    ($emptyService + $unknownService) | Select-Object op_uid, http_method, path_or_route, service_code, service_domain, surface_id |
        Export-Csv -Path $svcGapsPath -NoTypeInformation -Encoding UTF8

    Write-Host ("[OUT] Detailed service_code gaps written to: {0}" -f $svcGapsPath)

    # Top 10 حسب المسار للعرض السريع
    Write-Host ""
    Write-Host "Top 10 sample gaps (service_code missing/UNKNOWN):"
    ($emptyService + $unknownService) |
        Select-Object -First 10 op_uid, http_method, path_or_route, service_code, service_domain, surface_id |
        Format-Table -AutoSize | Out-String | Write-Host
}

# -------------------------------------------------------------
# [2] Parity بين Master_OAS_OPERATIONS و Universe
# -------------------------------------------------------------
Write-Host ""
Write-Host "------------------------------"
Write-Host "[2] OpenAPI vs Universe Parity"
Write-Host "------------------------------"

if ($muSurf.Count -eq 0 -or $oasOps.Count -eq 0) {
    Write-Warning "[WARN] Missing muSurf or oasOps. Skipping parity section."
} else {
    # بناء أزواج method+path
    $muPairs = $muSurf | ForEach-Object {
        [PSCustomObject]@{
            Key  = ("{0} {1}" -f $_.http_method, $_.path_or_route)
            Row  = $_
        }
    }

    $oasPairs = $oasOps | ForEach-Object {
        [PSCustomObject]@{
            Key  = ("{0} {1}" -f $_.method, $_.path)
            Row  = $_
        }
    }

    $muDict  = @{}
    foreach ($m in $muPairs) {
        if (-not $muDict.ContainsKey($m.Key)) {
            $muDict[$m.Key] = $m.Row
        }
    }

    $oasDict = @{}
    foreach ($o in $oasPairs) {
        if (-not $oasDict.ContainsKey($o.Key)) {
            $oasDict[$o.Key] = $o.Row
        }
    }

    $muKeys  = [System.Collections.Generic.HashSet[string]]::new()
    $oasKeys = [System.Collections.Generic.HashSet[string]]::new()

    foreach ($k in $muDict.Keys) { [void]$muKeys.Add($k) }
    foreach ($k in $oasDict.Keys) { [void]$oasKeys.Add($k) }

    $common   = 0
    foreach ($k in $muKeys) {
        if ($oasKeys.Contains($k)) { $common++ }
    }

    $muOnly  = $muKeys.Count - $common
    $oasOnly = $oasKeys.Count - $common

    Write-Host ("Universe unique operations : {0}" -f $muKeys.Count)
    Write-Host ("OAS unique operations      : {0}" -f $oasKeys.Count)
    Write-Host ("Common (Parity)            : {0}" -f $common)
    Write-Host ("Universe-only              : {0}" -f $muOnly)
    Write-Host ("OAS-only                   : {0}" -f $oasOnly)

    # حفظ تفاصيل الفجوات
    $muOnlyPath  = Join-Path $reportsDir "parity_universe_only.csv"
    $oasOnlyPath = Join-Path $reportsDir "parity_oas_only.csv"

    $muOnlyRows = @()
    foreach ($k in $muKeys) {
        if (-not $oasKeys.Contains($k)) {
            $muOnlyRows += $muDict[$k]
        }
    }

    $oasOnlyRows = @()
    foreach ($k in $oasKeys) {
        if (-not $muKeys.Contains($k)) {
            $oasOnlyRows += $oasDict[$k]
        }
    }

    if ($muOnlyRows.Count -gt 0) {
        $muOnlyRows | Export-Csv -Path $muOnlyPath -NoTypeInformation -Encoding UTF8
        Write-Host ("[OUT] Universe-only operations exported to: {0}" -f $muOnlyPath)
    } else {
        Write-Host "[OK] No Universe-only operations (vs OAS)."
    }

    if ($oasOnlyRows.Count -gt 0) {
        $oasOnlyRows | Export-Csv -Path $oasOnlyPath -NoTypeInformation -Encoding UTF8
        Write-Host ("[OUT] OAS-only operations exported to: {0}" -f $oasOnlyPath)
    } else {
        Write-Host "[OK] No OAS-only operations (vs Universe)."
    }
}

# -------------------------------------------------------------
# [3] فجوات Traceability (Universe  final_traces.json)
# -------------------------------------------------------------
Write-Host ""
Write-Host "------------------------------"
Write-Host "[3] Traceability Gaps (Universe vs final_traces)"
Write-Host "------------------------------"

if ($muSurf.Count -eq 0 -or $traces.Count -eq 0) {
    Write-Warning "[WARN] Missing muSurf or traces. Skipping traceability gaps."
} else {
    # مفتاح الربط: method + path
    $muKeyToRow = @{}
    foreach ($row in $muSurf) {
        $key = ("{0} {1}" -f $row.http_method, $row.path_or_route)
        if (-not $muKeyToRow.ContainsKey($key)) {
            $muKeyToRow[$key] = @()
        }
        $muKeyToRow[$key] += $row
    }

    $traceKeyToRow = @{}
    foreach ($t in $traces) {
        $key = ("{0} {1}" -f $t.method, $t.path)
        if (-not $traceKeyToRow.ContainsKey($key)) {
            $traceKeyToRow[$key] = @()
        }
        $traceKeyToRow[$key] += $t
    }

    $muKeys    = $muKeyToRow.Keys
    $traceKeys = $traceKeyToRow.Keys

    $muOnlyList    = @()
    $traceOnlyList = @()

    foreach ($k in $muKeys) {
        if (-not $traceKeyToRow.ContainsKey($k)) {
            $muOnlyList += $muKeyToRow[$k]
        }
    }

    foreach ($k in $traceKeys) {
        if (-not $muKeyToRow.ContainsKey($k)) {
            $traceOnlyList += $traceKeyToRow[$k]
        }
    }

    $muOnlyCount    = $muOnlyList.Count
    $traceOnlyCount = $traceOnlyList.Count

    Write-Host ("Universe with no trace      : {0}" -f $muOnlyCount)
    Write-Host ("Trace with no universe op   : {0}" -f $traceOnlyCount)

    $uniNoTracePath = Join-Path $reportsDir "universe_not_in_traces.csv"
    $traceNoUniPath = Join-Path $reportsDir "traces_not_in_universe.csv"

    if ($muOnlyCount -gt 0) {
        $muOnlyList |
            Select-Object op_uid, http_method, path_or_route, service_code, surface_id, dashboard_tab_id, action_id |
            Export-Csv -Path $uniNoTracePath -NoTypeInformation -Encoding UTF8
        Write-Host ("[OUT] Universe without traces exported to: {0}" -f $uniNoTracePath)
    } else {
        Write-Host "[OK] All Universe operations have at least one trace."
    }

    if ($traceOnlyCount -gt 0) {
        $traceOnlyList |
            Select-Object surface_id, screen_id, action_id, method, path, rbac_role, trace_link_ok, notes, source_file |
            Export-Csv -Path $traceNoUniPath -NoTypeInformation -Encoding UTF8
        Write-Host ("[OUT] Traces without universe op exported to: {0}" -f $traceNoUniPath)
    } else {
        Write-Host "[OK] All traces map to an operation in Universe."
    }

    # فحص جودة trace_link_ok
    $badTraceFlag = $traces | Where-Object {
        $v = "" + $_.trace_link_ok
        $v.ToLower() -notin @('true','false')
    }
    $badCount = $badTraceFlag.Count

    Write-Host ""
    Write-Host ("Non-boolean trace_link_ok   : {0}" -f $badCount)
    if ($badCount -gt 0) {
        $badTracePath = Join-Path $reportsDir "trace_link_ok_non_boolean.csv"
        $badTraceFlag |
            Select-Object surface_id, screen_id, action_id, method, path, trace_link_ok, notes, source_file |
            Export-Csv -Path $badTracePath -NoTypeInformation -Encoding UTF8
        Write-Host ("[OUT] Non-boolean trace_link_ok rows exported to: {0}" -f $badTracePath)
    }
}

# -------------------------------------------------------------
# [4] تغطية الأسطح/الممثلين (Universe + Traces)
# -------------------------------------------------------------
Write-Host ""
Write-Host "------------------------------"
Write-Host "[4] Surface / Actor Coverage"
Write-Host "------------------------------"

if ($muSurf.Count -gt 0) {
    Write-Host "Universe surface_id distribution:"
    $muSurf | Group-Object surface_id | Sort-Object Count -Descending | ForEach-Object {
        "{0,-8} : {1}" -f $_.Name, $_.Count
    } | Write-Host
}

if ($traces.Count -gt 0) {
    Write-Host ""
    Write-Host "Traces surface_id (raw) distribution:"
    $traces | Group-Object surface_id | Sort-Object Count -Descending | ForEach-Object {
        "{0,-20} : {1}" -f $_.Name, $_.Count
    } | Write-Host

    # Map traces.surface_id إلى actor_id موحد (للتحليل فقط)
    function Get-ActorIdFromSurface {
        param([string]$surface)
        if (-not $surface) { return "UNKNOWN" }
        $s = $surface.ToLowerInvariant()

        if ($s -in @('app-user','app_user','app user','app.user','user','website','webapp')) {
            return 'USER'
        }
        elseif ($s -in @('app-partner','partner','portal-partner','portal_partner')) {
            return 'PARTNER'
        }
        elseif ($s -in @('app-captain','captain')) {
            return 'CAPTAIN'
        }
        elseif ($s -in @('app-field','field')) {
            return 'FIELD'
        }
        elseif ($s.StartsWith('dash-')) {
            return 'ADMIN'
        }
        else {
            return 'UNKNOWN'
        }
    }

    $traceActors = $traces | ForEach-Object {
        [PSCustomObject]@{
            actor_id   = Get-ActorIdFromSurface -surface $_.surface_id
            surface_id = $_.surface_id
        }
    }

    Write-Host ""
    Write-Host "Traces actor_id distribution (mapped from surface_id):"
    $traceActors | Group-Object actor_id | Sort-Object Count -Descending | ForEach-Object {
        "{0,-8} : {1}" -f $_.Name, $_.Count
    } | Write-Host

    # حفظ خريطة الأسطح إلى actor_id لتحليل أعمق
    $actorMapPath = Join-Path $reportsDir "traces_surface_to_actor_map.csv"
    $traceActors |
        Group-Object surface_id, actor_id |
        Select-Object @{Name='surface_id';Expression={$_.Group[0].surface_id}},
                      @{Name='actor_id';Expression={$_.Group[0].actor_id}},
                      @{Name='count';Expression={$_.Count}} |
        Export-Csv -Path $actorMapPath -NoTypeInformation -Encoding UTF8

    Write-Host ("[OUT] Surface→Actor mapping exported to: {0}" -f $actorMapPath)
}

# -------------------------------------------------------------
# [5] تغطية الشاشات (IA_MAP  Master_SCREENS_CATALOG) إن وُجدت
# -------------------------------------------------------------
Write-Host ""
Write-Host "------------------------------"
Write-Host "[5] IA vs Screens Coverage"
Write-Host "------------------------------"

if ($iaMap -eq $null -or $screens.Count -eq 0) {
    Write-Warning "[WARN] Missing IA_MAP.json or Master_SCREENS_CATALOG.csv. Skipping IA coverage check."
} else {
    # افتراض أن IA_MAP يحتوي على حقل screens أو nodes فيها screen_id
    $iaScreens = @()

    # جمع screen_id من IA_MAP بحسب البنية المتوقعة (structure.nodes[*].screen_id)
    if ($iaMap.structure -and $iaMap.structure.nodes) {
        foreach ($n in $iaMap.structure.nodes) {
            if ($n.screen_id) {
                $iaScreens += $n.screen_id
            }
        }
    }

    $iaScreens = $iaScreens | Where-Object { $_ } | Select-Object -Unique

    $screensIds = $screens.screen_id | Where-Object { $_ } | Select-Object -Unique

    $iaSet      = [System.Collections.Generic.HashSet[string]]::new()
    foreach ($s in $iaScreens) { [void]$iaSet.Add($s) }

    $screensSet = [System.Collections.Generic.HashSet[string]]::new()
    foreach ($s in $screensIds) { [void]$screensSet.Add($s) }

    $inIaNotScreens    = @()
    $inScreensNotInIa  = @()

    foreach ($s in $iaSet) {
        if (-not $screensSet.Contains($s)) {
            $inIaNotScreens += $s
        }
    }

    foreach ($s in $screensSet) {
        if (-not $iaSet.Contains($s)) {
            $inScreensNotInIa += $s
        }
    }

    Write-Host ("Screens in IA only          : {0}" -f $inIaNotScreens.Count)
    Write-Host ("Screens in Master only      : {0}" -f $inScreensNotInIa.Count)

    $iaOnlyPath   = Join-Path $reportsDir "ia_screens_not_in_master.csv"
    $masterOnlyPath = Join-Path $reportsDir "screens_not_in_ia.csv"

    if ($inIaNotScreens.Count -gt 0) {
        $inIaNotScreens | ForEach-Object {
            [PSCustomObject]@{ screen_id = $_ }
        } | Export-Csv -Path $iaOnlyPath -NoTypeInformation -Encoding UTF8
        Write-Host ("[OUT] IA-only screens exported to: {0}" -f $iaOnlyPath)
    } else {
        Write-Host "[OK] All IA screens are present in Master_SCREENS_CATALOG."
    }

    if ($inScreensNotInIa.Count -gt 0) {
        $inScreensNotInIa | ForEach-Object {
            [PSCustomObject]@{ screen_id = $_ }
        } | Export-Csv -Path $masterOnlyPath -NoTypeInformation -Encoding UTF8
        Write-Host ("[OUT] Master-only screens exported to: {0}" -f $masterOnlyPath)
    } else {
        Write-Host "[OK] All Master_SCREENS_CATALOG screens are referenced in IA_MAP."
    }
}

Write-Host ""
Write-Host "============================================================"
Write-Host " SSOT Gaps & Weaknesses Full Check - DONE"
Write-Host " Reports (if any) in: $reportsDir"
Write-Host "============================================================"
