param(
    [string]$RepoRoot = ""
)

$ErrorActionPreference = "Stop"

# Helper functions
function Write-Section {
    param([string]$Title)
    Write-Host ""
    Write-Host "============================================================" -ForegroundColor Cyan
    Write-Host "  $Title" -ForegroundColor Cyan
    Write-Host "============================================================" -ForegroundColor Cyan
    Write-Host ""
}

function Write-Status {
    param(
        [string]$Message,
        [string]$Status = "INFO"
    )
    $colors = @{
        "OK"    = "Green"
        "WARN"  = "Yellow"
        "ERROR" = "Red"
        "INFO"  = "White"
    }
    $color = $colors[$Status]
    if (-not $color) { $color = "White" }
    Write-Host "[$Status] $Message" -ForegroundColor $color
}

# Set repo root
if ([string]::IsNullOrEmpty($RepoRoot)) {
    $RepoRoot = Split-Path -Parent $PSScriptRoot
}
Set-Location $RepoRoot

# Create output directory
$outputDir = Join-Path $RepoRoot "_MERGE_OUTPUT"
if (-not (Test-Path $outputDir)) {
    New-Item -ItemType Directory -Path $outputDir -Force | Out-Null
}

# Banner
Write-Host ""
Write-Host "╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║     BThwani - VV01 Collect and Plan                          ║" -ForegroundColor Cyan
Write-Host "║     جرد شامل وإنشاء MERGE_PLAN                               ║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""
Write-Host "  RepoRoot: $RepoRoot"
Write-Host "  Output:   $outputDir"
Write-Host "  Time:     $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
Write-Host ""

# Category definitions
$categories = @{
    "code"              = @("*.ts", "*.tsx", "*.js", "*.jsx", "*.mjs", "*.cjs")
    "config"            = @("*.json", "*.yaml", "*.yml", "*.toml", "*.env*", "*.config.*")
    "docs"              = @("*.md", "*.txt", "*.rst", "*.adoc")
    "report"            = @("*REPORT*.csv", "*REPORT*.md", "*ANALYSIS*.md", "*STATUS*.md")
    "contract"          = @("*openapi*.yaml", "*OpenAPI*.yaml", "*swagger*.yaml")
    "runtime"           = @("*VARS*.json", "*VARS*.csv", "*FLAGS*.json")
    "artifact"          = @()
    "legacy_candidate"  = @("*.backup*", "*.bak*", "*.old*", "temp-*")
}

$sourceZones = @{
    "apps"       = "apps\"
    "web"        = "web\"
    "services"   = "services\"
    "dashboards" = "dashboards\"
    "oas"        = "oas\"
    "runtime"    = "runtime\"
    "traces"     = "traces\"
    "contracts"  = "contracts\"
    "libs"       = "libs\"
    "scripts"    = "scripts\"
    "docs"       = "docs\"
    "config"     = "config\"
    "reports"    = "reports\"
    "registry"   = "registry\"
    "legacy"     = "legacy\"
    "root"       = ""
}

# Exclusion patterns
$exclusions = @(
    "node_modules",
    ".git",
    "dist",
    "coverage",
    ".expo",
    ".cache",
    ".nx"
)

Write-Section "Phase 1: Full Inventory Scan"

$inventory = @()
$allFiles = Get-ChildItem -Path $RepoRoot -Recurse -File -ErrorAction SilentlyContinue

foreach ($file in $allFiles) {
    # Check exclusions
    $skip = $false
    foreach ($exc in $exclusions) {
        if ($file.FullName -like "*\$exc\*") {
            $skip = $true
            break
        }
    }
    if ($skip) { continue }
    
    $relativePath = $file.FullName.Replace($RepoRoot, "").TrimStart("\")
    
    # Determine category
    $category = "other"
    foreach ($cat in $categories.Keys) {
        foreach ($pattern in $categories[$cat]) {
            if ($file.Name -like $pattern) {
                $category = $cat
                break
            }
        }
        if ($category -ne "other") { break }
    }
    
    # Determine source zone
    $zone = "root"
    foreach ($z in $sourceZones.Keys) {
        if ($sourceZones[$z] -ne "" -and $relativePath.StartsWith($sourceZones[$z])) {
            $zone = $z
            break
        }
    }
    
    # Calculate heuristics score
    $score = 50  # Base score
    
    # Boost for code files in proper locations
    if ($category -eq "code" -and ($zone -in @("apps", "web", "services", "libs"))) {
        $score += 30
    }
    
    # Boost for contracts in contracts/
    if ($category -eq "contract" -and $zone -eq "contracts") {
        $score += 40
    }
    
    # Penalty for legacy candidates
    if ($category -eq "legacy_candidate") {
        $score -= 30
    }
    
    # Penalty for root-level files that should be elsewhere
    if ($zone -eq "root" -and $category -eq "docs") {
        $score -= 10
    }
    
    # Determine suggested action
    $action = "Keep"
    if ($category -eq "legacy_candidate") {
        $action = "CandidateLegacy"
    } elseif ($score -lt 40) {
        $action = "CandidateMove"
    }
    
    $inventory += [PSCustomObject]@{
        Path             = $relativePath
        Category         = $category
        SourceZone       = $zone
        Extension        = $file.Extension
        Size             = $file.Length
        LastModified     = $file.LastWriteTime
        HeuristicsScore  = [Math]::Min(100, [Math]::Max(0, $score))
        SuggestedAction  = $action
    }
}

Write-Status "Scanned $($inventory.Count) files" -Status "OK"

Write-Section "Phase 2: Export Inventory"

# Export full inventory
$inventoryPath = Join-Path $outputDir "INVENTORY_FULL.csv"
$inventory | Export-Csv -Path $inventoryPath -NoTypeInformation -Encoding UTF8
Write-Status "Full inventory: $inventoryPath" -Status "OK"

Write-Section "Phase 3: Find Duplicates"

# Find potential duplicates by filename
$duplicates = @()
$fileNameGroups = $inventory | Group-Object { Split-Path $_.Path -Leaf } | Where-Object { $_.Count -gt 1 }

foreach ($group in $fileNameGroups) {
    # Filter for interesting duplicates (Master_*, SSoT files, etc.)
    $name = $group.Name
    if ($name -like "Master_*" -or $name -like "*SCREENS*" -or $name -like "*TRACE*" -or $name -like "*OpenAPI*" -or $name -like "*VARS*") {
        foreach ($item in $group.Group) {
            $duplicates += [PSCustomObject]@{
                FileName = $name
                Path     = $item.Path
                Category = $item.Category
                Zone     = $item.SourceZone
                Size     = $item.Size
            }
        }
    }
}

$duplicatesPath = Join-Path $outputDir "DUPLICATES.csv"
$duplicates | Export-Csv -Path $duplicatesPath -NoTypeInformation -Encoding UTF8
Write-Status "Duplicates found: $($duplicates.Count) ($duplicatesPath)" -Status $(if ($duplicates.Count -gt 0) { "WARN" } else { "OK" })

Write-Section "Phase 4: Master Candidates"

# Find all files that look like "Master_*" SSoT files
$masterCandidates = $inventory | Where-Object { $_.Path -like "*Master_*" -or $_.Path -like "*MASTER_*" }

$masterPath = Join-Path $outputDir "MASTER_CANDIDATES.csv"
$masterCandidates | Export-Csv -Path $masterPath -NoTypeInformation -Encoding UTF8
Write-Status "Master candidates: $($masterCandidates.Count) ($masterPath)" -Status "OK"

Write-Section "Phase 5: Legacy Candidates"

$legacyCandidates = $inventory | Where-Object { $_.SuggestedAction -eq "CandidateLegacy" }

$legacyPath = Join-Path $outputDir "LEGACY_CANDIDATES.csv"
$legacyCandidates | Export-Csv -Path $legacyPath -NoTypeInformation -Encoding UTF8
Write-Status "Legacy candidates: $($legacyCandidates.Count) ($legacyPath)" -Status $(if ($legacyCandidates.Count -gt 0) { "WARN" } else { "OK" })

Write-Section "Phase 6: Generate MERGE_PLAN"

# Generate merge plan with target paths
$mergePlan = @()

foreach ($item in $inventory) {
    # Determine target root and subpath
    $targetRoot = $item.SourceZone
    $targetSubPath = ""
    
    # Suggest better locations for certain items
    if ($item.Category -eq "contract" -and $item.SourceZone -ne "contracts") {
        $targetRoot = "contracts"
        if ($item.Path -like "*openapi*" -or $item.Path -like "*OpenAPI*") {
            $targetSubPath = "services"
        }
    }
    
    if ($item.Category -eq "legacy_candidate" -and $item.SourceZone -ne "legacy") {
        $targetRoot = "legacy"
        $targetSubPath = "auto-migrated"
    }
    
    $mergePlan += [PSCustomObject]@{
        Path            = $item.Path
        Category        = $item.Category
        SourceZone      = $item.SourceZone
        HeuristicsScore = $item.HeuristicsScore
        SuggestedAction = $item.SuggestedAction
        TargetRoot      = $targetRoot
        TargetSubPath   = $targetSubPath
    }
}

$mergePlanPath = Join-Path $outputDir "MERGE_PLAN.csv"
$mergePlan | Export-Csv -Path $mergePlanPath -NoTypeInformation -Encoding UTF8
Write-Status "Merge plan generated: $mergePlanPath" -Status "OK"

Write-Section "Summary"

$stats = @{
    Total          = $inventory.Count
    Keep           = ($mergePlan | Where-Object { $_.SuggestedAction -eq "Keep" }).Count
    CandidateMove  = ($mergePlan | Where-Object { $_.SuggestedAction -eq "CandidateMove" }).Count
    CandidateLegacy = ($mergePlan | Where-Object { $_.SuggestedAction -eq "CandidateLegacy" }).Count
    Duplicates     = $duplicates.Count
    MasterFiles    = $masterCandidates.Count
}

Write-Host "  Total files scanned:     $($stats.Total)"
Write-Host "  Keep:                    $($stats.Keep)" -ForegroundColor Green
Write-Host "  Candidate Move:          $($stats.CandidateMove)" -ForegroundColor Yellow
Write-Host "  Candidate Legacy:        $($stats.CandidateLegacy)" -ForegroundColor Yellow
Write-Host "  Potential Duplicates:    $($stats.Duplicates)" -ForegroundColor $(if ($stats.Duplicates -gt 0) { "Yellow" } else { "Green" })
Write-Host "  Master_* files:          $($stats.MasterFiles)" -ForegroundColor Cyan
Write-Host ""

Write-Host "Output files:" -ForegroundColor Cyan
Write-Host "  - $inventoryPath"
Write-Host "  - $duplicatesPath"
Write-Host "  - $masterPath"
Write-Host "  - $legacyPath"
Write-Host "  - $mergePlanPath"

Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Review MERGE_PLAN.csv and adjust SuggestedAction as needed"
Write-Host "  2. Review DUPLICATES.csv to decide which Master_* files to keep"
Write-Host "  3. Run 'apply-merge-plan.ps1' to execute the plan"
Write-Host ""

Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  VV01 Collect and Plan finished."
Write-Host "============================================================" -ForegroundColor Cyan

