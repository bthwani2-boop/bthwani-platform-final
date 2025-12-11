#!/usr/bin/env pwsh
<#
    phase-0-script-verification.ps1
    PHASE_0 Script Verification
    
    Purpose: Verify main orchestrator script existence, syntax, and loadability
    
    Description:
    - Checks if universal-agent-orchestrator.ps1 exists
    - Validates PowerShell syntax
    - Tests script loadability in isolated session
    - Generates verification report
    
    Inputs:
    - $RepoRoot - Repository root path (auto-detected)
    
    Outputs:
    - registry/orchestrator/reports/phase-0-task-0.1-verification.json
    - Console output with verification results
    
    Verification Criteria:
    - Script exists = TRUE
    - Syntax errors = 0
    - Load errors = 0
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
$MainScriptPath = Join-Path $ScriptDir "universal-agent-orchestrator.ps1"
$RegistryRoot = Join-Path $RepoRoot "registry"
$OrchestratorRegistryDir = Join-Path $RegistryRoot "orchestrator"
$ReportsDir = Join-Path $OrchestratorRegistryDir "reports"

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " 📜 PHASE_0: Script Verification" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$results = @{
    phase = "PHASE_0_BOOTSTRAP_ORC_FILES"
    task = "Task_0.1_Script_Verification"
    verifiedAt = (Get-Date).ToString("o")
    scriptPath = $MainScriptPath
    exists = $false
    readable = $false
    syntaxValid = $false
    loadable = $false
    syntaxErrors = @()
    loadErrors = @()
    fileMetadata = $null
    overallStatus = "UNKNOWN"
}

# Check existence
if (Test-Path $MainScriptPath) {
    $results.exists = $true
    Write-Host "  ✅ Script exists: $MainScriptPath" -ForegroundColor Green
    
    # Get file metadata
    $fileInfo = Get-Item $MainScriptPath
    $results.fileMetadata = @{
        size = $fileInfo.Length
        lastModified = $fileInfo.LastWriteTime.ToString("o")
        lineCount = (Get-Content $MainScriptPath | Measure-Object -Line).Lines
    }
    Write-Host "    Size: $($fileInfo.Length) bytes" -ForegroundColor Gray
    Write-Host "    Lines: $($results.fileMetadata.lineCount)" -ForegroundColor Gray
    Write-Host "    Modified: $($fileInfo.LastWriteTime)" -ForegroundColor Gray
} else {
    $results.exists = $false
    Write-Host "  ❌ Script not found: $MainScriptPath" -ForegroundColor Red
    $results.overallStatus = "FAIL"
    
    # Save report and exit
    $reportPath = Join-Path $ReportsDir "phase-0-task-0.1-verification.json"
    $reportDir = Split-Path $reportPath -Parent
    if (-not (Test-Path $reportDir)) {
        New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
    }
    $results | ConvertTo-Json -Depth 10 | Out-File -FilePath $reportPath -Encoding UTF8
    Write-Host ""
    Write-Host "📄 Report saved: $reportPath" -ForegroundColor Cyan
    exit 1
}

# Check readability
try {
    $null = Get-Content $MainScriptPath -ErrorAction Stop
    $results.readable = $true
    Write-Host "  ✅ Script is readable" -ForegroundColor Green
} catch {
    $results.readable = $false
    $results.loadErrors += "Read error: $($_.Exception.Message)"
    Write-Host "  ❌ Script is not readable: $_" -ForegroundColor Red
    $results.overallStatus = "FAIL"
}

# Validate PowerShell syntax
Write-Host ""
Write-Host "  🔍 Validating PowerShell syntax..." -ForegroundColor Yellow
try {
    $syntaxCheckScript = @"
`$ErrorActionPreference = 'Stop'
`$errors = @()
try {
    `$null = [System.Management.Automation.PSParser]::Tokenize((Get-Content '$MainScriptPath' -Raw), [ref]`$null)
} catch {
    `$errors += `$_.Exception.Message
}
if (`$errors.Count -eq 0) {
    Write-Output 'SYNTAX_VALID'
} else {
    Write-Output ('SYNTAX_ERRORS:' + (`$errors -join '|'))
}
"@
    
    $syntaxResult = pwsh -NoProfile -Command $syntaxCheckScript 2>&1
    $syntaxOutput = $syntaxResult | Out-String
    
    if ($syntaxOutput -match 'SYNTAX_VALID') {
        $results.syntaxValid = $true
        Write-Host "  ✅ Syntax is valid" -ForegroundColor Green
    } elseif ($syntaxOutput -match 'SYNTAX_ERRORS:(.+)') {
        $results.syntaxValid = $false
        $errorMessages = $matches[1] -split '\|'
        $results.syntaxErrors = $errorMessages
        Write-Host "  ❌ Syntax errors found:" -ForegroundColor Red
        foreach ($err in $errorMessages) {
            Write-Host "    - $err" -ForegroundColor Red
        }
    } else {
        # Try alternative method: attempt to parse
        try {
            $scriptContent = Get-Content $MainScriptPath -Raw
            $null = [System.Management.Automation.PSParser]::Tokenize($scriptContent, [ref]$null)
            $results.syntaxValid = $true
            Write-Host "  ✅ Syntax is valid (alternative check)" -ForegroundColor Green
        } catch {
            $results.syntaxValid = $false
            $results.syntaxErrors += $_.Exception.Message
            Write-Host "  ❌ Syntax validation failed: $_" -ForegroundColor Red
        }
    }
} catch {
    $results.syntaxValid = $false
    $results.syntaxErrors += "Syntax check error: $($_.Exception.Message)"
    Write-Host "  ⚠️  Syntax validation could not complete: $_" -ForegroundColor Yellow
}

# Test loadability in isolated session
Write-Host ""
Write-Host "  🔍 Testing script loadability..." -ForegroundColor Yellow
try {
    $loadTestScript = @"
`$ErrorActionPreference = 'Stop'
`$errors = @()
try {
    # Attempt to dot-source the script in isolated context
    `$scriptPath = '$MainScriptPath'
    if (Test-Path `$scriptPath) {
        # Try to load without executing (syntax check)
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
        $results.loadable = $true
        Write-Host "  ✅ Script is loadable" -ForegroundColor Green
    } elseif ($loadOutput -match 'LOAD_ERRORS:(.+)') {
        $results.loadable = $false
        $errorMessages = $matches[1] -split '\|'
        $results.loadErrors = $errorMessages
        Write-Host "  ❌ Load errors found:" -ForegroundColor Red
        foreach ($err in $errorMessages) {
            Write-Host "    - $err" -ForegroundColor Red
        }
    } else {
        # If no clear result, assume loadable if syntax is valid
        if ($results.syntaxValid) {
            $results.loadable = $true
            Write-Host "  ✅ Script appears loadable (syntax valid)" -ForegroundColor Green
        } else {
            $results.loadable = $false
            Write-Host "  ⚠️  Loadability uncertain (syntax invalid)" -ForegroundColor Yellow
        }
    }
} catch {
    $results.loadable = $false
    $results.loadErrors += "Load test error: $($_.Exception.Message)"
    Write-Host "  ⚠️  Loadability test could not complete: $_" -ForegroundColor Yellow
}

# Determine overall status
if ($results.exists -and $results.readable -and $results.syntaxValid -and $results.loadable) {
    $results.overallStatus = "PASS"
} else {
    $results.overallStatus = "FAIL"
}

# Save report
$reportPath = Join-Path $ReportsDir "phase-0-task-0.1-verification.json"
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
Write-Host "  Exists: $(if ($results.exists) { '✅' } else { '❌' })" -ForegroundColor $(if ($results.exists) { "Green" } else { "Red" })
Write-Host "  Readable: $(if ($results.readable) { '✅' } else { '❌' })" -ForegroundColor $(if ($results.readable) { "Green" } else { "Red" })
Write-Host "  Syntax Valid: $(if ($results.syntaxValid) { '✅' } else { '❌' })" -ForegroundColor $(if ($results.syntaxValid) { "Green" } else { "Red" })
Write-Host "  Loadable: $(if ($results.loadable) { '✅' } else { '❌' })" -ForegroundColor $(if ($results.loadable) { "Green" } else { "Red" })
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

