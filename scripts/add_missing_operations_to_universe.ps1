# سكريبت إضافة العمليات الناقصة من missing_oas_operations.csv إلى Master_OPERATIONS_UNIVERSE.csv

$missingOpsPath = "missing_oas_operations.csv"
$universePath = "registry/master/Master_OPERATIONS_UNIVERSE.csv"
$tempPath = "registry/master/Master_OPERATIONS_UNIVERSE_temp.csv"

# قراءة العمليات الموجودة لتجنب التكرار
$existingOps = @{}
Get-Content $universePath | Select-Object -Skip 1 | ForEach-Object {
    $cols = $_ -split ','
    if ($cols.Length -ge 1) {
        $opUid = $cols[0].Trim('"')
        $existingOps[$opUid] = $true
    }
}

# قراءة العمليات الناقصة
$missingOps = Import-Csv $missingOpsPath | Where-Object { $_.ServiceTag -ne "UNKNOWN" }

$newOperations = @()

foreach ($op in $missingOps) {
    $serviceCode = $op.ServiceTag
    $method = $op.Method
    $path = $op.Path
    $operationId = $op.OperationId

    # تحديد surface_id بناءً على المسار
    $surfaceId = "USER"  # افتراضي
    if ($path -match "/captain/|/driver/") {
        $surfaceId = "CAPTAIN"
    } elseif ($path -match "/partner/") {
        $surfaceId = "PARTNER"
    } elseif ($path -match "/admin/|/dash/") {
        $surfaceId = "ADMIN"
    } elseif ($path -match "/field/") {
        $surfaceId = "FIELD"
    }

    # توليد op_uid
    $opUid = "$serviceCode`:$method`:$path"

    # تجنب التكرار
    if ($existingOps.ContainsKey($opUid)) {
        continue
    }

    # إنشاء صف جديد
    $newRow = [PSCustomObject]@{
        "op_uid" = "`"$opUid`""
        "op_type" = "`"api`""
        "service_code" = "`"$serviceCode`""
        "http_method" = "`"$method`""
        "path_or_route" = "`"$path`""
        "surface_id" = "`"$surfaceId`""
        "dashboard_tab_id" = "`"`""
        "action_id" = "`"$operationId`""
        "source_file" = "`"missing_oas_operations_import`""
        "is_from_openapi" = "`"true`""
        "is_from_code" = "`"false`""
        "is_from_ui" = "`"false`""
        "extracted_at" = "`"$(Get-Date -Format 'yyyy-MM-ddTHH:mm:ss.fffffff')`""
        "consolidated_at" = "`"$(Get-Date -Format 'yyyy-MM-ddTHH:mm:ss.fffffff')`""
        "priority_score" = "`"80`""
        "duplicate_group" = "`"`""
        "conflict_resolved" = "`"false`""
        "category" = "`"openapi_spec`""
        "complexity_score" = "`"3`""
        "service_domain" = "`"$serviceCode`""
    }

    $newOperations += $newRow
}

# إضافة العمليات الجديدة للملف
if ($newOperations.Count -gt 0) {
    # قراءة الملف الأصلي
    $originalContent = Get-Content $universePath

    # إضافة العمليات الجديدة
    $originalContent | Set-Content $tempPath

    # تحويل العمليات الجديدة إلى CSV وإضافتها
    $newOperations | Export-Csv -Path $tempPath -NoTypeInformation -Append -Encoding UTF8

    # استبدال الملف الأصلي
    Remove-Item $universePath
    Rename-Item $tempPath $universePath

    Write-Host "Added $($newOperations.Count) new operations to universe"
} else {
    Write-Host "No new operations to add"
}
