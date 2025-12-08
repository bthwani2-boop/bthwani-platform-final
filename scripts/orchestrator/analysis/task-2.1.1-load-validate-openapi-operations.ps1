# ======================================================
# Task 2.1.1: Load & Validate All OpenAPI Operations (Per Service)
# ======================================================

function Invoke-Task211LoadValidateOpenAPIOperations {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$ReportsDir
    )
    
    if (-not $ReportsDir) {
        $ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports"
    }
    
    if (-not (Test-Path $ReportsDir)) {
        New-Item -ItemType Directory -Path $ReportsDir -Force | Out-Null
    }
    
    $perServiceDir = Join-Path $ReportsDir "per-service"
    if (-not (Test-Path $perServiceDir)) {
        New-Item -ItemType Directory -Path $perServiceDir -Force | Out-Null
    }
    
    Write-Host "=== Task 2.1.1: Load & Validate All OpenAPI Operations (Per Service) ===" -ForegroundColor Cyan
    Write-Host "Repo Root: $RepoRoot" -ForegroundColor Gray
    Write-Host ""
    
    # Load openapi-normalized.json
    $openapiPath = Join-Path $ReportsDir "openapi-normalized.json"
    if (-not (Test-Path $openapiPath)) {
        Write-Error "OpenAPI normalized report not found: $openapiPath"
        Write-Host "Please run Phase 1 Batch 1.1 first" -ForegroundColor Yellow
        return $null
    }
    
    Write-Host "Loading OpenAPI normalized data..." -ForegroundColor Yellow
    $openapiData = Get-Content $openapiPath -Raw | ConvertFrom-Json
    $allOperations = $openapiData.operations
    
    if (-not $allOperations) {
        Write-Error "No operations found in openapi-normalized.json"
        return $null
    }
    
    Write-Host "  Total Operations: $($allOperations.Count)" -ForegroundColor White
    
    # Expected services (15 services)
    $expectedServices = @(
        "DSH", "AMN", "ARB", "ASSETS", "CONTROLPLANE", "ESF", "FIN", 
        "HR", "KNZ", "KWD", "MRF", "SND", "WLT", "SHARED", "PARTNER"
    )
    
    # Group operations by serviceCode
    Write-Host "`nGrouping operations by serviceCode..." -ForegroundColor Yellow
    $operationsByService = @{}
    $operationsWithoutService = @()
    
    foreach ($op in $allOperations) {
        $serviceCode = $op.serviceCode
        if (-not $serviceCode -or $serviceCode -eq "") {
            $operationsWithoutService += $op
            continue
        }
        
        # Normalize service code (uppercase)
        $serviceCode = $serviceCode.ToUpper()
        
        if (-not $operationsByService.ContainsKey($serviceCode)) {
            $operationsByService[$serviceCode] = @()
        }
        
        $operationsByService[$serviceCode] += $op
    }
    
    Write-Host "  Services with operations: $($operationsByService.Count)" -ForegroundColor White
    Write-Host "  Operations without serviceCode: $($operationsWithoutService.Count)" -ForegroundColor $(if ($operationsWithoutService.Count -gt 0) { "Yellow" } else { "Green" })
    
    # Validate and generate report for each service
    Write-Host "`nValidating operations for each service..." -ForegroundColor Yellow
    $validationResults = @{}
    $overallStats = @{
        totalServices = 0
        totalOperations = $allOperations.Count
        servicesWithOperations = 0
        servicesWithoutOperations = 0
        operationsValidated = 0
        operationsWithIssues = 0
        expectedServices = $expectedServices.Count
        foundServices = $operationsByService.Count
    }
    
    foreach ($serviceCode in $expectedServices) {
        $serviceDir = Join-Path $perServiceDir $serviceCode.ToLower()
        if (-not (Test-Path $serviceDir)) {
            New-Item -ItemType Directory -Path $serviceDir -Force | Out-Null
        }
        
        $serviceOperations = if ($operationsByService.ContainsKey($serviceCode)) { 
            $operationsByService[$serviceCode] 
        } else { 
            @() 
        }
        
        # Validate operations
        $validatedOperations = @()
        $issues = @()
        
        foreach ($op in $serviceOperations) {
            $opIssues = @()
            
            # Validate required fields
            if (-not $op.operationId -or $op.operationId -eq "") {
                $opIssues += "Missing operationId"
            }
            
            if (-not $op.path -or $op.path -eq "") {
                $opIssues += "Missing path"
            }
            
            if (-not $op.method -or $op.method -eq "") {
                $opIssues += "Missing method"
            }
            
            if (-not $op.serviceCode -or $op.serviceCode -eq "") {
                $opIssues += "Missing serviceCode"
            }
            
            # Validate path format
            if ($op.path -and -not $op.path.StartsWith("/")) {
                $opIssues += "Path should start with /"
            }
            
            # Validate method
            $validMethods = @("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS", "HEAD", "ALL")
            if ($op.method -and $validMethods -notcontains $op.method.ToUpper()) {
                $opIssues += "Invalid method: $($op.method)"
            }
            
            # Validate canonicalKey
            if (-not $op.canonicalKey -or $op.canonicalKey -eq "") {
                $opIssues += "Missing canonicalKey"
            }
            
            # Create validated operation object
            $validatedOp = [PSCustomObject]@{
                operationId = $op.operationId
                serviceCode = $op.serviceCode
                path = $op.path
                pathNormalized = if ($op.pathNormalized) { $op.pathNormalized } else { $op.path }
                method = $op.method
                canonicalKey = $op.canonicalKey
                sourceFilePath = $op.sourceFilePath
                summary = $op.summary
                description = $op.description
                tags = $op.tags
                xSurfaceId = $op.xSurfaceId
                xScreenId = $op.xScreenId
                xFields = $op.xFields
                isConflict = if ($op.isConflict) { $op.isConflict } else { $false }
                conflictGroupId = $op.conflictGroupId
                isValid = ($opIssues.Count -eq 0)
                issues = $opIssues
                validationTimestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
            }
            
            $validatedOperations += $validatedOp
            
            if ($opIssues.Count -gt 0) {
                $issues += [PSCustomObject]@{
                    operationId = $op.operationId
                    path = $op.path
                    method = $op.method
                    issues = $opIssues
                }
                $overallStats.operationsWithIssues++
            } else {
                $overallStats.operationsValidated++
            }
        }
        
        # Create validation report for service
        $validationReport = [PSCustomObject]@{
            serviceCode = $serviceCode
            validationTimestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
            statistics = [PSCustomObject]@{
                totalOperations = $serviceOperations.Count
                validOperations = ($validatedOperations | Where-Object { $_.isValid }).Count
                invalidOperations = ($validatedOperations | Where-Object { -not $_.isValid }).Count
                operationsWithIssues = $issues.Count
            }
            operations = $validatedOperations
            issues = $issues
            summary = [PSCustomObject]@{
                hasOperations = ($serviceOperations.Count -gt 0)
                allValid = ($issues.Count -eq 0)
                commonIssues = if ($issues.Count -gt 0) {
                    $issues | ForEach-Object { $_.issues } | Group-Object | Sort-Object Count -Descending | Select-Object -First 5 | ForEach-Object {
                        [PSCustomObject]@{
                            issue = $_.Name
                            count = $_.Count
                        }
                    }
                } else { @() }
            }
        }
        
        $validationResults[$serviceCode] = $validationReport
        
        # Save per-service report
        $serviceReportPath = Join-Path $serviceDir "openapi-operations-validated.json"
        $validationReport | ConvertTo-Json -Depth 10 | Out-File $serviceReportPath -Encoding UTF8
        
        $status = if ($serviceOperations.Count -gt 0) { 
            if ($issues.Count -eq 0) { "✅" } else { "⚠️" }
        } else { 
            "❌" 
        }
        
        Write-Host "  $status $serviceCode : $($serviceOperations.Count) operations, $($issues.Count) issues" -ForegroundColor $(
            if ($serviceOperations.Count -eq 0) { "Red" }
            elseif ($issues.Count -eq 0) { "Green" }
            else { "Yellow" }
        )
        
        if ($serviceOperations.Count -gt 0) {
            $overallStats.servicesWithOperations++
        } else {
            $overallStats.servicesWithoutOperations++
        }
        $overallStats.totalServices++
    }
    
    # Handle operations without serviceCode
    if ($operationsWithoutService.Count -gt 0) {
        Write-Host "`nHandling operations without serviceCode..." -ForegroundColor Yellow
        $unknownServiceDir = Join-Path $perServiceDir "unknown"
        if (-not (Test-Path $unknownServiceDir)) {
            New-Item -ItemType Directory -Path $unknownServiceDir -Force | Out-Null
        }
        
        $unknownReport = [PSCustomObject]@{
            serviceCode = "UNKNOWN"
            validationTimestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
            statistics = [PSCustomObject]@{
                totalOperations = $operationsWithoutService.Count
            }
            operations = $operationsWithoutService
            note = "Operations without serviceCode - needs manual classification"
        }
        
        $unknownReportPath = Join-Path $unknownServiceDir "openapi-operations-validated.json"
        $unknownReport | ConvertTo-Json -Depth 10 | Out-File $unknownReportPath -Encoding UTF8
        
        Write-Host "  ⚠️  UNKNOWN: $($operationsWithoutService.Count) operations without serviceCode" -ForegroundColor Yellow
    }
    
    # Create overall summary
    Write-Host "`nGenerating overall summary..." -ForegroundColor Yellow
    $overallReport = [PSCustomObject]@{
        task = "2.1.1"
        taskName = "Load & Validate All OpenAPI Operations (Per Service)"
        executionTimestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
        overallStatistics = $overallStats
        perServiceResults = [PSCustomObject]@{}
        servicesWithoutOperations = @()
        servicesWithIssues = @()
        servicesAllValid = @()
    }
    
    foreach ($serviceCode in $expectedServices) {
        $report = $validationResults[$serviceCode]
        $overallReport.perServiceResults | Add-Member -NotePropertyName $serviceCode -NotePropertyValue $report.statistics -Force
        
        if ($report.statistics.totalOperations -eq 0) {
            $overallReport.servicesWithoutOperations += $serviceCode
        } elseif ($report.statistics.operationsWithIssues -gt 0) {
            $overallReport.servicesWithIssues += $serviceCode
        } else {
            $overallReport.servicesAllValid += $serviceCode
        }
    }
    
    # Save overall report
    $overallReportPath = Join-Path $ReportsDir "task-2.1.1-openapi-operations-validated-summary.json"
    try {
        $overallReport | ConvertTo-Json -Depth 10 | Out-File $overallReportPath -Encoding UTF8 -Force
        Write-Host "  ✅ Overall report saved: $overallReportPath" -ForegroundColor Green
    } catch {
        Write-Error "Failed to save overall report: $_"
        return $null
    }
    
    Write-Host "`n=== Summary ===" -ForegroundColor Cyan
    Write-Host "  Total Services Expected: $($overallStats.expectedServices)" -ForegroundColor White
    Write-Host "  Services with Operations: $($overallStats.servicesWithOperations)" -ForegroundColor Green
    Write-Host "  Services without Operations: $($overallStats.servicesWithoutOperations)" -ForegroundColor $(if ($overallStats.servicesWithoutOperations -gt 0) { "Yellow" } else { "Green" })
    Write-Host "  Services All Valid: $($overallReport.servicesAllValid.Count)" -ForegroundColor Green
    Write-Host "  Services with Issues: $($overallReport.servicesWithIssues.Count)" -ForegroundColor $(if ($overallReport.servicesWithIssues.Count -gt 0) { "Yellow" } else { "Green" })
    Write-Host "  Total Operations: $($overallStats.totalOperations)" -ForegroundColor White
    Write-Host "  Operations Validated: $($overallStats.operationsValidated)" -ForegroundColor Green
    Write-Host "  Operations with Issues: $($overallStats.operationsWithIssues)" -ForegroundColor $(if ($overallStats.operationsWithIssues -gt 0) { "Yellow" } else { "Green" })
    Write-Host "`n  Reports saved to:" -ForegroundColor Gray
    Write-Host "    - Overall: $overallReportPath" -ForegroundColor Gray
    Write-Host "    - Per-Service: $perServiceDir\{serviceCode}\openapi-operations-validated.json" -ForegroundColor Gray
    
    return $overallReport
}
