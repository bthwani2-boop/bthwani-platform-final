# ======================================================
# Analyze Backend Endpoints Issues
# ======================================================
# تحليل المشاكل في Backend Endpoints:
# 1. Endpoints بدون operationId
# 2. Endpoints بدون serviceCode
# ======================================================

function Invoke-AnalyzeBackendIssues {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$ReportsDir
    )
    
    if (-not $ReportsDir) {
        $ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports"
    }
    
    Write-Host "=== تحليل مشاكل Backend Endpoints ===" -ForegroundColor Cyan
    
    # Load endpoints report
    $endpointsPath = Join-Path $ReportsDir "backend-endpoints-index.json"
    if (-not (Test-Path $endpointsPath)) {
        Write-Error "Endpoints report not found: $endpointsPath"
        return
    }
    
    $endpointsData = Get-Content $endpointsPath -Raw | ConvertFrom-Json
    $allEndpoints = $endpointsData.endpoints
    
    Write-Host "`nإجمالي Endpoints: $($allEndpoints.Count)" -ForegroundColor White
    
    # ======================================================
    # Issue 1: Endpoints بدون operationId
    # ======================================================
    
    Write-Host "`n=== Issue 1: Endpoints بدون operationId ===" -ForegroundColor Yellow
    
    $withoutOpId = $allEndpoints | Where-Object { -not $_.operationId -or $_.operationId -eq "" }
    $withOpId = $allEndpoints | Where-Object { $_.operationId -and $_.operationId -ne "" }
    
    Write-Host "العدد: $($withoutOpId.Count) من $($allEndpoints.Count)" -ForegroundColor White
    $percentage = [math]::Round(($withoutOpId.Count / $allEndpoints.Count) * 100, 2)
    Write-Host "النسبة: $percentage%" -ForegroundColor Yellow
    
    # Group by service
    $byService = $withoutOpId | Group-Object serviceCode | Sort-Object Count -Descending
    Write-Host "`nالتوزيع حسب الخدمة:" -ForegroundColor Cyan
    $byService | Select-Object -First 15 | ForEach-Object {
        $serviceName = if ($_.Name) { $_.Name } else { "unknown" }
        Write-Host "  - $serviceName : $($_.Count)" -ForegroundColor Gray
    }
    
    # Group by HTTP method
    $byMethod = $withoutOpId | Group-Object httpMethod | Sort-Object Count -Descending
    Write-Host "`nالتوزيع حسب HTTP Method:" -ForegroundColor Cyan
    $byMethod | ForEach-Object {
        Write-Host "  - $($_.Name) : $($_.Count)" -ForegroundColor Gray
    }
    
    # Group by controller file
    $byController = $withoutOpId | Group-Object controllerFile | Sort-Object Count -Descending
    Write-Host "`nأكثر Controllers تأثراً (أول 10):" -ForegroundColor Cyan
    $byController | Select-Object -First 10 | ForEach-Object {
        Write-Host "  - $($_.Name) : $($_.Count) endpoints" -ForegroundColor Gray
    }
    
    # Generate suggested operationIds
    $suggestedOpIds = @()
    foreach ($endpoint in $withoutOpId) {
        $suggestedOpId = $null
        
        # Try to generate from service + path + method
        if ($endpoint.serviceCode -and $endpoint.fullPath -and $endpoint.httpMethod) {
            $serviceShort = $endpoint.serviceCode -replace 'srv-', ''
            $pathParts = $endpoint.fullPath -split '/' | Where-Object { $_ -and $_ -ne 'api' }
            $methodLower = $endpoint.httpMethod.ToLower()
            
            # Build operationId
            $parts = @($serviceShort)
            $parts += $pathParts | Where-Object { $_ -notmatch '^\{' }  # Exclude path params
            $parts += $methodLower
            
            $suggestedOpId = ($parts | Where-Object { $_ }) -join '_'
        }
        
        # Fallback: use function name if available
        if (-not $suggestedOpId -and $endpoint.functionName) {
            $suggestedOpId = $endpoint.functionName
        }
        
        # Fallback: use controller class + method
        if (-not $suggestedOpId -and $endpoint.controllerClass -and $endpoint.httpMethod) {
            $controllerShort = $endpoint.controllerClass -replace 'Controller$', ''
            $suggestedOpId = "${controllerShort}_$($endpoint.httpMethod.ToLower())"
        }
        
        if ($suggestedOpId) {
            $suggestedOpIds += [PSCustomObject]@{
                endpointId = $endpoint.endpointId
                fullPath = $endpoint.fullPath
                httpMethod = $endpoint.httpMethod
                serviceCode = $endpoint.serviceCode
                controllerFile = $endpoint.controllerFile
                functionName = $endpoint.functionName
                suggestedOperationId = $suggestedOpId
            }
        }
    }
    
    # ======================================================
    # Issue 2: Endpoints بدون serviceCode
    # ======================================================
    
    Write-Host "`n=== Issue 2: Endpoints بدون serviceCode ===" -ForegroundColor Yellow
    
    $withoutServiceCode = $allEndpoints | Where-Object { -not $_.serviceCode -or $_.serviceCode -eq "" }
    $withServiceCode = $allEndpoints | Where-Object { $_.serviceCode -and $_.serviceCode -ne "" }
    
    Write-Host "العدد: $($withoutServiceCode.Count) من $($allEndpoints.Count)" -ForegroundColor White
    $percentage2 = [math]::Round(($withoutServiceCode.Count / $allEndpoints.Count) * 100, 2)
    Write-Host "النسبة: $percentage2%" -ForegroundColor Yellow
    
    # Group by controller path
    $byControllerPath = $withoutServiceCode | Group-Object controllerPath | Sort-Object Count -Descending
    Write-Host "`nالتوزيع حسب Controller Path:" -ForegroundColor Cyan
    $byControllerPath | Select-Object -First 15 | ForEach-Object {
        $path = if ($_.Name) { $_.Name } else { "(empty)" }
        Write-Host "  - '$path' : $($_.Count)" -ForegroundColor Gray
    }
    
    # Group by HTTP method
    $byMethod2 = $withoutServiceCode | Group-Object httpMethod | Sort-Object Count -Descending
    Write-Host "`nالتوزيع حسب HTTP Method:" -ForegroundColor Cyan
    $byMethod2 | ForEach-Object {
        Write-Host "  - $($_.Name) : $($_.Count)" -ForegroundColor Gray
    }
    
    # Try to infer serviceCode from path
    $suggestedServiceCodes = @()
    foreach ($endpoint in $withoutServiceCode) {
        $suggestedServiceCode = $null
        
        # Try from fullPath
        if ($endpoint.fullPath) {
            if ($endpoint.fullPath -match '/api/(\w+)') {
                $serviceName = $Matches[1]
                # Map service names
                if ($serviceName -eq "dsh" -or $serviceName -eq "dls") {
                    $suggestedServiceCode = "srv-dsh"
                } elseif ($serviceName -eq "control-plane") {
                    $suggestedServiceCode = "srv-controlplane"
                } else {
                    $suggestedServiceCode = "srv-$serviceName"
                }
            }
        }
        
        # Try from controller file path
        if (-not $suggestedServiceCode -and $endpoint.controllerFile) {
            if ($endpoint.controllerFile -match 'services[/\\]srv-(\w+)') {
                $suggestedServiceCode = "srv-$($Matches[1])"
            } elseif ($endpoint.controllerFile -match 'services[/\\](\w+)') {
                $suggestedServiceCode = "srv-$($Matches[1])"
            }
        }
        
        # Try from controller path
        if (-not $suggestedServiceCode -and $endpoint.controllerPath) {
            if ($endpoint.controllerPath -match '/(\w+)/') {
                $serviceName = $Matches[1]
                if ($serviceName -eq "dsh" -or $serviceName -eq "dls") {
                    $suggestedServiceCode = "srv-dsh"
                } elseif ($serviceName -eq "control-plane") {
                    $suggestedServiceCode = "srv-controlplane"
                } else {
                    $suggestedServiceCode = "srv-$serviceName"
                }
            }
        }
        
        if ($suggestedServiceCode) {
            $suggestedServiceCodes += [PSCustomObject]@{
                endpointId = $endpoint.endpointId
                fullPath = $endpoint.fullPath
                httpMethod = $endpoint.httpMethod
                controllerFile = $endpoint.controllerFile
                controllerPath = $endpoint.controllerPath
                suggestedServiceCode = $suggestedServiceCode
                confidence = if ($endpoint.controllerFile -match 'srv-') { "high" } elseif ($endpoint.fullPath -match '/api/') { "medium" } else { "low" }
            }
        }
    }
    
    # ======================================================
    # Generate Reports
    # ======================================================
    
    $report = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalEndpoints = $allEndpoints.Count
        issues = [PSCustomObject]@{
            withoutOperationId = [PSCustomObject]@{
                count = $withoutOpId.Count
                percentage = $percentage
                byService = $byService | ForEach-Object { [PSCustomObject]@{ serviceCode = if ($_.Name) { $_.Name } else { "unknown" }; count = $_.Count } }
                byMethod = $byMethod | ForEach-Object { [PSCustomObject]@{ method = $_.Name; count = $_.Count } }
                byController = $byController | Select-Object -First 20 | ForEach-Object { [PSCustomObject]@{ controllerFile = $_.Name; count = $_.Count } }
                suggestedOperationIds = $suggestedOpIds
            }
            withoutServiceCode = [PSCustomObject]@{
                count = $withoutServiceCode.Count
                percentage = $percentage2
                byControllerPath = $byControllerPath | Select-Object -First 20 | ForEach-Object { [PSCustomObject]@{ controllerPath = if ($_.Name) { $_.Name } else { "(empty)" }; count = $_.Count } }
                byMethod = $byMethod2 | ForEach-Object { [PSCustomObject]@{ method = $_.Name; count = $_.Count } }
                suggestedServiceCodes = $suggestedServiceCodes
            }
        }
    }
    
    $reportPath = Join-Path $ReportsDir "backend-endpoints-issues-analysis.json"
    $report | ConvertTo-Json -Depth 10 | Out-File $reportPath -Encoding UTF8
    Write-Host "`n✅ Report saved to: $reportPath" -ForegroundColor Green
    
    # Generate CSV for easy review
    $csvPath = Join-Path $ReportsDir "backend-endpoints-issues.csv"
    $csvData = @()
    
    foreach ($endpoint in $withoutOpId) {
        $suggested = $suggestedOpIds | Where-Object { $_.endpointId -eq $endpoint.endpointId } | Select-Object -First 1
        $csvData += [PSCustomObject]@{
            Issue = "Missing operationId"
            ServiceCode = $endpoint.serviceCode
            HttpMethod = $endpoint.httpMethod
            FullPath = $endpoint.fullPath
            ControllerFile = $endpoint.controllerFile
            FunctionName = $endpoint.functionName
            SuggestedOperationId = if ($suggested) { $suggested.suggestedOperationId } else { "" }
        }
    }
    
    foreach ($endpoint in $withoutServiceCode) {
        $suggested = $suggestedServiceCodes | Where-Object { $_.endpointId -eq $endpoint.endpointId } | Select-Object -First 1
        $csvData += [PSCustomObject]@{
            Issue = "Missing serviceCode"
            ServiceCode = ""
            HttpMethod = $endpoint.httpMethod
            FullPath = $endpoint.fullPath
            ControllerFile = $endpoint.controllerFile
            FunctionName = $endpoint.functionName
            SuggestedServiceCode = if ($suggested) { $suggested.suggestedServiceCode } else { "" }
        }
    }
    
    $csvData | Export-Csv -Path $csvPath -Encoding UTF8 -NoTypeInformation
    Write-Host "✅ CSV report saved to: $csvPath" -ForegroundColor Green
    
    return $report
}
