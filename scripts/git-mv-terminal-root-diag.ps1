param(
    [string]$RepoRoot = ""
)

# If RepoRoot not provided, use current directory
if ([string]::IsNullOrWhiteSpace($RepoRoot)) {
    $RepoRoot = (Get-Location).ProviderPath
}

# Work from RepoRoot
Set-Location -Path $RepoRoot

# Report file path
$reportPath = Join-Path $RepoRoot "GIT_MV_TERMINAL_ROOT_CAUSE_REPORT.md"

# Lines buffer
$lines = @()

function Add-Line {
    param([string]$Text = "")
    $script:lines += $Text
}

# ========== 1) HEADER ==========
Add-Line "# Git / Terminal Root-Cause Diagnostic"
Add-Line ""
Add-Line ("Generated: " + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'))
Add-Line ("RepoRoot: " + $RepoRoot)
Add-Line ""

# ========== 2) POWERSHELL INFO ==========
Add-Line "## PowerShell Host & Version"
Add-Line ("Host Name: "    + $Host.Name)
Add-Line ("Host Version: " + $Host.Version)
if ($PSVersionTable -ne $null) {
    Add-Line ("PSVersion: "  + $PSVersionTable.PSVersion)
    Add-Line ("PSEdition: "  + $PSVersionTable.PSEdition)
    Add-Line ("CLRVersion: " + $PSVersionTable.CLRVersion)
}
Add-Line ""

# ========== 3) GIT BASIC INFO ==========
Add-Line "## Git Basic Info"

$gitRoot    = (git rev-parse --show-toplevel 2>&1).Trim()
$gitVersion = (git --version 2>&1).Trim()

Add-Line ("git root: " + $gitRoot)
Add-Line ("git version: " + $gitVersion)

if ($gitRoot -eq $RepoRoot) {
    Add-Line "RepoRoot == git root: YES"
} else {
    Add-Line "RepoRoot == git root: NO"
    Add-Line ("RepoRoot: " + $RepoRoot)
    Add-Line ("git root: " + $gitRoot)
}
Add-Line ""

# ========== 4) GIT STATUS ==========
Add-Line "## git status --short"

$status = git status --short 2>&1
if ([string]::IsNullOrWhiteSpace($status)) {
    Add-Line "Working tree is clean (no changes)."
} else {
    Add-Line "Full output:"
    Add-Line "```text"
    Add-Line ($status.TrimEnd())
    Add-Line "```"
}
Add-Line ""

# ========== 5) FS HEALTH TEST ==========
Add-Line "## FS Health Check"

$healthFile    = Join-Path $RepoRoot "GIT_MV_TERMINAL_HEALTH_CHECK.txt"
$healthContent = "health-check::" + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss') + "::" + [Guid]::NewGuid().ToString("N")

$healthContent | Set-Content -Path $healthFile -Encoding UTF8
Add-Line ("Write test OK to: " + $healthFile)

$readBack = Get-Content -Path $healthFile | Out-String
Add-Line "Read-back content:"
Add-Line "```text"
Add-Line ($readBack.TrimEnd())
Add-Line "```"
Add-Line ""

# ========== 6) SUMMARY ==========
Add-Line "---"
Add-Line ""
Add-Line "End of diagnostic."

# ========== WRITE REPORT ==========
$lines | Set-Content -Path $reportPath -Encoding UTF8

Write-Host ("Report written to: " + $reportPath) -ForegroundColor Green
