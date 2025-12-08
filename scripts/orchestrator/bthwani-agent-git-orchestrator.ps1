param(
    [ValidateSet("status","branches","new-branch")]
    [string]$Mode = "status",

    [string]$BranchName    = "",
    [string]$CommitMessage = "chore: agent commit"
)

# ============================================================
#  BThwani - Agent Git Orchestrator (for Cursor Agent)
#  - Forces all git operations to use the same RepoRoot
#  - Writes results to traces\agent-git-*.log
#  - Designed to be used by the Agent without relying on stdout
#  - GIT_MANUAL_ONLY: commit/push modes are DISABLED
#    Only read-only operations allowed (status, branches, new-branch)
# ============================================================

$RepoRoot = "C:\Users\b\Documents\GitHub\bthwani-platform"
$logsDir  = Join-Path $RepoRoot "traces"

if (-not (Test-Path $logsDir)) {
    New-Item -ItemType Directory -Path $logsDir | Out-Null
}

function Write-Header {
    param(
        [string]$Title,
        [string]$LogPath
    )
    $Title | Out-File -FilePath $LogPath -Encoding UTF8
    ("Time  : {0}" -f (Get-Date)) | Out-File -FilePath $LogPath -Encoding UTF8 -Append
    ("Root  : {0}" -f $RepoRoot)  | Out-File -FilePath $LogPath -Encoding UTF8 -Append
    "" | Out-File -FilePath $LogPath -Encoding UTF8 -Append
}

function Invoke-Git {
    param(
        [Parameter(Mandatory=$true)]
        [string[]]$Args,

        [Parameter(Mandatory=$true)]
        [string]$LogPath
    )

    # نبني قائمة الوسائط: git -C RepoRoot <args[]>
    $argList = @('-C', $RepoRoot) + $Args
    try {
        $output = & git @argList 2>&1
        $output | Out-File -FilePath $LogPath -Encoding UTF8 -Append
        if ($LASTEXITCODE -ne 0) {
            "ERROR: Git command failed with exit code $LASTEXITCODE" | Out-File -FilePath $LogPath -Encoding UTF8 -Append
            Write-Warning "Git command failed: git $($Args -join ' ')"
        }
        return $output
    } catch {
        $errorMsg = "ERROR: $($_.Exception.Message)"
        $errorMsg | Out-File -FilePath $LogPath -Encoding UTF8 -Append
        Write-Error $errorMsg
        throw
    }
}

switch ($Mode) {

    "status" {
        $log = Join-Path $logsDir "agent-git-status.log"
        Write-Header "=== AGENT GIT STATUS ===" $log

        # الفرع الحالي
        Invoke-Git -Args @('rev-parse','--abbrev-ref','HEAD') -LogPath $log
        "" | Out-File -FilePath $log -Encoding UTF8 -Append

        # حالة الريبو
        Invoke-Git -Args @('status','-sb') -LogPath $log

        Write-Host ("[AgentGit] Status written to: {0}" -f $log)
    }

    "branches" {
        $log = Join-Path $logsDir "agent-git-branches.log"
        Write-Header "=== AGENT GIT BRANCHES ===" $log

        Invoke-Git -Args @('branch') -LogPath $log

        Write-Host ("[AgentGit] Branch list written to: {0}" -f $log)
    }

    "new-branch" {
        if ([string]::IsNullOrWhiteSpace($BranchName)) {
            $log = Join-Path $logsDir "agent-git-new-branch-error.log"
            Write-Header "=== AGENT GIT NEW BRANCH (ERROR) ===" $log
            "ERROR: BranchName is required when Mode = 'new-branch'." | Out-File -FilePath $log -Encoding UTF8 -Append
            Write-Host ("[AgentGit] Missing BranchName. See: {0}" -f $log)
            break
        }

        $log = Join-Path $logsDir ("agent-git-new-branch-{0}.log" -f $BranchName)
        Write-Header ("=== AGENT GIT NEW BRANCH: {0} ===" -f $BranchName) $log

        # إنشاء/التحويل للفرع الجديد
        Invoke-Git -Args @('switch','-c',$BranchName) -LogPath $log

        "" | Out-File -FilePath $log -Encoding UTF8 -Append
        ("SUCCESS: New branch created/switch attempted: {0}" -f $BranchName) | Out-File -FilePath $log -Encoding UTF8 -Append

        Write-Host ("[AgentGit] New branch '{0}' operation logged to: {1}" -f $BranchName, $log)
    }

    # ============================================================
    # GIT_MANUAL_ONLY: commit and commit-and-push modes removed
    # These operations must be executed manually from terminal
    # ============================================================
}
