#!/usr/bin/env pwsh
<#
    phase-0-directory-verification.ps1
    PHASE_0 Directory Verification
    
    Purpose: Verify all 12 required directories exist
    
    Description:
    - Checks existence of all 12 required directories
    - Reports missing directories
    - Generates directory structure report
    
    Inputs:
    - $RepoRoot - Repository root path (auto-detected)
    
    Outputs:
    - registry/orchestrator/reports/phase-0-task-0.3-directories.json
    - Console output with directory status
    
    Files Handled:
    - Directory paths (no file modifications)
    
    Verification Criteria:
    - All 12 directories exist = TRUE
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
$ReportsDir = Join-Path $OrchestratorRegistryDir "reports"

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " 📁 PHASE_0: Directory Verification" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$results = @{
    phase = "PHASE_0_BOOTSTRAP_ORC_FILES"
    task = "Task_0.3_Directory_Verification"
    verifiedAt = (Get-Date).ToString("o")
    directories = @()
    totalRequired = 12
    found = 0
    missing = 0
    overallStatus = "UNKNOWN"
}

# Define all 12 required directories
$requiredDirs = @(
    @{ Name = "core"; Path = Join-Path $ScriptDir "core"; Type = "Script"; Category = "Scripts" }
    @{ Name = "ssot"; Path = Join-Path $ScriptDir "ssot"; Type = "Script"; Category = "Scripts" }
    @{ Name = "analysis"; Path = Join-Path $ScriptDir "analysis"; Type = "Script"; Category = "Scripts" }
    @{ Name = "guards"; Path = Join-Path $ScriptDir "guards"; Type = "Script"; Category = "Scripts" }
    @{ Name = "enforcement"; Path = Join-Path $ScriptDir "enforcement"; Type = "Script"; Category = "Scripts" }
    @{ Name = "monitoring"; Path = Join-Path $ScriptDir "monitoring"; Type = "Script"; Category = "Scripts" }
    @{ Name = "orchestrator registry"; Path = $OrchestratorRegistryDir; Type = "Registry"; Category = "Registry" }
    @{ Name = "sessions"; Path = Join-Path $OrchestratorRegistryDir "sessions"; Type = "Registry"; Category = "Registry" }
    @{ Name = "reports"; Path = Join-Path $OrchestratorRegistryDir "reports"; Type = "Registry"; Category = "Registry" }
    @{ Name = "plans"; Path = Join-Path $OrchestratorRegistryDir "plans"; Type = "Registry"; Category = "Registry" }
    @{ Name = "logs"; Path = Join-Path $OrchestratorRegistryDir "logs"; Type = "Registry"; Category = "Registry" }
    @{ Name = "governance"; Path = $GovernanceDir; Type = "Registry"; Category = "Registry" }
)

foreach ($dir in $requiredDirs) {
    $dirResult = @{
        name = $dir.Name
        path = $dir.Path
        type = $dir.Type
        category = $dir.Category
        exists = $false
        accessible = $false
    }
    
    if (Test-Path $dir.Path) {
        $dirResult.exists = $true
        $results.found++
        
        # Check if accessible (readable)
        try {
            $null = Get-ChildItem $dir.Path -ErrorAction Stop
            $dirResult.accessible = $true
            Write-Host "  ✅ $($dir.Name): Exists ($($dir.Type))" -ForegroundColor Green
        } catch {
            $dirResult.accessible = $false
            Write-Host "  ⚠️  $($dir.Name): Exists but not accessible - $_" -ForegroundColor Yellow
        }
    } else {
        $dirResult.exists = $false
        $results.missing++
        Write-Host "  ❌ $($dir.Name): Missing ($($dir.Type))" -ForegroundColor Red
        Write-Host "    Expected: $($dir.Path)" -ForegroundColor Gray
    }
    
    $results.directories += $dirResult
}

# Determine overall status
if ($results.found -eq $results.totalRequired -and ($results.directories | Where-Object { $_.exists -and -not $_.accessible }).Count -eq 0) {
    $results.overallStatus = "PASS"
} else {
    $results.overallStatus = "FAIL"
}

# Save report
$reportPath = Join-Path $ReportsDir "phase-0-task-0.3-directories.json"
$reportDir = Split-Path $reportPath -Parent
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

$results | ConvertTo-Json -Depth 10 | Out-File -FilePath $reportPath -Encoding UTF8

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " 📊 Verification Summary" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "Total Required: $($results.totalRequired)" -ForegroundColor White
Write-Host "  ✅ Found: $($results.found)" -ForegroundColor Green
Write-Host "  ❌ Missing: $($results.missing)" -ForegroundColor $(if ($results.missing -gt 0) { "Red" } else { "Gray" })
Write-Host ""
Write-Host "  Overall Status: $($results.overallStatus)" -ForegroundColor $(if ($results.overallStatus -eq "PASS") { "Green" } else { "Red" })
Write-Host ""
Write-Host "📄 Report saved: $reportPath" -ForegroundColor Cyan
Write-Host ""

if ($results.overallStatus -eq "PASS") {
    exit 0
} else {
    exit 1
}

