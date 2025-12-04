# Add remaining Universe-only operations to Master_OpenAPI.yaml

Write-Host "============================================================="
Write-Host "  BThwani - Add Remaining Operations to OpenAPI"
Write-Host "  Adding remaining Universe-only operations to Master_OpenAPI.yaml"
Write-Host "  Time: $(Get-Date)"
Write-Host "============================================================="

$repoRoot = "C:\Users\b\Documents\GitHub\bthwani-platform"
$operationsFile = "$repoRoot\reports\gaps\parity_universe_only.csv"
$openApiFile = "$repoRoot\registry\master\Master_OpenAPI.yaml"

Write-Host "[1] Reading remaining operations..."
$operations = Import-Csv $operationsFile

Write-Host "[2] Reading current OpenAPI..."
$openApiContent = Get-Content $openApiFile -Raw

Write-Host "[3] Filtering operations to add (exclude frontend routes)..."
# Exclude frontend routes (USER:ROUTE:*) and focus on actual APIs
$operationsToAdd = $operations | Where-Object {
    $_.op_uid -notlike "USER:ROUTE:*" -and
    ![string]::IsNullOrEmpty($_.path_or_route) -and
    ![string]::IsNullOrEmpty($_.http_method) -and
    $_.op_type -eq "api"  # Only API operations, not routes
}

Write-Host "Found $($operationsToAdd.Count) API operations to add to OAS"

$totalOperationsAdded = 0
$pathsAdded = @{}

foreach ($op in $operationsToAdd) {
    $path = $op.path_or_route
    $method = $op.http_method.ToLower()
    $service = if ([string]::IsNullOrEmpty($op.service_code)) { "GENERAL" } else { $op.service_code }

    # Skip if path already exists in OpenAPI
    if ($openApiContent -match [regex]::Escape($path)) {
        Write-Host "    Skipping (already exists): $method $path"
        continue
    }

    # Generate operationId
    $operationId = "$service`_$method`_$($path -replace '[^a-zA-Z0-9]', '_')"

    # Create OpenAPI path entry
    $pathEntry = @"

  $path`:
    $method`:
      operationId: $operationId
      summary: $service operation
      tags:
        - $service
      responses:
        '200':
          description: Success
        '400':
          description: Bad Request
        '500':
          description: Internal Server Error
"@

    # Add to paths section
    if ($openApiContent -match "paths:") {
        # Insert after "paths:" line
        $pathsAdded[$path] = $pathEntry
        $totalOperationsAdded++
        Write-Host "    Added: $method $path ($service)"
    }
}

Write-Host "[4] Adding paths to OpenAPI file..."

# Find the paths section and add new paths
$updatedContent = $openApiContent
foreach ($pathEntry in $pathsAdded.Values) {
    # Insert after "paths:" line
    $updatedContent = $updatedContent -replace "(paths:\s*\n)", "`$1$pathEntry"
}

# Save updated OpenAPI
$updatedContent | Set-Content -Path "$openApiFile.tmp" -Encoding UTF8

# Backup original and replace
Copy-Item $openApiFile "$openApiFile.backup.$(Get-Date -Format 'yyyyMMdd_HHmmss')"
Move-Item "$openApiFile.tmp" $openApiFile -Force

Write-Host "[5] OpenAPI updated successfully!"
Write-Host "Added $totalOperationsAdded remaining operations to Master_OpenAPI.yaml"

Write-Host "============================================================="
Write-Host " Remaining operations addition completed"
Write-Host " Total operations added: $totalOperationsAdded"
Write-Host "============================================================="
