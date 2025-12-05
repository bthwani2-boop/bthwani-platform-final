param(
    [string]$RepoRoot = ""
)

# ============================
# BThwani - Remove .venv Folder
# ============================

if (-not $RepoRoot -or $RepoRoot.Trim() -eq "") {
    $RepoRoot = (Get-Location).ProviderPath
}

Write-Host "RepoRoot : $RepoRoot"
$venvPath = Join-Path $RepoRoot ".venv"
Write-Host "Target   : $venvPath"
Write-Host "========================================="

if (-not (Test-Path $venvPath)) {
    Write-Host "NO ACTION - .venv folder not found at this path." -ForegroundColor Yellow
    return
}

$answer = Read-Host "Are you sure you want to PERMANENTLY delete .venv? (y/N)"
if ($answer -notin @('y','Y','yes','YES')) {
    Write-Host "Aborted by user. No changes made." -ForegroundColor Yellow
    return
}

Write-Host "Deleting .venv ..."
try {
    Remove-Item -Path $venvPath -Recurse -Force -ErrorAction Stop
    Write-Host "SUCCESS - .venv folder deleted." -ForegroundColor Green
} catch {
    Write-Host "ERROR - Failed to delete .venv:" -ForegroundColor Red
    Write-Host $_.Exception.Message
    return
}

if (-not (Test-Path $venvPath)) {
    Write-Host "Verified: .venv no longer exists." -ForegroundColor Green
} else {
    Write-Host "WARNING: .venv still exists. Please check permissions." -ForegroundColor Yellow
}
