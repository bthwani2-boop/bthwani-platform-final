param(
    [string]$RepoRoot = ""
)

$ErrorActionPreference = "Stop"

if (-not $RepoRoot -or $RepoRoot.Trim() -eq "") {
    $RepoRoot = (Get-Location).ProviderPath
}

Write-Host "============================================================"
Write-Host "BThwani - MASTER UNIVERSE DEEP CHECK"
Write-Host ("RepoRoot: {0}" -f $RepoRoot)
Write-Host ("Time    : {0}" -f (Get-Date))
Write-Host "============================================================"

# 0) Paths
$masterDir      = Join-Path $RepoRoot "registry/master"
$opsFile        = Join-Path $masterDir "Master_OPERATIONS_UNIVERSE_normalized.csv"
$screensFile    = Join-Path $masterDir "Master_SCREENS_CATALOG.csv"
$traceFile      = Join-Path $masterDir "Master_TRACEABILITY.csv"
$varsFile       = Join-Path $masterDir "RUNTIME_VARS_CATALOG.csv"
$openapiFile    = Join-Path $RepoRoot "contracts/Master_OpenAPI.yaml"

# ============================================================
# 1) Verify existence of master files
# ============================================================
function Check-File {
    param($path)
    if (-not (Test-Path $path)) {
        Write-Host ("[X] MISSING: {0}" -f $path) -ForegroundColor Red
        return $false
    } else {
        Write-Host ("OK - Found: {0}" -f $path) -ForegroundColor Green
        return $true
    }
}

$allOk = $true
$allOk = $allOk -and (Check-File $opsFile)
$allOk = $allOk -and (Check-File $screensFile)
$allOk = $allOk -and (Check-File $traceFile)
$allOk = $allOk -and (Check-File $varsFile)
$allOk = $allOk -and (Check-File $openapiFile)

if (-not $allOk) {
    Write-Host "FATAL - Missing master files, cannot continue." -ForegroundColor Red
    exit 1
}

# ============================================================
# 2) Load CSV files
# ============================================================
Write-Host ""
Write-Host "Loading CSV data..."

$ops     = Import-Csv $opsFile
$screens = Import-Csv $screensFile
$trace   = Import-Csv $traceFile
$vars    = Import-Csv $varsFile

Write-Host ("Operations rows : {0}" -f $ops.Count)
Write-Host ("Screens rows    : {0}" -f $screens.Count)
Write-Host ("Trace rows      : {0}" -f $trace.Count)
Write-Host ("Vars rows       : {0}" -f $vars.Count)

# ============================================================
# 3) Check for duplicates in Master_OPERATIONS
# ============================================================
Write-Host ""
Write-Host "Step 1 - Checking Master_OPERATIONS duplicates..."

$dupOps = $ops | Group-Object operation_key | Where-Object { $_.Count -gt 1 }

if ($dupOps -and $dupOps.Count -gt 0) {
    Write-Host "WARNING - Duplicated operation_key entries found:" -ForegroundColor Red
    foreach ($g in $dupOps) {
        Write-Host (" - {0} (count={1})" -f $g.Name, $g.Count)
    }
} else {
    Write-Host "OK - No duplicates in operation_key." -ForegroundColor Green
}

# ============================================================
# 4) Check for duplicates in Master_SCREENS_CATALOG
# ============================================================
Write-Host ""
Write-Host "Step 2 - Checking Master_SCREENS duplicates..."

$dupScreens = $screens | Group-Object screen_id | Where-Object { $_.Count -gt 1 }

if ($dupScreens -and $dupScreens.Count -gt 0) {
    Write-Host "WARNING - Duplicated screen_id entries found:" -ForegroundColor Red
    foreach ($g in $dupScreens) {
        Write-Host (" - {0} (count={1})" -f $g.Name, $g.Count)
    }
} else {
    Write-Host "OK - No duplicates in screen_id." -ForegroundColor Green
}

# ============================================================
# 5) Check for missing traceability links
# ============================================================
Write-Host ""
Write-Host "Step 3 - Checking Traceability coverage..."

$opsKeys      = $ops.operation_key
$traceOpsKeys = $trace.operation_key

$missingFromTrace = $opsKeys | Where-Object { $_ -and ($_ -notin $traceOpsKeys) }

if ($missingFromTrace -and $missingFromTrace.Count -gt 0) {
    Write-Host "WARNING - Operations missing from TRACEABILITY:" -ForegroundColor Yellow
    foreach ($opKey in $missingFromTrace) {
        Write-Host (" - {0}" -f $opKey)
    }
} else {
    Write-Host "OK - All operations appear in TRACEABILITY." -ForegroundColor Green
}

# ============================================================
# 6) Check that each trace links to a valid screen_id
# ============================================================
Write-Host ""
Write-Host "Step 4 - Checking that every trace screen_id exists..."

$validScreens = $screens.screen_id
$invalidTrace = $trace | Where-Object { $_.screen_id -and ($_.screen_id -notin $validScreens) }

if ($invalidTrace -and $invalidTrace.Count -gt 0) {
    Write-Host "WARNING - TRACEABILITY contains invalid screen_id entries:" -ForegroundColor Yellow
    foreach ($row in $invalidTrace) {
        Write-Host (" - operation={0}  screen_id={1}" -f $row.operation_key, $row.screen_id)
    }
} else {
    Write-Host "OK - All traced screen_id values exist in Master_SCREENS." -ForegroundColor Green
}

# ============================================================
# 7) Check OpenAPI parity with Master_OPERATIONS
# ============================================================
Write-Host ""
Write-Host "Step 5 - Checking OpenAPI parity (paths vs operations)..."

$openapiRaw = Get-Content $openapiFile -Raw

$operationIds = Select-String -InputObject $openapiRaw -Pattern "operationId:\s*(.+)" | ForEach-Object {
    $_.Matches[0].Groups[1].Value.Trim()
}

$missingInOpenAPI = $ops.operation_key | Where-Object { $_ -and ($_ -notin $operationIds) }

if ($missingInOpenAPI -and $missingInOpenAPI.Count -gt 0) {
    Write-Host "WARNING - Operations NOT FOUND in OpenAPI:" -ForegroundColor Red
    foreach ($opKey in $missingInOpenAPI) {
        Write-Host (" - {0}" -f $opKey)
    }
} else {
    Write-Host "OK - All operations are present in OpenAPI (by operationId)." -ForegroundColor Green
}

# ============================================================
# 8) Check files inside apps/, web/, services/
# ============================================================
Write-Host ""
Write-Host "Step 6 - Scanning live code for operation_key usage..."

$codeDirs = @(
    Join-Path $RepoRoot "apps",
    Join-Path $RepoRoot "web",
    Join-Path $RepoRoot "services"
)

$codeMatches = @{}

foreach ($dir in $codeDirs) {
    if (Test-Path $dir) {
        Write-Host (" - Scanning: {0}" -f $dir)
        $files = Get-ChildItem -Recurse -Path $dir -Include *.ts, *.tsx, *.js, *.jsx -File
        foreach ($file in $files) {
            $content = Get-Content $file.FullName -Raw
            foreach ($op in $ops.operation_key) {
                if (-not $op) { continue }
                if ($content -match [regex]::Escape($op)) {
                    if (-not $codeMatches.ContainsKey($op)) {
                        $codeMatches[$op] = New-Object System.Collections.Generic.List[string]
                    }
                    $codeMatches[$op].Add($file.FullName)
                }
            }
        }
    }
}

$opsInCode = $codeMatches.Keys
$opsMissingInCode = $ops.operation_key | Where-Object { $_ -and ($_ -notin $opsInCode) }

if ($opsMissingInCode -and $opsMissingInCode.Count -gt 0) {
    Write-Host "WARNING - Operations NOT USED ANYWHERE in the code:" -ForegroundColor Yellow
    foreach ($opKey in $opsMissingInCode) {
        Write-Host (" - {0}" -f $opKey)
    }
} else {
    Write-Host "OK - All operations appear somewhere in code." -ForegroundColor Green
}

Write-Host ""
Write-Host "==================== SUMMARY ===================="
Write-Host "Deep Check Completed."
Write-Host "==================================================" -ForegroundColor Cyan
