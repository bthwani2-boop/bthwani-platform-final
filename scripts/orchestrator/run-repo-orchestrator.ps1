param(
    [string]$Task = "self-test",
    [ValidateSet("analyze","apply")]
    [string]$Mode = "analyze",
    [string]$ConfigPath,
    [string]$PlanPath,
    [switch]$DryRun
)

# اكتشاف جذر الريبو من مكان ملف التشغيل نفسه
$ScriptDir = Split-Path -Parent $PSCommandPath
$RepoRoot  = (Resolve-Path (Join-Path $ScriptDir "..")).Path

Set-Location $RepoRoot

$orchestrator = Join-Path $RepoRoot "scripts\repo-orchestrator.ps1"

if (-not (Test-Path $orchestrator)) {
    Write-Error "repo-orchestrator.ps1 not found at: $orchestrator"
    exit 1
}

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host " Repo Orchestrator Launcher" -ForegroundColor Cyan
Write-Host " RepoRoot : $RepoRoot"
Write-Host " Task     : $Task"
Write-Host " Mode     : $Mode"
if ($ConfigPath) { Write-Host " Config   : $ConfigPath" }
if ($PlanPath)   { Write-Host " Plan     : $PlanPath" }
if ($DryRun)     { Write-Host " DryRun   : ON" }
Write-Host "==================================================" -ForegroundColor Cyan

# تشغيل الأوركسترا الفعلي
& pwsh -NoProfile -File $orchestrator `
    -Task $Task `
    -Mode $Mode `
    -ConfigPath $ConfigPath `
    -PlanPath $PlanPath `
    -DryRun:$DryRun

exit $LASTEXITCODE
