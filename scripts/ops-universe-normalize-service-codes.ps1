param(
    [string]$RepoRoot = "$(Split-Path $PSCommandPath -Parent | Split-Path -Parent)",
    [switch]$InPlace
)

Write-Host "============================================================"
Write-Host "  BThwani - Ops Universe Service Code Normalization"
Write-Host "  RepoRoot : $RepoRoot"
Write-Host "  Time     : $(Get-Date)"
Write-Host "============================================================`n"

$universePath = Join-Path $RepoRoot "registry\master\Master_OPERATIONS_UNIVERSE.csv"

if (-not (Test-Path $universePath)) {
    Write-Host "ERROR: Master_OPERATIONS_UNIVERSE.csv غير موجود في:" -ForegroundColor Red
    Write-Host "  $universePath" -ForegroundColor Red
    exit 1
}

# مجلد النسخ الاحتياطية
$backupRoot = Join-Path $RepoRoot "backup"
if (-not (Test-Path $backupRoot)) {
    New-Item -ItemType Directory -Path $backupRoot -Force | Out-Null
}
$backupDir = Join-Path $backupRoot "ops_universe_backups"
if (-not (Test-Path $backupDir)) {
    New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
}

# نسخة احتياطية من الملف الأصلي
$timestamp  = Get-Date -Format "yyyyMMdd-HHmmss"
$backupPath = Join-Path $backupDir ("Master_OPERATIONS_UNIVERSE_{0}.csv" -f $timestamp)

Write-Host "Taking backup of Master_OPERATIONS_UNIVERSE.csv ..."
Copy-Item $universePath $backupPath -Force
Write-Host "Backup created at:"
Write-Host "  $backupPath"
Write-Host "------------------------------------------------------------"

Write-Host "Loading Master_OPERATIONS_UNIVERSE.csv ..." -ForegroundColor Cyan
$universe = Import-Csv $universePath
$originalCount = $universe.Count
Write-Host ("Loaded {0} operations." -f $originalCount)

function Resolve-ServiceCode {
    param(
        [string]$Current,
        [string]$Path
    )

    # إذا القيمة الحالية موجودة وليست UNKNOWN نتركها كما هي
    if (-not [string]::IsNullOrWhiteSpace($Current) -and $Current -ne 'UNKNOWN') {
        return $Current
    }

    if ([string]::IsNullOrWhiteSpace($Path)) {
        return $Current
    }

    $p = $Path.ToLower()

    if ($p.StartsWith("/api/dls") -or $p.StartsWith("/api/dsh")) {
        return "DSH"
    }
    elseif ($p.StartsWith("/api/knz")) {
        return "KNZ"
    }
    elseif ($p.StartsWith("/api/amn")) {
        return "AMN"
    }
    elseif ($p.StartsWith("/api/wlt")) {
        return "WLT"
    }
    elseif ($p.StartsWith("/api/esf") -or $p.StartsWith("/esf")) {
        return "ESF"
    }
    elseif ($p.StartsWith("/api/mrf")) {
        return "MRF"
    }
    elseif ($p.StartsWith("/api/kwd")) {
        return "KWD"
    }
    elseif ($p.StartsWith("/api/snd")) {
        return "SND"
    }
    elseif ($p.StartsWith("/api/arb")) {
        return "ARB"
    }
    elseif ($p.StartsWith("/api/control") -or $p.Contains("/admin")) {
        return "CONTROLPLANE"
    }

    # إذا لم نستطع التخمين نرجع القيمة كما هي (NaN أو UNKNOWN)
    return $Current
}

$beforeUnknownOrEmpty = $universe | Where-Object {
    [string]::IsNullOrWhiteSpace($_.service_code) -or $_.service_code -eq 'UNKNOWN'
}

Write-Host ("Service codes BEFORE normalization:" )
Write-Host ("  Empty/NaN : {0}" -f (($beforeUnknownOrEmpty | Where-Object { [string]::IsNullOrWhiteSpace($_.service_code) }).Count))
Write-Host ("  UNKNOWN   : {0}" -f (($beforeUnknownOrEmpty | Where-Object { $_.service_code -eq 'UNKNOWN' }).Count))
Write-Host "------------------------------------------------------------"

$updatedCount = 0

foreach ($row in $universe) {
    $old = $row.service_code
    $path = $row.path_or_route

    $new = Resolve-ServiceCode -Current $old -Path $path

    if ($new -ne $old) {
        $row.service_code = $new
        $updatedCount++
    }
}

$afterUnknownOrEmpty = $universe | Where-Object {
    [string]::IsNullOrWhiteSpace($_.service_code) -or $_.service_code -eq 'UNKNOWN'
}

Write-Host "Normalization summary:" -ForegroundColor Yellow
Write-Host ("  Updated rows (service_code changed) : {0}" -f $updatedCount)
Write-Host ("  Remaining Empty/NaN                 : {0}" -f (($afterUnknownOrEmpty | Where-Object { [string]::IsNullOrWhiteSpace($_.service_code) }).Count))
Write-Host ("  Remaining UNKNOWN                   : {0}" -f (($afterUnknownOrEmpty | Where-Object { $_.service_code -eq 'UNKNOWN' }).Count))
Write-Host "------------------------------------------------------------"

# حفظ نسخة normalized مستقلة
$normalizedPath = Join-Path $RepoRoot "registry\master\Master_OPERATIONS_UNIVERSE_normalized.csv"
$universe | Export-Csv $normalizedPath -NoTypeInformation -Encoding UTF8

Write-Host "Normalized universe written to:"
Write-Host "  $normalizedPath"

if ($InPlace) {
    Write-Host "InPlace switch detected -> overwriting original Master_OPERATIONS_UNIVERSE.csv ..." -ForegroundColor Yellow
    $universe | Export-Csv $universePath -NoTypeInformation -Encoding UTF8
    Write-Host "Original file overwritten with normalized content."
} else {
    Write-Host "Original Master_OPERATIONS_UNIVERSE.csv was NOT modified (use -InPlace إذا أردت استبداله)." -ForegroundColor Cyan
}

Write-Host "============================================================"
Write-Host "Service code normalization completed."
Write-Host "راجِع normalized CSV + تقارير deep-scan للتأكد من التحسين."
Write-Host "============================================================"
