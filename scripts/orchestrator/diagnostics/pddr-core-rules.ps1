# ======================================================
# PDDR Core Rules & Quality Framework
# ======================================================
# Implements fundamental rules for PDDR quality and consistency
# ======================================================

# ======================================================
# Rule 1: Single Source of Truth for Global Scores
# ======================================================

function Get-PDDRGlobalScores {
    param([psobject]$Pddr)
    
    # Calculate once from central source
    if (-not $Pddr.meta.globalProgressScore) {
        $Pddr.meta.globalProgressScore = Calculate-PDDRGlobalProgressScore -Pddr $Pddr
    }
    if (-not $Pddr.meta.overallStatus -or $Pddr.meta.overallStatus -eq "UNKNOWN") {
        $Pddr.meta.overallStatus = Calculate-PDDROverallStatus -Pddr $Pddr
    }
    if (-not $Pddr.meta.confidenceLevel -or $Pddr.meta.confidenceLevel -eq "Low") {
        $Pddr.meta.confidenceLevel = Calculate-PDDRConfidenceLevel -Pddr $Pddr
    }
    
    # Return as single source object
    return [PSCustomObject]@{
        globalProgressScore = $Pddr.meta.globalProgressScore
        overallStatus = $Pddr.meta.overallStatus
        confidenceLevel = $Pddr.meta.confidenceLevel
        riskIndex = $Pddr.meta.riskIndex
        maturityIndex = $Pddr.meta.maturityIndex
        stabilityIndex = $Pddr.meta.stabilityIndex
    }
}

# ======================================================
# Rule 2: Reset PDDR State (No Cross-Run Pollution)
# ======================================================

function Reset-PDDRState {
    param([psobject]$Pddr)
    
    # Reset all internal counters and arrays
    if ($Pddr) {
        # Reset meta scores to initial state
        $Pddr.meta.globalProgressScore = 0
        $Pddr.meta.overallStatus = "UNKNOWN"
        $Pddr.meta.confidenceLevel = "Low"
        $Pddr.meta.riskIndex = 0
        $Pddr.meta.maturityIndex = 0
        $Pddr.meta.stabilityIndex = 0
        $Pddr.meta.constraints = @()
        $Pddr.meta.assumptions = @()
    }
    
    Write-Info "  PDDR state reset - starting fresh analysis"
}

# ======================================================
# Rule 3: Format Values (No Raw Objects in Output)
# ======================================================

function Format-PDDRValue {
    param([object]$Value)
    
    if ($null -eq $Value) {
        return "N/A"
    }
    
    # Handle arrays
    if ($Value -is [array]) {
        if ($Value.Count -eq 0) {
            return "0 items"
        }
        return "$($Value.Count) items"
    }
    
    # Handle hashtables/objects
    if ($Value -is [hashtable] -or $Value.GetType().Name -match "Hashtable|Dictionary|PSCustomObject") {
        # Try to extract meaningful summary
        if ($Value.Count -gt 0) {
            $keys = $Value.Keys -join ", "
            return "Object with $($Value.Count) properties: $keys"
        }
        return "Empty object"
    }
    
    # Handle strings
    if ($Value -is [string]) {
        # Remove PowerShell expression syntax if present
        $Value = $Value -replace '\$\([^)]+\)', '[calculated]'
        return $Value
    }
    
    # Default: convert to string
    return $Value.ToString()
}

# ======================================================
# Rule 4: Status Level & Color Thresholds
# ======================================================

function Get-PDDRStatusLevel {
    param([double]$Score)
    
    if ($Score -lt 3) {
        return "BROKEN"
    } elseif ($Score -lt 7) {
        return "DEGRADED"
    } else {
        return "OK"
    }
}

function Get-PDDRStatusColor {
    param([double]$Score)
    
    if ($Score -lt 3) {
        return "Red"
    } elseif ($Score -lt 7) {
        return "Yellow"
    } else {
        return "Green"
    }
}

function Get-PDDRStatusBadge {
    param([double]$Score)
    
    $level = Get-PDDRStatusLevel -Score $Score
    $color = Get-PDDRStatusColor -Score $Score
    
    return [PSCustomObject]@{
        level = $level
        color = $color
        badge = switch ($level) {
            "BROKEN" { "🔴" }
            "DEGRADED" { "🟡" }
            "OK" { "🟢" }
            default { "" }
        }
    }
}

# ======================================================
# Rule 5: SSoT Core Artifacts Priority
# ======================================================

function Get-PDDRSSoTCoreArtifacts {
    return @(
        @{
            name = "Master_OpenAPI.yaml"
            path = "registry/master/Master_OpenAPI.yaml"
            priority = "Critical"
            wave = 0
            description = "Master OpenAPI specification - single source of truth for all API operations"
        },
        @{
            name = "Master_TRACEABILITY.csv"
            path = "registry/master/Master_TRACEABILITY.csv"
            priority = "Critical"
            wave = 0
            description = "Traceability matrix linking operations, screens, services, and dashboards"
        },
        @{
            name = "Master_SCREENS_CATALOG.csv"
            path = "registry/master/Master_SCREENS_CATALOG.csv"
            priority = "Critical"
            wave = 0
            description = "Complete catalog of all screens across all apps and surfaces"
        },
        @{
            name = "Master_OPERATIONS_UNIVERSE.csv"
            path = "registry/master/Master_OPERATIONS_UNIVERSE.csv"
            priority = "High"
            wave = 0
            description = "Universe of all operations across the platform"
        }
    )
}

function Test-PDDRSSoTArtifacts {
    param([string]$RepoRoot)
    
    $artifacts = Get-PDDRSSoTCoreArtifacts
    $results = @()
    $missingCount = 0
    
    foreach ($artifact in $artifacts) {
        $fullPath = Join-Path $RepoRoot $artifact.path
        $exists = Test-Path $fullPath
        
        if (-not $exists) {
            $missingCount++
        }
        
        $results += [PSCustomObject]@{
            name = $artifact.name
            path = $artifact.path
            exists = $exists
            priority = $artifact.priority
            wave = $artifact.wave
            description = $artifact.description
        }
    }
    
    return [PSCustomObject]@{
        artifacts = $results
        totalCount = $artifacts.Count
        missingCount = $missingCount
        allPresent = ($missingCount -eq 0)
    }
}

# ======================================================
# Rule 6: Remove Duplicate Actions
# ======================================================

function Remove-DuplicateActions {
    param([array]$Actions)
    
    if (-not $Actions -or $Actions.Count -eq 0) {
        return @()
    }
    
    $seen = @{}
    $unique = @()
    
    foreach ($action in $Actions) {
        # Create unique key from id and title
        $key = "$($action.id)|$($action.title)"
        
        if (-not $seen.ContainsKey($key)) {
            $seen[$key] = $true
            $unique += $action
        }
    }
    
    return $unique
}

# ======================================================
# Rule 7: Validate PDDR Completeness
# ======================================================

function Validate-PDDRCompleteness {
    param([psobject]$Pddr)
    
    $errors = @()
    $warnings = @()
    
    # Check all sections exist
    for ($i = 0; $i -le 17; $i++) {
        if (-not $Pddr.sections[$i]) {
            $errors += "Section $i is missing"
        } else {
            $section = $Pddr.sections[$i]
            
            # Check for placeholder values
            if ($section.sectionScore -eq 0 -and $section.status -eq "UNKNOWN") {
                $warnings += "Section $i ($($section.sectionName)) has placeholder values (0/10, UNKNOWN) without documented reason"
            }
            
            # Check metrics exist
            if (-not $section.metrics) {
                $warnings += "Section $i ($($section.sectionName)) has no metrics"
            }
        }
    }
    
    # Check global scores consistency
    $globalScores = Get-PDDRGlobalScores -Pddr $Pddr
    
    # Verify Executive Summary matches meta
    $execSummary = $Pddr.sections[1]
    if ($execSummary) {
        if ($execSummary.metrics.globalProgressScore -and 
            $execSummary.metrics.globalProgressScore -ne $globalScores.globalProgressScore) {
            $errors += "Executive Summary globalProgressScore ($($execSummary.metrics.globalProgressScore)) does not match meta ($($globalScores.globalProgressScore))"
        }
    }
    
    # Verify Section 16 matches meta
    $finalSection = $pddr.sections[16]
    if ($finalSection) {
        if ($finalSection.metrics.globalProgressScore -and 
            $finalSection.metrics.globalProgressScore -ne $globalScores.globalProgressScore) {
            $errors += "Section 16 globalProgressScore ($($finalSection.metrics.globalProgressScore)) does not match meta ($($globalScores.globalProgressScore))"
        }
    }
    
    return [PSCustomObject]@{
        isValid = ($errors.Count -eq 0)
        errors = $errors
        warnings = $warnings
        errorCount = $errors.Count
        warningCount = $warnings.Count
    }
}

# ======================================================
# Rule 8: Format Coverage Metric Names
# ======================================================

function Format-PDDRCoverageName {
    param(
        [string]$BaseName,
        [string]$MetricType  # "Parity", "Coverage", "Traceability", "Completeness"
    )
    
    $typeMap = @{
        "Parity" = "Parity"
        "Coverage" = "Coverage"
        "Traceability" = "Traceability Coverage"
        "Completeness" = "Completeness"
    }
    
    $type = if ($typeMap.ContainsKey($MetricType)) { $typeMap[$MetricType] } else { $MetricType }
    
    return "$BaseName $type %"
}

# ======================================================
# Rule 9: Ensure All Sections Covered
# ======================================================

function Ensure-PDDRFullCoverage {
    param([psobject]$Pddr)
    
    $missingSections = @()
    
    for ($i = 0; $i -le 17; $i++) {
        if (-not $Pddr.sections[$i]) {
            $missingSections += $i
        }
    }
    
    if ($missingSections.Count -gt 0) {
        Write-Warn "Missing sections: $($missingSections -join ', ')"
        Write-Warn "PDDR requires all sections 0-17 to be present"
        
        # Create placeholder sections for missing ones
        foreach ($idx in $missingSections) {
            $pddr.sections[$idx] = [PSCustomObject]@{
                sectionId = $idx
                sectionName = "Section $idx (Missing)"
                sectionScore = 0
                status = "UNKNOWN"
                summary = "This section was not generated. This indicates a problem in PDDR generation."
                metrics = @{}
                issues = @(
                    [PSCustomObject]@{
                        id = "MISSING-SECTION-$idx"
                        title = "Section $idx not generated"
                        description = "This section was expected but not generated during PDDR execution"
                        severityLevel = "High"
                        impact = "Platform"
                    }
                )
                nextActions = @()
            }
        }
    }
    
    return ($missingSections.Count -eq 0)
}

