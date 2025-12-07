# ======================================================
# Repository File Inventory Generator
# ======================================================
# Generates a complete, live inventory of all files
# and directories in the repository, respecting .gitignore
# ======================================================

param(
    [string]$RepoRoot = $PSScriptRoot + "\..\..",
    [string]$OutputPath = "registry\REPO_FILE_INVENTORY.json",
    [switch]$Quiet = $false
)

# Load logging utilities
$LoggingScript = Join-Path $PSScriptRoot "orchestrator\core\logging.ps1"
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

# Normalize paths
$RepoRoot = (Resolve-Path $RepoRoot).Path
$OutputPath = Join-Path $RepoRoot $OutputPath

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
    
    # Check against patterns
    foreach ($pattern in $IgnorePatterns) {
        if ($RelativePath -match $pattern) {
            return $true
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
    
    function Scan-Directory {
        param(
            [string]$DirPath,
            [int]$Depth = 0
        )
        
        if ($Depth -gt 50) { return } # Prevent infinite recursion
        
        try {
            $entries = Get-ChildItem -Path $DirPath -Force -ErrorAction SilentlyContinue
            
            foreach ($entry in $entries) {
                $relativePath = $entry.FullName.Substring($RepoRoot.Length + 1).Replace('\', '/')
                
                # Skip if should be ignored
                if (Test-ShouldIgnore -RelativePath $relativePath -IgnorePatterns $IgnorePatterns) {
                    continue
                }
                
                try {
                    if ($entry.PSIsContainer) {
                        # Directory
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
                        
                        # Recursively scan subdirectories
                        Scan-Directory -DirPath $entry.FullName -Depth ($Depth + 1)
                    } else {
                        # File
                        $fileInfo = @{
                            path = $relativePath
                            name = $entry.Name
                            type = "file"
                            size = $entry.Length
                            extension = if ($entry.Extension) { $entry.Extension.Substring(1) } else { "" }
                            depth = $Depth
                            lastModified = $entry.LastWriteTime.ToUniversalTime().ToString("o")
                            created = $entry.CreationTime.ToUniversalTime().ToString("o")
                        }
                        $inventory.files += $fileInfo
                        $fileCount++
                        $totalSize += $entry.Length
                    }
                } catch {
                    # Skip files we can't access
                    continue
                }
            }
        } catch {
            # Skip directories we can't access
            return
        }
    }
    
    # Start scanning from repo root
    Scan-Directory -DirPath $RepoRoot -Depth 0
    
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
