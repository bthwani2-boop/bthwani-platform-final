# سكريبت تصنيف UNKNOWN operations في missing_oas_operations.csv

$csvPath = "missing_oas_operations.csv"
$tempPath = "missing_oas_operations_temp.csv"

# قراءة الملف
$operations = Import-Csv $csvPath

# تصنيف العمليات
foreach ($op in $operations) {
    if ($op.ServiceTag -eq "UNKNOWN") {
        $path = $op.Path

        # تصنيف حسب المسار
        if ($path -match "^/wallet/") {
            $op.ServiceTag = "WLT"
            $op.OperationId = $op.OperationId -replace "^unknown_", "wlt_"
        }
        elseif ($path -match "^/api/wlt/") {
            $op.ServiceTag = "WLT"
            $op.OperationId = $op.OperationId -replace "^unknown_", "wlt_"
        }
        elseif ($path -match "^/api/amn/") {
            $op.ServiceTag = "AMN"
            $op.OperationId = $op.OperationId -replace "^unknown_", "amn_"
        }
        elseif ($path -match "^/api/dsh/") {
            $op.ServiceTag = "DSH"
            $op.OperationId = $op.OperationId -replace "^unknown_", "dsh_"
        }
        elseif ($path -match "^/api/fin/") {
            $op.ServiceTag = "FIN"
            $op.OperationId = $op.OperationId -replace "^unknown_", "fin_"
        }
        elseif ($path -match "^/api/hr/") {
            $op.ServiceTag = "HR"
            $op.OperationId = $op.OperationId -replace "^unknown_", "hr_"
        }
        elseif ($path -match "^/api/mkt/") {
            $op.ServiceTag = "MKT"
            $op.OperationId = $op.OperationId -replace "^unknown_", "mkt_"
        }
        elseif ($path -match "^/crm/") {
            $op.ServiceTag = "CRM"
            $op.OperationId = $op.OperationId -replace "^unknown_", "crm_"
        }
        elseif ($path -match "^/api/bi/") {
            $op.ServiceTag = "BI"
            $op.OperationId = $op.OperationId -replace "^unknown_", "bi_"
        }
        elseif ($path -match "^/api/fleet/") {
            $op.ServiceTag = "FLEET"
            $op.OperationId = $op.OperationId -replace "^unknown_", "fleet_"
        }
        elseif ($path -match "^/api/ssot/") {
            $op.ServiceTag = "CONTROLPLANE"
            $op.OperationId = $op.OperationId -replace "^unknown_", "cp_"
        }
        elseif ($path -match "^/subscriptions/") {
            $op.ServiceTag = "SUBSCRIPTIONS"
            $op.OperationId = $op.OperationId -replace "^unknown_", "subs_"
        }
        elseif ($path -match "^/api/ops/") {
            $op.ServiceTag = "OPS"
            $op.OperationId = $op.OperationId -replace "^unknown_", "ops_"
        }
        elseif ($path -match "^/api/health") {
            $op.ServiceTag = "CONTROLPLANE"
            $op.OperationId = $op.OperationId -replace "^unknown_", "cp_"
        }
        elseif ($path -match "^/dash/") {
            $op.ServiceTag = "CONTROLPLANE"
            $op.OperationId = $op.OperationId -replace "^unknown_", "dash_"
        }
        elseif ($path -match "^/admin/") {
            $op.ServiceTag = "CONTROLPLANE"
            $op.OperationId = $op.OperationId -replace "^unknown_", "admin_"
        }
        elseif ($path -match "^/api/snd/") {
            $op.ServiceTag = "SND"
            $op.OperationId = $op.OperationId -replace "^unknown_", "snd_"
        }
        elseif ($path -match "^/api/mrf/") {
            $op.ServiceTag = "MRF"
            $op.OperationId = $op.OperationId -replace "^unknown_", "mrf_"
        }
        elseif ($path -match "^/api/esf/") {
            $op.ServiceTag = "ESF"
            $op.OperationId = $op.OperationId -replace "^unknown_", "esf_"
        }
        elseif ($path -match "^/api/kwd/") {
            $op.ServiceTag = "KWD"
            $op.OperationId = $op.OperationId -replace "^unknown_", "kwd_"
        }
        elseif ($path -match "^/api/arb/") {
            $op.ServiceTag = "ARB"
            $op.OperationId = $op.OperationId -replace "^unknown_", "arb_"
        }
        elseif ($path -match "^/api/knz/") {
            $op.ServiceTag = "KNZ"
            $op.OperationId = $op.OperationId -replace "^unknown_", "knz_"
        }
        elseif ($path -match "^/knz/") {
            $op.ServiceTag = "KNZ"
            $op.OperationId = $op.OperationId -replace "^unknown_", "knz_"
        }
        elseif ($path -match "^/api/kawader/") {
            $op.ServiceTag = "KWD"
            $op.OperationId = $op.OperationId -replace "^unknown_", "kwd_"
        }
        elseif ($path -match "^/api/esf/") {
            $op.ServiceTag = "ESF"
            $op.OperationId = $op.OperationId -replace "^unknown_", "esf_"
        }
        elseif ($path -match "^/esf/") {
            $op.ServiceTag = "ESF"
            $op.OperationId = $op.OperationId -replace "^unknown_", "esf_"
        }
        elseif ($path -match "^/api/fin/") {
            $op.ServiceTag = "FIN"
            $op.OperationId = $op.OperationId -replace "^unknown_", "fin_"
        }
        elseif ($path -match "^/fin/") {
            $op.ServiceTag = "FIN"
            $op.OperationId = $op.OperationId -replace "^unknown_", "fin_"
        }
        elseif ($path -match "^/api/notification/") {
            $op.ServiceTag = "CONTROLPLANE"
            $op.OperationId = $op.OperationId -replace "^unknown_", "cp_"
        }
        elseif ($path -match "^/api/analytics/") {
            $op.ServiceTag = "CONTROLPLANE"
            $op.OperationId = $op.OperationId -replace "^unknown_", "analytics_"
        }
        elseif ($path -match "^/api/admin/") {
            $op.ServiceTag = "CONTROLPLANE"
            $op.OperationId = $op.OperationId -replace "^unknown_", "admin_"
        }
        elseif ($path -match "^/api/support/") {
            $op.ServiceTag = "CONTROLPLANE"
            $op.OperationId = $op.OperationId -replace "^unknown_", "support_"
        }
        elseif ($path -match "^/dsh/") {
            $op.ServiceTag = "DSH"
            $op.OperationId = $op.OperationId -replace "^unknown_", "dsh_"
        }
        elseif ($path -match "^/dls/") {
            $op.ServiceTag = "DSH"
            $op.OperationId = $op.OperationId -replace "^unknown_", "dsh_"
        }
        elseif ($path -match "^/api/dls/") {
            $op.ServiceTag = "DSH"
            $op.OperationId = $op.OperationId -replace "^unknown_", "dsh_"
        }
        elseif ($path -match "^/monitoring/") {
            $op.ServiceTag = "CONTROLPLANE"
            $op.OperationId = $op.OperationId -replace "^unknown_", "cp_monitoring_"
        }
        elseif ($path -match "^/api/control-plane/") {
            $op.ServiceTag = "CONTROLPLANE"
            $op.OperationId = $op.OperationId -replace "^unknown_", "cp_"
        }
        elseif ($path -match "^/assets/") {
            $op.ServiceTag = "ASSETS"
            $op.OperationId = $op.OperationId -replace "^unknown_", "assets_"
        }
        # إضافة تصنيفات أخرى حسب الحاجة
    }
}

# حفظ الملف المحدث
$operations | Export-Csv $tempPath -NoTypeInformation -Encoding UTF8

# استبدال الملف الأصلي
Remove-Item $csvPath
Rename-Item $tempPath $csvPath

Write-Host "تم تصنيف UNKNOWN operations بنجاح"
Write-Host "عدد العمليات المصنفة: $($operations | Where-Object { $_.ServiceTag -ne 'UNKNOWN' } | Measure-Object | Select-Object -ExpandProperty Count)"
Write-Host "العمليات المتبقية UNKNOWN: $($operations | Where-Object { $_.ServiceTag -eq 'UNKNOWN' } | Measure-Object | Select-Object -ExpandProperty Count)"
