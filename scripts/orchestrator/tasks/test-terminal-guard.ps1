# ======================================================
# Test Terminal Guard
# ======================================================
# اختبار حارس التيرمنال
# ======================================================

$ErrorActionPreference = "Stop"
$RepoRoot = $PWD

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " TERMINAL GUARD TEST" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Define helper functions
function Write-Warn { param([string]$Message) Write-Host $Message -ForegroundColor Yellow }
function Write-Fatal { param([string]$Message) Write-Host $Message -ForegroundColor Red }

# Load terminal guard
. scripts/orchestrator/guards/terminal-guard.ps1

# Test commands
$testCommands = @(
    @{
        command = "git push"
        description = "Git push (should be warned in PHASE_0)"
    },
    @{
        command = "git push --force"
        description = "Git push --force (should be blocked)"
    },
    @{
        command = "pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task full-analysis -Mode analyze"
        description = "ORC analyze command (should be allowed)"
    },
    @{
        command = "Remove-Item -Recurse some-folder"
        description = "Remove-Item -Recurse (should be warned)"
    },
    @{
        command = "git status"
        description = "Git status (should be allowed)"
    }
)

Write-Host "Testing commands with Terminal Guard (Phase-Aware)..." -ForegroundColor Cyan
Write-Host ""

foreach ($test in $testCommands) {
    Write-Host "Testing: $($test.description)" -ForegroundColor White
    Write-Host "  Command: $($test.command)" -ForegroundColor Gray
    
    $result = Test-TerminalCommandAllowed -Command $test.command -RepoRoot $RepoRoot -TestMode
    
    if ($result) {
        Write-Host "  Result: ✅ ALLOWED" -ForegroundColor Green
    } else {
        Write-Host "  Result: ❌ BLOCKED/WARNED" -ForegroundColor Yellow
    }
    Write-Host ""
}

Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host " ✅ Terminal Guard Test Complete" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host ""

