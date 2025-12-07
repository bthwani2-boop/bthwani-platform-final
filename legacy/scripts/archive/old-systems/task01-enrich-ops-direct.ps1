# Task-01: إثراء Master_OPERATIONS مباشرة

$opsFile = "registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv"

Write-Host "`nTask-01: Enriching Master_OPERATIONS..." -ForegroundColor Cyan

$lines = Get-Content $opsFile
$header = $lines[0]
$dataLines = $lines[1..($lines.Count-1)]

Write-Host "✓ Reading $($dataLines.Count) operations" -ForegroundColor Green

$updated = 0
$newLines = @($header)

foreach ($line in $dataLines) {
    if (-not $line.Trim()) { continue }
    
    $fields = $line -split ',(?=(?:[^"]*"[^"]*")*[^"]*$)' | ForEach-Object { $_ -replace '^"|"$','' }
    
    # Get indices
    $path = $fields[4]
    $surfaceId = $fields[5]
    $actionId = $fields[7]
    
    $modified = $false
    
    # Fix surface_id if empty or "USER"
    if (-not $surfaceId -or $surfaceId -eq 'USER') {
        if ($path -like '*/admin/*') { $fields[5] = 'DASH-ADMIN'; $modified = $true }
        elseif ($path -like '*/support/*') { $fields[5] = 'DASH-SUPPORT'; $modified = $true }
        elseif ($path -like '*/partner/*') { $fields[5] = 'APP-PARTNER'; $modified = $true }
        elseif ($path -like '*/captain/*' -or $path -like '*/driver/*') { $fields[5] = 'APP-CAPTAIN'; $modified = $true }
        elseif ($path -like '*/field/*') { $fields[5] = 'APP-FIELD'; $modified = $true }
        else { $fields[5] = 'APP-USER'; $modified = $true }
    }
    
    # Fill action_id if empty
    if (-not $actionId) {
        $pathParts = $path -split '/' | Where-Object { $_ -and $_ -notlike ':*' }
        $lastPart = $pathParts[-1]
        $method = $fields[3].ToLower()
        $fields[7] = "${method}_${lastPart}"
        $modified = $true
    }
    
    if ($modified) { $updated++ }
    
    $newLine = ($fields | ForEach-Object { """$_""" }) -join ','
    $newLines += $newLine
}

$newLines -join "`n" | Out-File -FilePath $opsFile -Encoding UTF8 -NoNewline

Write-Host "✅ Enriched $updated operations" -ForegroundColor Green
Write-Host "✅ Saved: $opsFile`n" -ForegroundColor Green

