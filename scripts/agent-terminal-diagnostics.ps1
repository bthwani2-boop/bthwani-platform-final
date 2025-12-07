# Agent Terminal Diagnostics Script
# هذا السكريبت يطبع كل المعلومات مباشرة إلى stdout للتحقق من workspace

param(
    [string]$LogFile = "traces/agent-diagnostics.log"
)

# تحديد المسارات
$scriptDir = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $MyInvocation.MyCommand.Path }
$currentDir = (Get-Location).Path
$workspaceRoot = "c:\Users\b\Documents\GitHub\bthwani-platform"

# تحديد مسار الملف المطلق
if ([System.IO.Path]::IsPathRooted($LogFile)) {
    $absoluteLogPath = $LogFile
} else {
    $absoluteLogPath = Join-Path $workspaceRoot $LogFile
}

# إنشاء مجلد traces
$logsDir = Split-Path -Path $absoluteLogPath -Parent
if (-not (Test-Path $logsDir)) { 
    New-Item -ItemType Directory -Path $logsDir -Force | Out-Null 
}

# ========================================
# بدء طباعة المعلومات مباشرة إلى stdout
# ========================================

Write-Output "========================================"
Write-Output "[ Agent Terminal Diagnostics ]"
Write-Output "========================================"
Write-Output "Run Time: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
Write-Output ""
Write-Output "[0] Working Directory Information"
Write-Output "  Get-Location (PSDrive): $(Get-Location)"
Write-Output "  `$PWD: $PWD"
Write-Output "  [Environment]::CurrentDirectory: $([Environment]::CurrentDirectory)"
Write-Output "  Script Path (`$PSScriptRoot): $PSScriptRoot"
Write-Output "  Script Directory (calculated): $scriptDir"
Write-Output "  Script Full Path: $($MyInvocation.MyCommand.Path)"
Write-Output "  Log File Path (absolute): $absoluteLogPath"
Write-Output "  Workspace Root (expected): $workspaceRoot"
Write-Output "  Current Dir matches Workspace: $($currentDir -eq $workspaceRoot)"
Write-Output ""

# Git Repository Root
Write-Output "[0.1] Git Repository Root Check"
try {
    $gitRoot = & git rev-parse --show-toplevel 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Output "  Git Repository Root: $gitRoot"
        Write-Output "  Current directory is Git repo root: $($currentDir -eq $gitRoot)"
        Write-Output "  Script directory is Git repo root: $($scriptDir -eq $gitRoot)"
        Write-Output "  Git root matches workspace: $($gitRoot -eq $workspaceRoot)"
    } else {
        Write-Output "  Not in a Git repository or git command failed"
        Write-Output "  Error output: $gitRoot"
    }
} catch {
    Write-Output "  Error checking Git root: $($_.Exception.Message)"
}
Write-Output ""

# Environment Variables
Write-Output "[0.2] Environment Variables (Workspace Related)"
@("WORKSPACE", "CURSOR_WORKSPACE", "VSCODE_WORKSPACE", "PWD", "HOME", "USERPROFILE", "CURSOR_AGENT_WORKSPACE") | ForEach-Object {
    $val = [Environment]::GetEnvironmentVariable($_)
    if ($val) {
        Write-Output "  $_`: $val"
    }
}
Write-Output ""

# Process Information
Write-Output "[0.3] Process Information"
Write-Output "  Process ID: $PID"
Write-Output "  Process Name: $($PSVersionTable.PSEdition)"
Write-Output "  Host Name: $($Host.Name)"
Write-Output "  Host Version: $($Host.Version)"
Write-Output ""

# PowerShell Version
Write-Output "[1] PowerShell Version"
$PSVersionTable.GetEnumerator() | Sort-Object Name | ForEach-Object {
    Write-Output "  $($_.Key): $($_.Value)"
}
Write-Output ""

# GitHub CLI
Write-Output "[2] GitHub CLI Status (gh auth status)"
try {
    $ghStatus = & gh auth status 2>&1
    if ($LASTEXITCODE -eq 0) {
        $ghStatus | ForEach-Object { Write-Output "  $_" }
    } else {
        Write-Output "  GitHub CLI not authenticated or not available"
        $ghStatus | ForEach-Object { Write-Output "  $_" }
    }
} catch {
    Write-Output "  Error running gh auth status: $($_.Exception.Message)"
}
Write-Output ""

# Git Version
Write-Output "[3] Git Version"
try {
    $gitVersion = & git --version 2>&1
    Write-Output "  $gitVersion"
} catch {
    Write-Output "  Error running git --version: $($_.Exception.Message)"
}
Write-Output ""

# Git Branch & Status
Write-Output "[3.1] Git Current Branch & Status"
try {
    $gitBranch = & git branch --show-current 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Output "  Current Branch: $gitBranch"
    } else {
        Write-Output "  Could not determine branch: $gitBranch"
    }
} catch {
    Write-Output "  Error getting branch: $($_.Exception.Message)"
}

try {
    $gitCommit = & git rev-parse HEAD 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Output "  Current Commit: $gitCommit"
    }
} catch {
    Write-Output "  Error getting commit: $($_.Exception.Message)"
}

try {
    $gitStatus = & git status --short 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Output "  Git Status (short):"
        if ($gitStatus) {
            $gitStatus | ForEach-Object { Write-Output "    $_" }
        } else {
            Write-Output "    Working tree clean"
        }
    }
} catch {
    Write-Output "  Error getting status: $($_.Exception.Message)"
}
Write-Output ""

# Write-Host Test
Write-Output "[4] Write-Host Test"
Write-Host "  TEST: Write-Host executed at $(Get-Date)" -ForegroundColor Magenta
Write-Output "  Write-Host successfully called."
Write-Output ""

# File System Verification
Write-Output "[5] File System Verification"
if (Test-Path $absoluteLogPath) {
    $fileInfo = Get-Item $absoluteLogPath -ErrorAction SilentlyContinue
    if ($fileInfo) {
        Write-Output "  Log file exists at: $($fileInfo.FullName)"
        Write-Output "  File size: $($fileInfo.Length) bytes"
        Write-Output "  File created: $($fileInfo.CreationTime)"
        Write-Output "  File modified: $($fileInfo.LastWriteTime)"
    }
} else {
    Write-Output "  ERROR: Log file does not exist at: $absoluteLogPath"
    Write-Output "  Attempted to create directory: $logsDir"
    Write-Output "  Directory exists: $(Test-Path $logsDir)"
}
Write-Output ""

# محاولة كتابة ملف السجل
try {
    "Diagnostics completed at $(Get-Date)" | Out-File -FilePath $absoluteLogPath -Encoding UTF8 -Force -ErrorAction Stop
    Write-Output "  Successfully wrote to log file: $absoluteLogPath"
} catch {
    Write-Output "  Failed to write log file: $($_.Exception.Message)"
}
Write-Output ""

# النهاية
Write-Output "========================================"
Write-Output "[ Diagnostics Complete ]"
Write-Output "========================================"
Write-Output "Script Finished at: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
Write-Output "Log file location: $absoluteLogPath"
Write-Output "========================================"

