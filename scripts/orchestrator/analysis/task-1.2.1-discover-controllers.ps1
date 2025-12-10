# Task 1.2.1: Discover All Controllers
# Step 1.2.1.1: Find Controller Files
# Step 1.2.1.2: Extract Controller Metadata
# Step 1.2.1.3: Generate Controller Report

param(
    [string]$RepoRoot = (Get-Location).Path,
    [switch]$Verbose
)

$ErrorActionPreference = "Stop"

# Output paths
$OutputDir = Join-Path $RepoRoot "registry\orchestrator\reports"
$ControllerReport = Join-Path $OutputDir "backend-controllers-discovery.json"

# Ensure output directory exists
if (-not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Path $OutputDir -Force | Out-Null
}

Write-Host "=== Task 1.2.1: Discover All Controllers ===" -ForegroundColor Cyan
Write-Host ""

# ============================================================================
# Step 1.2.1.1: Find Controller Files
# ============================================================================

Write-Host "Step 1.2.1.1: Finding controller files..." -ForegroundColor Yellow

$InventoryIndexPath = Join-Path $OutputDir "inventory-index.json"
if (-not (Test-Path $InventoryIndexPath)) {
    Write-Host "❌ Error: inventory-index.json not found. Please run Phase 0 first." -ForegroundColor Red
    exit 1
}

$inventory = Get-Content $InventoryIndexPath -Raw | ConvertFrom-Json

# Extended search patterns for controllers
$controllerPatterns = @(
    "*controller*.ts",
    "*Controller.ts",
    "*handler*.ts",
    "*Handler.ts",
    "*route*.ts",
    "*Route.ts",
    "*router*.ts",
    "*Router.ts"
)

# Extended search paths
$searchPaths = @(
    "services/*/src/**/*",
    "services/*/src/interfaces/**/*",
    "services/*/src/presentation/**/*",
    "modules/*/src/**/*",
    "src/**/*",
    "libs/**/*"
)

# Find all potential controller/handler files
$allControllerFiles = @()
foreach ($pattern in $controllerPatterns) {
    $files = $inventory.files | Where-Object {
        $_.extension -eq ".ts" -and
        $_.path -like "*$pattern"
    }
    $allControllerFiles += $files
}

# Remove duplicates
$allControllerFiles = $allControllerFiles | Sort-Object path -Unique

Write-Host "  Found $($allControllerFiles.Count) potential controller/handler files" -ForegroundColor Green

# ============================================================================
# Step 1.2.1.2: Extract Controller Metadata
# ============================================================================

Write-Host ""
Write-Host "Step 1.2.1.2: Extracting controller metadata..." -ForegroundColor Yellow

$controllers = @()
$processedFiles = 0
$errorCount = 0

foreach ($file in $allControllerFiles) {
    $filePath = Join-Path $RepoRoot $file.path
    
    if (-not (Test-Path $filePath)) {
        continue
    }
    
    try {
        $content = Get-Content $filePath -Raw -ErrorAction Stop
        $processedFiles++
        
        # Extract @Controller decorator
        $basePath = $null
        if ($content -match '@Controller\s*\(\s*["'']([^"'']+)["'']') {
            $basePath = $matches[1].Trim()
        }
        
        # Extract class name
        $className = $null
        if ($content -match 'class\s+(\w+Controller)') {
            $className = $matches[1]
        } elseif ($content -match 'class\s+(\w+)') {
            $className = $matches[1]
        }
        
        # Extract service hint from file path
        $serviceHint = "UNKNOWN"
        if ($file.path -match 'srv-(\w+)') {
            $serviceHint = $matches[1].ToUpperInvariant()
        } elseif ($file.path -match '/(\w+)/.*controller') {
            $serviceHint = $matches[1].ToUpperInvariant()
        } elseif ($file.path -match '/(\w+)/.*') {
            $serviceHint = $matches[1].ToUpperInvariant()
        }
        
        # Extract @ApiTags if present
        $apiTags = @()
        if ($content -match '@ApiTags\s*\(\s*\[([^\]]+)\]') {
            $tagsString = $matches[1]
            $tagsString -split ',' | ForEach-Object {
                $tag = $_.Trim() -replace '["'']', ''
                if ($tag) { $apiTags += $tag }
            }
        }
        
        # Count HTTP method decorators
        $httpMethodCount = ([regex]::Matches($content, '@(Get|Post|Put|Delete|Patch|Head|Options)\s*\(')).Count
        
        # Count @ApiOperation decorators
        $apiOperationCount = ([regex]::Matches($content, '@ApiOperation')).Count
        
        $controllers += [PSCustomObject]@{
            path = $file.path
            fullPath = $filePath
            className = $className
            basePath = $basePath
            serviceHint = $serviceHint
            apiTags = $apiTags
            httpMethodCount = $httpMethodCount
            apiOperationCount = $apiOperationCount
            hasControllerDecorator = $null -ne $basePath
            hasApiOperation = $apiOperationCount -gt 0
        }
        
        if ($Verbose -and $basePath) {
            Write-Host "  ✓ $($file.path) - $basePath ($httpMethodCount methods)" -ForegroundColor DarkGreen
        }
        
    } catch {
        $errorCount++
        if ($Verbose) {
            Write-Host "  ⚠️  Error processing $($file.path): $($_.Exception.Message)" -ForegroundColor DarkYellow
        }
    }
}

Write-Host "  Processed $processedFiles files" -ForegroundColor Gray
Write-Host "  Controllers with @Controller: $(($controllers | Where-Object { $_.hasControllerDecorator }).Count)" -ForegroundColor Green
Write-Host "  Controllers with @ApiOperation: $(($controllers | Where-Object { $_.hasApiOperation }).Count)" -ForegroundColor Green
if ($errorCount -gt 0) {
    Write-Host "  Errors: $errorCount" -ForegroundColor DarkYellow
}

# ============================================================================
# Step 1.2.1.3: Generate Controller Report
# ============================================================================

Write-Host ""
Write-Host "Step 1.2.1.3: Generating controller report..." -ForegroundColor Yellow

# Statistics
$stats = @{
    totalFiles = $allControllerFiles.Count
    processedFiles = $processedFiles
    controllersWithDecorator = ($controllers | Where-Object { $_.hasControllerDecorator }).Count
    controllersWithApiOperation = ($controllers | Where-Object { $_.hasApiOperation }).Count
    totalHttpMethods = ($controllers | ForEach-Object { $_.httpMethodCount } | Measure-Object -Sum).Sum
    totalApiOperations = ($controllers | ForEach-Object { $_.apiOperationCount } | Measure-Object -Sum).Sum
    services = ($controllers | ForEach-Object { $_.serviceHint } | Where-Object { $_ -ne "UNKNOWN" } | Sort-Object -Unique)
    errorCount = $errorCount
}

# Group by service
$byService = @{}
foreach ($controller in $controllers) {
    $service = $controller.serviceHint
    if (-not $byService.ContainsKey($service)) {
        $byService[$service] = @()
    }
    $byService[$service] += $controller
}

# Generate report
$reportData = @{
    generatedAt = (Get-Date).ToUniversalTime().ToString("o")
    repoRoot = $RepoRoot
    statistics = $stats
    controllers = @($controllers)
    byService = $byService
}

# Save report
try {
    $reportJson = ($reportData | ConvertTo-Json -Depth 10)
    [System.IO.File]::WriteAllText($ControllerReport, $reportJson, [System.Text.Encoding]::UTF8)
    Write-Host "  ✓ Saved controller report: $(Split-Path $ControllerReport -Leaf)" -ForegroundColor Green
} catch {
    Write-Host "  ❌ Error saving report: $_" -ForegroundColor Red
    exit 1
}

# ============================================================================
# Summary
# ============================================================================

Write-Host ""
Write-Host "=== Summary ===" -ForegroundColor Cyan
Write-Host "Controller files found: $($allControllerFiles.Count)" -ForegroundColor White
Write-Host "Controllers with @Controller: $($stats.controllersWithDecorator)" -ForegroundColor White
Write-Host "Total HTTP methods: $($stats.totalHttpMethods)" -ForegroundColor White
Write-Host "Total @ApiOperation: $($stats.totalApiOperations)" -ForegroundColor White
Write-Host "Services discovered: $($stats.services.Count)" -ForegroundColor White
Write-Host ""
Write-Host "✅ Task 1.2.1 completed!" -ForegroundColor Green

