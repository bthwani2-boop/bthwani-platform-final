# ======================================================
# Layer 1: Orchestrator Config Loader
# ======================================================
# Orchestrator Charter v1.0 - Config & Repo Layout Layer
# ======================================================

function Load-OrchestratorConfig {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$ConfigRoot
    )
    
    $defaultConfigPath = Join-Path $ConfigRoot "orchestrator.global.json"
    $raw = $null
    
    if (Test-Path $defaultConfigPath) {
        try {
            $rawJson = Get-Content $defaultConfigPath -Raw -ErrorAction Stop
            $raw = $rawJson | ConvertFrom-Json -ErrorAction Stop
            Write-Info "Loaded orchestrator.global.json from '$defaultConfigPath'."
        } catch {
            Write-Warn "Failed to parse orchestrator.global.json. Using safe defaults. Error: $_"
            $raw = $null
        }
    } else {
        Write-Notice "No orchestrator.global.json found. Using generic defaults."
    }
    
    # Load tree structure (mandatory from DEC-REPO-TREE-APPROVAL)
    $treeStructPath = Join-Path $ConfigRoot "STRUCT_REPO_TREE_TARGET.json"
    if (-not (Test-Path $treeStructPath)) {
        Write-Warn "STRUCT_REPO_TREE_TARGET.json not found. This is recommended per DEC-REPO-TREE-APPROVAL-2025-12-06."
    }
    
    # Default keyDirs (from DEC-REPO-TREE-APPROVAL and current repo structure)
    $defaultKeyDirs = @(
        "apps", "web", "services", "src", "libs",
        "contracts", "runtime", "TRACEABILITY", "traces",
        "dashboards", "registry", "artifacts", "reports",
        "scripts", "config", "docs", "security", "n8n",
        "infra", "legacy", "tools", ".github", ".cursor"
    )
    
    $keyDirs = if ($raw -and $raw.keyDirs) { $raw.keyDirs } else { $defaultKeyDirs }
    
    # Protected paths (from DEC-REPO-TREE-APPROVAL)
    $defaultProtected = @(
        ".git",
        "immutable",
        "security",
        "secrets",
        "config/STRUCT_REPO_TREE_TARGET.json",
        "registry/SSOT_INDEX.json",
        "registry/master-ops",
        "contracts/master",
        "contracts/services"
    )
    
    $protected = if ($raw -and $raw.protected -and $raw.protected.paths) {
        $defaultProtected + $raw.protected.paths | Select-Object -Unique
    } else {
        $defaultProtected
    }
    
    # Canonical SSoT files (from Charter Section D)
    $defaultSSoT = @(
        "contracts/master/Master_OpenAPI.yaml",
        "contracts/ui/Master_SCREENS_CATALOG.csv",
        "contracts/trace/Master_TRACEABILITY.csv",
        "contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv",
        "contracts/ia/IA_MAP.json",
        "registry/SSOT_INDEX.json",
        "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
    )
    
    $canonicalSSoT = if ($raw -and $raw.ssot -and $raw.ssot.canonicalFiles) {
        $raw.ssot.canonicalFiles
    } else {
        $defaultSSoT
    }
    
    # Resolve full paths
    $protectedFull = @()
    foreach ($rel in $protected | Select-Object -Unique) {
        if ([string]::IsNullOrWhiteSpace($rel)) { continue }
        $protectedFull += (Join-Path $RepoRoot $rel)
    }
    
    $canonicalSSoTFull = @()
    foreach ($rel in $canonicalSSoT | Select-Object -Unique) {
        if ([string]::IsNullOrWhiteSpace($rel)) { continue }
        $canonicalSSoTFull += (Join-Path $RepoRoot $rel)
    }
    
    return [PSCustomObject]@{
        configRoot         = $ConfigRoot
        configPath         = $defaultConfigPath
        raw                = $raw
        keyDirs            = $keyDirs
        protectedPaths     = ($protectedFull | Select-Object -Unique)
        treeStructPath     = $treeStructPath
        canonicalSSoTFiles = ($canonicalSSoTFull | Select-Object -Unique)
    }
}

