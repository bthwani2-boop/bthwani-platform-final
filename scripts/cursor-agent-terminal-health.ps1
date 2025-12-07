param(
    [string]$LogFile = ""
)

# ============================================================
#  BThwani - Cursor Agent Terminal Health (Deep Check)
#  - موجّه للاستخدام من داخل وكيل Cursor فقط
#  - لا يغيّر أي كود حي؛ يكتب إلى traces/ فقط
# ============================================================

# 0) تحديد ملف اللوج
if ([string]::IsNullOrWhiteSpace($LogFile)) {
    $root = Get-Location
    $logsDir = Join-Path $root "traces"
    if (-not (Test-Path $logsDir)) {
        New-Item -ItemType Directory -Path $logsDir | Out-Null
    }
    $LogFile = Join-Path $logsDir "cursor-agent-terminal-health.log"
}

function Write-Log {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Message
    )
    $Message | Out-File -FilePath $LogFile -Encoding UTF8 -Append
}

"=== Cursor Agent Terminal Health Check ===" | Out-File -FilePath $LogFile -Encoding UTF8
("Time    : {0}" -f (Get-Date))            | Out-File -FilePath $LogFile -Append
("Root    : {0}" -f (Get-Location))        | Out-File -FilePath $LogFile -Append

# 1) PowerShell Version
Write-Log "`n[1] PowerShell Version (inside Agent Terminal):"
try {
    Write-Log ($PSVersionTable | Out-String)
} catch {
    Write-Log ("  ERROR: {0}" -f $_.Exception.Message)
}

# 2) Basic Commands
Write-Log "`n[2] Basic Commands (inside Agent Terminal):"

# 2.1 Write-Host
Write-Log "`n-- Test: Write-Host 'TEST-AGENT' --"
try {
    Write-Host "TEST-AGENT"
    Write-Log "  OK - Write-Host executed without exception."
} catch {
    Write-Log ("  ERROR: {0}" -f $_.Exception.Message)
}

# 2.2 Get-Date
Write-Log "`n-- Test: Get-Date --"
try {
    $d = Get-Date
    Write-Log ("  OK - Get-Date = {0}" -f $d)
} catch {
    Write-Log ("  ERROR: {0}" -f $_.Exception.Message)
}

# 2.3 git --version
Write-Log "`n-- Test: git --version --"
try {
    $gitOut = git --version 2>&1
    if ($gitOut) {
        Write-Log ("  OK - Git version: {0}" -f ($gitOut -join " "))
        Write-Output ("Git version: {0}" -f ($gitOut -join " "))
    } else {
        Write-Log "  WARNING - Git command returned no output"
    }
} catch {
    Write-Log ("  ERROR: {0}" -f $_.Exception.Message)
    Write-Error ("Git check failed: {0}" -f $_.Exception.Message)
}

# 2.4 gh --version
Write-Log "`n-- Test: gh --version --"
try {
    $ghOut = gh --version 2>&1
    if ($ghOut) {
        Write-Log ("  OK - GitHub CLI version: {0}" -f ($ghOut -join " "))
        Write-Output ("GitHub CLI version: {0}" -f ($ghOut -join " "))
    } else {
        Write-Log "  WARNING - GitHub CLI command returned no output"
    }
} catch {
    Write-Log ("  ERROR: {0}" -f $_.Exception.Message)
    Write-Warning ("GitHub CLI check failed: {0}" -f $_.Exception.Message)
}

# 2.5 cmd /c echo
Write-Log "`n-- Test: cmd /c echo AGENT-CMD-TEST --"
try {
    $cmdOut = cmd /c echo AGENT-CMD-TEST 2>&1
    if ($cmdOut) {
        Write-Log ("  OK - CMD output: {0}" -f ($cmdOut -join " "))
        Write-Output ("CMD test output: {0}" -f ($cmdOut -join " "))
    } else {
        Write-Log "  WARNING - CMD command returned no output"
    }
} catch {
    Write-Log ("  ERROR: {0}" -f $_.Exception.Message)
    Write-Warning ("CMD test failed: {0}" -f $_.Exception.Message)
}

# 3) Profile Info
Write-Log "`n[3] Profile Information (inside Agent Terminal):"
try {
    Write-Log ("PROFILE path   : {0}" -f $PROFILE)
    Write-Log ("PROFILE exists : {0}" -f (Test-Path $PROFILE))
} catch {
    Write-Log ("  ERROR: {0}" -f $_.Exception.Message)
}

# 4) Environment Snapshot
Write-Log "`n[4] Environment Snapshot:"
try {
    $envSummary = @(
        "COMSPEC = $env:COMSPEC",
        "TERM    = $env:TERM",
        "SHELL   = $env:SHELL",
        "WT_SESSION (if any) = $env:WT_SESSION"
    )
    foreach ($line in $envSummary) {
        Write-Log $line
    }
} catch {
    Write-Log ("  ERROR: {0}" -f $_.Exception.Message)
}

Write-Log "`n=== END OF CURSOR AGENT TERMINAL HEALTH CHECK ==="
Write-Host ("Health log written to: {0}" -f $LogFile)
Write-Output ("Health log written to: {0}" -f $LogFile)




