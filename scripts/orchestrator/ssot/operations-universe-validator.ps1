# ======================================================
# Operations Universe Validator
# ======================================================
# Orchestrator Charter v1.0 - Point 25: validate-operations-universe
# ======================================================

function Invoke-TaskValidateOperationsUniverse {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir
    )
    
    if ($Mode -eq "apply") {
        Write-Warn "Task=validate-operations-universe only supports Mode=analyze."
        return
    }
    
    Write-Info "Validating Operations Universe: linking with OpenAPI, Traceability, and services."
    
    # Load all required data
    $dataLoaderPath = Join-Path $RepoRoot "scripts/orchestrator/blol/data-loader.ps1"
    if (Test-Path $dataLoaderPath) {
        . $dataLoaderPath
        $operationsUniverse = Load-OperationsUniverse -RepoRoot $RepoRoot
        $traceability = Load-Traceability -RepoRoot $RepoRoot
        $openAPI = Load-OpenAPI -RepoRoot $RepoRoot
    } else {
        Write-Warn "data-loader.ps1 not found. Cannot validate Operations Universe."
        return
    }
    
    $validation = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        findings = @{
            totalOperations = $operationsUniverse.operations.Count
            operationsWithOpenAPI = 0
            operationsWithTraceability = 0
            operationsWithBoth = 0
            orphanOperations = @()
            missingInUniverse = @{
                inOpenAPI = @()
                inTraceability = @()
            }
        }
    }
    
    # Validate each operation
    foreach ($op in $operationsUniverse.operations) {
        $opKey = $op.operation_key
        
        $hasOpenAPI = $openAPI.operations | Where-Object { 
            $_.operationId -eq $opKey -or $_.path -like "*$opKey*" 
        } | Select-Object -First 1
        
        $hasTraceability = $traceability.entries | Where-Object { 
            $_.operation_key -eq $opKey 
        } | Select-Object -First 1
        
        if ($hasOpenAPI) {
            $validation.findings.operationsWithOpenAPI++
        }
        
        if ($hasTraceability) {
            $validation.findings.operationsWithTraceability++
        }
        
        if ($hasOpenAPI -and $hasTraceability) {
            $validation.findings.operationsWithBoth++
        }
        
        if (-not $hasOpenAPI -and -not $hasTraceability) {
            $validation.findings.orphanOperations += [PSCustomObject]@{
                operation_key = $opKey
                operation_name = $op.operation_name
                service_code = $op.service_code
                recommendation = "Add to OpenAPI and/or Traceability, or mark as deprecated."
            }
        }
    }
    
    # Find OpenAPI operations not in Universe
    foreach ($opApi in $openAPI.operations) {
        $inUniverse = $operationsUniverse.operations | Where-Object {
            $_.operation_key -eq $opApi.operationId
        } | Select-Object -First 1
        
        if (-not $inUniverse) {
            $validation.findings.missingInUniverse.inOpenAPI += [PSCustomObject]@{
                operationId = $opApi.operationId
                method = $opApi.method
                path = $opApi.path
                recommendation = "Add to Operations Universe or mark as internal/legacy."
            }
        }
    }
    
    # Find Traceability entries not in Universe
    foreach ($trace in $traceability.entries) {
        $inUniverse = $operationsUniverse.operations | Where-Object {
            $_.operation_key -eq $trace.operation_key
        } | Select-Object -First 1
        
        if (-not $inUniverse) {
            $validation.findings.missingInUniverse.inTraceability += [PSCustomObject]@{
                operation_key = $trace.operation_key
                screen_id = $trace.screen_id
                surface_code = $trace.surface_code
                recommendation = "Add to Operations Universe or remove from Traceability."
            }
        }
    }
    
    # Calculate coverage percentages
    $totalOps = $operationsUniverse.operations.Count
    $coverage = [PSCustomObject]@{
        openApiCoverage = if ($totalOps -gt 0) { 
            [Math]::Round(($validation.findings.operationsWithOpenAPI / $totalOps) * 100, 1) 
        } else { 0 }
        traceabilityCoverage = if ($totalOps -gt 0) { 
            [Math]::Round(($validation.findings.operationsWithTraceability / $totalOps) * 100, 1) 
        } else { 0 }
        fullCoverage = if ($totalOps -gt 0) { 
            [Math]::Round(($validation.findings.operationsWithBoth / $totalOps) * 100, 1) 
        } else { 0 }
    }
    
    $validation.coverage = $coverage
    
    $report = [PSCustomObject]@{
        type = "validate-operations-universe"
        mode = $Mode
        timestamp = (Get-Date).ToString("o")
        validation = $validation
    }
    
    $reportPath = Join-Path $ReportsDir ("validate-operations-universe-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".json")
    
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $report -Path $reportPath | Out-Null
    } else {
        $json = $report | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $reportPath -Encoding UTF8
    }
    
    Write-Info "Operations Universe validation completed:"
    Write-Info "  - Total operations: $totalOps"
    Write-Info "  - OpenAPI coverage: $($coverage.openApiCoverage)%"
    Write-Info "  - Traceability coverage: $($coverage.traceabilityCoverage)%"
    Write-Info "  - Full coverage: $($coverage.fullCoverage)%"
    Write-Info "  - Orphan operations: $($validation.findings.orphanOperations.Count)"
    Write-Host "Report saved to: $reportPath" -ForegroundColor Green
    
    return $validation
}

