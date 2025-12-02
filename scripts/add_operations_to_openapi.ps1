# Add ADD_TO_OAS operations to Master_OpenAPI.yaml

Write-Host "============================================================="
Write-Host "  BThwani - Add Operations to OpenAPI"
Write-Host "  Adding ADD_TO_OAS operations to Master_OpenAPI.yaml"
Write-Host "  Time: $(Get-Date)"
Write-Host "============================================================="

$repoRoot = "C:\Users\b\Documents\GitHub\bthwani-platform"
$mappingFile = "$repoRoot\reports\gaps\parity_universe_only_mapping_template.csv"
$operationsFile = "$repoRoot\reports\gaps\parity_universe_only.csv"
$openApiFile = "$repoRoot\registry\master\Master_OpenAPI.yaml"

Write-Host "[1] Reading mapping template..."
$mapping = Import-Csv $mappingFile

Write-Host "[2] Reading operations details..."
$operations = Import-Csv $operationsFile

Write-Host "[3] Reading current OpenAPI..."
$openApiContent = Get-Content $openApiFile -Raw

Write-Host "[4] Filtering ADD_TO_OAS operations..."
$addToOasMappings = $mapping | Where-Object { $_.action_decision -eq "ADD_TO_OAS" }

Write-Host "Found $($addToOasMappings.Count) groups to add to OAS"

$totalOperationsAdded = 0
$pathsAdded = @{}

foreach ($group in $addToOasMappings) {
    $serviceCode = $group.service_code
    $surfaceId = $group.surface_id

    Write-Host "Processing $serviceCode-$surfaceId..."

    # Filter operations that match this group and have valid paths
    $matchingOps = $operations | Where-Object {
        ($_.service_code -eq $serviceCode -or [string]::IsNullOrEmpty($_.service_code)) -and
        $_.surface_id -eq $surfaceId -and
        ![string]::IsNullOrEmpty($_.path_or_route) -and
        ![string]::IsNullOrEmpty($_.http_method) -and
        $_.path_or_route -notlike "*route*" # Skip frontend routes
    }

    Write-Host "  Found $($matchingOps.Count) valid operations to add"

    foreach ($op in $matchingOps) {
        $path = $op.path_or_route
        $method = $op.http_method.ToLower()
        $service = $op.service_code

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
            # Find the paths section and add the new path
            $pathsAdded[$path] = $pathEntry
            $totalOperationsAdded++
            Write-Host "    Added: $method $path"
        }
    }
}

Write-Host "[5] Adding paths to OpenAPI file..."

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

Write-Host "[6] OpenAPI updated successfully!"
Write-Host "Added $totalOperationsAdded operations to Master_OpenAPI.yaml"

Write-Host "============================================================="
Write-Host " OpenAPI additions completed"
Write-Host " Total operations added: $totalOperationsAdded"
Write-Host "============================================================="
