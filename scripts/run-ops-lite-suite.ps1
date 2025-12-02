param(
    [ValidateSet("All", "OAS", "Trace", "Screens", "Vars", "Coverage")]
    [string]$Target = "All"
)

$ErrorActionPreference = "Stop"

function Write-Header {
    param([string]$Title)

    Write-Host "============================================================"
    Write-Host "  BThwani - Ops Lite Coverage Suite"
    Write-Host "  RepoRoot: $((Get-Location).Path)"
    Write-Host "  Mode    : $Title"
    Write-Host "  Time    : $(Get-Date)"
    Write-Host "============================================================"
}

function Write-Step {
    param([string]$Title)
    Write-Host ""
    Write-Host "------------------------------------------------------------"
    Write-Host "[STEP] $Title"
    Write-Host "------------------------------------------------------------"
}

# مخازن مشتركة بين الخطوات
$global:OAS_OpIds       = @()
$global:TRACE_OpIds     = @()
$global:TRACE_ScreenIds = @()
$global:TRACE_Surfaces  = @()
$global:CAT_ScreenIds   = @()
$global:CAT_Surfaces    = @()

function Invoke-OASScan {
    Write-Step "Scan OpenAPI files (Lite)"

    # نفس المسارات التي ظهرت في run-ops-full-suite
    $paths = @(
        "oas",
        "dashboards",
        "master",
        "draft",
        "registry\master-ops"
    )

    $oasFiles = @()
    foreach ($p in $paths) {
        if (Test-Path $p) {
            $oasFiles += Get-ChildItem -Path $p -Recurse -Include *.yaml -ErrorAction SilentlyContinue
        }
    }

    if (-not $oasFiles) {
        Write-Warning "No OpenAPI (.yaml) files found in expected folders."
        return
    }

    Write-Host ("OpenAPI files found (lite scan): {0}" -f $oasFiles.Count)

    $allOpIds = New-Object System.Collections.Generic.List[string]

    foreach ($file in $oasFiles) {
        $content = Get-Content -Path $file.FullName -Raw -ErrorAction SilentlyContinue
        if (-not $content) { continue }

        # نلتقط operationId بأي شكل بسيط
        $matches = [regex]::Matches($content, 'operationId\s*:\s*([A-Za-z0-9_\-\.]+)')
        if ($matches.Count -gt 0) {
            $fileOpIds = $matches | ForEach-Object { $_.Groups[1].Value } | Sort-Object -Unique

            # التصحيح هنا: تحويل المصفوفة إلى string[] قبل AddRange
            $allOpIds.AddRange([string[]]$fileOpIds)

            Write-Host ("  {0}  ->  {1} opIds" -f $file.FullName, $fileOpIds.Count)
        }
    }

    $distinct = $allOpIds | Sort-Object -Unique
    $global:OAS_OpIds = $distinct

    Write-Host ""
    Write-Host ("OAS operations total (approx rows) : {0}" -f $allOpIds.Count)
    Write-Host ("OAS distinct operationId (lite)   : {0}" -f $distinct.Count)
}

function Invoke-TraceScan {
    Write-Step "Scan TRACEABILITY CSV files (Lite)"

    $traceFiles = Get-ChildItem -Recurse -Include "*TRACEABILITY*.csv" -ErrorAction SilentlyContinue
    if (-not $traceFiles) {
        Write-Warning "No TRACEABILITY CSV files found."
        return
    }

    Write-Host ("TRACEABILITY CSV files found: {0}" -f $traceFiles.Count)

    $opIds     = New-Object System.Collections.Generic.List[string]
    $screenIds = New-Object System.Collections.Generic.List[string]
    $surfaces  = New-Object System.Collections.Generic.List[string]

    foreach ($file in $traceFiles) {
        Write-Host ("  Loading TRACEABILITY CSV: {0}" -f $file.FullName)
        try {
            $rows = Import-Csv -Path $file.FullName
        }
        catch {
            Write-Warning "  Failed to parse CSV: $($file.FullName). Skipping."
            continue
        }

        foreach ($r in $rows) {
            if ($r.operationId) { $opIds.Add($r.operationId) }
            if ($r.screenId)    { $screenIds.Add($r.screenId) }
            if ($r.surfaceId)   { $surfaces.Add($r.surfaceId) }
        }
    }

    $distinctOps      = $opIds     | Where-Object { $_ } | Sort-Object -Unique
    $distinctScreens  = $screenIds | Where-Object { $_ } | Sort-Object -Unique
    $distinctSurfaces = $surfaces  | Where-Object { $_ } | Sort-Object -Unique

    $global:TRACE_OpIds     = $distinctOps
    $global:TRACE_ScreenIds = $distinctScreens
    $global:TRACE_Surfaces  = $distinctSurfaces

    Write-Host ""
    Write-Host ("Trace rows total (approx)   : {0}" -f $opIds.Count)
    Write-Host ("Trace distinct opId (lite)  : {0}" -f $distinctOps.Count)
    Write-Host ("Trace distinct screenId     : {0}" -f $distinctScreens.Count)
    Write-Host ("Trace distinct surfaces     : {0}" -f $distinctSurfaces.Count)
}

function Invoke-ScreensScan {
    Write-Step "Scan SCREENS_CATALOG CSV files (Lite)"

    $catFiles = Get-ChildItem -Recurse -Include "*SCREENS_CATALOG*.csv" -ErrorAction SilentlyContinue
    if (-not $catFiles) {
        Write-Warning "No SCREENS_CATALOG CSV files found."
        return
    }

    Write-Host ("SCREENS_CATALOG files found: {0}" -f $catFiles.Count)

    $screenIds = New-Object System.Collections.Generic.List[string]
    $surfaceIds = New-Object System.Collections.Generic.List[string]

    foreach ($file in $catFiles) {
        Write-Host ("  Loading SCREENS_CATALOG: {0}" -f $file.FullName)
        try {
            $rows = Import-Csv -Path $file.FullName
        }
        catch {
            Write-Warning "  Failed to parse CSV: $($file.FullName). Skipping."
            continue
        }

        foreach ($r in $rows) {
            if ($r.screen_id) { $screenIds.Add($r.screen_id) }
            elseif ($r.screenId) { $screenIds.Add($r.screenId) }

            if ($r.surface_id) { $surfaceIds.Add($r.surface_id) }
            elseif ($r.surfaceId) { $surfaceIds.Add($r.surfaceId) }
        }
    }

    $distinctScreens  = $screenIds  | Where-Object { $_ } | Sort-Object -Unique
    $distinctSurfaces = $surfaceIds | Where-Object { $_ } | Sort-Object -Unique

    $global:CAT_ScreenIds = $distinctScreens
    $global:CAT_Surfaces  = $distinctSurfaces

    Write-Host ""
    Write-Host ("Catalog distinct screenId : {0}" -f $distinctScreens.Count)
    Write-Host ("Catalog distinct surfaceId: {0}" -f $distinctSurfaces.Count)
}

function Invoke-VarsScan {
    Write-Step "Scan Runtime Vars (Lite)"

    $varFiles = @()
    if (Test-Path "runtime") {
        $varFiles += Get-ChildItem -Path "runtime" -Recurse -Include "RUNTIME_VARS_CATALOG.*" -ErrorAction SilentlyContinue
    }
    if (Test-Path "dashboards") {
        $varFiles += Get-ChildItem -Path "dashboards" -Recurse -Include "*RUNTIME_VARS_CATALOG*.json" -ErrorAction SilentlyContinue
    }
    if (Test-Path "master") {
        $varFiles += Get-ChildItem -Path "master" -Recurse -Include "*RUNTIME_VARS_CATALOG*.json" -ErrorAction SilentlyContinue
    }
    if (Test-Path "artifacts") {
        $varFiles += Get-ChildItem -Path "artifacts" -Recurse -Include "RUNTIME_VARS_CATALOG.*" -ErrorAction SilentlyContinue
    }
    if (Test-Path "registry\master-ops") {
        $varFiles += Get-ChildItem -Path "registry\master-ops" -Recurse -Include "RUNTIME_VARS_CATALOG.*" -ErrorAction SilentlyContinue
    }

    if (-not $varFiles) {
        Write-Warning "No Runtime Vars catalog files found."
        return
    }

    $varFiles = $varFiles | Sort-Object -Property FullName -Unique
    Write-Host ("Runtime Vars catalog files found: {0}" -f $varFiles.Count)

    $varKeys = New-Object System.Collections.Generic.List[string]

    foreach ($file in $varFiles) {
        Write-Host ("  Loading Runtime Vars: {0}" -f $file.FullName)

        if ($file.Extension -eq ".csv") {
            try {
                $rows = Import-Csv -Path $file.FullName
            }
            catch {
                Write-Warning "  Failed to parse CSV: $($file.FullName). Skipping."
                continue
            }

            foreach ($r in $rows) {
                if ($r.key) { $varKeys.Add($r.key) }
                elseif ($r.var_key) { $varKeys.Add($r.var_key) }
            }
        }
        elseif ($file.Extension -eq ".json") {
            try {
                $json = Get-Content -Path $file.FullName -Raw | ConvertFrom-Json
            }
            catch {
                Write-Warning "  Failed to parse JSON: $($file.FullName). Skipping."
                continue
            }

            # نحاول استخراج المفاتيح من مصفوفات محتملة
            if ($json.vars) {
                foreach ($v in $json.vars) {
                    if ($v.key) { $varKeys.Add($v.key) }
                    elseif ($v.var_key) { $varKeys.Add($v.var_key) }
                }
            }
            elseif ($json.runtime_vars) {
                foreach ($v in $json.runtime_vars) {
                    if ($v.key) { $varKeys.Add($v.key) }
                    elseif ($v.var_key) { $varKeys.Add($v.var_key) }
                }
            }
        }
    }

    $distinctKeys = $varKeys | Where-Object { $_ } | Sort-Object -Unique

    Write-Host ""
    Write-Host ("Distinct runtime vars (approx): {0}" -f $distinctKeys.Count)
}

function Invoke-CoverageLite {
    Write-Step "Build coverage summary (Lite)"

    if (-not $global:OAS_OpIds -or $global:OAS_OpIds.Count -eq 0) {
        Write-Host "  OAS scan not run yet. Running Invoke-OASScan first..."
        Invoke-OASScan
    }

    if (-not $global:TRACE_OpIds -or $global:TRACE_OpIds.Count -eq 0) {
        Write-Host "  TRACE scan not run yet. Running Invoke-TraceScan first..."
        Invoke-TraceScan
    }

    $oasSet   = $global:OAS_OpIds
    $traceSet = $global:TRACE_OpIds

    if (-not $oasSet -or -not $traceSet) {
        Write-Warning "Cannot build coverage summary (no OAS or TRACE data)."
        return
    }

    $inBoth    = $oasSet    | Where-Object { $traceSet -contains $_ }
    $oasOnly   = $oasSet    | Where-Object { $traceSet -notcontains $_ }
    $traceOnly = $traceSet  | Where-Object { $oasSet -notcontains $_ }

    Write-Host ""
    Write-Host ("Distinct operations (OAS)        : {0}" -f $oasSet.Count)
    Write-Host ("Distinct operations (TRACE)      : {0}" -f $traceSet.Count)
    Write-Host ("Covered in both (OAS ∩ TRACE)    : {0}" -f ($inBoth | Sort-Object -Unique).Count)
    Write-Host ("Only in OAS (not in TRACE)       : {0}" -f ($oasOnly | Sort-Object -Unique).Count)
    Write-Host ("Only in TRACE (not in OAS)       : {0}" -f ($traceOnly | Sort-Object -Unique).Count)
}

# ==============================
#       MAIN EXECUTION
# ==============================
Write-Header $Target

switch ($Target) {
    "All" {
        Invoke-OASScan
        Invoke-TraceScan
        Invoke-ScreensScan
        Invoke-VarsScan
        Invoke-CoverageLite
    }
    "OAS" {
        Invoke-OASScan
    }
    "Trace" {
        Invoke-TraceScan
    }
    "Screens" {
        Invoke-ScreensScan
    }
    "Vars" {
        Invoke-VarsScan
    }
    "Coverage" {
        Invoke-CoverageLite
    }
}
