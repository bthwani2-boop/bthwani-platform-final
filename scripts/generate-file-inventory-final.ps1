# Final working version - ensures file creation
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
    Write-Host "[INFO] Created output directory: $OutputDir" -ForegroundColor Gray
}

# Get tracked files from git
Write-Host ""
Write-Host "[SCAN] Scanning tracked files (git ls-files)..." -ForegroundColor Yellow

try {
    $gitOutput = & git ls-files --full-name 2>&1
    if ($LASTEXITCODE -ne 0) {
        throw "git ls-files failed with exit code $LASTEXITCODE"
    }
} catch {
    Write-Error "Failed to get git tracked files: $_"
    exit 1
}

# Convert to array
$TrackedFiles = @()
if ($gitOutput) {
    if ($gitOutput -is [array]) {
        $TrackedFiles = $gitOutput | Where-Object { $null -ne $_ -and $_.ToString().Trim() -ne '' }
    } else {
        $TrackedFiles = ($gitOutput.ToString() -split "`r?`n") | Where-Object { $_.Trim() -ne '' }
    }
}

$FileCount = $TrackedFiles.Count
Write-Host "   Found $FileCount tracked files" -ForegroundColor Gray

if ($FileCount -eq 0) {
    Write-Warning "No files found in git repository"
    exit 1
}

# Get untracked files if requested
$UntrackedFiles = @()
if ($IncludeUntracked) {
    Write-Host ""
    Write-Host "[SCAN] Scanning untracked files..." -ForegroundColor Yellow
    try {
        $untrackedOutput = & git ls-files --others --exclude-standard --full-name 2>&1
        if ($untrackedOutput) {
            if ($untrackedOutput -is [array]) {
                $UntrackedFiles = $untrackedOutput | Where-Object { $null -ne $_ -and $_.ToString().Trim() -ne '' }
            } else {
                $UntrackedFiles = ($untrackedOutput.ToString() -split "`r?`n") | Where-Object { $_.Trim() -ne '' }
            }
            Write-Host "   Found $($UntrackedFiles.Count) untracked files" -ForegroundColor Gray
        }
    } catch {
        Write-Warning "Failed to get untracked files: $_"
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
        
        # Get directory path
        $DirPath = ''
        if ($FileInfo.DirectoryName) {
            $DirPath = $FileInfo.DirectoryName.Replace($RepoRoot, '').TrimStart('\', '/').Replace('\', '/')
        }
        
        # Get file size safely
        $fileSize = 0
        if ($FileInfo.PSObject.Properties.Name -contains 'Length') {
            $fileSize = $FileInfo.Length
        }
        
        # Create file data object
        $FileData = New-Object PSObject -Property @{
            path = $file
            name = $FileInfo.Name
            extension = if ($FileInfo.Extension) { $FileInfo.Extension } else { '' }
            size = $fileSize
            sizeKB = [math]::Round($fileSize / 1KB, 2)
            sizeMB = [math]::Round($fileSize / 1MB, 4)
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
                    Add-Member -InputObject $FileData -MemberType NoteProperty -Name 'lineCount' -Value (($content -split "`n").Count) -Force
                    Add-Member -InputObject $FileData -MemberType NoteProperty -Name 'isBinary' -Value $false -Force
                } else {
                    Add-Member -InputObject $FileData -MemberType NoteProperty -Name 'isBinary' -Value $true -Force
                }
            } catch {
                Add-Member -InputObject $FileData -MemberType NoteProperty -Name 'isBinary' -Value $true -Force
            }
        } else {
            Add-Member -InputObject $FileData -MemberType NoteProperty -Name 'isBinary' -Value $true -Force
        }
        
        $Files += $FileData
        
    } catch {
        $errorMsg = "Error processing $file : $_"
        $Errors += $errorMsg
        if ($Verbose) {
            Write-Warning "   [WARN] $errorMsg"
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
            $DirPath = ''
            if ($FileInfo.DirectoryName) {
                $DirPath = $FileInfo.DirectoryName.Replace($RepoRoot, '').TrimStart('\', '/').Replace('\', '/')
            }
            
            $fileSize = 0
            if ($FileInfo.PSObject.Properties.Name -contains 'Length') {
                $fileSize = $FileInfo.Length
            }
            
            $FileData = New-Object PSObject -Property @{
                path = $file
                name = $FileInfo.Name
                extension = if ($FileInfo.Extension) { $FileInfo.Extension } else { '' }
                size = $fileSize
                sizeKB = [math]::Round($fileSize / 1KB, 2)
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

Write-Host "   Completed processing $($Files.Count) files" -ForegroundColor Gray

# Sort by path
$Files = $Files | Sort-Object -Property path

# Calculate statistics
$TotalSize = 0
if ($Files.Count -gt 0) {
    $sizeSum = $Files | Measure-Object -Property size -Sum -ErrorAction SilentlyContinue
    if ($sizeSum -and $sizeSum.Sum) {
        $TotalSize = $sizeSum.Sum
    }
}

$TotalSizeKB = [math]::Round($TotalSize / 1KB, 2)
$TotalSizeMB = [math]::Round($TotalSize / 1MB, 2)
$TotalSizeGB = [math]::Round($TotalSize / 1GB, 4)

# Group by extension
$ByExtension = @()
try {
    $ByExtension = $Files | Group-Object -Property extension | 
        Select-Object @{Name='extension';Expression={if($_.Name) {$_.Name} else {'(no extension)'}}}, 
                      @{Name='count';Expression={$_.Count}},
                      @{Name='totalSizeKB';Expression={
                          $groupSize = ($_.Group | Measure-Object -Property size -Sum -ErrorAction SilentlyContinue).Sum
                          if ($null -eq $groupSize) { $groupSize = 0 }
                          [math]::Round($groupSize / 1KB, 2)
                      }} |
        Sort-Object -Property count -Descending
} catch {
    Write-Warning "Error grouping by extension: $_"
}

# Group by top-level directory
$ByTopDir = @()
try {
    $ByTopDir = $Files | ForEach-Object {
        $parts = $_.path -split '/'
        if ($parts.Count -gt 1) { $parts[0] } else { '(root)' }
    } | Group-Object | 
        Select-Object @{Name='directory';Expression={$_.Name}},
                      @{Name='count';Expression={$_.Count}} |
        Sort-Object -Property count -Descending
} catch {
    Write-Warning "Error grouping by directory: $_"
}

# Get git info
$gitCommit = $null
$gitBranch = $null
try {
    $gitCommit = & git rev-parse HEAD 2>$null
    $gitBranch = & git rev-parse --abbrev-ref HEAD 2>$null
} catch {
    # Ignore git errors
}

# Create inventory
$Inventory = @{
    metadata = @{
        generatedAt = (Get-Date -Format "yyyy-MM-ddTHH:mm:ss.fffZ")
        generatedBy = "scripts/generate-file-inventory-final.ps1"
        repositoryRoot = $RepoRoot
        gitCommit = if ($gitCommit) { $gitCommit.ToString().Trim() } else { $null }
        gitBranch = if ($gitBranch) { $gitBranch.ToString().Trim() } else { $null }
        version = "1.0.0"
    }
    statistics = @{
        totalFiles = $Files.Count
        trackedFiles = ($Files | Where-Object { $_.tracked -eq $true }).Count
        untrackedFiles = ($Files | Where-Object { $_.tracked -eq $false }).Count
        totalSizeBytes = $TotalSize
        totalSizeKB = $TotalSizeKB
        totalSizeMB = $TotalSizeMB
        totalSizeGB = $TotalSizeGB
        errors = $Errors.Count
    }
    summary = @{
        byExtension = if ($ByExtension) { $ByExtension | Select-Object -First 20 } else { @() }
        byTopDirectory = if ($ByTopDir) { $ByTopDir | Select-Object -First 20 } else { @() }
    }
    files = $Files
}

# Write JSON file
Write-Host ""
Write-Host "[WRITE] Writing inventory..." -ForegroundColor Yellow
$FullOutputPath = Join-Path $RepoRoot $OutputPath

try {
    $JsonContent = $Inventory | ConvertTo-Json -Depth 10 -Compress:$false
    $Utf8NoBom = New-Object System.Text.UTF8Encoding $false
    [System.IO.File]::WriteAllText($FullOutputPath, $JsonContent, $Utf8NoBom)
    Write-Host "   [OK] JSON file written: $FullOutputPath" -ForegroundColor Green
} catch {
    Write-Error "Failed to write JSON file: $_"
    exit 1
}

# Write text file with just paths
Write-Host "[WRITE] Writing paths list..." -ForegroundColor Yellow
$FullTextPath = Join-Path $RepoRoot $TextOutputPath

try {
    $PathsContent = $Files | ForEach-Object { $_.path } -Join "`n"
    [System.IO.File]::WriteAllText($FullTextPath, $PathsContent, $Utf8NoBom)
    Write-Host "   [OK] Text file written: $FullTextPath" -ForegroundColor Green
} catch {
    Write-Warning "Failed to write text file: $_"
}

# Verify files were created
if (-not (Test-Path $FullOutputPath)) {
    Write-Error "JSON file was not created at: $FullOutputPath"
    exit 1
}

$fileInfo = Get-Item $FullOutputPath
Write-Host ""
Write-Host "[SUCCESS] Inventory Generation Complete!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green
Write-Host "[STATS] Statistics:" -ForegroundColor Cyan
Write-Host "   Total Files: $($Files.Count)" -ForegroundColor White
Write-Host "   Tracked: $(($Files | Where-Object { $_.tracked -eq $true }).Count)" -ForegroundColor White
Write-Host "   Untracked: $(($Files | Where-Object { $_.tracked -eq $false }).Count)" -ForegroundColor White
Write-Host "   Total Size: $TotalSizeMB MB ($TotalSizeGB GB)" -ForegroundColor White
Write-Host "   Errors: $($Errors.Count)" -ForegroundColor $(if($Errors.Count -gt 0){"Yellow"}else{"Green"})
Write-Host "   File Size: $([math]::Round($fileInfo.Length/1MB, 2)) MB" -ForegroundColor White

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
