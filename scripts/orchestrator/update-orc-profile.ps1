# ======================================================
# Update ORC Profile - Force Update
# ======================================================
# This script updates the PowerShell profile with the latest ORC function
# ======================================================

[CmdletBinding()]
param(
    [switch]$Force
)

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " UPDATE ORC PROFILE" -ForegroundColor Cyan
Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Get profile path
$profilePath = $PROFILE

if (-not $profilePath) {
    Write-Error "Cannot determine PowerShell profile path"
    exit 1
}

Write-Host "Profile path: $profilePath" -ForegroundColor Gray
Write-Host ""

# Check if profile exists
if (-not (Test-Path $profilePath)) {
    Write-Host "Profile does not exist. Creating..." -ForegroundColor Yellow
    $profileDir = Split-Path $profilePath -Parent
    if (-not (Test-Path $profileDir)) {
        New-Item -ItemType Directory -Path $profileDir -Force | Out-Null
    }
    "" | Out-File -FilePath $profilePath -Encoding UTF8
}

# Read existing content
$existingContent = Get-Content $profilePath -Raw -ErrorAction SilentlyContinue
if (-not $existingContent) {
    $existingContent = ""
}

# Get repo root
$repoRoot = (Get-Location).Path
$orchestratorPath = Join-Path $repoRoot "scripts\orchestrator\universal-agent-orchestrator.ps1"
$orcPulsePath = Join-Path $repoRoot "scripts\orchestrator\monitoring\orc-pulse.ps1"

if (-not (Test-Path $orcPulsePath)) {
    Write-Error "Cannot find orc-pulse.ps1 at: $orcPulsePath"
    exit 1
}

# Remove existing ORC/ORCCORE functions
Write-Host "Removing existing ORC/ORCCORE functions..." -ForegroundColor Yellow

$lines = $existingContent -split "`n"
$newLines = @()
$skipUntilEnd = $false
$currentFunction = $null

foreach ($line in $lines) {
    if ($line -match "^function (ORC|ORCCORE)") {
        $skipUntilEnd = $true
        $currentFunction = $matches[1]
        continue
    }
    if ($skipUntilEnd -and ($line -match "^}$" -or $line -match "^function ")) {
        $skipUntilEnd = $false
        if ($line -notmatch "^function (ORC|ORCCORE)") {
            $newLines += $line
        }
        continue
    }
    if (-not $skipUntilEnd) {
        $newLines += $line
    }
}

$existingContent = $newLines -join "`n"

# Add updated ORC functions (from setup-orc-command.ps1)
$orcFunctions = Get-Content (Join-Path $repoRoot "scripts\orchestrator\setup-orc-command.ps1") -Raw

# Extract the ORC functions part (between the $orcFunctions = @" and "@ markers)
$startMarker = '$orcFunctions = @"'
$endMarker = '"@'

$startIndex = $orcFunctions.IndexOf($startMarker)
$endIndex = $orcFunctions.IndexOf($endMarker, $startIndex)

if ($startIndex -ge 0 -and $endIndex -gt $startIndex) {
    $functionsContent = $orcFunctions.Substring($startIndex + $startMarker.Length, $endIndex - $startIndex - $startMarker.Length)
    
    # Clean up the content
    $functionsContent = $functionsContent.Trim()
    
    # Append to existing content
    $newContent = $existingContent
    if (-not $newContent.EndsWith("`n") -and -not [string]::IsNullOrWhiteSpace($newContent)) {
        $newContent += "`n"
    }
    $newContent += $functionsContent
    
    # Write to profile
    try {
        $newContent | Out-File -FilePath $profilePath -Encoding UTF8 -Force
        Write-Host "✅ ORC function updated in PowerShell profile!" -ForegroundColor Green
        Write-Host ""
        Write-Host "To use the updated function, reload your profile:" -ForegroundColor Cyan
        Write-Host "  . `$PROFILE" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "Or restart your PowerShell session." -ForegroundColor Gray
        Write-Host ""
    } catch {
        Write-Error "Failed to update profile: $_"
        exit 1
    }
} else {
    Write-Error "Could not extract ORC functions from setup-orc-command.ps1"
    exit 1
}
