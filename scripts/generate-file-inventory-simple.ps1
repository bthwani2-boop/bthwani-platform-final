# Simple File Inventory Generator - Direct execution version
param(
    [string]$RepoRoot = $PWD,
    [string]$OutputPath = "registry/REPO_FILE_INVENTORY.json"
)

$ErrorActionPreference = "Continue"

# Ensure we're in repo root
if (-not (Test-Path (Join-Path $RepoRoot ".git"))) {
    Write-Error "Not a git repository. Please run from repository root."
    exit 1
}

Write-Host "Starting file inventory generation..." -ForegroundColor Green
Write-Host "Repository: $RepoRoot" -ForegroundColor Cyan
Write-Host "Output: $OutputPath" -ForegroundColor Cyan

# Ensure output directory exists
$OutputDir = Split-Path $OutputPath -Parent
if ($OutputDir -and -not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Path $OutputDir -Force | Out-Null
}

# Get all files (respecting .gitignore via git ls-files)
Write-Host "Scanning files using git ls-files..." -ForegroundColor Yellow

$GitFiles = git ls-files --full-name 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Warning "git ls-files failed, falling back to Get-ChildItem"
    $AllItems = Get-ChildItem -Path $RepoRoot -Recurse -File -Force -ErrorAction SilentlyContinue | Where-Object {
        $relPath = $_.FullName.Replace($RepoRoot, '').TrimStart('\', '/')
        $relPath -notmatch '^\.git' -and $relPath -notmatch '\\node_modules\\' -and $relPath -notmatch '\\dist\\' -and $relPath -notmatch '\\\.nx\\'
    }
    $GitFiles = $AllItems | ForEach-Object { $_.FullName.Replace($RepoRoot, '').TrimStart('\', '/').Replace('\', '/') }
}

$Files = @()
$Count = 0

foreach ($file in $GitFiles) {
    $Count++
    if ($Count % 500 -eq 0) {
        Write-Host "  Processed $Count files..." -ForegroundColor Gray
    }
    
    $FullPath = Join-Path $RepoRoot $file
    if (-not (Test-Path $FullPath)) { continue }
    
    try {
        $FileInfo = Get-Item $FullPath -ErrorAction Stop
        $Files += @{
            path = $file
            name = $FileInfo.Name
            extension = $FileInfo.Extension
            size = $FileInfo.Length
            sizeKB = [math]::Round($FileInfo.Length / 1KB, 2)
            modified = $FileInfo.LastWriteTimeUtc.ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
            directory = ($FileInfo.DirectoryName.Replace($RepoRoot, '').TrimStart('\', '/').Replace('\', '/'))
        }
    } catch {
        Write-Warning "Error processing $file : $_"
    }
}

$Files = $Files | Sort-Object -Property path

$Inventory = @{
    metadata = @{
        generatedAt = (Get-Date -Format "yyyy-MM-ddTHH:mm:ss.fffZ")
        generatedBy = "scripts/generate-file-inventory-simple.ps1"
        repositoryRoot = $RepoRoot
        version = "1.0.0"
    }
    statistics = @{
        totalFiles = $Files.Count
        totalSizeBytes = ($Files | Measure-Object -Property size -Sum).Sum
    }
    files = $Files
}

$JsonContent = $Inventory | ConvertTo-Json -Depth 10
$Utf8NoBom = New-Object System.Text.UTF8Encoding $false
$FullOutputPath = Join-Path $RepoRoot $OutputPath
[System.IO.File]::WriteAllText($FullOutputPath, $JsonContent, $Utf8NoBom)

Write-Host "`n✅ Inventory generated successfully!" -ForegroundColor Green
Write-Host "   Files: $($Files.Count)" -ForegroundColor White
Write-Host "   Output: $FullOutputPath" -ForegroundColor White

# Also create text file
$TextPath = $OutputPath -replace '\.json$', '.txt'
$FullTextPath = Join-Path $RepoRoot $TextPath
$PathsContent = $Files | ForEach-Object { $_.path } -Join "`n"
[System.IO.File]::WriteAllText($FullTextPath, $PathsContent, $Utf8NoBom)
Write-Host "   Text:  $FullTextPath" -ForegroundColor White
