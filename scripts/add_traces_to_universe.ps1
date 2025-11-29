# Add Traces to Universe Script
# Adds missing traces operations to the Master Operations Universe

Write-Host "🔗 Adding traces operations to Universe..." -ForegroundColor Green

$traces = Import-Csv "reports/gaps/traces_not_in_universe.csv"
$universe = Import-Csv "registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv"

Write-Host "📊 Processing $($traces.Count) trace operations..." -ForegroundColor Yellow

$added = 0
$newOperations = @()

foreach ($trace in $traces) {
    # Skip if already exists in universe
    $existing = $universe | Where-Object {
        $_.path_or_route -eq $trace.path -and
        $_.http_method -eq $trace.method -and
        $_.service_code -eq $trace.rbac_role
    }

    if ($existing) {
        continue
    }

    # Create new operation entry
    $newOp = [PSCustomObject]@{
        op_uid = "$($trace.rbac_role):$($trace.method):$($trace.path)"
        op_type = "api"
        service_code = if ($trace.rbac_role -and $trace.rbac_role -ne "") { $trace.rbac_role } else { "UNKNOWN" }
        http_method = $trace.method
        path_or_route = $trace.path
        surface_id = $trace.surface_id
        dashboard_tab_id = ""
        action_id = $trace.action_id
        source_file = $trace.source_file
        is_from_openapi = "false"
        is_from_code = "false"
        is_from_ui = "true"
        extracted_at = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss.fffffff")
        consolidated_at = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss.fffffff")
        priority_score = "70"
        duplicate_group = ""
        conflict_resolved = "false"
        category = "frontend_trace"
        complexity_score = "3"
        service_domain = "User Interface"
    }

    $newOperations += $newOp
    $added++
}

if ($added -gt 0) {
    Write-Host "✅ Created $added new operations from traces" -ForegroundColor Green

    # Append to universe
    $allOperations = $universe + $newOperations
    $allOperations | Export-Csv "registry/master/Master_OPERATIONS_UNIVERSE_with_traces.csv" -NoTypeInformation -Encoding UTF8

    Write-Host "💾 Saved updated universe to: registry/master/Master_OPERATIONS_UNIVERSE_with_traces.csv" -ForegroundColor Green
    Write-Host "📈 Universe size: $($universe.Count) → $($allOperations.Count) operations" -ForegroundColor Cyan
} else {
    Write-Host "ℹ️ No new operations to add" -ForegroundColor Blue
}

Write-Host "🎉 Traces to Universe addition completed!" -ForegroundColor Green
