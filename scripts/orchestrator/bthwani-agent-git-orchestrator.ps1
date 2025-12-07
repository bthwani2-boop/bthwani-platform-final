param(
    [ValidateSet("status","branches","new-branch","commit","commit-and-push")]
    [string]$Mode = "status",

    [string]$BranchName    = "",
    [string]$CommitMessage = "chore: agent commit"
)

# ============================================================
#  BThwani - Agent Git Orchestrator (for Cursor Agent)
#  - Forces all git operations to use the same RepoRoot
#  - Writes results to traces\agent-git-*.log
#  - Designed to be used by the Agent without relying on stdout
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

    "commit" {
        $log = Join-Path $logsDir "agent-git-commit.log"
        Write-Header "=== AGENT GIT COMMIT ===" $log
        ("Message: {0}" -f $CommitMessage) | Out-File -FilePath $log -Encoding UTF8 -Append
        "" | Out-File -FilePath $log -Encoding UTF8 -Append

        ">>> Pre-commit status:" | Out-File -FilePath $log -Encoding UTF8 -Append
        Invoke-Git -Args @('status','-sb') -LogPath $log
        "" | Out-File -FilePath $log -Encoding UTF8 -Append

        ">>> git add -A" | Out-File -FilePath $log -Encoding UTF8 -Append
        Invoke-Git -Args @('add','-A') -LogPath $log
        "" | Out-File -FilePath $log -Encoding UTF8 -Append

        ">>> git commit" | Out-File -FilePath $log -Encoding UTF8 -Append
        Invoke-Git -Args @('commit','-m',$CommitMessage) -LogPath $log

        Write-Host ("[AgentGit] Commit attempt logged to: {0}" -f $log)
    }

    "commit-and-push" {
        $log = Join-Path $logsDir "agent-git-commit-and-push.log"
        Write-Header "=== AGENT GIT COMMIT & PUSH ===" $log
        ("Message: {0}" -f $CommitMessage) | Out-File -FilePath $log -Encoding UTF8 -Append
        "" | Out-File -FilePath $log -Encoding UTF8 -Append

        ">>> Pre-commit status:" | Out-File -FilePath $log -Encoding UTF8 -Append
        Invoke-Git -Args @('status','-sb') -LogPath $log
        "" | Out-File -FilePath $log -Encoding UTF8 -Append

        ">>> git add -A" | Out-File -FilePath $log -Encoding UTF8 -Append
        Invoke-Git -Args @('add','-A') -LogPath $log
        "" | Out-File -FilePath $log -Encoding UTF8 -Append

        ">>> git commit" | Out-File -FilePath $log -Encoding UTF8 -Append
        Invoke-Git -Args @('commit','-m',$CommitMessage) -LogPath $log
        "" | Out-File -FilePath $log -Encoding UTF8 -Append

        ">>> git push origin HEAD" | Out-File -FilePath $log -Encoding UTF8 -Append
        try {
            Invoke-Git -Args @('push','origin','HEAD') -LogPath $log
            Write-Host ("[AgentGit] Commit & push completed. Log: {0}" -f $log) -ForegroundColor Green
            Write-Output ("[AgentGit] Commit & push completed. Log: {0}" -f $log)
        } catch {
            Write-Host ("[AgentGit] Push failed. Check log: {0}" -f $log) -ForegroundColor Red
            Write-Error ("[AgentGit] Push failed: $_")
        }
    }
}
