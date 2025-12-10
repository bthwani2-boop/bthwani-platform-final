# ======================================================
# Apply Operations Executor
# ======================================================
# Orchestrator Charter v1.0 - Plan Execution
# ======================================================

function Invoke-ApplyPlanOperations {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [psobject]$Plan,
        [Parameter(Mandatory = $true)]
        [psobject]$OrchestratorConfig,
        [Parameter(Mandatory = $true)]
        [bool]$DryRun,
        [Parameter(Mandatory = $true)]
        [string]$SessionId,
        [Parameter(Mandatory = $false)]
        [string[]]$ProtectedFiles = @()  # GOV-PHASE-01: Additional protected files (e.g., PROJECT_PHASES.json)
    )
    
    Write-Info "Executing plan operations (DryRun: $DryRun)"
    
    # Get protected paths from config
    $protectedRoots = if ($OrchestratorConfig.protectedPaths) {
        $OrchestratorConfig.protectedPaths
    } else {
        @()
    }
    $ops = $Plan.operations
    
    if (-not $ops -or $ops.Count -eq 0) {
        Write-Warn "Plan contains no operations. Nothing to apply."
        return [PSCustomObject]@{
            performed = 0
            skipped = 0
            errors = 0
        }
    }
    
    # Load orchestrator path guard if available
    $guardsPath = Join-Path (Split-Path -Parent $PSScriptRoot) "guards"
    $pathGuardPath = Join-Path $guardsPath "orchestrator-path-guard.ps1"
    if (Test-Path $pathGuardPath) {
        . $pathGuardPath
    }
    
    # Load path validator for validation
    $corePath = Split-Path -Parent $PSScriptRoot
    $pathValidatorPath = Join-Path $corePath "core" "orchestrator-path-validator.ps1"
    if (Test-Path $pathValidatorPath) {
        . $pathValidatorPath
    }
    
    $results = [PSCustomObject]@{
        performed = 0
        skipped = 0
        skippedProtected = 0
        skippedMissing = 0
        skippedDisabled = 0
        skippedUnknown = 0
        errors = 0
        operations = @()
    }
    
    foreach ($op in $ops) {
        # Guard: Check orchestrator path convention before applying
        if (Get-Command Guard-ApplyPlanOperation -ErrorAction SilentlyContinue) {
            try {
                $guardResult = Guard-ApplyPlanOperation -Operation $op -RepoRoot $RepoRoot
                if (-not $guardResult) {
                    $opResult = [PSCustomObject]@{
                        kind = $op.kind
                        status = "blocked"
                        reason = "Orchestrator path guard violation"
                    }
                    $results.skipped++
                    $results.operations += $opResult
                    continue
                }
            } catch {
                Write-Warn "Path guard check failed for operation: $_"
                # Continue with operation if guard check fails (don't block everything)
            }
        }
        $opResult = [PSCustomObject]@{
            opId = $op.opId
            kind = $op.kind
            status = "pending"
            reason = $null
        }
        
        # Check if enabled
        if (-not $op.enabledByDefault) {
            $opResult.status = "skipped"
            $opResult.reason = "Operation disabled by default"
            $results.skippedDisabled++
            $results.operations += $opResult
            continue
        }
        
        # Check protected paths (for operations that have a target)
        $targetRel = if ($op.targetRel) { $op.targetRel } else { if ($op.target) { $op.target } else { $null } }
        $targetFull = if ($targetRel) { Join-Path $RepoRoot $targetRel } else { $null }
        
        if ($targetFull) {
            $isProtected = $false
            
            # GOV-PHASE-01: Check if target is in protected files list (e.g., PROJECT_PHASES.json)
            if ($ProtectedFiles -and $ProtectedFiles.Count -gt 0) {
                foreach ($protectedFile in $ProtectedFiles) {
                    $normalizedTarget = $targetFull.Replace('\', '/')
                    $normalizedProtected = $protectedFile.Replace('\', '/')
                    
                    if ($normalizedTarget -eq $normalizedProtected -or $normalizedTarget.StartsWith($normalizedProtected, [System.StringComparison]::OrdinalIgnoreCase)) {
                        $isProtected = $true
                        Write-Warn "GOV-PHASE-01: Operation blocked - target file is governance-protected: $targetRel"
                        break
                    }
                }
            }
            
            # Check protected paths from config
            if (-not $isProtected -and $protectedRoots -and $protectedRoots.Count -gt 0) {
                foreach ($protected in $protectedRoots) {
                    # Normalize paths for comparison
                    $normalizedTarget = $targetFull.Replace('\', '/')
                    $normalizedProtected = $protected.Replace('\', '/')
                    
                    if ($normalizedTarget.StartsWith($normalizedProtected, [System.StringComparison]::OrdinalIgnoreCase)) {
                        $isProtected = $true
                        break
                    }
                }
            }
            
            if ($isProtected) {
                $opResult.status = "skipped"
                $opResult.reason = "Target path is protected"
                $results.skippedProtected++
                $results.operations += $opResult
                continue
            }
        }
        
        # Execute operation based on kind
        try {
            switch ($op.kind) {
                "move-file" {
                    $sourceRel = if ($op.sourceRel) { $op.sourceRel } else { $op.source }
                    $targetRel = if ($op.targetRel) { $op.targetRel } else { $op.target }
                    $sourceFull = Join-Path $RepoRoot $sourceRel
                    $targetFull = Join-Path $RepoRoot $targetRel
                    
                    if (-not (Test-Path $sourceFull)) {
                        $opResult.status = "skipped"
                        $opResult.reason = "Source file not found"
                        $results.skippedMissing++
                    } else {
                        if ($DryRun) {
                            Write-Ok "[DRY] Would move file: $sourceRel -> $targetRel"
                            $opResult.status = "simulated"
                        } else {
                            $targetDir = Split-Path -Parent $targetFull
                            if (-not (Test-Path $targetDir)) {
                                New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
                            }
                            Move-Item -Path $sourceFull -Destination $targetFull -Force
                            Write-Ok "[APPLY] Moved file: $sourceRel -> $targetRel"
                            $opResult.status = "completed"
                            $results.performed++
                        }
                    }
                }
                "move-directory" {
                    $sourceRel = if ($op.sourceRel) { $op.sourceRel } else { $op.source }
                    $targetRel = if ($op.targetRel) { $op.targetRel } else { $op.target }
                    $sourceFull = Join-Path $RepoRoot $sourceRel
                    $targetFull = Join-Path $RepoRoot $targetRel
                    
                    if (-not (Test-Path $sourceFull)) {
                        $opResult.status = "skipped"
                        $opResult.reason = "Source directory not found"
                        $results.skippedMissing++
                    } else {
                        if ($DryRun) {
                            Write-Ok "[DRY] Would move directory: $sourceRel -> $targetRel"
                            $opResult.status = "simulated"
                        } else {
                            $targetParent = Split-Path -Parent $targetFull
                            if (-not (Test-Path $targetParent)) {
                                New-Item -ItemType Directory -Path $targetParent -Force | Out-Null
                            }
                            Move-Item -Path $sourceFull -Destination $targetFull -Force
                            Write-Ok "[APPLY] Moved directory: $sourceRel -> $targetRel"
                            $opResult.status = "completed"
                            $results.performed++
                        }
                    }
                }
                "create-directory" {
                    $targetRel = if ($op.targetRel) { $op.targetRel } else { $op.target }
                    $targetFull = Join-Path $RepoRoot $targetRel
                    
                    if ($DryRun) {
                        Write-Ok "[DRY] Would create directory: $targetRel"
                        $opResult.status = "simulated"
                    } else {
                        if (-not (Test-Path $targetFull)) {
                            New-Item -ItemType Directory -Path $targetFull -Force | Out-Null
                            Write-Ok "[APPLY] Created directory: $targetRel"
                            $opResult.status = "completed"
                            $results.performed++
                        } else {
                            $opResult.status = "skipped"
                            $opResult.reason = "Directory already exists"
                            $results.skipped++
                        }
                    }
                }
                "create-placeholder-file" {
                    $targetRel = if ($op.targetRel) { $op.targetRel } else { $op.target }
                    $targetFull = Join-Path $RepoRoot $targetRel
                    $content = if ($op.content) { $op.content } else { "# Placeholder for $targetRel`n# TODO: Fill with real content." }
                    
                    if ($DryRun) {
                        Write-Ok "[DRY] Would create placeholder file: $targetRel"
                        $opResult.status = "simulated"
                    } else {
                        $targetDir = Split-Path -Parent $targetFull
                        if (-not (Test-Path $targetDir)) {
                            New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
                        }
                        $content | Out-File -FilePath $targetFull -Encoding UTF8
                        Write-Ok "[APPLY] Created placeholder file: $targetRel"
                        $opResult.status = "completed"
                        $results.performed++
                    }
                }
                "move-path" {
                    # Alias for move-file or move-directory (backward compatibility)
                    $sourceRel = if ($op.sourceRel) { $op.sourceRel } else { $op.source }
                    $targetRel = if ($op.targetRel) { $op.targetRel } else { $op.target }
                    $sourceFull = Join-Path $RepoRoot $sourceRel
                    $targetFull = Join-Path $RepoRoot $targetRel
                    
                    if (-not (Test-Path $sourceFull)) {
                        $opResult.status = "skipped"
                        $opResult.reason = "Source path not found"
                        $results.skippedMissing++
                    } else {
                        $isDir = (Get-Item $sourceFull).PSIsContainer
                        if ($DryRun) {
                            Write-Ok "[DRY] Would move path: $sourceRel -> $targetRel"
                            $opResult.status = "simulated"
                        } else {
                            $targetParent = Split-Path -Parent $targetFull
                            if (-not (Test-Path $targetParent)) {
                                New-Item -ItemType Directory -Path $targetParent -Force | Out-Null
                            }
                            Move-Item -Path $sourceFull -Destination $targetFull -Force
                            Write-Ok "[APPLY] Moved path: $sourceRel -> $targetRel"
                            $opResult.status = "completed"
                            $results.performed++
                        }
                    }
                }
                default {
                    $opResult.status = "skipped"
                    $opResult.reason = "Unknown operation kind: $($op.kind)"
                    $results.skippedUnknown++
                }
            }
        } catch {
            $opResult.status = "error"
            $opResult.reason = $_.Exception.Message
            $results.errors++
            Write-Warn "Error executing operation $($op.opId): $_"
        }
        
        $results.operations += $opResult
    }
    
    Write-Info "Plan execution completed: $($results.performed) performed, $($results.skipped) skipped, $($results.errors) errors"
    return $results
}

