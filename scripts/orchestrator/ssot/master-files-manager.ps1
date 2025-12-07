# ======================================================
# Layer 2: Master Files Manager
# ======================================================
# Orchestrator Charter v1.0 - SSoT Protection & Backup
# ======================================================

function Get-MasterFileBackupPath {
    param(
        [Parameter(Mandatory = $true)]
        [string]$MasterFilePath,
        [Parameter(Mandatory = $true)]
        [string]$SessionId,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    $relPath = $MasterFilePath.Replace($RepoRoot, "").TrimStart('\','/')
    $fileName = Split-Path -Leaf $relPath
    $dirName = Split-Path -Parent $relPath
    $timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
    
    $backupPath = Join-Path $RepoRoot "legacy" $dirName "${fileName}.backup_${SessionId}_${timestamp}"
    
    return $backupPath
}

function Backup-MasterFile {
    param(
        [Parameter(Mandatory = $true)]
        [string]$MasterFilePath,
        [Parameter(Mandatory = $true)]
        [string]$SessionId,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    if (-not (Test-Path $MasterFilePath)) {
        Write-Warn "Master file not found: $MasterFilePath"
        return $null
    }
    
    $backupPath = Get-MasterFileBackupPath -MasterFilePath $MasterFilePath -SessionId $SessionId -RepoRoot $RepoRoot
    $backupDir = Split-Path -Parent $backupPath
    
    if (-not (Test-Path $backupDir)) {
        New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
    }
    
    Copy-Item -Path $MasterFilePath -Destination $backupPath -Force
    Write-Info "Backed up Master file to: $backupPath"
    
    return $backupPath
}

function Test-MasterFileModificationAllowed {
    param(
        [Parameter(Mandatory = $true)]
        [string]$MasterFilePath,
        [Parameter(Mandatory = $true)]
        [bool]$HasApprovedPlan,
        [Parameter(Mandatory = $true)]
        [bool]$HasHumanApproval
    )
    
    if (-not $HasApprovedPlan) {
        Write-Fatal "Modification of Master file '$MasterFilePath' requires an approved plan."
    }
    
    if (-not $HasHumanApproval) {
        Write-Fatal "Modification of Master file '$MasterFilePath' requires explicit human approval."
    }
    
    return $true
}

function Invoke-TaskValidateSSoTIndex {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $true)]
        [psobject]$OrchestratorConfig,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir
    )
    
    if ($Mode -eq "apply") {
        Write-Warn "Task=validate-ssot-index only supports Mode=analyze."
        return
    }
    
    Write-Info "Validating SSOT_INDEX: checking all entries exist in repo."
    
    $ssotIndexPath = Join-Path $RepoRoot "registry/SSOT_INDEX.json"
    $validation = Test-SSoTIntegrity -SSoTIndexPath $ssotIndexPath -CanonicalFiles $OrchestratorConfig.canonicalSSoTFiles -RepoRoot $RepoRoot
    
    if ($null -eq $validation) {
        return
    }
    
    $report = [PSCustomObject]@{
        type      = "validate-ssot-index"
        mode      = $Mode
        timestamp = (Get-Date).ToString("o")
        validation = $validation
    }
    
    $reportPath = Join-Path $ReportsDir ("validate-ssot-index-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".json")
    
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $report -Path $reportPath | Out-Null
    } else {
        $json = $report | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $reportPath -Encoding UTF8
    }
    
    Write-Info "SSOT Index validation completed."
    Write-Host "Report saved to: $reportPath" -ForegroundColor Green
}

