Param(
    [switch]$All,      # يشغّل inventory:generate:all
    [switch]$Verbose   # يشغّل inventory:generate:verbose
)

$ErrorActionPreference = "Stop"

Write-Host "=== File Inventory Suite Runner ===`n"

# 0) التحقق من أننا في جذر الريبو
Write-Host "[1] Checking repo root..."
if (-not (Test-Path -Path ".\package.json")) {
    Write-Host "ERROR: package.json not found. Make sure you are at the repo root (bthwani-platform)." -ForegroundColor Red
    exit 1
}
if (-not (Test-Path -Path ".\registry")) {
    Write-Host "ERROR: registry folder not found. Inventory system may not be installed correctly." -ForegroundColor Red
    exit 1
}
Write-Host "OK: Repo root and registry folder detected.`n" -ForegroundColor Green

# 1) التأكد من وجود السكربتات في package.json
Write-Host "[2] Validating npm scripts..."
$pkgRaw = Get-Content -Path ".\package.json" -Raw
$pkg = $pkgRaw | ConvertFrom-Json

if (-not $pkg.scripts."inventory:generate") {
    Write-Host "ERROR: npm script 'inventory:generate' is missing from package.json." -ForegroundColor Red
    exit 1
}
if (-not $pkg.scripts."inventory:generate:verbose") {
    Write-Host "WARNING: npm script 'inventory:generate:verbose' is missing." -ForegroundColor Yellow
}
if (-not $pkg.scripts."inventory:generate:all") {
    Write-Host "WARNING: npm script 'inventory:generate:all' is missing." -ForegroundColor Yellow
}
Write-Host "OK: inventory scripts found (at least 'inventory:generate').`n" -ForegroundColor Green

# 2) اختيار الأمر المناسب
$cmd = "npm run inventory:generate"
$label = "inventory:generate"

if ($All) {
    $cmd = "npm run inventory:generate:all"
    $label = "inventory:generate:all"
} elseif ($Verbose) {
    $cmd = "npm run inventory:generate:verbose"
    $label = "inventory:generate:verbose"
}

Write-Host "[3] Running inventory command: $label`n"

# 3) تنفيذ الأمر
$startTime = Get-Date
& npm run $label
$exitCode = $LASTEXITCODE
$endTime = Get-Date

if ($exitCode -ne 0) {
    Write-Host "`nERROR: Inventory command failed with exit code $exitCode." -ForegroundColor Red
    exit $exitCode
}

$duration = New-TimeSpan -Start $startTime -End $endTime
Write-Host "`nOK: Inventory command completed successfully in $([int]$duration.TotalSeconds) seconds." -ForegroundColor Green

# 4) ملخص الملفات الناتجة
Write-Host "`n[4] Inventory output summary:`n"

$inventoryFiles = @(
    "registry\FILE_INVENTORY_COMPLETE.json",
    "registry\FILE_INVENTORY_COMPLETE.txt"
)

foreach ($path in $inventoryFiles) {
    if (Test-Path $path) {
        $file = Get-Item $path
        Write-Host ("- {0}" -f $path) -ForegroundColor Cyan
        Write-Host ("    Size : {0:N0} bytes" -f $file.Length)
        Write-Host ("    Date : {0}" -f $file.LastWriteTime)
    } else {
        Write-Host ("- {0} (not found)" -f $path) -ForegroundColor Yellow
    }
}

# 5) محاولة قراءة بعض الإحصائيات من JSON (إن أمكن)
$jsonPath = "registry\FILE_INVENTORY_COMPLETE.json"
if (Test-Path $jsonPath) {
    Write-Host "`n[5] Reading high-level stats from JSON (if available)...`n"
    try {
        $jsonRaw = Get-Content -Path $jsonPath -Raw
        $json = $jsonRaw | ConvertFrom-Json

        # محاولة توقع أسماء حقول شائعة: totalFiles, totalSizeBytes, byExtension, ...
        if ($json.PSObject.Properties.Name -contains "totalFiles") {
            Write-Host ("Total files     : {0}" -f $json.totalFiles)
        }
        if ($json.PSObject.Properties.Name -contains "totalSizeBytes") {
            Write-Host ("Total size (B)  : {0:N0}" -f $json.totalSizeBytes)
        }
        if ($json.PSObject.Properties.Name -contains "byExtension") {
            $extCount = $json.byExtension.PSObject.Properties.Count
            Write-Host ("Extensions stats: {0} extension groups" -f $extCount)
        }
    } catch {
        Write-Host "Note: Could not parse JSON stats, but the file exists and can be inspected manually." -ForegroundColor Yellow
    }
}

Write-Host "`n=== File Inventory Suite Runner finished ==="
