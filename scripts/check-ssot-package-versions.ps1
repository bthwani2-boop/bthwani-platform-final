Param(
    [string]$Root = (Get-Location).Path,
    [string]$SsotFile = ".\config\ssot\package-versions.json"
)

Write-Host "=== [GUARD] SSOT vs package.json versions ===" -ForegroundColor Cyan

if (-not (Test-Path $SsotFile)) {
    Write-Host "SSOT file not found: $SsotFile" -ForegroundColor Red
    exit 1
}

# 1) تحميل ملف الـ SSoT (config/ssot/package-versions.json)
try {
    $ssotJson = Get-Content $SsotFile -Raw | ConvertFrom-Json
} catch {
    Write-Host "Failed to parse SSOT file: $SsotFile" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}

# نحوله إلى Dictionary: اسم الحزمة → النسخة المتوقعة
$ssotMap = @{}
$ssotJson.PSObject.Properties | ForEach-Object {
    $ssotMap[$_.Name] = $_.Value
}

# 2) جمع كل package.json في المستودع (بدون node_modules / .next)
Write-Host "Scanning package.json files under $Root ..." -ForegroundColor Yellow

$packageFiles = Get-ChildItem -Path $Root -Recurse -Filter "package.json" -File -ErrorAction SilentlyContinue |
    Where-Object {
        $_.FullName -notmatch "\\node_modules\\" -and
        $_.FullName -notmatch "\\\.next\\"
    }

if (-not $packageFiles) {
    Write-Host "No package.json files found." -ForegroundColor Red
    exit 1
}

# بناء خريطة: اسم الحزمة → (Path, Version)
$packageMap = @{}

foreach ($file in $packageFiles) {
    try {
        $pkg = Get-Content $file.FullName -Raw | ConvertFrom-Json
    } catch {
        Write-Host "Failed to parse package.json: $($file.FullName)" -ForegroundColor Red
        continue
    }

    if ($null -eq $pkg.name -or $null -eq $pkg.version) {
        continue
    }

    $name = [string]$pkg.name
    $version = [string]$pkg.version

    # نفترض عدم وجود تعارض في الأسماء؛ لو وجد، نحتفظ بأول واحد ونطبع تحذير
    if ($packageMap.ContainsKey($name)) {
        Write-Host "Warning: duplicate package name detected: $name" -ForegroundColor DarkYellow
        continue
    }

    $packageMap[$name] = [PSCustomObject]@{
        Name    = $name
        Version = $version
        Path    = $file.FullName
    }
}

# 3) مقارنة SSoT مع نسخ التنفيذ الفعلية
$results = @()
$hasIssues = $false

foreach ($entry in $ssotMap.GetEnumerator()) {
    $pkgName    = $entry.Key
    $expected   = [string]$entry.Value

    if ($packageMap.ContainsKey($pkgName)) {
        $actual = $packageMap[$pkgName].Version
        if ($actual -eq $expected) {
            $status = "OK"
        } else {
            $status = "MISMATCH"
            $hasIssues = $true
        }

        $results += [PSCustomObject]@{
            Package      = $pkgName
            Expected     = $expected
            Actual       = $actual
            Status       = $status
            PackageJson  = $packageMap[$pkgName].Path
        }
    } else {
        $status = "NOT_FOUND"
        $hasIssues = $true

        $results += [PSCustomObject]@{
            Package      = $pkgName
            Expected     = $expected
            Actual       = "<missing>"
            Status       = $status
            PackageJson  = "<none>"
        }
    }
}

# 4) طباعة النتيجة
$results | Sort-Object Package | Format-Table -AutoSize

if ($hasIssues) {
    Write-Host ""
    Write-Host "❌ SSOT version guard failed (MISMATCH/NOT_FOUND exist)." -ForegroundColor Red
    exit 1
} else {
    Write-Host ""
    Write-Host "✅ SSOT version guard passed (all versions match)." -ForegroundColor Green
    exit 0
}
