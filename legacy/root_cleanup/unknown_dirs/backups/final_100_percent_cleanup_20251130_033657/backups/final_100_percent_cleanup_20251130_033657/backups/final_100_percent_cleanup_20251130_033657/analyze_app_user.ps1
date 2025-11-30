Write-Host "=== ØªØ­Ù„ÙŠÙ„ ØªÙØµÙŠÙ„ÙŠ Ø´Ø§Ù…Ù„ Ù„ØªØ·Ø¨ÙŠÙ‚ Ø§Ù„Ù…Ø³ØªØ®Ø¯Ù… APP-USER ===" -ForegroundColor Cyan
Write-Host "Ø¹Ø¯Ø¯ Ø§Ù„Ø¹Ù…Ù„ÙŠØ§Øª Ø§Ù„ÙƒÙ„ÙŠ: 1006 Ø¹Ù…Ù„ÙŠØ©" -ForegroundColor Green
Write-Host ""

# Ù‚Ø±Ø§Ø¡Ø© Ø§Ù„Ø¹Ù…Ù„ÙŠØ§Øª
\ = Get-Content "traces/TRACE_TABLE.csv" | Where-Object { \.Split(',')[0] -eq 'APP-USER' } | ForEach-Object {
    \ = \.Split(',')
    [PSCustomObject]@{
        Surface = \[0]
        ScreenId = \[1]
        ActionId = \[2]
        OperationId = \[3]
        Method = \[4]
        Path = \[5]
        Role = \[6]
        TraceOk = \[7]
        Notes = \[8]
    }
}

# ØªØµÙ†ÙŠÙ Ø§Ù„Ø¹Ù…Ù„ÙŠØ§Øª
\ = @{
    'AMN' = \ | Where-Object { \.OperationId -like 'amn_*' }
    'UserAuth' = \ | Where-Object { \.OperationId -like 'userAuth*' }
    'UserProfile' = \ | Where-Object { \.OperationId -like 'userProfile*' }
    'UserSettings' = \ | Where-Object { \.OperationId -like 'userSettings*' }
    'UserNotifications' = \ | Where-Object { \.OperationId -like 'userNotifications*' }
    'UserPayments' = \ | Where-Object { \.OperationId -like 'userPayments*' }
    'UserSupport' = \ | Where-Object { \.OperationId -like 'userSupport*' }
    'UserDashboard' = \ | Where-Object { \.OperationId -like 'userDashboard*' }
    'UserOrders' = \ | Where-Object { \.OperationId -like 'userOrders*' }
    'UserWallet' = \ | Where-Object { \.OperationId -like 'userWallet*' }
    'UserSubscription' = \ | Where-Object { \.OperationId -like 'userSubscription*' }
    'UserPromotions' = \ | Where-Object { \.OperationId -like 'userPromotions*' }
    'Other' = \ | Where-Object { 
        -not (\.OperationId -like 'amn_*') -and
        -not (\.OperationId -like 'userAuth*') -and
        -not (\.OperationId -like 'userProfile*') -and
        -not (\.OperationId -like 'userSettings*') -and
        -not (\.OperationId -like 'userNotifications*') -and
        -not (\.OperationId -like 'userPayments*') -and
        -not (\.OperationId -like 'userSupport*') -and
        -not (\.OperationId -like 'userDashboard*') -and
        -not (\.OperationId -like 'userOrders*') -and
        -not (\.OperationId -like 'userWallet*') -and
        -not (\.OperationId -like 'userSubscription*') -and
        -not (\.OperationId -like 'userPromotions*')
    }
}

foreach (\ in \.Keys | Sort-Object) {
    Write-Host "
=== \ Service ===" -ForegroundColor Yellow
    Write-Host "Ø¹Ø¯Ø¯ Ø§Ù„Ø¹Ù…Ù„ÙŠØ§Øª: \" -ForegroundColor Green
    
    \[\] | ForEach-Object {
        Write-Host "  - \" -ForegroundColor White
    }
}

Write-Host "
=== Ù…Ù„Ø®Øµ Ø§Ù„Ø®Ø¯Ù…Ø§Øª ===" -ForegroundColor Magenta
\.Keys | Sort-Object | ForEach-Object {
    Write-Host "\: \ operations"
}
