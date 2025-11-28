# سكريبت إضافة العمليات من ops_traces_not_in_universe.csv إلى Master_OPERATIONS_UNIVERSE.csv

$tracesFile = "reports/ops_traces_not_in_universe.csv"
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

# قراءة العمليات من traces
$tracesOps = Import-Csv $tracesFile | Where-Object { $_.path -and $_.operation_id }

$newOperations = @()

foreach ($op in $tracesOps) {
    $method = $op.method
    $path = $op.path
    $operationId = $op.operation_id
    $surfaceId = $op.surface_id

    # تحديد service_code من surface_id أو path
    $serviceCode = "UNKNOWN"
    if ($surfaceId -match "app-captain|captain") {
        $serviceCode = "AMN"
    } elseif ($surfaceId -match "app-partner|partner") {
        $serviceCode = "KNZ"
    } elseif ($surfaceId -match "app-field|field") {
        $serviceCode = "CONTROLPLANE"
    } elseif ($surfaceId -match "app-user|user") {
        $serviceCode = "USER"
    } elseif ($path -match "/dsh/") {
        $serviceCode = "DSH"
    } elseif ($path -match "/wlt/") {
        $serviceCode = "WLT"
    } elseif ($path -match "/api/auth") {
        $serviceCode = "CONTROLPLANE"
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
        "source_file" = "`"traces_import`""
        "is_from_openapi" = "`"false`""
        "is_from_code" = "`"false`""
        "is_from_ui" = "`"true`""
        "extracted_at" = "`"$(Get-Date -Format 'yyyy-MM-ddTHH:mm:ss.fffffff')`""
        "consolidated_at" = "`"$(Get-Date -Format 'yyyy-MM-ddTHH:mm:ss.fffffff')`""
        "priority_score" = "`"85`""
        "duplicate_group" = "`"`""
        "conflict_resolved" = "`"false`""
        "category" = "`"user_interface`""
        "complexity_score" = "`"3`""
        "service_domain" = "`"$serviceCode`""
    }

    $newOperations += $newRow

    # إضافة حد أقصى للمعالجة (معالجة دفعات)
    # if ($newOperations.Count -ge 1000) {
    #     break
    # }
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
    Move-Item $tempPath $universePath -Force

    Write-Host "Added $($newOperations.Count) new operations from traces to universe"
} else {
    Write-Host "No new operations to add from traces"
}
