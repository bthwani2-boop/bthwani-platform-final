# ======================================================
# Fix Backend Endpoints Issues
# ======================================================
# إصلاح المشاكل في Backend Endpoints:
# 1. إصلاح serviceCode باستخدام Suggested ServiceCodes
# 2. إضافة operationIds المقترحة (تقرير فقط - لا تعديل الكود)
# ======================================================

function Invoke-FixBackendIssues {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$ReportsDir,
        
        [Parameter(Mandatory = $false)]
        [switch]$FixServiceCode,
        
        [Parameter(Mandatory = $false)]
        [switch]$GenerateOperationIdReport
    )
    
    if (-not $ReportsDir) {
        $ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports"
    }
    
    Write-Host "=== إصلاح مشاكل Backend Endpoints ===" -ForegroundColor Cyan
    
    # Load issues analysis
    $issuesPath = Join-Path $ReportsDir "backend-endpoints-issues-analysis.json"
    if (-not (Test-Path $issuesPath)) {
        Write-Error "Issues analysis not found: $issuesPath"
        Write-Host "Run analyze-backend-issues.ps1 first" -ForegroundColor Yellow
        return
    }
    
    $issuesData = Get-Content $issuesPath -Raw | ConvertFrom-Json
    
    # Load endpoints report
    $endpointsPath = Join-Path $ReportsDir "backend-endpoints-index.json"
    if (-not (Test-Path $endpointsPath)) {
        Write-Error "Endpoints report not found: $endpointsPath"
        return
    }
    
    $endpointsData = Get-Content $endpointsPath -Raw | ConvertFrom-Json
    $allEndpoints = $endpointsData.endpoints
    
    $fixedCount = 0
    $fixedEndpoints = @()
    
    # ======================================================
    # Fix 1: serviceCode
    # ======================================================
    
    if ($FixServiceCode) {
        Write-Host "`n=== Fix 1: إصلاح serviceCode ===" -ForegroundColor Yellow
        
        $suggestedServiceCodes = $issuesData.issues.withoutServiceCode.suggestedServiceCodes
        
        foreach ($suggestion in $suggestedServiceCodes) {
            $endpoint = $allEndpoints | Where-Object { 
                $_.endpointId -eq $suggestion.endpointId -or 
                ($_.fullPath -eq $suggestion.fullPath -and $_.httpMethod -eq $suggestion.httpMethod)
            } | Select-Object -First 1
            
            if ($endpoint -and (-not $endpoint.serviceCode -or $endpoint.serviceCode -eq "")) {
                $endpoint.serviceCode = $suggestion.suggestedServiceCode
                
                # Update canonicalKey
                $endpoint.canonicalKey = "$($suggestion.suggestedServiceCode):$($endpoint.httpMethod):$($endpoint.fullPath)"
                $endpoint.endpointId = $endpoint.canonicalKey
                
                $fixedEndpoints += $endpoint
                $fixedCount++
            }
        }
        
        Write-Host "  Fixed $fixedCount endpoints" -ForegroundColor Green
    }
    
    # ======================================================
    # Generate OperationId Report
    # ======================================================
    
    if ($GenerateOperationIdReport) {
        Write-Host "`n=== Generate OperationId Report ===" -ForegroundColor Yellow
        
        $suggestedOpIds = $issuesData.issues.withoutOperationId.suggestedOperationIds
        $operationIdReport = @()
        
        foreach ($suggestion in $suggestedOpIds) {
            $endpoint = $allEndpoints | Where-Object { 
                $_.endpointId -eq $suggestion.endpointId -or 
                ($_.fullPath -eq $suggestion.fullPath -and $_.httpMethod -eq $suggestion.httpMethod)
            } | Select-Object -First 1
            
            if ($endpoint) {
                $operationIdReport += [PSCustomObject]@{
                    ControllerFile = $endpoint.controllerFile
                    ControllerClass = $endpoint.controllerClass
                    HttpMethod = $endpoint.httpMethod
                    FullPath = $endpoint.fullPath
                    FunctionName = $endpoint.functionName
                    CurrentOperationId = $endpoint.operationId
                    SuggestedOperationId = $suggestion.suggestedOperationId
                    ServiceCode = $endpoint.serviceCode
                    LineNumber = "TBD"  # Would need to parse file to get exact line
                }
            }
        }
        
        # Save report
        $opIdReportPath = Join-Path $ReportsDir "backend-operationids-to-add.json"
        $opIdReport = [PSCustomObject]@{
            timestamp = (Get-Date).ToString("o")
            totalEndpoints = $operationIdReport.Count
            endpoints = $operationIdReport
        }
        
        $opIdReport | ConvertTo-Json -Depth 10 | Out-File $opIdReportPath -Encoding UTF8
        Write-Host "  OperationId report saved to: $opIdReportPath" -ForegroundColor Green
        
        # Generate code snippets for manual addition
        $codeSnippets = @()
        foreach ($item in $operationIdReport) {
            $snippet = @"
// File: $($item.ControllerFile)
// Method: $($item.HttpMethod) $($item.FullPath)
// Function: $($item.FunctionName)
@ApiOperation({ 
  operationId: '$($item.SuggestedOperationId)',
  summary: '...' // TODO: Add summary
})
"@
            $codeSnippets += $snippet
        }
        
        $snippetsPath = Join-Path $ReportsDir "backend-operationids-code-snippets.txt"
        $codeSnippets -join "`n`n---`n`n" | Out-File $snippetsPath -Encoding UTF8
        Write-Host "  Code snippets saved to: $snippetsPath" -ForegroundColor Green
    }
    
    # ======================================================
    # Save fixed endpoints report
    # ======================================================
    
    if ($FixServiceCode -and $fixedCount -gt 0) {
        # Update endpoints data
        $endpointsData.endpoints = $allEndpoints
        $endpointsData.summary.endpointsWithoutServiceCode = ($allEndpoints | Where-Object { -not $_.serviceCode -or $_.serviceCode -eq "" }).Count
        
        # Save updated report
        $fixedEndpointsPath = Join-Path $ReportsDir "backend-endpoints-index-fixed.json"
        $endpointsData | ConvertTo-Json -Depth 10 | Out-File $fixedEndpointsPath -Encoding UTF8
        Write-Host "`n✅ Fixed endpoints report saved to: $fixedEndpointsPath" -ForegroundColor Green
        
        # Generate summary
        $summary = [PSCustomObject]@{
            timestamp = (Get-Date).ToString("o")
            fixedServiceCodes = $fixedCount
            remainingWithoutServiceCode = $endpointsData.summary.endpointsWithoutServiceCode
            fixedEndpoints = $fixedEndpoints | Select-Object endpointId, fullPath, httpMethod, serviceCode
        }
        
        $summaryPath = Join-Path $ReportsDir "backend-fixes-summary.json"
        $summary | ConvertTo-Json -Depth 10 | Out-File $summaryPath -Encoding UTF8
        Write-Host "✅ Fix summary saved to: $summaryPath" -ForegroundColor Green
    }
    
    return [PSCustomObject]@{
        fixedServiceCodes = $fixedCount
        generatedOperationIdReport = $GenerateOperationIdReport
    }
}
