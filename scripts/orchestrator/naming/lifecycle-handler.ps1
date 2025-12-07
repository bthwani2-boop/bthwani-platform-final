# ======================================================
# Layer 3: File Lifecycle Handler (Live / Legacy / ToBeRemoved)
# ======================================================
# Orchestrator Charter v1.0 - File Lifecycle Management
# ======================================================

function Move-ToBeRemoved {
    param(
        [Parameter(Mandatory = $true)]
        [string]$FilePath,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Reason,
        [Parameter(Mandatory = $true)]
        [string]$SessionId,
        [Parameter(Mandatory = $false)]
        [string]$NameIndexPath
    )
    
    $relPath = $FilePath.Replace($RepoRoot, "").TrimStart('\','/')
    $targetPath = Join-Path $RepoRoot "ToBeRemoved" $relPath
    $targetDir = Split-Path -Parent $targetPath
    
    if (-not (Test-Path $targetDir)) {
        New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
    }
    
    if (Test-Path $FilePath) {
        Move-Item -Path $FilePath -Destination $targetPath -Force
        Write-Info "Moved to ToBeRemoved: $relPath (Reason: $Reason)"
        
        # Update NAME_INDEX
        if ($NameIndexPath) {
            $nameIndex = Load-NameIndex -NameIndexPath $NameIndexPath
            if ($nameIndex) {
                $nameIndex = Update-NameIndex -NameIndex $nameIndex -FilePath $targetPath -FileType "unknown" -Zone "to_be_removed" -RepoRoot $RepoRoot
                
                if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
                    Save-Json -Data $nameIndex -Path $NameIndexPath
                } else {
                    $json = $nameIndex | ConvertTo-Json -Depth 20
                    $json | Out-File -FilePath $NameIndexPath -Encoding UTF8
                }
            }
        }
        
        return $targetPath
    }
    
    return $null
}

function Move-ToLegacy {
    param(
        [Parameter(Mandatory = $true)]
        [string]$FilePath,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Reason,
        [Parameter(Mandatory = $false)]
        [string]$Version = $null,
        [Parameter(Mandatory = $false)]
        [string]$NameIndexPath
    )
    
    $relPath = $FilePath.Replace($RepoRoot, "").TrimStart('\','/')
    $targetPath = Join-Path $RepoRoot "legacy" $relPath
    
    # Add version suffix if provided
    if ($Version) {
        $ext = [System.IO.Path]::GetExtension($targetPath)
        $nameWithoutExt = [System.IO.Path]::GetFileNameWithoutExtension($targetPath)
        $targetPath = "${nameWithoutExt}_v${Version}${ext}"
    }
    
    $targetDir = Split-Path -Parent $targetPath
    
    if (-not (Test-Path $targetDir)) {
        New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
    }
    
    if (Test-Path $FilePath) {
        Move-Item -Path $FilePath -Destination $targetPath -Force
        Write-Info "Moved to legacy: $relPath (Reason: $Reason)"
        
        # Update NAME_INDEX
        if ($NameIndexPath) {
            $nameIndex = Load-NameIndex -NameIndexPath $NameIndexPath
            if ($nameIndex) {
                $nameIndex = Update-NameIndex -NameIndex $nameIndex -FilePath $targetPath -FileType "legacy" -Zone "legacy" -RepoRoot $RepoRoot
                
                if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
                    Save-Json -Data $nameIndex -Path $NameIndexPath
                } else {
                    $json = $nameIndex | ConvertTo-Json -Depth 20
                    $json | Out-File -FilePath $NameIndexPath -Encoding UTF8
                }
            }
        }
        
        return $targetPath
    }
    
    return $null
}

function Test-FileShouldBeMoved {
    param(
        [Parameter(Mandatory = $true)]
        [string]$FilePath,
        [Parameter(Mandatory = $true)]
        [psobject]$NameIndex,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $relPath = $FilePath.Replace($RepoRoot, "").TrimStart('\','/')
    
    # Check if already in legacy or ToBeRemoved
    if ($relPath -like "legacy/*" -or $relPath -like "ToBeRemoved/*") {
        return @{ shouldMove = $false; reason = "Already in archive zone" }
    }
    
    # Check for duplicates in NAME_INDEX
    $fileName = Split-Path -Leaf $relPath
    $duplicates = Find-DuplicateFiles -NameIndex $NameIndex -FileType "unknown"
    
    foreach ($dup in $duplicates) {
        if ($dup.fileName -eq $fileName -and $relPath -in $dup.duplicatePaths) {
            return @{ shouldMove = $true; reason = "Duplicate file"; target = "ToBeRemoved" }
        }
    }
    
    # Check naming violations
    $violations = Test-NamingCompliance -FileName $fileName -FileType "unknown"
    if ($violations.Count -gt 0) {
        return @{ shouldMove = $true; reason = "Naming violations: $($violations -join ', ')"; target = "ToBeRemoved" }
    }
    
    return @{ shouldMove = $false; reason = "File is compliant" }
}

function Invoke-TaskDetectDuplicates {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $true)]
        [psobject]$Snapshot,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir
    )
    
    if ($Mode -eq "apply") {
        Write-Warn "Task=detect-duplicates only supports Mode=analyze."
        return
    }
    
    Write-Info "Scanning for potential duplicate SSoT-like / spec-like files (Master_*, *openapi*.*, *swagger*.*, backups)."
    
    $patterns = @(
        "Master_*.csv",
        "Master_*.yaml",
        "Master_*.yml",
        "*openapi*.yaml",
        "*openapi*.yml",
        "*swagger*.json",
        "*swagger*.yaml",
        "*swagger*.yml",
        "*_copy*.*",
        "*backup*.*"
    )
    
    $ignoreDirs = @("node_modules", "dist", "build", "coverage", ".git", "artifacts", "legacy", "ToBeRemoved")
    
    $candidates = @()
    
    foreach ($pat in $patterns) {
        $hits = Get-ChildItem -Path $RepoRoot -Recurse -File -Filter $pat -ErrorAction SilentlyContinue |
            Where-Object {
                $rel = $_.FullName.Replace($RepoRoot, "").TrimStart('\','/')
                $top = ($rel -split '[\\/]', 2)[0]
                $top -notin $ignoreDirs
            }
        
        foreach ($h in $hits) {
            $relPath = $h.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            $normName = $h.Name.ToLowerInvariant()
            $candidates += [PSCustomObject]@{
                name      = $h.Name
                normName  = $normName
                fullPath  = $h.FullName
                relPath   = $relPath
                sizeBytes = $h.Length
                dir       = (Split-Path $relPath -Parent)
            }
        }
    }
    
    $groups = $candidates | Group-Object -Property normName | Where-Object { $_.Count -gt 1 }
    
    $duplicateGroups = @()
    foreach ($g in $groups) {
        $duplicateGroups += [PSCustomObject]@{
            fileName    = $g.Name
            occurrences = $g.Group
        }
    }
    
    return $duplicateGroups
}

