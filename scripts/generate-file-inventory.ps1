# ============================================
# BThwani Platform - Complete File Inventory Generator
# ============================================
# Generates a comprehensive inventory of ALL files in the repository
# Respects .gitignore rules and excludes build artifacts
# Automatically updates after every file change via git hooks
# ============================================

param(
    [switch]$Force,
    [string]$OutputPath = "registry/REPO_FILE_INVENTORY.json",
    [switch]$Verbose
)

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"

Write-Host "`n🔍 BThwani Platform - File Inventory Generator" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan

# Get repository root
if ($PSScriptRoot) {
    $RepoRoot = $PSScriptRoot | Split-Path -Parent | Split-Path -Parent
} else {
    # If running directly, use current directory
    $RepoRoot = Get-Location | Select-Object -ExpandProperty Path
    # Try to find .git directory to confirm we're in repo root
    $GitDir = Join-Path $RepoRoot ".git"
    if (-not (Test-Path $GitDir)) {
        # Walk up to find .git
        $Current = $RepoRoot
        while ($Current -and $Current -ne (Split-Path $Current)) {
            if (Test-Path (Join-Path $Current ".git")) {
                $RepoRoot = $Current
                break
            }
            $Current = Split-Path $Current
        }
    }
}
Set-Location $RepoRoot

Write-Host "📁 Repository Root: $RepoRoot" -ForegroundColor Green

# Read .gitignore patterns
$GitIgnorePath = Join-Path $RepoRoot ".gitignore"
$GitIgnorePatterns = @()

if (Test-Path $GitIgnorePath) {
    Write-Host "📋 Reading .gitignore patterns..." -ForegroundColor Yellow
    $GitIgnoreContent = Get-Content $GitIgnorePath -Raw
    $GitIgnoreLines = $GitIgnoreContent -split "`n" | Where-Object { 
        $_ -match '^\s*[^#]' -and $_.Trim() -ne '' 
    }
    
    foreach ($line in $GitIgnoreLines) {
        $pattern = $line.Trim()
        # Convert gitignore patterns to PowerShell-compatible patterns
        if ($pattern -match '^!') {
            # Negation patterns (included files)
            $pattern = $pattern -replace '^!', ''
            $GitIgnorePatterns += @{ Pattern = $pattern; Exclude = $false }
        } else {
            $GitIgnorePatterns += @{ Pattern = $pattern; Exclude = $true }
        }
    }
    Write-Host "   Found $($GitIgnorePatterns.Count) .gitignore patterns" -ForegroundColor Gray
}

# Function to check if a path should be excluded
function Test-ShouldExclude {
    param([string]$FilePath)
    
    $RelativePath = $FilePath.Replace($RepoRoot, '').TrimStart('\', '/')
    
    # Always exclude .git directory
    if ($RelativePath -match '^\.git[/\\]') {
        return $true
    }
    
    # Check against gitignore patterns
    foreach ($rule in $GitIgnorePatterns) {
        $pattern = $rule.Pattern
        
        # Handle directory patterns (ending with /)
        if ($pattern -match '/$') {
            $pattern = $pattern.TrimEnd('/')
            if ($RelativePath -like "$pattern*" -or $RelativePath -like "*\$pattern*" -or $RelativePath -like "*/$pattern*") {
                return $rule.Exclude -eq $true
            }
        }
        # Handle wildcard patterns
        elseif ($pattern -match '\*') {
            if ($RelativePath -like $pattern -or $RelativePath -like "*\$pattern" -or $RelativePath -like "*/$pattern") {
                return $rule.Exclude -eq $true
            }
        }
        # Exact match or prefix match
        else {
            if ($RelativePath -eq $pattern -or $RelativePath -like "$pattern*" -or $RelativePath -like "*\$pattern" -or $RelativePath -like "*/$pattern") {
                return $rule.Exclude -eq $true
            }
        }
    }
    
    return $false
}

# Scan all files
Write-Host "`n🔎 Scanning repository files..." -ForegroundColor Yellow

$AllFiles = @()
$TotalFiles = 0
$ExcludedFiles = 0
$Errors = @()

try {
    # Use Get-ChildItem with -Recurse for comprehensive scan
    $AllItems = Get-ChildItem -Path $RepoRoot -Recurse -File -Force -ErrorAction SilentlyContinue
    
    foreach ($file in $AllItems) {
        $TotalFiles++
        
        if ($TotalFiles % 1000 -eq 0) {
            Write-Host "   Processed $TotalFiles files..." -ForegroundColor Gray
        }
        
        try {
            $RelativePath = $file.FullName.Replace($RepoRoot, '').TrimStart('\', '/').Replace('\', '/')
            
            # Skip if should be excluded
            if (Test-ShouldExclude -FilePath $file.FullName) {
                $ExcludedFiles++
                continue
            }
            
            # Get file metadata
            $FileInfo = @{
                path = $RelativePath
                fullPath = $file.FullName
                name = $file.Name
                extension = $file.Extension
                size = $file.Length
                sizeKB = [math]::Round($file.Length / 1KB, 2)
                sizeMB = [math]::Round($file.Length / 1MB, 4)
                created = $file.CreationTimeUtc.ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
                modified = $file.LastWriteTimeUtc.ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
                directory = $file.DirectoryName.Replace($RepoRoot, '').TrimStart('\', '/').Replace('\', '/')
                isBinary = $false
                lineCount = $null
                encoding = $null
            }
            
            # Try to detect if file is text-based and count lines
            try {
                $ext = $file.Extension.ToLower()
                $textExtensions = @('.ts', '.tsx', '.js', '.jsx', '.json', '.md', '.yaml', '.yml', '.xml', '.html', '.css', '.scss', '.txt', '.ps1', '.sh', '.py', '.sql', '.env', '.config', '.gitignore', '.prettierrc', '.eslintrc', '.dockerfile', '.rego', '.mdc', '.csv')
                
                if ($textExtensions -contains $ext -or $file.Name -match '^\.(env|gitignore|prettierrc|eslintrc)') {
                    # Try to read as text
                    $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
                    if ($null -ne $content) {
                        $FileInfo.isBinary = $false
                        $FileInfo.lineCount = ($content -split "`n").Count
                        $FileInfo.encoding = "UTF-8"
                    } else {
                        $FileInfo.isBinary = $true
                    }
                } else {
                    # Likely binary
                    $FileInfo.isBinary = $true
                }
            } catch {
                $FileInfo.isBinary = $true
            }
            
            $AllFiles += $FileInfo
            
        } catch {
            $Errors += "Error processing $($file.FullName): $_"
            if ($Verbose) {
                Write-Warning "   ⚠️  Error: $($file.FullName)"
            }
        }
    }
} catch {
    Write-Error "Failed to scan repository: $_"
    exit 1
}

# Sort files by path
$AllFiles = $AllFiles | Sort-Object -Property path

# Calculate statistics
$TotalSize = ($AllFiles | Measure-Object -Property size -Sum).Sum
$TotalSizeKB = [math]::Round($TotalSize / 1KB, 2)
$TotalSizeMB = [math]::Round($TotalSize / 1MB, 2)
$TotalSizeGB = [math]::Round($TotalSize / 1GB, 4)

# Group by extension
$ByExtension = $AllFiles | Group-Object -Property extension | 
    Select-Object @{Name='extension';Expression={if($_.Name) {$_.Name} else {'(no extension)'}}}, 
                  @{Name='count';Expression={$_.Count}},
                  @{Name='totalSize';Expression={[math]::Round(($_.Group | Measure-Object -Property size -Sum).Sum / 1KB, 2)}} |
    Sort-Object -Property count -Descending

# Group by directory
$ByDirectory = $AllFiles | Group-Object -Property directory |
    Select-Object @{Name='directory';Expression={if($_.Name) {$_.Name} else {'(root)'}}},
                  @{Name='count';Expression={$_.Count}},
                  @{Name='totalSizeKB';Expression={[math]::Round(($_.Group | Measure-Object -Property size -Sum).Sum / 1KB, 2)}} |
    Sort-Object -Property count -Descending

# Create inventory object
$Inventory = @{
    metadata = @{
        generatedAt = (Get-Date -Format "yyyy-MM-ddTHH:mm:ss.fffZ")
        generatedBy = "scripts/generate-file-inventory.ps1"
        repositoryRoot = $RepoRoot
        version = "1.0.0"
    }
    statistics = @{
        totalFiles = $AllFiles.Count
        totalFilesScanned = $TotalFiles
        excludedFiles = $ExcludedFiles
        totalSizeBytes = $TotalSize
        totalSizeKB = $TotalSizeKB
        totalSizeMB = $TotalSizeMB
        totalSizeGB = $TotalSizeGB
        errors = $Errors.Count
    }
    summary = @{
        byExtension = $ByExtension
        byDirectory = $ByDirectory | Select-Object -First 50  # Top 50 directories
    }
    files = $AllFiles
}

# Ensure output directory exists
$OutputDir = Split-Path $OutputPath -Parent
if (-not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Path $OutputDir -Force | Out-Null
}

# Write inventory to JSON
Write-Host "`n💾 Writing inventory to: $OutputPath" -ForegroundColor Yellow

$JsonContent = $Inventory | ConvertTo-Json -Depth 10 -Compress:$false
$Utf8NoBom = New-Object System.Text.UTF8Encoding $false
[System.IO.File]::WriteAllText((Resolve-Path $OutputPath -ErrorAction SilentlyContinue) ?? (Join-Path $RepoRoot $OutputPath), $JsonContent, $Utf8NoBom)

# Also create a simple text file with just paths (for quick reference)
$TextOutputPath = $OutputPath -replace '\.json$', '.txt'
Write-Host "📄 Writing paths list to: $TextOutputPath" -ForegroundColor Yellow

$PathsContent = $AllFiles | ForEach-Object { $_.path } | Out-String
[System.IO.File]::WriteAllText((Resolve-Path $TextOutputPath -ErrorAction SilentlyContinue) ?? (Join-Path $RepoRoot $TextOutputPath), $PathsContent, $Utf8NoBom)

# Display summary
Write-Host "`n✅ Inventory Generation Complete!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green
Write-Host "📊 Statistics:" -ForegroundColor Cyan
Write-Host "   Total Files: $($AllFiles.Count)" -ForegroundColor White
Write-Host "   Files Scanned: $TotalFiles" -ForegroundColor White
Write-Host "   Excluded: $ExcludedFiles" -ForegroundColor White
Write-Host "   Total Size: $TotalSizeMB MB ($TotalSizeGB GB)" -ForegroundColor White
Write-Host "   Errors: $($Errors.Count)" -ForegroundColor $(if($Errors.Count -gt 0){"Yellow"}else{"Green"})

if ($ByExtension.Count -gt 0) {
    Write-Host "`n📈 Top 10 File Types:" -ForegroundColor Cyan
    $ByExtension | Select-Object -First 10 | ForEach-Object {
        Write-Host "   $($_.extension): $($_.count) files ($($_.totalSize) KB)" -ForegroundColor Gray
    }
}

if ($Errors.Count -gt 0 -and $Verbose) {
    Write-Host "`n⚠️  Errors encountered:" -ForegroundColor Yellow
    $Errors | ForEach-Object { Write-Host "   $_" -ForegroundColor Red }
}

Write-Host "`n📁 Output Files:" -ForegroundColor Cyan
Write-Host "   JSON: $OutputPath" -ForegroundColor White
Write-Host "   TXT:  $TextOutputPath" -ForegroundColor White
Write-Host ""

exit 0
