# ======================================================
# Repository File Inventory Generator (Simplified)
# ======================================================
# Generates a complete inventory using git commands
# ======================================================

param(
    [string]$RepoRoot = $PWD.Path,
    [string]$OutputPath = "registry\REPO_FILE_INVENTORY.json"
)

$ErrorActionPreference = "Continue"

# Resolve paths
$RepoRoot = (Resolve-Path $RepoRoot).Path
$OutputPath = Join-Path $RepoRoot $OutputPath
$OutputDir = Split-Path -Parent $OutputPath

Write-Host "Repository File Inventory Generator" -ForegroundColor Cyan
Write-Host "Repository root: $RepoRoot" -ForegroundColor Gray
Write-Host "Output path: $OutputPath" -ForegroundColor Gray
Write-Host ""

# Ensure output directory exists
if (-not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Path $OutputDir -Force | Out-Null
    Write-Host "Created output directory: $OutputDir" -ForegroundColor Yellow
}

# Change to repo root
Push-Location $RepoRoot

try {
    Write-Host "Collecting files from git..." -ForegroundColor Cyan
    
    # Get all tracked files
    $trackedFiles = & git ls-files 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Warning: git ls-files failed, using filesystem scan" -ForegroundColor Yellow
        $trackedFiles = @()
    }
    
    # Get untracked but not ignored files
    $untrackedFiles = & git ls-files --others --exclude-standard 2>$null
    
    $allFiles = @($trackedFiles) + @($untrackedFiles)
    $allFiles = $allFiles | Where-Object { $_ -ne $null -and $_ -ne "" } | Sort-Object -Unique
    
    Write-Host "Found $($allFiles.Count) files" -ForegroundColor Green
    Write-Host "Processing files..." -ForegroundColor Cyan
    
    $files = @()
    $directories = @{}
    $totalSize = 0
    
    $processed = 0
    foreach ($filePath in $allFiles) {
        $processed++
        if ($processed % 100 -eq 0) {
            Write-Host "  Processed $processed / $($allFiles.Count) files..." -ForegroundColor Gray
        }
        
        $fullPath = Join-Path $RepoRoot $filePath
        if (Test-Path $fullPath) {
            try {
                $file = Get-Item $fullPath -Force -ErrorAction SilentlyContinue
                if ($file -and -not $file.PSIsContainer) {
                    # Collect directory information
                    $dirPath = Split-Path -Parent $filePath
                    $pathParts = $filePath -split '[\\/]'
                    
                    $currentDir = ""
                    for ($i = 0; $i < $pathParts.Count - 1; $i++) {
                        if ($i -eq 0) {
                            $currentDir = $pathParts[$i]
                        } else {
                            $currentDir = $currentDir + "/" + $pathParts[$i]
                        }
                        
                        if (-not $directories.ContainsKey($currentDir)) {
                            $dirFullPath = Join-Path $RepoRoot $currentDir
                            if (Test-Path $dirFullPath) {
                                $dirItem = Get-Item $dirFullPath -Force -ErrorAction SilentlyContinue
                                if ($dirItem) {
                                    $directories[$currentDir] = @{
                                        path = $currentDir
                                        name = $pathParts[$i]
                                        type = "directory"
                                        depth = $i
                                        lastModified = $dirItem.LastWriteTime.ToUniversalTime().ToString("o")
                                        created = $dirItem.CreationTime.ToUniversalTime().ToString("o")
                                    }
                                }
                            }
                        }
                    }
                    
                    # Add file information
                    $fileInfo = @{
                        path = $filePath
                        name = $file.Name
                        type = "file"
                        size = $file.Length
                        extension = if ($file.Extension) { $file.Extension.Substring(1) } else { "" }
                        depth = $pathParts.Count - 1
                        lastModified = $file.LastWriteTime.ToUniversalTime().ToString("o")
                        created = $file.CreationTime.ToUniversalTime().ToString("o")
                    }
                    $files += $fileInfo
                    $totalSize += $file.Length
                }
            } catch {
                # Skip files we can't access
                continue
            }
        }
    }
    
    Write-Host "Organizing data..." -ForegroundColor Cyan
    
    # Convert directories hashtable to array and sort
    $dirsArray = $directories.Values | Sort-Object -Property path
    
    # Sort files
    $files = $files | Sort-Object -Property path
    
    # Build inventory
    $inventory = @{
        metadata = @{
            generated = (Get-Date).ToUniversalTime().ToString("o")
            repositoryRoot = $RepoRoot
            totalFiles = $files.Count
            totalDirectories = $dirsArray.Count
            totalSize = $totalSize
            version = "1.0.0"
        }
        files = $files
        directories = $dirsArray
    }
    
    Write-Host "Saving inventory..." -ForegroundColor Cyan
    
    # Save to JSON
    $json = $inventory | ConvertTo-Json -Depth 20
    $json | Out-File -FilePath $OutputPath -Encoding UTF8
    
    Write-Host ""
    Write-Host "Inventory generated successfully!" -ForegroundColor Green
    Write-Host "  Files: $($inventory.metadata.totalFiles)" -ForegroundColor Cyan
    Write-Host "  Directories: $($inventory.metadata.totalDirectories)" -ForegroundColor Cyan
    Write-Host "  Total size: $([math]::Round($inventory.metadata.totalSize / 1MB, 2)) MB" -ForegroundColor Cyan
    Write-Host "  Output: $OutputPath" -ForegroundColor Cyan
    
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
    exit 1
} finally {
    Pop-Location
}
