# Test script for OpenAPI Discovery
$RepoRoot = "C:\Users\b\Documents\GitHub\bthwani-platform"
Set-Location $RepoRoot

Write-Host "=== Testing OpenAPI Discovery ===" -ForegroundColor Cyan
Write-Host "Repo Root: $RepoRoot" -ForegroundColor White

# Test loading inventory
$inventoryPath = Join-Path $RepoRoot "registry" "FILE_INVENTORY_COMPLETE.json"
Write-Host "`nTesting inventory load..." -ForegroundColor Yellow

if (Test-Path $inventoryPath) {
    Write-Host "  ✅ Inventory file exists" -ForegroundColor Green
    try {
        $inventoryData = Get-Content $inventoryPath -Raw | ConvertFrom-Json
        Write-Host "  ✅ Inventory loaded successfully" -ForegroundColor Green
        
        # Check structure
        if ($inventoryData.files) {
            Write-Host "  ✅ Found 'files' property with $($inventoryData.files.Count) files" -ForegroundColor Green
            
            # Count YAML files
            $yamlFiles = $inventoryData.files | Where-Object {
                $_.path -match '\.(yaml|yml)$' -and
                $_.path -notmatch '(node_modules|\.git|dist|coverage|legacy|ToBeRemoved)'
            }
            Write-Host "  ✅ Found $($yamlFiles.Count) YAML/YML files" -ForegroundColor Green
        } else {
            Write-Host "  ⚠️  No 'files' property found" -ForegroundColor Yellow
            Write-Host "  Properties: $($inventoryData.PSObject.Properties.Name -join ', ')" -ForegroundColor Gray
        }
    } catch {
        Write-Host "  ❌ Failed to load inventory: $_" -ForegroundColor Red
    }
} else {
    Write-Host "  ❌ Inventory file not found: $inventoryPath" -ForegroundColor Red
}

# Test filesystem scan
Write-Host "`nTesting filesystem scan..." -ForegroundColor Yellow
$contractsPath = Join-Path $RepoRoot "contracts"
if (Test-Path $contractsPath) {
    $yamlFiles = Get-ChildItem -Path $contractsPath -Recurse -Include "*.yaml", "*.yml" -ErrorAction SilentlyContinue |
        Where-Object { $_.FullName -notmatch '(node_modules|\.git|dist|coverage)' }
    Write-Host "  ✅ Found $($yamlFiles.Count) YAML/YML files in contracts/" -ForegroundColor Green
} else {
    Write-Host "  ⚠️  contracts/ directory not found" -ForegroundColor Yellow
}

Write-Host "`n=== Test Complete ===" -ForegroundColor Cyan
