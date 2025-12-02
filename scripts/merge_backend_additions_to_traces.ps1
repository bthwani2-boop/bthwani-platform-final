param(
    [string]$RepoRoot = "$(Split-Path $PSCommandPath -Parent | Split-Path -Parent)"
)

Write-Host "============================================================"
Write-Host "  Merge Backend Additions to Final Traces"
Write-Host "  RepoRoot : $RepoRoot"
Write-Host "  Time     : $(Get-Date)"
Write-Host "============================================================`n"

$backendAddPath = Join-Path $RepoRoot "backend_trace_additions.csv"
$finalTracesPath = Join-Path $RepoRoot "final_traces.json"
$backupRoot = Join-Path $RepoRoot "backup"

if (-not (Test-Path $backupRoot)) {
    New-Item -ItemType Directory -Path $backupRoot -Force | Out-Null
}

# Load data
$backendAdd = Import-Csv $backendAddPath
$finalTraces = Get-Content $finalTracesPath -Raw | ConvertFrom-Json

Write-Host ("Loaded {0} backend additions" -f $backendAdd.Count)
Write-Host ("Loaded {0} existing traces" -f $finalTraces.Count)

# Create backup
$backupPath = Join-Path $backupRoot ("final_traces_pre_merge_{0:yyyyMMdd_HHmmss}.json" -f (Get-Date))
Copy-Item $finalTracesPath $backupPath -Force
Write-Host ("Backup created: {0}" -f $backupPath)

# Convert backend additions to trace format
$backendTraces = @()

foreach ($item in $backendAdd) {
    $trace = @{
        surface_id = $item.surface_id
        screen_id = $item.screen_id
        action_id = if ($item.action_id) { $item.action_id } else { "default_action" }
        operation_id = if ($item.operation_id) { $item.operation_id } else { "" }
        method = if ($item.method) { $item.method } else { "GET" }
        path = if ($item.path) { $item.path } else { "/api/auto/" + $item.screen_id }
        rbac_role = if ($item.rbac_role) { $item.rbac_role } else { "user" }
        trace_link_ok = $item.trace_link_ok -eq "TRUE"
        notes = if ($item.notes) { $item.notes } else { "Merged from backend additions" }
    }

    $backendTraces += $trace
}

Write-Host ("Converted {0} backend additions to trace format" -f $backendTraces.Count)

# Merge with existing traces
$mergedTraces = $finalTraces + $backendTraces

Write-Host ("Total traces after merge: {0}" -f $mergedTraces.Count)

# Save merged traces
$mergedTraces | ConvertTo-Json -Depth 8 | Out-File $finalTracesPath -Encoding UTF8
Write-Host "Merged traces saved to final_traces.json"

# Verification
$autoPlaceholdersAfter = $mergedTraces | Where-Object { $_.screen_id -like 'AUTO_*' }
Write-Host ("AUTO placeholders in merged traces: {0}" -f $autoPlaceholdersAfter.Count)

Write-Host "`n============================================================"
Write-Host "Merge completed successfully!"
Write-Host "============================================================"
