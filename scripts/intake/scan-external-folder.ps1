<#
.SYNOPSIS
    Scans an external folder for TypeScript/JavaScript controllers and extracts routes/operations.
.DESCRIPTION
    Scans a specified folder recursively for .ts and .js files, extracts NestJS controller routes,
    and compares them with Master_Operations_Universe.csv to identify missing operations.
.PARAMETER ExternalFolder
    Path to the external folder to scan (required).
.PARAMETER OutputCsv
    Path to the output CSV file (default: .\registry\intake\EXTERNAL_INTAKE_OPERATIONS.csv).
.PARAMETER MasterCsv
    Path to the Master Operations Universe CSV file (default: .\registry\master\Master_Operations_Universe.csv).
.EXAMPLE
    .\scripts\intake\scan-external-folder.ps1 -ExternalFolder ".\external-import"
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$ExternalFolder,
    
    [Parameter(Mandatory = $false)]
    [string]$OutputCsv = ".\registry\intake\EXTERNAL_INTAKE_OPERATIONS.csv",
    
    [Parameter(Mandatory = $false)]
    [string]$MasterCsv = ".\registry\master\Master_Operations_Universe.csv"
)

# Error handling
$ErrorActionPreference = "Stop"

# Get repository root
$RepoRoot = $PSScriptRoot
while ($RepoRoot -and -not (Test-Path (Join-Path $RepoRoot ".git")) -and -not (Test-Path (Join-Path $RepoRoot "package.json"))) {
    $RepoRoot = Split-Path $RepoRoot -Parent
}
if (-not $RepoRoot) {
    $RepoRoot = $PWD
}

# Resolve paths relative to repo root
if (-not [System.IO.Path]::IsPathRooted($ExternalFolder)) {
    $ExternalFolder = Join-Path $RepoRoot $ExternalFolder
}
if (-not [System.IO.Path]::IsPathRooted($OutputCsv)) {
    $OutputCsv = Join-Path $RepoRoot $OutputCsv
}
if (-not [System.IO.Path]::IsPathRooted($MasterCsv)) {
    $MasterCsv = Join-Path $RepoRoot $MasterCsv
}

# Validate external folder
if (-not (Test-Path $ExternalFolder)) {
    Write-Error "ERROR: External folder does not exist: $ExternalFolder"
    exit 1
}

Write-Host "=== External Folder Scanner ===" -ForegroundColor Cyan
Write-Host "External Folder: $ExternalFolder" -ForegroundColor White
Write-Host "Output CSV: $OutputCsv" -ForegroundColor White
Write-Host "Master CSV: $MasterCsv" -ForegroundColor White
Write-Host ""

# Create output directory if needed
$outputDir = Split-Path $OutputCsv -Parent
if (-not (Test-Path $outputDir)) {
    New-Item -ItemType Directory -Path $outputDir -Force | Out-Null
    Write-Host "Created output directory: $outputDir" -ForegroundColor Green
}

# Load Master Operations Universe if exists
$masterOperations = @{}
if (Test-Path $MasterCsv) {
    Write-Host "Loading Master Operations Universe..." -ForegroundColor Yellow
    try {
        $masterData = Import-Csv -Path $MasterCsv -Encoding UTF8
        foreach ($row in $masterData) {
            # Try different column name variations
            $path = if ($row.Path) { $row.Path } elseif ($row.path) { $row.path } elseif ($row.path_or_route) { $row.path_or_route } else { "" }
            $method = if ($row.HttpMethod) { $row.HttpMethod } elseif ($row.http_method) { $row.http_method } elseif ($row.Method) { $row.Method } else { "" }
            
            if ($path -and $method) {
                $methodUpper = $method.ToUpper()
                $key = "${methodUpper}:${path}"
                if (-not $masterOperations.ContainsKey($key)) {
                    $masterOperations[$key] = $true
                }
            }
        }
        Write-Host "Loaded $($masterOperations.Count) operations from Master CSV" -ForegroundColor Green
    } catch {
        Write-Warning "Failed to load Master CSV: $_"
    }
} else {
    Write-Warning "Master CSV not found: $MasterCsv (comparison will be skipped)"
}

# Find all TypeScript and JavaScript files
Write-Host "Scanning for .ts and .js files..." -ForegroundColor Yellow
$files = Get-ChildItem -Path $ExternalFolder -Recurse -Include "*.ts", "*.js" -ErrorAction SilentlyContinue | 
    Where-Object { $_.FullName -notmatch '(node_modules|\.git|dist|coverage|\.spec\.|\.test\.)' }

Write-Host "Found $($files.Count) files to scan" -ForegroundColor Green
Write-Host ""

# Results array
$results = @()

# Process each file
$processedCount = 0
foreach ($file in $files) {
    $processedCount++
    if ($processedCount % 50 -eq 0) {
        Write-Host "Processing file $processedCount of $($files.Count)..." -ForegroundColor Gray
    }
    
    try {
        $content = Get-Content -Path $file.FullName -Raw -ErrorAction Stop
        $lines = Get-Content -Path $file.FullName -ErrorAction Stop
        
        # Skip if file is too small or doesn't contain Controller
        if ($content.Length -lt 50 -or $content -notmatch '@Controller') {
            continue
        }
        
        # Get relative path from repo root
        $relativePath = $file.FullName.Replace($RepoRoot, '').TrimStart('\', '/')
        if (-not $relativePath) {
            $relativePath = $file.FullName.Replace($ExternalFolder, '').TrimStart('\', '/')
        }
        
        # Extract base path from @Controller decorator
        $basePath = ""
        $controllerMatch = [regex]::Match($content, '@Controller\s*\(\s*[''""]([^''""]+)[''""]\s*\)')
        if ($controllerMatch.Success) {
            $basePath = $controllerMatch.Groups[1].Value.Trim()
        }
        
        # If no base path found, try without quotes (template strings, etc.)
        if (-not $basePath) {
            $controllerMatch2 = [regex]::Match($content, '@Controller\s*\(\s*([^)]+)\s*\)')
            if ($controllerMatch2.Success) {
                $basePath = $controllerMatch2.Groups[1].Value.Trim().Trim('''', '"', '`')
            }
        }
        
        # Normalize base path
        if ($basePath -and -not $basePath.StartsWith('/')) {
            $basePath = "/$basePath"
        }
        if ($basePath -and $basePath.EndsWith('/')) {
            $basePath = $basePath.TrimEnd('/')
        }
        
        # Extract HTTP method decorators and routes
        $httpMethods = @('Get', 'Post', 'Put', 'Patch', 'Delete', 'Options', 'Head', 'All')
        
        foreach ($method in $httpMethods) {
            # Pattern: @Get('route') or @Get("route") or @Get() or @Get
            $pattern = "@$method\s*\(?\s*['""]?([^'""\)]*?)['""]?\s*\)?"
            $matches = [regex]::Matches($content, $pattern, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
            
            foreach ($match in $matches) {
                $route = $match.Groups[1].Value.Trim()
                
                # If route is empty, it means root route of the controller
                if (-not $route) {
                    $route = ""
                }
                
                # Normalize route
                if ($route -and -not $route.StartsWith('/')) {
                    $route = "/$route"
                }
                if ($route -and $route.EndsWith('/') -and $route.Length -gt 1) {
                    $route = $route.TrimEnd('/')
                }
                
                # Build full path
                $fullPath = if ($basePath) {
                    if ($route) {
                        "$basePath$route"
                    } else {
                        $basePath
                    }
                } else {
                    if ($route) {
                        $route
                    } else {
                        "/"
                    }
                }
                
                # Normalize full path
                if (-not $fullPath.StartsWith('/')) {
                    $fullPath = "/$fullPath"
                }
                if ($fullPath -eq "/") {
                    $fullPath = $basePath
                }
                
                # Try to extract function name (next non-empty line after decorator)
                $operationName = ""
                $matchIndex = $match.Index
                $lineNumber = ($content.Substring(0, $matchIndex) -split "`n").Count
                
                if ($lineNumber -lt $lines.Count) {
                    # Look for function declaration in next 5 lines
                    for ($i = $lineNumber; $i -lt [Math]::Min($lineNumber + 5, $lines.Count); $i++) {
                        $line = $lines[$i].Trim()
                        if ($line -and $line -notmatch '^(@|import|export|class|constructor|private|public|protected|async\s*$|^\s*\{|^\s*\})') {
                            # Try to extract function name
                            $funcMatch = [regex]::Match($line, '(?:async\s+)?(?:public\s+|private\s+|protected\s+)?(\w+)\s*[\(:]')
                            if ($funcMatch.Success) {
                                $operationName = $funcMatch.Groups[1].Value
                                break
                            }
                        }
                    }
                }
                
                # Check if exists in master
                $httpMethodUpper = $method.ToUpper()
                $matchKey = "${httpMethodUpper}:${fullPath}"
                $existsInMaster = $masterOperations.ContainsKey($matchKey)
                
                # Create result object
                $result = [PSCustomObject]@{
                    File = $relativePath
                    HttpMethod = $httpMethodUpper
                    Path = $fullPath
                    OperationName = $operationName
                    Source = "ts_controller"
                    ExistsInMaster = $existsInMaster
                    MissingInMaster = -not $existsInMaster
                }
                
                $results += $result
            }
        }
        
    } catch {
        Write-Warning "Error processing file $($file.FullName): $_"
    }
}

Write-Host ""
Write-Host "=== Scan Results ===" -ForegroundColor Cyan
Write-Host "Total operations found: $($results.Count)" -ForegroundColor Green

if ($masterOperations.Count -gt 0) {
    $missingCount = ($results | Where-Object { $_.MissingInMaster }).Count
    $existsCount = ($results | Where-Object { $_.ExistsInMaster }).Count
    Write-Host "Operations in Master: $existsCount" -ForegroundColor Green
    Write-Host "Operations missing from Master: $missingCount" -ForegroundColor Yellow
}

# Export to CSV
Write-Host ""
Write-Host "Exporting to CSV..." -ForegroundColor Yellow
try {
    $results | Export-Csv -Path $OutputCsv -NoTypeInformation -Encoding UTF8
    Write-Host "✅ Successfully exported $($results.Count) operations to: $OutputCsv" -ForegroundColor Green
} catch {
    Write-Error "Failed to export CSV: $_"
    exit 1
}

Write-Host ""
Write-Host "=== Scan Complete ===" -ForegroundColor Green
