# Update Master_OAS_OPERATIONS.csv from Master_OpenAPI.yaml

Write-Host "============================================================="
Write-Host "  BThwani - Update OAS Operations from YAML"
Write-Host "  Extracting operations from Master_OpenAPI.yaml"
Write-Host "  Time: $(Get-Date)"
Write-Host "============================================================="

$repoRoot = "C:\Users\b\Documents\GitHub\bthwani-platform"
$openApiFile = "$repoRoot\registry\master\Master_OpenAPI.yaml"
$oasOperationsFile = "$repoRoot\registry\master\Master_OAS_OPERATIONS.csv"

Write-Host "[1] Reading OpenAPI file..."
$content = Get-Content $openApiFile -Raw

Write-Host "[2] Extracting operations..."
$operations = @()

# Parse YAML structure
$lines = $content -split "`n"
$currentPath = ""
$currentMethod = ""

for ($i = 0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]

    # Check for path (starts with /)
    if ($line -match '^\s*(/[^:]+):\s*$') {
        $currentPath = $matches[1]
    }
    # Check for HTTP method
    elseif ($line -match '^\s*(get|post|put|patch|delete):\s*$') {
        $currentMethod = $matches[1].ToUpper()
    }
    # Check for operationId
    elseif ($line -match '^\s*operationId:\s*(.+)\s*$') {
        $operationId = $matches[1].Trim()

        $operations += [PSCustomObject]@{
            "operation_id" = $operationId
            "method" = $currentMethod
            "path" = $currentPath
            "service_code" = "GENERAL"  # Default, will be updated by analysis
        }
    }
}

Write-Host "[3] Found $($operations.Count) operations"

Write-Host "[4] Creating CSV file..."
$operations | Export-Csv -Path $oasOperationsFile -NoTypeInformation -Encoding UTF8

Write-Host "[5] OAS Operations updated successfully!"
Write-Host "Total operations: $($operations.Count)"

Write-Host "============================================================="
Write-Host " Update completed"
Write-Host "============================================================="
