# Repository Structure Analysis Script
# Compares current structure with target structure

param(
    [string]$TargetConfig = "config/STRUCT_REPO_TREE_TARGET.json",
    [string]$ReportFile = "reports/repo_structure_analysis_$(Get-Date -Format 'yyyyMMdd_HHmmss').md"
)

Write-Host "=== Repository Structure Analysis ===" -ForegroundColor Cyan
Write-Host ""

# Load target structure
if (-not (Test-Path $TargetConfig)) {
    Write-Host "ERROR: Target config not found: $TargetConfig" -ForegroundColor Red
    exit 1
}

try {
    $targetConfig = Get-Content $TargetConfig -Raw -Encoding UTF8 | ConvertFrom-Json
} catch {
    Write-Host "ERROR: Failed to parse JSON config: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Analyze current structure
$rootItems = Get-ChildItem -Path "." -Directory | Where-Object { $_.Name -notmatch '^\.' }
$rootFiles = Get-ChildItem -Path "." -File | Where-Object { $_.Name -notmatch '^\.' }

$analysis = @{
    ValidDirectories = @()
    InvalidDirectories = @()
    ValidFiles = @()
    InvalidFiles = @()
    MissingDirectories = @()
    DuplicateFiles = @()
    LegacyCandidates = @()
}

# Check directories
foreach ($dir in $rootItems) {
    if ($targetConfig.allowedRootFolders -contains $dir.Name) {
        $analysis.ValidDirectories += $dir.Name
    } else {
        $analysis.InvalidDirectories += $dir.Name
        $analysis.LegacyCandidates += @{
            Type = "Directory"
            Name = $dir.Name
            Path = $dir.FullName
            Reason = "Not in allowedRootFolders"
        }
    }
}

# Check files
foreach ($file in $rootFiles) {
    if ($targetConfig.allowedRootFiles -contains $file.Name) {
        $analysis.ValidFiles += $file.Name
    } else {
        $analysis.InvalidFiles += $file.Name
        $analysis.LegacyCandidates += @{
            Type = "File"
            Name = $file.Name
            Path = $file.FullName
            Reason = "Not in allowedRootFiles"
        }
    }
}

# Check for missing required directories
$requiredDirs = @("contracts", "artifacts", "registry", "legacy", "reports", "scripts", "config", "docs")
foreach ($required in $requiredDirs) {
    if (-not ($rootItems | Where-Object { $_.Name -eq $required })) {
        $analysis.MissingDirectories += $required
    }
}

# Check contracts/ structure
$contractsIssues = @()
if (Test-Path "contracts") {
    $contractsFiles = Get-ChildItem -Path "contracts" -Recurse -File
    $duplicatePatterns = @{}
    
    foreach ($file in $contractsFiles) {
        $baseName = $file.BaseName
        if (-not $duplicatePatterns[$baseName]) {
            $duplicatePatterns[$baseName] = @()
        }
        $duplicatePatterns[$baseName] += $file.FullName
    }
    
    foreach ($pattern in $duplicatePatterns.Keys) {
        if ($duplicatePatterns[$pattern].Count -gt 1) {
            $contractsIssues += @{
                Pattern = $pattern
                Files = $duplicatePatterns[$pattern]
                Count = $duplicatePatterns[$pattern].Count
            }
        }
    }
}

# Generate report
$report = @"
# Repository Structure Analysis Report

**Generated**: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')
**Target Config**: $TargetConfig

## Executive Summary

- **Valid Directories**: $($analysis.ValidDirectories.Count)
- **Invalid Directories**: $($analysis.InvalidDirectories.Count)
- **Valid Files**: $($analysis.ValidFiles.Count)
- **Invalid Files**: $($analysis.InvalidFiles.Count)
- **Missing Required Directories**: $($analysis.MissingDirectories.Count)
- **Legacy Candidates**: $($analysis.LegacyCandidates.Count)
- **Duplicate Files in contracts/**: $($contractsIssues.Count)

## Current Structure Status

### ✅ Valid Root Directories ($($analysis.ValidDirectories.Count))

$($analysis.ValidDirectories | ForEach-Object { "- $_" } | Out-String)

### ❌ Invalid Root Directories ($($analysis.InvalidDirectories.Count))

$($analysis.InvalidDirectories | ForEach-Object { "- $_" } | Out-String)

### ✅ Valid Root Files ($($analysis.ValidFiles.Count))

$($analysis.ValidFiles | ForEach-Object { "- $_" } | Out-String)

### ❌ Invalid Root Files ($($analysis.InvalidFiles.Count))

$($analysis.InvalidFiles | ForEach-Object { "- $_" } | Out-String)

### ⚠️ Missing Required Directories

$($analysis.MissingDirectories | ForEach-Object { "- $_ (REQUIRED)" } | Out-String)

## Legacy Candidates

### Files/Directories to Move to legacy/

$($analysis.LegacyCandidates | ForEach-Object { "- **$($_.Type)**: $($_.Name) - $($_.Reason)" } | Out-String)

## Contracts/ Structure Issues

### Duplicate Files Found

$($contractsIssues | ForEach-Object { 
    "- **$($_.Pattern)**: $($_.Count) files found
  $($_.Files | ForEach-Object { "    - $_" } | Out-String)"
} | Out-String)

## Recommendations

### Immediate Actions

1. **Move Invalid Root Files to legacy/**
   - Total: $($analysis.InvalidFiles.Count) files
   - Use: `.\scripts\automate_legacy_move.ps1 -CreateBackup`

2. **Move Invalid Root Directories to legacy/**
   - Total: $($analysis.InvalidDirectories.Count) directories
   - Review each directory before moving

3. **Clean Duplicate Files in contracts/**
   - Total: $($contractsIssues.Count) duplicate patterns
   - Keep only the canonical version, move others to legacy/

4. **Create Missing Required Directories**
   - Total: $($analysis.MissingDirectories.Count) directories
   - Create: $($analysis.MissingDirectories -join ', ')

### Target Structure Compliance

**Current Compliance**: $([Math]::Round((($analysis.ValidDirectories.Count + $analysis.ValidFiles.Count) / ($analysis.ValidDirectories.Count + $analysis.InvalidDirectories.Count + $analysis.ValidFiles.Count + $analysis.InvalidFiles.Count)) * 100, 2))%

**Target**: 100%

## Next Steps

1. Run cleanup script: `.\scripts\automate_legacy_move.ps1 -DryRun`
2. Review legacy candidates
3. Clean contracts/ duplicates
4. Verify structure guard: `.\scripts\guards\repo-structure-guard.ps1`

---

**Report saved to**: $ReportFile
"@

# Save report
$reportDir = Split-Path $ReportFile -Parent
if ($reportDir -and -not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

$report | Out-File -FilePath $ReportFile -Encoding UTF8

Write-Host "Analysis complete!" -ForegroundColor Green
Write-Host "Report saved to: $ReportFile" -ForegroundColor Yellow
Write-Host ""
Write-Host "Summary:" -ForegroundColor Cyan
Write-Host "  Valid Directories: $($analysis.ValidDirectories.Count)" -ForegroundColor Green
Write-Host "  Invalid Directories: $($analysis.InvalidDirectories.Count)" -ForegroundColor $(if ($analysis.InvalidDirectories.Count -gt 0) { "Red" } else { "Green" })
Write-Host "  Valid Files: $($analysis.ValidFiles.Count)" -ForegroundColor Green
Write-Host "  Invalid Files: $($analysis.InvalidFiles.Count)" -ForegroundColor $(if ($analysis.InvalidFiles.Count -gt 0) { "Red" } else { "Green" })
Write-Host "  Legacy Candidates: $($analysis.LegacyCandidates.Count)" -ForegroundColor Yellow
Write-Host "  Duplicate Files in contracts/: $($contractsIssues.Count)" -ForegroundColor Yellow
