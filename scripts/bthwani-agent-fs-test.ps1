param(
    [string]$TestFileName = "agent-fs-test.txt"
)

# ============================================================
#  BThwani - Agent FS Test (for Cursor Agent)
#  - يتحقق أن الوكيل يكتب على نفس الـ filesystem الحقيقي
# ============================================================

$RepoRoot = "C:\Users\b\Documents\GitHub\bthwani-platform"
$logsDir  = Join-Path $RepoRoot "traces"

if (-not (Test-Path $logsDir)) {
    New-Item -ItemType Directory -Path $logsDir | Out-Null
}

$testFile = Join-Path $logsDir $TestFileName

$lines = @(
    "=== AGENT FS TEST ===",
    ("Time  : {0}" -f (Get-Date)),
    ("Root  : {0}" -f (Get-Location)),
    "",
    "If you can see this file and these lines from your local terminal,",
    "then the Cursor Agent is writing to the same filesystem as your repo.",
    "",
    "RepoRoot (expected) : C:\Users\b\Documents\GitHub\bthwani-platform"
)

$lines | Out-File -FilePath $testFile -Encoding UTF8 -Force

Write-Host ("[AgentFS] Test file written to: {0}" -f $testFile)
Write-Output ("[AgentFS] Test file written to: {0}" -f $testFile)
