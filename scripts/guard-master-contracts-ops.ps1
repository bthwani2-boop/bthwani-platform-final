Param()

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $repoRoot

Write-Host "============================================================"
Write-Host "  BThwani - Guard Master Contracts (TRACE / SCREENS / OAS)"
Write-Host "  RepoRoot : $repoRoot"
Write-Host ("  Time     : {0}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"))
Write-Host "============================================================"

#-------------------------------------------------------------
# Paths (يمكن تعديلها إذا اختلفت عندك)
#-------------------------------------------------------------
$tracePath   = Join-Path $repoRoot "reports\ops-full\Master_TRACEABILITY.csv"
$screensPath = Join-Path $repoRoot "reports\dashboards\Master_SCREENS_CATALOG.csv"
$oasYamlPath = Join-Path $repoRoot "contracts\Master_OpenAPI.yaml"
$oasJsonPath = Join-Path $repoRoot "contracts\Master_OpenAPI.json"

# Helper: load OAS (YAML or JSON)
function Load-OasMaster {
    param(
        [string]$YamlPath,
        [string]$JsonPath
    )

    if (Test-Path $JsonPath) {
        Write-Host ("[INFO] Using Master OpenAPI JSON: {0}" -f $JsonPath)
        $oasText = Get-Content -Path $JsonPath -Raw
        return $oasText | ConvertFrom-Json
    }

    if (Test-Path $YamlPath) {
        if (-not (Get-Command ConvertFrom-Yaml -ErrorAction SilentlyContinue)) {
            Write-Host "[ERROR] ConvertFrom-Yaml not available, cannot read YAML OpenAPI." -ForegroundColor Red
            return $null
        }
        Write-Host ("[INFO] Using Master OpenAPI YAML: {0}" -f $YamlPath)
        $oasText = Get-Content -Path $YamlPath -Raw
        return $oasText | ConvertFrom-Yaml
    }

    Write-Host "[WARN] No Master OpenAPI file found (yaml/json)." -ForegroundColor Yellow
    return $null
}

# Helper: generic duplicate detection
function Get-Duplicates {
    param(
        [System.Collections.IEnumerable]$Rows,
        [ScriptBlock]$KeySelector
    )

    $dict = @{}
    foreach ($r in $Rows) {
        $k = & $KeySelector $r
        if (-not $k) { continue }
        if ($dict.ContainsKey($k)) {
            $dict[$k] += 1
        } else {
            $dict[$k] = 1
        }
    }

    return $dict.GetEnumerator() | Where-Object { $_.Value -gt 1 }
}

#-------------------------------------------------------------
# Part 1 - Master TRACEABILITY
#-------------------------------------------------------------
Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [PART 1] Master TRACEABILITY"
Write-Host "------------------------------------------------------------"

if (-not (Test-Path $tracePath)) {
    Write-Host ("[WARN] Master TRACE file not found: {0}" -f $tracePath) -ForegroundColor Yellow
} else {
    $traceRows = Import-Csv -Path $tracePath
    $traceCount = $traceRows.Count
    Write-Host ("[INFO] TRACE rows: {0}" -f $traceCount)

    $traceDup = Get-Duplicates -Rows $traceRows -KeySelector {
        param($r)
        $svc = $r.ServiceCode
        $sid = $r.SurfaceId
        $rt  = $r.Route
        $m   = $r.Method
        $op  = $r.OperationId
        $fl  = $r.FlowName

        # مفتاح منطقي للعملية
        return ("{0}|{1}|{2}|{3}|{4}|{5}" -f $svc,$sid,$rt,$m,$op,$fl)
    }

    $dupCount = ($traceDup | Measure-Object).Count
    Write-Host ("[INFO] TRACE duplicate logical ops (by Svc|Surface|Route|Method|OpId|FlowName): {0}" -f $dupCount)

    if ($dupCount -gt 0) {
        $dupReportPath = Join-Path $repoRoot "reports\ops-full\Master_TRACEABILITY_duplicates.csv"
        Write-Host ("[WARN] Writing TRACE duplicates report to: {0}" -f $dupReportPath) -ForegroundColor Yellow

        # استخراج الصفوف المكررة فقط
        $dupKeys = $traceDup | ForEach-Object { $_.Key }
        $dupRows = $traceRows | Where-Object {
            $svc = $_.ServiceCode
            $sid = $_.SurfaceId
            $rt  = $_.Route
            $m   = $_.Method
            $op  = $_.OperationId
            $fl  = $_.FlowName
            $k   = ("{0}|{1}|{2}|{3}|{4}|{5}" -f $svc,$sid,$rt,$m,$op,$fl)
            $dupKeys -contains $k
        }

        $dupRows | Export-Csv -Path $dupReportPath -NoTypeInformation -Encoding UTF8
    }
}

#-------------------------------------------------------------
# Part 2 - Master SCREENS_CATALOG
#-------------------------------------------------------------
Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [PART 2] Master_SCREENS_CATALOG"
Write-Host "------------------------------------------------------------"

if (-not (Test-Path $screensPath)) {
    Write-Host ("[WARN] Master SCREENS file not found: {0}" -f $screensPath) -ForegroundColor Yellow
} else {
    $screenRows = Import-Csv -Path $screensPath
    $screenCount = $screenRows.Count
    Write-Host ("[INFO] SCREENS rows: {0}" -f $screenCount)

    $screensDup = Get-Duplicates -Rows $screenRows -KeySelector {
        param($r)
        $svc = $r.ServiceCode
        $sid = $r.SurfaceId
        $fl  = $r.FlowName
        # لو عندك ScreenId أو ScreenCode يمكن إضافته هنا
        return ("{0}|{1}|{2}" -f $svc,$sid,$fl)
    }

    $dupCount = ($screensDup | Measure-Object).Count
    Write-Host ("[INFO] SCREENS duplicate entries (by Svc|Surface|FlowName): {0}" -f $dupCount)

    if ($dupCount -gt 0) {
        $dupReportPath = Join-Path $repoRoot "reports\dashboards\Master_SCREENS_CATALOG_duplicates.csv"
        Write-Host ("[WARN] Writing SCREENS duplicates report to: {0}" -f $dupReportPath) -ForegroundColor Yellow

        $dupKeys = $screensDup | ForEach-Object { $_.Key }
        $dupRows = $screenRows | Where-Object {
            $svc = $_.ServiceCode
            $sid = $_.SurfaceId
            $fl  = $_.FlowName
            $k   = ("{0}|{1}|{2}" -f $svc,$sid,$fl)
            $dupKeys -contains $k
        }

        $dupRows | Export-Csv -Path $dupReportPath -NoTypeInformation -Encoding UTF8
    }
}

#-------------------------------------------------------------
# Part 3 - Master OpenAPI
#-------------------------------------------------------------
Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [PART 3] Master OpenAPI"
Write-Host "------------------------------------------------------------"

$oas = Load-OasMaster -YamlPath $oasYamlPath -JsonPath $oasJsonPath
if ($null -eq $oas) {
    Write-Host "[WARN] Skipping OAS checks (no Master OpenAPI loaded)." -ForegroundColor Yellow
} elseif (-not $oas.paths) {
    Write-Host "[WARN] OAS has no .paths section." -ForegroundColor Yellow
} else {
    $validMethods = @("get","post","put","delete","patch","head","options")
    $ops = @()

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
            $surfaceId   = $op.'x-bth-surfaceId'
            $flowName    = $op.'x-bth-flowName'

            $ops += [pscustomobject]@{
                ServiceCode = $serviceCode
                SurfaceId   = $surfaceId
                Route       = $route
                Method      = $methodUpper
                OperationId = $opId
                FlowName    = $flowName
            }
        }
    }

    $totalOps = $ops.Count
    Write-Host ("[INFO] OAS logical operations extracted: {0}" -f $totalOps)

    $oasDup = Get-Duplicates -Rows $ops -KeySelector {
        param($r)
        return ("{0}|{1}|{2}|{3}|{4}" -f $r.ServiceCode,$r.SurfaceId,$r.Route,$r.Method,$r.OperationId)
    }

    $dupCount = ($oasDup | Measure-Object).Count
    Write-Host ("[INFO] OAS duplicate operations (by Svc|Surface|Route|Method|OpId): {0}" -f $dupCount)

    if ($dupCount -gt 0) {
        $dupReportPath = Join-Path $repoRoot "reports\ops-full\Master_OpenAPI_duplicates.csv"
        Write-Host ("[WARN] Writing OAS duplicates report to: {0}" -f $dupReportPath) -ForegroundColor Yellow

        $dupKeys = $oasDup | ForEach-Object { $_.Key }
        $dupRows = $ops | Where-Object {
            $k = ("{0}|{1}|{2}|{3}|{4}" -f $_.ServiceCode,$_.SurfaceId,$_.Route,$_.Method,$_.OperationId)
            $dupKeys -contains $k
        }

        $dupRows | Export-Csv -Path $dupReportPath -NoTypeInformation -Encoding UTF8
    }
}

Write-Host ""
Write-Host "[DONE] Guard Master Contracts completed."
Write-Host "       - تأكد من عدم وجود ازدواجية داخل كل Master"
Write-Host "       - راجع تقارير *_duplicates.csv إن وُجدت"
Write-Host "============================================================"
