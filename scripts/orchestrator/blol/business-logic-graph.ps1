# ======================================================
# Layer 6: Business Logic Graph Generator
# ======================================================
# Orchestrator Charter v1.0 - Business Logic Orchestration Layer
# ======================================================

function Generate-BusinessLogicGraph {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [psobject]$OperationsUniverse,
        [Parameter(Mandatory = $true)]
        [psobject]$Traceability,
        [Parameter(Mandatory = $true)]
        [psobject]$OpenAPI
    )
    
    Write-Info "Generating Business Logic Graph..."
    
    $graph = [PSCustomObject]@{
        version = "1.0"
        generatedAt = (Get-Date).ToString("o")
        operations = @()
    }
    
    # For each operation in Operations Universe
    foreach ($op in $OperationsUniverse.operations) {
        $operationKey = $op.operation_key
        
        # Find in Traceability
        $traceEntry = $Traceability.entries | Where-Object { $_.operation_key -eq $operationKey } | Select-Object -First 1
        
        # Find in OpenAPI
        $openApiOp = $OpenAPI.operations | Where-Object { $_.operationId -eq $operationKey } | Select-Object -First 1
        
        # Expand operation
        $expanded = [PSCustomObject]@{
            operation_key = $operationKey
            surfaces = @{
                user = @{
                    screens = @()
                    flows = @()
                }
                partner = @{
                    screens = @()
                    flows = @()
                }
                captain = @{
                    screens = @()
                    flows = @()
                }
                admin = @{
                    dashboards = @()
                    flows = @()
                }
            }
            api = @{
                endpoint = if ($openApiOp) { "$($openApiOp.method) $($openApiOp.path)" } else { $null }
                service = $op.service_code
            }
            financial = @{
                ledgerEntries = @()
                escrowRules = @()
            }
            events = @()
            stateTransitions = @()
            notifications = @()
            traceability = if ($traceEntry) { $traceEntry } else { $null }
        }
        
        # Populate from Traceability
        if ($traceEntry) {
            if ($traceEntry.screen_id) {
                $screen = $traceEntry.screen_id
                $surface = $traceEntry.surface_code
                
                if ($surface -like "*USER*") {
                    $expanded.surfaces.user.screens += $screen
                }
                if ($surface -like "*PARTNER*") {
                    $expanded.surfaces.partner.screens += $screen
                }
                if ($surface -like "*CAPTAIN*") {
                    $expanded.surfaces.captain.screens += $screen
                }
                if ($surface -like "*ADMIN*" -or $surface -like "*DASH*") {
                    $expanded.surfaces.admin.dashboards += $screen
                }
            }
        }
        
        $graph.operations += $expanded
    }
    
    # Save to contracts/logic/BusinessLogicGraph.json
    $graphPath = Join-Path $RepoRoot "contracts/logic/BusinessLogicGraph.json"
    $graphDir = Split-Path -Parent $graphPath
    if (-not (Test-Path $graphDir)) {
        New-Item -ItemType Directory -Path $graphDir -Force | Out-Null
    }
    
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $graph -Path $graphPath
    } else {
        $json = $graph | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $graphPath -Encoding UTF8
    }
    
    Write-Info "Business Logic Graph generated: $graphPath"
    return $graph
}

function Invoke-TaskBusinessLogicGraph {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir
    )
    
    if ($Mode -eq "apply") {
        Write-Warn "Task=business-logic-graph only supports Mode=analyze."
        return
    }
    
    Write-Info "Generating Business Logic Graph (operations, flows, services, screens, APIs, events)."
    
    # Load required data (simplified - would need actual parsing)
    $operationsUniverse = $null
    $traceability = $null
    $openAPI = $null
    
    # Load actual data using data-loader
    $dataLoaderPath = Join-Path (Split-Path -Parent $PSCommandPath) "data-loader.ps1"
    if (Test-Path $dataLoaderPath) {
        . $dataLoaderPath
        $operationsUniverse = Load-OperationsUniverse -RepoRoot $RepoRoot
        $traceability = Load-Traceability -RepoRoot $RepoRoot
        $openAPI = Load-OpenAPI -RepoRoot $RepoRoot
    } else {
        Write-Warn "data-loader.ps1 not found. Using placeholder structures."
        $operationsUniverse = [PSCustomObject]@{ operations = @() }
        $traceability = [PSCustomObject]@{ entries = @() }
        $openAPI = [PSCustomObject]@{ operations = @() }
    }
    
    $graph = Generate-BusinessLogicGraph -RepoRoot $RepoRoot -OperationsUniverse $operationsUniverse -Traceability $traceability -OpenAPI $openAPI
    
    $report = [PSCustomObject]@{
        type      = "business-logic-graph"
        mode      = $Mode
        timestamp = (Get-Date).ToString("o")
        graphPath = Join-Path $RepoRoot "contracts/logic/BusinessLogicGraph.json"
        operationsCount = $graph.operations.Count
    }
    
    $reportPath = Join-Path $ReportsDir ("business-logic-graph-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".json")
    
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $report -Path $reportPath | Out-Null
    } else {
        $json = $report | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $reportPath -Encoding UTF8
    }
    
    Write-Info "Business Logic Graph generated."
    Write-Host "Graph saved to: $($report.graphPath)" -ForegroundColor Green
}

