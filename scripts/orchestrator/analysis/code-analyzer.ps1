# ======================================================
# Code Analyzer - AST-Based Analysis
# ======================================================
# Orchestrator Charter v1.0 - Deep Code Analysis
# ======================================================

function Invoke-CodeAnalysis {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string[]]$KeyDirs,
        [Parameter(Mandatory = $false)]
        [int]$MaxFiles = 500
    )
    
    Write-Info "Running deep code analysis (AST-based patterns)..."
    
    $analysis = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        findings = @{
            importAnalysis = @{
                unusedImports = @()
                missingImports = @()
                circularDependencies = @()
            }
            functionAnalysis = @{
                unusedFunctions = @()
                missingImplementations = @()
                duplicateFunctions = @()
            }
            apiAnalysis = @{
                undefinedEndpoints = @()
                missingControllers = @()
                orphanRoutes = @()
            }
            testAnalysis = @{
                untestedFiles = @()
                missingTestFiles = @()
                testCoverage = @{}
            }
        }
    }
    
    # Collect all TypeScript/JavaScript files
    $codeFiles = @()
    foreach ($dir in $KeyDirs) {
        $dirPath = Join-Path $RepoRoot $dir
        if (-not (Test-Path $dirPath)) { continue }
        
        $files = Get-ChildItem -Path $dirPath -Recurse -Include "*.ts", "*.tsx", "*.js", "*.jsx" -ErrorAction SilentlyContinue |
            Where-Object {
                $rel = $_.FullName.Replace($RepoRoot, "").TrimStart('\','/')
                $top = ($rel -split '[\\/]', 2)[0]
                $top -notin @("node_modules", "dist", "build", ".git", "legacy", "ToBeRemoved", "coverage")
            } | Select-Object -First $MaxFiles
        
        $codeFiles += $files
    }
    
    Write-Info "  Analyzing $($codeFiles.Count) code files..."
    
    # Import Analysis
    $importMap = @{}
    $exportMap = @{}
    
    foreach ($file in $codeFiles) {
        $relPath = $file.FullName.Replace($RepoRoot, "").TrimStart('\','/')
        $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
        
        if (-not $content) { continue }
        
        # Extract imports
        $importPattern = "(?:import|from)\s+['""]([^'""]+)['""]"
        $importMatches = [regex]::Matches($content, $importPattern)
        
        $imports = @()
        foreach ($match in $importMatches) {
            $importPath = $match.Groups[1].Value
            $imports += $importPath
        }
        
        $importMap[$relPath] = $imports
        
        # Extract exports
        $exportPattern = "(?:export\s+(?:default\s+)?(?:function|class|const|let|var|interface|type|enum)\s+(\w+))"
        $exportMatches = [regex]::Matches($content, $exportPattern)
        
        $exports = @()
        foreach ($match in $exportMatches) {
            $exports += $match.Groups[1].Value
        }
        
        $exportMap[$relPath] = $exports
    }
    
    # Check for unused imports (simplified - would need full AST for accuracy)
    foreach ($filePath in $importMap.Keys) {
        $imports = $importMap[$filePath]
        $fileContent = Get-Content (Join-Path $RepoRoot $filePath) -Raw -ErrorAction SilentlyContinue
        
        foreach ($import in $imports) {
            # Check if import is used (simplified check)
            $importName = ($import -split '/')[-1].Replace('.ts', '').Replace('.tsx', '').Replace('.js', '').Replace('.jsx', '')
            if ($fileContent -and $importName -and $fileContent -notmatch "\b$importName\b") {
                # Might be unused (false positives possible)
                $analysis.findings.importAnalysis.unusedImports += [PSCustomObject]@{
                    file = $filePath
                    import = $import
                    confidence = "low" # Would need full AST for high confidence
                }
            }
        }
    }
    
    # API Analysis: Find route definitions
    foreach ($file in $codeFiles) {
        $relPath = $file.FullName.Replace($RepoRoot, "").TrimStart('\','/')
        $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
        
        if (-not $content) { continue }
        
        # Check for route definitions (Express, Next.js, etc.)
        $routePatterns = @(
            "(?:router|app)\.(get|post|put|delete|patch)\s*\(['""]([^'""]+)['""]",
            "export\s+(?:default\s+)?(?:async\s+)?function\s+(GET|POST|PUT|DELETE|PATCH)",
            "export\s+const\s+(GET|POST|PUT|DELETE|PATCH)"
        )
        
        foreach ($pattern in $routePatterns) {
            $matches = [regex]::Matches($content, $pattern, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
            foreach ($match in $matches) {
                $method = $match.Groups[1].Value.ToUpper()
                $path = if ($match.Groups.Count -gt 2) { $match.Groups[2].Value } else { "unknown" }
                
                # Check if this route has a corresponding OpenAPI definition
                # (would need OpenAPI loaded for full check)
                $analysis.findings.apiAnalysis.undefinedEndpoints += [PSCustomObject]@{
                    file = $relPath
                    method = $method
                    path = $path
                    recommendation = "Verify this endpoint exists in OpenAPI spec"
                }
            }
        }
    }
    
    # Test Analysis
    $testFiles = Get-ChildItem -Path $RepoRoot -Recurse -Include "*.test.ts", "*.test.tsx", "*.spec.ts", "*.spec.tsx" -ErrorAction SilentlyContinue |
        Where-Object {
            $rel = $_.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            $top = ($rel -split '[\\/]', 2)[0]
            $top -notin @("node_modules", "dist", "build", ".git", "legacy", "ToBeRemoved")
        }
    
    $testFileMap = @{}
    foreach ($testFile in $testFiles) {
        $relPath = $testFile.FullName.Replace($RepoRoot, "").TrimStart('\','/')
        # Extract source file name from test file
        $sourcePath = $relPath -replace "\.(test|spec)\.(ts|tsx|js|jsx)$", ".$2"
        $testFileMap[$sourcePath] = $relPath
    }
    
    # Find source files without tests
    foreach ($file in $codeFiles) {
        $relPath = $file.FullName.Replace($RepoRoot, "").TrimStart('\','/')
        if ($relPath -match "\.(test|spec)\.(ts|tsx|js|jsx)$") { continue }
        if ($relPath -match "\.(d\.ts|config\.ts|setup\.ts)$") { continue }
        
        if (-not $testFileMap.ContainsKey($relPath)) {
            $analysis.findings.testAnalysis.untestedFiles += [PSCustomObject]@{
                file = $relPath
                recommendation = "Add test file: $($relPath -replace '\.(ts|tsx|js|jsx)$', '.test.$1')"
            }
        }
    }
    
    Write-Info "Code analysis completed: $($analysis.findings.importAnalysis.unusedImports.Count) unused imports, $($analysis.findings.apiAnalysis.undefinedEndpoints.Count) undefined endpoints, $($analysis.findings.testAnalysis.untestedFiles.Count) untested files"
    
    return $analysis
}

