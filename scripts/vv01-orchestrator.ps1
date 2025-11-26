param(
    [ValidateSet("Scan", "Cleanup", "Guards", "Struct", "Legacy", "MergePlan", "All")]
    [string]$Mode = "All",
    [string]$RepoRoot = ""
)

$ErrorActionPreference = "Stop"

# Helper: section header
function Write-Section {
    param(
        [string]$Title,
        [string]$ForegroundColor = "Cyan"
    )
    Write-Host ""
    Write-Host "============================================================" -ForegroundColor $ForegroundColor
    Write-Host "  $Title" -ForegroundColor $ForegroundColor
    Write-Host "============================================================" -ForegroundColor $ForegroundColor
    Write-Host ""
}

function Write-SubSection {
    param(
        [string]$Title
    )
    Write-Host "------------------------------------------------------------"
    Write-Host "  $Title"
    Write-Host "------------------------------------------------------------"
}

function Write-Status {
    param(
        [string]$Message,
        [string]$Status = "INFO",
        [string]$Color = "White"
    )
    $statusColors = @{
        "OK"      = "Green"
        "WARN"    = "Yellow"
        "ERROR"   = "Red"
        "INFO"    = "White"
        "SKIP"    = "DarkGray"
    }
    $color = $statusColors[$Status]
    if (-not $color) { $color = $Color }
    Write-Host "[$Status] $Message" -ForegroundColor $color
}

# حدد جذر المستودع
if ([string]::IsNullOrEmpty($RepoRoot)) {
    $RepoRoot = Split-Path -Parent $PSScriptRoot
}
Set-Location $RepoRoot

# Banner
Write-Host ""
Write-Host "╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Magenta
Write-Host "║                                                              ║" -ForegroundColor Magenta
Write-Host "║     BThwani - VV01 SSoT Orchestrator                        ║" -ForegroundColor Magenta
Write-Host "║     Mode: $Mode                                             ║" -ForegroundColor Magenta
Write-Host "║                                                              ║" -ForegroundColor Magenta
Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Magenta
Write-Host ""
Write-Host "  RepoRoot : $RepoRoot"
Write-Host "  Time     : $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
Write-Host "  PowerShell: $($PSVersionTable.PSVersion)"
Write-Host ""

# Track results
$results = @{
    Scan      = "SKIP"
    Cleanup   = "SKIP"
    Guards    = "SKIP"
    Struct    = "SKIP"
    Legacy    = "SKIP"
    MergePlan = "SKIP"
}

# =========================
# SCAN
# =========================
if ($Mode -eq "Scan" -or $Mode -eq "All") {
    Write-Section "[SCAN] فحص صحة المستودع"
    
    Write-SubSection "Global tools versions (node / pnpm)"
    try {
        $nodeVersion = node -v
        $pnpmVersion = pnpm -v
        Write-Status "Node.js: $nodeVersion" -Status "OK"
        Write-Status "PNPM: $pnpmVersion" -Status "OK"
    } catch {
        Write-Status "Failed to get tool versions: $_" -Status "ERROR"
    }

    Write-SubSection "Repo health"
    if (Test-Path "$RepoRoot\scripts\scan-repo-health.ps1") {
        & "$RepoRoot\scripts\scan-repo-health.ps1"
        Write-Status "scan-repo-health.ps1 completed" -Status "OK"
    } else {
        Write-Status "scan-repo-health.ps1 not found; skipping." -Status "SKIP"
    }

    Write-SubSection "Legacy inventory"
    if (Test-Path "$RepoRoot\scripts\scan-legacy-inventory.ps1") {
        & "$RepoRoot\scripts\scan-legacy-inventory.ps1"
        Write-Status "scan-legacy-inventory.ps1 completed" -Status "OK"
    } else {
        Write-Status "scan-legacy-inventory.ps1 not found; skipping." -Status "SKIP"
    }

    Write-SubSection "Project inventory"
    if (Test-Path "$RepoRoot\scripts\scan-project-inventory.ps1") {
        & "$RepoRoot\scripts\scan-project-inventory.ps1"
        Write-Status "scan-project-inventory.ps1 completed" -Status "OK"
    } else {
        Write-Status "scan-project-inventory.ps1 not found; skipping." -Status "SKIP"
    }

    $results.Scan = "OK"
}

# =========================
# CLEANUP
# =========================
if ($Mode -eq "Cleanup" -or $Mode -eq "All") {
    Write-Section "[CLEANUP] تنظيف الملفات والمجلدات"
    
    Write-SubSection "Legacy dirs & accidental files"
    if (Test-Path "$RepoRoot\scripts\cleanup-legacy-dirs.ps1") {
        & "$RepoRoot\scripts\cleanup-legacy-dirs.ps1"
        Write-Status "cleanup-legacy-dirs.ps1 completed" -Status "OK"
    } else {
        Write-Status "cleanup-legacy-dirs.ps1 not found; skipping." -Status "SKIP"
    }

    if (Test-Path "$RepoRoot\scripts\cleanup-accidental-files.ps1") {
        & "$RepoRoot\scripts\cleanup-accidental-files.ps1"
        Write-Status "cleanup-accidental-files.ps1 completed" -Status "OK"
    } else {
        Write-Status "cleanup-accidental-files.ps1 not found; skipping." -Status "SKIP"
    }

    Write-SubSection "Master_OpenAPI & lock files"
    if (Test-Path "$RepoRoot\scripts\cleanup-master-openapi.ps1") {
        & "$RepoRoot\scripts\cleanup-master-openapi.ps1"
        Write-Status "cleanup-master-openapi.ps1 completed" -Status "OK"
    } else {
        Write-Status "cleanup-master-openapi.ps1 not found; skipping." -Status "SKIP"
    }

    if (Test-Path "$RepoRoot\scripts\cleanup-pnpm-locks.ps1") {
        & "$RepoRoot\scripts\cleanup-pnpm-locks.ps1"
        Write-Status "cleanup-pnpm-locks.ps1 completed" -Status "OK"
    } else {
        Write-Status "cleanup-pnpm-locks.ps1 not found; skipping." -Status "SKIP"
    }

    Write-SubSection "Archive obsolete reports"
    if (Test-Path "$RepoRoot\scripts\archive-obsolete-reports.ps1") {
        & "$RepoRoot\scripts\archive-obsolete-reports.ps1"
        Write-Status "archive-obsolete-reports.ps1 completed" -Status "OK"
    } else {
        Write-Status "archive-obsolete-reports.ps1 not found; skipping." -Status "SKIP"
    }

    Write-SubSection "vv01 repo cleanup bundle"
    if (Test-Path "$RepoRoot\scripts\vv01-repo-cleanup.ps1") {
        & "$RepoRoot\scripts\vv01-repo-cleanup.ps1"
        Write-Status "vv01-repo-cleanup.ps1 completed" -Status "OK"
    } else {
        Write-Status "vv01-repo-cleanup.ps1 not found; skipping." -Status "SKIP"
    }

    $results.Cleanup = "OK"
}

# =========================
# GUARDS
# =========================
if ($Mode -eq "Guards" -or $Mode -eq "All") {
    Write-Section "[GUARDS] تشغيل الحُرّاس"
    
    Write-SubSection "Baseline SSoT / versions / dashboards"
    if (Test-Path "$RepoRoot\scripts\check-baseline-ssot.ps1") {
        & "$RepoRoot\scripts\check-baseline-ssot.ps1"
        Write-Status "check-baseline-ssot.ps1 completed" -Status "OK"
    } else {
        Write-Status "check-baseline-ssot.ps1 not found; skipping." -Status "SKIP"
    }

    if (Test-Path "$RepoRoot\scripts\check-ssot-package-versions.ps1") {
        & "$RepoRoot\scripts\check-ssot-package-versions.ps1"
        Write-Status "check-ssot-package-versions.ps1 completed" -Status "OK"
    } else {
        Write-Status "check-ssot-package-versions.ps1 not found; skipping." -Status "SKIP"
    }

    if (Test-Path "$RepoRoot\scripts\check-versions.ps1") {
        & "$RepoRoot\scripts\check-versions.ps1"
        Write-Status "check-versions.ps1 completed" -Status "OK"
    } else {
        Write-Status "check-versions.ps1 not found; skipping." -Status "SKIP"
    }

    Write-SubSection "Lock files, legacy dirs guards"
    if (Test-Path "$RepoRoot\scripts\guard-lock-files.ps1") {
        & "$RepoRoot\scripts\guard-lock-files.ps1"
        Write-Status "guard-lock-files.ps1 completed" -Status "OK"
    } else {
        Write-Status "guard-lock-files.ps1 not found; skipping." -Status "SKIP"
    }

    if (Test-Path "$RepoRoot\scripts\guard-legacy-dirs.ps1") {
        & "$RepoRoot\scripts\guard-legacy-dirs.ps1"
        Write-Status "guard-legacy-dirs.ps1 completed" -Status "OK"
    } else {
        Write-Status "guard-legacy-dirs.ps1 not found; skipping." -Status "SKIP"
    }

    Write-SubSection "Main guards bundle"
    if (Test-Path "$RepoRoot\scripts\check-all-guards.ps1") {
        & "$RepoRoot\scripts\check-all-guards.ps1"
        Write-Status "check-all-guards.ps1 completed" -Status "OK"
    } else {
        Write-Status "check-all-guards.ps1 not found; skipping." -Status "SKIP"
    }

    Write-SubSection "Meta guards"
    if (Test-Path "$RepoRoot\guards\META_GUARDS\COMPREHENSIVE_VERIFY.ps1") {
        & "$RepoRoot\guards\META_GUARDS\COMPREHENSIVE_VERIFY.ps1"
        Write-Status "META_GUARDS/COMPREHENSIVE_VERIFY.ps1 completed" -Status "OK"
    } else {
        Write-Status "META_GUARDS/COMPREHENSIVE_VERIFY.ps1 not found; skipping." -Status "SKIP"
    }

    $results.Guards = "OK"
}

# =========================
# STRUCT (Surfaces)
# =========================
if ($Mode -eq "Struct" -or $Mode -eq "All") {
    Write-Section "[STRUCT] فحص بنية الأسطح"
    
    Write-SubSection "Run surfaces struct catalog"
    if (Test-Path "$RepoRoot\scripts\vv01-struct-surfaces.ps1") {
        & "$RepoRoot\scripts\vv01-struct-surfaces.ps1" -RepoRoot $RepoRoot
        Write-Status "vv01-struct-surfaces.ps1 completed" -Status "OK"
    } else {
        Write-Status "vv01-struct-surfaces.ps1 not found; skipping." -Status "SKIP"
    }

    Write-SubSection "Verify dashboards completeness"
    if (Test-Path "$RepoRoot\scripts\verify_dashboards_completeness.py") {
        try {
            python "$RepoRoot\scripts\verify_dashboards_completeness.py"
            Write-Status "verify_dashboards_completeness.py completed" -Status "OK"
        } catch {
            Write-Status "verify_dashboards_completeness.py failed: $_" -Status "WARN"
        }
    } else {
        Write-Status "verify_dashboards_completeness.py not found; skipping." -Status "SKIP"
    }

    Write-SubSection "Check repo structure against target"
    $structTargetPath = "$RepoRoot\config\STRUCT_REPO_TREE_TARGET.json"
    if (Test-Path $structTargetPath) {
        $structTarget = Get-Content $structTargetPath | ConvertFrom-Json
        $allowedFolders = $structTarget.allowedRootFolders
        
        $actualFolders = Get-ChildItem -Path $RepoRoot -Directory | 
            Where-Object { $_.Name -notlike ".*" } | 
            Select-Object -ExpandProperty Name
        
        $violations = @()
        foreach ($folder in $actualFolders) {
            if ($folder -notin $allowedFolders) {
                $violations += $folder
            }
        }
        
        if ($violations.Count -gt 0) {
            Write-Status "Found $($violations.Count) folder(s) not in allowed list:" -Status "WARN"
            foreach ($v in $violations) {
                Write-Host "    - $v" -ForegroundColor Yellow
            }
        } else {
            Write-Status "All root folders match STRUCT_REPO_TREE_TARGET.json" -Status "OK"
        }
    } else {
        Write-Status "STRUCT_REPO_TREE_TARGET.json not found" -Status "SKIP"
    }

    $results.Struct = "OK"
}

# =========================
# LEGACY
# =========================
if ($Mode -eq "Legacy" -or $Mode -eq "All") {
    Write-Section "[LEGACY] تجميع ونقل الملفات القديمة"
    
    Write-SubSection "Scan for legacy candidates"
    
    # Find backup/old patterns
    $legacyPatterns = @(
        "*.backup*",
        "*.bak*", 
        "*.old*",
        "temp-*"
    )
    
    $legacyDirs = @("backup", "backups", "TempProject", "old")
    
    $foundLegacyFiles = @()
    $foundLegacyDirs = @()
    
    # Scan for files (excluding legacy/ and node_modules/)
    foreach ($pattern in $legacyPatterns) {
        $files = Get-ChildItem -Path $RepoRoot -Recurse -File -Filter $pattern -ErrorAction SilentlyContinue |
            Where-Object { 
                $_.FullName -notlike "*\legacy\*" -and 
                $_.FullName -notlike "*\node_modules\*" -and
                $_.FullName -notlike "*\.git\*"
            }
        $foundLegacyFiles += $files
    }
    
    # Scan for directories
    foreach ($dirName in $legacyDirs) {
        $dirs = Get-ChildItem -Path $RepoRoot -Recurse -Directory -Filter $dirName -ErrorAction SilentlyContinue |
            Where-Object { 
                $_.FullName -notlike "*\legacy\*" -and 
                $_.FullName -notlike "*\node_modules\*" -and
                $_.FullName -notlike "*\.git\*"
            }
        $foundLegacyDirs += $dirs
    }
    
    if ($foundLegacyFiles.Count -gt 0 -or $foundLegacyDirs.Count -gt 0) {
        Write-Status "Found legacy candidates:" -Status "WARN"
        
        if ($foundLegacyFiles.Count -gt 0) {
            Write-Host "    Files ($($foundLegacyFiles.Count)):" -ForegroundColor Yellow
            foreach ($f in $foundLegacyFiles | Select-Object -First 10) {
                $relativePath = $f.FullName.Replace($RepoRoot, "").TrimStart("\")
                Write-Host "      - $relativePath" -ForegroundColor Yellow
            }
            if ($foundLegacyFiles.Count -gt 10) {
                Write-Host "      ... and $($foundLegacyFiles.Count - 10) more" -ForegroundColor Yellow
            }
        }
        
        if ($foundLegacyDirs.Count -gt 0) {
            Write-Host "    Directories ($($foundLegacyDirs.Count)):" -ForegroundColor Yellow
            foreach ($d in $foundLegacyDirs) {
                $relativePath = $d.FullName.Replace($RepoRoot, "").TrimStart("\")
                Write-Host "      - $relativePath" -ForegroundColor Yellow
            }
    }

    Write-Host ""
        Write-Status "Run 'vv01-legacy-consolidate.ps1 -Apply' to move these to legacy/" -Status "INFO"
    } else {
        Write-Status "No legacy files or directories found outside legacy/" -Status "OK"
    }
    
    Write-SubSection "Legacy consolidate script"
    if (Test-Path "$RepoRoot\scripts\vv01-legacy-consolidate.ps1") {
        Write-Status "vv01-legacy-consolidate.ps1 available" -Status "OK"
        Write-Host "    Run: pwsh -File scripts\vv01-legacy-consolidate.ps1 -Apply" -ForegroundColor DarkGray
    } else {
        Write-Status "vv01-legacy-consolidate.ps1 not found" -Status "SKIP"
    }

    $results.Legacy = "OK"
}

# =========================
# MERGEPLAN
# =========================
if ($Mode -eq "MergePlan" -or $Mode -eq "All") {
    Write-Section "[MERGEPLAN] خطة الدمج والنقل"
    
    Write-SubSection "Check for MERGE_PLAN.csv"
    $mergePlanPath = "$RepoRoot\_MERGE_OUTPUT\MERGE_PLAN.csv"
    if (Test-Path $mergePlanPath) {
        $mergePlan = Import-Csv $mergePlanPath -ErrorAction SilentlyContinue
        if ($mergePlan) {
            $stats = @{
                Keep   = ($mergePlan | Where-Object { $_.SuggestedAction -eq "Keep" }).Count
                Move   = ($mergePlan | Where-Object { $_.SuggestedAction -eq "CandidateMove" -or $_.SuggestedAction -eq "Move" }).Count
                Legacy = ($mergePlan | Where-Object { $_.SuggestedAction -eq "CandidateLegacy" -or $_.SuggestedAction -eq "Legacy" }).Count
                Ignore = ($mergePlan | Where-Object { $_.SuggestedAction -eq "Ignore" }).Count
                Delete = ($mergePlan | Where-Object { $_.SuggestedAction -eq "Delete" }).Count
            }
            
            Write-Status "MERGE_PLAN.csv found with $($mergePlan.Count) entries" -Status "OK"
            Write-Host "    Keep:   $($stats.Keep)" -ForegroundColor Green
            Write-Host "    Move:   $($stats.Move)" -ForegroundColor Cyan
            Write-Host "    Legacy: $($stats.Legacy)" -ForegroundColor Yellow
            Write-Host "    Ignore: $($stats.Ignore)" -ForegroundColor DarkGray
            
            if ($stats.Delete -gt 0) {
                Write-Status "WARNING: $($stats.Delete) entries marked for Delete!" -Status "ERROR"
            }
        } else {
            Write-Status "MERGE_PLAN.csv exists but couldn't be parsed" -Status "WARN"
        }
    } else {
        Write-Status "MERGE_PLAN.csv not found at _MERGE_OUTPUT/" -Status "SKIP"
        Write-Host "    Run 'vv01-collect-and-plan.ps1' first to generate it" -ForegroundColor DarkGray
    }
    
    Write-SubSection "Apply merge plan"
    if (Test-Path "$RepoRoot\scripts\apply-merge-plan.ps1") {
        Write-Status "apply-merge-plan.ps1 available" -Status "OK"
        Write-Host "    Dry-run: pwsh -File scripts\apply-merge-plan.ps1" -ForegroundColor DarkGray
        Write-Host "    Apply:   pwsh -File scripts\apply-merge-plan.ps1 -Apply" -ForegroundColor DarkGray
    } else {
        Write-Status "apply-merge-plan.ps1 not found" -Status "SKIP"
    }

    $results.MergePlan = "OK"
}

# =========================
# SUMMARY
# =========================
Write-Host ""
Write-Host "╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Magenta
Write-Host "║                    EXECUTION SUMMARY                         ║" -ForegroundColor Magenta
Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Magenta
Write-Host ""

$summaryTable = @"
  Mode         Status
  ----------   ------
  Scan         $($results.Scan)
  Cleanup      $($results.Cleanup)
  Guards       $($results.Guards)
  Struct       $($results.Struct)
  Legacy       $($results.Legacy)
  MergePlan    $($results.MergePlan)
"@

Write-Host $summaryTable

Write-Host ""
Write-Host "  Completed at: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')" -ForegroundColor DarkGray
Write-Host ""

# Next steps based on mode
if ($Mode -eq "All") {
    Write-Host "  Next Steps:" -ForegroundColor Cyan
    Write-Host "  1. Review any WARN or ERROR messages above"
    Write-Host "  2. Run 'pnpm run check:parity' for OpenAPI parity"
    Write-Host "  3. Run 'final-build-ssot-closeout.ps1' for final SSoT build"
    Write-Host ""
}

Write-Host "============================================================" -ForegroundColor Magenta
Write-Host "  VV01 Orchestrator finished. Mode: $Mode"
Write-Host "============================================================" -ForegroundColor Magenta
