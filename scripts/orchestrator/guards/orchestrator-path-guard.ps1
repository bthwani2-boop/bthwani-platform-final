# ======================================================
# Orchestrator Path Guard
# ======================================================
# Prevents creation of orchestrator files outside /orchestrator/ folders
# ======================================================

function Guard-CreateOrchestratorFile {
    param(
        [Parameter(Mandatory = $true)]
        [string]$FilePath,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $false)]
        [switch]$TestMode = $false
    )
    
    # MANDATORY RULE: All orchestrator files MUST be in /orchestrator/ folders
    # Check if file name suggests orchestrator-related content
    $fileName = Split-Path -Leaf $FilePath
    $relPath = $FilePath.Replace($RepoRoot, "").TrimStart('\','/')
    $relPathNormalized = $relPath -replace '\\', '/'
    
    # Check if file name or path contains orchestrator keywords
    $isOrchestratorRelated = $false
    
    # Check file name
    if ($fileName -match "orchestrator|orchestra") {
        $isOrchestratorRelated = $true
    } elseif ($fileName -match "^orc") {
        # Files starting with "orc" (excluding logs, json, md)
        if ($fileName -notmatch "\.(json|log|md|txt)$" -and 
            $fileName -notmatch "^(readme|license|changelog)") {
            $isOrchestratorRelated = $true
        }
    }
    
    # Check path (if already in orchestrator folder, that's OK)
    if ($relPathNormalized -match "/orchestrator/") {
        # File is in orchestrator folder - this is correct
        return $true
    }
    
    # If orchestrator-related and NOT in orchestrator folder → BLOCK
    if ($isOrchestratorRelated) {
        # Load path validator if available
        $corePath = Join-Path (Split-Path -Parent $PSScriptRoot) "core"
        $pathValidatorPath = Join-Path $corePath "orchestrator-path-validator.ps1"
        if (Test-Path $pathValidatorPath) {
            . $pathValidatorPath
        }
        
        $validation = Test-OrchestratorPath -Path $FilePath -RepoRoot $RepoRoot
        
        if (-not $validation.isValid) {
            $errorMsg = @"
ORCHESTRATOR PATH GUARD VIOLATION

Attempted to create orchestrator-related file outside /orchestrator/ folder:
  File: $FilePath
  Reason: $($validation.reason)

MANDATORY RULE: All orchestrator files MUST be in folders named 'orchestrator/':
  - scripts/orchestrator/*
  - registry/orchestrator/*
  - services/*/orchestrator/*
  - apps/*/orchestrator/*
  - web/*/orchestrator/*

Recommended path: $($validation.recommendedPath)

This operation is BLOCKED. Please use the recommended path.
"@
            if ($TestMode) {
                Write-Warn $errorMsg
            } else {
            Write-Fatal $errorMsg
            }
            return $false
        }
    }
    
    return $true
}

function Guard-MoveOrchestratorFile {
    param(
        [Parameter(Mandatory = $true)]
        [string]$SourcePath,
        [Parameter(Mandatory = $true)]
        [string]$TargetPath,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    # MANDATORY RULE: All orchestrator files MUST be in /orchestrator/ folders
    $targetFileName = Split-Path -Leaf $TargetPath
    $targetRelPath = $TargetPath.Replace($RepoRoot, "").TrimStart('\','/')
    $targetRelPathNormalized = $targetRelPath -replace '\\', '/'
    
    # Check if target is already in orchestrator folder
    if ($targetRelPathNormalized -match "/orchestrator/") {
        # Target is in orchestrator folder - this is correct
        return $true
    }
    
    # Check if target file name suggests orchestrator-related content
    $isOrchestratorRelated = $false
    if ($targetFileName -match "orchestrator|orchestra") {
        $isOrchestratorRelated = $true
    } elseif ($targetFileName -match "^orc") {
        # Files starting with "orc" (excluding logs, json, md)
        if ($targetFileName -notmatch "\.(json|log|md|txt)$" -and 
            $targetFileName -notmatch "^(readme|license|changelog)") {
            $isOrchestratorRelated = $true
        }
    }
    
    if ($isOrchestratorRelated) {
        # Load path validator if available
        $corePath = Join-Path (Split-Path -Parent $PSScriptRoot) "core"
        $pathValidatorPath = Join-Path $corePath "orchestrator-path-validator.ps1"
        if (Test-Path $pathValidatorPath) {
            . $pathValidatorPath
        }
        
        $validation = Test-OrchestratorPath -Path $TargetPath -RepoRoot $RepoRoot
        
        if (-not $validation.isValid) {
            $errorMsg = @"
ORCHESTRATOR PATH GUARD VIOLATION

Attempted to move orchestrator-related file to location outside /orchestrator/ folder:
  Source: $SourcePath
  Target: $TargetPath
  Reason: $($validation.reason)

MANDATORY RULE: All orchestrator files MUST be in folders named 'orchestrator/':
  - scripts/orchestrator/*
  - registry/orchestrator/*
  - services/*/orchestrator/*
  - apps/*/orchestrator/*
  - web/*/orchestrator/*

Recommended target: $($validation.recommendedPath)

This operation is BLOCKED. Please use the recommended path.
"@
            Write-Fatal $errorMsg
            return $false
        }
    }
    
    return $true
}

function Guard-ApplyPlanOperation {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$Operation,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    # Check create-file operations
    if ($Operation.kind -eq "create-file" -or $Operation.kind -eq "create-placeholder-file") {
        $targetPath = if ($Operation.targetRel) {
            Join-Path $RepoRoot $Operation.targetRel
        } elseif ($Operation.target) {
            $Operation.target
        } else {
            return $true
        }
        
        return Guard-CreateOrchestratorFile -FilePath $targetPath -RepoRoot $RepoRoot
    }
    
    # Check move-file operations
    if ($Operation.kind -eq "move-file" -or $Operation.kind -eq "move-path") {
        $targetPath = if ($Operation.targetRel) {
            Join-Path $RepoRoot $Operation.targetRel
        } elseif ($Operation.target) {
            $Operation.target
        } else {
            return $true
        }
        
        $sourcePath = if ($Operation.sourceRel) {
            Join-Path $RepoRoot $Operation.sourceRel
        } elseif ($Operation.source) {
            $Operation.source
        } else {
            return $true
        }
        
        return Guard-MoveOrchestratorFile -SourcePath $sourcePath -TargetPath $targetPath -RepoRoot $RepoRoot
    }
    
    return $true
}

