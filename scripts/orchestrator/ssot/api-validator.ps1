# ======================================================
# API Validator - OpenAPI vs Code Parity
# ======================================================
# Orchestrator Charter v1.0 - Point 23: validate-apis-from-openapi
# ======================================================

function Invoke-TaskValidateApisFromOpenAPI {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir
    )
    
    if ($Mode -eq "apply") {
        Write-Warn "Task=validate-apis-from-openapi only supports Mode=analyze."
        return
    }
    
    Write-Info "Validating API parity: OpenAPI operations vs backend routes."
    
    # Load OpenAPI
    $dataLoaderPath = Join-Path $RepoRoot "scripts/orchestrator/blol/data-loader.ps1"
    if (Test-Path $dataLoaderPath) {
        . $dataLoaderPath
        $openAPI = Load-OpenAPI -RepoRoot $RepoRoot
    } else {
        Write-Warn "data-loader.ps1 not found. Cannot validate APIs."
        return
    }
    
    $validation = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        findings = @{
            openApiOperations = $openAPI.operations.Count
            backendRoutes = 0
            matchedRoutes = @()
            orphanOpenApi = @()
            orphanBackend = @()
        }
    }
    
    # Discover backend routes (Express, Next.js, NestJS, etc.)
    $routeFiles = Get-ChildItem -Path $RepoRoot -Recurse -Include "*.ts", "*.js", "*.tsx" -ErrorAction SilentlyContinue |
        Where-Object {
            $rel = $_.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            $top = ($rel -split '[\\/]', 2)[0]
            $top -notin @("node_modules", "dist", "build", ".git", "legacy", "ToBeRemoved", "coverage")
        } | Select-Object -First 500
    
    $backendRoutes = @()
    
    foreach ($file in $routeFiles) {
        $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
        if (-not $content) { continue }
        
        # Express routes: router.get('/path', ...) or app.get('/path', ...)
        $expressPattern = "(?:router|app)\.(get|post|put|delete|patch)\s*\(['""]([^'""]+)['""]"
        $expressMatches = [regex]::Matches($content, $expressPattern, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
        
        foreach ($match in $expressMatches) {
            $method = $match.Groups[1].Value.ToUpper()
            $path = $match.Groups[2].Value
            
            $backendRoutes += [PSCustomObject]@{
                method = $method
                path = $path
                file = $file.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            }
        }
        
        # Next.js API routes: export async function GET/POST/etc.
        $nextJsPattern = "export\s+(?:async\s+)?function\s+(GET|POST|PUT|DELETE|PATCH)\s*\([^)]*\)"
        $nextJsMatches = [regex]::Matches($content, $nextJsPattern, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
        
        foreach ($match in $nextJsMatches) {
            $method = $match.Groups[1].Value
            # Extract path from file structure (Next.js app directory)
            $relPath = $file.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            $path = if ($relPath -match "app[/\\](.+)[/\\]route\.ts") {
                "/$($matches[1])"
            } else {
                "unknown"
            }
            
            $backendRoutes += [PSCustomObject]@{
                method = $method
                path = $path
                file = $relPath
            }
        }
    }
    
    $validation.findings.backendRoutes = $backendRoutes.Count
    
    # Match OpenAPI operations with backend routes
    foreach ($op in $openAPI.operations) {
        $matched = $backendRoutes | Where-Object {
            $_.method -eq $op.method -and
            ($_.path -eq $op.path -or $_.path -like "*$($op.path)*")
        } | Select-Object -First 1
        
        if ($matched) {
            $validation.findings.matchedRoutes += [PSCustomObject]@{
                operationId = $op.operationId
                method = $op.method
                path = $op.path
                backendFile = $matched.file
            }
        } else {
            $validation.findings.orphanOpenApi += [PSCustomObject]@{
                operationId = $op.operationId
                method = $op.method
                path = $op.path
                recommendation = "Backend route not found. Verify implementation or remove from OpenAPI."
            }
        }
    }
    
    # Find backend routes without OpenAPI definitions
    foreach ($route in $backendRoutes) {
        $matched = $openAPI.operations | Where-Object {
            $_.method -eq $route.method -and
            ($_.path -eq $route.path -or $_.path -like "*$($route.path)*")
        } | Select-Object -First 1
        
        if (-not $matched) {
            $validation.findings.orphanBackend += [PSCustomObject]@{
                method = $route.method
                path = $route.path
                file = $route.file
                recommendation = "Add to OpenAPI spec or mark as internal/legacy."
            }
        }
    }
    
    $report = [PSCustomObject]@{
        type = "validate-apis-from-openapi"
        mode = $Mode
        timestamp = (Get-Date).ToString("o")
        validation = $validation
    }
    
    $reportPath = Join-Path $ReportsDir ("validate-apis-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".json")
    
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $report -Path $reportPath | Out-Null
    } else {
        $json = $report | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $reportPath -Encoding UTF8
    }
    
    Write-Info "API validation completed: $($validation.findings.matchedRoutes.Count) matched, $($validation.findings.orphanOpenApi.Count) orphan OpenAPI, $($validation.findings.orphanBackend.Count) orphan backend routes"
    Write-Host "Report saved to: $reportPath" -ForegroundColor Green
    
    return $validation
}

