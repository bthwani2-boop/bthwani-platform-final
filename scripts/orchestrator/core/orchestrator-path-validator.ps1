# ======================================================
# Orchestrator Path Validator
# ======================================================
# Enforces: All orchestrator files MUST be in /orchestrator/ folders
# ======================================================

function Test-OrchestratorPathConvention {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $false)]
        [string[]]$AllowedPaths = @()
    )
    
    Write-Info "Validating orchestrator path convention..."
    
    $violations = @()
    $allowedPatterns = @(
        "**/orchestrator/**",
        "scripts/orchestrator/**",
        "registry/orchestrator/**",
        "services/*/orchestrator/**",
        "apps/*/orchestrator/**",
        "web/*/orchestrator/**",
        "web/dashboards/orchestrator/**"
    )
    
    # Add custom allowed paths
    foreach ($path in $AllowedPaths) {
        $allowedPatterns += $path
    }
    
    # Find all files that might be orchestrator-related
    # Note: -Filter doesn't support complex wildcards, so we use -Include or manual filtering
    $skipDirs = @("node_modules", "dist", ".git", "legacy", "ToBeRemoved", ".nx", "build", ".next", ".turbo", "coverage")
    
    $suspectedFiles = @()
    
    try {
        # Get all files and filter by name pattern (more reliable than -Filter with wildcards)
        $allFiles = Get-ChildItem -Path $RepoRoot -Recurse -File -ErrorAction SilentlyContinue |
            Where-Object {
                $rel = $_.FullName.Replace($RepoRoot, "").TrimStart('\','/')
                if ([string]::IsNullOrWhiteSpace($rel)) { return $false }
                
                $top = ($rel -split '[\\/]', 2)[0]
                if ($top -in $skipDirs) { return $false }
                
                # Check if any parent directory is in skip list
                $pathParts = $rel -split '[\\/]'
                foreach ($part in $pathParts) {
                    if ($part -in $skipDirs) { return $false }
                }
                
                return $true
            }
        
        # Filter files by orchestrator-related patterns
        foreach ($file in $allFiles) {
            $fileName = $file.Name.ToLower()
            $relPath = $file.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            $relPathLower = $relPath.ToLower()
            
            # Check if file name or path contains orchestrator keywords
            # Exclude documentation files (.md, .txt) and common files
            $isOrchestratorRelated = $false
            
            # Skip documentation and common files
            $isDocFile = $fileName -match "\.(md|txt|rst|adoc)$"
            $isCommonFile = $fileName -match "^(readme|license|changelog|contributing|\.gitignore|\.editorconfig)"
            
            if ($isDocFile -or $isCommonFile) {
                # Documentation files are allowed anywhere (they document orchestrator, not orchestrator code)
                continue
            }
            
            # Check file name patterns
            if ($fileName -match "orchestrator|orchestra") {
                $isOrchestratorRelated = $true
            } elseif ($fileName -match "^orc") {
                # Only match files starting with "orc" (not just containing it)
                # Exclude log/json files
                if ($fileName -notmatch "\.(json|log)$") {
                    $isOrchestratorRelated = $true
                }
            } elseif ($relPathLower -match "orchestrator") {
                # File is in an orchestrator folder - check to ensure it's in the right location
                # But exclude if it's a documentation file
                if (-not $isDocFile) {
                    $isOrchestratorRelated = $true
                }
            }
            
            if ($isOrchestratorRelated) {
                $suspectedFiles += $file
            }
        }
        
        # Remove duplicates
        $suspectedFiles = $suspectedFiles | Select-Object -Unique FullName
        
    } catch {
        Write-Warn "Error scanning for orchestrator files: $_"
        # Return empty result rather than failing completely
        $suspectedFiles = @()
    }
    
    # Check each file
    foreach ($file in $suspectedFiles) {
        try {
            $relPath = $file.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            $relPathNormalized = $relPath -replace '\\', '/'
            
            # Normalize path separators
            $relPathNormalized = $relPathNormalized -replace '\\', '/'
            
            # Check if path contains /orchestrator/ (case-insensitive)
            $isInOrchestratorFolder = $relPathNormalized -match '/orchestrator/'
            
            if (-not $isInOrchestratorFolder) {
                # Check if it's in an allowed path pattern
                $isAllowed = $false
                foreach ($pattern in $allowedPatterns) {
                    $patternNormalized = $pattern -replace '\\', '/'
                    # Convert pattern to regex-like matching
                    $patternRegex = $patternNormalized -replace '\*\*', '.*' -replace '\*', '[^/]*'
                    if ($relPathNormalized -match "^$patternRegex") {
                        $isAllowed = $true
                        break
                    }
                }
                
                if (-not $isAllowed) {
                    $violations += [PSCustomObject]@{
                        file = $relPath
                        fullPath = $file.FullName
                        reason = "Orchestrator-related file outside /orchestrator/ folder"
                        recommendedPath = Get-RecommendedOrchestratorPath -FilePath $relPath -RepoRoot $RepoRoot
                    }
                }
            }
        } catch {
            Write-Warn "Error checking file $($file.FullName): $_"
            # Continue with next file
        }
    }
    
    $result = [PSCustomObject]@{
        isCompliant = ($violations.Count -eq 0)
        violationsCount = $violations.Count
        violations = $violations
        checkedFiles = $suspectedFiles.Count
        timestamp = (Get-Date).ToString("o")
    }
    
    return $result
}

function Get-RecommendedOrchestratorPath {
    param(
        [Parameter(Mandatory = $true)]
        [string]$FilePath,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $relPath = $FilePath -replace '\\', '/'
    $parts = $relPath -split '/'
    $fileName = Split-Path -Leaf $FilePath
    
    # Determine recommended location based on current path
    if ($relPath -match '^scripts/') {
        return "scripts/orchestrator/$fileName"
    } elseif ($relPath -match '^registry/') {
        return "registry/orchestrator/$fileName"
    } elseif ($relPath -match '^services/([^/]+)/') {
        $serviceName = $matches[1]
        return "services/$serviceName/orchestrator/$fileName"
    } elseif ($relPath -match '^apps/([^/]+)/') {
        $appName = $matches[1]
        return "apps/$appName/orchestrator/$fileName"
    } elseif ($relPath -match '^web/') {
        if ($relPath -match 'dashboards') {
            return "web/dashboards/orchestrator/$fileName"
        } else {
            return "web/orchestrator/$fileName"
        }
    } else {
        return "scripts/orchestrator/$fileName"
    }
}

function Test-OrchestratorPath {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Path,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $relPath = $Path.Replace($RepoRoot, "").TrimStart('\','/')
    $relPathNormalized = $relPath -replace '\\', '/'
    
    # Check if path contains /orchestrator/
    $isInOrchestratorFolder = $relPathNormalized -match '/orchestrator/'
    
    if ($isInOrchestratorFolder) {
        return [PSCustomObject]@{
            isValid = $true
            reason = "Path is within orchestrator/ folder"
        }
    }
    
    # Check allowed root-level paths
    $allowedRootPaths = @(
        "scripts/orchestrator",
        "registry/orchestrator"
    )
    
    foreach ($allowed in $allowedRootPaths) {
        if ($relPathNormalized -like "$allowed/*") {
            return [PSCustomObject]@{
                isValid = $true
                reason = "Path is in allowed root-level orchestrator location"
            }
        }
    }
    
    return [PSCustomObject]@{
        isValid = $false
        reason = "Path is not within any orchestrator/ folder"
        recommendedPath = Get-RecommendedOrchestratorPath -FilePath $relPath -RepoRoot $RepoRoot
    }
}

function Guard-OrchestratorPath {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Path,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $false)]
        [switch]$ThrowOnViolation
    )
    
    $validation = Test-OrchestratorPath -Path $Path -RepoRoot $RepoRoot
    
    if (-not $validation.isValid) {
        $errorMsg = "ORCHESTRATOR PATH VIOLATION: Path '$Path' is not within an orchestrator/ folder.`n" +
                    "Reason: $($validation.reason)`n" +
                    "Recommended path: $($validation.recommendedPath)"
        
        if ($ThrowOnViolation) {
            throw $errorMsg
        } else {
            Write-Fatal $errorMsg
        }
    }
    
    return $validation
}

function Invoke-TaskValidateOrchestratorPaths {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir
    )
    
    if ($Mode -eq "apply") {
        Write-Warn "Task=validate-orchestrator-paths only supports Mode=analyze."
        return
    }
    
    Write-Info "Validating orchestrator path convention (all files must be in /orchestrator/ folders)..."
    
    $validation = Test-OrchestratorPathConvention -RepoRoot $RepoRoot
    
    $report = [PSCustomObject]@{
        type = "orchestrator-path-validation"
        mode = $Mode
        timestamp = (Get-Date).ToString("o")
        validation = $validation
    }
    
    $reportPath = Join-Path $ReportsDir ("orchestrator-path-validation-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".json")
    
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $report -Path $reportPath | Out-Null
    } else {
        $json = $report | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $reportPath -Encoding UTF8
    }
    
    if ($validation.isCompliant) {
        Write-Info "✅ Orchestrator path convention: COMPLIANT ($($validation.checkedFiles) files checked)"
    } else {
        Write-Warn "⚠️ Orchestrator path convention: $($validation.violationsCount) violations found"
        foreach ($violation in $validation.violations | Select-Object -First 5) {
            Write-Host "  - $($violation.file)" -ForegroundColor Yellow
            Write-Host "    Recommended: $($violation.recommendedPath)" -ForegroundColor Gray
        }
        if ($validation.violations.Count -gt 5) {
            Write-Host "  ... and $($validation.violations.Count - 5) more violations" -ForegroundColor Gray
        }
    }
    
    Write-Host "Report saved to: $reportPath" -ForegroundColor Green
    
    return $validation
}

