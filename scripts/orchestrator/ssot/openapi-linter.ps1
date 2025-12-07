# ======================================================
# OpenAPI Linter - Syntax & Style Validation
# ======================================================
# Orchestrator Charter v1.0 - Point 24: OpenAPI Syntax & Style Validation
# ======================================================

function Invoke-OpenAPILinting {
    param(
        [Parameter(Mandatory = $true)]
        [string]$OpenAPIPath,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    Write-Info "Linting OpenAPI file: $OpenAPIPath"
    
    $lintResults = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        file = $OpenAPIPath
        syntaxErrors = @()
        styleIssues = @()
        namingIssues = @()
        consistencyIssues = @()
        warnings = @()
        passed = $true
    }
    
    if (-not (Test-Path $OpenAPIPath)) {
        $lintResults.passed = $false
        $lintResults.syntaxErrors += [PSCustomObject]@{
            severity = "error"
            message = "OpenAPI file not found: $OpenAPIPath"
            line = $null
        }
        return $lintResults
    }
    
    try {
        $content = Get-Content $OpenAPIPath -Raw -ErrorAction Stop
        
        # Basic YAML/JSON syntax validation
        try {
            if ($OpenAPIPath -match "\.yaml$|\.yml$") {
                # Try to parse as YAML
                if (Get-Module -ListAvailable -Name PowerShell-Yaml) {
                    Import-Module PowerShell-Yaml -ErrorAction SilentlyContinue
                    $yamlContent = ConvertFrom-Yaml -Yaml $content -ErrorAction Stop
                } else {
                    # Fallback: basic YAML structure check
                    if ($content -notmatch "openapi:\s*['\""]?3\.\d+['\""]?") {
                        $lintResults.syntaxErrors += [PSCustomObject]@{
                            severity = "error"
                            message = "Missing or invalid 'openapi' version field"
                            line = 1
                        }
                    }
                }
            } elseif ($OpenAPIPath -match "\.json$") {
                $jsonContent = $content | ConvertFrom-Json -ErrorAction Stop
            }
        } catch {
            $lintResults.passed = $false
            $lintResults.syntaxErrors += [PSCustomObject]@{
                severity = "error"
                message = "Syntax error: $_"
                line = $null
            }
        }
        
        # Check for required OpenAPI fields
        $requiredFields = @("openapi", "info", "paths")
        foreach ($field in $requiredFields) {
            if ($content -notmatch "$field\s*:") {
                $lintResults.syntaxErrors += [PSCustomObject]@{
                    severity = "error"
                    message = "Missing required field: $field"
                    line = $null
                }
                $lintResults.passed = $false
            }
        }
        
        # Check info object
        if ($content -match "info:\s*") {
            $infoFields = @("title", "version")
            foreach ($field in $infoFields) {
                if ($content -notmatch "^\s+$field\s*:") {
                    $lintResults.styleIssues += [PSCustomObject]@{
                        severity = "warning"
                        message = "Missing recommended info field: $field"
                        line = $null
                    }
                }
            }
        }
        
        # Naming validation
        # Check operationId naming (should be camelCase)
        $operationIdMatches = [regex]::Matches($content, "operationId:\s*['\""]([^'\""]+)['\""]")
        foreach ($match in $operationIdMatches) {
            $operationId = $match.Groups[1].Value
            if ($operationId -notmatch "^[a-z][a-zA-Z0-9]*$") {
                $lintResults.namingIssues += [PSCustomObject]@{
                    severity = "warning"
                    message = "operationId should be camelCase: $operationId"
                    operationId = $operationId
                }
            }
        }
        
        # Check path naming (should follow REST conventions)
        $pathMatches = [regex]::Matches($content, "^\s+/([^:]+):")
        foreach ($match in $pathMatches) {
            $path = $match.Groups[1].Value
            if ($path -match "[A-Z]") {
                $lintResults.namingIssues += [PSCustomObject]@{
                    severity = "warning"
                    message = "Path should be lowercase with hyphens: /$path"
                    path = "/$path"
                }
            }
        }
        
        # Consistency checks
        # Check for duplicate operationIds
        $operationIds = @()
        foreach ($match in $operationIdMatches) {
            $opId = $match.Groups[1].Value
            if ($operationIds -contains $opId) {
                $lintResults.consistencyIssues += [PSCustomObject]@{
                    severity = "error"
                    message = "Duplicate operationId: $opId"
                    operationId = $opId
                }
                $lintResults.passed = $false
            }
            $operationIds += $opId
        }
        
        # Check for missing descriptions
        $pathMatches = [regex]::Matches($content, "^\s+/([^:]+):")
        foreach ($match in $pathMatches) {
            $pathLine = $match.Value
            $pathContent = $content.Substring($content.IndexOf($pathLine))
            if ($pathContent -notmatch "description:\s*") {
                $lintResults.styleIssues += [PSCustomObject]@{
                    severity = "info"
                    message = "Path missing description: $($match.Groups[1].Value)"
                    path = "/$($match.Groups[1].Value)"
                }
            }
        }
        
        # Try Spectral if available
        if (Get-Command spectral -ErrorAction SilentlyContinue) {
            Write-Info "  - Running Spectral linting..."
            try {
                $spectralOutput = & spectral lint $OpenAPIPath 2>&1
                if ($LASTEXITCODE -ne 0) {
                    $spectralIssues = $spectralOutput | Where-Object { $_ -match "error|warning" }
                    foreach ($issue in $spectralIssues) {
                        $lintResults.warnings += [PSCustomObject]@{
                            severity = "warning"
                            message = "Spectral: $issue"
                            source = "spectral"
                        }
                    }
                }
            } catch {
                Write-Warn "Spectral linting failed: $_"
            }
        } else {
            Write-Info "  - Spectral not available. Install with: npm install -g @stoplight/spectral-cli"
        }
        
    } catch {
        $lintResults.passed = $false
        $lintResults.syntaxErrors += [PSCustomObject]@{
            severity = "error"
            message = "Failed to lint OpenAPI file: $_"
            line = $null
        }
    }
    
    if ($lintResults.syntaxErrors.Count -gt 0 -or $lintResults.consistencyIssues.Count -gt 0) {
        $lintResults.passed = $false
    }
    
    return $lintResults
}

function Invoke-TaskLintOpenAPI {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir
    )
    
    if ($Mode -eq "apply") {
        Write-Warn "Task=lint-openapi only supports Mode=analyze."
        return
    }
    
    Write-Info "Linting OpenAPI files (Point 24: Syntax & Style Validation)."
    
    # Find all OpenAPI files
    $openApiFiles = Get-ChildItem -Path $RepoRoot -Recurse -Include "*.openapi.yaml", "*.openapi.yml", "openapi.yaml", "openapi.yml", "openapi.json" -ErrorAction SilentlyContinue |
        Where-Object {
            $rel = $_.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            $top = ($rel -split '[\\/]', 2)[0]
            $top -notin @("node_modules", "dist", "build", ".git", "legacy", "ToBeRemoved")
        }
    
    $allLintResults = @()
    
    foreach ($file in $openApiFiles) {
        $lintResult = Invoke-OpenAPILinting -OpenAPIPath $file.FullName -RepoRoot $RepoRoot
        $allLintResults += $lintResult
    }
    
    $summary = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalFiles = $openApiFiles.Count
        passed = ($allLintResults | Where-Object { $_.passed }).Count
        failed = ($allLintResults | Where-Object { -not $_.passed }).Count
        totalErrors = ($allLintResults | ForEach-Object { $_.syntaxErrors.Count } | Measure-Object -Sum).Sum
        totalWarnings = ($allLintResults | ForEach-Object { $_.warnings.Count + $_.styleIssues.Count + $_.namingIssues.Count } | Measure-Object -Sum).Sum
        results = $allLintResults
    }
    
    $report = [PSCustomObject]@{
        type = "lint-openapi"
        mode = $Mode
        timestamp = (Get-Date).ToString("o")
        summary = $summary
    }
    
    $reportPath = Join-Path $ReportsDir ("lint-openapi-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".json")
    
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $report -Path $reportPath | Out-Null
    } else {
        $json = $report | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $reportPath -Encoding UTF8
    }
    
    Write-Info "OpenAPI linting completed: $($summary.passed)/$($summary.totalFiles) files passed"
    if ($summary.failed -gt 0) {
        Write-Warn "  - $($summary.failed) files failed, $($summary.totalErrors) errors, $($summary.totalWarnings) warnings"
    }
    Write-Host "Report saved to: $reportPath" -ForegroundColor Green
    
    return $summary
}

