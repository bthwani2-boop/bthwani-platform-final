Param(
    [string]$ServiceCode = "DSH",
    [string]$Bucket      = "B_UI_ONLY_NO_OAS"
)

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $repoRoot

Write-Host "============================================================"
Write-Host "  BThwani - Build OPS GAPS Wave1 from Bucket"
Write-Host "  RepoRoot    : $repoRoot"
Write-Host ("  Time        : {0}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"))
Write-Host ("  ServiceCode : {0}" -f $ServiceCode)
Write-Host ("  Bucket      : {0}" -f $Bucket)
Write-Host "============================================================"

$bucketDir = Join-Path $repoRoot "reports\ops-full"

if (-not (Test-Path $bucketDir)) {
    Write-Host "[ERROR] Bucket dir not found: $bucketDir" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [STEP 1] Locate latest auto bucket file"
Write-Host "------------------------------------------------------------"

$bucketFile = Get-ChildItem -Path $bucketDir -Filter "OPS_EXCEPTIONS_BUCKETED_OPS_FULL_auto_from_only_in_trace.csv" -ErrorAction SilentlyContinue |
    Sort-Object LastWriteTime -Descending |
    Select-Object -First 1

if (-not $bucketFile) {
    Write-Host "[ERROR] OPS_EXCEPTIONS_BUCKETED_OPS_FULL_auto_from_only_in_trace.csv not found in: $bucketDir" -ForegroundColor Red
    exit 1
}

Write-Host (" [INFO] Using bucket file: {0}" -f $bucketFile.FullName)

Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [STEP 2] Load bucket and filter by ServiceCode+Bucket"
Write-Host "------------------------------------------------------------"

$bucketData = Import-Csv -Path $bucketFile.FullName
if (-not $bucketData -or $bucketData.Count -eq 0) {
    Write-Host "[ERROR] Bucket file has no rows." -ForegroundColor Red
    exit 1
}

$cols = $bucketData[0].PSObject.Properties.Name
Write-Host (" [INFO] Bucket columns: {0}" -f ($cols -join ", "))

if (-not ($cols -contains "ServiceCode" -and $cols -contains "Bucket" -and $cols -contains "System" -and $cols -contains "OperationId")) {
    Write-Host "[ERROR] Bucket file does not contain expected columns (System, ServiceCode, Bucket, OperationId)." -ForegroundColor Red
    exit 1
}

$filtered = $bucketData | Where-Object {
    $_.ServiceCode -eq $ServiceCode -and $_.Bucket -eq $Bucket
}

Write-Host (" [INFO] Filtered rows for ServiceCode='{0}', Bucket='{1}': {2}" -f $ServiceCode, $Bucket, ($filtered.Count))

if (-not $filtered -or $filtered.Count -eq 0) {
    Write-Host "[WARN] No rows matched for this ServiceCode/Bucket in bucket file. Nothing to build." -ForegroundColor Yellow
    exit 0
}

Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [STEP 3] Group by System and create OPS_GAPS files"
Write-Host "------------------------------------------------------------"

function Get-SystemSafeName {
    param([string]$SystemVal)

    if (-not $SystemVal) { return "UNKNOWN_SYSTEM" }

    $safe = $SystemVal -replace "[^a-zA-Z0-9\-]", "_"
    $safe = $safe.Trim("_")
    if ([string]::IsNullOrWhiteSpace($safe)) {
        $safe = "UNKNOWN_SYSTEM"
    }
    return $safe
}

$groups = $filtered | Group-Object System

foreach ($g in $groups) {
    $systemVal = $g.Name
    $systemSafe = Get-SystemSafeName -SystemVal $systemVal

    $outName = "OPS_GAPS_{0}_{1}_{2}.csv" -f $systemSafe, $ServiceCode, $Bucket
    $outPath = Join-Path $bucketDir $outName

    Write-Host (" [INFO] Building GAPS file for System='{0}' -> {1}" -f $systemVal, $outName)

    $rows = @()
    foreach ($row in $g.Group) {
        $rows += [pscustomobject]@{
            System      = $row.System
            ServiceCode = $row.ServiceCode
            Bucket      = $row.Bucket
            OperationId = $row.OperationId
            SurfaceId   = $row.SurfaceId
            GapStatus   = "pending"
            Owner       = ""
            Priority    = "P3"
            Notes       = ""
        }
    }

    $rows | Export-Csv -Path $outPath -NoTypeInformation -Encoding UTF8
    Write-Host ("    -> Rows written: {0}" -f $rows.Count)
}

Write-Host ""
Write-Host "------------------------------------------------------------"
Write-Host " [STEP 4] Summary"
Write-Host "------------------------------------------------------------"

Get-ChildItem $bucketDir -Filter "OPS_GAPS_*_${ServiceCode}_${Bucket}.csv" |
    Sort-Object LastWriteTime -Descending |
    Select-Object LastWriteTime, Name, Length |
    Format-Table -AutoSize

Write-Host ""
Write-Host " [DONE] OPS GAPS Wave1 files generated under: $bucketDir"
Write-Host "============================================================"
