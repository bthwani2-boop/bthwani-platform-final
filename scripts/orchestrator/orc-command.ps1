#!/usr/bin/env pwsh
<#
    orc-command.ps1
    Direct ORC command for Orchestrator Pulse View
    Can be called directly or via orchestrator control command
#>

param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot = $null
)

if (-not $RepoRoot) {
    $RepoRoot = (Get-Location).ProviderPath
}

# Load orc-pulse module
$orcPulsePath = Join-Path $RepoRoot "scripts\orchestrator\monitoring\orc-pulse.ps1"

if (-not (Test-Path $orcPulsePath)) {
    Write-Host "Error: orc-pulse.ps1 not found at: $orcPulsePath" -ForegroundColor Red
    exit 1
}

try {
    . $orcPulsePath
    
    # Display Pulse View
    Invoke-OrchestratorPulseView -RepoRoot $RepoRoot
} catch {
    Write-Host "[ORC] FAILED to display pulse view." -ForegroundColor Red
    Write-Warning $_
    Write-Host ""
    Write-Host "Alternative: Run via orchestrator:" -ForegroundColor Yellow
    $orchestratorPath = Join-Path $RepoRoot "scripts\orchestrator\universal-agent-orchestrator.ps1"
    Write-Host "  pwsh $orchestratorPath -Task `"orc`" -Mode `"analyze`"" -ForegroundColor Gray
    exit 1
}
