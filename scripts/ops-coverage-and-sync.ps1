Param(
    [ValidateSet("Report", "PatchTrace")]
    [string]$Mode = "Report"
)

# ============================================================
#  BThwani - Ops Coverage & Sync (OAS ↔ TRACE ↔ SCREENS)
#  - Mode=Report     : جرد شامل + تقارير فجوات (OAS/TRACE/SCREENS)
#  - Mode=PatchTrace : إنشاء Patch CSVs للشاشات الناقصة في TRACE
# ============================================================

$ErrorActionPreference = "Stop"

# تحديد RepoRoot بناءً على مسار السكربت (scripts\..)
$scriptRoot = Split-Path -Parent $PSCommandPath
$repoRoot   = Split-Path -Parent $scriptRoot

Write-Host "============================================================"
Write-Host "  BThwani - Ops Coverage & Sync"
Write-Host "  RepoRoot: $repoRoot"
Write-Host "  Mode    : $Mode"
Write-Host "  Time    : $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
Write-Host "============================================================"

# ------------------------------------------------------------
# Helpers
# ------------------------------------------------------------

function Get-OASOperations {
    param(
        [string]$Root
    )

    Write-Host "------------------------------------------------------------"
    Write-Host "[STEP] Collect OAS operationId from YAML files"
    Write-Host "------------------------------------------------------------"

    $paths = @(
        (Join-Path $Root "oas"),
        (Join-Path $Root "dashboards"),
        (Join-Path $Root "master"),
        (Join-Path $Root "registry\master-ops"),
        (Join-Path $Root "draft")
    )

    $oasOps = New-Object System.Collections.Generic.HashSet[string]

    foreach ($p in $paths) {
        if (-not (Test-Path $p)) { continue }

        Get-ChildItem -Path $p -Recurse -File -ErrorAction SilentlyContinue |
            Where-Object {
                $_.Extension -eq ".yaml" -and
                $_.FullName -notlike "*\node_modules\*" -and
                $_.FullName -notlike "*\legacy\*"
            } |
            ForEach-Object {
                $file = $_.FullName
                try {
                    $content = Get-Content -LiteralPath $file -ErrorAction SilentlyContinue
                } catch {
                    Write-Warning "    [WARN] Failed to read file: $file - $($_.Exception.Message)"
                    return
                }

                if ($null -eq $content) { return }

                foreach ($line in $content) {
                    if ($line -match 'operationId:\s*(\S+)') {
                        $id = $matches[1].Trim()
                        if ($id -ne "") {
                            [void]$oasOps.Add($id)
                        }
                    }
                }
            }
    }

    Write-Host "  OAS distinct operationId (from scan) : $($oasOps.Count)"
    return $oasOps
}

function Get-TraceOpsAndScreens {
    param(
        [string]$Root
    )

    Write-Host "------------------------------------------------------------"
    Write-Host "[STEP] Collect TRACEABILITY opId + screenId"
    Write-Host "------------------------------------------------------------"

    $traceOps       = New-Object System.Collections.Generic.HashSet[string]
    $traceScreens   = New-Object System.Collections.Generic.HashSet[string]
    $traceFilesList = @()

    Get-ChildItem -Path $Root -Recurse -File -ErrorAction SilentlyContinue |
        Where-Object {
            $_.Name -like "*TRACEABILITY*.csv" -and
            $_.FullName -notlike "*\node_modules\*" -and
            $_.FullName -notlike "*\legacy\*"
        } |
        ForEach-Object {
            $file = $_.FullName
            $traceFilesList += $file
            Write-Host "  Loading TRACEABILITY CSV: $file"

            try {
                $rows = Import-Csv -LiteralPath $file
            } catch {
                Write-Warning "    [WARN] Failed to import CSV: $file - $($_.Exception.Message)"
                return
            }

            foreach ($r in $rows) {
                $opId = $null
                if ($r.PSObject.Properties.Name -contains "opId") {
                    $opId = $r.opId
                } elseif ($r.PSObject.Properties.Name -contains "operationId") {
                    $opId = $r.operationId
                }

                if ($opId -and $opId.Trim() -ne "") {
                    [void]$traceOps.Add($opId.Trim())
                }

                if ($r.PSObject.Properties.Name -contains "screenId") {
                    $sid = $r.screenId
                    if ($sid -and $sid.Trim() -ne "") {
                        [void]$traceScreens.Add($sid.Trim())
                    }
                }
            }
        }

    Write-Host "  TRACE distinct opId      : $($traceOps.Count)"
    Write-Host "  TRACE distinct screenId  : $($traceScreens.Count)"

    return @{
        Ops     = $traceOps
        Screens = $traceScreens
        Files   = $traceFilesList
    }
}

function Get-ScreensCatalogInfo {
    param(
        [string]$Root
    )

    Write-Host "------------------------------------------------------------"
    Write-Host "[STEP] Collect SCREENS_CATALOG screenId + surfaceId"
    Write-Host "------------------------------------------------------------"

    $screens   = New-Object System.Collections.Generic.HashSet[string]
    $surfaces  = New-Object System.Collections.Generic.HashSet[string]
    $filesList = @()

    Get-ChildItem -Path $Root -Recurse -File -ErrorAction SilentlyContinue |
        Where-Object {
            $_.Name -like "*SCREENS_CATALOG*.csv" -and
            $_.FullName -notlike "*\node_modules\*" -and
            $_.FullName -notlike "*\legacy\*"
        } |
        ForEach-Object {
            $file = $_.FullName
            $filesList += $file
            Write-Host "  Loading SCREENS_CATALOG: $file"

            try {
                $rows = Import-Csv -LiteralPath $file
            } catch {
                Write-Warning "    [WARN] Failed to import CSV: $file - $($_.Exception.Message)"
                return
            }

            foreach ($r in $rows) {
                if ($r.PSObject.Properties.Name -contains "screenId") {
                    $sid = $r.screenId
                    if ($sid -and $sid.Trim() -ne "") {
                        [void]$screens.Add($sid.Trim())
                    }
                }
                if ($r.PSObject.Properties.Name -contains "surfaceId") {
                    $surf = $r.surfaceId
                    if ($surf -and $surf.Trim() -ne "") {
                        [void]$surfaces.Add($surf.Trim())
                    }
                }
            }
        }

    Write-Host "  Catalog distinct screenId : $($screens.Count)"
    Write-Host "  Catalog distinct surfaceId: $($surfaces.Count)"

    return @{
        Screens  = $screens
        Surfaces = $surfaces
        Files    = $filesList
    }
}

# ------------------------------------------------------------
#  Mode: Report  (جرد + تقارير فجوات فقط)
# ------------------------------------------------------------
if ($Mode -eq "Report") {

    $oasOps      = Get-OASOperations      -Root $repoRoot
    $traceInfo   = Get-TraceOpsAndScreens -Root $repoRoot
    $screensInfo = Get-ScreensCatalogInfo -Root $repoRoot

    $traceOps     = $traceInfo.Ops
    $traceScreens = $traceInfo.Screens
    $catScreens   = $screensInfo.Screens

    $inBoth    = $oasOps.Where({ $traceOps.Contains($_) })
    $onlyOAS   = $oasOps.Where({ -not $traceOps.Contains($_) })
    $onlyTRACE = $traceOps.Where({ -not $oasOps.Contains($_) })

    $screensOnlyInCatalog = $catScreens.Where({ -not $traceScreens.Contains($_) })

    Write-Host ""
    Write-Host "======================= SUMMARY ============================"
    Write-Host "Distinct operations (OAS)         : $($oasOps.Count)"
    Write-Host "Distinct operations (TRACE)       : $($traceOps.Count)"
    Write-Host "Covered in both (OAS  TRACE)     : $($inBoth.Count)"
    Write-Host "Only in OAS   (not in TRACE)      : $($onlyOAS.Count)"
    Write-Host "Only in TRACE (not in OAS)        : $($onlyTRACE.Count)"
    Write-Host "Catalog screenId (all)            : $($catScreens.Count)"
    Write-Host "TRACE screenId (all)              : $($traceScreens.Count)"
    Write-Host "Screens only in Catalog (no TRACE): $($screensOnlyInCatalog.Count)"
    Write-Host "============================================================"

    $reportsRoot = Join-Path $repoRoot "registry\master-ops\reports"
    if (-not (Test-Path $reportsRoot)) {
        New-Item -ItemType Directory -Path $reportsRoot | Out-Null
    }

    $stamp = Get-Date -Format "yyyyMMdd_HHmmss"

    $onlyOASFile    = Join-Path $reportsRoot "ops_only_in_oas_$stamp.csv"
    $onlyTraceFile  = Join-Path $reportsRoot "ops_only_in_trace_$stamp.csv"
    $bothFile       = Join-Path $reportsRoot "ops_in_both_$stamp.csv"
    $screensGapFile = Join-Path $reportsRoot "screens_only_in_catalog_$stamp.csv"

    Write-Host ""
    Write-Host "Writing detailed reports:"
    Write-Host "  $onlyOASFile"
    Write-Host "  $onlyTraceFile"
    Write-Host "  $bothFile"
    Write-Host "  $screensGapFile"

    $onlyOAS   | ForEach-Object { [PSCustomObject]@{ opId     = $_ } } | Export-Csv -NoTypeInformation -Encoding UTF8 -LiteralPath $onlyOASFile
    $onlyTRACE | ForEach-Object { [PSCustomObject]@{ opId     = $_ } } | Export-Csv -NoTypeInformation -Encoding UTF8 -LiteralPath $onlyTraceFile
    $inBoth    | ForEach-Object { [PSCustomObject]@{ opId     = $_ } } | Export-Csv -NoTypeInformation -Encoding UTF8 -LiteralPath $bothFile
    $screensOnlyInCatalog | ForEach-Object { [PSCustomObject]@{ screenId = $_ } } | Export-Csv -NoTypeInformation -Encoding UTF8 -LiteralPath $screensGapFile

    Write-Host ""
    Write-Host "Done. Use these CSVs للمراجعة اليدوية أو لإنشاء Patch آلي لاحقاً."
    Write-Host "============================================================"
    exit 0
}

# ------------------------------------------------------------
#  Mode: PatchTrace  (Patch للشاشات الناقصة في TRACE)
# ------------------------------------------------------------
if ($Mode -eq "PatchTrace") {

    $traceInfo   = Get-TraceOpsAndScreens -Root $repoRoot
    $screensInfo = Get-ScreensCatalogInfo -Root $repoRoot

    $traceScreens = $traceInfo.Screens
    $catScreens   = $screensInfo.Screens

    $screensOnlyInCatalog = $catScreens.Where({ -not $traceScreens.Contains($_) })

    Write-Host ""
    Write-Host "Screens only in Catalog (no TRACE rows): $($screensOnlyInCatalog.Count)"

    if ($screensOnlyInCatalog.Count -eq 0) {
        Write-Host "No missing screens to patch. Nothing to do."
        Write-Host "============================================================"
        exit 0
    }

    $patchRoot = Join-Path $repoRoot "registry\master-ops\patches"
    if (-not (Test-Path $patchRoot)) {
        New-Item -ItemType Directory -Path $patchRoot | Out-Null
    }

    $stamp = Get-Date -Format "yyyyMMdd_HHmmss"
    $patchFile = Join-Path $patchRoot "TRACEABILITY_missing_screens_patch_$stamp.csv"

    Write-Host "Generating TRACEABILITY patch file:"
    Write-Host "  $patchFile"

    $rows = @()

    foreach ($sid in $screensOnlyInCatalog) {
        $rows += [PSCustomObject]@{
            surfaceId = "TODO_SURFACE"
            screenId  = $sid
            opId      = "TODO_OP_FOR_$sid"
            flowType  = "UI_FLOW"
            status    = "PENDING_MAPPING"
            note      = "Auto-generated by ops-coverage-and-sync.ps1 PatchTrace mode. Map this screenId to real operationId or mark as UI_ONLY."
        }
    }

    $rows | Export-Csv -NoTypeInformation -Encoding UTF8 -LiteralPath $patchFile

    Write-Host "Patch file created. راجع هذا الملف ثم دمجه يدويًا أو عبر سكربت آخر في Master_TRACEABILITY."
    Write-Host "============================================================"
    exit 0
}

Write-Host "[ERROR] Invalid Mode: $Mode. Use 'Report' or 'PatchTrace'."
exit 1
