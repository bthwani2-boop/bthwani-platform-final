# ======================================================
# Layer 3: NAME_INDEX Manager
# ======================================================
# Orchestrator Charter v1.0 - Centralized Naming Index
# ======================================================

function Load-NameIndex {
    param([Parameter(Mandatory = $true)] [string]$NameIndexPath)
    
    if (-not (Test-Path $NameIndexPath)) {
        return [PSCustomObject]@{
            version = "1.0"
            updatedAt = (Get-Date).ToString("o")
            files = @()
        }
    }
    
    try {
        $json = Get-Content $NameIndexPath -Raw -ErrorAction Stop
        return $json | ConvertFrom-Json -ErrorAction Stop
    } catch {
        Write-Warn "Failed to load NAME_INDEX: $_"
        return $null
    }
}

function Update-NameIndex {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$NameIndex,
        [Parameter(Mandatory = $true)]
        [string]$FilePath,
        [Parameter(Mandatory = $true)]
        [string]$FileType,
        [Parameter(Mandatory = $true)]
        [string]$Zone,  # "live" | "legacy" | "to_be_removed"
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $relPath = $FilePath.Replace($RepoRoot, "").TrimStart('\','/')
    
    # Check if exists
    $existing = $NameIndex.files | Where-Object { $_.path -eq $relPath }
    
    if ($existing) {
        $existing.zone = $Zone
        $existing.lastUpdated = (Get-Date).ToString("o")
    } else {
        $NameIndex.files += [PSCustomObject]@{
            path = $relPath
            type = $FileType
            zone = $Zone
            canonical = ($Zone -eq "live")
            addedAt = (Get-Date).ToString("o")
            lastUpdated = (Get-Date).ToString("o")
        }
    }
    
    $NameIndex.updatedAt = (Get-Date).ToString("o")
    return $NameIndex
}

function Find-DuplicateFiles {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$NameIndex,
        [Parameter(Mandatory = $true)]
        [string]$FileType
    )
    
    $filesOfType = $NameIndex.files | Where-Object { $_.type -eq $FileType }
    $groups = $filesOfType | Group-Object -Property { (Split-Path -Leaf $_.path) }
    
    $duplicates = @()
    foreach ($group in $groups) {
        if ($group.Count -gt 1) {
            $canonical = $group.Group | Where-Object { $_.canonical -eq $true } | Select-Object -First 1
            $nonCanonical = $group.Group | Where-Object { $_.canonical -ne $true }
            
            $duplicates += [PSCustomObject]@{
                fileName = $group.Name
                canonicalPath = if ($canonical) { $canonical.path } else { $null }
                duplicatePaths = $nonCanonical.path
                recommendation = if ($canonical) { "Keep: $($canonical.path), Move others to legacy/" } else { "Designate one as canonical" }
            }
        }
    }
    
    return $duplicates
}

