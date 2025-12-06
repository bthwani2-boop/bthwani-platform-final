#!/usr/bin/env pwsh
<#
    repo-orchestrator.ps1
    Unified orchestration engine for AI dev agents (Cursor, etc.) on large monorepos and real-world projects.

    ======================================================
    PURPOSE (WHAT THIS SCRIPT IS AND WHAT IT IS NOT)
    ======================================================

    - This script is the **single, authoritative gateway** for any
      repo-wide / structural / potentially risky operation driven by
      an AI dev agent (or by humans using the agent).

    - It is **generic**: it does not hard-code any specific product
      or platform. Every project adapts it via JSON config files
      under `config/`, not by editing this script.

    - It is designed under the governance principles from `AI agent.json`:
      1) No unrealistic autopilot expectations
      2) Performance & latency control
      3) Fresh, live repo state (no stale context)
      4) Awareness of real repo structure
      5) Safe terminal / execution patterns
      6) Git & SSoT drift protection
      7) Misconfiguration detection
      8) Indexing & workspace boundaries
      9) Code quality & consistency support
      10) Numeric / version accuracy support
      11) Security & privacy guardrails
      12) Chat/workflow discipline support
      13) Documentation & SSoT drift mitigation
      14) Pre-flight / in-flight / post-flight checklists
      15) Fundamental LLM limits and error containment  

    - The AI agent must be treated as a **mid-level developer under
      supervision**, never as an autopilot that can safely own
      end-to-end change without human review.

    ======================================================
    CORE CONTRACT
    ======================================================

    1) Live Repo Only
       - Every run builds a **fresh snapshot** from the real filesystem
         + git state at execution time.
       - Old reports/plans are **historical artifacts only**, never
         treated as SSoT.

    2) Two-phase model for every structural task
       - Mode=analyze → read-only, generates:
           * reports (JSON / text / markdown)
           * snapshots
           * optional plans (JSON) to be reviewed by humans
       - Mode=apply   → executes a specific plan, **only** after:
           * drift checks (branch, commit, key directory stats)
           * SSoT & protected paths checks
           * optional DryRun simulation

    3) Safety & SSoT protection
       - Certain paths are **protected** by default (e.g. `.git`,
         SSoT index, repo structure spec, security/). They cannot be
         moved, deleted, or overwritten by apply operations.
       - Additional protected paths can be declared in:
           `config/orchestrator.global.json`

    4) Non-destructive by default
       - This script:
         * NEVER runs `git commit`, `git push`, `git reset --hard`,
           DB migrations, or mass deletes.
         * Only performs **file/directory moves or creations** under
           Mode=apply and with explicit plans.
       - Even those are guarded by:
         * drift checks
         * SSoT protection
         * DryRun simulation
         * human review of plans

    ======================================================
    CONFIGURATION OVERVIEW
    ======================================================

    The script looks for an optional global config:

        config/orchestrator.global.json

    Example (not required, but recommended):

        {
          "version": 1,
          "keyDirs": [
            "apps", "web", "frontend", "backend", "services",
            "src", "packages", "libs",
            "contracts", "design-system", "ui",
            "runtime", "TRACEABILITY", "traces",
            "dashboards", "registry", "artifacts",
            "reports", "scripts", "config", "docs",
            "security", "infra", "tools", "legacy"
          ],
          "protected": {
            "paths": [
              ".git",
              "artifacts/final-build",
              "immutable",
              "security",
              "secrets",
              "config/STRUCT_REPO_TREE_TARGET.json",
              "registry/SSOT_INDEX.json"
            ]
          },
          "tree": {
            "structPath": "config/STRUCT_REPO_TREE_TARGET.json"
          },
          "ssot": {
            "canonicalFiles": [
              "contracts/api/openapi.yaml",
              "contracts/db/schema.sql",
              "contracts/events/events.yaml",
              "docs/ARCHITECTURE.md",
              "registry/SSOT_INDEX.json"
            ]
          }
        }

    If this config is missing or partial, the script falls back to
    safe, generic defaults.

    ======================================================
    HOW AGENTS MUST USE THIS
    ======================================================

    - AI dev agents (Cursor, etc.) are **not allowed** to:
        * Run arbitrary shell or git commands directly
        * Create/move/delete files at repo scale directly
        * Run Mode=apply from this script
      They may only:
        * Call this script in Mode=analyze
        * Read produced reports/plans
        * Suggest next steps to humans

    - Humans may:
        * Run Mode=analyze for diagnostics, snapshots, and plans
        * Review reports/plans
        * Run Mode=apply carefully (often with -DryRun first)

    This script is meant to be **stable and reused** across repos.
    Project-specific behavior is controlled by JSON configs and by
    how you interpret the reports/plans, not by editing the script.
#>

[CmdletBinding(SupportsShouldProcess)]
param(
    # Logical task to run (case-insensitive)
    [Parameter(Mandatory = $true)]
    [ValidateNotNullOrEmpty()]
    [string]$Task,

    # Mode:
    # - analyze → read-only (reports, snapshots, plans)
    # - apply   → guarded execution of a precomputed plan
    [Parameter(Mandatory = $true)]
    [ValidateSet("analyze", "apply")]
    [string]$Mode,

    # Optional config path (e.g. task-specific config or alternate tree definition)
    [Parameter(Mandatory = $false)]
    [string]$ConfigPath,

    # Optional plan path (required for Task=apply-plan)
    [Parameter(Mandatory = $false)]
    [string]$PlanPath,

    # In Mode=apply, DryRun simulates changes without touching the filesystem
    [Parameter(Mandatory = $false)]
    [switch]$DryRun,

    # Reserved for future: enabling safe, explicit git commit helpers (human only)
    [Parameter(Mandatory = $false)]
    [switch]$AllowGitCommit
)

# ======================================================
# Logging utilities
# ======================================================

function Write-Info {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Message
    )
    Write-Host "[INFO ] $Message" -ForegroundColor Cyan
}

function Write-Notice {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Message
    )
    Write-Host "[NOTE ] $Message" -ForegroundColor Yellow
}

function Write-Ok {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Message
    )
    Write-Host "[ OK  ] $Message" -ForegroundColor Green
}

function Write-Warn {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Message
    )
    Write-Host "[WARN ] $Message" -ForegroundColor DarkYellow
}

function Write-Fatal {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Message,
        [int]$ExitCode = 1
    )
    Write-Error "[FATAL] $Message"
    try { Stop-Transcript | Out-Null } catch { }
    exit $ExitCode
}

function Save-Json {
    param(
        [Parameter(Mandatory = $true)]
        [object]$Data,
        [Parameter(Mandatory = $true)]
        [string]$Path
    )

    $json = $Data | ConvertTo-Json -Depth 20
    $dir  = Split-Path -Parent $Path
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
    $json | Out-File -FilePath $Path -Encoding UTF8
    return $Path
}

# ======================================================
# Repo context, config, and registry directories
# ======================================================

# Assume script lives at: <repoRoot>/scripts/repo-orchestrator.ps1
$ScriptDir  = Split-Path -Parent $PSCommandPath
$RepoRoot   = (Resolve-Path (Join-Path $ScriptDir "..")).Path
$ConfigRoot = Join-Path $RepoRoot "config"

$RegistryRoot = Join-Path $RepoRoot "registry"
$SessionDir   = Join-Path $RegistryRoot "orchestrator-sessions"
$ReportsDir   = Join-Path $RegistryRoot "orchestrator-reports"
$PlansDir     = Join-Path $RegistryRoot "orchestrator-plans"
$LogsDir      = Join-Path $RegistryRoot "orchestrator-logs"

$dirsToEnsure = @($RegistryRoot, $SessionDir, $ReportsDir, $PlansDir, $LogsDir)
foreach ($d in $dirsToEnsure) {
    if (-not (Test-Path $d)) {
        New-Item -ItemType Directory -Path $d -Force | Out-Null
    }
}

# ------------------------------------------------------
# Orchestrator global config loader
# ------------------------------------------------------

function Load-OrchestratorConfig {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$ConfigRoot
    )

    $defaultConfigPath = Join-Path $ConfigRoot "orchestrator.global.json"
    $raw = $null

    if (Test-Path $defaultConfigPath) {
        try {
            $rawJson = Get-Content $defaultConfigPath -Raw -ErrorAction Stop
            $raw     = $rawJson | ConvertFrom-Json -ErrorAction Stop
            Write-Info "Loaded orchestrator.global.json from '$defaultConfigPath'."
        } catch {
            Write-Warn "Failed to parse orchestrator.global.json. Using safe defaults. Error: $_"
            $raw = $null
        }
    } else {
        Write-Notice "No orchestrator.global.json found. Using generic defaults."
    }

    # Default key directories for snapshots (generic mono-repo)
    $defaultKeyDirs = @(
        "apps",
        "web",
        "frontend",
        "backend",
        "services",
        "src",
        "packages",
        "libs",
        "contracts",
        "design-system",
        "ui",
        "runtime",
        "TRACEABILITY",
        "traces",
        "dashboards",
        "registry",
        "artifacts",
        "reports",
        "scripts",
        "config",
        "docs",
        "security",
        "infra",
        "tools",
        "legacy",
        ".github",
        ".vscode",
        ".cursor"
    )

    # Merge custom keyDirs if provided
    $keyDirs = $defaultKeyDirs
    if ($raw -and $raw.keyDirs) {
        $keyDirs = @($raw.keyDirs)
    }

    # Default protected paths (relative to repo root)
    $defaultProtectedRel = @(
        ".git",
        "artifacts/final-build",
        "immutable",
        "security",
        "secrets",
        "config/STRUCT_REPO_TREE_TARGET.json",
        "registry/SSOT_INDEX.json"
    )

    $protectedRel = $defaultProtectedRel
    if ($raw -and $raw.protected -and $raw.protected.paths) {
        $protectedRel = $protectedRel + @($raw.protected.paths)
    }

    $protectedFull = @()
    foreach ($rel in $protectedRel | Select-Object -Unique) {
        if ([string]::IsNullOrWhiteSpace($rel)) { continue }
        $protectedFull += (Join-Path $RepoRoot $rel)
    }

    # Tree structure path
    $treeStructPath = Join-Path $ConfigRoot "STRUCT_REPO_TREE_TARGET.json"
    if ($raw -and $raw.tree -and $raw.tree.structPath) {
        $candidate = $raw.tree.structPath
        if ([System.IO.Path]::IsPathRooted($candidate)) {
            $treeStructPath = $candidate
        } else {
            $treeStructPath = Join-Path $RepoRoot $candidate
        }
    }

    # Canonical SSoT files
    $canonicalSSoT = @()
    if ($raw -and $raw.ssot -and $raw.ssot.canonicalFiles) {
        foreach ($rel in $raw.ssot.canonicalFiles) {
            if ([string]::IsNullOrWhiteSpace($rel)) { continue }
            $canonicalSSoT += (Join-Path $RepoRoot $rel)
        }
    }

    return [PSCustomObject]@{
        configRoot         = $ConfigRoot
        configPath         = $defaultConfigPath
        raw                = $raw
        keyDirs            = $keyDirs
        protectedPaths     = ($protectedFull | Select-Object -Unique)
        treeStructPath     = $treeStructPath
        canonicalSSoTFiles = ($canonicalSSoT | Select-Object -Unique)
    }
}

$OrchestratorConfig = Load-OrchestratorConfig -RepoRoot $RepoRoot -ConfigRoot $ConfigRoot

# ------------------------------------------------------
# Session + transcript
# ------------------------------------------------------

$Timestamp     = Get-Date -Format "yyyyMMdd-HHmmss"
$SessionSuffix = [Guid]::NewGuid().ToString("N").Substring(0, 8)
$SessionId     = "orchestrator-$($Timestamp)-$($SessionSuffix)"
$LogPath       = Join-Path $LogsDir "$SessionId.log"

try {
    Start-Transcript -Path $LogPath -Append | Out-Null
} catch {
    Write-Warn "Failed to start transcript logging: $_"
}

Write-Info "Orchestrator starting. Task='$Task', Mode='$Mode', RepoRoot='$RepoRoot'"
Write-Notice "Live Repo Only + analyze/apply model. Mode=apply is guarded. No destructive Git/DB operations."

# Minimal session metadata (extended later with snapshot)
$SessionMeta = [PSCustomObject]@{
    sessionId  = $SessionId
    startedAt  = (Get-Date).ToString("o")
    task       = $Task
    mode       = $Mode
    repoRoot   = $RepoRoot
    configRoot = $ConfigRoot
    configPath = $OrchestratorConfig.configPath
    git        = $null
    snapshot   = $null
}



$SessionMetaPath = Join-Path $SessionDir ("session-$SessionId.json")
Save-Json -Data $SessionMeta -Path $SessionMetaPath | Out-Null

# ======================================================
# Git & snapshot utilities
# ======================================================

function Get-RepoGitInfo {
    param(
        [string]$RepoRoot
    )

    if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
        Write-Warn "git not found on PATH. Git-based info will be null."
        return $null
    }

    try {
        Push-Location $RepoRoot | Out-Null

        $branch      = (git branch --show-current 2>$null)
        $commit      = (git rev-parse HEAD 2>$null)
        $statusShort = (git status --short 2>$null)

        Pop-Location | Out-Null

        return [PSCustomObject]@{
            branch = $branch
            commit = $commit
            status = $statusShort
        }
    } catch {
        Write-Warn "Failed to get git info: $_"
        try { Pop-Location | Out-Null } catch { }
        return $null
    }
}

function Get-RepoSnapshot {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [psobject]$OrchestratorConfig
    )

    $gitInfo = Get-RepoGitInfo -RepoRoot $RepoRoot

    $dirStats = @{}

    foreach ($dir in $OrchestratorConfig.keyDirs) {
        if ([string]::IsNullOrWhiteSpace($dir)) { continue }

        $path = Join-Path $RepoRoot $dir
        if (Test-Path $path) {
            # Skip huge/irrelevant dirs for performance
            if ($dir -in @("node_modules", "dist", "build", "coverage")) {
                $dirStats[$dir] = [PSCustomObject]@{
                    exists    = $true
                    fileCount = $null
                    sizeBytes = $null
                    sampled   = $false
                }
                continue
            }

            $files     = Get-ChildItem -Path $path -Recurse -File -ErrorAction SilentlyContinue
            $fileCount = ($files | Measure-Object).Count
            $sizeBytes = ($files | Measure-Object -Property Length -Sum).Sum
            $dirStats[$dir] = [PSCustomObject]@{
                exists    = $true
                fileCount = $fileCount
                sizeBytes = $sizeBytes
                sampled   = $true
            }
        } else {
            $dirStats[$dir] = [PSCustomObject]@{
                exists    = $false
                fileCount = 0
                sizeBytes = 0
                sampled   = $false
            }
        }
    }

    $snapshot = [PSCustomObject]@{
        snapshotId = [Guid]::NewGuid().ToString("N")
        timestamp  = (Get-Date).ToString("o")
        repoRoot   = $RepoRoot
        git        = $gitInfo
        keyDirs    = $dirStats
    }

    return $snapshot
}

# ======================================================
# SSoT & protected paths
# ======================================================

function Get-ProtectedPaths {
    param(
        [psobject]$OrchestratorConfig
    )
    return $OrchestratorConfig.protectedPaths
}

function Is-PathProtected {
    param(
        [Parameter(Mandatory = $true)]
        [string]$FullPath,
        [Parameter(Mandatory = $true)]
        [string[]]$ProtectedRoots
    )

    foreach ($root in $ProtectedRoots) {
        if ($FullPath.StartsWith($root, [System.StringComparison]::OrdinalIgnoreCase)) {
            return $true
        }
    }
    return $false
}

# ======================================================
# Expected tree (STRUCT_REPO_TREE_TARGET or generic)
# ======================================================

function Get-ExpectedTreeDefinition {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $false)]
        [string]$ConfigPath,
        [Parameter(Mandatory = $true)]
        [psobject]$OrchestratorConfig
    )

    $structPath = $null

    if ($ConfigPath) {
        $structPath = $ConfigPath
    } else {
        $defaultStruct = $OrchestratorConfig.treeStructPath
        if ($defaultStruct -and (Test-Path $defaultStruct)) {
            $structPath = $defaultStruct
        }
    }

    if ($structPath -and (Test-Path $structPath)) {
        Write-Info "Using STRUCT_REPO_TREE_TARGET from '$structPath'."
        try {
            $json     = Get-Content $structPath -Raw -ErrorAction Stop
            $expected = $json | ConvertFrom-Json -ErrorAction Stop
            return ,@($expected, $structPath)
        } catch {
            Write-Warn "Failed to parse '$structPath' as JSON. Falling back to built-in generic tree. Error: $_"
        }
    }

    # Fallback generic tree for any platform (frontend + backend + docs + infra)
    $fallback = [PSCustomObject]@{
        expectedPaths = @(
            # Applications / frontends
            "apps",
            "apps/web",
            "apps/mobile",
            "apps/desktop",

            # Web / frontend
            "web",
            "frontend",

            # Backend / services
            "backend",
            "services",

            # Shared libs and design system
            "src",
            "packages",
            "libs",
            "libs/design-system",
            "libs/ui",

            # Contracts and SSoT
            "contracts",
            "contracts/api",
            "contracts/api/openapi.yaml",
            "contracts/db",
            "contracts/events",
            "contracts/ui",
            "contracts/runtime",

            # Runtime & observability
            "runtime",
            "TRACEABILITY",
            "traces",
            "dashboards",

            # Registry / metadata
            "registry",
            "registry/master-ops",
            "registry/SSOT_INDEX.json",

            # Build outputs, reports, artifacts
            "artifacts",
            "reports",

            # Docs + infra + tooling
            "scripts",
            "config",
            "docs",
            "security",
            "infra",
            "tools",
            "legacy"
        )
    }

    Write-Info "Using built-in generic expected tree definition (no valid STRUCT_REPO_TREE_TARGET found)."
    return ,@($fallback, $null)
}

# ======================================================
# Plan & drift helpers
# ======================================================

function New-PlanPath {
    param(
        [Parameter(Mandatory = $true)]
        [string]$PlansDir,
        [Parameter(Mandatory = $true)]
        [string]$Task
    )

    $ts   = Get-Date -Format "yyyyMMdd-HHmmss"
    $id   = [Guid]::NewGuid().ToString("N").Substring(0, 8)
    $name = "plan-$($Task)-$($ts)-$($id).json"
    return (Join-Path $PlansDir $name)
}

function Compare-SnapshotsForDrift {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$PlanSnapshot,
        [Parameter(Mandatory = $true)]
        [psobject]$LiveSnapshot
    )

    $drift = [PSCustomObject]@{
        branchMismatch   = $false
        commitMismatch   = $false
        keyDirMismatches = @()
    }

    if ($PlanSnapshot.git -and $LiveSnapshot.git) {
        if ($PlanSnapshot.git.branch -ne $LiveSnapshot.git.branch) {
            $drift.branchMismatch = $true
        }
        if ($PlanSnapshot.git.commit -ne $LiveSnapshot.git.commit) {
            $drift.commitMismatch = $true
        }
    }

    foreach ($entry in $PlanSnapshot.keyDirs.PSObject.Properties) {
        $dirName  = $entry.Name
        $planInfo = $entry.Value
        $liveInfo = $LiveSnapshot.keyDirs.$dirName

        if ($null -eq $liveInfo) { continue }

        if ($planInfo.exists -ne $liveInfo.exists -or
            $planInfo.fileCount -ne $liveInfo.fileCount) {

            $drift.keyDirMismatches += [PSCustomObject]@{
                dir        = $dirName
                planExists = $planInfo.exists
                liveExists = $liveInfo.exists
                planCount  = $planInfo.fileCount
                liveCount  = $liveInfo.fileCount
            }
        }
    }

    return $drift
}

# ======================================================
# Tasks: diagnostics / snapshot / tree / config
# ======================================================

function Invoke-TaskSelfTest {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [psobject]$Snapshot,
        [Parameter(Mandatory = $true)]
        [psobject]$OrchestratorConfig
    )

    Write-Host "=== Orchestrator self-test (analyze-only) ===" -ForegroundColor Yellow
    Write-Host "Repo root : $RepoRoot"

    if ($Snapshot.git) {
        Write-Host ("Branch    : {0}" -f $Snapshot.git.branch)
        Write-Host ("Commit    : {0}" -f $Snapshot.git.commit)
        if ([string]::IsNullOrWhiteSpace($Snapshot.git.status)) {
            Write-Ok "Git state : clean"
        } else {
            Write-Notice "Git state : has uncommitted changes"
        }
    } else {
        Write-Warn "No git information available (.git missing or git not installed)."
    }

    Write-Host ""
    Write-Host "Key directories snapshot:" -ForegroundColor Yellow
    foreach ($entry in $Snapshot.keyDirs.GetEnumerator() | Sort-Object Name) {
        $name = $entry.Key
        $info = $entry.Value
        if ($info.exists) {
            $fc = if ($info.fileCount -ne $null) { $info.fileCount } else { "n/a" }
            Write-Ok ("{0} (files: {1})" -f $name, $fc)
        } else {
            Write-Host ("[MISS] {0} (missing)" -f $name) -ForegroundColor Red
        }
    }

    Write-Host ""
    Write-Host "Protected paths (SSoT / critical):" -ForegroundColor Yellow
    foreach ($p in $OrchestratorConfig.protectedPaths) {
        $exists = Test-Path $p
        $tag    = if ($exists) { "exists" } else { "missing" }
        Write-Host (" - {0} [{1}]" -f ($p.Replace($RepoRoot, "").TrimStart('\','/')), $tag)
    }

    Write-Host ""
    Write-Info "Self-test completed. No changes were made."
}

function Invoke-TaskShowConfig {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$OrchestratorConfig,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir
    )

    $report = [PSCustomObject]@{
        type      = "show-config"
        mode      = "analyze"
        timestamp = (Get-Date).ToString("o")
        config    = @{
            configRoot         = $OrchestratorConfig.configRoot
            configPath         = $OrchestratorConfig.configPath
            keyDirs            = $OrchestratorConfig.keyDirs
            protectedPaths     = $OrchestratorConfig.protectedPaths
            treeStructPath     = $OrchestratorConfig.treeStructPath
            canonicalSSoTFiles = $OrchestratorConfig.canonicalSSoTFiles
        }
    }

    $reportPath = Join-Path $ReportsDir ("show-config-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".json")
    Save-Json -Data $report -Path $reportPath | Out-Null

    Write-Info "Orchestrator configuration snapshot written."
    Write-Host "Report saved to: $reportPath" -ForegroundColor Green
}

function Invoke-TaskValidateConfig {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$OrchestratorConfig,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir
    )

    $issues = New-Object System.Collections.Generic.List[object]

    if (-not (Test-Path $OrchestratorConfig.configRoot)) {
        $issues.Add([PSCustomObject]@{
            severity = "warning"
            message  = "Config root directory does not exist."
            path     = $OrchestratorConfig.configRoot
        })
    }

    if ($OrchestratorConfig.configPath -and -not (Test-Path $OrchestratorConfig.configPath)) {
        $issues.Add([PSCustomObject]@{
            severity = "info"
            message  = "No orchestrator.global.json found; defaults are in use."
            path     = $OrchestratorConfig.configPath
        })
    }

    if (-not $OrchestratorConfig.keyDirs -or $OrchestratorConfig.keyDirs.Count -eq 0) {
        $issues.Add([PSCustomObject]@{
            severity = "error"
            message  = "No keyDirs configured; snapshot visibility will be poor."
            path     = $OrchestratorConfig.configPath
        })
    }

    if (-not $OrchestratorConfig.treeStructPath) {
        $issues.Add([PSCustomObject]@{
            severity = "info"
            message  = "No STRUCT_REPO_TREE_TARGET path configured; generic fallback tree will be used."
            path     = $null
        })
    }

    $report = [PSCustomObject]@{
        type      = "validate-config"
        mode      = "analyze"
        timestamp = (Get-Date).ToString("o")
        config    = @{
            configRoot = $OrchestratorConfig.configRoot
            configPath = $OrchestratorConfig.configPath
        }
        issues = $issues
    }

    $reportPath = Join-Path $ReportsDir ("validate-config-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".json")
    Save-Json -Data $report -Path $reportPath | Out-Null

    Write-Info "Config validation completed."
    Write-Host "Report saved to: $reportPath" -ForegroundColor Green
}

function Invoke-TaskSnapshot {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$Snapshot,
        [Parameter(Mandatory = $true)]
        [string]$SessionDir
    )

    $path = Join-Path $SessionDir ("snapshot-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".json")
    Save-Json -Data $Snapshot -Path $path | Out-Null
    Write-Info "Live repo snapshot saved to: $path"
}

function Invoke-TaskCheckTree {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $false)]
        [string]$ConfigPath,
        [Parameter(Mandatory = $true)]
        [psobject]$Snapshot,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir,
        [Parameter(Mandatory = $true)]
        [psobject]$OrchestratorConfig
    )

    if ($Mode -eq "apply") {
        Write-Warn "Task=check-tree does not support Mode=apply. Use Mode=analyze for reports only."
        return
    }

    $tuple        = Get-ExpectedTreeDefinition -RepoRoot $RepoRoot -ConfigPath $ConfigPath -OrchestratorConfig $OrchestratorConfig
    $expectedDef  = $tuple[0]
    $structSource = $tuple[1]

    $expectedPaths = @()
    if ($expectedDef.PSObject.Properties.Name -contains "expectedPaths") {
        $expectedPaths = $expectedDef.expectedPaths
    } else {
        foreach ($prop in $expectedDef.PSObject.Properties) {
            if ($prop.Value -is [string]) {
                $expectedPaths += $prop.Value
            }
        }
    }

    $missingDirs  = New-Object System.Collections.Generic.List[string]
    $missingFiles = New-Object System.Collections.Generic.List[string]
    $present      = New-Object System.Collections.Generic.List[string]

    foreach ($relPath in $expectedPaths) {
        $fullPath = Join-Path $RepoRoot $relPath
        if (Test-Path $fullPath) {
            $present.Add($relPath)
        } else {
            if ($relPath -notmatch "\.[^\\/]+$") {
                $missingDirs.Add($relPath)
            } else {
                $missingFiles.Add($relPath)
            }
        }
    }

    $topLevelDirs = Get-ChildItem -Path $RepoRoot -Directory -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Name
    $expectedTop  = $expectedPaths |
        ForEach-Object { ($_ -split '[\\/]', 2)[0] } |
        Where-Object { $_ -and $_ -ne "." } |
        Select-Object -Unique

    $unexpectedTop = $topLevelDirs |
        Where-Object { $_ -notin $expectedTop -and $_ -notin @(".git", "node_modules") }

    $report = [PSCustomObject]@{
        type      = "check-tree"
        mode      = $Mode
        timestamp = (Get-Date).ToString("o")
        snapshot  = $Snapshot
        config    = @{
            structSource = $structSource
        }
        results = @{
            presentPaths           = $present
            missingDirectories     = $missingDirs
            missingFiles           = $missingFiles
            unexpectedTopLevelDirs = $unexpectedTop
        }
    }

    $reportPath = Join-Path $ReportsDir ("check-tree-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".json")
    Save-Json -Data $report -Path $reportPath | Out-Null

    Write-Info "Tree check (analyze) completed."
    Write-Host "Report saved to: $reportPath" -ForegroundColor Green
    Write-Notice "Use this report to design safe repo structure / re-org plans. No changes were made."
}

# ======================================================
# Task: detect-duplicates (analyze-only)
# ======================================================

function Invoke-TaskDetectDuplicates {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $true)]
        [psobject]$Snapshot,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir
    )

    if ($Mode -eq "apply") {
        Write-Warn "Task=detect-duplicates only supports Mode=analyze."
        return
    }

    Write-Info "Scanning for potential duplicate SSoT-like / spec-like files (Master_*, *openapi*.*, *swagger*.*, backups)."

    $patterns = @(
        "Master_*.csv",
        "Master_*.yaml",
        "Master_*.yml",
        "*openapi*.yaml",
        "*openapi*.yml",
        "*swagger*.json",
        "*swagger*.yaml",
        "*swagger*.yml",
        "*_copy*.*",
        "*backup*.*"
    )

    $ignoreDirs = @("node_modules", "dist", "build", "coverage", ".git", "artifacts")

    $candidates = @()

    foreach ($pat in $patterns) {
        $hits = Get-ChildItem -Path $RepoRoot -Recurse -File -Filter $pat -ErrorAction SilentlyContinue |
            Where-Object {
                $rel = $_.FullName.Replace($RepoRoot, "").TrimStart('\','/')
                $top = ($rel -split '[\\/]', 2)[0]
                $top -notin $ignoreDirs
            }

        foreach ($h in $hits) {
            $relPath  = $h.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            $normName = $h.Name.ToLowerInvariant()
            $candidates += [PSCustomObject]@{
                name      = $h.Name
                normName  = $normName
                fullPath  = $h.FullName
                relPath   = $relPath
                sizeBytes = $h.Length
                dir       = (Split-Path $relPath -Parent)
            }
        }
    }

    $groups = $candidates | Group-Object -Property normName | Where-Object { $_.Count -gt 1 }

    $duplicateGroups = @()
    foreach ($g in $groups) {
        $duplicateGroups += [PSCustomObject]@{
            fileName    = $g.Name
            occurrences = $g.Group
        }
    }

    $report = [PSCustomObject]@{
        type      = "detect-duplicates"
        mode      = $Mode
        timestamp = (Get-Date).ToString("o")
        snapshot  = $Snapshot
        results   = @{
            duplicateGroups = $duplicateGroups
        }
    }

    $reportPath = Join-Path $ReportsDir ("detect-duplicates-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".json")
    Save-Json -Data $report -Path $reportPath | Out-Null

    Write-Info "Duplicate detection (analyze) completed."
    Write-Host "Report saved to: $reportPath" -ForegroundColor Green
    Write-Notice "Review before deciding which copies move to legacy/ or are cleaned up manually."
}

# ======================================================
# Task: find-gaps (SSoT presence / drift skeleton)
# ======================================================

function Invoke-TaskFindGaps {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $true)]
        [psobject]$Snapshot,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir,
        [Parameter(Mandatory = $true)]
        [psobject]$OrchestratorConfig
    )

    if ($Mode -eq "apply") {
        Write-Warn "Task=find-gaps only supports Mode=analyze."
        return
    }

    Write-Info "Running SSoT presence / drift skeleton (contracts, docs, registry)."

    $gapResults = [PSCustomObject]@{
        notes = @(
            "This is a generic scaffold. It checks presence of common SSoT-like locations.",
            "Deeper parity checks (API vs backend vs frontend vs dashboards vs runtime) ",
            "should be implemented per-project using domain-specific scripts."
        )
        presence = @{}
    }

    # Start from canonical SSoT files if configured
    $pathsToCheck = @()

    foreach ($full in $OrchestratorConfig.canonicalSSoTFiles) {
        $rel = $full.Replace($RepoRoot, "").TrimStart('\','/')
        $pathsToCheck += $rel
    }

    # Add some common defaults if none provided
    if (-not $pathsToCheck -or $pathsToCheck.Count -eq 0) {
        $pathsToCheck = @(
            "contracts/api/openapi.yaml",
            "contracts/api/openapi.yml",
            "contracts/api/openapi.json",
            "contracts/db/schema.sql",
            "contracts/events/events.yaml",
            "contracts/ui",
            "docs/ARCHITECTURE.md",
            "docs/API_GUIDE.md",
            "registry/SSOT_INDEX.json"
        )
    }

    foreach ($rel in $pathsToCheck | Select-Object -Unique) {
        $full = Join-Path $RepoRoot $rel
        if (Test-Path $full) {
            $item = Get-Item $full -ErrorAction SilentlyContinue
            $gapResults.presence[$rel] = [PSCustomObject]@{
                exists    = $true
                isDir     = $item.PSIsContainer
                sizeBytes = (if ($item.PSIsContainer) { 0 } else { $item.Length })
                lastWrite = $item.LastWriteTimeUtc
            }
        } else {
            $gapResults.presence[$rel] = [PSCustomObject]@{
                exists    = $false
                isDir     = $null
                sizeBytes = 0
                lastWrite = $null
            }
        }
    }

    $report = [PSCustomObject]@{
        type      = "find-gaps"
        mode      = $Mode
        timestamp = (Get-Date).ToString("o")
        snapshot  = $Snapshot
        results   = $gapResults
    }

    $reportPath = Join-Path $ReportsDir ("find-gaps-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".json")
    Save-Json -Data $report -Path $reportPath | Out-Null

    Write-Info "Find-gaps (SSoT presence skeleton) completed."
    Write-Host "Report saved to: $reportPath" -ForegroundColor Green
    Write-Notice "Use it as a starting point for project-specific gap analysis between code and canonical specs/docs."
}

# ======================================================
# Task: orchestrator-health (analyze-only)
# ======================================================

function Invoke-TaskFindGaps {
    param(
        [string]$RepoRoot,
        [string]$Mode,
        [psobject]$Snapshot,
        [string]$ReportsDir,
        [psobject]$OrchestratorConfig
    )

    if ($Mode -eq "apply") {
        Write-Warn "Task=find-gaps only supports Mode=analyze."
        return
    }

    Write-Info "Running SSoT presence / drift skeleton (contracts, docs, registry)."

    try {
        $gapResults = [PSCustomObject]@{
            notes = @(
                "This is a generic scaffold. It checks presence of common SSoT-like locations.",
                "Deeper parity checks (API vs backend vs frontend vs dashboards vs runtime)",
                "should be implemented per-project using domain-specific scripts."
            )
            presence = @{}
        }

        # Start from canonical SSoT files if configured
        $pathsToCheck = @()

        if ($OrchestratorConfig -and $OrchestratorConfig.canonicalSSoTFiles -and $OrchestratorConfig.canonicalSSoTFiles.Count -gt 0) {
            foreach ($full in $OrchestratorConfig.canonicalSSoTFiles) {
                if (-not $full) { continue }
                $rel = $full.Replace($RepoRoot, "").TrimStart('\','/')
                $pathsToCheck += $rel
            }
        }

        # Add some common defaults if none provided
        if (-not $pathsToCheck -or $pathsToCheck.Count -eq 0) {
            $pathsToCheck = @(
                "contracts/api/openapi.yaml",
                "contracts/api/openapi.yml",
                "contracts/api/openapi.json",
                "contracts/db/schema.sql",
                "contracts/events/events.yaml",
                "contracts/ui",
                "docs/ARCHITECTURE.md",
                "docs/API_GUIDE.md",
                "registry/SSOT_INDEX.json"
            )
        }

        foreach ($rel in ($pathsToCheck | Select-Object -Unique)) {
            if (-not $rel) { continue }

            $full = Join-Path $RepoRoot $rel
            if (Test-Path $full) {
                $item = Get-Item $full -ErrorAction SilentlyContinue
                $isDir = $item.PSIsContainer
                $sizeBytes = 0
                if (-not $isDir) {
                    $sizeBytes = $item.Length
                }
                $lastWrite = $item.LastWriteTimeUtc

                $gapResults.presence[$rel] = [PSCustomObject]@{
                    exists    = $true
                    isDir     = $isDir
                    sizeBytes = $sizeBytes
                    lastWrite = $lastWrite
                }
            } else {
                $gapResults.presence[$rel] = [PSCustomObject]@{
                    exists    = $false
                    isDir     = $null
                    sizeBytes = 0
                    lastWrite = $null
                }
            }
        }

        $report = [PSCustomObject]@{
            type      = "find-gaps"
            mode      = $Mode
            timestamp = (Get-Date).ToString("o")
            snapshot  = $Snapshot
            results   = $gapResults
        }

        $reportPath = Join-Path $ReportsDir ("find-gaps-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".json")
        Save-Json -Data $report -Path $reportPath | Out-Null

        Write-Info "Find-gaps (SSoT presence skeleton) completed."
        Write-Host "Report saved to: $reportPath" -ForegroundColor Green
        Write-Notice "Use it as a starting point for project-specific gap analysis between code and canonical specs/docs."
    }
    catch {
        Write-Warn "find-gaps task encountered an internal error: $_"
        Write-Notice "find-gaps failed internally, but the orchestrator stayed safe. Check repo-orchestrator logs for details."
    }
}

# ======================================================
# Task: analyze-agent-failure (basic log-based diagnosis)
# ======================================================

function Invoke-TaskAnalyzeAgentFailure {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $false)]
        [string]$ConfigPath,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir
    )

    if ($Mode -ne "analyze") {
        Write-Warn "Task=analyze-agent-failure only supports Mode=analyze."
        return
    }

    if (-not $ConfigPath) {
        Write-Warn "ConfigPath not provided. Expecting a JSON file with { ""logPath"": ""..."" }."
        return
    }

    if (-not (Test-Path $ConfigPath)) {
        Write-Warn "ConfigPath '$ConfigPath' not found."
        return
    }

    try {
        $cfgJson = Get-Content $ConfigPath -Raw -ErrorAction Stop
        $cfg     = $cfgJson | ConvertFrom-Json -ErrorAction Stop
    } catch {
        Write-Warn "Failed to parse ConfigPath '$ConfigPath' as JSON: $_"
        return
    }

    $logPath = $cfg.logPath
    if (-not $logPath) {
        Write-Warn "Config does not contain 'logPath'. Nothing to analyze."
        return
    }

    if (-not (Test-Path $logPath)) {
        Write-Warn "Log file '$logPath' not found."
        return
    }

    Write-Info "Analyzing agent failure log at '$logPath'."

    $lines = Get-Content $logPath -ErrorAction SilentlyContinue

    # Simple heuristics to classify issues against governance areas
    $errorLines = $lines | Where-Object { $_ -match "error|exception|fatal|stack trace|timeout|context length|token limit|out of memory" }
    $categories = [PSCustomObject]@{
        performanceLatency = ($lines | Where-Object { $_ -match "timeout|took too long|latency|slow" })
        staleContext       = ($lines | Where-Object { $_ -match "file not found|ENOENT|stale|outdated|no such file or directory" })
        repoStructure      = ($lines | Where-Object { $_ -match "path.*not found|module not found|cannot resolve import" })
        terminalSafety     = ($lines | Where-Object { $_ -match "rm -rf|reset --hard|drop database|permission denied" })
        gitDrift           = ($lines | Where-Object { $_ -match "merge conflict|rebasing|diverged|non-fast-forward" })
    }

    $report = [PSCustomObject]@{
        type      = "analyze-agent-failure"
        mode      = $Mode
        timestamp = (Get-Date).ToString("o")
        repoRoot  = $RepoRoot
        config    = $cfg
        findings  = @{
            errorLinesSample = $errorLines | Select-Object -First 50
            totalLines       = $lines.Count
            errorLinesCount  = $errorLines.Count
            categorized      = $categories
        }
    }

    $reportPath = Join-Path $ReportsDir ("agent-failure-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".json")
    Save-Json -Data $report -Path $reportPath | Out-Null

    Write-Info "Agent failure analysis completed."
    Write-Host "Report saved to: $reportPath" -ForegroundColor Green
    Write-Notice "Use this report to map failures back to governance categories (performance, stale context, repo structure, etc.)."
}

# ======================================================
# Task: git-status-summary (analyze-only)
# ======================================================

function Invoke-TaskGitStatusSummary {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir
    )

    if ($Mode -ne "analyze") {
        Write-Warn "Task=git-status-summary only supports Mode=analyze."
        return
    }

    if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
        Write-Warn "git not available; cannot produce git-status-summary."
        return
    }

    try {
        Push-Location $RepoRoot | Out-Null
        $branch = (git branch --show-current 2>$null)
        $status = (git status --short 2>$null)
        Pop-Location | Out-Null
    } catch {
        Write-Warn "Failed to run git status: $_"
        try { Pop-Location | Out-Null } catch { }
        return
    }

    $report = [PSCustomObject]@{
        type      = "git-status-summary"
        mode      = $Mode
        timestamp = (Get-Date).ToString("o")
        repoRoot  = $RepoRoot
        branch    = $branch
        statusRaw = $status
    }

    $reportPath = Join-Path $ReportsDir ("git-status-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".json")
    Save-Json -Data $report -Path $reportPath | Out-Null

    Write-Info "Git status summary generated."
    Write-Host "Report saved to: $reportPath" -ForegroundColor Green
}

# ======================================================
# Tasks: plan-tree-cleanup / plan-bootstrap-structure / apply-plan
# ======================================================

function Invoke-TaskPlanTreeCleanup {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $true)]
        [psobject]$Snapshot,
        [Parameter(Mandatory = $true)]
        [string]$PlansDir,
        [Parameter(Mandatory = $true)]
        [psobject]$OrchestratorConfig
    )

    if ($Mode -eq "apply") {
        Write-Warn "Task=plan-tree-cleanup only supports Mode=analyze (creates plans)."
        return
    }

    Write-Info "Generating conservative tree-cleanup plan (no changes, just proposals)."

    $protectedRoots = Get-ProtectedPaths -OrchestratorConfig $OrchestratorConfig

    $topLevel   = Get-ChildItem -Path $RepoRoot -ErrorAction SilentlyContinue
    $operations = New-Object System.Collections.Generic.List[object]

    foreach ($item in $topLevel) {
        if ($item.Name -in @(".git", "node_modules", "legacy")) {
            continue
        }

        $full = $item.FullName
        if (Is-PathProtected -FullPath $full -ProtectedRoots $protectedRoots) {
            continue
        }

        # Heuristic: folders that look like noise/legacy
        if ($item.PSIsContainer -and $item.Name -in @("backups", "snapshots", "tmp", "experiments", "old", "archive", "archives")) {
            $relSource = $item.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            $targetRel = "legacy/$($item.Name)"

            $operations.Add([PSCustomObject]@{
                opId             = [Guid]::NewGuid().ToString("N")
                kind             = "move-path"
                sourceRel        = $relSource
                targetRel        = $targetRel
                reason           = "Top-level folder appears to be legacy/noise; propose moving under legacy/ to keep repo root clean."
                enabledByDefault = $false
            })
        }
    }

    $plan = [PSCustomObject]@{
        planId     = [Guid]::NewGuid().ToString("N")
        task       = "tree-cleanup"
        createdAt  = (Get-Date).ToString("o")
        snapshot   = $Snapshot
        operations = $operations
        notes      = @(
            "All operations are disabled by default (enabledByDefault=false).",
            "Review plan manually, flip enabledByDefault=true for safe operations,",
            "then run Task=apply-plan with Mode=apply and this PlanPath.",
            "Use git diff + tests to validate results."
        )
    }

    $planPath = New-PlanPath -PlansDir $PlansDir -Task "tree-cleanup"
    Save-Json -Data $plan -Path $planPath | Out-Null

    Write-Info "Tree-cleanup plan generated."
    Write-Host "Plan saved to: $planPath" -ForegroundColor Green
    Write-Notice "No changes were made. Edit the plan manually before any apply."
}

function Invoke-TaskPlanBootstrapStructure {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $true)]
        [psobject]$Snapshot,
        [Parameter(Mandatory = $true)]
        [string]$PlansDir,
        [Parameter(Mandatory = $true)]
        [psobject]$OrchestratorConfig
    )

    if ($Mode -eq "apply") {
        Write-Warn "Task=plan-bootstrap-structure only supports Mode=analyze (creates plans)."
        return
    }

    Write-Info "Generating bootstrap-structure plan for missing expected directories and core files."

    $tuple       = Get-ExpectedTreeDefinition -RepoRoot $RepoRoot -ConfigPath $null -OrchestratorConfig $OrchestratorConfig
    $expectedDef = $tuple[0]

    $expectedPaths = @()
    if ($expectedDef.PSObject.Properties.Name -contains "expectedPaths") {
        $expectedPaths = $expectedDef.expectedPaths
    } else {
        foreach ($prop in $expectedDef.PSObject.Properties) {
            if ($prop.Value -is [string]) {
                $expectedPaths += $prop.Value
            }
        }
    }

    $operations = New-Object System.Collections.Generic.List[object]

    foreach ($rel in $expectedPaths | Select-Object -Unique) {
        $fullPath = Join-Path $RepoRoot $rel
        if (Test-Path $fullPath) { continue }

        if ($rel -notmatch "\.[^\\/]+$") {
            # Directory
            $operations.Add([PSCustomObject]@{
                opId             = [Guid]::NewGuid().ToString("N")
                kind             = "create-directory"
                targetRel        = $rel
                reason           = "Expected directory from repo structure spec; propose creating it."
                enabledByDefault = $true
            })
        } else {
            # File – create a placeholder only
            $operations.Add([PSCustomObject]@{
                opId             = [Guid]::NewGuid().ToString("N")
                kind             = "create-placeholder-file"
                targetRel        = $rel
                reason           = "Important SSoT/spec file missing; propose creating a minimal placeholder."
                enabledByDefault = $false
                content          = "# Placeholder for $rel`n# TODO: Fill with real spec/content."
            })
        }
    }

    $plan = [PSCustomObject]@{
        planId     = [Guid]::NewGuid().ToString("N")
        task       = "bootstrap-structure"
        createdAt  = (Get-Date).ToString("o")
        snapshot   = $Snapshot
        operations = $operations
        notes      = @(
            "Directory creation operations are enabledByDefault=true (generally safe).",
            "Placeholder file creation is disabled by default; enable only when you want to scaffold.",
            "After applying, let the agent/human fill real content."
        )
    }

    $planPath = New-PlanPath -PlansDir $PlansDir -Task "bootstrap-structure"
    Save-Json -Data $plan -Path $planPath | Out-Null

    Write-Info "Bootstrap structure plan generated."
    Write-Host "Plan saved to: $planPath" -ForegroundColor Green
}

function Invoke-TaskApplyPlan {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $true)]
        [string]$PlanPath,
        [Parameter(Mandatory = $true)]
        [psobject]$LiveSnapshot,
        [Parameter(Mandatory = $true)]
        [bool]$DryRunFlag,
        [Parameter(Mandatory = $true)]
        [psobject]$OrchestratorConfig
    )

    if ($Mode -ne "apply") {
        Write-Warn "Task=apply-plan requires Mode=apply."
        return
    }

    if (-not $PlanPath) {
        Write-Fatal "Task=apply-plan requires -PlanPath pointing to a plan JSON file."
    }

    if (-not (Test-Path $PlanPath)) {
        Write-Fatal "Plan file '$PlanPath' not found."
    }

    Write-Info "Loading plan from: $PlanPath"
    try {
        $planJson = Get-Content $PlanPath -Raw -ErrorAction Stop
        $plan     = $planJson | ConvertFrom-Json -ErrorAction Stop
    } catch {
        Write-Fatal "Failed to parse plan JSON from '$PlanPath': $_"
    }

    if (-not $plan.snapshot) {
        Write-Fatal "Plan file does not contain an embedded snapshot. Cannot perform drift check."
    }

    Write-Info "Performing drift checks between plan snapshot and current live snapshot..."
    $drift = Compare-SnapshotsForDrift -PlanSnapshot $plan.snapshot -LiveSnapshot $LiveSnapshot

    $hasDrift = $false
    if ($drift.branchMismatch -or $drift.commitMismatch -or $drift.keyDirMismatches.Count -gt 0) {
        $hasDrift = $true
    }

    if ($hasDrift) {
        Write-Warn "Drift detected between plan snapshot and current repo state."
        if ($drift.branchMismatch) {
            Write-Warn (" - Branch mismatch: plan='{0}', live='{1}'" -f $plan.snapshot.git.branch, $LiveSnapshot.git.branch)
        }
        if ($drift.commitMismatch) {
            Write-Warn (" - Commit mismatch: plan='{0}', live='{1}'" -f $plan.snapshot.git.commit, $LiveSnapshot.git.commit)
        }
        if ($drift.keyDirMismatches.Count -gt 0) {
            Write-Warn (" - Key dir mismatches count: {0}" -f $drift.keyDirMismatches.Count)
        }
        Write-Fatal "Plan is outdated. Re-run analyze to generate a fresh plan."
    }

    $protectedRoots = Get-ProtectedPaths -OrchestratorConfig $OrchestratorConfig
    $ops            = $plan.operations

    if (-not $ops -or $ops.Count -eq 0) {
        Write-Warn "Plan contains no operations. Nothing to apply."
        return
    }

    Write-Info ("Applying plan '{0}' (operations count: {1})" -f $plan.planId, $ops.Count)
    if ($DryRunFlag) {
        Write-Notice "DryRun ON → simulating actions only."
    }

    $skippedProtected = 0
    $skippedMissing   = 0
    $performed        = 0
    $skippedDisabled  = 0
    $skippedUnknown   = 0

    foreach ($op in $ops) {
        $enabled = $op.enabledByDefault
        if (-not $enabled) {
            $skippedDisabled++
            Write-Notice ("[SKIP] opId={0} kind={1} (enabledByDefault=false)" -f $op.opId, $op.kind)
            continue
        }

        $kind = $op.kind

        switch ($kind) {
                     "move-path" {
                $sourceRel = $op.sourceRel
                $targetRel = $op.targetRel

                if (-not $sourceRel -or -not $targetRel) {
                    Write-Warn ("[SKIP] opId={0} missing sourceRel/targetRel" -f $op.opId)
                    continue
                }

                $sourceFull = Join-Path $RepoRoot $sourceRel
                $targetFull = Join-Path $RepoRoot $targetRel

                if (-not (Test-Path $sourceFull)) {
                    Write-Warn ("[SKIP] opId={0} source '{1}' no longer exists." -f $op.opId, $sourceRel)
                    $skippedMissing++
                    continue
                }

                # حماية المسارات الحرجة
                if ((Is-PathProtected -FullPath $sourceFull -ProtectedRoots $protectedRoots) -or
                    (Is-PathProtected -FullPath $targetFull -ProtectedRoots $protectedRoots)) {

                    Write-Warn ("[SKIP] opId={0} touches protected path (source='{1}', target='{2}')" -f $op.opId, $sourceRel, $targetRel)
                    $skippedProtected++
                    continue
                }

                $targetDir = Split-Path -Parent $targetFull
                if (-not (Test-Path $targetDir)) {
                    if ($DryRunFlag) {
                        Write-Notice ("[DRY] Would create directory '{0}'" -f $targetDir)
                    } else {
                        New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
                    }
                }

                if ($DryRunFlag) {
                    Write-Ok ("[DRY] Would move '{0}' → '{1}' (opId={2}, kind={3})" -f $sourceRel, $targetRel, $op.opId, $op.kind)
                } else {
                    if ($PSCmdlet.ShouldProcess($sourceFull, "Move to '$targetFull' (opId=$($op.opId), kind=$($op.kind))")) {
                        Move-Item -LiteralPath $sourceFull -Destination $targetFull -Force
                        Write-Ok ("[APPLY] Moved '{0}' → '{1}' (opId={2}, kind={3})" -f $sourceRel, $targetRel, $op.opId, $op.kind)
                        $performed++
                    }
                }
            }
   
            default {
                $skippedUnknown++
                Write-Warn ("[SKIP] opId={0} has unknown kind='{1}'" -f $op.opId, $op.kind)
            }
        }
    }

    Write-Info ("Plan apply summary: performed={0}, skippedMissing={1}, skippedProtected={2}, skippedDisabled={3}, skippedUnknown={4}" -f $performed, $skippedMissing, $skippedProtected, $skippedDisabled, $skippedUnknown)
    Write-Notice "Review git diff + run tests before any commit."
}

# ======================================================
# Task: not implemented (safe default)
# ======================================================

function Invoke-TaskNotImplemented {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Task
    )
    Write-Warn "Task '$Task' is not implemented yet. The orchestrator executed safely with no repo changes."
    Write-Notice "Extend repo-orchestrator.ps1 with additional tasks using the same Live Repo Only + analyze/apply + SSoT guardrails."
}

# ======================================================
# MAIN EXECUTION (Live Repo Only)
# ======================================================

try {
    if (-not (Test-Path (Join-Path $RepoRoot ".git"))) {
        Write-Warn "No .git directory detected at repo root. Git-based drift tracking will be limited."
    }

    # Always take a fresh snapshot for every run
    $snapshot = Get-RepoSnapshot -RepoRoot $RepoRoot -OrchestratorConfig $OrchestratorConfig

    # Update session meta with snapshot/git (safe for PSCustomObject)
    if ($SessionMeta.PSObject.Properties.Name -contains 'git') {
        $SessionMeta.git = $snapshot.git
    } else {
        $SessionMeta | Add-Member -NotePropertyName 'git' -NotePropertyValue $snapshot.git
    }

    if ($SessionMeta.PSObject.Properties.Name -contains 'snapshot') {
        $SessionMeta.snapshot = @{
            snapshotId = $snapshot.snapshotId
            timestamp  = $snapshot.timestamp
        }
    } else {
        $SessionMeta | Add-Member -NotePropertyName 'snapshot' -NotePropertyValue @{
            snapshotId = $snapshot.snapshotId
            timestamp  = $snapshot.timestamp
        }
    }

    Save-Json -Data $SessionMeta -Path $SessionMetaPath | Out-Null

    switch ($Task.ToLowerInvariant()) {
        "self-test" {
            # Always analyze-only
            Invoke-TaskSelfTest -RepoRoot $RepoRoot -Snapshot $snapshot -OrchestratorConfig $OrchestratorConfig
        }
        "show-config" {
            Invoke-TaskShowConfig -OrchestratorConfig $OrchestratorConfig -ReportsDir $ReportsDir
        }
        "validate-config" {
            Invoke-TaskValidateConfig -OrchestratorConfig $OrchestratorConfig -ReportsDir $ReportsDir
        }
        "snapshot" {
            Invoke-TaskSnapshot -Snapshot $snapshot -SessionDir $SessionDir
        }
        "check-tree" {
            Invoke-TaskCheckTree -RepoRoot $RepoRoot -Mode $Mode -ConfigPath $ConfigPath -Snapshot $snapshot -ReportsDir $ReportsDir -OrchestratorConfig $OrchestratorConfig
        }
        "detect-duplicates" {
            Invoke-TaskDetectDuplicates -RepoRoot $RepoRoot -Mode $Mode -Snapshot $snapshot -ReportsDir $ReportsDir
        }
        "find-gaps" {
            Invoke-TaskFindGaps -RepoRoot $RepoRoot -Mode $Mode -Snapshot $snapshot -ReportsDir $ReportsDir -OrchestratorConfig $OrchestratorConfig
        }
        "orchestrator-health" {
            Invoke-TaskOrchestratorHealth -RepoRoot $RepoRoot -Mode $Mode -RegistryRoot $RegistryRoot -OrchestratorConfig $OrchestratorConfig -ReportsDir $ReportsDir
        }
        "analyze-agent-failure" {
            Invoke-TaskAnalyzeAgentFailure -RepoRoot $RepoRoot -Mode $Mode -ConfigPath $ConfigPath -ReportsDir $ReportsDir
        }
        "git-status-summary" {
            Invoke-TaskGitStatusSummary -RepoRoot $RepoRoot -Mode $Mode -ReportsDir $ReportsDir
        }
        "plan-tree-cleanup" {
            Invoke-TaskPlanTreeCleanup -RepoRoot $RepoRoot -Mode $Mode -Snapshot $snapshot -PlansDir $PlansDir -OrchestratorConfig $OrchestratorConfig
        }
        "plan-bootstrap-structure" {
            Invoke-TaskPlanBootstrapStructure -RepoRoot $RepoRoot -Mode $Mode -Snapshot $snapshot -PlansDir $PlansDir -OrchestratorConfig $OrchestratorConfig
        }
        "apply-plan" {
            $dry = [bool]$DryRun
            Invoke-TaskApplyPlan -RepoRoot $RepoRoot -Mode $Mode -PlanPath $PlanPath -LiveSnapshot $snapshot -DryRunFlag $dry -OrchestratorConfig $OrchestratorConfig
        }
        default {
            Invoke-TaskNotImplemented -Task $Task
        }
    }

    Write-Info "Orchestrator completed. No destructive Git commands were executed."
}
catch {
    Write-Fatal "Unexpected orchestrator error: $_"
}
finally {
    try { Stop-Transcript | Out-Null } catch { }
}
