#!/usr/bin/env pwsh
<#
    phase-0-create-governance-ssot.ps1
    PHASE_0 Create Governance SSOT Script
    
    Purpose: Create PROJECT_PHASES.json as SSOT for phase governance (GOV-PHASE-01)
    
    Description:
    - Creates registry/governance/ directory if missing
    - Creates registry/governance/PROJECT_PHASES.json with PHASE_0 definition
    - Sets currentPhase to "PHASE_0"
    - Includes all PHASE_0 metadata from PHASES_14_BLUEPRINT.md
    
    Inputs:
    - $RepoRoot - Repository root path (auto-detected)
    - $GovernanceDir - Governance directory path (default: registry/governance/)
    
    Outputs:
    - registry/governance/PROJECT_PHASES.json created
    - Console confirmation
    
    Verification Criteria:
    - File exists at registry/governance/PROJECT_PHASES.json
    - File contains valid JSON
    - File contains currentPhase: "PHASE_0"
    - File contains PHASE_0 definition with all required fields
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
Write-Host " 📝 PHASE_0: Create Governance SSOT (GOV-PHASE-01)" -ForegroundColor Cyan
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

# Create PROJECT_PHASES.json
$projectPhasesPath = Join-Path $GovernanceDir "PROJECT_PHASES.json"

if (Test-Path $projectPhasesPath) {
    Write-Host "⚠️  PROJECT_PHASES.json already exists: $projectPhasesPath" -ForegroundColor Yellow
    Write-Host "   Reading existing file..." -ForegroundColor Gray
    try {
        $existing = Get-Content $projectPhasesPath -Raw | ConvertFrom-Json
        Write-Host "   Current Phase: $($existing.currentPhase)" -ForegroundColor Gray
        Write-Host "   Last Updated: $($existing.lastUpdatedAt)" -ForegroundColor Gray
        
        $overwrite = Read-Host "   Do you want to overwrite? (y/N)"
        if ($overwrite -ne "y" -and $overwrite -ne "Y") {
            Write-Host "   Operation cancelled. Existing file preserved." -ForegroundColor Yellow
            exit 0
        }
    } catch {
        Write-Host "   ⚠️  Existing file is invalid JSON. Will overwrite." -ForegroundColor Yellow
    }
}

Write-Host "Creating PROJECT_PHASES.json..." -ForegroundColor Yellow

$projectPhases = @{
    version = "1.0.0"
    currentPhase = "PHASE_0"
    lastUpdatedAt = (Get-Date).ToString("o")
    lastUpdatedBy = "human"
    governancePolicy = "GOV-PHASE-01"
    governancePolicyDescription = "currentPhase is read-only from this SSOT file. Phase transitions require manual governance action."
    phases = @(
        @{
            phaseId = "PHASE_0"
            phaseName = "Bootstrap Orchestrator Files"
            phaseNameArabic = "تثبيت ملفات الأوركسترا"
            phaseFamily = "Family A: Orchestrator Bootstrap & Reality Understanding"
            description = "Establish orchestrator as working file structure and scripts, with ability to create state even if platform itself is chaotic."
            objectives = @(
                "Ensure main orchestrator script exists and is loadable"
                "Ensure state file can be created and read"
                "Ensure all orchestrator directories exist"
                "Ensure pre-flight checks pass without fatal errors"
                "Ensure all orchestrator scripts exist and are loadable"
                "Ensure no orchestrator fatal errors occur"
                "Ensure minimum 8 guards are functional"
                "Ensure core components are available"
            )
            acceptanceCriteria = @(
                "Main script exists and is loadable"
                "State file exists and is readable/writable"
                "All 12 directories exist"
                "All 4 core modules are loadable"
                "All 8 guards are implemented"
                "Pre-flight test passes (or WARN acceptable)"
                "All 4 components are available"
            )
            keyMetrics = @{
                fileExistence = "100%"
                loadability = "100%"
                guardImplementation = "8/8 (100%)"
                componentAvailability = "4/4 (100%)"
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
            )
            components = @(
                "ActivationManager"
                "ConfigLoader"
                "GlobalGuards"
                "OrchestratorPathGuard"
            )
            relatedServices = @()
            relatedSurfaces = @()
            dependencies = @{
                prerequisites = @()
                blocks = @("PHASE_1")
            }
        }
    )
}

try {
    $json = $projectPhases | ConvertTo-Json -Depth 10
    $json | Out-File -FilePath $projectPhasesPath -Encoding UTF8 -Force
    
    Write-Host "  ✅ PROJECT_PHASES.json created successfully" -ForegroundColor Green
    Write-Host "     Path: $projectPhasesPath" -ForegroundColor Gray
    Write-Host "     Current Phase: PHASE_0" -ForegroundColor Gray
    Write-Host ""
    Write-Host "📝 Note: This file is the SSOT for phase governance (GOV-PHASE-01)" -ForegroundColor Cyan
    Write-Host "   Phase transitions require manual governance action (edit this file)" -ForegroundColor Cyan
    Write-Host ""
    
    exit 0
} catch {
    Write-Host "  ❌ Failed to create PROJECT_PHASES.json: $_" -ForegroundColor Red
    exit 1
}

