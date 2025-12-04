# Generate SSOT Snapshot Script
# Creates a locked snapshot of SSOT_INDEX with hashes for all referenced files

param(
    [string]$SnapshotTag = "",
    [string]$OutputDir = "snapshots"
)

$ErrorActionPreference = "Stop"

# Generate snapshot tag if not provided
if ([string]::IsNullOrEmpty($SnapshotTag)) {
    $timestamp = Get-Date -Format "yyyyMMdd_HHmm"
    $SnapshotTag = "SSOT_SNAPSHOT_${timestamp}_LOCK"
}

Write-Host "Generating SSOT Snapshot: $SnapshotTag" -ForegroundColor Green

# Create output directory
if (-not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Path $OutputDir | Out-Null
}

# Load SSOT_INDEX
$ssotIndexPath = "registry/SSOT_INDEX.json"
if (-not (Test-Path $ssotIndexPath)) {
    Write-Error "SSOT_INDEX.json not found at $ssotIndexPath"
    exit 1
}

$ssotIndex = Get-Content $ssotIndexPath -Raw | ConvertFrom-Json

# Function to compute SHA256 hash
function Get-FileHash {
    param([string]$FilePath)
    if (Test-Path $FilePath) {
        $hash = Get-FileHash -Path $FilePath -Algorithm SHA256
        return $hash.Hash
    }
    return $null
}

# Function to get Git commit hash
function Get-GitCommitHash {
    param([string]$FilePath)
    try {
        $commitHash = git log -1 --format="%H" -- $FilePath 2>$null
        return $commitHash
    } catch {
        return $null
    }
}

# Function to get Git tag
function Get-GitTag {
    try {
        $tag = git describe --tags --exact-match 2>$null
        return $tag
    } catch {
        return $null
    }
}

# Collect all file hashes
$fileHashes = @{}
$allFiles = @()

# Add SSOT_INDEX itself
$allFiles += $ssotIndexPath

# Add all service artifacts
foreach ($service in $ssotIndex.services) {
    if ($service.artifacts) {
        foreach ($artifactKey in $service.artifacts.PSObject.Properties.Name) {
            $artifactPath = $service.artifacts.$artifactKey
            if ($artifactPath -and (Test-Path $artifactPath)) {
                $allFiles += $artifactPath
            }
        }
    }
}

# Add OpenAPI specs
$openApiFiles = @(
    "oas/services/dsh/openapi.yaml",
    "oas/services/amn/openapi.yaml",
    "oas/services/esf/openapi.yaml",
    "oas/services/mrf/openapi.yaml",
    "oas/services/knz/openapi.yaml",
    "oas/services/kwd/openapi.yaml",
    "oas/services/snd/openapi.yaml",
    "oas/services/arb/openapi.yaml",
    "oas/services/wlt/openapi.yaml"
)

foreach ($file in $openApiFiles) {
    if (Test-Path $file) {
        $allFiles += $file
    }
}

# Add key governance files
$governanceFiles = @(
    "CHECKLIST_TRACKER.csv",
    "KPIS_MASTER.csv",
    "WEBHOOK_REGISTRY.json",
    "DATA_CONTRACTS.md",
    "EVENTS_CATALOG.json",
    "RBAC_MATRIX.csv",
    "PII_MATRIX.csv",
    "BARS_SPEC.json",
    "IA_MAP.json",
    "FINANCE_INVARIANTS_REPORT.md",
    "HRMS_BIOMETRICS_REPORT.md",
    "DOMAINS_HEADERS_REPORT.md",
    "RUNTIME_VARS_CATALOG.csv",
    "traces/TRACE_TABLE.csv"
)

foreach ($file in $governanceFiles) {
    if (Test-Path $file) {
        $allFiles += $file
    }
}

# Compute hashes for all files
Write-Host "Computing hashes for $($allFiles.Count) files..." -ForegroundColor Yellow

foreach ($file in $allFiles) {
    $hash = Get-FileHash -FilePath $file
    $commitHash = Get-GitCommitHash -FilePath $file
    $fileHashes[$file] = @{
        sha256 = $hash
        git_commit = $commitHash
    }
}

# Get current Git tag and commit
$gitTag = Get-GitTag
$gitCommit = git rev-parse HEAD

# Create snapshot object
$snapshot = @{
    snapshot_tag = $SnapshotTag
    created_at = (Get-Date -Format "yyyy-MM-ddTHH:mm:ss.fffZ")
    created_by = $env:USERNAME
    git_tag = $gitTag
    git_commit = $gitCommit
    ssot_index_version = $ssotIndex.version
    ssot_index_updated_at = $ssotIndex.updated_at
    file_hashes = $fileHashes
    services = $ssotIndex.services | ForEach-Object {
        @{
            code = $_.code
            name = $_.name
            status = $_.status
            version = $_.version
        }
    }
    applications = $ssotIndex.applications | ForEach-Object {
        @{
            code = $_.code
            status = $_.status
        }
    }
    dashboards = $ssotIndex.dashboards | ForEach-Object {
        @{
            code = $_.code
            status = $_.status
        }
    }
    notes = @(
        "This snapshot represents a locked state of the SSOT_INDEX",
        "All file hashes are SHA256",
        "Git commit hashes are included for traceability",
        "This snapshot should be used as the baseline for dashboard design"
    )
}

# Save snapshot
$snapshotPath = Join-Path $OutputDir "$SnapshotTag.json"
$snapshot | ConvertTo-Json -Depth 10 | Set-Content $snapshotPath -Encoding UTF8

Write-Host "Snapshot saved to: $snapshotPath" -ForegroundColor Green
Write-Host "Snapshot includes $($fileHashes.Count) file hashes" -ForegroundColor Green

# Generate summary
$summary = @"
SSOT Snapshot Generated
======================
Tag: $SnapshotTag
Created: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")
Git Tag: $gitTag
Git Commit: $gitCommit
Files Hashed: $($fileHashes.Count)
Services: $($ssotIndex.services.Count)
Applications: $($ssotIndex.applications.Count)
Dashboards: $($ssotIndex.dashboards.Count)

Snapshot File: $snapshotPath
"@

Write-Host $summary

# Save summary
$summaryPath = Join-Path $OutputDir "$SnapshotTag_SUMMARY.txt"
$summary | Set-Content $summaryPath -Encoding UTF8

Write-Host "Summary saved to: $summaryPath" -ForegroundColor Green

