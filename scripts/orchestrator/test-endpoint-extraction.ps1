# Test endpoint extraction
$testFile = "services\srv-amn\src\interfaces\controllers\amn-captain.controller.ts"
$content = Get-Content $testFile -Raw

Write-Host "Testing endpoint extraction from: $testFile" -ForegroundColor Cyan
Write-Host ""

$pattern = '@Get'
$escaped = [regex]::Escape($pattern)
$regex = "${escaped}\((?:'([^']+)'|""([^""]+)""|([^)]*))\)"

$matches = [regex]::Matches($content, $regex)
Write-Host "Found $($matches.Count) @Get decorators" -ForegroundColor Green

foreach ($m in $matches) {
    $path = if ($m.Groups[1].Value) { 
        $m.Groups[1].Value 
    } elseif ($m.Groups[2].Value) { 
        $m.Groups[2].Value 
    } else { 
        $m.Groups[3].Value 
    }
    Write-Host "  - Path: '$path'" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Testing @Post..." -ForegroundColor Cyan
$pattern = '@Post'
$escaped = [regex]::Escape($pattern)
$regex = "${escaped}\((?:'([^']+)'|""([^""]+)""|([^)]*))\)"
$matches = [regex]::Matches($content, $regex)
Write-Host "Found $($matches.Count) @Post decorators" -ForegroundColor Green
foreach ($m in $matches) {
    $path = if ($m.Groups[1].Value) { $m.Groups[1].Value } elseif ($m.Groups[2].Value) { $m.Groups[2].Value } else { $m.Groups[3].Value }
    Write-Host "  - Path: '$path'" -ForegroundColor Yellow
}
