# ======================================================
# Layer 5: Reverse-Logical-Technical Deep Analysis
# ======================================================
# Orchestrator Charter v1.0 - Comprehensive Code Analysis
# ======================================================

function Invoke-ReverseLogicalTechnicalAnalysis {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string[]]$KeyDirs,
        [Parameter(Mandatory = $true)]
        [psobject]$SSoTIndex
    )
    
    Write-Info "Running Reverse-Logical-Technical Deep Analysis (reverse, logical, technical, functional)."
    
    $analysis = [PSCustomObject]@{
        analysisId = [Guid]::NewGuid().ToString("N")
        timestamp  = (Get-Date).ToString("o")
        repoRoot   = $RepoRoot
        findings   = @{
            reverseAnalysis = @{
                orphanFiles     = @()
                unusedCode      = @()
                deadEnds        = @()
                missingDependencies = @()
            }
            logicalAnalysis = @{
                integrationGaps = @()
                missingFlows    = @()
                inconsistentStates = @()
            }
            technicalAnalysis = @{
                apiOrphans      = @()
                missingTests    = @()
                refactorCandidates = @()
            }
            functionalAnalysis = @{
                missingOperations = @()
                incompleteFlows   = @()
                architecturalGaps = @()
            }
        }
    }
    
    # Reverse Analysis: Find orphan files
    Write-Info "  - Reverse analysis: identifying orphan files and unused code..."
    foreach ($dir in $KeyDirs) {
        $dirPath = Join-Path $RepoRoot $dir
        if (-not (Test-Path $dirPath)) { continue }
        
        $files = Get-ChildItem -Path $dirPath -Recurse -File -ErrorAction SilentlyContinue |
            Select-Object -First 200
        
        foreach ($file in $files) {
            $relPath = $file.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            
            # Check if referenced in SSoT
            $referenced = $false
            if ($SSoTIndex -and $SSoTIndex.entries) {
                foreach ($entry in $SSoTIndex.entries) {
                    if ($entry.path -eq $relPath) {
                        $referenced = $true
                        break
                    }
                }
            }
            
            if (-not $referenced -and $file.Extension -in @(".ts", ".tsx", ".js", ".jsx")) {
                # Heuristic: file not in SSoT and not in recent git commits might be orphan
                $analysis.findings.reverseAnalysis.orphanFiles += [PSCustomObject]@{
                    path = $relPath
                    reason = "Not referenced in SSoT"
                    recommendation = "Review and move to legacy/ or ToBeRemoved/ if unused"
                }
            }
            
            # Check for test files without source
            if ($relPath -match "\.(test|spec)\.(ts|js|tsx|jsx)$") {
                $sourcePath = $relPath -replace "\.(test|spec)\.", "."
                if (-not (Test-Path (Join-Path $RepoRoot $sourcePath))) {
                    $analysis.findings.reverseAnalysis.unusedCode += [PSCustomObject]@{
                        path = $relPath
                        reason = "Test file without corresponding source"
                    }
                }
            }
        }
    }
    
    # Logical Analysis: Integration between services and operations
    Write-Info "  - Logical analysis: checking service integration and flows..."
    
    # Try to load OpenAPI and Traceability for logical analysis
    $openApiPath = Join-Path $RepoRoot "contracts/master/Master_OpenAPI.yaml"
    $tracePath = Join-Path $RepoRoot "contracts/trace/Master_TRACEABILITY.csv"
    
    if (Test-Path $openApiPath) {
        try {
            $openApiContent = Get-Content $openApiPath -Raw -ErrorAction SilentlyContinue
            # Count operations (simplified)
            $operationCount = ([regex]::Matches($openApiContent, "operationId:")).Count
            if ($operationCount -eq 0) {
                $analysis.findings.logicalAnalysis.integrationGaps += [PSCustomObject]@{
                    issue = "OpenAPI file exists but contains no operations"
                    recommendation = "Review OpenAPI file structure"
                }
            }
        } catch {
            $analysis.findings.logicalAnalysis.integrationGaps += [PSCustomObject]@{
                issue = "Failed to parse OpenAPI file"
                recommendation = "Check OpenAPI syntax"
            }
        }
    } else {
        $analysis.findings.logicalAnalysis.integrationGaps += [PSCustomObject]@{
            issue = "Master_OpenAPI.yaml not found"
            recommendation = "Create OpenAPI specification"
        }
    }
    
    if (Test-Path $tracePath) {
        try {
            $traceCsv = Import-Csv -Path $tracePath -ErrorAction SilentlyContinue
            if ($traceCsv.Count -eq 0) {
                $analysis.findings.logicalAnalysis.missingFlows += [PSCustomObject]@{
                    issue = "Traceability file exists but contains no entries"
                    recommendation = "Populate Traceability file"
                }
            }
        } catch {
            $analysis.findings.logicalAnalysis.integrationGaps += [PSCustomObject]@{
                issue = "Failed to parse Traceability file"
                recommendation = "Check CSV format"
            }
        }
    } else {
        $analysis.findings.logicalAnalysis.missingFlows += [PSCustomObject]@{
            issue = "Master_TRACEABILITY.csv not found"
            recommendation = "Create Traceability mapping"
        }
    }
    
    # Technical Analysis: Code quality, API parity, test coverage
    Write-Info "  - Technical analysis: checking API parity and code quality..."
    
    # Check for test files
    $testFiles = Get-ChildItem -Path $RepoRoot -Recurse -File -Filter "*.test.ts" -ErrorAction SilentlyContinue |
        Where-Object {
            $rel = $_.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            $top = ($rel -split '[\\/]', 2)[0]
            $top -notin @("node_modules", "dist", "build", ".git", "legacy", "ToBeRemoved")
        }
    
    $testCount = ($testFiles | Measure-Object).Count
    if ($testCount -eq 0) {
        $analysis.findings.technicalAnalysis.missingTests += [PSCustomObject]@{
            issue = "No test files found in repository"
            recommendation = "Add unit tests for critical operations"
        }
    }
    
    # Check for API controller files
    $controllerFiles = Get-ChildItem -Path $RepoRoot -Recurse -File -Filter "*.controller.ts" -ErrorAction SilentlyContinue |
        Where-Object {
            $rel = $_.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            $top = ($rel -split '[\\/]', 2)[0]
            $top -notin @("node_modules", "dist", "build", ".git", "legacy", "ToBeRemoved")
        }
    
    $controllerCount = ($controllerFiles | Measure-Object).Count
    if ($controllerCount -eq 0) {
        $analysis.findings.technicalAnalysis.apiOrphans += [PSCustomObject]@{
            issue = "No API controller files found"
            recommendation = "Verify backend service structure"
        }
    }
    
    # Functional Analysis: Missing operations, incomplete flows
    Write-Info "  - Functional analysis: identifying missing operations and flows..."
    
    # Check for operations universe
    $universePath = Join-Path $RepoRoot "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
    if (Test-Path $universePath) {
        try {
            $universeCsv = Import-Csv -Path $universePath -ErrorAction SilentlyContinue
            if ($universeCsv.Count -eq 0) {
                $analysis.findings.functionalAnalysis.missingOperations += [PSCustomObject]@{
                    issue = "Operations Universe file exists but contains no operations"
                    recommendation = "Populate Operations Universe"
                }
            }
        } catch {
            $analysis.findings.functionalAnalysis.architecturalGaps += [PSCustomObject]@{
                issue = "Failed to parse Operations Universe"
                recommendation = "Check CSV format"
            }
        }
    } else {
        $analysis.findings.functionalAnalysis.architecturalGaps += [PSCustomObject]@{
            issue = "Master_OPERATIONS_UNIVERSE_normalized.csv not found"
            recommendation = "Create Operations Universe catalog"
        }
    }
    
    # Deep Code Analysis (AST-based)
    Write-Info "  - Deep code analysis: running AST-based analysis..."
    try {
        $codeAnalysisPath = Join-Path (Split-Path -Parent $PSCommandPath) "code-analyzer.ps1"
        if (Test-Path $codeAnalysisPath) {
            . $codeAnalysisPath
            $codeAnalysis = Invoke-CodeAnalysis -RepoRoot $RepoRoot -KeyDirs $KeyDirs -MaxFiles 500
            
            # Merge code analysis findings
            $analysis.findings.technicalAnalysis.importIssues = $codeAnalysis.findings.importAnalysis
            $analysis.findings.technicalAnalysis.apiOrphans += $codeAnalysis.findings.apiAnalysis.undefinedEndpoints
            $analysis.findings.technicalAnalysis.missingTests += $codeAnalysis.findings.testAnalysis.untestedFiles
        }
    } catch {
        Write-Warn "Deep code analysis failed (optional): $_"
    }
    
    Write-Info "Reverse-Logical-Technical Deep Analysis completed."
    return $analysis
}

