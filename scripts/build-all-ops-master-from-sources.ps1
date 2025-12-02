Param()

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $repoRoot

Write-Host "============================================================"
Write-Host "  BThwani - Build ALL OPS into MASTER_OPS_INVENTORY_raw"
Write-Host "  RepoRoot : $repoRoot"
Write-Host ("  Time     : {0}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"))
Write-Host "============================================================"

$inventoryPath = Join-Path $repoRoot "reports\ops-full\MASTER_OPS_INVENTORY_raw.csv"
if (-not (Test-Path $inventoryPath)) {
    Write-Host "[ERROR] MASTER_OPS_INVENTORY_raw.csv not found: $inventoryPath" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [STEP 0] Load existing MASTER_OPS_INVENTORY_raw.csv"
Write-Host "------------------------------------------------------------"

$inventoryExisting = @()
if ((Get-Item $inventoryPath).Length -gt 0) {
    $tmp = Import-Csv -Path $inventoryPath
    if ($tmp) {
        $inventoryExisting = @($tmp)
    }
}

Write-Host (" [INFO] Existing rows before append: {0}" -f $inventoryExisting.Count)

$seenKeys = New-Object System.Collections.Generic.HashSet[string]
foreach ($row in $inventoryExisting) {
    $key = ("{0}|{1}|{2}|{3}|{4}|{5}|{6}" -f `
        $row.Source, `
        $row.System, `
        $row.ServiceCode, `
        $row.SurfaceId, `
        $row.Route, `
        $row.Method, `
        $row.OperationIdRaw)
    [void]$seenKeys.Add($key)
}

function Add-InventoryRow {
    param(
        [ref]$inventoryRef,
        [System.Collections.Generic.HashSet[string]]$seenRef,
        [string]$Source,
        [string]$System,
        [string]$ServiceCode,
        [string]$SurfaceType,
        [string]$SurfaceId,
        [string]$Route,
        [string]$Method,
        [string]$OperationIdRaw,
        [string]$CanonicalOpCode,
        [string]$FlowName,
        [string]$Bucket,
        [string]$GapStatus,
        [string]$Owner,
        [string]$Priority,
        [string]$Notes
    )

    $key = ("{0}|{1}|{2}|{3}|{4}|{5}|{6}" -f `
        $Source, `
        $System, `
        $ServiceCode, `
        $SurfaceId, `
        $Route, `
        $Method, `
        $OperationIdRaw)

    if ($seenRef.Contains($key)) {
        return $false
    }

    $newItem = [pscustomobject]@{
        Source          = $Source
        System          = $System
        ServiceCode     = $ServiceCode
        SurfaceType     = $SurfaceType
        SurfaceId       = $SurfaceId
        Route           = $Route
        Method          = $Method
        OperationIdRaw  = $OperationIdRaw
        CanonicalOpCode = $CanonicalOpCode
        FlowName        = $FlowName
        Bucket          = $Bucket
        GapStatus       = $GapStatus
        Owner           = $Owner
        Priority        = $Priority
        Notes           = $Notes
    }

    $inventoryRef.Value += $newItem
    [void]$seenRef.Add($key)
    return $true
}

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

$totalAdded = 0

# ============================================================
# [DISCOVERY] محاولة اكتشاف أوسع لملفات Master
# ============================================================

Write-Host ""
Write-Host "============================================================"
Write-Host " [DISCOVERY] Auto-discover Master-like files"
Write-Host "============================================================"

$reportsRoot   = Join-Path $repoRoot "reports"
$contractsRoot = Join-Path $repoRoot "contracts"
$registryRoot  = Join-Path $repoRoot "registry"

# TRACEABILITY
$traceCandidates = @(
    (Join-Path $repoRoot "reports\ops-full\Master_TRACEABILITY.csv"),
    (Join-Path $repoRoot "reports\Master_TRACEABILITY.csv")
) | Where-Object { Test-Path $_ }

if (Test-Path $reportsRoot) {
    $traceDiscovered = Get-ChildItem -Path $reportsRoot -Recurse -File -Filter "*TRACEABILITY*.csv" -ErrorAction SilentlyContinue
    if ($traceDiscovered) {
        $traceCandidates += $traceDiscovered.FullName
    }
}

$traceCandidates = $traceCandidates | Select-Object -Unique
$tracePath = $null
$traceArray = @($traceCandidates)
if ($traceArray.Count -gt 0) {
    $traceMaster = $traceArray | Where-Object { $_ -match "Master" } | Select-Object -First 1
    if ($traceMaster) { $tracePath = $traceMaster } else { $tracePath = $traceArray[0] }
}

# SCREENS
$screensCandidates = @(
    (Join-Path $repoRoot "reports\dashboards\Master_SCREENS_CATALOG.csv"),
    (Join-Path $repoRoot "reports\Master_SCREENS_CATALOG.csv")
) | Where-Object { Test-Path $_ }

if (Test-Path $reportsRoot) {
    $screensDiscovered = Get-ChildItem -Path $reportsRoot -Recurse -File -Filter "*SCREENS_CATALOG*.csv" -ErrorAction SilentlyContinue
    if ($screensDiscovered) {
        $screensCandidates += $screensDiscovered.FullName
    }
}

$screensCandidates = $screensCandidates | Select-Object -Unique
$screensPath = $null
$screensArray = @($screensCandidates)
if ($screensArray.Count -gt 0) {
    $screensMaster = $screensArray | Where-Object { $_ -match "Master" } | Select-Object -First 1
    if ($screensMaster) { $screensPath = $screensMaster } else { $screensPath = $screensArray[0] }
}

# OpenAPI
$oasCandidates = @(
    (Join-Path $repoRoot "contracts\Master_OpenAPI.yaml"),
    (Join-Path $repoRoot "contracts\Master_OpenAPI.yml"),
    (Join-Path $repoRoot "contracts\Master_OpenAPI.json")
) | Where-Object { Test-Path $_ }

if (Test-Path $contractsRoot) {
    $oasDiscovered = Get-ChildItem -Path $contractsRoot -Recurse -File -Include "*OpenAPI*.yaml","*OpenAPI*.yml","*OpenAPI*.json" -ErrorAction SilentlyContinue
    if ($oasDiscovered) {
        $oasCandidates += $oasDiscovered.FullName
    }
}

$oasCandidates = $oasCandidates | Select-Object -Unique
$oasPath = $null
$oasArray = @($oasCandidates)
if ($oasArray.Count -gt 0) {
    $oasMaster = $oasArray | Where-Object { $_ -match "Master" } | Select-Object -First 1
    if ($oasMaster) { $oasPath = $oasMaster } else { $oasPath = $oasArray[0] }
}

# Runtime Vars
$varsCandidates = @()
if (Test-Path $reportsRoot) {
    $varsCandidates += Get-ChildItem -Path $reportsRoot -Recurse -File -Include "*RUNTIME_VARS*.csv","*RUNTIME_VARS*.json" -ErrorAction SilentlyContinue
}
if (Test-Path $registryRoot) {
    $varsCandidates += Get-ChildItem -Path $registryRoot -Recurse -File -Include "*RUNTIME_VARS*.csv","*RUNTIME_VARS*.json" -ErrorAction SilentlyContinue
}
$varsCandidates = $varsCandidates | Select-Object -Unique

Write-Host " [DISCOVERY] TRACE Candidates  :"
if ($traceArray) { $traceArray | ForEach-Object { Write-Host "   - $_" } } else { Write-Host "   (none)" }

Write-Host " [DISCOVERY] SCREENS Candidates:"
if ($screensArray) { $screensArray | ForEach-Object { Write-Host "   - $_" } } else { Write-Host "   (none)" }

Write-Host " [DISCOVERY] OAS Candidates    :"
if ($oasArray) { $oasArray | ForEach-Object { Write-Host "   - $_" } } else { Write-Host "   (none)" }

Write-Host " [DISCOVERY] VARS Candidates   :"
if ($varsCandidates) { $varsCandidates | ForEach-Object { Write-Host ("   - {0}" -f $_.FullName) } } else { Write-Host "   (none)" }

# ============================================================
# [PART 1] TRACEABILITY
# ============================================================
Write-Host ""
Write-Host "============================================================"
Write-Host " [PART 1] TRACEABILITY  Inventory"
Write-Host "============================================================"

if (-not $tracePath) {
    Write-Host "[WARN] No TRACEABILITY Master-like file found. Skipping TRACE." -ForegroundColor Yellow
}
else {
    Write-Host (" [INFO] Using TRACEABILITY file: {0}" -f $tracePath)

    $traceRows = Import-Csv -Path $tracePath
    if (-not $traceRows -or $traceRows.Count -eq 0) {
        Write-Host "  [WARN] TRACEABILITY file has no rows. Skipping."
    }
    else {
        Write-Host ("  [INFO] TRACE rows: {0}" -f $traceRows.Count)
        $addedTrace = 0

        foreach ($row in $traceRows) {
            $cols = $row.PSObject.Properties.Name

            $system      = if ($cols -contains "System")      { $row.System }      else { "" }
            $serviceCode = if ($cols -contains "ServiceCode") { $row.ServiceCode } else { "" }
            $surfaceId   = if ($cols -contains "SurfaceId")   { $row.SurfaceId }   else { "" }
            $surfaceType = if ($cols -contains "SurfaceType") { $row.SurfaceType } else { "" }
            $route       = if ($cols -contains "Route")       { $row.Route }       else { "" }
            $method      = if ($cols -contains "Method")      { $row.Method }      else { "" }
            $opId        = if ($cols -contains "OperationId") { $row.OperationId } else { "" }
            $flowName    = if ($cols -contains "FlowName")    { $row.FlowName }    else { "" }
            $bucket      = if ($cols -contains "Bucket")      { $row.Bucket }      else { "" }

            if (-not $surfaceType -and $system) {
                $surfaceType = Get-SurfaceTypeFromSystem -SystemVal $system
            }

            $ok = Add-InventoryRow `
                -inventoryRef ([ref]$inventoryExisting) `
                -seenRef $seenKeys `
                -Source "TRACE_Master" `
                -System $system `
                -ServiceCode $serviceCode `
                -SurfaceType $surfaceType `
                -SurfaceId $surfaceId `
                -Route $route `
                -Method $method `
                -OperationIdRaw $opId `
                -CanonicalOpCode "" `
                -FlowName $flowName `
                -Bucket $bucket `
                -GapStatus "" `
                -Owner "" `
                -Priority "" `
                -Notes ""

            if ($ok) { $addedTrace++ }
        }

        $totalAdded += $addedTrace
        Write-Host ("  [INFO] Added rows from TRACE: {0}" -f $addedTrace)
    }
}

# ============================================================
# [PART 2] SCREENS_CATALOG
# ============================================================
Write-Host ""
Write-Host "============================================================"
Write-Host " [PART 2] SCREENS_CATALOG  Inventory"
Write-Host "============================================================"

if (-not $screensPath) {
    Write-Host "[WARN] No SCREENS_CATALOG Master-like file found. Skipping SCREENS." -ForegroundColor Yellow
}
else {
    Write-Host (" [INFO] Using SCREENS file: {0}" -f $screensPath)

    $screenRows = Import-Csv -Path $screensPath
    if (-not $screenRows -or $screenRows.Count -eq 0) {
        Write-Host "  [WARN] SCREENS file has no rows. Skipping."
    }
    else {
        Write-Host ("  [INFO] SCREENS rows: {0}" -f $screenRows.Count)
        $addedScreens = 0

        foreach ($row in $screenRows) {
            $cols = $row.PSObject.Properties.Name

            $surfaceId   = if ($cols -contains "SurfaceId")   { $row.SurfaceId }   else { "" }
            $surfaceType = if ($cols -contains "SurfaceType") { $row.SurfaceType } else { "" }
            $system      = if ($cols -contains "System")      { $row.System }      else { "" }
            $serviceCode = if ($cols -contains "ServiceCode") { $row.ServiceCode } else { "" }
            $flowName    = if ($cols -contains "FlowName")    { $row.FlowName }    else { "" }

            if (-not $system -and $surfaceId) {
                $system = $surfaceId
            }

            $ok = Add-InventoryRow `
                -inventoryRef ([ref]$inventoryExisting) `
                -seenRef $seenKeys `
                -Source "SCREENS_Master" `
                -System $system `
                -ServiceCode $serviceCode `
                -SurfaceType $surfaceType `
                -SurfaceId $surfaceId `
                -Route "" `
                -Method "" `
                -OperationIdRaw "" `
                -CanonicalOpCode "" `
                -FlowName $flowName `
                -Bucket "" `
                -GapStatus "" `
                -Owner "" `
                -Priority "" `
                -Notes ""

            if ($ok) { $addedScreens++ }
        }

        $totalAdded += $addedScreens
        Write-Host ("  [INFO] Added rows from SCREENS: {0}" -f $addedScreens)
    }
}

# ============================================================
# [PART 3] Master OpenAPI (OAS)
# ============================================================
Write-Host ""
Write-Host "============================================================"
Write-Host " [PART 3] Master OpenAPI (OAS)  Inventory"
Write-Host "============================================================"

if (-not $oasPath) {
    Write-Host "[WARN] No OpenAPI Master-like file found. Skipping OAS." -ForegroundColor Yellow
}
else {
    Write-Host (" [INFO] Using Master OpenAPI file: {0}" -f $oasPath)

    $extension = [System.IO.Path]::GetExtension($oasPath)

    try {
        if ($extension -ieq ".json") {
            $oasText = Get-Content -Path $oasPath -Raw
            $oas = $oasText | ConvertFrom-Json
        }
        else {
            if (-not (Get-Command ConvertFrom-Yaml -ErrorAction SilentlyContinue)) {
                Write-Host "[WARN] ConvertFrom-Yaml not available. Cannot parse YAML OpenAPI. Skipping OAS." -ForegroundColor Yellow
                $oas = $null
            }
            else {
                $oasText = Get-Content -Path $oasPath -Raw
                $oas = $oasText | ConvertFrom-Yaml
            }
        }

        if ($null -eq $oas) {
            Write-Host "[WARN] OAS object is null. Skipping." -ForegroundColor Yellow
        }
        elseif (-not $oas.paths) {
            Write-Host "[WARN] OAS file has no .paths section. Skipping." -ForegroundColor Yellow
        }
        else {
            $addedOas = 0
            $validMethods = @("get","post","put","delete","patch","head","options")

            foreach ($p in $oas.paths.PSObject.Properties) {
                $route = $p.Name
                $methodsObj = $p.Value
                if (-not $methodsObj) { continue }

                foreach ($mProp in $methodsObj.PSObject.Properties) {
                    $methodName = $mProp.Name
                    if (-not ($validMethods -contains $methodName.ToLower())) { continue }

                    $methodUpper = $methodName.ToUpper()
                    $op = $mProp.Value

                    $opId        = $op.operationId
                    $serviceCode = $op.'x-bth-serviceCode'
                    $system      = $op.'x-bth-system'
                    $surfaceId   = $op.'x-bth-surfaceId'
                    $surfaceType = $op.'x-bth-surfaceType'
                    $flowName    = $op.'x-bth-flowName'

                    if (-not $surfaceType -and $system) {
                        $surfaceType = Get-SurfaceTypeFromSystem -SystemVal $system
                    }

                    $ok = Add-InventoryRow `
                        -inventoryRef ([ref]$inventoryExisting) `
                        -seenRef $seenKeys `
                        -Source "OAS_Master" `
                        -System $system `
                        -ServiceCode $serviceCode `
                        -SurfaceType $surfaceType `
                        -SurfaceId $surfaceId `
                        -Route $route `
                        -Method $methodUpper `
                        -OperationIdRaw $opId `
                        -CanonicalOpCode "" `
                        -FlowName $flowName `
                        -Bucket "" `
                        -GapStatus "" `
                        -Owner "" `
                        -Priority "" `
                        -Notes ""

                    if ($ok) { $addedOas++ }
                }
            }

            $totalAdded += $addedOas
            Write-Host (" [INFO] Added rows from Master OpenAPI: {0}" -f $addedOas)
        }
    }
    catch {
        Write-Host "[ERROR] Exception while parsing/processing OAS: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# ============================================================
# [PART 4] Runtime Vars  Inventory
# ============================================================
Write-Host ""
Write-Host "============================================================"
Write-Host " [PART 4] Runtime Vars  Inventory"
Write-Host "============================================================"

if (-not $varsCandidates -or $varsCandidates.Count -eq 0) {
    Write-Host "[WARN] No Runtime Vars files found (RUNTIME_VARS). Skipping VARS." -ForegroundColor Yellow
}
else {
    $addedVarsTotal = 0

    foreach ($varsFile in $varsCandidates) {
        Write-Host (" [INFO] Processing Vars file: {0}" -f $varsFile.FullName)
        $ext = [System.IO.Path]::GetExtension($varsFile.FullName)

        $varRows = @()
        if ($ext -ieq ".csv") {
            $varRows = Import-Csv -Path $varsFile.FullName
        }
        elseif ($ext -ieq ".json") {
            $jsonText = Get-Content -Path $varsFile.FullName -Raw
            $parsed = $jsonText | ConvertFrom-Json
            if ($parsed -is [System.Collections.IEnumerable]) {
                $varRows = $parsed
            }
            else {
                $varRows = @($parsed)
            }
        }

        if (-not $varRows -or $varRows.Count -eq 0) {
            Write-Host "   [WARN] Vars file has no rows. Skipping."
            continue
        }

        $addedVarsFile = 0

        foreach ($row in $varRows) {
            $cols = $row.PSObject.Properties.Name

            $varKey      = if ($cols -contains "VarKey")      { $row.VarKey }      elseif ($cols -contains "Key") { $row.Key } else { "" }
            $serviceCode = if ($cols -contains "ServiceCode") { $row.ServiceCode } else { "" }
            $system      = if ($cols -contains "System")      { $row.System }      else { "" }
            $surfaceId   = if ($cols -contains "SurfaceId")   { $row.SurfaceId }   else { "" }
            $bucket      = "VARS"

            if (-not $system -and $serviceCode) {
                $system = $serviceCode
            }

            $surfaceType = if ($system) { Get-SurfaceTypeFromSystem -SystemVal $system } else { "" }

            if (-not $varKey) { continue }

            $ok = Add-InventoryRow `
                -inventoryRef ([ref]$inventoryExisting) `
                -seenRef $seenKeys `
                -Source "VARS_Master" `
                -System $system `
                -ServiceCode $serviceCode `
                -SurfaceType $surfaceType `
                -SurfaceId $surfaceId `
                -Route "" `
                -Method "" `
                -OperationIdRaw $varKey `
                -CanonicalOpCode "" `
                -FlowName "" `
                -Bucket $bucket `
                -GapStatus "" `
                -Owner "" `
                -Priority "" `
                -Notes ("From vars file: " + $varsFile.Name)

            if ($ok) { $addedVarsFile++ }
        }

        $addedVarsTotal += $addedVarsFile
        Write-Host ("   [INFO] Added vars from this file: {0}" -f $addedVarsFile)
    }

    $totalAdded += $addedVarsTotal
    Write-Host (" [INFO] Total vars rows added: {0}" -f $addedVarsTotal)
}

# ============================================================
# [FINAL] Write back + Summary
# ============================================================
Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [FINAL] Write back MASTER_OPS_INVENTORY_raw.csv"
Write-Host "------------------------------------------------------------"

Write-Host (" [INFO] Total new rows added from all sources: {0}" -f $totalAdded)
Write-Host (" [INFO] Final inventory row count            : {0}" -f $inventoryExisting.Count)

$inventoryExisting | Export-Csv -Path $inventoryPath -NoTypeInformation -Encoding UTF8

Write-Host ""
Write-Host " [DEBUG] Preview first 10 rows after merge:"
Import-Csv -Path $inventoryPath | Select-Object -First 10 | Format-Table -AutoSize

Write-Host ""
Write-Host " [DONE] Build ALL OPS into MASTER_OPS_INVENTORY_raw completed."
Write-Host "        Sources merged: GAPS + TRACE + SCREENS + OAS + VARS (حسب ما هو متوفر فعليًا في المستودع)."
Write-Host "============================================================"
