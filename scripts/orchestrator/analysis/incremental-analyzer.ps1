# ======================================================
# Incremental Analysis - Changed Files Only
# ======================================================
# Orchestrator Charter v1.0 - Performance Optimization
# ======================================================

function Get-ChangedFiles {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $false)]
        [string]$SinceCommit = $null,
        [Parameter(Mandatory = $false)]
        [DateTime]$SinceTime = [DateTime]::MinValue
    )
    
    $changedFiles = @()
    
    # Try git-based detection first
    if (Get-Command git -ErrorAction SilentlyContinue) {
        try {
            Push-Location $RepoRoot | Out-Null
            
            if ($SinceCommit) {
                # Get files changed since commit
                $gitFiles = git diff --name-only $SinceCommit HEAD 2>$null
                if ($gitFiles) {
                    $changedFiles = $gitFiles | ForEach-Object { $_.Trim() }
                }
            } else {
                # Get uncommitted changes
                $gitFiles = git diff --name-only 2>$null
                if ($gitFiles) {
                    $changedFiles += $gitFiles | ForEach-Object { $_.Trim() }
                }
                
                $gitFiles = git diff --cached --name-only 2>$null
                if ($gitFiles) {
                    $changedFiles += $gitFiles | ForEach-Object { $_.Trim() }
                }
            }
            
            Pop-Location | Out-Null
        } catch {
            Write-Warn "Git-based change detection failed: $_"
            try { Pop-Location | Out-Null } catch { }
        }
    }
    
    # Fallback: time-based detection
    if ($changedFiles.Count -eq 0 -and $SinceTime -ne [DateTime]::MinValue) {
        $allFiles = Get-ChildItem -Path $RepoRoot -Recurse -File -ErrorAction SilentlyContinue |
            Where-Object {
                $_.LastWriteTime -gt $SinceTime -and
                $rel = $_.FullName.Replace($RepoRoot, "").TrimStart('\','/')
                $top = ($rel -split '[\\/]', 2)[0]
                $top -notin @("node_modules", "dist", "build", ".git", "legacy", "ToBeRemoved")
            }
        
        $changedFiles = $allFiles | ForEach-Object { $_.FullName.Replace($RepoRoot, "").TrimStart('\','/') }
    }
    
    return ($changedFiles | Select-Object -Unique)
}

function Invoke-IncrementalAnalysis {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string[]]$KeyDirs,
        [Parameter(Mandatory = $false)]
        [string]$SinceCommit = $null,
        [Parameter(Mandatory = $false)]
        [DateTime]$SinceTime = [DateTime]::MinValue,
        [Parameter(Mandatory = $true)]
        [string]$RegistryRoot
    )
    
    Write-Info "Running incremental analysis (changed files only)..."
    
    # Get changed files
    $changedFiles = Get-ChangedFiles -RepoRoot $RepoRoot -SinceCommit $SinceCommit -SinceTime $SinceTime
    
    if ($changedFiles.Count -eq 0) {
        Write-Info "No changed files detected. Returning empty analysis."
        return [PSCustomObject]@{
            timestamp = (Get-Date).ToString("o")
            incremental = $true
            changedFilesCount = 0
            findings = @{}
        }
    }
    
    Write-Info "  Found $($changedFiles.Count) changed files"
    
    # Analyze only changed files
    $analysis = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        incremental = $true
        changedFilesCount = $changedFiles.Count
        changedFiles = $changedFiles
        findings = @{
            modifiedFiles = @()
            deletedFiles = @()
            newFiles = @()
        }
    }
    
    # Categorize changes
    foreach ($file in $changedFiles) {
        $fullPath = Join-Path $RepoRoot $file
        
        if (-not (Test-Path $fullPath)) {
            $analysis.findings.deletedFiles += $file
        } elseif ($SinceCommit) {
            # Check if file is new (exists in HEAD but not in SinceCommit)
            try {
                Push-Location $RepoRoot | Out-Null
                $existsInOld = git ls-tree -r --name-only $SinceCommit -- $file 2>$null
                Pop-Location | Out-Null
                
                if (-not $existsInOld) {
                    $analysis.findings.newFiles += $file
                } else {
                    $analysis.findings.modifiedFiles += $file
                }
            } catch {
                $analysis.findings.modifiedFiles += $file
                try { Pop-Location | Out-Null } catch { }
            }
        } else {
            $analysis.findings.modifiedFiles += $file
        }
    }
    
    Write-Info "Incremental analysis completed: $($analysis.findings.modifiedFiles.Count) modified, $($analysis.findings.newFiles.Count) new, $($analysis.findings.deletedFiles.Count) deleted"
    
    return $analysis
}

