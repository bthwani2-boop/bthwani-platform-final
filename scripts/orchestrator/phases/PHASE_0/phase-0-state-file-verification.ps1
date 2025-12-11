#!/usr/bin/env pwsh
<#
    phase-0-state-file-verification.ps1
    PHASE_0 State File Verification
    
    Purpose: Verify state file existence, readability, writability, and JSON validity
    
    Description:
    - Checks if orchestrator-state.json exists
    - Tests file readability
    - Validates JSON structure
    - Tests file writability (with backup/restore)
    
    Inputs:
    - $RepoRoot - Repository root path (auto-detected)
    
    Outputs:
    - registry/orchestrator/reports/phase-0-task-0.2-state-file.json
    - Console output with verification results
    
    Verification Criteria:
    - File exists = TRUE
    - File readable = TRUE
    - JSON valid = TRUE
    - File writable = TRUE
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

$RegistryRoot = Join-Path $RepoRoot "registry"
$OrchestratorRegistryDir = Join-Path $RegistryRoot "orchestrator"
$StateFilePath = Join-Path $OrchestratorRegistryDir "orchestrator-state.json"
$ReportsDir = Join-Path $OrchestratorRegistryDir "reports"

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " 📄 PHASE_0: State File Verification" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$results = @{
    phase = "PHASE_0_BOOTSTRAP_ORC_FILES"
    task = "Task_0.2_State_File_Verification"
    verifiedAt = (Get-Date).ToString("o")
    stateFilePath = $StateFilePath
    exists = $false
    readable = $false
    jsonValid = $false
    writable = $false
    jsonParseErrors = @()
    writeTestErrors = @()
    fileMetadata = $null
    jsonContent = $null
    overallStatus = "UNKNOWN"
}

# Check existence
if (Test-Path $StateFilePath) {
    $results.exists = $true
    Write-Host "  ✅ State file exists: $StateFilePath" -ForegroundColor Green
    
    # Get file metadata
    $fileInfo = Get-Item $StateFilePath
    $results.fileMetadata = @{
        size = $fileInfo.Length
        lastModified = $fileInfo.LastWriteTime.ToString("o")
    }
    Write-Host "    Size: $($fileInfo.Length) bytes" -ForegroundColor Gray
    Write-Host "    Modified: $($fileInfo.LastWriteTime)" -ForegroundColor Gray
} else {
    $results.exists = $false
    Write-Host "  ❌ State file not found: $StateFilePath" -ForegroundColor Red
    $results.overallStatus = "FAIL"
    
    # Save report and exit
    $reportPath = Join-Path $ReportsDir "phase-0-task-0.2-state-file.json"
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
Write-Host ""
Write-Host "  🔍 Testing file readability..." -ForegroundColor Yellow
try {
    $fileContent = Get-Content $StateFilePath -Raw -ErrorAction Stop
    $results.readable = $true
    Write-Host "  ✅ File is readable" -ForegroundColor Green
} catch {
    $results.readable = $false
    $results.jsonParseErrors += "Read error: $($_.Exception.Message)"
    Write-Host "  ❌ File is not readable: $_" -ForegroundColor Red
    $results.overallStatus = "FAIL"
}

# Validate JSON structure
if ($results.readable) {
    Write-Host ""
    Write-Host "  🔍 Validating JSON structure..." -ForegroundColor Yellow
    try {
        $jsonContent = Get-Content $StateFilePath -Raw | ConvertFrom-Json -ErrorAction Stop
        $results.jsonValid = $true
        $results.jsonContent = $jsonContent
        Write-Host "  ✅ JSON is valid" -ForegroundColor Green
        
        # Display key fields if present
        if ($jsonContent.PSObject.Properties.Name -contains 'orchestrator_active') {
            Write-Host "    orchestrator_active: $($jsonContent.orchestrator_active)" -ForegroundColor Gray
        }
        if ($jsonContent.PSObject.Properties.Name -contains 'mode') {
            Write-Host "    mode: $($jsonContent.mode)" -ForegroundColor Gray
        }
        if ($jsonContent.PSObject.Properties.Name -contains 'last_activated_at') {
            Write-Host "    last_activated_at: $($jsonContent.last_activated_at)" -ForegroundColor Gray
        }
    } catch {
        $results.jsonValid = $false
        $results.jsonParseErrors += "JSON parse error: $($_.Exception.Message)"
        Write-Host "  ❌ JSON validation failed: $_" -ForegroundColor Red
    }
}

# Test writability (with backup/restore)
if ($results.exists -and $results.readable -and $results.jsonValid) {
    Write-Host ""
    Write-Host "  🔍 Testing file writability..." -ForegroundColor Yellow
    try {
        # Create backup
        $backupPath = "$StateFilePath.backup.$(Get-Date -Format 'yyyyMMdd-HHmmss')"
        Copy-Item $StateFilePath $backupPath -ErrorAction Stop
        Write-Host "    Backup created: $backupPath" -ForegroundColor Gray
        
        # Try to write test data
        $testData = @{
            testWrite = $true
            testTimestamp = (Get-Date).ToString("o")
        }
        $testJson = $testData | ConvertTo-Json -Depth 10
        $testJson | Out-File -FilePath $StateFilePath -Encoding UTF8 -ErrorAction Stop
        
        # Verify write succeeded
        $writtenContent = Get-Content $StateFilePath -Raw | ConvertFrom-Json -ErrorAction Stop
        if ($writtenContent.testWrite -eq $true) {
            $results.writable = $true
            Write-Host "  ✅ File is writable" -ForegroundColor Green
            
            # Restore from backup
            Copy-Item $backupPath $StateFilePath -Force -ErrorAction Stop
            Remove-Item $backupPath -ErrorAction Stop
            Write-Host "    Original content restored" -ForegroundColor Gray
        } else {
            $results.writable = $false
            $results.writeTestErrors += "Write test failed: content mismatch"
            Write-Host "  ❌ Write test failed: content mismatch" -ForegroundColor Red
            
            # Restore from backup
            Copy-Item $backupPath $StateFilePath -Force -ErrorAction Stop
            Remove-Item $backupPath -ErrorAction Stop
        }
    } catch {
        $results.writable = $false
        $results.writeTestErrors += "Write test error: $($_.Exception.Message)"
        Write-Host "  ❌ Write test failed: $_" -ForegroundColor Red
        
        # Try to restore from backup if it exists
        if (Test-Path $backupPath) {
            try {
                Copy-Item $backupPath $StateFilePath -Force -ErrorAction Stop
                Remove-Item $backupPath -ErrorAction Stop
                Write-Host "    Original content restored from backup" -ForegroundColor Gray
            } catch {
                Write-Host "    ⚠️  Warning: Could not restore from backup" -ForegroundColor Yellow
            }
        }
    }
} else {
    Write-Host ""
    Write-Host "  ⏭️  Skipping writability test (file not readable or JSON invalid)" -ForegroundColor Yellow
}

# Determine overall status
if ($results.exists -and $results.readable -and $results.jsonValid -and $results.writable) {
    $results.overallStatus = "PASS"
} else {
    $results.overallStatus = "FAIL"
}

# Save report
$reportPath = Join-Path $ReportsDir "phase-0-task-0.2-state-file.json"
$reportDir = Split-Path $reportPath -Parent
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

# Remove jsonContent from report (too large, already validated)
$reportData = $results.PSObject.Copy()
$reportData.PSObject.Properties.Remove('jsonContent')
$reportData | ConvertTo-Json -Depth 10 | Out-File -FilePath $reportPath -Encoding UTF8

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " 📊 Verification Summary" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Exists: $(if ($results.exists) { '✅' } else { '❌' })" -ForegroundColor $(if ($results.exists) { "Green" } else { "Red" })
Write-Host "  Readable: $(if ($results.readable) { '✅' } else { '❌' })" -ForegroundColor $(if ($results.readable) { "Green" } else { "Red" })
Write-Host "  JSON Valid: $(if ($results.jsonValid) { '✅' } else { '❌' })" -ForegroundColor $(if ($results.jsonValid) { "Green" } else { "Red" })
Write-Host "  Writable: $(if ($results.writable) { '✅' } else { '❌' })" -ForegroundColor $(if ($results.writable) { "Green" } else { "Red" })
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

