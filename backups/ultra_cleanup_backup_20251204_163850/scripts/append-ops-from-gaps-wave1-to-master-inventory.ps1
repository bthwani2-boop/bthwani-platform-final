Param()

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $repoRoot

Write-Host "============================================================"
Write-Host "  BThwani - Append OPS GAPS Wave1 → MASTER_OPS_INVENTORY_raw"
Write-Host "  RepoRoot : $repoRoot"
Write-Host ("  Time     : {0}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"))
Write-Host "============================================================"

$opsFullDir     = Join-Path $repoRoot "reports\ops-full"
$inventoryPath  = Join-Path $opsFullDir "MASTER_OPS_INVENTORY_raw.csv"

if (-not (Test-Path $opsFullDir)) {
    Write-Host "[ERROR] ops-full dir not found: $opsFullDir" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path $inventoryPath)) {
    Write-Host "[ERROR] MASTER_OPS_INVENTORY_raw.csv not found: $inventoryPath" -ForegroundColor Red
    exit 1
}

# ------------------------------------------------------------
# [STEP 1] Load existing inventory (may be only headers now)
# ------------------------------------------------------------

Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [STEP 1] Load MASTER_OPS_INVENTORY_raw.csv"
Write-Host "------------------------------------------------------------"

$inventoryExisting = @()

if ((Get-Item $inventoryPath).Length -gt 0) {
    $tmp = Import-Csv -Path $inventoryPath
    if ($tmp) {
        # تأكد أنه دائمًا Array حتى لو كان صف واحد فقط
        $inventoryExisting = @($tmp)
    }
}

Write-Host (" [INFO] Existing inventory rows (excluding header): {0}" -f $inventoryExisting.Count)

# نبني Set للمفاتيح لمنع التكرار
$seenKeys = New-Object System.Collections.Generic.HashSet[string]

foreach ($row in $inventoryExisting) {
    $key = ("{0}|{1}|{2}|{3}|{4}" -f `
        $row.Source, `
        $row.System, `
        $row.ServiceCode, `
        $row.Bucket, `
        $row.OperationIdRaw)
    [void]$seenKeys.Add($key)
}

# ------------------------------------------------------------
# [STEP 2] Locate GAPS Wave1 files (B_UI_ONLY_NO_OAS, DSH)
# ------------------------------------------------------------

Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [STEP 2] Locate OPS_GAPS_*_DSH_B_UI_ONLY_NO_OAS.csv"
Write-Host "------------------------------------------------------------"

$gapsFiles = Get-ChildItem $opsFullDir -Filter "OPS_GAPS_*_DSH_B_UI_ONLY_NO_OAS.csv" -ErrorAction SilentlyContinue

if (-not $gapsFiles -or $gapsFiles.Count -eq 0) {
    Write-Host "[WARN] No OPS_GAPS_*_DSH_B_UI_ONLY_NO_OAS.csv files found in: $opsFullDir" -ForegroundColor Yellow
    exit 0
}

Write-Host " [INFO] Found GAPS files:"
$gapsFiles | ForEach-Object { Write-Host ("  - {0}" -f $_.Name) }

# ------------------------------------------------------------
# Helper: map System  SurfaceType
# ------------------------------------------------------------

function Get-SurfaceTypeFromSystem {
    param([string]$SystemVal)

    if (-not $SystemVal) { return "" }

    switch -Regex ($SystemVal) {
        "User App API"              { return "APP_USER" }
        "Web App API"               { return "WEB_APP" }
        "Website API"               { return "WEBSITE" }
        "Captain App API"           { return "APP_CAPTAIN" }
        "Field Agent App API"       { return "APP_FIELD" }
        "HUB_DASH_OPS_TRACEABILITY" { return "DASHBOARD" }
        "DSH"                       { return "BACKEND_SERVICE" }
        default                     { return "" }
    }
}

# ------------------------------------------------------------
# [STEP 3] Append rows from GAPS into inventory (no duplicates)
# ------------------------------------------------------------

$sourceLabel       = "GAPS_Wave1_B_UI_ONLY_NO_OAS"
$addedCount        = 0
$totalGapsRowsRead = 0

foreach ($file in $gapsFiles) {
    Write-Host ""
    Write-Host (" [INFO] Processing GAPS file: {0}" -f $file.FullName)

    $gapsData = Import-Csv -Path $file.FullName
    if (-not $gapsData -or $gapsData.Count -eq 0) {
        Write-Host "  [WARN] File has no rows. Skipping."
        continue
    }

    Write-Host ("  [INFO] Rows in file: {0}" -f $gapsData.Count)
    $totalGapsRowsRead += $gapsData.Count

    foreach ($row in $gapsData) {
        # نتأكد أن الأعمدة المتوقعة موجودة
        $cols = $row.PSObject.Properties.Name
        foreach ($required in @("System","ServiceCode","Bucket","OperationId")) {
            if (-not ($cols -contains $required)) {
                Write-Host ("  [ERROR] File {0} missing column '{1}'" -f $file.Name, $required) -ForegroundColor Red
                continue
            }
        }

        $key = ("{0}|{1}|{2}|{3}|{4}" -f `
            $sourceLabel, `
            $row.System, `
            $row.ServiceCode, `
            $row.Bucket, `
            $row.OperationId)

        if ($seenKeys.Contains($key)) {
            continue
        }

        $surfaceType = Get-SurfaceTypeFromSystem -SystemVal $row.System

        $newItem = [pscustomobject]@{
            Source          = $sourceLabel
            System          = $row.System
            ServiceCode     = $row.ServiceCode
            SurfaceType     = $surfaceType
            SurfaceId       = $row.SurfaceId
            Route           = ""              # UI-only at this Wave
            Method          = ""              # UI-only at this Wave
            OperationIdRaw  = $row.OperationId
            CanonicalOpCode = ""              # سنملؤه لاحقاً بعد التوحيد
            FlowName        = ""              # يمكن ربطه من SCREENS/TRACE لاحقاً
            Bucket          = $row.Bucket
            GapStatus       = $row.GapStatus
            Owner           = $row.Owner
            Priority        = $row.Priority
            Notes           = $row.Notes
        }

        $inventoryExisting += $newItem
        [void]$seenKeys.Add($key)
        $addedCount++
    }
}

Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [STEP 4] Write back MASTER_OPS_INVENTORY_raw.csv"
Write-Host "------------------------------------------------------------"

Write-Host (" [INFO] Total GAPS rows read   : {0}" -f $totalGapsRowsRead)
Write-Host (" [INFO] New rows appended      : {0}" -f $addedCount)
Write-Host (" [INFO] Final inventory rows   : {0}" -f $inventoryExisting.Count)

$inventoryExisting | Export-Csv -Path $inventoryPath -NoTypeInformation -Encoding UTF8

Write-Host ""
Write-Host " [DEBUG] Preview first 5 rows from MASTER_OPS_INVENTORY_raw.csv:"
Import-Csv -Path $inventoryPath | Select-Object -First 5 | Format-Table -AutoSize

Write-Host ""
Write-Host " [DONE] Append from GAPS Wave1 completed."
Write-Host "        MASTER_OPS_INVENTORY_raw.csv is now populated (UI-only gaps for DSH)."
Write-Host "============================================================"
