# ======================================================
# Layer 5: Full-Root Deep Analysis (Mandatory before any Apply)
# ======================================================
# Orchestrator Charter v1.0 - Comprehensive Repository Analysis
# ======================================================

function Invoke-FullRootDeepAnalysis {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string[]]$KeyDirs,
        [Parameter(Mandatory = $true)]
        [psobject]$TreeDefinition,
        [Parameter(Mandatory = $false)]
        [int]$MaxDepth = 10,
        [Parameter(Mandatory = $false)]
        [string[]]$SkipDirs = @("node_modules", "dist", ".nx", "build", ".git", "legacy", "ToBeRemoved")
    )
    
    Write-Info "Starting Full-Root Deep Analysis..."
    
    $analysis = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        repoRoot = $RepoRoot
        findings = @{
            totalFiles = 0
            totalDirs = 0
            filesByType = @{}
            treeCompliance = @{
                compliant = @()
                nonCompliant = @()
            }
            drift = @{
                extra = @()
                missing = @()
            }
            stale = @()
        }
    }
    
    # Scan all key directories
    foreach ($keyDir in $KeyDirs) {
        $dirPath = Join-Path $RepoRoot $keyDir
        if (-not (Test-Path $dirPath)) {
            $analysis.findings.drift.missing += $keyDir
            continue
        }
        
        $files = Get-ChildItem -Path $dirPath -Recurse -File -ErrorAction SilentlyContinue |
            Where-Object {
                $depth = ($_.FullName.Replace($dirPath, "") -split '[\\/]').Count
                $topDir = ($_.FullName.Replace($RepoRoot, "") -split '[\\/]', 2)[1]
                $depth -le $MaxDepth -and $topDir -notin $SkipDirs
            }
        
        $analysis.findings.totalFiles += $files.Count
        
        foreach ($file in $files) {
            $ext = $file.Extension
            if (-not $analysis.findings.filesByType.ContainsKey($ext)) {
                $analysis.findings.filesByType[$ext] = 0
            }
            $analysis.findings.filesByType[$ext]++
            
            # Check tree compliance (if tree validator available)
            if (Get-Command Test-PathCompliesWithTree -ErrorAction SilentlyContinue) {
                $relPath = $file.FullName.Replace($RepoRoot, "").TrimStart('\','/')
                $isCompliant = Test-PathCompliesWithTree -Path $file.FullName -RepoRoot $RepoRoot -TreeDefinition $TreeDefinition
                
                if ($isCompliant) {
                    $analysis.findings.treeCompliance.compliant += $relPath
                } else {
                    $analysis.findings.treeCompliance.nonCompliant += [PSCustomObject]@{
                        path = $relPath
                        reason = "Not in approved tree structure"
                    }
                }
            }
        }
    }
    
    # Check for extra directories (not in approved tree)
    if ($TreeDefinition.approved_tree -and $TreeDefinition.approved_tree.structure) {
        $approvedDirs = @()
        function Get-ApprovedDirs {
            param($structure, $prefix = "")
            foreach ($key in $structure.PSObject.Properties.Name) {
                $fullPath = if ($prefix) { "$prefix/$key" } else { $key }
                $approvedDirs += $fullPath
                if ($structure.$key.subfolders) {
                    Get-ApprovedDirs -structure $structure.$key.subfolders -prefix $fullPath
                }
            }
        }
        Get-ApprovedDirs -structure $TreeDefinition.approved_tree.structure
        
        $actualDirs = Get-ChildItem -Path $RepoRoot -Directory -ErrorAction SilentlyContinue |
            Where-Object { $_.Name -notin $SkipDirs }
        
        foreach ($dir in $actualDirs) {
            $relPath = $dir.Name
            if ($relPath -notin $approvedDirs -and $relPath -notin @("legacy", "ToBeRemoved")) {
                $analysis.findings.drift.extra += $relPath
            }
        }
    }
    
    Write-Info "Full-Root Deep Analysis completed."
    return $analysis
}

