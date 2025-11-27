[CmdletBinding()]
param(
    [string]$RepoRoot = (Get-Location).Path,
    [ValidateSet('scan','guard')]
    [string]$Mode = 'scan'
)

$ErrorActionPreference = 'Stop'

Write-Host "============================================================"
Write-Host "  BThwani - Full Ops/Screens/Surfaces Coverage Check"
Write-Host "  RepoRoot: $RepoRoot"
Write-Host "  Mode    : $Mode"
Write-Host "  Time    : $(Get-Date)"
Write-Host "============================================================"

function Write-Section {
    param([string]$Title)
    Write-Host ""
    Write-Host "------------------------------------------------------------"
    Write-Host $Title
    Write-Host "------------------------------------------------------------"
}

function Normalize-PathRel {
    param(
        [string]$Path,
        [string]$Root
    )
    if (-not $Path) { return $null }
    $normRoot = ($Root -replace '\\','/').TrimEnd('/')
    $normPath = ($Path -replace '\\','/')
    if ($normPath.StartsWith($normRoot)) {
        $normPath = $normPath.Substring($normRoot.Length)
    }
    return $normPath.TrimStart('/','\')
}

function Import-CsvUniqueHeader {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)]
        [string]$Path
    )

    if (-not (Test-Path $Path)) {
        Write-Warning "Import-CsvUniqueHeader: file not found: $Path"
        return @()
    }

    $raw = Get-Content -Path $Path
    if (-not $raw -or $raw.Count -lt 1) {
        return @()
    }

    $headerLine = $raw[0]
    $dataLines  = $raw | Select-Object -Skip 1

    # تقسيم الهيدر إلى أعمدة ومعالجة التكرار
    $headers = $headerLine -split ','
    $seen    = @{}
    $unique  = @()

    for ($i = 0; $i -lt $headers.Count; $i++) {
        $h = $headers[$i].Trim('"','''',' ').Trim()
        if (-not $h) {
            $h = "Column$($i+1)"
        }

        if ($seen.ContainsKey($h)) {
            $seen[$h]++
            $h = "$h_$($seen[$h])"
        } else {
            $seen[$h] = 1
        }

        $unique += $h
    }

    $dataText = $dataLines -join [Environment]::NewLine
    if (-not $dataText) {
        return @()
    }

    # تحويل النص إلى كائنات باستخدام الهيدر الفريد
    return $dataText | ConvertFrom-Csv -Header $unique
}

function Get-OasCandidateFiles {
    param(
        [string]$RepoRoot
    )

    # النمط الأساسي (كما كان سابقاً)
    $primary = Get-ChildItem -Path $RepoRoot -Recurse -File -ErrorAction SilentlyContinue |
        Where-Object {
            $_.Name -match 'OpenAPI\.ya?ml$' -or
            $_.Name -ieq 'openapi.yaml'      -or
            $_.Name -ieq 'openapi.yml'
        } |
        Where-Object {
            $_.FullName -notmatch 'legacy' -and $_.FullName -notmatch '\.backup'
        }

    # توسعة: أي YAML فيه openapi: 3 و paths:
    $extra = Get-ChildItem -Path $RepoRoot -Recurse -File -ErrorAction SilentlyContinue |
        Where-Object {
            ($_.Extension -ieq '.yaml' -or $_.Extension -ieq '.yml') -and
            $_.FullName -notmatch 'legacy' -and
            $_.FullName -notmatch '\.backup' -and
            ($_.Name -notmatch 'OpenAPI\.ya?ml$' -and
             $_.Name -ine 'openapi.yaml' -and
             $_.Name -ine 'openapi.yml')
        } |
        Where-Object {
            # نحاول التأكد أنه ملف OpenAPI حقيقي
            $path = $_.FullName
            $hasOpenApi = Select-String -Path $path -Pattern '^\s*openapi\s*:\s*3\.' -Quiet -ErrorAction SilentlyContinue
            $hasPaths   = Select-String -Path $path -Pattern '^\s*paths\s*:' -Quiet -ErrorAction SilentlyContinue
            $hasOpenApi -and $hasPaths
        }

    $all = @()
    if ($primary) { $all += $primary }
    if ($extra)   { $all += $extra }

    $unique = $all | Group-Object -Property FullName | ForEach-Object { $_.Group[0] }

    return ,$unique
}

function Get-OasOperationsFromFile {
    param(
        [string]$FullPath,
        [string]$RepoRoot,
        [string]$Kind
    )

    $rel  = Normalize-PathRel -Path $FullPath -Root $RepoRoot
    $text = Get-Content -Path $FullPath -Raw

    # استنتاج Hub من x-bth-hub أو من title أو من اسم الملف كخيار أخير
    $hub = $null
    if ($text -match '(?im)^[ \t]*x-bth-hub:\s*(.+)$') {
        $hub = ($matches[1]).Trim('"','''',' ')
    } elseif ($text -match '(?im)^[ \t]*title:\s*(.+)$') {
        $hub = ($matches[1]).Trim('"','''',' ')
    } else {
        $hub = $rel
    }

    $list = New-Object System.Collections.Generic.List[object]

    $currentPath   = $null
    $currentMethod = $null

    $lines = $text -split "`r?`n"
    foreach ($line in $lines) {
        # التقاط سطر path مثل:   /api/dls/orders:
        $mPath = [System.Text.RegularExpressions.Regex]::Match(
            $line,
            '^\s{0,8}(/[^:\s]+):\s*$'
        )
        if ($mPath.Success) {
            $currentPath   = $mPath.Groups[1].Value.Trim()
            $currentMethod = $null
            continue
        }

        # التقاط method: get/post/... داخل نفس الـ path
        $mMethod = [System.Text.RegularExpressions.Regex]::Match(
            $line,
            '^\s{2,8}(get|post|put|patch|delete|options|head):\s*$',
            [System.Text.RegularExpressions.RegexOptions]::IgnoreCase
        )
        if ($mMethod.Success) {
            $currentMethod = $mMethod.Groups[1].Value.ToUpper()
            continue
        }

        # التقاط operationId داخل الـ method الحالي
        $mOp = [System.Text.RegularExpressions.Regex]::Match(
            $line,
            '^\s{4,12}operationId:\s*([A-Za-z0-9_.\-]+)\s*$'
        )
        if ($mOp.Success -and $currentPath -and $currentMethod) {
            $opId = $mOp.Groups[1].Value

            $list.Add([pscustomobject]@{
                SourceFile  = $rel
                Kind        = $Kind
                Hub         = $hub
                Method      = $currentMethod
                Path        = $currentPath
                OperationId = $opId
                ServiceTag  = $null
            })
        }
    }

    return ,$list
}

# ------------------------------------------------------------
# STEP 1: Scan OpenAPI (بشكل أوسع)
# ------------------------------------------------------------
Write-Section "[STEP 1] Scan OpenAPI files"

$oasFiles = Get-OasCandidateFiles -RepoRoot $RepoRoot

if (-not $oasFiles -or $oasFiles.Count -eq 0) {
    Write-Error "No OpenAPI files found."
    exit 1
}

Write-Host "OpenAPI files found (expanded scan): $($oasFiles.Count)"

$oasOps = New-Object System.Collections.Generic.List[object]
$oasInventory = New-Object System.Collections.Generic.List[object]

foreach ($file in $oasFiles) {
    $full = $file.FullName
    $rel  = Normalize-PathRel -Path $full -Root $RepoRoot
    $norm = ($full -replace '\\','/')

    $kind = 'OTHER_OAS'
    if ($norm -match '/oas/services/') {
        $kind = 'SERVICE_OAS'
    } elseif ($norm -match '/dashboards/') {
        $kind = 'DASHBOARD_OAS'
    } elseif ($norm -match '/oas/Master_OpenAPI\.yaml$' -or $file.Name -like 'Master_dashboard_OpenAPI*') {
        $kind = 'MASTER_OAS'
    }

    Write-Host "Parsing OpenAPI text: $rel (Kind=$kind)"

    $oasInventory.Add([pscustomobject]@{
        FilePath = $rel
        Kind     = $kind
    })

    $ops = Get-OasOperationsFromFile -FullPath $full -RepoRoot $RepoRoot -Kind $kind
    foreach ($op in $ops) {
        $oasOps.Add($op)
    }
}

$oasOpsWithId = $oasOps | Where-Object { $_.OperationId }
$opsFromOas   = $oasOpsWithId | Select-Object -ExpandProperty OperationId -Unique

Write-Host "OAS operations total (rows): $($oasOps.Count)"
Write-Host "OAS distinct operationId    : $($opsFromOas.Count)"

# index by path+method لمساعدة TRACEABILITY.json
$oasByPath = @{}
foreach ($op in $oasOpsWithId) {
    $key = "$($op.Method) $($op.Path)"
    if (-not $oasByPath.ContainsKey($key)) {
        $oasByPath[$key] = New-Object System.Collections.Generic.List[object]
    }
    $oasByPath[$key].Add($op)
}

# ------------------------------------------------------------
# STEP 2: Scan TRACEABILITY CSV
# ------------------------------------------------------------
Write-Section "[STEP 2] Scan TRACEABILITY CSV files"

$traceCsvFiles = Get-ChildItem -Path $RepoRoot -Recurse -File -ErrorAction SilentlyContinue |
    Where-Object {
        $_.Name -like '*TRACEABILITY*.csv' -and
        $_.FullName -notmatch '\.backup'
    }

Write-Host "TRACEABILITY CSV files found: $($traceCsvFiles.Count)"

$traceRowsCsv   = New-Object System.Collections.Generic.List[object]
$traceCsvInventory = New-Object System.Collections.Generic.List[object]

foreach ($file in $traceCsvFiles) {
    $full = $file.FullName
    $rel  = Normalize-PathRel -Path $full -Root $RepoRoot

    Write-Host "Loading TRACEABILITY CSV: $rel"
    $traceCsvInventory.Add([pscustomobject]@{
        FilePath  = $rel
        Included  = $true
        Reason    = 'MATCH_NAME_TRACEABILITY_CSV'
    })

    $rows = Import-CsvUniqueHeader -Path $full
    foreach ($r in $rows) {
        $traceRowsCsv.Add([pscustomobject]@{
            SourceFile   = $rel
            SourceType   = 'CSV'
            Surface      = $r.surface
            ScreenId     = $r.screen_id
            OperationId  = $r.operation_id
            Method       = $r.method
            Path         = $r.path
            Interaction  = $r.interaction_type
        })
    }
}

# ------------------------------------------------------------
# STEP 3: Scan TRACEABILITY JSON
# ------------------------------------------------------------
Write-Section "[STEP 3] Scan TRACEABILITY JSON files"

$traceJsonFiles = Get-ChildItem -Path $RepoRoot -Recurse -File -ErrorAction SilentlyContinue |
    Where-Object {
        $_.Name -like '*TRACEABILITY*.json' -and
        $_.FullName -notmatch '\.backup'
    }

Write-Host "TRACEABILITY JSON files found (expanded pattern): $($traceJsonFiles.Count)"

$traceRowsJson      = New-Object System.Collections.Generic.List[object]
$traceJsonInventory = New-Object System.Collections.Generic.List[object]

foreach ($file in $traceJsonFiles) {
    $full = $file.FullName
    $rel  = Normalize-PathRel -Path $full -Root $RepoRoot

    Write-Host "Loading TRACEABILITY JSON: $rel"

    $jsonText = Get-Content -Path $full -Raw
    $obj      = $null
    try {
        $obj = $jsonText | ConvertFrom-Json
    } catch {
        Write-Warning "Failed to parse JSON at $rel. Skipping."
        $traceJsonInventory.Add([pscustomobject]@{
            FilePath = $rel
            Included = $false
            Reason   = 'JSON_PARSE_ERROR'
        })
        continue
    }

    if (-not $obj) {
        Write-Warning "TRACEABILITY.json at $rel is empty. Skipping."
        $traceJsonInventory.Add([pscustomobject]@{
            FilePath = $rel
            Included = $false
            Reason   = 'EMPTY_JSON'
        })
        continue
    }

    $surface = $null
    if ($obj.meta -and $obj.meta.entity_code) {
        $surface = $obj.meta.entity_code
    }

    if (-not $obj.traceability_map) {
        Write-Warning "TRACEABILITY.json at $rel has no traceability_map. Skipping."
        $traceJsonInventory.Add([pscustomobject]@{
            FilePath = $rel
            Included = $false
            Reason   = 'NO_TRACEABILITY_MAP'
        })
        continue
    }

    $traceJsonInventory.Add([pscustomobject]@{
        FilePath = $rel
        Included = $true
        Reason   = 'OK'
    })

    $map = $obj.traceability_map

    foreach ($entry in $map) {
        $screenId = $entry.screen_id
        $eps      = $entry.endpoints

        if (-not $eps) { continue }

        foreach ($ep in $eps) {
            if (-not $ep) { continue }

            $epStr  = ($ep.ToString()).Trim()
            $method = $null
            $path   = $epStr

            if ($epStr -match '^(GET|POST|PUT|PATCH|DELETE|OPTIONS|HEAD)\s+(.+)$') {
                $method = $matches[1].ToUpper()
                $path   = $matches[2]
            }

            $operationIds = @()
            if ($method -and $path) {
                $key = "$method $path"
                if ($oasByPath.ContainsKey($key)) {
                    $candidates = $oasByPath[$key]
                    if ($candidates.Count -gt 0) {
                        $operationIds = $candidates | Select-Object -ExpandProperty OperationId -Unique
                    }
                }
            }

            if ($operationIds.Count -gt 0) {
                foreach ($opId in $operationIds) {
                    $traceRowsJson.Add([pscustomobject]@{
                        SourceFile   = $rel
                        SourceType   = 'JSON'
                        Surface      = $surface
                        ScreenId     = $screenId
                        OperationId  = $opId
                        Method       = $method
                        Path         = $path
                        Interaction  = $null
                    })
                }
            } else {
                $traceRowsJson.Add([pscustomobject]@{
                    SourceFile   = $rel
                    SourceType   = 'JSON'
                    Surface      = $surface
                    ScreenId     = $screenId
                    OperationId  = $null
                    Method       = $method
                    Path         = $path
                    Interaction  = $null
                })
            }
        }
    }
}

# ------------------------------------------------------------
# STEP 4: Build unified TRACEABILITY set
# ------------------------------------------------------------
Write-Section "[STEP 4] Build unified TRACEABILITY set"

$traceAll = New-Object System.Collections.Generic.List[object]
$traceRowsCsv | ForEach-Object  { $traceAll.Add($_) }
$traceRowsJson | ForEach-Object { $traceAll.Add($_) }

$traceOpsWithId = $traceAll | Where-Object { $_.OperationId }
$opsFromTrace   = $traceOpsWithId | Select-Object -ExpandProperty OperationId -Unique

Write-Host "Trace rows total        : $($traceAll.Count)"
Write-Host "Trace distinct opId     : $($opsFromTrace.Count)"

$traceScreens  = $traceAll | Where-Object { $_.ScreenId } | Select-Object -ExpandProperty ScreenId -Unique
$traceSurfaces = $traceAll | Where-Object { $_.Surface }  | Select-Object -ExpandProperty Surface  -Unique

Write-Host "Trace distinct screenId : $($traceScreens.Count)"
Write-Host "Trace distinct surfaces : $($traceSurfaces.Count)"

# ------------------------------------------------------------
# STEP 5: Scan SCREENS_CATALOG
# ------------------------------------------------------------
Write-Section "[STEP 5] Scan SCREENS_CATALOG CSV files"

$screensCsvFiles = Get-ChildItem -Path $RepoRoot -Recurse -File -ErrorAction SilentlyContinue |
    Where-Object {
        $_.Name -like '*SCREENS_CATALOG*.csv' -and
        $_.FullName -notmatch '\.backup'
    }

Write-Host "SCREENS_CATALOG files found: $($screensCsvFiles.Count)"

$screensAll        = New-Object System.Collections.Generic.List[object]
$screensInventory  = New-Object System.Collections.Generic.List[object]

foreach ($file in $screensCsvFiles) {
    $full = $file.FullName
    $rel  = Normalize-PathRel -Path $full -Root $RepoRoot

    Write-Host "Loading SCREENS_CATALOG: $rel"
    $screensInventory.Add([pscustomobject]@{
        FilePath = $rel
        Included = $true
        Reason   = 'MATCH_NAME_SCREENS_CATALOG'
    })

    $rows = Import-CsvUniqueHeader -Path $full
    foreach ($r in $rows) {
        $screensAll.Add([pscustomobject]@{
            SourceFile      = $rel
            SurfaceId       = $r.surface_id
            ScreenId        = $r.screen_id
            ScreenTitle     = $r.screen_title
            RelatedService  = $r.related_service
            MainEndpoint    = $r.main_endpoint
            Role            = $r.role
            Status          = $r.status
        })
    }
}

$screenIdsFromCat  = $screensAll | Where-Object { $_.ScreenId }  | Select-Object -ExpandProperty ScreenId  -Unique
$surfaceIdsFromCat = $screensAll | Where-Object { $_.SurfaceId } | Select-Object -ExpandProperty SurfaceId -Unique

Write-Host "Catalog distinct screenId : $($screenIdsFromCat.Count)"
Write-Host "Catalog distinct surfaceId: $($surfaceIdsFromCat.Count)"

# ------------------------------------------------------------
# STEP 6: Scan Runtime Vars catalog (أوسع + أدق)
# ------------------------------------------------------------
Write-Section "[STEP 6] Scan Runtime Vars (catalog)"

$runtimeFiles = Get-ChildItem -Path $RepoRoot -Recurse -File -ErrorAction SilentlyContinue |
    Where-Object {
        $_.Name -like '*RUNTIME_VARS*CATALOG*.csv' -or
        $_.Name -like '*RUNTIME_VARS*CATALOG*.json'
    }

Write-Host "Runtime Vars catalog files found: $($runtimeFiles.Count)"

$runtimeKeys       = New-Object System.Collections.Generic.List[string]
$runtimeInventory  = New-Object System.Collections.Generic.List[object]

foreach ($file in $runtimeFiles) {
    $full = $file.FullName
    $rel  = Normalize-PathRel -Path $full -Root $RepoRoot

    if ($file.Extension -ieq '.csv') {
        Write-Host "Loading Runtime Vars CSV: $rel"
        $runtimeInventory.Add([pscustomobject]@{
            FilePath = $rel
            Included = $true
            Reason   = 'CSV'
        })

        $rows = Import-CsvUniqueHeader -Path $full
        foreach ($r in $rows) {
            if ($r.key)           { $runtimeKeys.Add($r.key) }
            elseif ($r.name)      { $runtimeKeys.Add($r.name) }
            elseif ($r.var_key)   { $runtimeKeys.Add($r.var_key) }
            elseif ($r.var_name)  { $runtimeKeys.Add($r.var_name) }
        }
    } elseif ($file.Extension -ieq '.json') {
        Write-Host "Loading Runtime Vars JSON: $rel"
        $txt = Get-Content -Path $full -Raw

        $obj = $null
        try {
            $obj = $txt | ConvertFrom-Json
        } catch {
            Write-Warning "Failed to parse Runtime Vars JSON at $rel"
            $runtimeInventory.Add([pscustomobject]@{
                FilePath = $rel
                Included = $false
                Reason   = 'JSON_PARSE_ERROR'
            })
            continue
        }

        if (-not $obj) {
            $runtimeInventory.Add([pscustomobject]@{
                FilePath = $rel
                Included = $false
                Reason   = 'EMPTY_JSON'
            })
            continue
        }

        $runtimeInventory.Add([pscustomobject]@{
            FilePath = $rel
            Included = $true
            Reason   = 'JSON'
        })

        $collection = @()
        if ($obj -is [System.Collections.IEnumerable]) {
            $collection = $obj
        } else {
            $collection = @($obj)
        }

        foreach ($item in $collection) {
            if (-not $item) { continue }
            if ($item.key)          { $runtimeKeys.Add($item.key) }
            elseif ($item.name)     { $runtimeKeys.Add($item.name) }
            elseif ($item.var_key)  { $runtimeKeys.Add($item.var_key) }
            elseif ($item.var_name) { $runtimeKeys.Add($item.var_name) }
        }
    }
}

$runtimeKeys = $runtimeKeys | Where-Object { $_ } | Sort-Object -Unique
Write-Host "Distinct runtime vars (approx): $($runtimeKeys.Count)"

# ------------------------------------------------------------
# STEP 7: Build coverage matrices (Ops / Screens / Surfaces)
# ------------------------------------------------------------
Write-Section "[STEP 7] Build coverage matrices"

Write-Host "Building union of operations, screens, and surfaces..."

$opsUnion = @()
$opsUnion += $opsFromOas
$opsUnion += $opsFromTrace
$opsUnion  = $opsUnion | Where-Object { $_ } | Sort-Object -Unique

Write-Host "Distinct operations (union OpenAPI + Trace): $($opsUnion.Count)"

$opsCoverageRows = New-Object System.Collections.Generic.List[object]

$traceByOp = @{}
foreach ($row in $traceOpsWithId) {
    $opId = $row.OperationId
    if (-not $traceByOp.ContainsKey($opId)) {
        $traceByOp[$opId] = New-Object System.Collections.Generic.List[object]
    }
    $traceByOp[$opId].Add($row)
}

foreach ($opId in $opsUnion) {
    $inOas   = $opsFromOas   -contains $opId
    $inTrace = $opsFromTrace -contains $opId

    $oasForOp   = $oasOpsWithId | Where-Object { $_.OperationId -eq $opId }
    $traceForOp = @()
    if ($traceByOp.ContainsKey($opId)) {
        $traceForOp = $traceByOp[$opId]
    }

    $methodsOas = $oasForOp | Select-Object -ExpandProperty Method     -Unique
    $pathsOas   = $oasForOp | Select-Object -ExpandProperty Path       -Unique
    $services   = $oasForOp | Select-Object -ExpandProperty ServiceTag -Unique
    $hubs       = $oasForOp | Select-Object -ExpandProperty Hub        -Unique
    $sourcesOas = $oasForOp | Select-Object -ExpandProperty SourceFile -Unique

    $screensForOp  = $traceForOp | Where-Object { $_.ScreenId } | Select-Object -ExpandProperty ScreenId -Unique
    $surfacesForOp = $traceForOp | Where-Object { $_.Surface }  | Select-Object -ExpandProperty Surface  -Unique
    $sourcesTrace  = $traceForOp | Select-Object -ExpandProperty SourceFile -Unique

    $opsCoverageRows.Add([pscustomobject]@{
        OperationId      = $opId
        InOpenAPI        = $inOas
        InTrace          = $inTrace
        MethodsOpenAPI   = ($methodsOas -join ';')
        PathsOpenAPI     = ($pathsOas   -join ';')
        Services         = ($services   -join ';')
        Hubs             = ($hubs       -join ';')
        OAS_Sources      = ($sourcesOas -join ';')
        Trace_Sources    = ($sourcesTrace -join ';')
        ScreensCount     = $screensForOp.Count
        Screens          = ($screensForOp  -join ';')
        Surfaces         = ($surfacesForOp -join ';')
    })
}

$screensUnion = @()
$screensUnion += $screenIdsFromCat
$screensUnion += $traceScreens
$screensUnion  = $screensUnion | Where-Object { $_ } | Sort-Object -Unique

Write-Host "Distinct screens (union Catalog + Trace): $($screensUnion.Count)"

$traceByScreen = @{}
foreach ($row in $traceAll | Where-Object { $_.ScreenId }) {
    $sid = $row.ScreenId
    if (-not $traceByScreen.ContainsKey($sid)) {
        $traceByScreen[$sid] = New-Object System.Collections.Generic.List[object]
    }
    $traceByScreen[$sid].Add($row)
}

$catByScreen = @{}
foreach ($row in $screensAll | Where-Object { $_.ScreenId }) {
    $sid = $row.ScreenId
    if (-not $catByScreen.ContainsKey($sid)) {
        $catByScreen[$sid] = New-Object System.Collections.Generic.List[object]
    }
    $catByScreen[$sid].Add($row)
}

$screensCoverageRows = New-Object System.Collections.Generic.List[object]

foreach ($sid in $screensUnion) {
    $inCat   = $screenIdsFromCat -contains $sid
    $inTrace = $traceScreens     -contains $sid

    $catRows   = @()
    $traceRows = @()

    if ($catByScreen.ContainsKey($sid))   { $catRows   = $catByScreen[$sid] }
    if ($traceByScreen.ContainsKey($sid)) { $traceRows = $traceByScreen[$sid] }

    $surfacesCat   = $catRows   | Where-Object { $_.SurfaceId } | Select-Object -ExpandProperty SurfaceId -Unique
    $surfacesTrace = $traceRows | Where-Object { $_.Surface }   | Select-Object -ExpandProperty Surface  -Unique

    $opsForScreen  = $traceRows | Where-Object { $_.OperationId } | Select-Object -ExpandProperty OperationId -Unique
    $sourcesCat    = $catRows   | Select-Object -ExpandProperty SourceFile -Unique
    $sourcesTrace  = $traceRows | Select-Object -ExpandProperty SourceFile -Unique

    $screensCoverageRows.Add([pscustomobject]@{
        ScreenId          = $sid
        InCatalog         = $inCat
        InTrace           = $inTrace
        SurfacesCatalog   = ($surfacesCat   -join ';')
        SurfacesTrace     = ($surfacesTrace -join ';')
        OperationsCount   = $opsForScreen.Count
        Operations        = ($opsForScreen  -join ';')
        CatalogSources    = ($sourcesCat    -join ';')
        TraceSources      = ($sourcesTrace  -join ';')
    })
}

$surfacesUnion = @()
$surfacesUnion += $surfaceIdsFromCat
$surfacesUnion += $traceSurfaces
$surfacesUnion  = $surfacesUnion | Where-Object { $_ } | Sort-Object -Unique

Write-Host "Distinct surfaces (union Catalog + Trace): $($surfacesUnion.Count)"

$surfacesCoverageRows = New-Object System.Collections.Generic.List[object]

foreach ($surf in $surfacesUnion) {
    $inCat   = $surfaceIdsFromCat -contains $surf
    $inTrace = $traceSurfaces     -contains $surf

    $screensCatSurf   = $screensAll | Where-Object { $_.SurfaceId -eq $surf } | Select-Object -ExpandProperty ScreenId -Unique
    $screensTraceSurf = $traceAll   | Where-Object { $_.Surface   -eq $surf } | Select-Object -ExpandProperty ScreenId -Unique

    $surfacesCoverageRows.Add([pscustomobject]@{
        SurfaceId           = $surf
        InCatalog           = $inCat
        InTrace             = $inTrace
        ScreensCatalog      = ($screensCatSurf   -join ';')
        ScreensTrace        = ($screensTraceSurf -join ';')
        ScreensCatalogCount = $screensCatSurf.Count
        ScreensTraceCount   = $screensTraceSurf.Count
    })
}

# ------------------------------------------------------------
# STEP 8: Write Master & reports (+ Inventory)
# ------------------------------------------------------------
Write-Section "[STEP 8] Write Master & reports"

$reportsRoot = Join-Path $RepoRoot "reports"
if (-not (Test-Path $reportsRoot)) {
    New-Item -ItemType Directory -Path $reportsRoot | Out-Null
}

$subDir = Join-Path $reportsRoot "ops-full"
if (-not (Test-Path $subDir)) {
    New-Item -ItemType Directory -Path $subDir | Out-Null
}

$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$sessionId = "OPS_FULL_$timestamp"

$masterOasCsv         = Join-Path $subDir "MASTER_OAS_OPERATIONS_$sessionId.csv"
$masterTraceCsv       = Join-Path $subDir "MASTER_TRACEABILITY_UNION_$sessionId.csv"
$masterScreensCsv     = Join-Path $subDir "MASTER_SCREENS_CATALOG_UNION_$sessionId.csv"
$runtimeVarsCsv       = Join-Path $subDir "MASTER_RUNTIME_VARS_KEYS_$sessionId.csv"
$opsCoverageCsv       = Join-Path $subDir "OPS_COVERAGE_MATRIX_$sessionId.csv"
$screensCoverageCsv   = Join-Path $subDir "SCREENS_COVERAGE_MATRIX_$sessionId.csv"
$surfacesCoverageCsv  = Join-Path $subDir "SURFACES_COVERAGE_MATRIX_$sessionId.csv"
$opsExceptionsCsv     = Join-Path $subDir "OPS_EXCEPTIONS_$sessionId.csv"
$screensExceptionsCsv = Join-Path $subDir "SCREENS_EXCEPTIONS_$sessionId.csv"

# Inventory files
$oasInventoryCsv        = Join-Path $subDir "INVENTORY_OAS_FILES_$sessionId.csv"
$traceCsvInventoryCsv   = Join-Path $subDir "INVENTORY_TRACE_CSV_FILES_$sessionId.csv"
$traceJsonInventoryCsv  = Join-Path $subDir "INVENTORY_TRACE_JSON_FILES_$sessionId.csv"
$screensInventoryCsv    = Join-Path $subDir "INVENTORY_SCREENS_CATALOG_FILES_$sessionId.csv"
$runtimeInventoryCsv    = Join-Path $subDir "INVENTORY_RUNTIME_VARS_FILES_$sessionId.csv"

$oasOps       | Export-Csv -Path $masterOasCsv     -NoTypeInformation -Encoding UTF8
$traceAll     | Export-Csv -Path $masterTraceCsv   -NoTypeInformation -Encoding UTF8
$screensAll   | Export-Csv -Path $masterScreensCsv -NoTypeInformation -Encoding UTF8
$runtimeKeys  | ForEach-Object { [pscustomobject]@{ key = $_ } } |
               Export-Csv -Path $runtimeVarsCsv   -NoTypeInformation -Encoding UTF8

$opsCoverageRows      | Export-Csv -Path $opsCoverageCsv      -NoTypeInformation -Encoding UTF8
$screensCoverageRows  | Export-Csv -Path $screensCoverageCsv  -NoTypeInformation -Encoding UTF8
$surfacesCoverageRows | Export-Csv -Path $surfacesCoverageCsv -NoTypeInformation -Encoding UTF8

$opsExceptions = $opsCoverageRows | Where-Object { -not ($_.InOpenAPI -and $_.InTrace) }
$opsExceptions | Export-Csv -Path $opsExceptionsCsv -NoTypeInformation -Encoding UTF8

$screensExceptions = $screensCoverageRows | Where-Object { -not ($_.InCatalog -and $_.InTrace) }
$screensExceptions | Export-Csv -Path $screensExceptionsCsv -NoTypeInformation -Encoding UTF8

# Inventory exports
$oasInventory       | Export-Csv -Path $oasInventoryCsv       -NoTypeInformation -Encoding UTF8
$traceCsvInventory  | Export-Csv -Path $traceCsvInventoryCsv  -NoTypeInformation -Encoding UTF8
$traceJsonInventory | Export-Csv -Path $traceJsonInventoryCsv -NoTypeInformation -Encoding UTF8
$screensInventory   | Export-Csv -Path $screensInventoryCsv   -NoTypeInformation -Encoding UTF8
$runtimeInventory   | Export-Csv -Path $runtimeInventoryCsv   -NoTypeInformation -Encoding UTF8

Write-Host "Saved reports under: $subDir"
Write-Host "  $(Split-Path $masterOasCsv        -Leaf)"
Write-Host "  $(Split-Path $masterTraceCsv      -Leaf)"
Write-Host "  $(Split-Path $masterScreensCsv    -Leaf)"
Write-Host "  $(Split-Path $runtimeVarsCsv      -Leaf)"
Write-Host "  $(Split-Path $opsCoverageCsv      -Leaf)"
Write-Host "  $(Split-Path $screensCoverageCsv  -Leaf)"
Write-Host "  $(Split-Path $surfacesCoverageCsv -Leaf)"
Write-Host "  $(Split-Path $opsExceptionsCsv    -Leaf)"
Write-Host "  $(Split-Path $screensExceptionsCsv-Leaf)"
Write-Host "  $(Split-Path $oasInventoryCsv     -Leaf)"
Write-Host "  $(Split-Path $traceCsvInventoryCsv-Leaf)"
Write-Host "  $(Split-Path $traceJsonInventoryCsv-Leaf)"
Write-Host "  $(Split-Path $screensInventoryCsv -Leaf)"
Write-Host "  $(Split-Path $runtimeInventoryCsv -Leaf)"

# ------------------------------------------------------------
# STEP 9: Guard evaluation
# ------------------------------------------------------------
Write-Section "[STEP 9] Guard evaluation"

if ($Mode -eq 'guard') {
    $opsOnlyInOas     = $opsCoverageRows       | Where-Object { $_.InOpenAPI -and -not $_.InTrace }
    $opsOnlyInTrace   = $opsCoverageRows       | Where-Object { $_.InTrace   -and -not $_.InOpenAPI }
    $screensOnlyCat   = $screensCoverageRows   | Where-Object { $_.InCatalog -and -not $_.InTrace }
    $screensOnlyTrace = $screensCoverageRows   | Where-Object { $_.InTrace   -and -not $_.InCatalog }

    $issues = 0

    if ($opsOnlyInOas.Count -gt 0) {
        Write-Warning "Operations only in OpenAPI: $($opsOnlyInOas.Count). See OPS_EXCEPTIONS file."
        $issues++
    }
    if ($opsOnlyInTrace.Count -gt 0) {
        Write-Warning "Operations only in Trace: $($opsOnlyInTrace.Count). See OPS_EXCEPTIONS file."
        $issues++
    }
    if ($screensOnlyCat.Count -gt 0) {
        Write-Warning "Screens only in Catalog: $($screensOnlyCat.Count). See SCREENS_EXCEPTIONS file."
        $issues++
    }
    if ($screensOnlyTrace.Count -gt 0) {
        Write-Warning "Screens only in Trace: $($screensOnlyTrace.Count). See SCREENS_EXCEPTIONS file."
        $issues++
    }

    if ($issues -gt 0) {
        Write-Error "FULL OPS COVERAGE GUARD FAILED - there are mismatches. Fix and rerun."
        exit 1
    } else {
        Write-Host "FULL OPS COVERAGE GUARD PASSED - no mismatches between OpenAPI, Trace, and Catalog."
        exit 0
    }
} else {
    Write-Host "Mode = scan. Guard not enforced (ExitCode 0)."
    exit 0
}
