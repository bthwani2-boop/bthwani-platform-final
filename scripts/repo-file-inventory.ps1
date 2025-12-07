# ======================================================
# Repository File Inventory Generator
# ======================================================
# Generates a complete, live inventory of all files
# and directories in the repository, respecting .gitignore
# 
# Usage:
#   .\scripts\repo-file-inventory.ps1
#   .\scripts\repo-file-inventory.ps1 -RepoRoot "C:\path\to\repo"
#   .\scripts\repo-file-inventory.ps1 -Quiet
# ======================================================

param(
    [string]$RepoRoot = "",
    [string]$OutputPath = "",
    [switch]$Quiet = $false
)

# Determine repo root
if ([string]::IsNullOrEmpty($RepoRoot)) {
    if ($PSScriptRoot) {
        $RepoRoot = (Get-Item $PSScriptRoot).Directory.Parent.Parent.FullName
    } else {
        $RepoRoot = $PWD.Path
    }
}

try {
    $RepoRoot = (Resolve-Path $RepoRoot).Path
} catch {
    $RepoRoot = $PWD.Path
}

# Determine output path
if ([string]::IsNullOrEmpty($OutputPath)) {
    $OutputPath = Join-Path $RepoRoot "registry\REPO_FILE_INVENTORY.json"
} elseif (-not [System.IO.Path]::IsPathRooted($OutputPath)) {
    $OutputPath = Join-Path $RepoRoot $OutputPath
}

# Load logging utilities
$LoggingScript = Join-Path $RepoRoot "scripts\orchestrator\core\logging.ps1"
if (Test-Path $LoggingScript) {
    . $LoggingScript
} else {
    # Fallback logging functions
    function Write-Info { param([string]$Message) Write-Host "[INFO ] $Message" -ForegroundColor Cyan }
    function Write-Ok { param([string]$Message) Write-Host "[ OK  ] $Message" -ForegroundColor Green }
    function Write-Warn { param([string]$Message) Write-Host "[WARN ] $Message" -ForegroundColor Yellow }
    function Save-Json { 
        param([object]$Data, [string]$Path)
        $json = $Data | ConvertTo-Json -Depth 20
        $dir = Split-Path -Parent $Path
        if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
        $json | Out-File -FilePath $Path -Encoding UTF8
        return $Path
    }
}

# ======================================================
# Git Ignore Parser
# ======================================================

function Get-GitIgnorePatterns {
    param([string]$RepoRoot)
    
    $gitignorePath = Join-Path $RepoRoot ".gitignore"
    $patterns = @()
    
    if (Test-Path $gitignorePath) {
        $lines = Get-Content $gitignorePath -Raw -ErrorAction SilentlyContinue
        if ($lines) {
            $lines = $lines -split "`r?`n"
            foreach ($line in $lines) {
                $line = $line.Trim()
                # Skip comments and empty lines
                if ($line -and -not $line.StartsWith("#")) {
                    # Convert gitignore pattern to regex-like pattern
                    $pattern = $line
                    # Escape special regex chars but keep gitignore wildcards
                    $pattern = $pattern -replace '\.', '\.'
                    $pattern = $pattern -replace '\*\*', 'GITIGNORE_DOUBLESTAR'
                    $pattern = $pattern -replace '\*', '[^/]*'
                    $pattern = $pattern -replace 'GITIGNORE_DOUBLESTAR', '.*'
                    $pattern = $pattern -replace '\?', '[^/]'
                    if ($pattern.StartsWith('/')) {
                        $pattern = '^' + $pattern.Substring(1)
                    } else {
                        $pattern = '.*' + $pattern
                    }
                    $patterns += $pattern
                }
            }
        }
    }
    
    return $patterns
}

function Test-ShouldIgnore {
    param(
        [string]$RelativePath,
        [string[]]$IgnorePatterns
    )
    
    # Always ignore .git directory
    if ($RelativePath -match '^\.git($|/)') { return $true }
    
    # Use git check-ignore if available (more accurate)
    $gitCheckIgnore = Get-Command git -ErrorAction SilentlyContinue
    if ($gitCheckIgnore) {
        $result = & git check-ignore $RelativePath 2>$null
        if ($result) { return $true }
    }
    
    # Fallback: Check against patterns
    foreach ($pattern in $IgnorePatterns) {
        try {
            if ($RelativePath -match $pattern) {
                return $true
            }
        } catch {
            # Invalid regex pattern, skip
            continue
        }
    }
    
    return $false
}

# ======================================================
# File Scanner
# ======================================================

function Get-RepositoryInventory {
    param(
        [string]$RepoRoot,
        [string[]]$IgnorePatterns
    )
    
    $inventory = @{
        files = @()
        directories = @()
        metadata = @{
            generated = (Get-Date).ToUniversalTime().ToString("o")
            repositoryRoot = $RepoRoot
            totalFiles = 0
            totalDirectories = 0
            totalSize = 0
            version = "1.0.0"
        }
    }
    
    $fileCount = 0
    $dirCount = 0
    $totalSize = 0
    $seenDirs = @{}
    
    # Use git ls-files for tracked files (faster and respects .gitignore)
    $gitCommand = Get-Command git -ErrorAction SilentlyContinue
    $allFiles = @()
    
    if ($gitCommand) {
        Push-Location $RepoRoot
        try {
            # Get all tracked files
            $trackedFiles = & git ls-files 2>$null
            foreach ($file in $trackedFiles) {
                $allFiles += $file
            }
            
            # Also get untracked but not ignored files
            $untrackedFiles = & git ls-files --others --exclude-standard 2>$null
            foreach ($file in $untrackedFiles) {
                $allFiles += $file
            }
        } finally {
            Pop-Location
        }
    }
    
    # If git is not available or failed, fall back to filesystem scan
    if ($allFiles.Count -eq 0) {
        function Scan-Directory {
            param(
                [string]$DirPath,
                [int]$Depth = 0
            )
            
            if ($Depth -gt 50) { return }
            
            try {
                $entries = Get-ChildItem -Path $DirPath -Force -ErrorAction SilentlyContinue
                
                foreach ($entry in $entries) {
                    $relativePath = $entry.FullName.Substring($RepoRoot.Length + 1).Replace('\', '/')
                    
                    if (Test-ShouldIgnore -RelativePath $relativePath -IgnorePatterns $IgnorePatterns) {
                        continue
                    }
                    
                    try {
                        if ($entry.PSIsContainer) {
                            if (-not $seenDirs.ContainsKey($relativePath)) {
                                $dirInfo = @{
                                    path = $relativePath
                                    name = $entry.Name
                                    type = "directory"
                                    depth = $Depth
                                    lastModified = $entry.LastWriteTime.ToUniversalTime().ToString("o")
                                    created = $entry.CreationTime.ToUniversalTime().ToString("o")
                                }
                                $inventory.directories += $dirInfo
                                $dirCount++
                                $seenDirs[$relativePath] = $true
                            }
                            Scan-Directory -DirPath $entry.FullName -Depth ($Depth + 1)
                        } else {
                            $allFiles += $relativePath
                        }
                    } catch {
                        continue
                    }
                }
            } catch {
                return
            }
        }
        
        Scan-Directory -DirPath $RepoRoot -Depth 0
    }
    
    # Process all files
    foreach ($filePath in $allFiles) {
        $fullPath = Join-Path $RepoRoot $filePath
        if (Test-Path $fullPath) {
            try {
                $file = Get-Item $fullPath -Force -ErrorAction SilentlyContinue
                if ($file -and -not $file.PSIsContainer) {
                    $dirPath = Split-Path -Parent $filePath
                    $depth = ($filePath -split '[\\/]').Count - 1
                    
                    # Add directory if not seen
                    $currentDir = ""
                    $pathParts = $filePath -split '[\\/]'
                    for ($i = 0; $i < $pathParts.Count - 1; $i++) {
                        if ($i -eq 0) {
                            $currentDir = $pathParts[$i]
                        } else {
                            $currentDir = $currentDir + "/" + $pathParts[$i]
                        }
                        if (-not $seenDirs.ContainsKey($currentDir)) {
                            $dirInfo = @{
                                path = $currentDir
                                name = $pathParts[$i]
                                type = "directory"
                                depth = $i
                                lastModified = $file.LastWriteTime.ToUniversalTime().ToString("o")
                                created = $file.CreationTime.ToUniversalTime().ToString("o")
                            }
                            $inventory.directories += $dirInfo
                            $dirCount++
                            $seenDirs[$currentDir] = $true
                        }
                    }
                    
                    # Add file
                    $fileInfo = @{
                        path = $filePath
                        name = $file.Name
                        type = "file"
                        size = $file.Length
                        extension = if ($file.Extension) { $file.Extension.Substring(1) } else { "" }
                        depth = $depth
                        lastModified = $file.LastWriteTime.ToUniversalTime().ToString("o")
                        created = $file.CreationTime.ToUniversalTime().ToString("o")
                    }
                    $inventory.files += $fileInfo
                    $fileCount++
                    $totalSize += $file.Length
                }
            } catch {
                continue
            }
        }
    }
    
    # Sort results
    $inventory.files = $inventory.files | Sort-Object -Property path
    $inventory.directories = $inventory.directories | Sort-Object -Property path
    
    # Update metadata
    $inventory.metadata.totalFiles = $fileCount
    $inventory.metadata.totalDirectories = $dirCount
    $inventory.metadata.totalSize = $totalSize
    
    return $inventory
}

# ======================================================
# Main Execution
# ======================================================

if (-not $Quiet) {
    Write-Info "Starting repository file inventory generation..."
    Write-Info "Repository root: $RepoRoot"
}

# Get ignore patterns
$ignorePatterns = Get-GitIgnorePatterns -RepoRoot $RepoRoot
if (-not $Quiet) {
    Write-Info "Loaded $($ignorePatterns.Count) .gitignore patterns"
}

# Generate inventory
if (-not $Quiet) {
    Write-Info "Scanning repository..."
}
$inventory = Get-RepositoryInventory -RepoRoot $RepoRoot -IgnorePatterns $ignorePatterns

# Save to file
if (-not $Quiet) {
    Write-Info "Saving inventory to: $OutputPath"
}
$savedPath = Save-Json -Data $inventory -Path $OutputPath

if (-not $Quiet) {
    Write-Ok "Inventory generated successfully!"
    Write-Info "  Files: $($inventory.metadata.totalFiles)"
    Write-Info "  Directories: $($inventory.metadata.totalDirectories)"
    Write-Info "  Total size: $([math]::Round($inventory.metadata.totalSize / 1MB, 2)) MB"
    Write-Info "  Output: $savedPath"
}

# Return inventory for use in other scripts
return $inventory
