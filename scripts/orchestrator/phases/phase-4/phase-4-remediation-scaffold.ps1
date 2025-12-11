# ======================================================
# PHASE_4: Remediation Scaffold Script
# Wave 6.2: Create folder structure and empty files
# ======================================================
# Purpose: Prepare SSOT remediation infrastructure (PREPARE ONLY)
# Output: Folder structure + empty log files
# ======================================================

param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot = ""
)

# Navigate to repo root
if ([string]::IsNullOrEmpty($RepoRoot)) {
    $currentPath = $PSScriptRoot
    while ($currentPath -and -not (Test-Path (Join-Path $currentPath ".git"))) {
        $parent = Split-Path $currentPath -Parent
        if ($parent -eq $currentPath) { break }
        $currentPath = $parent
    }
    if ($currentPath -and (Test-Path (Join-Path $currentPath ".git"))) {
        $RepoRoot = $currentPath
    } else {
        $RepoRoot = Split-Path (Split-Path (Split-Path $PSScriptRoot -Parent) -Parent) -Parent
    }
}

$RepoRoot = Resolve-Path $RepoRoot
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "PHASE_4: Remediation Scaffold" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Repository Root: $RepoRoot" -ForegroundColor Cyan
Write-Host ""

# Define folder structure
$folders = @(
    "registry\ssot\archive",
    "registry\ssot\legacy",
    "registry\ssot\to_be_removed",
    "registry\ssot\remediation"
)

# Create folders
Write-Host "=== Creating Folder Structure ===" -ForegroundColor Yellow
foreach ($folder in $folders) {
    $fullPath = Join-Path $RepoRoot $folder
    if (-not (Test-Path $fullPath)) {
        New-Item -ItemType Directory -Force -Path $fullPath | Out-Null
        Write-Host "  ✓ Created: $folder" -ForegroundColor Green
    } else {
        Write-Host "  ✓ Exists: $folder" -ForegroundColor Gray
    }
}

Write-Host ""

# Define files to create
$remediationDir = Join-Path $RepoRoot "registry\ssot\remediation"

$files = @(
    @{
        Name = "ssot-remediation-log.csv"
        Content = @"
timestamp,file,row_key,action,old_values_hash,new_values_hash,reason,operator,batch_id
"@
    }
)

# Create files if they don't exist
Write-Host "=== Creating Remediation Files ===" -ForegroundColor Yellow
foreach ($file in $files) {
    $filePath = Join-Path $remediationDir $file.Name
    if (-not (Test-Path $filePath)) {
        $file.Content | Out-File -FilePath $filePath -Encoding UTF8 -NoNewline
        Write-Host "  ✓ Created: $($file.Name)" -ForegroundColor Green
    } else {
        Write-Host "  ✓ Exists: $($file.Name)" -ForegroundColor Gray
    }
}

# Verify ssot-remediation-rules.csv exists
$rulesFile = Join-Path $remediationDir "ssot-remediation-rules.csv"
if (Test-Path $rulesFile) {
    Write-Host "  ✓ Exists: ssot-remediation-rules.csv" -ForegroundColor Green
} else {
    Write-Host "  ⚠ Missing: ssot-remediation-rules.csv" -ForegroundColor Yellow
    Write-Host "    (Should be created in Batch 6.1.1)" -ForegroundColor Yellow
}

# Verify SSOT_REMEDIATION_POLICY.md exists
$policyFile = Join-Path $remediationDir "SSOT_REMEDIATION_POLICY.md"
if (Test-Path $policyFile) {
    Write-Host "  ✓ Exists: SSOT_REMEDIATION_POLICY.md" -ForegroundColor Green
} else {
    Write-Host "  ⚠ Missing: SSOT_REMEDIATION_POLICY.md" -ForegroundColor Yellow
    Write-Host "    (Should be created in Batch 6.1.2)" -ForegroundColor Yellow
}

Write-Host ""

# Summary
Write-Host "=== Summary ===" -ForegroundColor Cyan
$allFoldersExist = $true
foreach ($folder in $folders) {
    $fullPath = Join-Path $RepoRoot $folder
    if (-not (Test-Path $fullPath)) {
        $allFoldersExist = $false
        break
    }
}

$allFilesExist = $true
foreach ($file in $files) {
    $filePath = Join-Path $remediationDir $file.Name
    if (-not (Test-Path $filePath)) {
        $allFilesExist = $false
        break
    }
}

if ($allFoldersExist -and $allFilesExist) {
    Write-Host "✅ All folders created: YES" -ForegroundColor Green
    Write-Host "✅ All files created: YES" -ForegroundColor Green
    Write-Host ""
    Write-Host "✅ Remediation scaffold is ready!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "❌ Some items are missing" -ForegroundColor Red
    exit 1
}

