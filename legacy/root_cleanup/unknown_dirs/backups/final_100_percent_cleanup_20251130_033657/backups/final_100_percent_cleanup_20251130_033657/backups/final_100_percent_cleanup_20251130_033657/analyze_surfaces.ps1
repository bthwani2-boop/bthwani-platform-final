Write-Host "=== ØªØ­Ù„ÙŠÙ„ Ø´Ø§Ù…Ù„ Ù„Ù„Ø£Ø³Ø·Ø­ ÙˆØ§Ù„Ø¹Ù…Ù„ÙŠØ§Øª ===" -ForegroundColor Cyan

# Ù‚Ø±Ø§Ø¡Ø© TRACE_TABLE
\ = Import-Csv "traces/TRACE_TABLE.csv"

# ØªØ¬Ù…ÙŠØ¹ Ø§Ù„Ø¹Ù…Ù„ÙŠØ§Øª Ø­Ø³Ø¨ Ø§Ù„Ø³Ø·Ø­
\ = @{}
\ | Group-Object -Property surface_id | ForEach-Object {
    \ = \.Name
    \ = \.Group | Group-Object -Property operation_id
    \[\] = \
}

# Ø¹Ø±Ø¶ Ø§Ù„Ù†ØªØ§Ø¦Ø¬
foreach (\ in \.Keys | Sort-Object) {
    Write-Host "
=== \ ===" -ForegroundColor Yellow
    Write-Host "Ø¹Ø¯Ø¯ Ø§Ù„Ø¹Ù…Ù„ÙŠØ§Øª: \" -ForegroundColor Green
    
    # Ø¹Ø±Ø¶ Ø£ÙˆÙ„ 10 Ø¹Ù…Ù„ÙŠØ§Øª ÙƒÙ…Ø«Ø§Ù„
    \[\] | Select-Object -First 10 | ForEach-Object {
        Write-Host "  - \" -ForegroundColor White
    }
    
    if (\[\].Count -gt 10) {
        Write-Host "  ... Ùˆ \ Ø¹Ù…Ù„ÙŠØ© Ø¥Ø¶Ø§ÙÙŠØ©" -ForegroundColor Gray
    }
}

Write-Host "
=== Ù…Ù„Ø®Øµ ===
" -ForegroundColor Magenta
Write-Host "Ø¥Ø¬Ù…Ø§Ù„ÙŠ Ø§Ù„Ø£Ø³Ø·Ø­: \" -ForegroundColor Cyan
\ = (\.Values | Measure-Object -Sum Count).Sum
Write-Host "Ø¥Ø¬Ù…Ø§Ù„ÙŠ Ø§Ù„Ø¹Ù…Ù„ÙŠØ§Øª: \" -ForegroundColor Cyan
