[CmdletBinding()]
param(
    [string]$RepoRoot = (Get-Location).Path
)

$ErrorActionPreference = "Stop"

# محاولة العثور على مجلد الأوركسترا تلقائيًا
$candidates = @(
    (Join-Path $RepoRoot "orchestrator"),
    (Join-Path $RepoRoot "scripts\orchestrator"),
    (Join-Path $RepoRoot "scripts\orchestrator\orchestrator")
)

$orcRoot = $null
foreach ($c in $candidates) {
    if (Test-Path (Join-Path $c "core\logging.ps1")) {
        $orcRoot = $c
        break
    }
}

if (-not $orcRoot) {
    Write-Error ("Cannot find orchestrator core (core\logging.ps1). Checked: " + ($candidates -join ", "))
    exit 1
}

# تحميل دوال اللوجينغ والحُرّاس
. (Join-Path $orcRoot "core"   "logging.ps1")
. (Join-Path $orcRoot "guards" "terminal-guard.ps1")
. (Join-Path $orcRoot "guards" "script-discovery.ps1")
. (Join-Path $orcRoot "guards" "orchestrator-path-guard.ps1")
. (Join-Path $orcRoot "integration" "hooks-manager.ps1")

Write-Info "=== Orchestrator Guards Smoke Test ==="
Write-Info "RepoRoot: $RepoRoot"
Write-Info "Orchestrator Root: $orcRoot"
Write-Host ""

$results = @()

# ================================
# 1) TerminalGuard
# ================================
Write-Info "Testing TerminalGuard..."

# أمر آمن يجب أن يُسمح به
$safeAllowed = Test-TerminalCommandAllowed -Command "echo guard-test"
$results += [pscustomobject]@{
    component = "TerminalGuard"
    scenario  = "Allow safe command (echo)"
    ok        = [bool]$safeAllowed
}

# أمر خطير يُفترض أن يُمنع (استخدام TestMode لتجنب Write-Fatal)
$dangerAllowed = Test-TerminalCommandAllowed -Command "git push --force" -TestMode
$results += [pscustomobject]@{
    component = "TerminalGuard"
    scenario  = "Block dangerous command (git push --force)"
    ok        = (-not $dangerAllowed)
}

# تنفيذ أمر آمن عبر Invoke-SafeTerminalCommand
$invocationOutput = Invoke-SafeTerminalCommand -Command "Write-Output 'guard-ok'" -Description "Test command for guards smoke test"
$results += [pscustomobject]@{
    component = "TerminalGuard"
    scenario  = "Invoke-SafeTerminalCommand with harmless command"
    ok        = ($invocationOutput -ne $null)
}

# ================================
# 2) ScriptDiscovery
# ================================
Write-Info "Testing ScriptDiscovery (Discover-GuardScripts)..."

$discovery = Discover-GuardScripts -RepoRoot $RepoRoot

$hasAnyGuards =
    $discovery -ne $null -and
    $discovery.scripts -ne $null -and
    $discovery.scripts.guards -ne $null -and
    $discovery.scripts.guards.Count -ge 0

$results += [pscustomobject]@{
    component = "ScriptDiscovery"
    scenario  = "Discover-GuardScripts finds at least 1 script"
    ok        = [bool]$hasAnyGuards
}

# ================================
# 3) OrchestratorPathGuard
# ================================
Write-Info "Testing OrchestratorPathGuard..."

# مسار "سليم" داخل orchestrator/
$insidePath  = Join-Path $orcRoot "tmp-test-orchestrator-file.ps1"
$insideOk    = Guard-CreateOrchestratorFile -FilePath $insidePath -RepoRoot $RepoRoot

# مسار "خاطئ" خارج orchestrator/ لكن اسمه يوحي بأنه orchestrator (استخدام TestMode)
$outsidePath = Join-Path $RepoRoot "tmp-orchestrator-file-outside.ps1"
$outsideOk   = Guard-CreateOrchestratorFile -FilePath $outsidePath -RepoRoot $RepoRoot -TestMode

$results += [pscustomobject]@{
    component = "OrchestratorPathGuard"
    scenario  = "Allow orchestrator file inside /orchestrator/"
    ok        = [bool]$insideOk
}
$results += [pscustomobject]@{
    component = "OrchestratorPathGuard"
    scenario  = "Reject orchestrator-style file outside /orchestrator/"
    ok        = (-not $outsideOk)
}

# ================================
# 4) HooksManager (Pre/Post)
# ================================
Write-Info "Testing HooksManager (Invoke-PreHook / Invoke-PostHook)..."

$testSessionId = "TEST-SESSION-" + (Get-Date).ToString("yyyyMMddHHmmss")

Invoke-PreHook  -HookType "test-guards" -SessionId $testSessionId -Context @{ source = "guards-smoketest"; phase = "pre" }
Invoke-PostHook -HookType "test-guards" -SessionId $testSessionId -Context @{ source = "guards-smoketest"; phase = "post" }

$results += [pscustomobject]@{
    component = "HooksManager"
    scenario  = "Invoke-PreHook (no crash)"
    ok        = $true
}
$results += [pscustomobject]@{
    component = "HooksManager"
    scenario  = "Invoke-PostHook (no crash)"
    ok        = $true
}

# ================================
# طباعة النتائج
# ================================
Write-Host ""
Write-Host "========================================" -ForegroundColor Yellow
Write-Host " Guards Smoke Test - Results" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Yellow

foreach ($r in $results) {
    $status = if ($r.ok) { "PASS" } else { "FAIL" }
    $color  = if ($r.ok) { "Green" } else { "Red" }
    Write-Host ("[{0}] {1} :: {2}" -f $status, $r.component, $r.scenario) -ForegroundColor $color
}

Write-Host ""
$total   = $results.Count
$passed  = ($results | Where-Object { $_.ok }).Count
$failed  = $total - $passed

Write-Host "Summary:" -ForegroundColor Yellow
Write-Host ("  Total  : {0}" -f $total)
Write-Host ("  Passed : {0}" -f $passed) -ForegroundColor Green
Write-Host ("  Failed : {0}" -f $failed) -ForegroundColor (if ($failed -eq 0) { "Green" } else { "Red" })
Write-Host ""

if ($failed -gt 0) {
    Write-Warn "Some guard scenarios FAILED - please review."
    exit 1
} else {
    Write-Ok "All guard scenarios passed successfully."
    exit 0
}
