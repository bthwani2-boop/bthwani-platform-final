# ======================================================
# Layer 4: Dependency Scanner
# ======================================================
# Orchestrator Charter v1.0 - Dependency Unification
# ======================================================

function Scan-AllDependencies {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $dependencyMap = [PSCustomObject]@{
        version = "1.0"
        scannedAt = (Get-Date).ToString("o")
        packages = @{}
        conflicts = @()
        unified = @()
    }
    
    # Core libraries to check (from Charter)
    $coreLibraries = @(
        "react", "react-native", "next", "expo",
        "@nestjs/core", "typescript", "eslint", "prettier"
    )
    
    # Find all package.json files
    $packageFiles = Get-ChildItem -Path $RepoRoot -Recurse -Filter "package.json" -ErrorAction SilentlyContinue |
        Where-Object {
            $rel = $_.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            $top = ($rel -split '[\\/]', 2)[0]
            $top -notin @("node_modules", "dist", "build", ".git", "legacy", "ToBeRemoved")
        }
    
    foreach ($pkgFile in $packageFiles) {
        try {
            $pkg = Get-Content $pkgFile.FullName -Raw | ConvertFrom-Json
            $location = $pkgFile.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            
            # Check dependencies
            $deps = @{}
            if ($pkg.dependencies) {
                foreach ($dep in $pkg.dependencies.PSObject.Properties) {
                    $deps[$dep.Name] = $dep.Value
                }
            }
            if ($pkg.devDependencies) {
                foreach ($dep in $pkg.devDependencies.PSObject.Properties) {
                    $deps[$dep.Name] = $dep.Value
                }
            }
            
            # Track core libraries
            foreach ($lib in $coreLibraries) {
                if ($deps.ContainsKey($lib)) {
                    $version = $deps[$lib]
                    
                    if (-not $dependencyMap.packages.ContainsKey($lib)) {
                        $dependencyMap.packages[$lib] = @{
                            versions = @{}
                            locations = @()
                        }
                    }
                    
                    if (-not $dependencyMap.packages[$lib].versions.ContainsKey($version)) {
                        $dependencyMap.packages[$lib].versions[$version] = @()
                    }
                    
                    $dependencyMap.packages[$lib].versions[$version] += $location
                    $dependencyMap.packages[$lib].locations += [PSCustomObject]@{
                        path = $location
                        version = $version
                    }
                }
            }
        } catch {
            Write-Warn "Failed to parse package.json: $($pkgFile.FullName) - $_"
        }
    }
    
    # Detect conflicts
    foreach ($lib in $dependencyMap.packages.PSObject.Properties.Name) {
        $versions = $dependencyMap.packages[$lib].versions.PSObject.Properties.Name
        if ($versions.Count -gt 1) {
            $dependencyMap.conflicts += [PSCustomObject]@{
                library = $lib
                versions = $versions
                locations = $dependencyMap.packages[$lib].locations
                severity = if ($lib -in @("react", "react-native", "@nestjs/core", "typescript")) { "high" } else { "medium" }
            }
        } else {
            $dependencyMap.unified += [PSCustomObject]@{
                library = $lib
                version = $versions[0]
                locations = $dependencyMap.packages[$lib].locations.Count
            }
        }
    }
    
    return $dependencyMap
}

