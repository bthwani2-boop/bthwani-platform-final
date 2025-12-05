param(
    [string]$RepoRoot = ""
)

if (-not $RepoRoot -or $RepoRoot.Trim() -eq "") {
    $RepoRoot = (Get-Location).ProviderPath
}

Set-Location -Path $RepoRoot

$reportPath = Join-Path $RepoRoot "GIT_MV_TERMINAL_ROOT_CAUSE_REPORT.md"
$lines = @()

function Add-Line {
    param([string]$Text = "")
    $script:lines += $Text
}

function Add-Section {
    param([string]$Title)
    Add-Line ""
    Add-Line "## $Title"
    Add-Line ""
}

function Add-Bullet {
    param([string]$Text)
    Add-Line ("- " + $Text)
}

function Run-Probe {
    param(
        [string]$Title,
        [string]$Command,
        [string[]]$Args
    )

    Add-Line ""
    Add-Line ("### Probe: " + $Title)
    Add-Line ""
    Add-Line ("Command: " + $Command + " " + ($Args -join " "))

    $output   = & $Command @Args 2>&1
    $exitCode = $LASTEXITCODE
    if ($null -eq $exitCode) { $exitCode = 0 }

    $text = $output | Out-String

    Add-Line ""
    Add-Line ("ExitCode: " + $exitCode)
    Add-Line ""
    if ([string]::IsNullOrWhiteSpace($text)) {
        Add-Line "_Output is empty (no stdout/stderr captured)._"
    } else {
        Add-Line "Output:"
        Add-Line "```text"
        Add-Line ($text.TrimEnd())
        Add-Line "```"
    }
}

# 1) Header
Add-Line "# Git / Terminal Root-Cause Diagnostic"
Add-Line ""
Add-Line ("Generated: " + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'))
Add-Line ("RepoRoot: " + $RepoRoot)
Add-Line ""

# 2) PowerShell Host / Version
Add-Section "PowerShell Host & Version"
Add-Bullet ("Host Name: "    + $Host.Name)
Add-Bullet ("Host Version: " + $Host.Version)
if ($PSVersionTable -ne $null) {
    Add-Bullet ("PSVersion: "  + $PSVersionTable.PSVersion)
    Add-Bullet ("PSEdition: "  + $PSVersionTable.PSEdition)
    Add-Bullet ("CLRVersion: " + $PSVersionTable.CLRVersion)
}

# 3) Environment markers
Add-Section "Environment Markers (Cursor / VSCode / Terminal)"

$envNames = @(
    "TERM","TERM_PROGRAM","WT_SESSION","WT_PROFILE_ID",
    "COMSPEC","PROMPT",
    "VSCODE_CWD","VSCODE_PID",
    "CURSOR_CWD","CURSOR_SESSION_ID","CURSOR_GIT_ROOT",
    "SHELL"
)

foreach ($name in $envNames) {
    $value = [Environment]::GetEnvironmentVariable($name, "Process")
    if ($null -ne $value -and $value.Trim() -ne "") {
        Add-Bullet ($name + " = " + $value)
    } else {
        Add-Bullet ($name + " = (not set or empty)")
    }
}

Add-Line ""
Add-Line "### Extra VSCode/Cursor Env (subset)"
Add-Line ""

$allEnv = [Environment]::GetEnvironmentVariables("Process")
$extra = @()
foreach ($key in $allEnv.Keys) {
    if ($key -like "VSCODE_*" -or $key -like "CURSOR_*") {
        $extra += ($key + " = " + $allEnv[$key])
    }
}

if ($extra.Count -eq 0) {
    Add-Line "_No VSCODE_* or CURSOR_* variables found in this process._"
} else {
    Add-Line "```text"
    $sorted = $extra | Sort-Object
    $top = $sorted | Select-Object -First 40
    foreach ($line in $top) {
        Add-Line $line
    }
    Add-Line "```"
}

# 4) Git basic info
Add-Section "Git Basic Info"

$gitRoot = (git rev-parse --show-toplevel 2>&1).Trim()
Add-Bullet ("git root (raw): " + $gitRoot)

if ($gitRoot -eq $RepoRoot) {
    Add-Bullet "RepoRoot matches git root: YES"
} else {
    Add-Bullet ("RepoRoot matches git root: NO (RepoRoot=" + $RepoRoot + ", gitRoot=" + $gitRoot + ")")
}

$gitVersion = git --version 2>&1
Add-Bullet ("git version: " + $gitVersion.Trim())

Add-Line ""
Add-Line "### git config (core.* subset)"
Add-Line ""

$cfg = @("core.autocrlf","core.filemode","core.longpaths","core.ignorecase")
foreach ($c in $cfg) {
    $val = git config --get $c 2>&1
    if ([string]::IsNullOrWhiteSpace($val)) {
        Add-Line ("- " + $c + ": (not set)")
    } else {
        Add-Line ("- " + $c + ": " + $val.Trim())
    }
}

# 5) git status --short
Add-Section "git status --short"

$status = git status --short 2>&1
if ([string]::IsNullOrWhiteSpace($status)) {
    Add-Line "_Working tree is clean (no changes)._"
} else {
    Add-Line "Full output:"
    Add-Line "```text"
    Add-Line ($status.TrimEnd())
    Add-Line "```"

    $linesArr    = $status -split "`n"
    $renameLines = $linesArr | Where-Object { $_ -match "^\s*R\s" }
    $modLines    = $linesArr | Where-Object { $_ -match "^\s*M\s" }

    Add-Line ""
    Add-Line ("Detected staged renames (R): " + $renameLines.Count)
    if ($renameLines.Count -gt 0) {
        Add-Line "```text"
        foreach ($r in $renameLines) {
            Add-Line $r
        }
        Add-Line "```"
    }

    Add-Line ""
    Add-Line ("Detected modified files (M): " + $modLines.Count)
}

# 6) Key directories
Add-Section "Key Directories From RepoRoot"

$dirsToCheck = @(
    ".git",
    "contracts",
    "oas",
    "registry",
    "registry\master",
    "TRACEABILITY",
    "snapshots",
    "backups",
    "legacy",
    "immutable",
    "delete",
    "n8n",
    "guards",
    "dashboards"
)

foreach ($rel in $dirsToCheck) {
    $full   = Join-Path $RepoRoot $rel
    $exists = Test-Path $full
    if ($exists) {
        $state = "EXISTS"
    } else {
        $state = "missing"
    }
    Add-Bullet ($rel + " : " + $state + " (" + $full + ")")
}

# 7) FS health test
Add-Section "FS Health Check"

$healthFile    = Join-Path $RepoRoot "GIT_MV_TERMINAL_HEALTH_CHECK.txt"
$healthContent = "health-check::" + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss') + "::" + [Guid]::NewGuid().ToString("N")

$healthContent | Set-Content -Path $healthFile -Encoding UTF8
Add-Bullet ("Write test to " + $healthFile + " : OK")

$readBack = Get-Content -Path $healthFile | Out-String
Add-Bullet "Read-back content: OK"
Add-Line ""
Add-Line "```text"
Add-Line ($readBack.TrimEnd())
Add-Line "```"

# 8) Command probes
Add-Section "Command Probes (stdout/stderr + ExitCode)"

Run-Probe -Title "git --version"                 -Command "git"           -Args @("--version")
Run-Probe -Title "git status --short"            -Command "git"           -Args @("status","--short")
Run-Probe -Title "cmd /c echo probe-cmd"         -Command "cmd.exe"       -Args @("/c","echo probe-cmd")
Run-Probe -Title "powershell (WinPS) echo"       -Command "powershell.exe" -Args @("-NoLogo","-Command","Write-Output 'probe-winps'")
Run-Probe -Title "node --version (if installed)" -Command "node.exe"      -Args @("--version")

# 9) Summary
Add-Section "Summary (For Next Step)"
Add-Bullet "This diagnostic did NOT move or delete any tracked file (it only wrote report + health-check)."
Add-Bullet "Use this report to decide the safest way to enable/restore git mv + Cursor Agent behavior."

Add-Line ""
Add-Line "---"
Add-Line ""
Add-Line "End of root-cause diagnostic."

Set-Content -Path $reportPath -Value $lines -Encoding UTF8

Write-Host ("Report written to: " + $reportPath) -ForegroundColor Green
