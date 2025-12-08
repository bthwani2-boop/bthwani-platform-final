# Fixed version - no emoji, proper git ls-files handling
param(
    [string]$OutputPath = "registry/FILE_INVENTORY_COMPLETE.json",
    [string]$TextOutputPath = "registry/FILE_INVENTORY_COMPLETE.txt",
    [switch]$IncludeUntracked,
    [switch]$Verbose
)

$ErrorActionPreference = "Continue"
$RepoRoot = Get-Location | Select-Object -ExpandProperty Path

# Verify we're in a git repo
if (-not (Test-Path (Join-Path $RepoRoot ".git"))) {
    Write-Error "Not a git repository. Please run from repository root."
    exit 1
}

Write-Host ""
Write-Host "[INFO] BThwani Platform - Complete File Inventory" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "Repository: $RepoRoot" -ForegroundColor Green
Write-Host "Output: $OutputPath" -ForegroundColor Green

# Ensure output directory exists
$OutputDir = Split-Path $OutputPath -Parent
if ($OutputDir -and -not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Path $OutputDir -Force | Out-Null
}

# Get tracked files from git
Write-Host ""
Write-Host "[SCAN] Scanning tracked files (git ls-files)..." -ForegroundColor Yellow

$gitOutput = & git ls-files --full-name 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Error "Failed to get git tracked files"
    exit 1
}

# Convert to array
$TrackedFiles = @()
if ($gitOutput) {
    if ($gitOutput -is [array]) {
        $TrackedFiles = $gitOutput | Where-Object { $_.Trim() -ne '' }
    } else {
        $TrackedFiles = ($gitOutput -split "`r?`n") | Where-Object { $_.Trim() -ne '' }
    }
}

$FileCount = $TrackedFiles.Count
Write-Host "   Found $FileCount tracked files" -ForegroundColor Gray

# Get untracked files if requested
$UntrackedFiles = @()
if ($IncludeUntracked) {
    Write-Host ""
    Write-Host "[SCAN] Scanning untracked files..." -ForegroundColor Yellow
    $untrackedOutput = & git ls-files --others --exclude-standard --full-name 2>&1
    if ($untrackedOutput) {
        if ($untrackedOutput -is [array]) {
            $UntrackedFiles = $untrackedOutput | Where-Object { $_.Trim() -ne '' }
        } else {
            $UntrackedFiles = ($untrackedOutput -split "`r?`n") | Where-Object { $_.Trim() -ne '' }
        }
        Write-Host "   Found $($UntrackedFiles.Count) untracked files" -ForegroundColor Gray
    }
}

# Process files
$Files = @()
$Processed = 0
$Errors = @()

Write-Host ""
Write-Host "[PROCESS] Processing files..." -ForegroundColor Yellow

foreach ($file in $TrackedFiles) {
    $Processed++
    if ($Processed % 1000 -eq 0) {
        Write-Host "   Processed $Processed / $FileCount files..." -ForegroundColor Gray
    }
    
    $FullPath = Join-Path $RepoRoot $file
    if (-not (Test-Path $FullPath)) {
        if ($Verbose) { Write-Warning "File not found: $file" }
        continue
    }
    
    try {
        $FileInfo = Get-Item $FullPath -ErrorAction Stop
        $DirPath = if ($FileInfo.DirectoryName) {
            $FileInfo.DirectoryName.Replace($RepoRoot, '').TrimStart('\', '/').Replace('\', '/')
        } else { '' }
        
        $FileData = @{
            path = $file
            name = $FileInfo.Name
            extension = if ($FileInfo.Extension) { $FileInfo.Extension } else { '' }
            size = $FileInfo.Length
            sizeKB = [math]::Round($FileInfo.Length / 1KB, 2)
            sizeMB = [math]::Round($FileInfo.Length / 1MB, 4)
            created = $FileInfo.CreationTimeUtc.ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
            modified = $FileInfo.LastWriteTimeUtc.ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
            directory = $DirPath
            tracked = $true
        }
        
        # Try to get line count for text files
        $ext = $FileInfo.Extension.ToLower()
        $textExts = @('.ts', '.tsx', '.js', '.jsx', '.json', '.md', '.yaml', '.yml', '.xml', '.html', '.css', '.scss', '.txt', '.ps1', '.sh', '.py', '.sql', '.config', '.gitignore', '.prettierrc', '.eslintrc', '.dockerfile', '.rego', '.mdc', '.csv')
        
        if ($textExts -contains $ext -or $file -match '\.(env|gitignore|prettierrc|eslintrc)$') {
            try {
                $content = Get-Content $FullPath -Raw -ErrorAction SilentlyContinue
                if ($null -ne $content) {
                    $FileData.lineCount = ($content -split "`n").Count
                    $FileData.isBinary = $false
                } else {
                    $FileData.isBinary = $true
                }
            } catch {
                $FileData.isBinary = $true
            }
        } else {
            $FileData.isBinary = $true
        }
        
        $Files += $FileData
        
    } catch {
        $Errors += "Error processing $file : $_"
        if ($Verbose) {
            Write-Warning "   [WARN] $file : $_"
        }
    }
}

# Process untracked files if requested
if ($IncludeUntracked -and $UntrackedFiles.Count -gt 0) {
    Write-Host ""
    Write-Host "[PROCESS] Processing untracked files..." -ForegroundColor Yellow
    foreach ($file in $UntrackedFiles) {
        $FullPath = Join-Path $RepoRoot $file
        if (-not (Test-Path $FullPath)) { continue }
        
        try {
            $FileInfo = Get-Item $FullPath -ErrorAction Stop
            $DirPath = if ($FileInfo.DirectoryName) {
                $FileInfo.DirectoryName.Replace($RepoRoot, '').TrimStart('\', '/').Replace('\', '/')
            } else { '' }
            
            $FileData = @{
                path = $file
                name = $FileInfo.Name
                extension = if ($FileInfo.Extension) { $FileInfo.Extension } else { '' }
                size = $FileInfo.Length
                sizeKB = [math]::Round($FileInfo.Length / 1KB, 2)
                modified = $FileInfo.LastWriteTimeUtc.ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
                directory = $DirPath
                tracked = $false
            }
            
            $Files += $FileData
        } catch {
            $Errors += "Error processing untracked $file : $_"
        }
    }
}

# Sort by path
$Files = $Files | Sort-Object -Property path

# Calculate statistics
$TotalSize = ($Files | Measure-Object -Property size -Sum).Sum
$TotalSizeKB = [math]::Round($TotalSize / 1KB, 2)
$TotalSizeMB = [math]::Round($TotalSize / 1MB, 2)
$TotalSizeGB = [math]::Round($TotalSize / 1GB, 4)

# Group by extension
$ByExtension = $Files | Group-Object -Property extension | 
    Select-Object @{Name='extension';Expression={if($_.Name) {$_.Name} else {'(no extension)'}}}, 
                  @{Name='count';Expression={$_.Count}},
                  @{Name='totalSizeKB';Expression={[math]::Round(($_.Group | Measure-Object -Property size -Sum).Sum / 1KB, 2)}} |
    Sort-Object -Property count -Descending

# Group by top-level directory
$ByTopDir = $Files | ForEach-Object {
    $parts = $_.path -split '/'
    if ($parts.Count -gt 1) { $parts[0] } else { '(root)' }
} | Group-Object | 
    Select-Object @{Name='directory';Expression={$_.Name}},
                  @{Name='count';Expression={$_.Count}} |
    Sort-Object -Property count -Descending

# Get git info
$gitCommit = & git rev-parse HEAD 2>$null
$gitBranch = & git rev-parse --abbrev-ref HEAD 2>$null

# Create inventory
$Inventory = @{
    metadata = @{
        generatedAt = (Get-Date -Format "yyyy-MM-ddTHH:mm:ss.fffZ")
        generatedBy = "scripts/generate-inventory-fixed.ps1"
        repositoryRoot = $RepoRoot
        gitCommit = if ($gitCommit) { $gitCommit } else { $null }
        gitBranch = if ($gitBranch) { $gitBranch } else { $null }
        version = "1.0.0"
    }
    statistics = @{
        totalFiles = $Files.Count
        trackedFiles = ($Files | Where-Object { $_.tracked }).Count
        untrackedFiles = ($Files | Where-Object { -not $_.tracked }).Count
        totalSizeBytes = $TotalSize
        totalSizeKB = $TotalSizeKB
        totalSizeMB = $TotalSizeMB
        totalSizeGB = $TotalSizeGB
        errors = $Errors.Count
    }
    summary = @{
        byExtension = $ByExtension | Select-Object -First 20
        byTopDirectory = $ByTopDir | Select-Object -First 20
    }
    files = $Files
}

# Write JSON file
Write-Host ""
Write-Host "[WRITE] Writing inventory..." -ForegroundColor Yellow
$FullOutputPath = Join-Path $RepoRoot $OutputPath
$JsonContent = $Inventory | ConvertTo-Json -Depth 10
$Utf8NoBom = New-Object System.Text.UTF8Encoding $false
[System.IO.File]::WriteAllText($FullOutputPath, $JsonContent, $Utf8NoBom)

# Write text file with just paths
Write-Host "[WRITE] Writing paths list..." -ForegroundColor Yellow
$FullTextPath = Join-Path $RepoRoot $TextOutputPath
$PathsContent = $Files | ForEach-Object { $_.path } -Join "`n"
[System.IO.File]::WriteAllText($FullTextPath, $PathsContent, $Utf8NoBom)

# Display summary
Write-Host ""
Write-Host "[SUCCESS] Inventory Generation Complete!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green
Write-Host "[STATS] Statistics:" -ForegroundColor Cyan
Write-Host "   Total Files: $($Files.Count)" -ForegroundColor White
Write-Host "   Tracked: $(($Files | Where-Object { $_.tracked }).Count)" -ForegroundColor White
Write-Host "   Untracked: $(($Files | Where-Object { -not $_.tracked }).Count)" -ForegroundColor White
Write-Host "   Total Size: $TotalSizeMB MB ($TotalSizeGB GB)" -ForegroundColor White
Write-Host "   Errors: $($Errors.Count)" -ForegroundColor $(if($Errors.Count -gt 0){"Yellow"}else{"Green"})

if ($ByExtension.Count -gt 0) {
    Write-Host ""
    Write-Host "[TOP] Top 10 File Types:" -ForegroundColor Cyan
    $ByExtension | Select-Object -First 10 | ForEach-Object {
        Write-Host "   $($_.extension): $($_.count) files ($($_.totalSizeKB) KB)" -ForegroundColor Gray
    }
}

Write-Host ""
Write-Host "[OUTPUT] Output Files:" -ForegroundColor Cyan
Write-Host "   JSON: $FullOutputPath" -ForegroundColor White
Write-Host "   TXT:  $FullTextPath" -ForegroundColor White
Write-Host ""

if ($Errors.Count -gt 0 -and $Verbose) {
    Write-Host "[ERRORS] Errors:" -ForegroundColor Yellow
    $Errors | Select-Object -First 10 | ForEach-Object {
        Write-Host "   $_" -ForegroundColor Red
    }
}

exit 0
