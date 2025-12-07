#!/usr/bin/env pwsh
param(
    [switch]$VerboseReport
)

# =========================
# Logging helpers (local)
# =========================
function Write-Info {
    param([string]$Message)
    Write-Host "[INFO ] $Message" -ForegroundColor Cyan
}
function Write-Ok {
    param([string]$Message)
    Write-Host "[ OK  ] $Message" -ForegroundColor Green
}
function Write-Warn {
    param([string]$Message)
    Write-Host "[WARN ] $Message" -ForegroundColor DarkYellow
}
function Write-Notice {
    param([string]$Message)
    Write-Host "[NOTE ] $Message" -ForegroundColor Yellow
}

# =========================
# Paths
# =========================
$repoRoot        = (Resolve-Path ".").Path
$orchestratorRel = "scripts\repo-orchestrator.ps1"
$orchestrator    = Join-Path $repoRoot $orchestratorRel

$registryRoot      = Join-Path $repoRoot "registry"
$selfCheckRoot     = Join-Path $registryRoot "orchestrator-self-check"
$selfCheckReports  = Join-Path $selfCheckRoot "reports"

foreach ($d in @($registryRoot, $selfCheckRoot, $selfCheckReports)) {
    if (-not (Test-Path $d)) {
        New-Item -ItemType Directory -Path $d -Force | Out-Null
    }
}

$runId      = "orchestrator-self-check-{0}" -f (Get-Date -Format "yyyyMMdd-HHmmss")
$reportPath = Join-Path $selfCheckReports "$runId.json"

Write-Info "Starting orchestrator deep self-check."
Write-Info "RepoRoot       : $repoRoot"
Write-Info "Orchestrator   : $orchestrator"
Write-Info "SelfCheck RunId: $runId"

# =========================
# Result object (predeclare all properties)
# =========================
$result = [PSCustomObject]@{
    repoRoot             = $repoRoot
    orchestratorPath     = $orchestrator
    runId                = $runId
    timestamp            = (Get-Date).ToString("o")
    astParseOk           = $false
    staticGovernanceHits = @()
    governanceIssueCount = 0
    tasks                = @()
    git                  = $null
    pssaIssueCount       = 0
    pssaIssues           = @()
    taskRuns             = @()
    error                = $null
}

# =========================
# Basic file checks
# =========================
if (-not (Test-Path $orchestrator)) {
    Write-Warn "repo-orchestrator.ps1 not found. Nothing to check."
    $result.error = "orchestrator.ps1 not found"
    $result | ConvertTo-Json -Depth 10 | Out-File -FilePath $reportPath -Encoding UTF8
    Write-Notice "Self-check report written (orchestrator missing): $reportPath"
    exit 0
}

$orchestratorInfo = Get-Item $orchestrator
Write-Ok ("repo-orchestrator.ps1 found (size={0} bytes)." -f $orchestratorInfo.Length)

# =========================
# AST parse
# =========================
try {
    $parseErrors = $null
    $null = [System.Management.Automation.Language.Parser]::ParseFile(
        $orchestrator,
        [ref]$null,
        [ref]$parseErrors
    )

    if ($parseErrors -and $parseErrors.Count -gt 0) {
        Write-Warn ("AST parse found {0} error(s)." -f $parseErrors.Count)
        $result.astParseOk = $false
        $result.astErrors  = $parseErrors | ForEach-Object {
            [PSCustomObject]@{
                message = $_.Message
                extent  = $_.Extent.ToString()
            }
        }
    } else {
        Write-Ok "AST parse succeeded (no parse errors)."
        $result.astParseOk = $true
    }
}
catch {
    Write-Warn "AST parse threw an exception: $_"
    $result.astParseOk = $false
    $result.astErrors  = @(
        [PSCustomObject]@{
            message = $_.Exception.Message
            extent  = ""
        }
    )
}

# =========================
# Static governance scan (simple string patterns)
# =========================
Write-Info "Running static governance scan (banned/risky patterns)."

$raw = Get-Content $orchestrator -Raw
$patterns = @(
    "rm -rf",
    "git reset --hard",
    "drop database",
    "Invoke-Expression",
    "Format-Volume",
    "Remove-Item .* -Recurse .* -Force"
)

$hits = New-Object System.Collections.Generic.List[object]
foreach ($pat in $patterns) {
    $matches = Select-String -InputObject $raw -Pattern $pat -AllMatches
    foreach ($m in $matches) {
        $hits.Add([PSCustomObject]@{
            pattern  = $pat
            line     = $m.LineNumber
            lineText = $m.Line.Trim()
        })
    }
}

if ($hits.Count -gt 0) {
    Write-Warn ("Static governance scan found {0} potential issue(s)." -f $hits.Count)
    $result.staticGovernanceHits = $hits
    $result.governanceIssueCount = $hits.Count
} else {
    Write-Ok "Static governance scan clean (no risky patterns found)."
    $result.staticGovernanceHits = @()
    $result.governanceIssueCount = 0
}

# =========================
# Extract task names from switch
# =========================
Write-Info "Extracting task switch map (task names)."

$taskNames = New-Object System.Collections.Generic.List[string]
$lines     = Get-Content $orchestrator

foreach ($l in $lines) {
    $trim = $l.Trim()
    if ($trim -match '^"([^"]+)"\s*\{') {
        $taskName = $matches[1]
        if ($taskName -ne "default") {
            $taskNames.Add($taskName)
        }
    }
}

$taskNames = $taskNames | Select-Object -Unique
Write-Ok ("Found {0} task case(s): {1}" -f $taskNames.Count, ($taskNames -join ", "))
$result.tasks = $taskNames

# =========================
# Optional: PSScriptAnalyzer (if available)
# =========================
$pssaIssues = @()
$pssaModule = Get-Module -ListAvailable -Name PSScriptAnalyzer | Select-Object -First 1

if ($pssaModule) {
    Write-Info "PSScriptAnalyzer detected. Running Analyze-Script..."
    try {
        Import-Module PSScriptAnalyzer -ErrorAction Stop
        $pssaIssues = Invoke-ScriptAnalyzer -Path $orchestrator -ErrorAction SilentlyContinue
    } catch {
        Write-Warn "PSScriptAnalyzer threw an exception: $_"
    }

    $pssaCount = if ($pssaIssues) { $pssaIssues.Count } else { 0 }

    if ($pssaCount -gt 0) {
        Write-Warn ("PSScriptAnalyzer reported {0} issue(s)." -f $pssaCount)
    } else {
        Write-Ok "PSScriptAnalyzer reported no issues (or module returned none)."
    }

    $result.pssaIssueCount = $pssaCount
    $result.pssaIssues     = $pssaIssues
} else {
    Write-Notice "PSScriptAnalyzer not installed. Skipping static linter step."
    $result.pssaIssueCount = 0
    $result.pssaIssues     = @()
}

# =========================
# Run orchestrator analyze-only tasks (smoke test)
# =========================
Write-Info "Executing orchestrator analyze-only tasks for self-diagnostics."

$analyzeTasks = @(
    "self-test",
    "show-config",
    "validate-config",
    "orchestrator-health",
    "snapshot",
    "check-tree",
    "detect-duplicates",
    "find-gaps",
    "git-status-summary"
)

$taskResults = New-Object System.Collections.Generic.List[object]

foreach ($t in $analyzeTasks) {
    Write-Info ("Running orchestrator Task='{0}' Mode='analyze'..." -f $t)
    $record = [PSCustomObject]@{
        task   = $t
        mode   = "analyze"
        ok     = $false
        error  = $null
        output = @()
    }

    try {
        $cmd = @(
            "pwsh",
            "-NoProfile",
            "-ExecutionPolicy", "Bypass",
            "-File", $orchestrator,
            "-Task", $t,
            "-Mode", "analyze"
        )

        $proc = Start-Process -FilePath $cmd[0] -ArgumentList $cmd[1..($cmd.Count-1)] `
                              -NoNewWindow -RedirectStandardOutput "STDOUT.tmp" `
                              -RedirectStandardError "STDERR.tmp" -PassThru -Wait

        $stdout = if (Test-Path "STDOUT.tmp") { Get-Content "STDOUT.tmp" } else { @() }
        $stderr = if (Test-Path "STDERR.tmp") { Get-Content "STDERR.tmp" } else { @() }

        if (Test-Path "STDOUT.tmp") { Remove-Item "STDOUT.tmp" -Force -ErrorAction SilentlyContinue }
        if (Test-Path "STDERR.tmp") { Remove-Item "STDERR.tmp" -Force -ErrorAction SilentlyContinue }

        if ($proc.ExitCode -eq 0) {
            $record.ok     = $true
            $record.output = $stdout
            Write-Ok ("Task '{0}' completed successfully (ExitCode=0)." -f $t)
        } else {
            $record.ok     = $false
            $record.error  = "ExitCode=$($proc.ExitCode); STDERR=`n$($stderr -join [Environment]::NewLine)"
            $record.output = $stdout
            Write-Warn ("Task '{0}' failed (ExitCode={1})." -f $t, $proc.ExitCode)
        }
    }
    catch {
        $record.ok    = $false
        $record.error = $_.ToString()
        Write-Warn ("Task '{0}' threw exception: {1}" -f $t, $_)
    }

    $taskResults.Add($record)
}

$result.taskRuns = $taskResults

# =========================
# Git info snapshot (from self-check)
# =========================
if (Get-Command git -ErrorAction SilentlyContinue) {
    try {
        Push-Location $repoRoot | Out-Null
        $branch = (git branch --show-current 2>$null)
        $commit = (git rev-parse HEAD 2>$null)
        Pop-Location | Out-Null

        $result.git = [PSCustomObject]@{
            branch = $branch
            commit = $commit
        }

        Write-Ok ("Git info captured (branch={0}, commit={1})." -f $branch, $commit)
    } catch {
        Write-Warn "Failed to capture git info: $_"
    }
} else {
    Write-Notice "git not found on PATH; skipping git snapshot."
}

# =========================
# Write JSON report
# =========================
$result | ConvertTo-Json -Depth 20 | Out-File -FilePath $reportPath -Encoding UTF8
Write-Ok "Self-check JSON report written to:"
Write-Host "  $reportPath"

if ($VerboseReport) {
    $failed = ($taskResults | Where-Object { -not $_.ok }).Count
    $pssaCount = $result.pssaIssueCount

    Write-Host ""
    Write-Host "=== Summary ==="
    Write-Host ("AST Parse OK           : {0}" -f $result.astParseOk)
    Write-Host ("Governance issues      : {0}" -f $result.governanceIssueCount)
    Write-Host ("PSScriptAnalyzer issues: {0}" -f $pssaCount)
    Write-Host ("Orchestrator tasks run : {0} (failed: {1})" -f $taskResults.Count, $failed)
}
