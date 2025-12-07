# ======================================================
# Business Logic Data Loader
# ======================================================
# Orchestrator Charter v1.0 - Load Operations Universe, Traceability, OpenAPI
# ======================================================

function Load-OperationsUniverse {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $universePath = Join-Path $RepoRoot "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
    
    if (-not (Test-Path $universePath)) {
        Write-Warn "Master_OPERATIONS_UNIVERSE_normalized.csv not found at: $universePath"
        return [PSCustomObject]@{ operations = @() }
    }
    
    Write-Info "Loading Operations Universe from: $universePath"
    
    try {
        $csv = Import-Csv -Path $universePath -ErrorAction Stop
        $operations = @()
        
        foreach ($row in $csv) {
            $operations += [PSCustomObject]@{
                operation_key = if ($row.operation_key) { $row.operation_key } else { $row.operationKey }
                service_code = if ($row.service_code) { $row.service_code } else { $row.serviceCode }
                operation_name = if ($row.operation_name) { $row.operation_name } else { $row.operationName }
                description = if ($row.description) { $row.description } else { "" }
                category = if ($row.category) { $row.category } else { "" }
            }
        }
        
        Write-Info "Loaded $($operations.Count) operations from Operations Universe"
        return [PSCustomObject]@{ operations = $operations }
    } catch {
        Write-Warn "Failed to load Operations Universe: $_"
        return [PSCustomObject]@{ operations = @() }
    }
}

function Load-Traceability {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $tracePath = Join-Path $RepoRoot "contracts/trace/Master_TRACEABILITY.csv"
    
    if (-not (Test-Path $tracePath)) {
        Write-Warn "Master_TRACEABILITY.csv not found at: $tracePath"
        return [PSCustomObject]@{ entries = @() }
    }
    
    Write-Info "Loading Traceability from: $tracePath"
    
    try {
        $csv = Import-Csv -Path $tracePath -ErrorAction Stop
        $entries = @()
        
        foreach ($row in $csv) {
            $entries += [PSCustomObject]@{
                operation_key = if ($row.operation_key) { $row.operation_key } else { $row.operationKey }
                screen_id = if ($row.screen_id) { $row.screen_id } else { $row.screenId }
                surface_code = if ($row.surface_code) { $row.surface_code } else { $row.surfaceCode }
                flow_id = if ($row.flow_id) { $row.flow_id } else { $row.flowId }
            }
        }
        
        Write-Info "Loaded $($entries.Count) traceability entries"
        return [PSCustomObject]@{ entries = $entries }
    } catch {
        Write-Warn "Failed to load Traceability: $_"
        return [PSCustomObject]@{ entries = @() }
    }
}

function Load-OpenAPI {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $openApiPath = Join-Path $RepoRoot "contracts/master/Master_OpenAPI.yaml"
    
    if (-not (Test-Path $openApiPath)) {
        Write-Warn "Master_OpenAPI.yaml not found at: $openApiPath"
        return [PSCustomObject]@{ operations = @() }
    }
    
    Write-Info "Loading OpenAPI from: $openApiPath"
    
    try {
        $operations = @()
        $yamlContent = Get-Content $openApiPath -Raw -ErrorAction Stop
        
        # Try PowerShell-Yaml module first (full support)
        $useYamlModule = $false
        try {
            if (Get-Module -ListAvailable -Name PowerShell-Yaml) {
                Import-Module PowerShell-Yaml -ErrorAction Stop
                $useYamlModule = $true
            } elseif (Get-Module -ListAvailable -Name powershell-yaml) {
                Import-Module powershell-yaml -ErrorAction Stop
                $useYamlModule = $true
            }
        } catch {
            Write-Notice "PowerShell-Yaml module not available. Using fallback regex parsing."
        }
        
        if ($useYamlModule) {
            # Full YAML parsing with PowerShell-Yaml module
            try {
                $openApiObj = ConvertFrom-Yaml -Yaml $yamlContent -ErrorAction Stop
                
                if ($openApiObj.paths) {
                    foreach ($pathEntry in $openApiObj.paths.PSObject.Properties) {
                        $path = $pathEntry.Name
                        $pathObj = $pathEntry.Value
                        
                        # Extract HTTP methods
                        $methods = @("get", "post", "put", "delete", "patch", "head", "options")
                        foreach ($method in $methods) {
                            if ($pathObj.$method) {
                                $opObj = $pathObj.$method
                                $operationId = if ($opObj.operationId) { $opObj.operationId } else { "$method-$path" }
                                
                                $operations += [PSCustomObject]@{
                                    operationId = $operationId
                                    method = $method.ToUpper()
                                    path = $path
                                    summary = if ($opObj.summary) { $opObj.summary } else { $null }
                                    description = if ($opObj.description) { $opObj.description } else { $null }
                                    tags = if ($opObj.tags) { $opObj.tags } else { @() }
                                    parameters = if ($opObj.parameters) { $opObj.parameters } else { @() }
                                    requestBody = if ($opObj.requestBody) { $opObj.requestBody } else { $null }
                                    responses = if ($opObj.responses) { $opObj.responses } else { @{} }
                                }
                            }
                        }
                    }
                }
                
                Write-Info "Loaded $($operations.Count) OpenAPI operations (full YAML parsing)"
            } catch {
                Write-Warn "PowerShell-Yaml parsing failed, falling back to regex: $_"
                $useYamlModule = $false
            }
        }
        
        # Fallback: Regex-based parsing (simplified but reliable)
        if (-not $useYamlModule) {
            # Extract paths
            $pathPattern = '(?m)^\s+(/[^:]+):\s*$'
            $pathMatches = [regex]::Matches($yamlContent, $pathPattern)
            
            foreach ($pathMatch in $pathMatches) {
                $path = $pathMatch.Groups[1].Value.Trim()
                
                # Find the section for this path
                $pathStart = $pathMatch.Index
                $nextPathMatch = $pathMatches | Where-Object { $_.Index -gt $pathStart } | Select-Object -First 1
                $pathEnd = if ($nextPathMatch) { $nextPathMatch.Index } else { $yamlContent.Length }
                $pathSection = $yamlContent.Substring($pathStart, $pathEnd - $pathStart)
                
                # Extract methods
                $methodPattern = '(?m)^\s+(get|post|put|delete|patch|head|options):\s*$'
                $methodMatches = [regex]::Matches($pathSection, $methodPattern, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
                
                foreach ($methodMatch in $methodMatches) {
                    $method = $methodMatch.Groups[1].Value.ToUpper()
                    
                    # Try to extract operationId
                    $opIdPattern = "(?m)^\s+operationId:\s*['""]([^'""]+)['""]"
                    $opIdMatch = [regex]::Match($pathSection, $opIdPattern, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
                    $operationId = if ($opIdMatch.Success) { $opIdMatch.Groups[1].Value } else { "$method-$path" }
                    
                    $operations += [PSCustomObject]@{
                        operationId = $operationId
                        method = $method
                        path = $path
                        summary = $null
                        description = $null
                        tags = @()
                        parameters = @()
                        requestBody = $null
                        responses = @{}
                    }
                }
            }
            
            Write-Info "Loaded $($operations.Count) OpenAPI operations (regex fallback parsing)"
            Write-Notice "For full OpenAPI parsing, install PowerShell-Yaml: Install-Module -Name PowerShell-Yaml"
        }
        
        return [PSCustomObject]@{ operations = $operations }
    } catch {
        Write-Warn "Failed to load OpenAPI: $_"
        return [PSCustomObject]@{ operations = @() }
    }
}

