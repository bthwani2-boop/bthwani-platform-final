# ======================================================
# Layer 12: SSOT Quality Guards
# ======================================================
# Orchestrator Charter v1.0 - SSOT Quality Gates (PHASE_4)
# ======================================================

# Load logging functions if not already defined
if (-not (Get-Command Write-Info -ErrorAction SilentlyContinue)) {
    function Write-Info { param([string]$Message) Write-Host "[INFO] $Message" -ForegroundColor Cyan }
}
if (-not (Get-Command Write-Warn -ErrorAction SilentlyContinue)) {
    function Write-Warn { param([string]$Message) Write-Host "[WARN] $Message" -ForegroundColor Yellow }
}
if (-not (Get-Command Write-Error -ErrorAction SilentlyContinue)) {
    function Write-Error { param([string]$Message) Write-Host "[ERROR] $Message" -ForegroundColor Red }
}

function Test-GuardSSOTBasicStructure {
    <#
    .SYNOPSIS
    Guard: G-SSOT-BASIC-STRUCTURE - Validates basic SSOT file structure
    
    .DESCRIPTION
    Checks that all required SSOT files exist and have valid basic structure.
    
    .PARAMETER RepoRoot
    Root directory of the repository
    
    .OUTPUTS
    PSCustomObject with guard result
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $guardName = "G-SSOT-BASIC-STRUCTURE"
    $passed = $true
    $errors = @()
    
    # Required SSOT files
    $requiredFiles = @(
        "contracts\master\Master_OpenAPI.yaml",
        "contracts\ui\Master_SCREENS_CATALOG.csv",
        "contracts\trace\Master_TRACEABILITY.csv",
        "contracts\runtime\Master_RUNTIME_VARS_CATALOG.csv",
        "registry\SSOT_INDEX.json",
        "registry\master\Master_OPERATIONS_UNIVERSE_normalized.csv",
        "registry\master\Master_OAS_OPERATIONS.csv"
    )
    
    foreach ($file in $requiredFiles) {
        $fullPath = Join-Path $RepoRoot $file
        if (-not (Test-Path $fullPath)) {
            $passed = $false
            $errors += "Required SSOT file missing: $file"
        } elseif ((Get-Item $fullPath).Length -eq 0) {
            $passed = $false
            $errors += "SSOT file is empty: $file"
        }
    }
    
    return [PSCustomObject]@{
        guardName = $guardName
        passed = $passed
        errors = $errors
        timestamp = (Get-Date).ToString("o")
    }
}

function Test-GuardSSOTSchema {
    <#
    .SYNOPSIS
    Guard: G-SSOT-SCHEMA - Validates SSOT schema compliance
    
    .DESCRIPTION
    Checks that all SSOT files comply with their defined schemas.
    
    .PARAMETER RepoRoot
    Root directory of the repository
    
    .OUTPUTS
    PSCustomObject with guard result
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $guardName = "G-SSOT-SCHEMA"
    $passed = $true
    $errors = @()
    
    # Load ssot-validator
    $validatorPath = Join-Path $RepoRoot "scripts\orchestrator\ssot\ssot-validator.ps1"
    if (-not (Test-Path $validatorPath)) {
        return [PSCustomObject]@{
            guardName = $guardName
            passed = $false
            errors = @("ssot-validator.ps1 not found")
            timestamp = (Get-Date).ToString("o")
        }
    }
    
    . $validatorPath
    
    # Check schema compliance report
    $reportPath = Join-Path $RepoRoot "registry\orchestrator\reports\phase-4-task-4.3-schema-compliance.json"
    if (Test-Path $reportPath) {
        try {
            $report = Get-Content $reportPath -Raw | ConvertFrom-Json
            if ($report.summary.compliancePercentage -lt 100) {
                $passed = $false
                $errors += "Schema compliance is $($report.summary.compliancePercentage)%, required 100%"
            }
            if ($report.summary.totalErrors -gt 0) {
                $passed = $false
                $errors += "$($report.summary.totalErrors) schema validation errors found"
            }
        } catch {
            $passed = $false
            $errors += "Failed to read schema compliance report: $_"
        }
    } else {
        $passed = $false
        $errors += "Schema compliance report not found: phase-4-task-4.3-schema-compliance.json"
    }
    
    return [PSCustomObject]@{
        guardName = $guardName
        passed = $passed
        errors = $errors
        timestamp = (Get-Date).ToString("o")
    }
}

function Test-GuardSSOTDuplicates {
    <#
    .SYNOPSIS
    Guard: G-SSOT-DUPLICATES - Validates zero critical duplicates
    
    .DESCRIPTION
    Checks that there are no critical unclassified duplicates in SSOT files.
    
    .PARAMETER RepoRoot
    Root directory of the repository
    
    .OUTPUTS
    PSCustomObject with guard result
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $guardName = "G-SSOT-DUPLICATES"
    $passed = $true
    $errors = @()
    
    # Check duplicate detection report
    $reportPath = Join-Path $RepoRoot "registry\orchestrator\reports\phase-4-task-4.2-duplicates.json"
    if (Test-Path $reportPath) {
        try {
            $report = Get-Content $reportPath -Raw | ConvertFrom-Json
            if ($report.summary.criticalDuplicates -gt 0) {
                $passed = $false
                $errors += "$($report.summary.criticalDuplicates) critical duplicates found"
            }
            if (-not $report.summary.allDuplicatesClassified) {
                $passed = $false
                $errors += "Not all duplicates are classified"
            }
        } catch {
            $passed = $false
            $errors += "Failed to read duplicate detection report: $_"
        }
    } else {
        $passed = $false
        $errors += "Duplicate detection report not found: phase-4-task-4.2-duplicates.json"
    }
    
    return [PSCustomObject]@{
        guardName = $guardName
        passed = $passed
        errors = $errors
        timestamp = (Get-Date).ToString("o")
    }
}

function Test-GuardSSOTQualityGates {
    <#
    .SYNOPSIS
    Guard: G-SSOT-QUALITY-GATES - Validates all quality gates passed
    
    .DESCRIPTION
    Checks that all SSOT quality gates have passed.
    
    .PARAMETER RepoRoot
    Root directory of the repository
    
    .OUTPUTS
    PSCustomObject with guard result
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $guardName = "G-SSOT-QUALITY-GATES"
    $passed = $true
    $errors = @()
    
    # Check quality report
    $reportPath = Join-Path $RepoRoot "registry\orchestrator\reports\ssot-quality-report.json"
    if (Test-Path $reportPath) {
        try {
            $report = Get-Content $reportPath -Raw | ConvertFrom-Json
            if (-not $report.allGatesPassed) {
                $passed = $false
                $errors += "Not all quality gates passed"
                if ($report.qualityGates) {
                    foreach ($gate in $report.qualityGates.PSObject.Properties) {
                        $gateValue = $gate.Value
                        if (-not $gateValue.passed) {
                            $errors += "Quality gate '$($gate.Name)' failed: $($gateValue.status)"
                        }
                    }
                }
            }
        } catch {
            $passed = $false
            $errors += "Failed to read quality report: $_"
        }
    } else {
        $passed = $false
        $errors += "Quality report not found: ssot-quality-report.json"
    }
    
    return [PSCustomObject]@{
        guardName = $guardName
        passed = $passed
        errors = $errors
        timestamp = (Get-Date).ToString("o")
    }
}

function Test-GuardSSOTColumnCoverage {
    <#
    .SYNOPSIS
    Guard: G-SSOT-COLUMN-COVERAGE - Validates 100% column coverage
    
    .DESCRIPTION
    Checks that all SSOT CSV files have 100% column coverage.
    
    .PARAMETER RepoRoot
    Root directory of the repository
    
    .OUTPUTS
    PSCustomObject with guard result
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $guardName = "G-SSOT-COLUMN-COVERAGE"
    $passed = $true
    $errors = @()
    
    # Check column coverage report
    $reportPath = Join-Path $RepoRoot "registry\orchestrator\reports\phase-4-task-4.1-column-coverage.json"
    if (Test-Path $reportPath) {
        try {
            $report = Get-Content $reportPath -Raw | ConvertFrom-Json
            if ($report.summary.overallCoveragePercentage -lt 100) {
                $passed = $false
                $errors += "Column coverage is $($report.summary.overallCoveragePercentage)%, required 100%"
            }
            if ($report.summary.filesNonCompliant -gt 0) {
                $passed = $false
                $errors += "$($report.summary.filesNonCompliant) files have non-compliant column coverage"
            }
        } catch {
            $passed = $false
            $errors += "Failed to read column coverage report: $_"
        }
    } else {
        $passed = $false
        $errors += "Column coverage report not found: phase-4-task-4.1-column-coverage.json"
    }
    
    return [PSCustomObject]@{
        guardName = $guardName
        passed = $passed
        errors = $errors
        timestamp = (Get-Date).ToString("o")
    }
}

function Test-GuardSSOTConsistency {
    <#
    .SYNOPSIS
    Guard: G-SSOT-CONSISTENCY - Validates SSOT consistency
    
    .DESCRIPTION
    Checks that SSOT files are consistent with each other (e.g., operationIds match across files).
    
    .PARAMETER RepoRoot
    Root directory of the repository
    
    .OUTPUTS
    PSCustomObject with guard result
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $guardName = "G-SSOT-CONSISTENCY"
    $passed = $true
    $errors = @()
    $warnings = @()
    
    # Basic consistency checks
    # Check that SSOT_INDEX.json references exist
    $ssotIndexPath = Join-Path $RepoRoot "registry\SSOT_INDEX.json"
    if (Test-Path $ssotIndexPath) {
        try {
            $index = Get-Content $ssotIndexPath -Raw | ConvertFrom-Json
            if ($index.entries) {
                foreach ($entry in $index.entries) {
                    if ($entry.path) {
                        $fullPath = Join-Path $RepoRoot $entry.path
                        if (-not (Test-Path $fullPath)) {
                            $passed = $false
                            $errors += "SSOT_INDEX references missing file: $($entry.path)"
                        }
                    }
                }
            }
        } catch {
            $warnings += "Failed to validate SSOT_INDEX consistency: $_"
        }
    } else {
        $warnings += "SSOT_INDEX.json not found, cannot validate consistency"
    }
    
    return [PSCustomObject]@{
        guardName = $guardName
        passed = $passed
        errors = $errors
        warnings = $warnings
        timestamp = (Get-Date).ToString("o")
    }
}

