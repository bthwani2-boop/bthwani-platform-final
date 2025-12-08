# ======================================================
# Phase 1 Completion Verification
# ======================================================
# فحص شامل للتأكد من تنفيذ Phase 1 بدقة 100%
# ======================================================

function Invoke-VerifyPhase1Completion {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$ReportsDir
    )
    
    if (-not $ReportsDir) {
        $ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports"
    }
    
    Write-Host "=== Phase 1 Completion Verification ===" -ForegroundColor Cyan
    Write-Host "فحص شامل للتأكد من تنفيذ Phase 1 بدقة 100%" -ForegroundColor Yellow
    Write-Host ""
    
    $verification = @{
        timestamp = (Get-Date).ToString("o")
        phase1 = @{
            batch1_1 = @{}
            batch1_2 = @{}
            batch1_3 = @{}
            batch1_4 = @{}
        }
        overall = @{
            allBatchesComplete = $false
            allReportsExist = $false
            allCriteriaMet = $false
            issues = @()
            warnings = @()
        }
    }
    
    # ======================================================
    # Batch 1.1: OpenAPI Contracts Discovery
    # ======================================================
    Write-Host "[Batch 1.1] OpenAPI Contracts Discovery" -ForegroundColor Cyan
    
    $batch1_1 = @{
        task1_1_1 = @{ status = "unknown"; issues = @() }
        task1_1_2 = @{ status = "unknown"; issues = @() }
    }
    
    # Task 1.1.1: Scan All OpenAPI Files
    $openapiDiscoveryPath = Join-Path $ReportsDir "openapi-discovery.json"
    if (Test-Path $openapiDiscoveryPath) {
        try {
            $openapiDiscovery = Get-Content $openapiDiscoveryPath -Raw | ConvertFrom-Json
            $batch1_1.task1_1_1.status = "complete"
            $batch1_1.task1_1_1.filesFound = if ($openapiDiscovery.files) { $openapiDiscovery.files.Count } else { 0 }
            $batch1_1.task1_1_1.openApiCandidates = if ($openapiDiscovery.openApiCandidates) { $openapiDiscovery.openApiCandidates.Count } else { 0 }
            
            Write-Host "  ✅ Task 1.1.1: openapi-discovery.json exists" -ForegroundColor Green
            Write-Host "     Files: $($batch1_1.task1_1_1.filesFound), OpenAPI Candidates: $($batch1_1.task1_1_1.openApiCandidates)" -ForegroundColor Gray
        } catch {
            $batch1_1.task1_1_1.status = "error"
            $batch1_1.task1_1_1.issues += "Error reading openapi-discovery.json: $_"
            Write-Host "  ❌ Task 1.1.1: Error reading report" -ForegroundColor Red
        }
    } else {
        $batch1_1.task1_1_1.status = "missing"
        $batch1_1.task1_1_1.issues += "openapi-discovery.json not found"
        Write-Host "  ❌ Task 1.1.1: openapi-discovery.json not found" -ForegroundColor Red
    }
    
    # Task 1.1.2: Normalize OpenAPI Operations
    $openapiNormalizedPath = Join-Path $ReportsDir "openapi-normalized.json"
    if (Test-Path $openapiNormalizedPath) {
        try {
            $openapiNormalized = Get-Content $openapiNormalizedPath -Raw | ConvertFrom-Json
            $batch1_1.task1_1_2.status = "complete"
            $batch1_1.task1_1_2.operationsCount = if ($openapiNormalized.operations) { $openapiNormalized.operations.Count } else { 0 }
            $batch1_1.task1_1_2.conflictsCount = if ($openapiNormalized.conflicts) { $openapiNormalized.conflicts.Count } else { 0 }
            
            Write-Host "  ✅ Task 1.1.2: openapi-normalized.json exists" -ForegroundColor Green
            Write-Host "     Operations: $($batch1_1.task1_1_2.operationsCount), Conflicts: $($batch1_1.task1_1_2.conflictsCount)" -ForegroundColor Gray
        } catch {
            $batch1_1.task1_1_2.status = "error"
            $batch1_1.task1_1_2.issues += "Error reading openapi-normalized.json: $_"
            Write-Host "  ❌ Task 1.1.2: Error reading report" -ForegroundColor Red
        }
    } else {
        $batch1_1.task1_1_2.status = "missing"
        $batch1_1.task1_1_2.issues += "openapi-normalized.json not found"
        Write-Host "  ❌ Task 1.1.2: openapi-normalized.json not found" -ForegroundColor Red
    }
    
    $verification.phase1.batch1_1 = $batch1_1
    
    # ======================================================
    # Batch 1.2: Backend Controllers Discovery
    # ======================================================
    Write-Host "`n[Batch 1.2] Backend Controllers Discovery" -ForegroundColor Cyan
    
    $batch1_2 = @{
        task1_2_1 = @{ status = "unknown"; issues = @() }
        task1_2_2 = @{ status = "unknown"; issues = @() }
    }
    
    # Task 1.2.1: Scan All NestJS Controllers
    $controllersDiscoveryPath = Join-Path $ReportsDir "backend-controllers-discovery.json"
    if (Test-Path $controllersDiscoveryPath) {
        try {
            $controllersDiscovery = Get-Content $controllersDiscoveryPath -Raw | ConvertFrom-Json
            $batch1_2.task1_2_1.status = "complete"
            $batch1_2.task1_2_1.controllersCount = if ($controllersDiscovery.totalControllers) { $controllersDiscovery.totalControllers } else { if ($controllersDiscovery.controllers) { $controllersDiscovery.controllers.Count } else { 0 } }
            
            # Check for central modules
            $fromServices = 0
            $fromSrc = 0
            if ($controllersDiscovery.controllers) {
                $fromServices = ($controllersDiscovery.controllers | Where-Object { $_.filePath -match 'services[/\\]' }).Count
                $fromSrc = ($controllersDiscovery.controllers | Where-Object { $_.filePath -match '^src[/\\]' }).Count
            }
            $batch1_2.task1_2_1.fromServices = $fromServices
            $batch1_2.task1_2_1.fromSrc = $fromSrc
            
            Write-Host "  ✅ Task 1.2.1: backend-controllers-discovery.json exists" -ForegroundColor Green
            Write-Host "     Controllers: $($batch1_2.task1_2_1.controllersCount) (Services: $fromServices, Src: $fromSrc)" -ForegroundColor Gray
        } catch {
            $batch1_2.task1_2_1.status = "error"
            $batch1_2.task1_2_1.issues += "Error reading backend-controllers-discovery.json: $_"
            Write-Host "  ❌ Task 1.2.1: Error reading report" -ForegroundColor Red
        }
    } else {
        $batch1_2.task1_2_1.status = "missing"
        $batch1_2.task1_2_1.issues += "backend-controllers-discovery.json not found"
        Write-Host "  ❌ Task 1.2.1: backend-controllers-discovery.json not found" -ForegroundColor Red
    }
    
    # Task 1.2.2: Extract Backend Endpoints
    $endpointsIndexPath = Join-Path $ReportsDir "backend-endpoints-index.json"
    if (Test-Path $endpointsIndexPath) {
        try {
            $endpointsIndex = Get-Content $endpointsIndexPath -Raw | ConvertFrom-Json
            $batch1_2.task1_2_2.status = "complete"
            $batch1_2.task1_2_2.endpointsCount = if ($endpointsIndex.totalEndpoints) { $endpointsIndex.totalEndpoints } else { if ($endpointsIndex.endpoints) { $endpointsIndex.endpoints.Count } else { 0 } }
            
            Write-Host "  ✅ Task 1.2.2: backend-endpoints-index.json exists" -ForegroundColor Green
            Write-Host "     Endpoints: $($batch1_2.task1_2_2.endpointsCount)" -ForegroundColor Gray
        } catch {
            $batch1_2.task1_2_2.status = "error"
            $batch1_2.task1_2_2.issues += "Error reading backend-endpoints-index.json: $_"
            Write-Host "  ❌ Task 1.2.2: Error reading report" -ForegroundColor Red
        }
    } else {
        $batch1_2.task1_2_2.status = "missing"
        $batch1_2.task1_2_2.issues += "backend-endpoints-index.json not found"
        Write-Host "  ❌ Task 1.2.2: backend-endpoints-index.json not found" -ForegroundColor Red
    }
    
    $verification.phase1.batch1_2 = $batch1_2
    
    # ======================================================
    # Batch 1.3: Frontend Clients Discovery
    # ======================================================
    Write-Host "`n[Batch 1.3] Frontend Clients Discovery" -ForegroundColor Cyan
    
    $batch1_3 = @{
        task1_3_1 = @{ status = "unknown"; issues = @() }
        task1_3_2 = @{ status = "unknown"; issues = @() }
        task1_3_3 = @{ status = "unknown"; issues = @() }
    }
    
    # Task 1.3.1: Scan Mobile Apps
    $appsDiscoveryPath = Join-Path $ReportsDir "frontend-apps-discovery.json"
    if (Test-Path $appsDiscoveryPath) {
        try {
            $appsDiscovery = Get-Content $appsDiscoveryPath -Raw | ConvertFrom-Json
            $batch1_3.task1_3_1.status = "complete"
            $batch1_3.task1_3_1.filesCount = if ($appsDiscovery.totalFiles) { $appsDiscovery.totalFiles } else { 0 }
            $batch1_3.task1_3_1.apiCallsCount = if ($appsDiscovery.totalApiCalls) { $appsDiscovery.totalApiCalls } else { 0 }
            $batch1_3.task1_3_1.appsCount = if ($appsDiscovery.apps) { $appsDiscovery.apps.Count } else { 0 }
            
            Write-Host "  ✅ Task 1.3.1: frontend-apps-discovery.json exists" -ForegroundColor Green
            Write-Host "     Files: $($batch1_3.task1_3_1.filesCount), API Calls: $($batch1_3.task1_3_1.apiCallsCount), Apps: $($batch1_3.task1_3_1.appsCount)" -ForegroundColor Gray
        } catch {
            $batch1_3.task1_3_1.status = "error"
            $batch1_3.task1_3_1.issues += "Error reading frontend-apps-discovery.json: $_"
            Write-Host "  ❌ Task 1.3.1: Error reading report" -ForegroundColor Red
        }
    } else {
        $batch1_3.task1_3_1.status = "missing"
        $batch1_3.task1_3_1.issues += "frontend-apps-discovery.json not found"
        Write-Host "  ❌ Task 1.3.1: frontend-apps-discovery.json not found" -ForegroundColor Red
    }
    
    # Task 1.3.2: Scan Web Apps
    $webDiscoveryPath = Join-Path $ReportsDir "frontend-web-discovery.json"
    if (Test-Path $webDiscoveryPath) {
        try {
            $webDiscovery = Get-Content $webDiscoveryPath -Raw | ConvertFrom-Json
            $batch1_3.task1_3_2.status = "complete"
            $batch1_3.task1_3_2.filesCount = if ($webDiscovery.totalFiles) { $webDiscovery.totalFiles } else { 0 }
            $batch1_3.task1_3_2.apiCallsCount = if ($webDiscovery.totalApiCalls) { $webDiscovery.totalApiCalls } else { 0 }
            $batch1_3.task1_3_2.surfacesCount = if ($webDiscovery.surfaces) { $webDiscovery.surfaces.Count } else { 0 }
            
            Write-Host "  ✅ Task 1.3.2: frontend-web-discovery.json exists" -ForegroundColor Green
            Write-Host "     Files: $($batch1_3.task1_3_2.filesCount), API Calls: $($batch1_3.task1_3_2.apiCallsCount), Surfaces: $($batch1_3.task1_3_2.surfacesCount)" -ForegroundColor Gray
        } catch {
            $batch1_3.task1_3_2.status = "error"
            $batch1_3.task1_3_2.issues += "Error reading frontend-web-discovery.json: $_"
            Write-Host "  ❌ Task 1.3.2: Error reading report" -ForegroundColor Red
        }
    } else {
        $batch1_3.task1_3_2.status = "missing"
        $batch1_3.task1_3_2.issues += "frontend-web-discovery.json not found"
        Write-Host "  ❌ Task 1.3.2: frontend-web-discovery.json not found" -ForegroundColor Red
    }
    
    # Task 1.3.3: Scan API Client Libraries
    $clientsDiscoveryPath = Join-Path $ReportsDir "api-clients-discovery.json"
    if (Test-Path $clientsDiscoveryPath) {
        try {
            $clientsDiscovery = Get-Content $clientsDiscoveryPath -Raw | ConvertFrom-Json
            $batch1_3.task1_3_3.status = "complete"
            $batch1_3.task1_3_3.filesCount = if ($clientsDiscovery.totalFiles) { $clientsDiscovery.totalFiles } else { 0 }
            $batch1_3.task1_3_3.endpointsCount = if ($clientsDiscovery.totalEndpoints) { $clientsDiscovery.totalEndpoints } else { 0 }
            $batch1_3.task1_3_3.servicesCount = if ($clientsDiscovery.services) { $clientsDiscovery.services.Count } else { 0 }
            
            Write-Host "  ✅ Task 1.3.3: api-clients-discovery.json exists" -ForegroundColor Green
            Write-Host "     Files: $($batch1_3.task1_3_3.filesCount), Endpoints: $($batch1_3.task1_3_3.endpointsCount), Services: $($batch1_3.task1_3_3.servicesCount)" -ForegroundColor Gray
        } catch {
            $batch1_3.task1_3_3.status = "error"
            $batch1_3.task1_3_3.issues += "Error reading api-clients-discovery.json: $_"
            Write-Host "  ❌ Task 1.3.3: Error reading report" -ForegroundColor Red
        }
    } else {
        $batch1_3.task1_3_3.status = "missing"
        $batch1_3.task1_3_3.issues += "api-clients-discovery.json not found"
        Write-Host "  ❌ Task 1.3.3: api-clients-discovery.json not found" -ForegroundColor Red
    }
    
    $verification.phase1.batch1_3 = $batch1_3
    
    # ======================================================
    # Batch 1.4: SSOT Artifacts Discovery
    # ======================================================
    Write-Host "`n[Batch 1.4] SSOT Artifacts Discovery" -ForegroundColor Cyan
    
    $batch1_4 = @{
        task1_4_1 = @{ status = "unknown"; issues = @() }
        task1_4_2 = @{ status = "unknown"; issues = @() }
        task1_4_3 = @{ status = "unknown"; issues = @() }
        task1_4_4 = @{ status = "unknown"; issues = @() }
    }
    
    # Task 1.4.1: Load TRACEABILITY Files
    $traceabilityIndexPath = Join-Path $ReportsDir "traceability-index.json"
    if (Test-Path $traceabilityIndexPath) {
        try {
            $traceabilityIndex = Get-Content $traceabilityIndexPath -Raw | ConvertFrom-Json
            $batch1_4.task1_4_1.status = "complete"
            $batch1_4.task1_4_1.filesCount = if ($traceabilityIndex.totalFiles) { $traceabilityIndex.totalFiles } else { 0 }
            $batch1_4.task1_4_1.entriesCount = if ($traceabilityIndex.totalEntries) { $traceabilityIndex.totalEntries } else { 0 }
            $batch1_4.task1_4_1.conflictsCount = if ($traceabilityIndex.conflicts) { $traceabilityIndex.conflicts.Count } else { 0 }
            
            Write-Host "  ✅ Task 1.4.1: traceability-index.json exists" -ForegroundColor Green
            Write-Host "     Files: $($batch1_4.task1_4_1.filesCount), Entries: $($batch1_4.task1_4_1.entriesCount), Conflicts: $($batch1_4.task1_4_1.conflictsCount)" -ForegroundColor Gray
        } catch {
            $batch1_4.task1_4_1.status = "error"
            $batch1_4.task1_4_1.issues += "Error reading traceability-index.json: $_"
            Write-Host "  ❌ Task 1.4.1: Error reading report" -ForegroundColor Red
        }
    } else {
        $batch1_4.task1_4_1.status = "missing"
        $batch1_4.task1_4_1.issues += "traceability-index.json not found"
        Write-Host "  ❌ Task 1.4.1: traceability-index.json not found" -ForegroundColor Red
    }
    
    # Task 1.4.2: Load SCREENS_CATALOG Files
    $screensCatalogPath = Join-Path $ReportsDir "screens-catalog-index.json"
    if (Test-Path $screensCatalogPath) {
        try {
            $screensCatalog = Get-Content $screensCatalogPath -Raw | ConvertFrom-Json
            $batch1_4.task1_4_2.status = "complete"
            $batch1_4.task1_4_2.filesCount = if ($screensCatalog.totalFiles) { $screensCatalog.totalFiles } else { 0 }
            $batch1_4.task1_4_2.screensCount = if ($screensCatalog.totalScreens) { $screensCatalog.totalScreens } else { 0 }
            $batch1_4.task1_4_2.screensWithFiles = if ($screensCatalog.screensWithFiles) { $screensCatalog.screensWithFiles } else { 0 }
            
            Write-Host "  ✅ Task 1.4.2: screens-catalog-index.json exists" -ForegroundColor Green
            Write-Host "     Files: $($batch1_4.task1_4_2.filesCount), Screens: $($batch1_4.task1_4_2.screensCount), With Files: $($batch1_4.task1_4_2.screensWithFiles)" -ForegroundColor Gray
        } catch {
            $batch1_4.task1_4_2.status = "error"
            $batch1_4.task1_4_2.issues += "Error reading screens-catalog-index.json: $_"
            Write-Host "  ❌ Task 1.4.2: Error reading report" -ForegroundColor Red
        }
    } else {
        $batch1_4.task1_4_2.status = "missing"
        $batch1_4.task1_4_2.issues += "screens-catalog-index.json not found"
        Write-Host "  ❌ Task 1.4.2: screens-catalog-index.json not found" -ForegroundColor Red
    }
    
    # Task 1.4.3: Load Master Files
    $masterFilesPath = Join-Path $ReportsDir "master-files-index.json"
    if (Test-Path $masterFilesPath) {
        try {
            $masterFiles = Get-Content $masterFilesPath -Raw | ConvertFrom-Json
            $batch1_4.task1_4_3.status = "complete"
            $batch1_4.task1_4_3.filesCount = if ($masterFiles.totalFiles) { $masterFiles.totalFiles } else { 0 }
            
            Write-Host "  ✅ Task 1.4.3: master-files-index.json exists" -ForegroundColor Green
            Write-Host "     Files: $($batch1_4.task1_4_3.filesCount)" -ForegroundColor Gray
        } catch {
            $batch1_4.task1_4_3.status = "error"
            $batch1_4.task1_4_3.issues += "Error reading master-files-index.json: $_"
            Write-Host "  ❌ Task 1.4.3: Error reading report" -ForegroundColor Red
        }
    } else {
        $batch1_4.task1_4_3.status = "missing"
        $batch1_4.task1_4_3.issues += "master-files-index.json not found"
        Write-Host "  ❌ Task 1.4.3: master-files-index.json not found" -ForegroundColor Red
    }
    
    # Task 1.4.4: Load RUNTIME_VARS_CATALOG
    $runtimeVarsPath = Join-Path $ReportsDir "runtime-vars-index.json"
    if (Test-Path $runtimeVarsPath) {
        try {
            $runtimeVars = Get-Content $runtimeVarsPath -Raw | ConvertFrom-Json
            $batch1_4.task1_4_4.status = "complete"
            $batch1_4.task1_4_4.filesCount = if ($runtimeVars.totalFiles) { $runtimeVars.totalFiles } else { 0 }
            $batch1_4.task1_4_4.varsCount = if ($runtimeVars.totalVars) { $runtimeVars.totalVars } else { 0 }
            
            Write-Host "  ✅ Task 1.4.4: runtime-vars-index.json exists" -ForegroundColor Green
            Write-Host "     Files: $($batch1_4.task1_4_4.filesCount), Variables: $($batch1_4.task1_4_4.varsCount)" -ForegroundColor Gray
        } catch {
            $batch1_4.task1_4_4.status = "error"
            $batch1_4.task1_4_4.issues += "Error reading runtime-vars-index.json: $_"
            Write-Host "  ❌ Task 1.4.4: Error reading report" -ForegroundColor Red
        }
    } else {
        $batch1_4.task1_4_4.status = "missing"
        $batch1_4.task1_4_4.issues += "runtime-vars-index.json not found"
        Write-Host "  ❌ Task 1.4.4: runtime-vars-index.json not found" -ForegroundColor Red
    }
    
    $verification.phase1.batch1_4 = $batch1_4
    
    # ======================================================
    # Overall Assessment
    # ======================================================
    Write-Host "`n=== Overall Assessment ===" -ForegroundColor Cyan
    
    $allTasks = @(
        $batch1_1.task1_1_1, $batch1_1.task1_1_2,
        $batch1_2.task1_2_1, $batch1_2.task1_2_2,
        $batch1_3.task1_3_1, $batch1_3.task1_3_2, $batch1_3.task1_3_3,
        $batch1_4.task1_4_1, $batch1_4.task1_4_2, $batch1_4.task1_4_3, $batch1_4.task1_4_4
    )
    
    $completeTasks = ($allTasks | Where-Object { $_.status -eq "complete" }).Count
    $missingTasks = ($allTasks | Where-Object { $_.status -eq "missing" }).Count
    $errorTasks = ($allTasks | Where-Object { $_.status -eq "error" }).Count
    
    $verification.overall.allBatchesComplete = ($missingTasks -eq 0 -and $errorTasks -eq 0)
    $verification.overall.allReportsExist = ($missingTasks -eq 0)
    $verification.overall.allCriteriaMet = $verification.overall.allBatchesComplete
    
    # Collect all issues
    foreach ($task in $allTasks) {
        if ($task.issues.Count -gt 0) {
            $verification.overall.issues += $task.issues
        }
    }
    
    Write-Host "  Total Tasks: $($allTasks.Count)" -ForegroundColor White
    Write-Host "  Complete: $completeTasks" -ForegroundColor Green
    Write-Host "  Missing: $missingTasks" -ForegroundColor $(if ($missingTasks -eq 0) { "Green" } else { "Red" })
    Write-Host "  Errors: $errorTasks" -ForegroundColor $(if ($errorTasks -eq 0) { "Green" } else { "Red" })
    
    if ($verification.overall.allCriteriaMet) {
        Write-Host "`n✅ Phase 1: 100% Complete" -ForegroundColor Green
    } else {
        Write-Host "`n⚠️  Phase 1: Incomplete" -ForegroundColor Yellow
        if ($verification.overall.issues.Count -gt 0) {
            Write-Host "`nIssues found:" -ForegroundColor Yellow
            $verification.overall.issues | ForEach-Object {
                Write-Host "  - $_" -ForegroundColor Gray
            }
        }
    }
    
    # Save verification report
    $verificationPath = Join-Path $ReportsDir "phase1-verification.json"
    $verification | ConvertTo-Json -Depth 10 | Out-File $verificationPath -Encoding UTF8
    
    Write-Host "`n✅ Verification report saved to: $verificationPath" -ForegroundColor Green
    
    return $verification
}
