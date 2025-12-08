# Test operationId extraction
$testFile = "contracts/services/amn.openapi.yaml"
$content = Get-Content $testFile -Raw

Write-Host "Testing operationId extraction from: $testFile" -ForegroundColor Cyan

# Test 1: Simple pattern
$pattern1 = 'operationId:\s*([^\s\n]+)'
$matches1 = [regex]::Matches($content, $pattern1)
Write-Host "`nPattern 1 (simple): Found $($matches1.Count) matches" -ForegroundColor Yellow
$matches1 | Select-Object -First 5 | ForEach-Object {
    Write-Host "  - $($_.Groups[1].Value)" -ForegroundColor White
}

# Test 2: With indentation
$pattern2 = '(?m)^\s+operationId:\s*([^\s\n]+)'
$matches2 = [regex]::Matches($content, $pattern2)
Write-Host "`nPattern 2 (with indentation): Found $($matches2.Count) matches" -ForegroundColor Yellow
$matches2 | Select-Object -First 5 | ForEach-Object {
    Write-Host "  - $($_.Groups[1].Value)" -ForegroundColor White
}

# Test 3: Extract from specific path
$pathPattern = '(?s)/api/amn/trips:.*?post:.*?operationId:\s*([^\s\n]+)'
$pathMatch = [regex]::Match($content, $pathPattern)
if ($pathMatch.Success) {
    Write-Host "`nPattern 3 (specific path): Found operationId: $($pathMatch.Groups[1].Value)" -ForegroundColor Green
} else {
    Write-Host "`nPattern 3: Not found" -ForegroundColor Red
}

# Test 4: Extract all paths and their operationIds
Write-Host "`nExtracting all paths with operationIds:" -ForegroundColor Cyan
$allPaths = [regex]::Matches($content, '(?m)^\s+(/[^\s:]+):')
foreach ($pathMatch in $allPaths | Select-Object -First 3) {
    $path = $pathMatch.Groups[1].Value
    Write-Host "`n  Path: $path" -ForegroundColor Yellow
    
    # Find operationIds in this path section
    $escapedPath = [regex]::Escape($path)
    $pathSection = [regex]::Match($content, "(?s)${escapedPath}:.*?(?=\s+/|$)")
    if ($pathSection.Success) {
        $opIds = [regex]::Matches($pathSection.Value, 'operationId:\s*([^\s\n]+)')
        Write-Host "    Found $($opIds.Count) operationIds:" -ForegroundColor White
        foreach ($opId in $opIds) {
            Write-Host "      - $($opId.Groups[1].Value)" -ForegroundColor Gray
        }
    }
}
