# Execute legacy file moves - Move files to legacy directories as planned

Write-Host "============================================================="
Write-Host "  BThwani - Execute Legacy File Moves"
Write-Host "  Moving files to legacy directories"
Write-Host "  Time: $(Get-Date)"
Write-Host "============================================================="

$repoRoot = "C:\Users\b\Documents\GitHub\bthwani-platform"

# Create legacy directories
$legacyDirs = @(
    "$repoRoot\legacy",
    "$repoRoot\legacy\master-files",
    "$repoRoot\legacy\reports",
    "$repoRoot\legacy\reports\waves",
    "$repoRoot\legacy\reports\phases",
    "$repoRoot\legacy\reports\ops-universe",
    "$repoRoot\legacy\reports\traces",
    "$repoRoot\legacy\reports\surfaces",
    "$repoRoot\legacy\openapi",
    "$repoRoot\legacy\openapi\contracts",
    "$repoRoot\legacy\openapi\oas",
    "$repoRoot\legacy\openapi\master",
    "$repoRoot\legacy\openapi\backups"
)

Write-Host "[1] Creating legacy directories..."
foreach ($dir in $legacyDirs) {
    if (!(Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
        Write-Host "  Created: $dir"
    }
}

# Define file moves based on Stage 4 and 5 plans
$fileMoves = @(
    # Master_* files from registry/master (Stage 5)
    @{
        Source = "$repoRoot\contracts\Master_OpenAPI.yaml"
        Dest = "$repoRoot\legacy\openapi\contracts\Master_OpenAPI_duplicate_20251127.yaml"
        Reason = "Duplicate OpenAPI file"
    },
    @{
        Source = "$repoRoot\master\Master_dashboard RUNTIME_VARS_CATALOG.json"
        Dest = "$repoRoot\legacy\master-files\dashboard_runtime_vars_20251127.json"
        Reason = "Old dashboard runtime vars"
    },
    @{
        Source = "$repoRoot\master\Master_dashboard SCREENS_CATALOG.csv"
        Dest = "$repoRoot\legacy\master-files\dashboard_screens_catalog_20251127.csv"
        Reason = "Old dashboard screens catalog"
    },
    @{
        Source = "$repoRoot\master\Master_dashboard TRACEABILITY.csv"
        Dest = "$repoRoot\legacy\master-files\dashboard_traceability_20251127.csv"
        Reason = "Old dashboard traceability"
    },
    @{
        Source = "$repoRoot\master\Master_dashboard_OpenAPI_final.yaml"
        Dest = "$repoRoot\legacy\openapi\master\dashboard_openapi_final_20251127.yaml"
        Reason = "Incomplete dashboard OpenAPI"
    },
    @{
        Source = "$repoRoot\master\Master_dashboard_OpenAPI.yaml"
        Dest = "$repoRoot\legacy\openapi\master\dashboard_openapi_20251127.yaml"
        Reason = "Old dashboard OpenAPI"
    },
    @{
        Source = "$repoRoot\runtime\RUNTIME_VARS_CATALOG.csv"
        Dest = "$repoRoot\legacy\master-files\runtime_vars_catalog_20251123.csv"
        Reason = "Old runtime vars catalog"
    },
    @{
        Source = "$repoRoot\reports\ops-full\MASTER_OPS_INVENTORY_raw.csv"
        Dest = "$repoRoot\legacy\reports\ops-full\master_ops_inventory_raw_20251128.csv"
        Reason = "Raw ops inventory analysis"
    },
    @{
        Source = "$repoRoot\reports\ops-full\Master_TRACEABILITY_raw.csv"
        Dest = "$repoRoot\legacy\reports\ops-full\master_traceability_raw_20251128.csv"
        Reason = "Raw traceability analysis"
    },
    @{
        Source = "$repoRoot\reports\ops-full\Master_TRACEABILITY.csv"
        Dest = "$repoRoot\legacy\reports\ops-full\master_traceability_20251128.csv"
        Reason = "Processed traceability analysis"
    }
)

# Add OpenAPI backup files (from Stage 4)
$backupFiles = Get-ChildItem "$repoRoot\oas\Master_OpenAPI.yaml.bak_*" -File
foreach ($backupFile in $backupFiles) {
    $fileMoves += @{
        Source = $backupFile.FullName
        Dest = "$repoRoot\legacy\openapi\backups\$($backupFile.Name)"
        Reason = "OpenAPI backup file"
    }
}

# Add OpenAPI legacy files (from Stage 4)
$legacyOpenApiFiles = @(
    "$repoRoot\oas\Master_OpenAPI_before_merge.yaml",
    "$repoRoot\oas\Master_OpenAPI_Comprehensive.yaml",
    "$repoRoot\oas\Master_OpenAPI_Comprehensive_All.yaml",
    "$repoRoot\oas\Master_OpenAPI_original.yaml"
)

foreach ($file in $legacyOpenApiFiles) {
    if (Test-Path $file) {
        $fileName = [System.IO.Path]::GetFileName($file)
        $newName = $fileName -replace '\.yaml$', "_20251128.yaml"
        $fileMoves += @{
            Source = $file
            Dest = "$repoRoot\legacy\openapi\oas\$newName"
            Reason = "Legacy OpenAPI file"
        }
    }
}

Write-Host "[2] Starting file moves..."
$movedCount = 0
$failedCount = 0

foreach ($move in $fileMoves) {
    $source = $move.Source
    $dest = $move.Dest
    $reason = $move.Reason

    if (Test-Path $source) {
        try {
            # Create destination directory if it doesn't exist
            $destDir = [System.IO.Path]::GetDirectoryName($dest)
            if (!(Test-Path $destDir)) {
                New-Item -ItemType Directory -Path $destDir -Force | Out-Null
            }

            Move-Item -Path $source -Destination $dest -Force
            Write-Host "  ✓ Moved: $([System.IO.Path]::GetFileName($source)) -> $reason"
            $movedCount++
        }
        catch {
            Write-Host "  ✗ Failed to move: $([System.IO.Path]::GetFileName($source)) - $($_.Exception.Message)"
            $failedCount++
        }
    } else {
        Write-Host "  ⚠ Source not found: $([System.IO.Path]::GetFileName($source))"
        $failedCount++
    }
}

Write-Host "[3] File move summary:"
Write-Host "  Successfully moved: $movedCount files"
Write-Host "  Failed/Skipped: $failedCount files"

# Clean up empty directories if needed
Write-Host "[4] Checking for empty directories to clean..."

$directoriesToCheck = @(
    "$repoRoot\master",
    "$repoRoot\reports\ops-full"
)

foreach ($dir in $directoriesToCheck) {
    if (Test-Path $dir) {
        $items = Get-ChildItem $dir -Recurse
        if ($items.Count -eq 0) {
            try {
                Remove-Item $dir -Recurse -Force
                Write-Host "  Cleaned empty directory: $dir"
            }
            catch {
                Write-Host "  Could not remove directory: $dir"
            }
        }
    }
}

Write-Host "============================================================="
Write-Host " Legacy file moves completed"
Write-Host " Moved: $movedCount | Failed: $failedCount"
Write-Host " Legacy files are now in: $repoRoot\legacy\"
Write-Host "============================================================="
