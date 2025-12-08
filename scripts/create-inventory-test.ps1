# Simple test to create inventory file
$RepoRoot = "c:\Users\b\Documents\GitHub\bthwani-platform"
Set-Location $RepoRoot

Write-Host "Testing inventory creation..." -ForegroundColor Cyan

# Get files
$files = git ls-files
$fileList = @()

$count = 0
foreach ($f in $files) {
    $count++
    if ($count % 500 -eq 0) {
        Write-Host "Processing $count files..." -ForegroundColor Gray
    }
    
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

# Write file
$outputPath = Join-Path $RepoRoot "registry\FILE_INVENTORY_COMPLETE.json"
$json = $inventory | ConvertTo-Json -Depth 10
[System.IO.File]::WriteAllText($outputPath, $json, [System.Text.Encoding]::UTF8)

Write-Host "File created: $outputPath" -ForegroundColor Green
Write-Host "Total files: $($fileList.Count)" -ForegroundColor White

if (Test-Path $outputPath) {
    $f = Get-Item $outputPath
    Write-Host "File size: $([math]::Round($f.Length/1MB, 2)) MB" -ForegroundColor Cyan
    exit 0
} else {
    Write-Host "ERROR: File not created!" -ForegroundColor Red
    exit 1
}
