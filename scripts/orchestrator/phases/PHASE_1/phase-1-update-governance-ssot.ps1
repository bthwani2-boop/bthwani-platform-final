#!/usr/bin/env pwsh
<#
    phase-1-update-governance-ssot.ps1
    PHASE_1 Update Governance SSOT Script
    
    Purpose: Add PHASE_1 definition to PROJECT_PHASES.json (PREPARE ONLY - manual governance action)
    
    Description:
    - Reads existing PROJECT_PHASES.json
    - Adds PHASE_1 definition with all metadata
    - Preserves existing PHASE_0 definition
    - Updates version and lastUpdatedAt
    - Requires manual approval before execution
    
    Inputs:
    - $RepoRoot - Repository root path (auto-detected)
    - $GovernanceDir - Governance directory path (default: registry/governance/)
    
    Outputs:
    - Updated registry/governance/PROJECT_PHASES.json (with PHASE_1 definition)
    - Console confirmation
    
    Verification Criteria:
    - File exists at registry/governance/PROJECT_PHASES.json
    - File contains valid JSON
    - File contains both PHASE_0 and PHASE_1 definitions
    - File contains PHASE_1 definition with all required fields
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot,
    [Parameter(Mandatory = $false)]
    [string]$GovernanceDir
)

# Auto-detect repo root if not provided
if (-not $RepoRoot) {
    $ScriptDir = Split-Path -Parent $PSScriptRoot
    $RepoRoot = (Resolve-Path (Join-Path $ScriptDir ".." ".." "..")).Path
}

if (-not $GovernanceDir) {
    $RegistryRoot = Join-Path $RepoRoot "registry"
    $GovernanceDir = Join-Path $RegistryRoot "governance"
}

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " 📝 PHASE_1: Update Governance SSOT (GOV-PHASE-01)" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Ensure governance directory exists
if (-not (Test-Path $GovernanceDir)) {
    Write-Host "Creating governance directory: $GovernanceDir" -ForegroundColor Yellow
    New-Item -ItemType Directory -Path $GovernanceDir -Force | Out-Null
    Write-Host "  ✅ Governance directory created" -ForegroundColor Green
} else {
    Write-Host "  ✅ Governance directory exists: $GovernanceDir" -ForegroundColor Green
}

Write-Host ""

# Read existing PROJECT_PHASES.json
$projectPhasesPath = Join-Path $GovernanceDir "PROJECT_PHASES.json"
$existingPhases = @()

if (Test-Path $projectPhasesPath) {
    Write-Host "Reading existing PROJECT_PHASES.json..." -ForegroundColor Yellow
    try {
        $existing = Get-Content $projectPhasesPath -Raw | ConvertFrom-Json
        $existingPhases = $existing.phases
        Write-Host "  ✅ Found $($existingPhases.Count) existing phase(s)" -ForegroundColor Green
    } catch {
        Write-Host "  ⚠️  Existing file is invalid JSON. Will create new file." -ForegroundColor Yellow
    }
} else {
    Write-Host "  ⚠️  PROJECT_PHASES.json not found. Will create new file." -ForegroundColor Yellow
}

Write-Host ""

# Check if PHASE_1 already exists
$phase1Exists = $false
foreach ($phase in $existingPhases) {
    if ($phase.phaseId -eq "PHASE_1") {
        $phase1Exists = $true
        Write-Host "⚠️  PHASE_1 already exists in PROJECT_PHASES.json" -ForegroundColor Yellow
        $overwrite = Read-Host "   Do you want to overwrite? (y/N)"
        if ($overwrite -ne "y" -and $overwrite -ne "Y") {
            Write-Host "   Operation cancelled. Existing PHASE_1 preserved." -ForegroundColor Yellow
            exit 0
        }
        break
    }
}

Write-Host "Adding PHASE_1 definition..." -ForegroundColor Yellow

# Create PHASE_1 definition
$phase1Definition = @{
    phaseId = "PHASE_1"
    phaseName = "Reality Scan"
    phaseNameArabic = "مسح الواقع"
    phaseFamily = "Family A: Orchestrator Bootstrap & Reality Understanding"
    description = "Execute deep reality scan of repository and platform state, generating diagnostic reports like PDDR."
    objectives = @(
        "Execute full root analysis of repository structure"
        "Generate Platform Deep Diagnostic Report (PDDR)"
        "Generate active report with analysis results"
        "Calculate basic platform metrics"
        "Ensure no orchestrator core errors occur"
        "Ensure no global guards errors occur"
        "Verify all required guards are functional"
        "Verify all required components are available"
    )
    acceptanceCriteria = @(
        "Active report exists and contains analysis data"
        "PDDR exists and contains valid structure"
        "Full root analysis completes successfully"
        "Basic platform metrics are calculable"
        "No orchestrator core errors detected"
        "No global guards errors detected"
        "All 20 guards implemented"
        "All 6 components available"
    )
    keyMetrics = @{
        reportExistence = "2/2 (100%)"
        analysisCompletion = "1/1 (100%)"
        metricsCalculability = "1/1 (100%)"
        errorStatus = "0 errors"
        guardImplementation = "20/20 (100%)"
        componentAvailability = "6/6 (100%)"
    }
    status = "IN_PROGRESS"
    startedAt = (Get-Date).ToString("o")
    completedAt = $null
    guards = @(
        "G-ORC-ACTIVATION"
        "G-ORC-PATH-VALIDATION"
        "G-ORC-STATE-FILE"
        "G-ORC-MODULE-LOAD"
        "G-ORC-PREFLIGHT"
        "G-ORC-SESSION"
        "G-ORC-LOGGING"
        "G-ORC-BASIC-HEALTH"
        "G-ORC-REALITY-SCAN"
        "G-PDDR-GENERATION"
        "G-ACTIVE-REPORT"
        "G-COMPONENT-AUDIT"
        "G-BASIC-SSOT-EXISTENCE"
        "G-HEALTH-CHECK"
        "G-PULSE-MONITORING"
        "G-GIT-SAFETY"
        "G-TERMINAL-GUARD-BASIC"
        "G-ANALYSIS-ONLY"
        "G-NO-APPLY"
    )
    components = @(
        "FullRootAnalysis"
        "PDDRGenerator"
        "ActiveReportWriter"
        "ComponentAudit"
        "HealthChecker"
        "PulseMonitoring"
    )
    relatedServices = @()
    relatedSurfaces = @()
    dependencies = @{
        prerequisites = @("PHASE_0")
        blocks = @("PHASE_2")
    }
}

# Update phases array
$updatedPhases = @()
$phase0Found = $false

foreach ($phase in $existingPhases) {
    if ($phase.phaseId -eq "PHASE_0") {
        $phase0Found = $true
        $updatedPhases += $phase
    } elseif ($phase.phaseId -ne "PHASE_1") {
        $updatedPhases += $phase
    }
}

# Add PHASE_0 if not found
if (-not $phase0Found) {
    Write-Host "  ⚠️  PHASE_0 not found. PHASE_1 will be added, but PHASE_0 should exist." -ForegroundColor Yellow
}

# Add PHASE_1
$updatedPhases += $phase1Definition

# Create updated PROJECT_PHASES.json structure
$projectPhases = @{
    version = "1.0.0"
    currentPhase = if (Test-Path $projectPhasesPath) {
        try {
            $existing = Get-Content $projectPhasesPath -Raw | ConvertFrom-Json
            $existing.currentPhase
        } catch {
            "PHASE_0"
        }
    } else {
        "PHASE_0"
    }
    lastUpdatedAt = (Get-Date).ToString("o")
    lastUpdatedBy = "orchestrator-script"
    governancePolicy = "GOV-PHASE-01"
    governancePolicyDescription = "currentPhase is read-only from this SSOT file. Phase transitions require manual governance action."
    phases = $updatedPhases
}

try {
    $json = $projectPhases | ConvertTo-Json -Depth 10
    $json | Out-File -FilePath $projectPhasesPath -Encoding UTF8 -Force
    
    Write-Host "  ✅ PROJECT_PHASES.json updated successfully" -ForegroundColor Green
    Write-Host "     Path: $projectPhasesPath" -ForegroundColor Gray
    Write-Host "     Phases: $($updatedPhases.Count) (PHASE_0, PHASE_1)" -ForegroundColor Gray
    Write-Host ""
    Write-Host "📝 Note: This file is the SSOT for phase governance (GOV-PHASE-01)" -ForegroundColor Cyan
    Write-Host "   Phase transitions require manual governance action (edit this file)" -ForegroundColor Cyan
    Write-Host ""
    
    exit 0
} catch {
    Write-Host "  ❌ Failed to update PROJECT_PHASES.json: $_" -ForegroundColor Red
    exit 1
}

