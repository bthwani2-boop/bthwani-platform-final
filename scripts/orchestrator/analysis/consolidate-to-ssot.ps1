# ======================================================
# Consolidate Discoveries to SSOT
# ======================================================
# دمج جميع الإنجازات في SSOT العالمي
# - OpenAPI Operations
# - Backend Endpoints
# - External Intake Operations
# ======================================================

function Invoke-ConsolidateToSSOT {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$ReportsDir,
        
        [Parameter(Mandatory = $false)]
        [string]$MasterSSOTDir
    )
    
    if (-not $ReportsDir) {
        $ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports"
    }
    
    if (-not $MasterSSOTDir) {
        $MasterSSOTDir = Join-Path $RepoRoot "registry" "master"
    }
    
    Write-Host "=== Consolidate Discoveries to SSOT ===" -ForegroundColor Cyan
    
    # Load all discoveries
    Write-Host "`nLoading discoveries..." -ForegroundColor Gray
    
    # 1. OpenAPI Operations
    $openapiPath = Join-Path $ReportsDir "openapi-normalized.json"
    $openapiOperations = @()
    if (Test-Path $openapiPath) {
        $openapiData = Get-Content $openapiPath -Raw | ConvertFrom-Json
        $openapiOperations = $openapiData.operations
        Write-Host "  ✅ Loaded $($openapiOperations.Count) OpenAPI operations" -ForegroundColor Green
    } else {
        Write-Warning "  ⚠️  OpenAPI normalized report not found"
    }
    
    # 2. Backend Endpoints
    $backendPath = Join-Path $ReportsDir "backend-endpoints-index.json"
    $backendEndpoints = @()
    if (Test-Path $backendPath) {
        $backendData = Get-Content $backendPath -Raw | ConvertFrom-Json
        $backendEndpoints = $backendData.endpoints
        Write-Host "  ✅ Loaded $($backendEndpoints.Count) Backend endpoints" -ForegroundColor Green
    } else {
        Write-Warning "  ⚠️  Backend endpoints report not found"
    }
    
    # 3. External Intake Operations
    $externalPath = Join-Path $RepoRoot "registry" "intake" "EXTERNAL_INTAKE_OPERATIONS.csv"
    $externalOperations = @()
    if (Test-Path $externalPath) {
        $externalData = Import-Csv $externalPath -Encoding UTF8
        $externalOperations = $externalData
        Write-Host "  ✅ Loaded $($externalOperations.Count) External intake operations" -ForegroundColor Green
    } else {
        Write-Warning "  ⚠️  External intake CSV not found"
    }
    
    # Load existing Master_OPERATIONS_UNIVERSE.csv
    $masterPath = Join-Path $MasterSSOTDir "Master_OPERATIONS_UNIVERSE.csv"
    $existingOperations = @()
    $existingOpsMap = @{}
    
    if (Test-Path $masterPath) {
        $existingData = Import-Csv $masterPath -Encoding UTF8
        $existingOperations = $existingData
        Write-Host "  ✅ Loaded $($existingOperations.Count) existing operations from Master SSOT" -ForegroundColor Green
        
        # Build map for deduplication
        foreach ($op in $existingOperations) {
            $key = if ($op.op_uid) { $op.op_uid } else { "$($op.service_code):$($op.http_method):$($op.path_or_route)" }
            $existingOpsMap[$key] = $op
        }
    } else {
        Write-Warning "  ⚠️  Master_OPERATIONS_UNIVERSE.csv not found, will create new"
    }
    
    # Consolidate operations
    Write-Host "`nConsolidating operations..." -ForegroundColor Gray
    $consolidatedOps = @()
    $newOps = @()
    $updatedOps = @()
    $seenKeys = @{}
    
    # Helper function to normalize service code
    function Normalize-ServiceCode {
        param([string]$serviceCode)
        if (-not $serviceCode) { return "UNKNOWN" }
        $code = $serviceCode.ToUpper()
        if ($code -match '^SRV-') {
            return $code -replace '^SRV-', ''
        }
        return $code
    }
    
    # Helper function to build op_uid
    function Build-OperationUID {
        param(
            [string]$serviceCode,
            [string]$httpMethod,
            [string]$path
        )
        $normalizedService = Normalize-ServiceCode $serviceCode
        $normalizedPath = $path -replace '^/api/', '' -replace '^/', ''
        return "${normalizedService}:${httpMethod}:${path}"
    }
    
    # Process OpenAPI operations
    foreach ($op in $openapiOperations) {
        $serviceCode = Normalize-ServiceCode $op.serviceCode
        $httpMethod = $op.method.ToUpper()
        $path = $op.pathNormalized
        $opUid = Build-OperationUID $serviceCode $httpMethod $path
        
        if (-not $seenKeys.ContainsKey($opUid)) {
            $consolidatedOp = [PSCustomObject]@{
                op_uid = $opUid
                op_type = "api"
                service_code = $serviceCode
                http_method = $httpMethod
                path_or_route = $path
                surface_id = if ($op.xSurfaceId) { $op.xSurfaceId } else { "" }
                dashboard_tab_id = ""
                action_id = if ($op.operationId) { $op.operationId } else { "" }
                source_file = $op.sourceFilePath
                is_from_openapi = "true"
                is_from_code = "false"
                is_from_ui = "false"
                extracted_at = (Get-Date).ToString("o")
                consolidated_at = (Get-Date).ToString("o")
                priority_score = 100
                duplicate_group = ""
                conflict_resolved = "false"
                category = "openapi_contract"
                complexity_score = ""
                service_domain = ""
            }
            
            $consolidatedOps += $consolidatedOp
            $seenKeys[$opUid] = $true
            
            if (-not $existingOpsMap.ContainsKey($opUid)) {
                $newOps += $consolidatedOp
            } else {
                $updatedOps += $consolidatedOp
            }
        }
    }
    
    # Process Backend endpoints
    foreach ($endpoint in $backendEndpoints) {
        $serviceCode = Normalize-ServiceCode $endpoint.serviceCode
        $httpMethod = $endpoint.httpMethod.ToUpper()
        $path = $endpoint.fullPath
        $opUid = Build-OperationUID $serviceCode $httpMethod $path
        
        if (-not $seenKeys.ContainsKey($opUid)) {
            $consolidatedOp = [PSCustomObject]@{
                op_uid = $opUid
                op_type = "api"
                service_code = $serviceCode
                http_method = $httpMethod
                path_or_route = $path
                surface_id = ""
                dashboard_tab_id = ""
                action_id = if ($endpoint.operationId) { $endpoint.operationId } else { "" }
                source_file = $endpoint.controllerFile
                is_from_openapi = "false"
                is_from_code = "true"
                is_from_ui = "false"
                extracted_at = (Get-Date).ToString("o")
                consolidated_at = (Get-Date).ToString("o")
                priority_score = 100
                duplicate_group = ""
                conflict_resolved = "false"
                category = "backend_implementation"
                complexity_score = ""
                service_domain = ""
            }
            
            $consolidatedOps += $consolidatedOp
            $seenKeys[$opUid] = $true
            
            if (-not $existingOpsMap.ContainsKey($opUid)) {
                $newOps += $consolidatedOp
            } else {
                $updatedOps += $consolidatedOp
            }
        }
    }
    
    # Process External intake operations
    foreach ($extOp in $externalOperations) {
        $serviceCode = Normalize-ServiceCode $extOp.ServiceCode
        if (-not $serviceCode -or $serviceCode -eq "UNKNOWN") {
            # Try to infer from path
            if ($extOp.Path -match '/api/(\w+)') {
                $serviceCode = $Matches[1].ToUpper()
            }
        }
        
        $httpMethod = $extOp.HttpMethod.ToUpper()
        $path = $extOp.Path
        $opUid = Build-OperationUID $serviceCode $httpMethod $path
        
        if (-not $seenKeys.ContainsKey($opUid)) {
            $consolidatedOp = [PSCustomObject]@{
                op_uid = $opUid
                op_type = "api"
                service_code = $serviceCode
                http_method = $httpMethod
                path_or_route = $path
                surface_id = ""
                dashboard_tab_id = ""
                action_id = if ($extOp.OperationName) { $extOp.OperationName } else { "" }
                source_file = $extOp.File
                is_from_openapi = "false"
                is_from_code = "true"
                is_from_ui = "false"
                extracted_at = (Get-Date).ToString("o")
                consolidated_at = (Get-Date).ToString("o")
                priority_score = 100
                duplicate_group = ""
                conflict_resolved = "false"
                category = "external_intake"
                complexity_score = ""
                service_domain = ""
            }
            
            $consolidatedOps += $consolidatedOp
            $seenKeys[$opUid] = $true
            
            if (-not $existingOpsMap.ContainsKey($opUid)) {
                $newOps += $consolidatedOp
            } else {
                $updatedOps += $consolidatedOp
            }
        }
    }
    
    # Merge with existing operations (preserve existing data, update with new)
    $finalOps = @()
    $existingOpsProcessed = @{}
    
    # Add/update with new discoveries
    foreach ($newOp in $consolidatedOps) {
        if ($existingOpsMap.ContainsKey($newOp.op_uid)) {
            # Update existing operation
            $existing = $existingOpsMap[$newOp.op_uid]
            $existingOpsProcessed[$newOp.op_uid] = $true
            
            # Merge: keep existing data, update with new if missing
            $merged = [PSCustomObject]@{
                op_uid = $newOp.op_uid
                op_type = if ($existing.op_type) { $existing.op_type } else { $newOp.op_type }
                service_code = if ($existing.service_code) { $existing.service_code } else { $newOp.service_code }
                http_method = if ($existing.http_method) { $existing.http_method } else { $newOp.http_method }
                path_or_route = if ($existing.path_or_route) { $existing.path_or_route } else { $newOp.path_or_route }
                surface_id = if ($existing.surface_id) { $existing.surface_id } else { $newOp.surface_id }
                dashboard_tab_id = if ($existing.dashboard_tab_id) { $existing.dashboard_tab_id } else { $newOp.dashboard_tab_id }
                action_id = if ($existing.action_id) { $existing.action_id } else { $newOp.action_id }
                source_file = if ($existing.source_file) { $existing.source_file } else { $newOp.source_file }
                is_from_openapi = if ($existing.is_from_openapi -eq "true" -or $newOp.is_from_openapi -eq "true") { "true" } else { "false" }
                is_from_code = if ($existing.is_from_code -eq "true" -or $newOp.is_from_code -eq "true") { "true" } else { "false" }
                is_from_ui = if ($existing.is_from_ui) { $existing.is_from_ui } else { $newOp.is_from_ui }
                extracted_at = if ($existing.extracted_at) { $existing.extracted_at } else { $newOp.extracted_at }
                consolidated_at = (Get-Date).ToString("o")
                priority_score = if ($existing.priority_score) { $existing.priority_score } else { $newOp.priority_score }
                duplicate_group = if ($existing.duplicate_group) { $existing.duplicate_group } else { $newOp.duplicate_group }
                conflict_resolved = if ($existing.conflict_resolved) { $existing.conflict_resolved } else { $newOp.conflict_resolved }
                category = if ($existing.category) { $existing.category } else { $newOp.category }
                complexity_score = if ($existing.complexity_score) { $existing.complexity_score } else { $newOp.complexity_score }
                service_domain = if ($existing.service_domain) { $existing.service_domain } else { $newOp.service_domain }
            }
            $finalOps += $merged
        } else {
            # New operation
            $finalOps += $newOp
        }
    }
    
    # Add existing operations that weren't updated
    foreach ($existingOp in $existingOperations) {
        $key = if ($existingOp.op_uid) { $existingOp.op_uid } else { "$($existingOp.service_code):$($existingOp.http_method):$($existingOp.path_or_route)" }
        if (-not $existingOpsProcessed.ContainsKey($key)) {
            $finalOps += $existingOp
        }
    }
    
    # Save consolidated Master SSOT
    $outputPath = Join-Path $MasterSSOTDir "Master_OPERATIONS_UNIVERSE.csv"
    $finalOps | Export-Csv -Path $outputPath -Encoding UTF8 -NoTypeInformation
    Write-Host "`n✅ Consolidated Master SSOT saved to: $outputPath" -ForegroundColor Green
    
    # Generate summary
    $summary = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalOperations = $finalOps.Count
        existingOperations = $existingOperations.Count
        newOperations = $newOps.Count
        updatedOperations = $updatedOps.Count
        fromOpenAPI = ($finalOps | Where-Object { $_.is_from_openapi -eq "true" }).Count
        fromBackend = ($finalOps | Where-Object { $_.is_from_code -eq "true" }).Count
        fromExternalIntake = ($finalOps | Where-Object { $_.category -eq "external_intake" }).Count
    }
    
    $summaryPath = Join-Path $ReportsDir "ssot-consolidation-summary.json"
    $summary | ConvertTo-Json -Depth 10 | Out-File $summaryPath -Encoding UTF8
    Write-Host "✅ Consolidation summary saved to: $summaryPath" -ForegroundColor Green
    
    Write-Host "`n=== Consolidation Summary ===" -ForegroundColor Cyan
    Write-Host "  Total Operations: $($summary.totalOperations)" -ForegroundColor White
    Write-Host "  Existing: $($summary.existingOperations)" -ForegroundColor Gray
    Write-Host "  New: $($summary.newOperations)" -ForegroundColor Green
    Write-Host "  Updated: $($summary.updatedOperations)" -ForegroundColor Yellow
    Write-Host "  From OpenAPI: $($summary.fromOpenAPI)" -ForegroundColor Cyan
    Write-Host "  From Backend: $($summary.fromBackend)" -ForegroundColor Magenta
    Write-Host "  From External: $($summary.fromExternalIntake)" -ForegroundColor Yellow
    
    return $summary
}
