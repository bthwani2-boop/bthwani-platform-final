param(
    [string]$RepoRoot = "$(Split-Path $PSCommandPath -Parent | Split-Path -Parent)"
)

Write-Host "============================================================"
Write-Host "  BThwani - Ops Universe Surface Normalization"
Write-Host "  RepoRoot : $RepoRoot"
Write-Host "  Time     : $(Get-Date)"
Write-Host "============================================================`n"

$universeNormPath = Join-Path $RepoRoot "registry\master\Master_OPERATIONS_UNIVERSE_normalized.csv"
$finalTracesPath  = Join-Path $RepoRoot "final_traces.json"

if (-not (Test-Path $universeNormPath)) {
    Write-Host "ERROR: Master_OPERATIONS_UNIVERSE_normalized.csv غير موجود." -ForegroundColor Red
    Write-Host "  $universeNormPath" -ForegroundColor Red
    exit 1
}
if (-not (Test-Path $finalTracesPath)) {
    Write-Host "ERROR: final_traces.json غير موجود." -ForegroundColor Red
    Write-Host "  $finalTracesPath" -ForegroundColor Red
    exit 1
}

Write-Host "Loading normalized universe..." -ForegroundColor Cyan
$universe = Import-Csv $universeNormPath
Write-Host ("Universe rows : {0}" -f $universe.Count)

Write-Host "Loading final_traces.json..." -ForegroundColor Cyan
$finalTraces = Get-Content $finalTracesPath -Raw | ConvertFrom-Json
Write-Host ("Final traces rows : {0}" -f $finalTraces.Count)
Write-Host "------------------------------------------------------------"

# ------------------------------------------------------------
# 1) بناء خريطة Canonical Actor لكل (method + path)
# ------------------------------------------------------------
function Map-SurfaceToActor {
    param(
        [string]$Surface
    )
    if ([string]::IsNullOrWhiteSpace($Surface)) { return $null }

    $s = $Surface.ToLower()

    if ($s -in @("app-user","app_user","user","website","webapp")) {
        return "USER"
    }
    elseif ($s -in @("app-partner","app_partner","portal-partner","portal_partner","dash-partner","dash_partner")) {
        return "PARTNER"
    }
    elseif ($s -like "partner_*") {
        return "PARTNER"
    }
    elseif ($s -in @("app-captain","app_captain","dash-fleet","dash_fleet")) {
        return "CAPTAIN"
    }
    elseif ($s -in @("app-field","app_field")) {
        return "FIELD"
    }
    elseif ($s.StartsWith("dash-")) {
        # أي لوحة تحكم عامة = ADMIN (ما عدا ما سبق)
        return "ADMIN"
    }

    return $null
}

Write-Host "Building method+path -> canonical actor map from final_traces..." -ForegroundColor Cyan

$actorMap = @{}

$finalTraces | ForEach-Object {
    $m = $_.method
    $p = $_.path
    $surf = $_.surface_id

    if ([string]::IsNullOrWhiteSpace($m) -or [string]::IsNullOrWhiteSpace($p)) { return }

    $key = ("{0}|{1}" -f $m, $p)
    $actor = Map-SurfaceToActor -Surface $surf

    if ([string]::IsNullOrWhiteSpace($actor)) { return }

    if (-not $actorMap.ContainsKey($key)) {
        $actorMap[$key] = $actor
    } else {
        # لو فيه أكثر من Actor لنفس key نطبق أولوية بسيطة:
        # PARTNER > CAPTAIN > FIELD > ADMIN > USER
        $existing = $actorMap[$key]
        $priority = @{ "PARTNER"=5; "CAPTAIN"=4; "FIELD"=3; "ADMIN"=2; "USER"=1 }
        if ($priority[$actor] -gt $priority[$existing]) {
            $actorMap[$key] = $actor
        }
    }
}

Write-Host ("Canonical actor map entries : {0}" -f $actorMap.Count)
Write-Host "------------------------------------------------------------"

# ------------------------------------------------------------
# 2) تطبيق الـ Actor map على الكون
# ------------------------------------------------------------
$updatedCount = 0
$noMatchCount = 0

foreach ($row in $universe) {
    $method = $row.http_method
    $path   = $row.path_or_route
    if ([string]::IsNullOrWhiteSpace($method) -or [string]::IsNullOrWhiteSpace($path)) {
        $noMatchCount++
        continue
    }

    $key = ("{0}|{1}" -f $method, $path)

    if ($actorMap.ContainsKey($key)) {
        $newActor = $actorMap[$key]
        $oldActor = $row.surface_id

        if ($null -eq $oldActor) { $oldActor = "" }

        if ($newActor -ne $oldActor) {
            $row.surface_id = $newActor
            $updatedCount++
        }
    } else {
        $noMatchCount++
    }
}

Write-Host "Surface normalization summary:" -ForegroundColor Yellow
Write-Host ("  Updated rows (surface_id changed) : {0}" -f $updatedCount)
Write-Host ("  Rows with no actor map match      : {0}" -f $noMatchCount)
Write-Host "------------------------------------------------------------"

# ------------------------------------------------------------
# 3) حفظ ملف جديد للكون بعد تطبيع الأسطح
# ------------------------------------------------------------
$normalizedSurfacesPath = Join-Path $RepoRoot "registry\master\Master_OPERATIONS_UNIVERSE_surfaces_normalized.csv"
$universe | Export-Csv $normalizedSurfacesPath -NoTypeInformation -Encoding UTF8

Write-Host "Surface-normalized universe written to:"
Write-Host "  $normalizedSurfacesPath"
Write-Host "============================================================"
Write-Host "Surface normalization completed."
Write-Host "راجع الملف الجديد + تقارير deep-scan لمراجعة التوزيع الجديد للـ USER/PARTNER/ADMIN/CAPTAIN/FIELD."
Write-Host "============================================================"
