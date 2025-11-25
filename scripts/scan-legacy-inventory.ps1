[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"

function Write-Section {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Title
    )
    Write-Host ""
    Write-Host "------------------------------------------------------------"
    Write-Host $Title
    Write-Host "------------------------------------------------------------"
}

# Resolve repo root from script location
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot  = Resolve-Path (Join-Path $scriptDir "..")

Set-Location $repoRoot

Write-Section "[LEGACY] Scan legacy inventory"

$legacyRoot = Join-Path $repoRoot "legacy"

if (-not (Test-Path $legacyRoot)) {
    Write-Host "No 'legacy' directory found at: $legacyRoot"
    Write-Host "Nothing to scan."
    return
}

Write-Host "Legacy root: $legacyRoot"

# Collect all items under legacy (files + directories)
$rawItems = Get-ChildItem -Path $legacyRoot -Recurse -Force

$results = @()

foreach ($item in $rawItems) {
    # Skip the legacy root itself if it appears
    if ($item.FullName -eq $legacyRoot) {
        continue
    }

    $fullPath = $item.FullName

    # Build repo-relative path (using forward slashes for consistency)
    $relPath = $fullPath.Substring($repoRoot.Path.Length).TrimStart('\')
    $relPath = $relPath -replace '\\','/'

    # Category hint based on path
    $categoryHint = if ($relPath -like "legacy/apps*") {
        "apps"
    } elseif ($relPath -like "legacy/backup*") {
        "backup"
    } elseif ($relPath -like "legacy/reports*") {
        "reports"
    } else {
        "other"
    }

    $kind = if ($item.PSIsContainer) { "Directory" } else { "File" }

    $sizeBytes = $null
    if (-not $item.PSIsContainer) {
        $sizeBytes = $item.Length
    }

    $results += [PSCustomObject]@{
        CategoryHint = $categoryHint
        Kind         = $kind
        RelativePath = $relPath
        SizeBytes    = $sizeBytes
        LastWrite    = $item.LastWriteTime
    }
}

if ($results.Count -eq 0) {
    Write-Host "No legacy items found under $legacyRoot"
    return
}

# Ensure reports directory exists
$reportsDir = Join-Path $repoRoot "reports"
if (-not (Test-Path $reportsDir)) {
    New-Item -ItemType Directory -Path $reportsDir | Out-Null
}

$outPath = Join-Path $reportsDir "legacy-inventory.csv"

$results `
    | Sort-Object CategoryHint, Kind, RelativePath `
    | Export-Csv -Path $outPath -NoTypeInformation -Encoding UTF8

Write-Host ""
Write-Host "Legacy inventory written to:"
Write-Host "  $outPath"
Write-Host ""
Write-Host "Use this file to decide what can stay in 'legacy' and what can be removed."
