# Quick test script for path validation
$ErrorActionPreference = "Continue"

. scripts/orchestrator/core/logging.ps1
. scripts/orchestrator/core/orchestrator-path-validator.ps1

Write-Host "`n=== Testing Orchestrator Path Validation ===" -ForegroundColor Cyan
Write-Host ""

try {
    $result = Test-OrchestratorPathConvention -RepoRoot $PWD
    
    Write-Host "=== Results ===" -ForegroundColor Cyan
    Write-Host "Checked Files: $($result.checkedFiles)" -ForegroundColor White
    Write-Host "Violations: $($result.violationsCount)" -ForegroundColor $(if ($result.violationsCount -eq 0) { "Green" } else { "Yellow" })
    Write-Host "Compliant: $(if ($result.isCompliant) { 'YES' } else { 'NO' })" -ForegroundColor $(if ($result.isCompliant) { "Green" } else { "Red" })
    Write-Host ""
    
    if ($result.violations.Count -gt 0) {
        $showCount = [Math]::Min(5, $result.violations.Count)
        Write-Host "Sample Violations (showing $showCount of $($result.violations.Count)):" -ForegroundColor Yellow
        for ($i = 0; $i -lt $showCount; $i++) {
            $v = $result.violations[$i]
            Write-Host "  - $($v.file)" -ForegroundColor Yellow
            Write-Host "    -> $($v.recommendedPath)" -ForegroundColor Gray
        }
        if ($result.violations.Count -gt $showCount) {
            Write-Host "  ... and $($result.violations.Count - $showCount) more violations" -ForegroundColor Gray
        }
    } else {
        Write-Host "✅ No violations found! All orchestrator files are in correct locations." -ForegroundColor Green
    }
    
    Write-Host ""
    
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
    Write-Host $_.ScriptStackTrace -ForegroundColor Gray
    exit 1
}

