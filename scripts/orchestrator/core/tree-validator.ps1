# ======================================================
# Layer 1: Tree Structure Validator (DEC-REPO-TREE-APPROVAL Enforcement)
# ======================================================
# Orchestrator Charter v1.0 - Tree Governance
# ======================================================

function Get-ExpectedTreeDefinition {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $false)]
        [string]$ConfigPath,
        [Parameter(Mandatory = $true)]
        [psobject]$OrchestratorConfig
    )
    
    $structPath = $null
    
    if ($ConfigPath) {
        $structPath = $ConfigPath
    } else {
        $defaultStruct = $OrchestratorConfig.treeStructPath
        if ($defaultStruct -and (Test-Path $defaultStruct)) {
            $structPath = $defaultStruct
        }
    }
    
    if ($structPath -and (Test-Path $structPath)) {
        Write-Info "Using STRUCT_REPO_TREE_TARGET from '$structPath'."
        try {
            $json = Get-Content $structPath -Raw -ErrorAction Stop
            $expected = $json | ConvertFrom-Json -ErrorAction Stop
            return ,@($expected, $structPath)
        } catch {
            Write-Warn "Failed to parse '$structPath' as JSON. Falling back to built-in generic tree. Error: $_"
        }
    }
    
    # Fallback generic tree (expanded per DEC-REPO-TREE-APPROVAL)
    $fallback = [PSCustomObject]@{
        expectedPaths = @(
            # Applications
            "apps", "apps/app-user", "apps/app-partner", "apps/app-captain", "apps/app-field",
            # Web surfaces
            "web", "web/website", "web/webapp", "web/dashboards",
            # Backend services
            "services", "services/srv-dsh", "services/srv-knz", "services/srv-amn",
            "services/srv-wlt", "services/srv-arb", "services/srv-snd", "services/srv-esf",
            "services/srv-mrf", "services/srv-kwd", "services/srv-fin", "services/srv-hr",
            # Core
            "src",
            # Shared libraries
            "libs", "libs/api-types", "libs/api-clients", "libs/core",
            "libs/design-system", "libs/ui-kit", "libs/shared",
            # Contracts and SSoT
            "contracts", "contracts/master", "contracts/services", "contracts/ui",
            "contracts/trace", "contracts/runtime", "contracts/ia", "contracts/logic",
            # Runtime & observability
            "runtime", "TRACEABILITY", "traces", "dashboards",
            # Registry / metadata
            "registry", "registry/master-ops",
            # Build outputs
            "artifacts", "reports",
            # Docs + infra + tooling
            "scripts", "config", "docs", "security", "n8n", "infra", "tools",
            # Archive zones
            "legacy", "ToBeRemoved"
        )
    }
    
    Write-Info "Using built-in generic expected tree definition (no valid STRUCT_REPO_TREE_TARGET found)."
    return ,@($fallback, $null)
}

function Test-PathCompliesWithTree {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Path,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [psobject]$TreeDefinition
    )
    
    $relPath = $Path.Replace($RepoRoot, "").TrimStart('\','/')
    $segments = $relPath -split '[\\/]'
    
    # Check against approved tree structure
    if ($TreeDefinition.approved_tree -and $TreeDefinition.approved_tree.structure) {
        $current = $TreeDefinition.approved_tree.structure
        
        foreach ($segment in $segments) {
            if ($segment -eq "") { continue }
            
            # Check if segment is in approved structure
            $found = $false
            foreach ($key in $current.PSObject.Properties.Name) {
                if ($segment -eq $key) {
                    $found = $true
                    if ($current.$key.subfolders) {
                        $current = $current.$key.subfolders
                    } else {
                        $current = @{}
                    }
                    break
                }
            }
            
            if (-not $found) {
                Write-Warn "Path segment '$segment' not in approved tree structure."
                return $false
            }
        }
    } elseif ($TreeDefinition.expectedPaths) {
        # Fallback: check against expectedPaths list
        $pathFound = $false
        foreach ($expected in $TreeDefinition.expectedPaths) {
            if ($relPath -like "$expected*" -or $expected -like "$relPath*") {
                $pathFound = $true
                break
            }
        }
        
        if (-not $pathFound) {
            Write-Warn "Path '$relPath' not in expected tree paths."
            return $false
        }
    }
    
    return $true
}

function Get-ApprovedPathForFile {
    param(
        [Parameter(Mandatory = $true)]
        [string]$FileName,
        [Parameter(Mandatory = $true)]
        [string]$FileType,
        [Parameter(Mandatory = $true)]
        [psobject]$TreeDefinition
    )
    
    # Map file types to approved paths (from DEC-REPO-TREE-APPROVAL)
    $pathMap = @{
        "openapi" = "contracts/master/"
        "openapi-service" = "contracts/services/"
        "screen-catalog" = "contracts/ui/"
        "traceability" = "contracts/trace/"
        "runtime-vars" = "contracts/runtime/"
        "ia-map" = "contracts/ia/"
        "business-logic" = "contracts/logic/"
        "ui-blueprint" = "contracts/ui/UI_BLUEPRINTS/"
        "orchestrator-report" = "registry/orchestrator/reports/"
        "orchestrator-plan" = "registry/orchestrator/plans/"
        "orchestrator-session" = "registry/orchestrator/sessions/"
    }
    
    $basePath = $pathMap[$FileType]
    if (-not $basePath) {
        Write-Warn "Unknown file type '$FileType'. Cannot determine approved path."
        return $null
    }
    
    return Join-Path $basePath $FileName
}

