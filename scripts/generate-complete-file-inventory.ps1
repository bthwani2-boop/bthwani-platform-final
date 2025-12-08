# ============================================
# BThwani Platform - Complete File Inventory Generator (Git-based)
# ============================================
# Uses git ls-files for accurate tracking of all tracked files
# Also scans untracked files (optional)
# ============================================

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

Write-Host "`n[INFO] BThwani Platform - Complete File Inventory" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "Repository: $RepoRoot" -ForegroundColor Green
Write-Host "Output: $OutputPath" -ForegroundColor Green

# Ensure output directory exists
$OutputDir = Split-Path $OutputPath -Parent
if ($OutputDir -and -not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Path $OutputDir -Force | Out-Null
}

# Get tracked files from git
Write-Host "`n[SCAN] Scanning tracked files (git ls-files)..." -ForegroundColor Yellow
$TrackedFilesOutput = git ls-files --full-name 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Error "Failed to get git tracked files: $TrackedFilesOutput"
    exit 1
}

# Convert output to array
$TrackedFiles = @()
if ($TrackedFilesOutput) {
    if ($TrackedFilesOutput -is [array]) {
        $TrackedFiles = $TrackedFilesOutput | Where-Object { $_.Trim() -ne '' }
    } else {
        $TrackedFiles = ($TrackedFilesOutput -split "`n") | Where-Object { $_.Trim() -ne '' }
    }
}

$FileCount = $TrackedFiles.Count
Write-Host "   Found $FileCount tracked files" -ForegroundColor Gray

# Get untracked files if requested
$UntrackedFiles = @()
if ($IncludeUntracked) {
    Write-Host "`n[SCAN] Scanning untracked files..." -ForegroundColor Yellow
    $UntrackedOutput = git ls-files --others --exclude-standard --full-name 2>$null
    if ($UntrackedOutput) {
        $UntrackedFiles = $UntrackedOutput -split "`n" | Where-Object { $_.Trim() -ne '' }
        Write-Host "   Found $($UntrackedFiles.Count) untracked files" -ForegroundColor Gray
    }
}

# Process files
$Files = @()
$Processed = 0
$Errors = @()

Write-Host "`n[PROCESS] Processing files..." -ForegroundColor Yellow

foreach ($file in $TrackedFiles) {
    $Processed++
    if ($Processed % 1000 -eq 0) {
        Write-Host "   Processed $Processed / $FileCount files..." -ForegroundColor Gray
    }
    
    $FullPath = Join-Path $RepoRoot $file
    $fileExists = Test-Path $FullPath
    
    if (-not $fileExists) {
        # File is in Git but not on disk - still include it in inventory
        $fileName = Split-Path $file -Leaf
        $fileDir = Split-Path $file -Parent
        $fileExt = [System.IO.Path]::GetExtension($file)
        
        $FileData = New-Object PSObject -Property @{
            path = $file
            name = $fileName
            extension = if ($fileExt) { $fileExt } else { '' }
            size = 0
            sizeKB = 0
            sizeMB = 0
            created = $null
            modified = $null
            directory = if ($fileDir) { $fileDir.Replace('\', '/') } else { '' }
            tracked = $true
            existsOnDisk = $false
        }
        
        $Files += $FileData
        if ($Verbose) { Write-Warning "File in Git but not on disk: $file" }
        continue
    }
    
    try {
        $FileInfo = Get-Item $FullPath -ErrorAction Stop
        $DirPath = if ($FileInfo.DirectoryName) {
            $FileInfo.DirectoryName.Replace($RepoRoot, '').TrimStart('\', '/').Replace('\', '/')
        } else { '' }
        
        # Ensure we have a valid size
        $fileSize = if ($FileInfo.PSObject.Properties.Name -contains 'Length') {
            $FileInfo.Length
        } else {
            0
        }
        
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
            existsOnDisk = $true
        }
        
        # Try to get line count for text files
        $ext = $FileInfo.Extension.ToLower()
        $textExts = @('.ts', '.tsx', '.js', '.jsx', '.json', '.md', '.yaml', '.yml', '.xml', '.html', '.css', '.scss', '.txt', '.ps1', '.sh', '.py', '.sql', '.config', '.gitignore', '.prettierrc', '.eslintrc', '.dockerfile', '.rego', '.mdc', '.csv', '.yml', '.yaml')
        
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
        $Errors += "Error processing $file : $_"
        if ($Verbose) {
            Write-Warning "   [WARN] $file : $_"
        }
    }
}

# Process untracked files if requested
if ($IncludeUntracked -and $UntrackedFiles.Count -gt 0) {
    Write-Host "`n[PROCESS] Processing untracked files..." -ForegroundColor Yellow
    foreach ($file in $UntrackedFiles) {
        $FullPath = Join-Path $RepoRoot $file
        if (-not (Test-Path $FullPath)) { continue }
        
        try {
            $FileInfo = Get-Item $FullPath -ErrorAction Stop
            $DirPath = if ($FileInfo.DirectoryName) {
                $FileInfo.DirectoryName.Replace($RepoRoot, '').TrimStart('\', '/').Replace('\', '/')
            } else { '' }
            
            # Ensure we have a valid size
            $fileSize = if ($FileInfo.PSObject.Properties.Name -contains 'Length') {
                $FileInfo.Length
            } else {
                0
            }
            
            $FileData = [ordered]@{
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

# Sort by path
$Files = $Files | Sort-Object -Property path

# Calculate statistics - ensure all files have size property
$Files = $Files | ForEach-Object {
    if (-not ($_.PSObject.Properties.Name -contains 'size')) {
        $_ | Add-Member -MemberType NoteProperty -Name 'size' -Value 0 -Force
    }
    $_
}

$TotalSize = if ($Files.Count -gt 0) {
    ($Files | Measure-Object -Property size -Sum -ErrorAction SilentlyContinue).Sum
} else {
    0
}
if ($null -eq $TotalSize) { $TotalSize = 0 }
$TotalSizeKB = [math]::Round($TotalSize / 1KB, 2)
$TotalSizeMB = [math]::Round($TotalSize / 1MB, 2)
$TotalSizeGB = [math]::Round($TotalSize / 1GB, 4)

# Group by extension
$ByExtension = $Files | Group-Object -Property extension | 
    Select-Object @{Name='extension';Expression={if($_.Name) {$_.Name} else {'(no extension)'}}}, 
                  @{Name='count';Expression={$_.Count}},
                  @{Name='totalSizeKB';Expression={
                      $groupSize = ($_.Group | Measure-Object -Property size -Sum -ErrorAction SilentlyContinue).Sum
                      if ($null -eq $groupSize) { $groupSize = 0 }
                      [math]::Round($groupSize / 1KB, 2)
                  }} |
    Sort-Object -Property count -Descending

# Group by top-level directory
$ByTopDir = $Files | ForEach-Object {
    $parts = $_.path -split '/'
    if ($parts.Count -gt 1) { $parts[0] } else { '(root)' }
} | Group-Object | 
    Select-Object @{Name='directory';Expression={$_.Name}},
                  @{Name='count';Expression={$_.Count}} |
    Sort-Object -Property count -Descending

# Create inventory
$Inventory = @{
    metadata = @{
        generatedAt = (Get-Date -Format "yyyy-MM-ddTHH:mm:ss.fffZ")
        generatedBy = "scripts/generate-complete-file-inventory.ps1"
        repositoryRoot = $RepoRoot
        gitCommit = (git rev-parse HEAD 2>$null)
        gitBranch = (git rev-parse --abbrev-ref HEAD 2>$null)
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
Write-Host "`n[WRITE] Writing inventory..." -ForegroundColor Yellow
$FullOutputPath = Join-Path $RepoRoot $OutputPath
$JsonContent = $Inventory | ConvertTo-Json -Depth 10
$Utf8NoBom = New-Object System.Text.UTF8Encoding $false
[System.IO.File]::WriteAllText($FullOutputPath, $JsonContent, $Utf8NoBom)

# Write text file with just paths
Write-Host "[WRITE] Writing paths list..." -ForegroundColor Yellow
$FullTextPath = Join-Path $RepoRoot $TextOutputPath
$pathsArray = $Files | ForEach-Object { $_.path }
$PathsContent = $pathsArray -Join "`n"
try {
    [System.IO.File]::WriteAllText($FullTextPath, $PathsContent, $Utf8NoBom)
    if (Test-Path $FullTextPath) {
        $txtInfo = Get-Item $FullTextPath
        Write-Host "   [OK] Text file written: $([math]::Round($txtInfo.Length/1KB, 2)) KB" -ForegroundColor Green
    } else {
        Write-Warning "Text file was not created"
    }
} catch {
    Write-Warning "Failed to write text file: $_"
}

# Display summary
Write-Host "`n[SUCCESS] Inventory Generation Complete!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green
Write-Host "[STATS] Statistics:" -ForegroundColor Cyan
Write-Host "   Total Files: $($Files.Count)" -ForegroundColor White
Write-Host "   Tracked: $(($Files | Where-Object { $_.tracked }).Count)" -ForegroundColor White
Write-Host "   Untracked: $(($Files | Where-Object { -not $_.tracked }).Count)" -ForegroundColor White
Write-Host "   Total Size: $TotalSizeMB MB ($TotalSizeGB GB)" -ForegroundColor White
Write-Host "   Errors: $($Errors.Count)" -ForegroundColor $(if($Errors.Count -gt 0){"Yellow"}else{"Green"})

if ($ByExtension.Count -gt 0) {
    Write-Host "`n[TOP] Top 10 File Types:" -ForegroundColor Cyan
    $ByExtension | Select-Object -First 10 | ForEach-Object {
        Write-Host "   $($_.extension): $($_.count) files ($($_.totalSizeKB) KB)" -ForegroundColor Gray
    }
}

Write-Host "`n[OUTPUT] Output Files:" -ForegroundColor Cyan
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
