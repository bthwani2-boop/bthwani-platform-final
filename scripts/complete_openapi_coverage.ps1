# Complete OpenAPI Coverage Script
# This script adds missing operations to achieve 100% OpenAPI coverage

param(
    [string]$MissingOperationsFile = "missing_oas_operations.csv",
    [string]$OpenAPIDir = "oas/services"
)

Write-Host "🔧 Starting OpenAPI Coverage Completion..." -ForegroundColor Green

# Read missing operations (only controller operations, not existing OpenAPI operations)
$missingOps = Import-Csv $MissingOperationsFile | Where-Object { $_.SourceFile -like "*controller*" }

Write-Host "📊 Found $($missingOps.Count) missing operations to add" -ForegroundColor Yellow

# Group by service
$services = $missingOps | Group-Object ServiceTag

foreach ($service in $services) {
    $serviceName = $service.Name.ToLower()
    $serviceOps = $service.Group

    Write-Host "🔄 Processing service: $($service.Name) ($($serviceOps.Count) operations)" -ForegroundColor Cyan

    $openapiPath = "$OpenAPIDir/$serviceName/openapi.yaml"

    if (-not (Test-Path $openapiPath)) {
        Write-Host "⚠️ OpenAPI file not found: $openapiPath" -ForegroundColor Yellow
        continue
    }

    # Read current OpenAPI
    $openapiContent = Get-Content $openapiPath -Raw
    $openapi = ConvertFrom-Yaml $openapiContent

    # Initialize paths if not exists
    if (-not $openapi.paths) {
        $openapi.paths = @{}
    }

    $addedCount = 0

    foreach ($op in $serviceOps) {
        $path = $op.Path
        $method = $op.Method.ToLower()
        $operationId = $op.OperationId

        # Skip if already exists
        if ($openapi.paths.$path -and $openapi.paths.$path.$method) {
            continue
        }

        # Initialize path if not exists
        if (-not $openapi.paths.$path) {
            $openapi.paths.$path = @{}
        }

        # Add operation
        $openapi.paths.$path.$method = @{
            operationId = $operationId
            summary = if ($op.Summary) { $op.Summary } else { "Auto-generated operation" }
            tags = @($service.Name)
            responses = @{
                "200" = @{
                    description = "Successful response"
                }
            }
        }

        $addedCount++
    }

    if ($addedCount -gt 0) {
        # Save updated OpenAPI
        $updatedYaml = ConvertTo-Yaml $openapi
        $updatedYaml | Set-Content $openapiPath -Encoding UTF8
        Write-Host "✅ Added $addedCount operations to $serviceName" -ForegroundColor Green
    } else {
        Write-Host "ℹ️ No new operations to add for $serviceName" -ForegroundColor Blue
    }
}

Write-Host "🎉 OpenAPI Coverage Completion finished!" -ForegroundColor Green
