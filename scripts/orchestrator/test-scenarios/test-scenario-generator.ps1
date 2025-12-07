# ======================================================
# Test Scenario Generator
# ======================================================
# Orchestrator Charter v1.0 - Test Scenarios Layer
# ======================================================

function Generate-TestScenarios {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [psobject]$OperationsUniverse,
        [Parameter(Mandatory = $false)]
        [psobject]$OpenAPI = $null
    )
    
    Write-Info "Generating test scenarios from operations..."
    
    $scenarios = [PSCustomObject]@{
        version = "1.0"
        generatedAt = (Get-Date).ToString("o")
        scenarios = @()
    }
    
    foreach ($op in $OperationsUniverse.operations) {
        $operationKey = $op.operation_key
        $serviceCode = $op.service_code
        
        # Find corresponding OpenAPI operation
        $openApiOp = $null
        if ($OpenAPI -and $OpenAPI.operations) {
            $openApiOp = $OpenAPI.operations | Where-Object { 
                $_.operationId -eq $operationKey -or 
                $_.path -like "*$operationKey*" 
            } | Select-Object -First 1
        }
        
        # Generate test scenarios based on operation type
        $scenario = [PSCustomObject]@{
            operation_key = $operationKey
            service_code = $serviceCode
            operation_name = $op.operation_name
            testTypes = @()
            testTools = @()
            scenarios = @()
        }
        
        # Unit Test Scenario
        $scenario.testTypes += "unit"
        $scenario.testTools += "jest"
        $scenario.scenarios += [PSCustomObject]@{
            type = "unit"
            name = "Test $operationKey - Unit"
            description = "Unit test for $($op.operation_name)"
            testFile = "tests/unit/$serviceCode/$operationKey.test.ts"
            assertions = @(
                "Should execute $operationKey successfully",
                "Should handle errors gracefully",
                "Should validate input parameters"
            )
        }
        
        # Integration Test Scenario (if OpenAPI endpoint exists)
        if ($openApiOp) {
            $scenario.testTypes += "integration"
            $scenario.testTools += "jest"
            $scenario.scenarios += [PSCustomObject]@{
                type = "integration"
                name = "Test $operationKey - API Integration"
                description = "Integration test for $($openApiOp.method) $($openApiOp.path)"
                testFile = "tests/integration/$serviceCode/$operationKey.integration.test.ts"
                endpoint = "$($openApiOp.method) $($openApiOp.path)"
                assertions = @(
                    "Should return 200 OK for valid request",
                    "Should return appropriate error for invalid input",
                    "Should validate response schema"
                )
            }
        }
        
        # E2E Test Scenario (if UI surface exists)
        if ($op.category -match "user|partner|captain") {
            $scenario.testTypes += "e2e"
            $scenario.testTools += "playwright"
            $scenario.scenarios += [PSCustomObject]@{
                type = "e2e"
                name = "Test $operationKey - E2E"
                description = "End-to-end test for $($op.operation_name)"
                testFile = "tests/e2e/$operationKey.e2e.spec.ts"
                flow = @(
                    "Navigate to screen",
                    "Execute $operationKey",
                    "Verify result",
                    "Verify UI state"
                )
            }
        }
        
        $scenarios.scenarios += $scenario
    }
    
    # Save scenario manifest
    $manifestPath = Join-Path $RepoRoot "contracts/test/SCENARIO_MANIFEST.json"
    $manifestDir = Split-Path -Parent $manifestPath
    if (-not (Test-Path $manifestDir)) {
        New-Item -ItemType Directory -Path $manifestDir -Force | Out-Null
    }
    
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $scenarios -Path $manifestPath
    } else {
        $json = $scenarios | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $manifestPath -Encoding UTF8
    }
    
    Write-Info "Generated $($scenarios.scenarios.Count) test scenarios"
    Write-Host "Scenario manifest saved to: $manifestPath" -ForegroundColor Green
    
    return $scenarios
}

function Invoke-TaskGenerateTestScenarios {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir
    )
    
    if ($Mode -eq "apply") {
        Write-Warn "Task=generate-test-scenarios only supports Mode=analyze."
        return
    }
    
    Write-Info "Generating test scenarios from operations..."
    
    # Load operations universe
    $dataLoaderPath = Join-Path $RepoRoot "scripts/orchestrator/blol/data-loader.ps1"
    if (Test-Path $dataLoaderPath) {
        . $dataLoaderPath
        $operationsUniverse = Load-OperationsUniverse -RepoRoot $RepoRoot
        $openAPI = Load-OpenAPI -RepoRoot $RepoRoot
    } else {
        Write-Warn "data-loader.ps1 not found. Cannot generate scenarios."
        return
    }
    
    $scenarios = Generate-TestScenarios -RepoRoot $RepoRoot -OperationsUniverse $operationsUniverse -OpenAPI $openAPI
    
    $report = [PSCustomObject]@{
        type = "generate-test-scenarios"
        mode = $Mode
        timestamp = (Get-Date).ToString("o")
        scenariosCount = $scenarios.scenarios.Count
        manifestPath = Join-Path $RepoRoot "contracts/test/SCENARIO_MANIFEST.json"
    }
    
    $reportPath = Join-Path $ReportsDir ("test-scenarios-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".json")
    
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $report -Path $reportPath | Out-Null
    } else {
        $json = $report | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $reportPath -Encoding UTF8
    }
    
    Write-Info "Test scenarios generated."
}

function Invoke-TaskRunScenariosForOperation {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $false)]
        [string]$OperationKey = $null,
        [Parameter(Mandatory = $false)]
        [string]$TestType = "unit",
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir
    )
    
    if ($Mode -eq "apply") {
        Write-Warn "Task=run-scenarios-for-operation only supports Mode=analyze."
        return
    }
    
    $manifestPath = Join-Path $RepoRoot "contracts/test/SCENARIO_MANIFEST.json"
    if (-not (Test-Path $manifestPath)) {
        Write-Warn "SCENARIO_MANIFEST.json not found. Run generate-test-scenarios first."
        return
    }
    
    try {
        $manifest = Get-Content $manifestPath -Raw | ConvertFrom-Json
    } catch {
        Write-Warn "Failed to load scenario manifest: $_"
        return
    }
    
    Write-Info "Running test scenarios for operation: $OperationKey (type: $TestType)"
    
    $results = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        operationKey = $OperationKey
        testType = $TestType
        executed = @()
        skipped = @()
        errors = @()
    }
    
    # Find scenarios for operation
    $operationScenarios = $manifest.scenarios | Where-Object { 
        $_.operation_key -eq $OperationKey 
    }
    
    if ($operationScenarios.Count -eq 0) {
        Write-Warn "No scenarios found for operation: $OperationKey"
        return $results
    }
    
    foreach ($scenario in $operationScenarios) {
        $matchingScenarios = $scenario.scenarios | Where-Object { $_.type -eq $TestType }
        
        foreach ($testScenario in $matchingScenarios) {
            $testFile = Join-Path $RepoRoot $testScenario.testFile
            
            if (-not (Test-Path $testFile)) {
                $results.skipped += [PSCustomObject]@{
                    scenario = $testScenario.name
                    reason = "Test file not found: $($testScenario.testFile)"
                }
                continue
            }
            
            # Try to run test (depends on test framework)
            $testTool = $scenario.testTools | Where-Object { $_ -eq "jest" -or $_ -eq "playwright" } | Select-Object -First 1
            
            if ($testTool -eq "jest") {
                try {
                    Push-Location $RepoRoot | Out-Null
                    $testOutput = npm test -- $testFile 2>&1
                    Pop-Location | Out-Null
                    
                    $results.executed += [PSCustomObject]@{
                        scenario = $testScenario.name
                        tool = $testTool
                        status = if ($LASTEXITCODE -eq 0) { "passed" } else { "failed" }
                        output = $testOutput
                    }
                } catch {
                    $results.errors += [PSCustomObject]@{
                        scenario = $testScenario.name
                        error = $_.Exception.Message
                    }
                    try { Pop-Location | Out-Null } catch { }
                }
            } else {
                $results.skipped += [PSCustomObject]@{
                    scenario = $testScenario.name
                    reason = "Test tool not supported: $testTool"
                }
            }
        }
    }
    
    Write-Info "Test execution completed: $($results.executed.Count) executed, $($results.skipped.Count) skipped, $($results.errors.Count) errors"
    
    return $results
}

function Calculate-TestCoverage {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [psobject]$OperationsUniverse,
        [Parameter(Mandatory = $true)]
        [psobject]$ScenarioManifest
    )
    
    # Point 45: Test Coverage Metrics
    Write-Info "Calculating test coverage metrics..."
    
    $coverage = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        metrics = @{
            totalOperations = $OperationsUniverse.operations.Count
            operationsWithTests = 0
            operationsWithUnitTests = 0
            operationsWithIntegrationTests = 0
            operationsWithE2ETests = 0
            criticalPathsWithTests = 0
        }
        percentages = @{}
    }
    
    # Count operations with test scenarios
    foreach ($op in $OperationsUniverse.operations) {
        $opScenarios = $ScenarioManifest.scenarios | Where-Object {
            $_.operation_key -eq $op.operation_key
        } | Select-Object -First 1
        
        if ($opScenarios) {
            $coverage.metrics.operationsWithTests++
            
            if ($opScenarios.testTypes -contains "unit") {
                $coverage.metrics.operationsWithUnitTests++
            }
            if ($opScenarios.testTypes -contains "integration") {
                $coverage.metrics.operationsWithIntegrationTests++
            }
            if ($opScenarios.testTypes -contains "e2e") {
                $coverage.metrics.operationsWithE2ETests++
            }
        }
    }
    
    # Calculate percentages
    $totalOps = $coverage.metrics.totalOperations
    if ($totalOps -gt 0) {
        $coverage.percentages = [PSCustomObject]@{
            overallCoverage = [Math]::Round(($coverage.metrics.operationsWithTests / $totalOps) * 100, 1)
            unitTestCoverage = [Math]::Round(($coverage.metrics.operationsWithUnitTests / $totalOps) * 100, 1)
            integrationTestCoverage = [Math]::Round(($coverage.metrics.operationsWithIntegrationTests / $totalOps) * 100, 1)
            e2eTestCoverage = [Math]::Round(($coverage.metrics.operationsWithE2ETests / $totalOps) * 100, 1)
        }
    }
    
    # Check critical paths (Auth, Payments, Wallet, etc.)
    $criticalOps = $OperationsUniverse.operations | Where-Object {
        $opKey = $_.operation_key
        $opKey -match "auth|payment|wallet|escrow|financial" -or
        $_.category -match "critical|security|financial"
    }
    
    $criticalWithTests = 0
    foreach ($criticalOp in $criticalOps) {
        $hasTest = $ScenarioManifest.scenarios | Where-Object {
            $_.operation_key -eq $criticalOp.operation_key
        } | Select-Object -First 1
        
        if ($hasTest) { $criticalWithTests++ }
    }
    
    $coverage.metrics.criticalPathsWithTests = $criticalWithTests
    if ($criticalOps.Count -gt 0) {
        $coverage.percentages.criticalPathCoverage = [Math]::Round(($criticalWithTests / $criticalOps.Count) * 100, 1)
    }
    
    Write-Info "Test coverage calculated:"
    Write-Info "  - Overall: $($coverage.percentages.overallCoverage)%"
    Write-Info "  - Unit: $($coverage.percentages.unitTestCoverage)%"
    Write-Info "  - Integration: $($coverage.percentages.integrationTestCoverage)%"
    Write-Info "  - E2E: $($coverage.percentages.e2eTestCoverage)%"
    Write-Info "  - Critical paths: $($coverage.percentages.criticalPathCoverage)%"
    
    return $coverage
}

function Test-RegressionGuardrails {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [psobject]$Plan
    )
    
    # Point 46: Regression Guardrails
    Write-Info "Checking regression guardrails..."
    
    $guardrails = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        passed = $true
        checks = @{
            hasMinimumTests = $false
            criticalPathsTested = $false
            buildPasses = $false
        }
        recommendations = @()
    }
    
    # Check if plan affects critical paths
    $affectsCritical = $false
    foreach ($op in $Plan.operations) {
        $target = if ($op.targetRel) { $op.targetRel } else { $op.target }
        if ($target -match "auth|payment|wallet|escrow|financial|security") {
            $affectsCritical = $true
            break
        }
    }
    
    if ($affectsCritical) {
        # Check for test files
        $testFiles = Get-ChildItem -Path $RepoRoot -Recurse -Include "*.test.ts", "*.spec.ts" -ErrorAction SilentlyContinue |
            Where-Object {
                $rel = $_.FullName.Replace($RepoRoot, "").TrimStart('\','/')
                $top = ($rel -split '[\\/]', 2)[0]
                $top -notin @("node_modules", "dist", "build", ".git", "legacy", "ToBeRemoved")
            }
        
        if ($testFiles.Count -gt 0) {
            $guardrails.checks.hasMinimumTests = $true
        } else {
            $guardrails.passed = $false
            $guardrails.recommendations += "Critical paths affected but no tests found. Add regression tests before Apply."
        }
    }
    
    # Build verification (Point 44)
    if (Test-Path (Join-Path $RepoRoot "package.json")) {
        try {
            Push-Location $RepoRoot | Out-Null
            $buildCheck = npm run build 2>&1
            Pop-Location | Out-Null
            
            if ($LASTEXITCODE -eq 0) {
                $guardrails.checks.buildPasses = $true
            } else {
                $guardrails.passed = $false
                $guardrails.recommendations += "Build failed. Fix build errors before Apply."
            }
        } catch {
            Write-Warn "Build check failed: $_"
            try { Pop-Location | Out-Null } catch { }
        }
    }
    
    return $guardrails
}

function Link-TestFailuresToOperations {
    param(
        [Parameter(Mandatory = $true)]
        [string]$TestOutput,
        [Parameter(Mandatory = $true)]
        [psobject]$ScenarioManifest
    )
    
    # Point 47: Link Test Failures to Operations
    $failures = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        linkedFailures = @()
    }
    
    # Parse test output for failures (Jest format)
    $failurePattern = "FAIL\s+([^\s]+)"
    $failureMatches = [regex]::Matches($TestOutput, $failurePattern)
    
    foreach ($match in $failureMatches) {
        $testFile = $match.Groups[1].Value
        
        # Find operation from test file path
        $operation = $null
        foreach ($scenario in $ScenarioManifest.scenarios) {
            $matchingScenario = $scenario.scenarios | Where-Object {
                $_.testFile -like "*$testFile*"
            } | Select-Object -First 1
            
            if ($matchingScenario) {
                $operation = $scenario.operation_key
                break
            }
        }
        
        $failures.linkedFailures += [PSCustomObject]@{
            testFile = $testFile
            operation_key = $operation
            failureType = "test_failure"
            recommendation = if ($operation) { "Fix test for operation: $operation" } else { "Review test file: $testFile" }
        }
    }
    
    return $failures
}

function Test-ApplyBlockedWithoutTests {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$Plan,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    # Point 48: Block Apply Without Minimum Tests
    $policy = [PSCustomObject]@{
        blockApply = $false
        reason = $null
    }
    
    # Check if plan affects critical paths
    $affectsCritical = $false
    foreach ($op in $Plan.operations) {
        $target = if ($op.targetRel) { $op.targetRel } else { $op.target }
        if ($target -match "auth|payment|wallet|escrow|financial|security") {
            $affectsCritical = $true
            break
        }
    }
    
    if ($affectsCritical) {
        # Check for test files in affected areas
        $testFiles = Get-ChildItem -Path $RepoRoot -Recurse -Include "*.test.ts", "*.spec.ts" -ErrorAction SilentlyContinue |
            Where-Object {
                $rel = $_.FullName.Replace($RepoRoot, "").TrimStart('\','/')
                $top = ($rel -split '[\\/]', 2)[0]
                $top -notin @("node_modules", "dist", "build", ".git", "legacy", "ToBeRemoved")
            }
        
        if ($testFiles.Count -eq 0) {
            $policy.blockApply = $true
            $policy.reason = "Critical paths affected but no tests found. Add minimum regression tests before Apply."
        }
    }
    
    return $policy
}

