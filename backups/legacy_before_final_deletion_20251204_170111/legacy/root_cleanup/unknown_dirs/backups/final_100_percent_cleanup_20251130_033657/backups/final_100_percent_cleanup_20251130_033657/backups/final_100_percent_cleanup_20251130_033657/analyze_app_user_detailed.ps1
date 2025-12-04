Write-Host "=== Ø§Ø³ØªØ®Ø±Ø§Ø¬ Ø¬Ù…ÙŠØ¹ Ø¹Ù…Ù„ÙŠØ§Øª APP-USER Ø§Ù„Ù…ÙØµÙ„Ø© ===" -ForegroundColor Cyan

# Ø§Ø³ØªØ®Ø±Ø§Ø¬ Ø§Ù„Ø¹Ù…Ù„ÙŠØ§Øª Ø§Ù„Ù…ÙØµÙ„Ø© Ù„ÙƒÙ„ Ø®Ø¯Ù…Ø©
\ = Get-Content traces/TRACE_TABLE.csv | Where-Object { \.Split(',')[0] -eq 'APP-USER' } | ForEach-Object { 
    \ = \.Split(',');
    [PSCustomObject]@{
        OperationId = \[3];
        ActionId = \[2];
        Method = \[4];
        Path = \[5];
        Role = \[6];
    }
}

# ØªØµÙ†ÙŠÙ Ø§Ù„Ø¹Ù…Ù„ÙŠØ§Øª
\ = @{
    'AMN_CORE' = \ | Where-Object { \.OperationId -like 'amn_*' -and \.OperationId -notlike '*negotiation*' }
    'AMN_NEGOTIATIONS' = \ | Where-Object { \.OperationId -like '*negotiation*' }
    'USER_AUTH' = \ | Where-Object { \.OperationId -like 'userAuth*' }
    'USER_ONBOARDING' = \ | Where-Object { \.OperationId -like 'userOnboarding*' }
    'USER_DASHBOARD' = \ | Where-Object { \.OperationId -like 'userDashboard*' -or \.OperationId -like 'userHome*' }
    'DSH_STORES' = \ | Where-Object { \.OperationId -like '*store*' -and (\.OperationId -like 'dsh*' -or \.OperationId -like 'dls*') }
    'DSH_PRODUCTS' = \ | Where-Object { \.OperationId -like '*product*' -and (\.OperationId -like 'dsh*' -or \.OperationId -like 'dls*') }
    'DSH_CART' = \ | Where-Object { \.OperationId -like '*cart*' -and (\.OperationId -like 'dsh*' -or \.OperationId -like 'dls*') }
    'DSH_ORDERS' = \ | Where-Object { \.OperationId -like '*order*' -and (\.OperationId -like 'dsh*' -or \.OperationId -like 'dls*') }
    'DSH_CHAT' = \ | Where-Object { \.OperationId -like '*chat*' -and (\.OperationId -like 'dsh*' -or \.OperationId -like 'dls*') }
    'DSH_FEEDBACK' = \ | Where-Object { \.OperationId -like '*feedback*' -and (\.OperationId -like 'dsh*' -or \.OperationId -like 'dls*') }
    'DSH_SLOTS' = \ | Where-Object { \.OperationId -like '*slot*' -and (\.OperationId -like 'dsh*' -or \.OperationId -like 'dls*') }
    'WLT_WALLET' = \ | Where-Object { \.OperationId -like '*wallet*' -and \.OperationId -like 'wlt*' }
    'WLT_PAYMENTS' = \ | Where-Object { \.OperationId -like '*payment*' -and \.OperationId -like 'wlt*' }
    'WLT_INTENTS' = \ | Where-Object { \.OperationId -like '*intent*' -and \.OperationId -like 'wlt*' }
    'ARB_OFFERS' = \ | Where-Object { \.OperationId -like '*offer*' -and \.OperationId -like 'arb*' }
    'ARB_BOOKINGS' = \ | Where-Object { \.OperationId -like '*booking*' -and \.OperationId -like 'arb*' }
    'ARB_CHAT' = \ | Where-Object { \.OperationId -like '*chat*' -and \.OperationId -like 'arb*' }
    'ARB_AMENDMENTS' = \ | Where-Object { \.OperationId -like '*amendment*' -and \.OperationId -like 'arb*' }
    'USER_PROFILE' = \ | Where-Object { \.OperationId -like 'userProfile*' }
    'USER_SETTINGS' = \ | Where-Object { \.OperationId -like 'userSettings*' }
    'USER_NOTIFICATIONS' = \ | Where-Object { \.OperationId -like 'userNotifications*' }
    'USER_SUPPORT' = \ | Where-Object { \.OperationId -like 'userSupport*' }
    'USER_SUBSCRIPTION' = \ | Where-Object { \.OperationId -like 'userSubscription*' }
    'USER_PROMOTIONS' = \ | Where-Object { \.OperationId -like 'userPromotions*' }
    'OTHER' = \ | Where-Object { 
        \.OperationId -notlike 'amn_*' -and
        \.OperationId -notlike 'userAuth*' -and
        \.OperationId -notlike 'userOnboarding*' -and
        \.OperationId -notlike 'userDashboard*' -and
        \.OperationId -notlike 'userHome*' -and
        \.OperationId -notlike 'dsh*' -and
        \.OperationId -notlike 'dls*' -and
        \.OperationId -notlike 'wlt*' -and
        \.OperationId -notlike 'arb*' -and
        \.OperationId -notlike 'userProfile*' -and
        \.OperationId -notlike 'userSettings*' -and
        \.OperationId -notlike 'userNotifications*' -and
        \.OperationId -notlike 'userSupport*' -and
        \.OperationId -notlike 'userSubscription*' -and
        \.OperationId -notlike 'userPromotions*'
    }
}

Write-Host "Ø¥Ø¬Ù…Ø§Ù„ÙŠ Ø§Ù„Ø®Ø¯Ù…Ø§Øª: \" -ForegroundColor Green
Write-Host "Ø¥Ø¬Ù…Ø§Ù„ÙŠ Ø§Ù„Ø¹Ù…Ù„ÙŠØ§Øª: \" -ForegroundColor Green
Write-Host ""

foreach (\ in \.Keys | Sort-Object) {
    \ = \[\].Count
    if (\ -gt 0) {
        Write-Host "=== \ (\ Ø¹Ù…Ù„ÙŠØ§Øª) ===" -ForegroundColor Yellow
        \[\] | ForEach-Object { 
            Write-Host "  - \" -ForegroundColor White
        }
        Write-Host ""
    }
}
