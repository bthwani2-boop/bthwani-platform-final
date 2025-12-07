# ======================================================
# Orchestrator Health Check Script
# ======================================================
# Quick health check: ORC command
# ======================================================

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot = $PWD
)

$ErrorActionPreference = "Stop"

function Write-Section {
    param([string]$Text)
    Write-Host ""
    Write-Host "=== $Text ===" -ForegroundColor Cyan
}

function Test-OrcFile {
    param(
        [string]$Path,
        [string]$Label,
        [ref]$AllOk
    )
    if (Test-Path -LiteralPath $Path) {
        Write-Host "[OK] $Label" -ForegroundColor Green
        return $true
    } else {
        Write-Host "[MISSING] $Label" -ForegroundColor Red
        Write-Host "  Expected: $Path" -ForegroundColor Gray
        $AllOk.Value = $false
        return $false
    }
}

function Get-HealthStatus {
    param(
        [bool]$AllOk,
        [string]$StateStatus,
        [double]$HbAgeMinutes
    )
    
    if (-not $AllOk) {
        return "BROKEN"
    }
    
    if ($StateStatus -eq "ACTIVE" -or $StateStatus -eq "active") {
        if ($null -eq $HbAgeMinutes -or $HbAgeMinutes -lt 30) {
            return "OK"
        } elseif ($HbAgeMinutes -lt 60) {
            return "DEGRADED"
        } else {
            return "DEGRADED"
        }
    } elseif ($StateStatus -in @("ERROR", "INACTIVE", "DISABLED", "error", "inactive", "disabled")) {
        return "BROKEN"
    } else {
        return "DEGRADED"
    }
}

try {
    # Load logging functions if available
    $loggingPath = Join-Path $RepoRoot "scripts\orchestrator\core\logging.ps1"
    if (Test-Path $loggingPath) {
        . $loggingPath
    } else {
        # Fallback logging functions
        function Write-Info { param([string]$Message) Write-Host "[INFO] $Message" -ForegroundColor Cyan }
        function Write-Warn { param([string]$Message) Write-Host "[WARN] $Message" -ForegroundColor Yellow }
    }
    
    # Resolve repo root
    if (-not (Test-Path -LiteralPath $RepoRoot)) {
        Write-Host "ORCHESTRATOR HEALTH: BROKEN" -ForegroundColor Red
        Write-Host "  Reason: RepoRoot not found: $RepoRoot" -ForegroundColor Yellow
        exit 3
    }

    $repoRootResolved = (Resolve-Path -LiteralPath $RepoRoot).ProviderPath
    
    Write-Section "Orchestrator Health Check"
    Write-Host "RepoRoot: $repoRootResolved" -ForegroundColor White
    Write-Host ""

    Push-Location -LiteralPath $repoRootResolved
    try {
        $allOk = $true
        $stateStatus = $null
        $hbAgeMinutes = $null
        $stateActive = $false

        # Define paths
        $orcMain = Join-Path $repoRootResolved "scripts\orchestrator\universal-agent-orchestrator.ps1"
        $cmdSimplifier = Join-Path $repoRootResolved "scripts\orchestrator\core\command-simplifier.ps1"
        $statePath = Join-Path $repoRootResolved "registry\orchestrator\orchestrator-state.json"
        $hbPath = Join-Path $repoRootResolved "registry\orchestrator\orchestrator-heartbeat.json"
        $activateScript = Join-Path $repoRootResolved "scripts\orchestrator\activate-orchestrator.ps1"

        # Check files
        Write-Section "Files Check"
        $mainOk = Test-OrcFile -Path $orcMain -Label "Main orchestrator script" -AllOk ([ref]$allOk)
        $simplifierOk = Test-OrcFile -Path $cmdSimplifier -Label "Command simplifier" -AllOk ([ref]$allOk)
        $stateOk = Test-OrcFile -Path $statePath -Label "State file" -AllOk ([ref]$allOk)
        $hbOk = Test-OrcFile -Path $hbPath -Label "Heartbeat file" -AllOk ([ref]$allOk)
        $activateOk = Test-OrcFile -Path $activateScript -Label "Activation script" -AllOk ([ref]$allOk)
        
        # Check orchestrator path convention
        Write-Section "Path Convention Check"
        try {
            $pathValidatorPath = Join-Path $repoRootResolved "scripts\orchestrator\core\orchestrator-path-validator.ps1"
            if (Test-Path $pathValidatorPath) {
                . $pathValidatorPath
                $pathValidation = Test-OrchestratorPathConvention -RepoRoot $repoRootResolved
                
                if ($pathValidation.isCompliant) {
                    Write-Host "[OK] Path convention: All orchestrator files in /orchestrator/ folders" -ForegroundColor Green
                } else {
                    Write-Host "[WARNING] Path convention: $($pathValidation.violationsCount) files outside /orchestrator/ folders" -ForegroundColor Yellow
                    # Path violations are warnings, not errors - don't set $allOk = $false
                    foreach ($violation in $pathValidation.violations | Select-Object -First 3) {
                        Write-Host "  - $($violation.file)" -ForegroundColor Yellow
                    }
                    if ($pathValidation.violations.Count -gt 3) {
                        Write-Host "  ... and $($pathValidation.violations.Count - 3) more" -ForegroundColor Gray
                    }
                    Write-Host "  Note: These are warnings and don't block operations" -ForegroundColor Gray
                }
            } else {
                Write-Host "[INFO] Path validator not found, skipping convention check" -ForegroundColor Yellow
            }
        } catch {
            Write-Warning "Path convention check failed: $_"
        }
 
        # Try to load helper and show status
        Write-Section "Status Check"
        
        if ($simplifierOk -and $stateOk) {
            try {
                . $cmdSimplifier -ErrorAction SilentlyContinue
                if (Get-Command -Name Show-OrchestratorStatus -ErrorAction SilentlyContinue) {
                    Show-OrchestratorStatus -RepoRoot $repoRootResolved
                } else {
                    Write-Host "[INFO] Show-OrchestratorStatus not available, using raw JSON checks." -ForegroundColor Yellow
                }
            } catch {
                Write-Warning "Failed to run Show-OrchestratorStatus: $_"
            }
        }

        # Read state.json
        if ($stateOk) {
            try {
                $stateJson = Get-Content -LiteralPath $statePath -Raw | ConvertFrom-Json
                
                # Try different property names
                if ($stateJson.orchestrator_active) {
                    $stateActive = $stateJson.orchestrator_active
                } elseif ($stateJson.status) {
                    $stateStatus = $stateJson.status
                } elseif ($stateJson.Status) {
                    $stateStatus = $stateJson.Status
                }
                
                if ($stateActive) {
                    Write-Host "[OK] Orchestrator is ACTIVE" -ForegroundColor Green
                    $stateStatus = "ACTIVE"
                } elseif ($stateStatus) {
                    Write-Host "[INFO] State status: $stateStatus" -ForegroundColor White
                } else {
                    Write-Host "[WARNING] Could not determine state status" -ForegroundColor Yellow
                }
                
                if ($stateJson.last_activated_at) {
                    Write-Host "[INFO] Last activated: $($stateJson.last_activated_at)" -ForegroundColor Gray
                }
                
            } catch {
                Write-Warning "Failed to parse orchestrator-state.json: $_"
                $allOk = $false
            }
        }

        # Read heartbeat
        if ($hbOk) {
            try {
                $hbJson = Get-Content -LiteralPath $hbPath -Raw | ConvertFrom-Json
                
                # Try different property names
                $rawDate = $null
                if ($hbJson.last_heartbeat) {
                    $rawDate = $hbJson.last_heartbeat
                } elseif ($hbJson.lastHeartbeat) {
                    $rawDate = $hbJson.lastHeartbeat
                }
                
                if ($rawDate) {
                    try {
                        $dt = [DateTime]::Parse($rawDate)
                        $hbAgeMinutes = ([DateTime]::Now - $dt).TotalMinutes
                        $ageStr = "{0:N1}" -f $hbAgeMinutes
                        
                        if ($hbAgeMinutes -lt 30) {
                            Write-Host "[OK] Heartbeat age: $ageStr minutes ago" -ForegroundColor Green
                        } elseif ($hbAgeMinutes -lt 60) {
                            Write-Host "[WARNING] Heartbeat age: $ageStr minutes ago (stale)" -ForegroundColor Yellow
                        } else {
                            Write-Host "[WARNING] Heartbeat age: $ageStr minutes ago (very stale)" -ForegroundColor Red
                        }
                    } catch {
                        Write-Warning "Failed to parse heartbeat timestamp: $_"
                    }
                } else {
                    Write-Host "[WARNING] Heartbeat timestamp not found in JSON." -ForegroundColor Yellow
                }
                
            } catch {
                Write-Warning "Failed to parse orchestrator-heartbeat.json: $_"
            }
        }

        # Determine health based on core files and state, not path violations
        # Path violations are warnings, not blocking errors
        $coreFilesOk = $mainOk -and $stateOk -and $hbOk
        $health = Get-HealthStatus -AllOk $coreFilesOk -StateStatus $stateStatus -HbAgeMinutes $hbAgeMinutes
        
        # Path violations are warnings, not health issues
        $hasPathViolations = $false
        if ($pathValidation -and -not $pathValidation.isCompliant) {
            $hasPathViolations = $true
        }

        # Summary
        Write-Section "Summary"
        
        switch ($health) {
            "OK" {
                if ($hasPathViolations) {
                    Write-Host "ORCHESTRATOR HEALTH: OK (ACTIVE)" -ForegroundColor Green
                    Write-Host "  Core systems operational" -ForegroundColor Gray
                    Write-Host "  Note: Path convention violations detected (non-blocking)" -ForegroundColor Yellow
                    exit 0
                } else {
                    Write-Host "ORCHESTRATOR HEALTH: OK (ACTIVE)" -ForegroundColor Green
                    Write-Host "  All systems operational" -ForegroundColor Gray
                    exit 0
                }
            }
            "DEGRADED" {
                Write-Host "ORCHESTRATOR HEALTH: DEGRADED" -ForegroundColor Yellow
                Write-Host "  Please review warnings above" -ForegroundColor Gray
                Write-Host "  Some features may not work correctly" -ForegroundColor Gray
                if ($hasPathViolations) {
                    Write-Host "  Path convention violations detected" -ForegroundColor Yellow
                }
                exit 2
            }
            default {
                Write-Host "ORCHESTRATOR HEALTH: BROKEN" -ForegroundColor Red
                Write-Host "  DO NOT run wide operations" -ForegroundColor Yellow
                Write-Host "  Run activation: pwsh scripts/orchestrator/activate-orchestrator.ps1" -ForegroundColor Cyan
                exit 3
            }
        }
    }
    finally {
        Pop-Location
    }
}
catch {
    Write-Host "ORCHESTRATOR HEALTH: BROKEN (unexpected error)" -ForegroundColor Red
    Write-Host "  Error: $_" -ForegroundColor Yellow
    exit 3
}

