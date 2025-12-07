# ======================================================
# Layer 4: Version Conflict Detector
# ======================================================
# Orchestrator Charter v1.0 - Dependency Conflict Detection
# ======================================================

function Test-DependencyConflicts {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$DependencyMap,
        [Parameter(Mandatory = $false)]
        [string[]]$CriticalLibraries = @("react", "react-native", "@nestjs/core", "typescript")
    )
    
    $hasCriticalConflict = $false
    $conflicts = @()
    
    foreach ($conflict in $DependencyMap.conflicts) {
        $isCritical = $conflict.library -in $CriticalLibraries
        
        if ($isCritical) {
            $hasCriticalConflict = $true
        }
        
        $conflicts += [PSCustomObject]@{
            library = $conflict.library
            versions = $conflict.versions
            severity = $conflict.severity
            isCritical = $isCritical
            recommendation = Get-UnificationRecommendation -Conflict $conflict
        }
    }
    
    return [PSCustomObject]@{
        hasConflicts = $conflicts.Count -gt 0
        hasCriticalConflicts = $hasCriticalConflict
        conflicts = $conflicts
        blocksApply = $hasCriticalConflict
    }
}

function Get-UnificationRecommendation {
    param([psobject]$Conflict)
    
    # Find most common version
    $versionCounts = @{}
    foreach ($loc in $Conflict.locations) {
        if (-not $versionCounts.ContainsKey($loc.version)) {
            $versionCounts[$loc.version] = 0
        }
        $versionCounts[$loc.version]++
    }
    
    $mostCommon = ($versionCounts.GetEnumerator() | Sort-Object Value -Descending | Select-Object -First 1).Key
    
    return "Unify to version '$mostCommon' (used in $($versionCounts[$mostCommon]) locations)"
}

