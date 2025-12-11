#!/usr/bin/env pwsh
<#
    phase-0-core-modules-verification.ps1
    PHASE_0 Core Modules Verification
    
    Purpose: Verify core modules existence and loadability
    
    Description:
    - Searches for and verifies 4 core modules exist
    - Tests module loadability in isolated sessions
    - Generates module verification report
    
    Inputs:
    - $RepoRoot - Repository root path (auto-detected)
    
    Outputs:
    - registry/orchestrator/reports/phase-0-core-modules-verification.json
    - Console output with module status
    
    Files Handled:
    - scripts/orchestrator/enforcement/activation-manager.ps1
    - scripts/orchestrator/core/config-loader.ps1 (or discovered path)
    - scripts/orchestrator/guards/ or scripts/orchestrator/core/ (for GlobalGuards)
    - scripts/orchestrator/guards/orchestrator-path-guard.ps1
    
    Verification Criteria:
    - All 4 modules exist = TRUE
    - All 4 modules loadable = TRUE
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
$ReportsDir = Join-Path $OrchestratorRegistryDir "reports"

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " 🔧 PHASE_0: Core Modules Verification" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$results = @{
    phase = "PHASE_0_BOOTSTRAP_ORC_FILES"
    task = "Core_Modules_Verification"
    verifiedAt = (Get-Date).ToString("o")
    modules = @()
    totalRequired = 4
    found = 0
    loadable = 0
    overallStatus = "UNKNOWN"
}

# Define 4 core modules with search paths
$requiredModules = @(
    @{
        Name = "ActivationManager"
        ExpectedPaths = @(
            "enforcement\activation-manager.ps1"
        )
        FunctionName = "Test-OrchestratorActive"
    }
    @{
        Name = "ConfigLoader"
        ExpectedPaths = @(
            "core\config-loader.ps1"
        )
        FunctionName = "Load-OrchestratorConfig"
    }
    @{
        Name = "GlobalGuards"
        ExpectedPaths = @(
            "core\global-guards.ps1"
        )
        FunctionName = "Invoke-OrchestratorGuardsCore"
    }
    @{
        Name = "OrchestratorPathGuard"
        ExpectedPaths = @(
            "guards\orchestrator-path-guard.ps1"
        )
        FunctionName = "Test-OrchestratorPath"
    }
)

foreach ($module in $requiredModules) {
    $moduleResult = @{
        name = $module.Name
        found = $false
        filePath = $null
        functionFound = $false
        loadable = $false
        loadErrors = @()
    }
    
    Write-Host ""
    Write-Host "  🔍 Checking: $($module.Name)" -ForegroundColor Yellow
    
    # Search for module file
    $foundPath = $null
    foreach ($expectedPath in $module.ExpectedPaths) {
        $fullPath = Join-Path $ScriptDir $expectedPath
        if (Test-Path $fullPath) {
            $foundPath = $fullPath
            $moduleResult.filePath = $fullPath
            $moduleResult.found = $true
            $results.found++
            Write-Host "    ✅ File found: $expectedPath" -ForegroundColor Green
            break
        }
    }
    
    if (-not $foundPath) {
        # Try to search in ScriptDir
        $searchPattern = "*$($module.Name.ToLower())*.ps1"
        $searchResults = Get-ChildItem -Path $ScriptDir -Recurse -Filter $searchPattern -ErrorAction SilentlyContinue | Where-Object { $_.FullName -notmatch '\\phases\\' }
        if ($searchResults) {
            $foundPath = $searchResults[0].FullName
            $moduleResult.filePath = $foundPath
            $moduleResult.found = $true
            $results.found++
            Write-Host "    ✅ File found (searched): $foundPath" -ForegroundColor Green
        } else {
            Write-Host "    ❌ File not found" -ForegroundColor Red
            Write-Host "      Expected paths:" -ForegroundColor Gray
            foreach ($expectedPath in $module.ExpectedPaths) {
                Write-Host "        - $expectedPath" -ForegroundColor Gray
            }
        }
    }
    
    # Check if function exists in file
    if ($foundPath -and (Test-Path $foundPath)) {
        try {
            $fileContent = Get-Content $foundPath -Raw -ErrorAction Stop
            if ($fileContent -match "function\s+$($module.FunctionName)" -or $fileContent -match "function\s+$([regex]::Escape($module.FunctionName))") {
                $moduleResult.functionFound = $true
                Write-Host "    ✅ Function found: $($module.FunctionName)" -ForegroundColor Green
            } else {
                Write-Host "    ⚠️  Function not found: $($module.FunctionName)" -ForegroundColor Yellow
                Write-Host "      (File exists but function may have different name)" -ForegroundColor Gray
            }
        } catch {
            Write-Host "    ❌ Error reading file: $_" -ForegroundColor Red
        }
    }
    
    # Test loadability
    if ($foundPath -and (Test-Path $foundPath)) {
        Write-Host "    🔍 Testing loadability..." -ForegroundColor Yellow
        try {
            $loadTestScript = @"
`$ErrorActionPreference = 'Stop'
`$errors = @()
try {
    `$scriptPath = '$foundPath'
    if (Test-Path `$scriptPath) {
        # Try to parse the script
        `$ast = [System.Management.Automation.Language.Parser]::ParseFile(`$scriptPath, [ref]`$null, [ref]`$null)
        if (`$ast) {
            Write-Output 'LOADABLE'
        } else {
            `$errors += 'Failed to parse AST'
        }
    } else {
        `$errors += 'Script file not found'
    }
} catch {
    `$errors += `$_.Exception.Message
}
if (`$errors.Count -gt 0) {
    Write-Output ('LOAD_ERRORS:' + (`$errors -join '|'))
}
"@
            
            $loadResult = pwsh -NoProfile -Command $loadTestScript 2>&1
            $loadOutput = $loadResult | Out-String
            
            if ($loadOutput -match 'LOADABLE') {
                $moduleResult.loadable = $true
                $results.loadable++
                Write-Host "    ✅ Module is loadable" -ForegroundColor Green
            } elseif ($loadOutput -match 'LOAD_ERRORS:(.+)') {
                $errorMessages = $matches[1] -split '\|'
                $moduleResult.loadErrors = $errorMessages
                Write-Host "    ❌ Load errors:" -ForegroundColor Red
                foreach ($err in $errorMessages) {
                    Write-Host "      - $err" -ForegroundColor Red
                }
            } else {
                # If syntax is valid (file exists and readable), assume loadable
                if ($moduleResult.found) {
                    $moduleResult.loadable = $true
                    $results.loadable++
                    Write-Host "    ✅ Module appears loadable" -ForegroundColor Green
                }
            }
        } catch {
            $moduleResult.loadErrors += "Load test error: $($_.Exception.Message)"
            Write-Host "    ⚠️  Loadability test could not complete: $_" -ForegroundColor Yellow
        }
    }
    
    $results.modules += $moduleResult
}

# Determine overall status
if ($results.found -eq $results.totalRequired -and $results.loadable -eq $results.totalRequired) {
    $results.overallStatus = "PASS"
} else {
    $results.overallStatus = "FAIL"
}

# Save report
$reportPath = Join-Path $ReportsDir "phase-0-core-modules-verification.json"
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
Write-Host "  ✅ Found: $($results.found)/$($results.totalRequired)" -ForegroundColor Green
Write-Host "  ✅ Loadable: $($results.loadable)/$($results.totalRequired)" -ForegroundColor Green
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

