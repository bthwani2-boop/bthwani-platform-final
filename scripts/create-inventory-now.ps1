# Quick inventory creation script
$RepoRoot = $PWD
$OutputPath = Join-Path $RepoRoot "registry\FILE_INVENTORY_COMPLETE.json"
$TextPath = Join-Path $RepoRoot "registry\FILE_INVENTORY_COMPLETE.txt"

Write-Host "Creating inventory..." -ForegroundColor Green

# Get all tracked files
$files = git ls-files
$fileList = @()

foreach ($f in $files) {
    $fullPath = Join-Path $RepoRoot $f
    if (Test-Path $fullPath) {
        $info = Get-Item $fullPath
        $fileList += @{
            path = $f
            size = $info.Length
            modified = $info.LastWriteTimeUtc.ToString("o")
        }
    }
}

$inventory = @{
    metadata = @{
        generatedAt = (Get-Date -Format "o")
        version = "1.0.0"
    }
    statistics = @{
        totalFiles = $fileList.Count
    }
    files = $fileList
}

# Ensure directory exists
$dir = Split-Path $OutputPath -Parent
if (-not (Test-Path $dir)) {
    New-Item -ItemType Directory -Path $dir -Force | Out-Null
}

# Write JSON
$json = $inventory | ConvertTo-Json -Depth 10
[System.IO.File]::WriteAllText($OutputPath, $json, [System.Text.Encoding]::UTF8)

# Write text
$text = $fileList | ForEach-Object { $_.path } -Join "`n"
[System.IO.File]::WriteAllText($TextPath, $text, [System.Text.Encoding]::UTF8)

Write-Host "✅ Created: $OutputPath" -ForegroundColor Green
Write-Host "   Files: $($fileList.Count)" -ForegroundColor White
