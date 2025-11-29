# سكريبت توسيع IA_MAP.json بإضافة hubs و tabs مفقودة

$iaMapPath = "registry/ia/IA_MAP.json"
$tracesPath = "reports/traces_surface_distribution.csv"

# قراءة IA_MAP الحالي
$iaMap = Get-Content $iaMapPath | ConvertFrom-Json

# قراءة surfaces من traces
$tracesData = Import-Csv $tracesPath

# إنشاء map للـ surfaces والعمليات
$surfaceOperations = @{}
Get-Content "reports/traces_unique_ops_per_surface.csv" | Select-Object -Skip 1 | ForEach-Object {
    $cols = $_ -split ','
    if ($cols.Length -ge 4) {
        $surface = $cols[0].Trim('"')
        $operationId = $cols[2].Trim('"')
        $method = $cols[3].Trim('"')
        $path = $cols[4].Trim('"')

        if (-not $surfaceOperations.ContainsKey($surface)) {
            $surfaceOperations[$surface] = @()
        }
        $surfaceOperations[$surface] += @{
            operation_id = $operationId
            method = $method
            path = $path
        }
    }
}

# إضافة hubs جديدة للمفقود
$newHubs = @()

# HUB_ADMIN - Administration
$adminHub = @{
    hub_id = "HUB_ADMIN"
    name_ar = "Administration"
    name_en = "Administration"
    icon = "settings"
    tabs = @(
        @{
            tab_id = "TAB_ADMIN_USERS"
            name_ar = "User Management"
            name_en = "User Management"
            service = "CONTROLPLANE"
            screens = @("DASH_ADMIN_USERS", "DASH_ADMIN_USER_DETAILS")
            operations = @("admin_users_list", "admin_user_create", "admin_user_update")
        },
        @{
            tab_id = "TAB_ADMIN_METRICS"
            name_ar = "Metrics"
            name_en = "Metrics"
            service = "CONTROLPLANE"
            screens = @("DASH_ADMIN_METRICS", "DASH_ADMIN_DASHBOARD")
            operations = @("admin_metrics_get", "admin_dashboard_stats")
        }
    )
}
$newHubs += $adminHub

# HUB_HR - Human Resources
$hrHub = @{
    hub_id = "HUB_HR"
    name_ar = "Human Resources"
    name_en = "Human Resources"
    icon = "users"
    tabs = @(
        @{
            tab_id = "TAB_HR_EMPLOYEES"
            name_ar = "Employees"
            name_en = "Employees"
            service = "HR"
            screens = @("DASH_HR_EMPLOYEES", "DASH_HR_EMPLOYEE_PROFILE")
            operations = @("hr_employees_list", "hr_employee_create", "hr_employee_update")
        },
        @{
            tab_id = "TAB_HR_PAYROLL"
            name_ar = "Payroll"
            name_en = "Payroll"
            service = "HR"
            screens = @("DASH_HR_PAYROLL", "DASH_HR_SALARIES")
            operations = @("hr_payroll_list", "hr_payroll_calculate", "hr_payroll_process")
        }
    )
}
$newHubs += $hrHub

# HUB_ANALYTICS - Analytics
$analyticsHub = @{
    hub_id = "HUB_ANALYTICS"
    name_ar = "Analytics"
    name_en = "Analytics"
    icon = "bar-chart"
    tabs = @(
        @{
            tab_id = "TAB_ANALYTICS_DASHBOARD"
            name_ar = "Analytics Dashboard"
            name_en = "Analytics Dashboard"
            service = "CONTROLPLANE"
            screens = @("DASH_ANALYTICS_DASHBOARD", "DASH_ANALYTICS_REPORTS")
            operations = @("analytics_dashboard_get", "analytics_reports_list", "analytics_data_export")
        },
        @{
            tab_id = "TAB_ANALYTICS_BI"
            name_ar = "Business Intelligence"
            name_en = "Business Intelligence"
            service = "CONTROLPLANE"
            screens = @("DASH_BI_DASHBOARD", "DASH_BI_REPORTS")
            operations = @("bi_dashboard_get", "bi_reports_create", "bi_reports_share")
        }
    )
}
$newHubs += $analyticsHub

# إضافة Hubs الجديدة للـ structure
$iaMap.structure.hubs += $newHubs

# حفظ IA_MAP المحدث
$iaMap.updated_at = (Get-Date -Format "yyyy-MM-ddTHH:mm:ss.fffZ")
$iaMap.version = "2.1.0"

$iaMap | ConvertTo-Json -Depth 10 | Set-Content $iaMapPath -Encoding UTF8

Write-Host "Expanded IA_MAP with $($newHubs.Count) new hubs containing $($newHubs.tabs.Count) total tabs"
