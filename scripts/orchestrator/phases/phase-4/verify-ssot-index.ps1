# Verify SSOT_INDEX.json has entries field
$json = Get-Content 'registry\SSOT_INDEX.json' -Raw | ConvertFrom-Json
if ($json.entries) {
    Write-Host "✅ entries field exists: $($json.entries.Count) items" -ForegroundColor Green
} else {
    Write-Host "❌ entries field MISSING - will add empty array" -ForegroundColor Red
    # Add entries field
    $json | Add-Member -MemberType NoteProperty -Name "entries" -Value @() -Force
    $json | ConvertTo-Json -Depth 100 | Set-Content 'registry\SSOT_INDEX.json' -Encoding UTF8
    Write-Host "✅ Added entries field" -ForegroundColor Green
}


