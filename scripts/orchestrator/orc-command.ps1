# ======================================================
# ORC Command - Universal Orchestrator Full Run
# ======================================================
# This function makes 'orc' = Full Orchestrator Run (ANALYZE ONLY)
# ======================================================

function orc {
    param(
        [string]$Task = "full-analysis"
    )
    
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host " UNIVERSAL ORCHESTRATOR (ANALYZE ONLY) - orc " -ForegroundColor Cyan
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host ""
    
    # Ensure we're in the correct repo root
    $repoRoot = "C:\Users\b\Documents\GitHub\bthwani-platform"
    Set-Location $repoRoot
    
    # Run full reactivation in ANALYZE ONLY mode
    # This will:
    # - Run ALL guards, rules, and components (ANALYZE ONLY)
    # - Execute Rule 0 (Repo State Assessment & Mode Selection)
    # - Run Full-Root Deep Analysis + SSoT Validation
    # - Run Reverse Analysis to discover orchestrator issues
    # - Update Heartbeat and health indicators with REAL results
    # - Generate Script Pack + Active Report + Next Step
    # - Display Decision Panel (a/b/c/d) at the end
    ORC -Reactivate
}
