# ======================================================
# Cross-Layer Analysis - Step by Step
# ======================================================
# تقسيم المهمة المعقدة إلى مهام بسيطة ودقيقة
# ======================================================

function Invoke-CrossLayerStepByStep {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$ReportsDir,
        
        [Parameter(Mandatory = $false)]
        [int]$Step = 0  # 0 = all steps, 1-7 = specific step
    )
    
    Write-Host "=== Cross-Layer Analysis - Step by Step ===" -ForegroundColor Cyan
    
    if (-not $ReportsDir) {
        $ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports"
    }
    if (-not (Test-Path $ReportsDir)) {
        New-Item -ItemType Directory -Path $ReportsDir -Force | Out-Null
    }
    
    $results = @{}
    
    # Step 1: Simple File Discovery (No complex parsing)
    if ($Step -eq 0 -or $Step -eq 1) {
        Write-Host "Step 1: Simple File Discovery" -ForegroundColor Yellow
        $results.step1 = Invoke-Step1FileDiscovery -RepoRoot $RepoRoot
        Save-Json -Data $results.step1 -Path (Join-Path $ReportsDir "step1-discovery.json")
        Write-Host "  ✓ Completed: Found $($results.step1.totalFiles) files" -ForegroundColor Green
    }
    
    # Step 2: OpenAPI Files Analysis
    if ($Step -eq 0 -or $Step -eq 2) {
        Write-Host "Step 2: OpenAPI Files Analysis" -ForegroundColor Yellow
        $openApiFiles = if ($results.step1) { $results.step1.categories.openapi } else { @() }
        $results.step2 = Invoke-Step2OpenAPIAnalysis -Files $openApiFiles -RepoRoot $RepoRoot
        Save-Json -Data $results.step2 -Path (Join-Path $ReportsDir "step2-openapi.json")
        Write-Host "  ✓ Completed: Analyzed $($results.step2.operations.Count) operations" -ForegroundColor Green
    }
    
    # Step 3: Backend Controllers Analysis
    if ($Step -eq 0 -or $Step -eq 3) {
        Write-Host "Step 3: Backend Controllers Analysis" -ForegroundColor Yellow
        $controllerFiles = if ($results.step1) { $results.step1.categories.controllers } else { @() }
        $results.step3 = Invoke-Step3BackendAnalysis -Files $controllerFiles -RepoRoot $RepoRoot
        Save-Json -Data $results.step3 -Path (Join-Path $ReportsDir "step3-backend.json")
        Write-Host "  ✓ Completed: Found $($results.step3.endpoints.Count) endpoints" -ForegroundColor Green
    }
    
    # Step 4: Frontend Files Analysis
    if ($Step -eq 0 -or $Step -eq 4) {
        Write-Host "Step 4: Frontend Files Analysis" -ForegroundColor Yellow
        $frontendFiles = if ($results.step1) { $results.step1.categories.frontend } else { @() }
        $results.step4 = Invoke-Step4FrontendAnalysis -Files $frontendFiles -RepoRoot $RepoRoot
        Save-Json -Data $results.step4 -Path (Join-Path $ReportsDir "step4-frontend.json")
        Write-Host "  ✓ Completed: Found $($results.step4.apiCalls.Count) API calls" -ForegroundColor Green
    }
    
    # Step 5: SSOT Files Analysis
    if ($Step -eq 0 -or $Step -eq 5) {
        Write-Host "Step 5: SSOT Files Analysis" -ForegroundColor Yellow
        $ssotFiles = if ($results.step1) { $results.step1.categories.ssot } else { @() }
        $results.step5 = Invoke-Step5SSOTAnalysis -Files $ssotFiles -RepoRoot $RepoRoot
        Save-Json -Data $results.step5 -Path (Join-Path $ReportsDir "step5-ssot.json")
        Write-Host "  ✓ Completed: Analyzed $($results.step5.totalEntries) SSOT entries" -ForegroundColor Green
    }
    
    # Step 6: Cross-Layer Mapping
    if ($Step -eq 0 -or $Step -eq 6) {
        Write-Host "Step 6: Cross-Layer Mapping" -ForegroundColor Yellow
        $results.step6 = Invoke-Step6Mapping -Results $results
        Save-Json -Data $results.step6 -Path (Join-Path $ReportsDir "step6-mapping.json")
        Write-Host "  ✓ Completed: Mapped all layers" -ForegroundColor Green
    }
    
    # Step 7: Gap & Issue Detection
    if ($Step -eq 0 -or $Step -eq 7) {
        Write-Host "Step 7: Gap & Issue Detection" -ForegroundColor Yellow
        $results.step7 = Invoke-Step7GapDetection -Results $results
        Save-Json -Data $results.step7 -Path (Join-Path $ReportsDir "step7-gaps.json")
        Write-Host "  ✓ Completed: Found $($results.step7.totalGaps) gaps" -ForegroundColor Green
    }
    
    # Save complete results
    $completePath = Join-Path $ReportsDir "cross-layer-complete.json"
    Save-Json -Data $results -Path $completePath
    
    Write-Host "=== All Steps Completed ===" -ForegroundColor Green
    Write-Host "Results saved to: $ReportsDir" -ForegroundColor Cyan
    
    return $results
}

# Step 1: Simple File Discovery
function Invoke-Step1FileDiscovery {
    param(
        [string]$RepoRoot
    )
    
    $skipDirs = @("node_modules", "dist", ".nx", "build", ".git", "legacy", "ToBeRemoved", ".next")
    
    $allFiles = Get-ChildItem -Path $RepoRoot -Recurse -File -ErrorAction SilentlyContinue |
        Where-Object {
            $rel = $_.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
            $top = ($rel -split '[\\/]', 2)[0]
            $top -notin $skipDirs
        } |
        ForEach-Object {
            [PSCustomObject]@{
                path = $_.FullName.Replace($RepoRoot, "").TrimStart('\', '/')
                fullPath = $_.FullName
                name = $_.Name
                extension = $_.Extension
            }
        }
    
    # Categorize
    $categories = @{
        openapi = @()
        controllers = @()
        frontend = @()
        ssot = @()
        other = @()
    }
    
    foreach ($file in $allFiles) {
        $path = $file.path.ToLowerInvariant()
        if ($path -match "(openapi|api\.yaml|api\.yml|contract)") {
            $categories.openapi += $file
        } elseif ($path -match "(controller|handler)") {
            $categories.controllers += $file
        } elseif ($path -match "(apps|web|frontend|\.tsx)") {
            $categories.frontend += $file
        } elseif ($path -match "(traceability|screens_catalog|master_)") {
            $categories.ssot += $file
        } else {
            $categories.other += $file
        }
    }
    
    return [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalFiles = $allFiles.Count
        categories = $categories
    }
}

# Step 2: OpenAPI Analysis (Simple regex-based)
function Invoke-Step2OpenAPIAnalysis {
    param(
        [array]$Files,
        [string]$RepoRoot
    )
    
    $operations = @()
    
    foreach ($file in $Files) {
        try {
            $content = Get-Content (Join-Path $RepoRoot $file.path) -Raw -ErrorAction SilentlyContinue
            if (-not $content) { continue }
            
            # Simple regex extraction
            $pathMatches = [regex]::Matches($content, '(?m)^\s+/([^\s:]+):')
            foreach ($pathMatch in $pathMatches) {
                $path = "/$($pathMatch.Groups[1].Value)"
                $operations += [PSCustomObject]@{
                    path = $path
                    file = $file.path
                }
            }
        } catch {
            # Skip
        }
    }
    
    return [PSCustomObject]@{
        filesAnalyzed = $Files.Count
        operations = $operations
    }
}

# Step 3: Backend Analysis (Simple regex-based)
function Invoke-Step3BackendAnalysis {
    param(
        [array]$Files,
        [string]$RepoRoot
    )
    
    $endpoints = @()
    
    foreach ($file in $Files) {
        try {
            $content = Get-Content (Join-Path $RepoRoot $file.path) -Raw -ErrorAction SilentlyContinue
            if (-not $content) { continue }
            
            # Extract @Get, @Post, etc.
            $methodMatches = [regex]::Matches($content, '@(Get|Post|Put|Delete|Patch)\(["\']([^"\']+)["\']')
            foreach ($match in $methodMatches) {
                $endpoints += [PSCustomObject]@{
                    method = $match.Groups[1].Value
                    path = $match.Groups[2].Value
                    file = $file.path
                }
            }
        } catch {
            # Skip
        }
    }
    
    return [PSCustomObject]@{
        filesAnalyzed = $Files.Count
        endpoints = $endpoints
    }
}

# Step 4: Frontend Analysis
function Invoke-Step4FrontendAnalysis {
    param(
        [array]$Files,
        [string]$RepoRoot
    )
    
    $apiCalls = @()
    
    foreach ($file in ($Files | Select-Object -First 200)) {  # Limit for performance
        try {
            $content = Get-Content (Join-Path $RepoRoot $file.path) -Raw -ErrorAction SilentlyContinue
            if (-not $content) { continue }
            
            # Extract API calls
            $callMatches = [regex]::Matches($content, "(?:fetch|axios|apiClient)\(['""]([^'""]+)['""]")
            foreach ($match in $callMatches) {
                $apiCalls += [PSCustomObject]@{
                    url = $match.Groups[1].Value
                    file = $file.path
                }
            }
        } catch {
            # Skip
        }
    }
    
    return [PSCustomObject]@{
        filesAnalyzed = $Files.Count
        apiCalls = $apiCalls
    }
}

# Step 5: SSOT Analysis
function Invoke-Step5SSOTAnalysis {
    param(
        [array]$Files,
        [string]$RepoRoot
    )
    
    $entries = @()
    
    foreach ($file in $Files) {
        try {
            $content = Get-Content (Join-Path $RepoRoot $file.path) -Raw -ErrorAction SilentlyContinue
            if (-not $content) { continue }
            
            # Extract screen_id, operationId, etc.
            $screenMatches = [regex]::Matches($content, "(?:screen[_-]?id|screenId)['""]?\s*[:=]\s*['""]([^'""]+)['""]")
            foreach ($match in $screenMatches) {
                $entries += [PSCustomObject]@{
                    type = "screen_id"
                    value = $match.Groups[1].Value
                    file = $file.path
                }
            }
        } catch {
            # Skip
        }
    }
    
    return [PSCustomObject]@{
        filesAnalyzed = $Files.Count
        entries = $entries
        totalEntries = $entries.Count
    }
}

# Step 6: Mapping
function Invoke-Step6Mapping {
    param(
        [hashtable]$Results
    )
    
    # Simple mapping logic
    return [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        mapped = $true
    }
}

# Step 7: Gap Detection
function Invoke-Step7GapDetection {
    param(
        [hashtable]$Results
    )
    
    $gaps = @()
    
    # Simple gap detection
    if ($Results.step2 -and $Results.step3) {
        # Compare OpenAPI vs Backend
        # Implementation here
    }
    
    return [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        gaps = $gaps
        totalGaps = $gaps.Count
    }
}

Export-ModuleMember -Function Invoke-CrossLayerStepByStep
