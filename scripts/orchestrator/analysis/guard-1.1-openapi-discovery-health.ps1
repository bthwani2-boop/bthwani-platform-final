# Guard Script for Phase 1: Batch 1.1 - OpenAPI Discovery Health Check
# Verifies that Task 1.1.1 and 1.1.2 completed successfully

param(
    [string]$RepoRoot = (Get-Location).Path
)

$ErrorActionPreference = "Continue"

$OutputDir = Join-Path $RepoRoot "registry\orchestrator\reports"
$InventoryIndexPath = Join-Path $OutputDir "inventory-index.json"
$DiscoveryReport = Join-Path $OutputDir "openapi-discovery.json"
$NormalizedReport = Join-Path $OutputDir "openapi-normalized.json"

Write-Host "=== Guard: Phase 1 Batch 1.1 - OpenAPI Discovery Health Check ===" -ForegroundColor Cyan
Write-Host ""

$allChecksPassed = $true

# ============================================================================
# Check 1: Verify reports exist
# ============================================================================

Write-Host "Check 1: Verifying report files exist..." -ForegroundColor Yellow

if (-not (Test-Path $InventoryIndexPath)) {
    Write-Host "  ❌ FAIL: inventory-index.json not found" -ForegroundColor Red
    Write-Host "    Run Phase 0: Task 0.1 first" -ForegroundColor Gray
    $allChecksPassed = $false
} else {
    Write-Host "  ✓ inventory-index.json exists" -ForegroundColor Green
}

if (-not (Test-Path $DiscoveryReport)) {
    Write-Host "  ❌ FAIL: openapi-discovery.json not found" -ForegroundColor Red
    Write-Host "    Run Task 1.1.1 first" -ForegroundColor Gray
    $allChecksPassed = $false
} else {
    Write-Host "  ✓ openapi-discovery.json exists" -ForegroundColor Green
}

if (-not (Test-Path $NormalizedReport)) {
    Write-Host "  ❌ FAIL: openapi-normalized.json not found" -ForegroundColor Red
    Write-Host "    Run Task 1.1.2 first" -ForegroundColor Gray
    $allChecksPassed = $false
} else {
    Write-Host "  ✓ openapi-normalized.json exists" -ForegroundColor Green
}

Write-Host ""

# ============================================================================
# Check 2: Verify all YAML/YML files from inventory were scanned
# ============================================================================

if ((Test-Path $InventoryIndexPath) -and (Test-Path $DiscoveryReport)) {
    Write-Host "Check 2: Verifying all YAML/YML files were scanned..." -ForegroundColor Yellow
    
    $inventory = Get-Content $InventoryIndexPath -Raw | ConvertFrom-Json
    $discovery = Get-Content $DiscoveryReport -Raw | ConvertFrom-Json
    
    $allYamlFromInventory = $inventory.files | Where-Object {
        $_.extension -in @(".yaml", ".yml")
    }
    
    $invCount = $allYamlFromInventory.Count
    $discCount = $discovery.totalYamlFiles
    
    Write-Host "  Inventory YAML/YML files: $invCount" -ForegroundColor Gray
    Write-Host "  Scanned YAML/YML files: $discCount" -ForegroundColor Gray
    
    if ($invCount -eq $discCount) {
        Write-Host "  ✅ PASS: All YAML/YML files from inventory were scanned" -ForegroundColor Green
    } else {
        Write-Host "  ❌ FAIL: Mismatch between inventory and discovery counts" -ForegroundColor Red
        $allChecksPassed = $false
        
        # Find missing files
        $inventoryPaths = $allYamlFromInventory.path | Sort-Object
        $discoveredPaths = $discovery.openapiFiles.path + $discovery.nonOpenapiYamlFiles | Sort-Object
        
        $missing = Compare-Object $inventoryPaths $discoveredPaths | Where-Object { $_.SideIndicator -eq '<=' }
        if ($missing) {
            Write-Host "    Missing in discovery ($($missing.Count) files):" -ForegroundColor Yellow
            $missing | Select-Object -First 10 | ForEach-Object {
                Write-Host "      - $($_.InputObject)" -ForegroundColor Gray
            }
            if ($missing.Count -gt 10) {
                Write-Host "      ... and $($missing.Count - 10) more" -ForegroundColor Gray
            }
        }
    }
    
    Write-Host ""
}

# ============================================================================
# Check 3: Verify operations have required fields
# ============================================================================

if (Test-Path $NormalizedReport) {
    Write-Host "Check 3: Verifying operations have required fields..." -ForegroundColor Yellow
    
    $normalized = Get-Content $NormalizedReport -Raw | ConvertFrom-Json
    
    $operations = $normalized.operations
    $totalOps = $operations.Count
    
    Write-Host "  Total operations: $totalOps" -ForegroundColor Gray
    
    $invalid = $operations | Where-Object {
        -not $_.operationId -or -not $_.path -or -not $_.method
    }
    
    if ($invalid.Count -eq 0) {
        Write-Host "  ✅ PASS: All operations have operationId + path + method" -ForegroundColor Green
    } else {
        Write-Host "  ❌ FAIL: $($invalid.Count) operations missing required fields" -ForegroundColor Red
        $allChecksPassed = $false
        
        Write-Host "    Invalid operations (first 10):" -ForegroundColor Yellow
        $invalid | Select-Object -First 10 | ForEach-Object {
            Write-Host "      - operationId: $($_.operationId), path: $($_.path), method: $($_.method)" -ForegroundColor Gray
        }
    }
    
    Write-Host ""
}

# ============================================================================
# Check 4: Verify no duplicate operations (operationId + path + method)
# ============================================================================

if (Test-Path $NormalizedReport) {
    Write-Host "Check 4: Verifying no duplicate operations..." -ForegroundColor Yellow
    
    $normalized = Get-Content $NormalizedReport -Raw | ConvertFrom-Json
    $operations = $normalized.operations
    
    $duplicates = $operations | Group-Object operationId, path, method | Where-Object { $_.Count -gt 1 }
    
    if ($duplicates.Count -eq 0) {
        Write-Host "  ✅ PASS: No duplicate operations (operationId + path + method)" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️  WARNING: Found $($duplicates.Count) duplicate operation groups" -ForegroundColor Yellow
        
        Write-Host "    Duplicate groups (first 10):" -ForegroundColor Yellow
        $duplicates | Select-Object -First 10 | ForEach-Object {
            $key = $_.Name -split ', '
            Write-Host "      - operationId: $($key[0]), path: $($key[1]), method: $($key[2]) (appears $($_.Count) times)" -ForegroundColor Gray
            $_.Group | Select-Object -First 3 | ForEach-Object {
                Write-Host "        → $($_.sourceFile)" -ForegroundColor DarkGray
            }
        }
        
        # Check if duplicates were resolved
        if ($normalized.duplicatesResolved -gt 0) {
            Write-Host "  ℹ️  Note: $($normalized.duplicatesResolved) duplicates were resolved during normalization" -ForegroundColor Cyan
        }
    }
    
    Write-Host ""
}

# ============================================================================
# Check 5: Verify path normalization
# ============================================================================

if (Test-Path $NormalizedReport) {
    Write-Host "Check 5: Verifying path normalization..." -ForegroundColor Yellow
    
    $normalized = Get-Content $NormalizedReport -Raw | ConvertFrom-Json
    $operations = $normalized.operations
    
    # Check for trailing slashes (except root)
    $trailingSlash = $operations | Where-Object {
        $_.path -and $_.path -ne '/' -and $_.path.EndsWith('/')
    }
    
    # Check for :param format (should be {param})
    $colonParams = $operations | Where-Object {
        $_.path -and $_.path -match ':\w+'
    }
    
    if ($trailingSlash.Count -eq 0 -and $colonParams.Count -eq 0) {
        Write-Host "  ✅ PASS: All paths are normalized" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️  WARNING: Found unnormalized paths" -ForegroundColor Yellow
        if ($trailingSlash.Count -gt 0) {
            Write-Host "    Paths with trailing slashes: $($trailingSlash.Count)" -ForegroundColor Gray
        }
        if ($colonParams.Count -gt 0) {
            Write-Host "    Paths with :param format: $($colonParams.Count)" -ForegroundColor Gray
        }
    }
    
    Write-Host ""
}

# ============================================================================
# Check 6: Statistics summary
# ============================================================================

if (Test-Path $NormalizedReport) {
    Write-Host "Check 6: Statistics summary..." -ForegroundColor Yellow
    
    $normalized = Get-Content $NormalizedReport -Raw | ConvertFrom-Json
    
    Write-Host "  Total operations: $($normalized.totalOperations)" -ForegroundColor White
    Write-Host "  Unique operations: $($normalized.uniqueOperations)" -ForegroundColor White
    Write-Host "  Duplicates resolved: $($normalized.duplicatesResolved)" -ForegroundColor White
    
    if ($normalized.statistics.byService) {
        Write-Host "  Operations by service:" -ForegroundColor Gray
        $normalized.statistics.byService | Sort-Object count -Descending | Select-Object -First 10 | ForEach-Object {
            Write-Host "    - $($_.service): $($_.count)" -ForegroundColor DarkGray
        }
    }
    
    if ($normalized.statistics.byMethod) {
        Write-Host "  Operations by method:" -ForegroundColor Gray
        $normalized.statistics.byMethod | Sort-Object count -Descending | ForEach-Object {
            Write-Host "    - $($_.method): $($_.count)" -ForegroundColor DarkGray
        }
    }
    
    Write-Host ""
}

# ============================================================================
# Final result
# ============================================================================

Write-Host "=== Final Result ===" -ForegroundColor Cyan

if ($allChecksPassed) {
    Write-Host "✅ ALL CHECKS PASSED" -ForegroundColor Green
    Write-Host "Phase 1: Batch 1.1 is healthy and ready for next phase." -ForegroundColor Green
    exit 0
} else {
    Write-Host "❌ SOME CHECKS FAILED" -ForegroundColor Red
    Write-Host "Please review the issues above and re-run Task 1.1.1 and 1.1.2." -ForegroundColor Yellow
    exit 1
}

