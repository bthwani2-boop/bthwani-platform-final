#!/usr/bin/env pwsh
<#
    phase-0-directory-structure-setup.ps1
    PHASE_0 Directory Structure Setup Script
    
    Purpose: Ensure all required directories exist
    
    Description:
    - Creates all 12 required directories if missing
    - Verifies directory structure matches requirements
    - Reports any missing directories
    
    Inputs:
    - $RepoRoot - Repository root path (auto-detected)
    - $ScriptDir - Orchestrator scripts directory (auto-detected)
    - $RegistryRoot - Registry root path (auto-detected)
    
    Outputs:
    - Directories created (if missing)
    - Directory structure report
    
    Verification Criteria:
    - All 12 directories exist after execution
    - Directory structure matches requirements
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot
)

# Auto-detect repo root if not provided
if (-not $RepoRoot) {
    $ScriptDir = Split-Path -Parent $PSScriptRoot
    $RepoRoot = (Resolve-Path (Join-Path $ScriptDir ".." ".." "..")).Path
}

$ScriptDir = Join-Path $RepoRoot "scripts" "orchestrator"
$RegistryRoot = Join-Path $RepoRoot "registry"
$OrchestratorRegistryDir = Join-Path $RegistryRoot "orchestrator"
$GovernanceDir = Join-Path $RegistryRoot "governance"

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " 📁 PHASE_0: Directory Structure Setup" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$requiredDirs = @(
    @{ Name = "core"; Path = Join-Path $ScriptDir "core"; Type = "Script" }
    @{ Name = "ssot"; Path = Join-Path $ScriptDir "ssot"; Type = "Script" }
    @{ Name = "analysis"; Path = Join-Path $ScriptDir "analysis"; Type = "Script" }
    @{ Name = "guards"; Path = Join-Path $ScriptDir "guards"; Type = "Script" }
    @{ Name = "enforcement"; Path = Join-Path $ScriptDir "enforcement"; Type = "Script" }
    @{ Name = "monitoring"; Path = Join-Path $ScriptDir "monitoring"; Type = "Script" }
    @{ Name = "orchestrator registry"; Path = $OrchestratorRegistryDir; Type = "Registry" }
    @{ Name = "sessions"; Path = Join-Path $OrchestratorRegistryDir "sessions"; Type = "Registry" }
    @{ Name = "reports"; Path = Join-Path $OrchestratorRegistryDir "reports"; Type = "Registry" }
    @{ Name = "plans"; Path = Join-Path $OrchestratorRegistryDir "plans"; Type = "Registry" }
    @{ Name = "logs"; Path = Join-Path $OrchestratorRegistryDir "logs"; Type = "Registry" }
    @{ Name = "governance"; Path = $GovernanceDir; Type = "Registry" }
)

$created = 0
$existing = 0
$failed = 0

foreach ($dir in $requiredDirs) {
    if (Test-Path $dir.Path) {
        Write-Host "  ✅ $($dir.Name): Exists ($($dir.Type))" -ForegroundColor Green
        $existing++
    } else {
        try {
            New-Item -ItemType Directory -Path $dir.Path -Force | Out-Null
            Write-Host "  ✅ $($dir.Name): Created ($($dir.Type))" -ForegroundColor Green
            $created++
        } catch {
            Write-Host "  ❌ $($dir.Name): Failed to create - $_" -ForegroundColor Red
            $failed++
        }
    }
}

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " 📊 Directory Structure Summary" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "Total Directories: $($requiredDirs.Count)" -ForegroundColor White
Write-Host "  ✅ Existing: $existing" -ForegroundColor Green
Write-Host "  ✅ Created: $created" -ForegroundColor Green
Write-Host "  ❌ Failed: $failed" -ForegroundColor $(if ($failed -gt 0) { "Red" } else { "Gray" })
Write-Host ""

if ($failed -eq 0) {
    Write-Host "✅ All directories are ready!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "❌ Some directories failed to create. Please check permissions." -ForegroundColor Red
    exit 1
}

