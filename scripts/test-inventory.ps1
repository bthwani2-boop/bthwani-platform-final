# Test script to verify inventory system
$RepoRoot = $PWD
Write-Host "Testing inventory system..." -ForegroundColor Cyan
Write-Host "Repository: $RepoRoot" -ForegroundColor Green

# Test 1: Check git
Write-Host "`n[Test 1] Checking git..." -ForegroundColor Yellow
$gitFiles = git ls-files 2>&1
if ($LASTEXITCODE -eq 0) {
    $count = ($gitFiles | Measure-Object -Line).Lines
    Write-Host "✅ Git working: $count tracked files" -ForegroundColor Green
} else {
    Write-Host "❌ Git failed: $gitFiles" -ForegroundColor Red
    exit 1
}

# Test 2: Check script exists
Write-Host "`n[Test 2] Checking scripts..." -ForegroundColor Yellow
$script = Join-Path $RepoRoot "scripts\generate-complete-file-inventory.ps1"
if (Test-Path $script) {
    Write-Host "✅ Script exists: $script" -ForegroundColor Green
} else {
    Write-Host "❌ Script not found: $script" -ForegroundColor Red
    exit 1
}

# Test 3: Try to run script
Write-Host "`n[Test 3] Running inventory generation..." -ForegroundColor Yellow
try {
    & $script -ErrorAction Stop
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Script executed successfully" -ForegroundColor Green
    } else {
        Write-Host "⚠️ Script exited with code: $LASTEXITCODE" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Script error: $_" -ForegroundColor Red
}

# Test 4: Check output files
Write-Host "`n[Test 4] Checking output files..." -ForegroundColor Yellow
$jsonFile = Join-Path $RepoRoot "registry\FILE_INVENTORY_COMPLETE.json"
$txtFile = Join-Path $RepoRoot "registry\FILE_INVENTORY_COMPLETE.txt"

if (Test-Path $jsonFile) {
    $info = Get-Item $jsonFile
    Write-Host "✅ JSON file exists: $($info.Length) bytes" -ForegroundColor Green
    try {
        $content = Get-Content $jsonFile -Raw | ConvertFrom-Json
        Write-Host "   Files in inventory: $($content.statistics.totalFiles)" -ForegroundColor Gray
    } catch {
        Write-Host "   ⚠️ Could not parse JSON" -ForegroundColor Yellow
    }
} else {
    Write-Host "❌ JSON file not found: $jsonFile" -ForegroundColor Red
}

if (Test-Path $txtFile) {
    $info = Get-Item $txtFile
    Write-Host "✅ TXT file exists: $($info.Length) bytes" -ForegroundColor Green
} else {
    Write-Host "❌ TXT file not found: $txtFile" -ForegroundColor Red
}

Write-Host "`n✅ Testing complete!" -ForegroundColor Green
