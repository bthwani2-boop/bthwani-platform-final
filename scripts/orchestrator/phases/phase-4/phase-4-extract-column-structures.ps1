# ======================================================
# PHASE_4: Extract Current Column Structures
# Batch 1.1.1: Extract Current Column Structures
# ======================================================
# Purpose: Read all SSOT CSV files and extract current column headers
# Output: JSON report with column structures for all SSOT CSV files
# ======================================================

param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot = "",
    
    [Parameter(Mandatory = $false)]
    [string]$OutputPath = "registry\orchestrator\reports\phase-4-column-structures.json"
)

# Navigate to repo root
if ([string]::IsNullOrEmpty($RepoRoot)) {
    # Try to find repo root by going up from script location
    $currentPath = $PSScriptRoot
    while ($currentPath -and -not (Test-Path (Join-Path $currentPath ".git"))) {
        $parent = Split-Path $currentPath -Parent
        if ($parent -eq $currentPath) { break }
        $currentPath = $parent
    }
    if ($currentPath -and (Test-Path (Join-Path $currentPath ".git"))) {
        $RepoRoot = $currentPath
    } else {
        # Fallback: assume we're in repo root
        $RepoRoot = Split-Path (Split-Path (Split-Path $PSScriptRoot -Parent) -Parent) -Parent
    }
}

$RepoRoot = Resolve-Path $RepoRoot
Write-Host "Repository Root: $RepoRoot" -ForegroundColor Cyan

# Ensure output directory exists
$OutputDir = Split-Path (Join-Path $RepoRoot $OutputPath) -Parent
if (-not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
}

$OutputFile = Join-Path $RepoRoot $OutputPath

# Load SSOT_INDEX.json to get list of SSOT files
$SSOTIndexPath = Join-Path $RepoRoot "registry\SSOT_INDEX.json"
if (-not (Test-Path $SSOTIndexPath)) {
    Write-Error "SSOT_INDEX.json not found at: $SSOTIndexPath"
    exit 1
}

$ssotIndex = Get-Content $SSOTIndexPath -Raw | ConvertFrom-Json

# Define known SSOT CSV files
$knownSSOTFiles = @(
    @{
        Path = "contracts\ui\Master_SCREENS_CATALOG.csv"
        Name = "Master_SCREENS_CATALOG"
        Type = "CSV"
    },
    @{
        Path = "contracts\trace\Master_TRACEABILITY.csv"
        Name = "Master_TRACEABILITY"
        Type = "CSV"
    },
    @{
        Path = "contracts\runtime\Master_RUNTIME_VARS_CATALOG.csv"
        Name = "Master_RUNTIME_VARS_CATALOG"
        Type = "CSV"
    },
    @{
        Path = "registry\master\Master_OPERATIONS_UNIVERSE_normalized.csv"
        Name = "Master_OPERATIONS_UNIVERSE_normalized"
        Type = "CSV"
    },
    @{
        Path = "registry\master\Master_OAS_OPERATIONS.csv"
        Name = "Master_OAS_OPERATIONS"
        Type = "CSV"
    },
    @{
        Path = "registry\master\Master_ENDPOINT_OPENAPI_MAPPING.csv"
        Name = "Master_ENDPOINT_OPENAPI_MAPPING"
        Type = "CSV"
    },
    @{
        Path = "registry\master\Master_ROUTES_FRONTEND_WEB.csv"
        Name = "Master_ROUTES_FRONTEND_WEB"
        Type = "CSV"
    },
    @{
        Path = "registry\master\Master_ROUTES_FRONTEND_MOBILE.csv"
        Name = "Master_ROUTES_FRONTEND_MOBILE"
        Type = "CSV"
    },
    @{
        Path = "registry\master\Master_CONTROLLERS_BACKEND.csv"
        Name = "Master_CONTROLLERS_BACKEND"
        Type = "CSV"
    },
    @{
        Path = "registry\master\Master_ROUTES_BACKEND.csv"
        Name = "Master_ROUTES_BACKEND"
        Type = "CSV"
    },
    @{
        Path = "registry\master\Master_DASH_ACTIONS.csv"
        Name = "Master_DASH_ACTIONS"
        Type = "CSV"
    }
)

# Function to extract CSV headers
function Get-CSVHeaders {
    param(
        [string]$FilePath
    )
    
    if (-not (Test-Path $FilePath)) {
        return $null
    }
    
    try {
        # Read first line (header)
        $headerLine = Get-Content $FilePath -TotalCount 1 -Encoding UTF8
        
        # Handle BOM and clean up
        $headerLine = $headerLine.TrimStart([char]0xFEFF)
        
        # Parse CSV header (handle quoted fields)
        $headers = @()
        $currentField = ""
        $inQuotes = $false
        
        for ($i = 0; $i -lt $headerLine.Length; $i++) {
            $char = $headerLine[$i]
            
            if ($char -eq '"') {
                $inQuotes = -not $inQuotes
            }
            elseif ($char -eq ',' -and -not $inQuotes) {
                $headers += $currentField.Trim()
                $currentField = ""
            }
            else {
                $currentField += $char
            }
        }
        
        # Add last field
        if ($currentField.Length -gt 0) {
            $headers += $currentField.Trim()
        }
        
        # Clean up headers (remove quotes)
        $headers = $headers | ForEach-Object { $_.Trim('"') }
        
        return $headers
    }
    catch {
        Write-Warning "Failed to read headers from $FilePath : $_"
        return $null
    }
}

# Collect column structures
$results = @{
    timestamp = (Get-Date).ToString("o")
    repoRoot = $RepoRoot
    files = @()
    summary = @{
        totalFiles = 0
        filesFound = 0
        filesMissing = 0
        totalColumns = 0
    }
}

Write-Host "`n=== Extracting Column Structures from SSOT CSV Files ===" -ForegroundColor Green

foreach ($fileInfo in $knownSSOTFiles) {
    $filePath = Join-Path $RepoRoot $fileInfo.Path
    $relativePath = $fileInfo.Path
    
    Write-Host "`nProcessing: $relativePath" -ForegroundColor Yellow
    
    $fileResult = @{
        name = $fileInfo.Name
        path = $relativePath
        fullPath = $filePath
        type = $fileInfo.Type
        exists = $false
        readable = $false
        headers = @()
        columnCount = 0
        error = $null
    }
    
    if (Test-Path $filePath) {
        $fileResult.exists = $true
        $results.summary.filesFound++
        
        $headers = Get-CSVHeaders -FilePath $filePath
        
        if ($null -ne $headers) {
            $fileResult.readable = $true
            $fileResult.headers = $headers
            $fileResult.columnCount = $headers.Count
            $results.summary.totalColumns += $headers.Count
            
            Write-Host "  ✓ Found $($headers.Count) columns" -ForegroundColor Green
            Write-Host "  Columns: $($headers -join ', ')" -ForegroundColor Gray
        }
        else {
            $fileResult.error = "Failed to extract headers"
            Write-Host "  ✗ Failed to extract headers" -ForegroundColor Red
        }
    }
    else {
        $results.summary.filesMissing++
        $fileResult.error = "File not found"
        Write-Host "  ✗ File not found" -ForegroundColor Red
    }
    
    $results.files += $fileResult
    $results.summary.totalFiles++
}

# Write results to JSON
Write-Host "`n=== Writing Results ===" -ForegroundColor Green
Write-Host "Output: $OutputFile" -ForegroundColor Cyan

$results | ConvertTo-Json -Depth 10 | Out-File -FilePath $OutputFile -Encoding UTF8

Write-Host "`n=== Summary ===" -ForegroundColor Green
Write-Host "Total Files: $($results.summary.totalFiles)" -ForegroundColor Cyan
Write-Host "Files Found: $($results.summary.filesFound)" -ForegroundColor Green
Write-Host "Files Missing: $($results.summary.filesMissing)" -ForegroundColor $(if ($results.summary.filesMissing -gt 0) { "Red" } else { "Green" })
Write-Host "Total Columns: $($results.summary.totalColumns)" -ForegroundColor Cyan

if ($results.summary.filesMissing -gt 0) {
    Write-Host "`n⚠️  Warning: Some files are missing!" -ForegroundColor Yellow
    exit 1
}
else {
    Write-Host "`n✅ All files processed successfully!" -ForegroundColor Green
    exit 0
}

