param(
    [ValidateSet("Preview","Apply")]
    [string]$Mode = "Preview",

    # مسار ملف Master_OpenAPI.yaml  عدّله إذا كان مختلفًا في المستودع
    [string]$OpenApiPath = "openapi/Master_OpenAPI.yaml",

    # مجلد لوحات التتبع
    [string]$DashboardsDir = "dashboards"
)

Write-Host "============================================================"
Write-Host "  BThwani - Fix generic_api_call in HUB_DASH_*_TRACEABILITY"
Write-Host "  Mode        : $Mode"
Write-Host "  RepoRoot    : $(Get-Location)"
Write-Host "  OpenAPI     : $OpenApiPath"
Write-Host "  Dashboards  : $DashboardsDir"
Write-Host "  Time        : $(Get-Date)"
Write-Host "============================================================"

if (-not (Test-Path $OpenApiPath)) {
    Write-Error "OpenAPI file not found at '$OpenApiPath'. عدّل المسار ثم أعد التشغيل."
    exit 1
}

if (-not (Test-Path $DashboardsDir)) {
    Write-Error "Dashboards directory not found at '$DashboardsDir'."
    exit 1
}

# تحميل Master_OpenAPI.yaml كسطور نصية
$yamlLines = Get-Content -Path $OpenApiPath

function Get-OperationIdFromOpenApi {
    param(
        [string]$Path,
        [string]$Method
    )

    $methodLC = $Method.ToLower()
    $pathEscaped = [regex]::Escape($Path)
    $pathPattern = "^\s*$pathEscaped\s*:"

    $match = $yamlLines | Select-String -Pattern $pathPattern | Select-Object -First 1
    if (-not $match) {
        return $null
    }

    $startIndex = $match.LineNumber - 1
    $totalLines = $yamlLines.Length

    for ($i = $startIndex + 1; $i -lt $totalLines; $i++) {
        $line = $yamlLines[$i]

        # إذا وصلنا لمسار جديد في الـ paths نوقف
        if ($line -match "^\s*/") {
            break
        }

        # الدخول في بلوك الـ method (get/post/...)
        if ($line -match "^\s*$methodLC\s*:") {
            for ($j = $i + 1; $j -lt $totalLines; $j++) {
                $l2 = $yamlLines[$j]

                # إذا وصلنا لمثود جديد داخل نفس المسار نوقف
                if ($l2 -match "^\s*(get|post|put|patch|delete|options|head|trace)\s*:") {
                    break
                }

                if ($l2 -match "^\s*operationId\s*:\s*(.+)$") {
                    $opId = $matches[1].Trim()
                    return $opId
                }
            }
            break
        }
    }

    return $null
}

# اختيار كل ملفات HUB_DASH_*TRACEABILITY*.csv
$traceFiles = Get-ChildItem -Path $DashboardsDir -Filter "HUB_DASH_*TRACEABILITY*.csv" -File

if (-not $traceFiles) {
    Write-Warning "لم يتم العثور على أي ملفات HUB_DASH_*TRACEABILITY*.csv في $DashboardsDir."
    exit 0
}

$totalFiles = 0
$totalGeneric = 0
$totalPatched = 0

foreach ($file in $traceFiles) {
    $totalFiles++
    Write-Host "------------------------------------------------------------"
    Write-Host "[FILE] $($file.FullName)"
    Write-Host "------------------------------------------------------------"

    $rows = Import-Csv -Path $file.FullName

    $genericRows = $rows | Where-Object { $_.operation_id -eq "generic_api_call" }
    $countGeneric = $genericRows.Count

    if ($countGeneric -eq 0) {
        Write-Host "No generic_api_call rows found in this file." -ForegroundColor DarkGray
        continue
    }

    Write-Host "Found $countGeneric row(s) with operation_id = generic_api_call."

    $patchedInFile = 0

    foreach ($row in $rows) {
        if ($row.operation_id -ne "generic_api_call") {
            continue
        }

        $path = $row.path
        $method = $row.method

        # تجاهل المسارات التي ليست جزءًا من الـ OpenAPI عمداً (مثلاً ملفات داخلية)
        if ($path -like "*/RUNTIME_VARS_CATALOG.csv") {
            Write-Host " [SKIP] $path [$method]  ملف داخلي (runtime vars CSV) يبقى UI-only."
            continue
        }

        $opId = Get-OperationIdFromOpenApi -Path $path -Method $method

        if ($null -ne $opId -and $opId -ne "") {
            Write-Host " [MAP] $path [$method]  $opId"

            if ($Mode -eq "Apply") {
                $row.operation_id = $opId
            }

            $patchedInFile++
            $totalPatched++
        }
        else {
            Write-Warning " [MISS] لا يوجد operationId مطابق في OpenAPI لـ $path [$method]. يبقى generic_api_call."
        }
    }

    $totalGeneric += $countGeneric

    if ($Mode -eq "Apply" -and $patchedInFile -gt 0) {
        $backupPath = "$($file.FullName).bak_$(Get-Date -Format 'yyyyMMdd-HHmmss')"
        Copy-Item -Path $file.FullName -Destination $backupPath

        $rows | Export-Csv -Path $file.FullName -NoTypeInformation -Encoding UTF8

        Write-Host "Saved changes. Patched $patchedInFile row(s). Backup: $backupPath"
    }
    else {
        Write-Host "Patched (simulated): $patchedInFile row(s) in this file."
    }
}

Write-Host "============================================================"
Write-Host "  Summary"
Write-Host "  Files scanned       : $totalFiles"
Write-Host "  generic_api_call    : $totalGeneric"
Write-Host "  Patched (non-sim)   : $totalPatched"
Write-Host "  Mode                : $Mode"
Write-Host "============================================================"
