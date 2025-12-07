# ======================================================
# Guard Script Discovery
# ======================================================
# Orchestrator Charter v1.0 - Point 62: Auto-Discover Guard Scripts
# ======================================================

function Discover-GuardScripts {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    Write-Info "Auto-discovering guard scripts (Point 62)..."
    
    $discovery = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        scripts = @{
            guards = @()
            checks = @()
            generators = @()
        }
    }
    
    # Discover scripts in scripts/guards/
    $guardsPath = Join-Path $RepoRoot "scripts/guards"
    if (Test-Path $guardsPath) {
        $guardFiles = Get-ChildItem -Path $guardsPath -Recurse -Include "*.ps1", "*.sh", "*.js", "*.ts" -ErrorAction SilentlyContinue
        foreach ($file in $guardFiles) {
            $discovery.scripts.guards += [PSCustomObject]@{
                name = $file.Name
                path = $file.FullName.Replace($RepoRoot, "").TrimStart('\','/')
                type = $file.Extension
            }
        }
    }
    
    # Discover scripts in scripts/checks/
    $checksPath = Join-Path $RepoRoot "scripts/checks"
    if (Test-Path $checksPath) {
        $checkFiles = Get-ChildItem -Path $checksPath -Recurse -Include "*.ps1", "*.sh", "*.js", "*.ts" -ErrorAction SilentlyContinue
        foreach ($file in $checkFiles) {
            $discovery.scripts.checks += [PSCustomObject]@{
                name = $file.Name
                path = $file.FullName.Replace($RepoRoot, "").TrimStart('\','/')
                type = $file.Extension
            }
        }
    }
    
    # Discover scripts in scripts/generators/
    $generatorsPath = Join-Path $RepoRoot "scripts/generators"
    if (Test-Path $generatorsPath) {
        $generatorFiles = Get-ChildItem -Path $generatorsPath -Recurse -Include "*.ps1", "*.sh", "*.js", "*.ts" -ErrorAction SilentlyContinue
        foreach ($file in $generatorFiles) {
            $discovery.scripts.generators += [PSCustomObject]@{
                name = $file.Name
                path = $file.FullName.Replace($RepoRoot, "").TrimStart('\','/')
                type = $file.Extension
            }
        }
    }
    
    Write-Info "Discovered $($discovery.scripts.guards.Count) guard scripts, $($discovery.scripts.checks.Count) check scripts, $($discovery.scripts.generators.Count) generator scripts"
    
    return $discovery
}

function Invoke-GuardScript {
    param(
        [Parameter(Mandatory = $true)]
        [string]$ScriptPath,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $false)]
        [hashtable]$Parameters = @{}
    )
    
    $fullPath = Join-Path $RepoRoot $ScriptPath
    
    if (-not (Test-Path $fullPath)) {
        Write-Warn "Guard script not found: $ScriptPath"
        return $null
    }
    
    try {
        $ext = [System.IO.Path]::GetExtension($fullPath)
        
        if ($ext -eq ".ps1") {
            $result = & $fullPath @Parameters
        } elseif ($ext -eq ".sh") {
            $result = bash $fullPath @Parameters
        } elseif ($ext -in @(".js", ".ts")) {
            $result = node $fullPath @Parameters
        } else {
            Write-Warn "Unsupported script type: $ext"
            return $null
        }
        
        return $result
    } catch {
        Write-Warn "Failed to execute guard script: $ScriptPath - $_"
        return $null
    }
}

