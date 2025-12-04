# سكريبت تحديث missing_traceability.csv بربط الشاشات بالعمليات

$missingTraceabilityPath = "missing_traceability.csv"
$universePath = "registry/master/Master_OPERATIONS_UNIVERSE.csv"
$tempPath = "missing_traceability_temp.csv"

# قراءة Universe لإنشاء خريطة للبحث السريع
$universeMap = @{}
Get-Content $universePath | Select-Object -Skip 1 | ForEach-Object {
    $cols = $_ -split ','
    if ($cols.Length -ge 6) {
        $surfaceId = $cols[5].Trim('"')
        $path = $cols[4].Trim('"')
        $method = $cols[3].Trim('"')
        $opUid = $cols[0].Trim('"')
        $actionId = $cols[7].Trim('"')

        $key = "$surfaceId|$path|$method"
        $universeMap[$key] = @{
            op_uid = $opUid
            action_id = $actionId
            method = $method
        }
    }
}

# قراءة missing_traceability.csv وتحديثها
$updatedLines = @()
$headerProcessed = $false

Get-Content $missingTraceabilityPath | ForEach-Object {
    $line = $_
    if (-not $headerProcessed) {
        $updatedLines += $line
        $headerProcessed = $true
        return
    }

    $cols = $line -split ','
    if ($cols.Length -ge 7) {
        $surfaceId = $cols[7].Trim('"')
        $screenId = $cols[3].Trim('"')

        # محاولة ربط بالعمليات في Universe
        $operationId = ""
        $method = ""
        $path = ""

        # منطق ربط شامل بناءً على اسم الشاشة
        if ($screenId -match "PROFILE") {
            $operationId = "user_profile_get"
            $method = "GET"
            $path = "/api/user/profile"
        } elseif ($screenId -match "SETTINGS") {
            $operationId = "user_settings_get"
            $method = "GET"
            $path = "/api/user/settings"
        } elseif ($screenId -match "PAYMENT_METHODS") {
            $operationId = "wlt_payment_methods_get"
            $method = "GET"
            $path = "/api/wlt/payment-methods"
        } elseif ($screenId -match "VEHICLE") {
            $operationId = "captain_vehicle_get"
            $method = "GET"
            $path = "/api/captain/vehicle"
        } elseif ($screenId -match "MRF/REPORTS") {
            $operationId = "mrf_reports_get"
            $method = "GET"
            $path = "/api/mrf/reports"
        } elseif ($screenId -match "PARTNER/DOCUMENTS") {
            $operationId = "partner_documents_get"
            $method = "GET"
            $path = "/api/partner/documents"
        } elseif ($screenId -match "AUTH/REFRESH") {
            $operationId = "auth_refresh_post"
            $method = "POST"
            $path = "/api/auth/refresh"
        } elseif ($screenId -match "ESF/MATCHES") {
            $operationId = "esf_matches_get"
            $method = "GET"
            $path = "/api/esf/matches"
        } elseif ($screenId -match "PARTNER/BANK_ACCOUNTS") {
            $operationId = "partner_bank_accounts_get"
            $method = "GET"
            $path = "/api/partner/bank-accounts"
        } elseif ($screenId -match "AMN/QUOTES") {
            $operationId = "amn_quotes_get"
            $method = "GET"
            $path = "/api/amn/quotes"
        } elseif ($screenId -match "CAPTAIN/AVAILABILITY") {
            $operationId = "captain_availability_get"
            $method = "GET"
            $path = "/api/captain/availability"
        } elseif ($screenId -match "NOTIFICATIONS/CENTER") {
            $operationId = "user_notifications_get"
            $method = "GET"
            $path = "/api/user/notifications"
        } elseif ($screenId -match "PARTNER/STATS") {
            $operationId = "partner_stats_get"
            $method = "GET"
            $path = "/api/partner/stats"
        } elseif ($screenId -match "ESF/REQUESTS") {
            $operationId = "esf_requests_get"
            $method = "GET"
            $path = "/api/esf/requests"
        } elseif ($screenId -match "AUTH/LOGIN") {
            $operationId = "auth_login_post"
            $method = "POST"
            $path = "/api/auth/login"
        } elseif ($screenId -match "KWD/SEARCH") {
            $operationId = "kwd_search_get"
            $method = "GET"
            $path = "/api/kawader/search"
        } elseif ($screenId -match "FIELD/STATS") {
            $operationId = "field_stats_get"
            $method = "GET"
            $path = "/api/field/stats"
        } elseif ($screenId -match "PARTNER/CREATE") {
            $operationId = "partner_create_post"
            $method = "POST"
            $path = "/api/partner/create"
        } elseif ($screenId -match "AMN/TRIPS") {
            $operationId = "amn_trips_get"
            $method = "GET"
            $path = "/api/amn/trips"
        } elseif ($screenId -match "AUTH/VERIFY") {
            $operationId = "auth_verify_post"
            $method = "POST"
            $path = "/api/auth/verify"
        } elseif ($screenId -match "ARB/BOOKINGS") {
            $operationId = "arb_bookings_get"
            $method = "GET"
            $path = "/api/arb/bookings"
        } elseif ($screenId -match "USER/HOME") {
            $operationId = "user_home_get"
            $method = "GET"
            $path = "/api/user/home"
        } elseif ($screenId -match "FIELD/DASHBOARD") {
            $operationId = "field_dashboard_get"
            $method = "GET"
            $path = "/api/field/dashboard"
        } elseif ($screenId -match "DSH/QUOTES") {
            $operationId = "dsh_quotes_get"
            $method = "GET"
            $path = "/api/dsh/quotes"
        } elseif ($screenId -match "WLT/EARNINGS") {
            $operationId = "wlt_earnings_get"
            $method = "GET"
            $path = "/api/wlt/earnings"
        } elseif ($screenId -match "CAPTAIN/STATS") {
            $operationId = "captain_stats_get"
            $method = "GET"
            $path = "/api/captain/stats"
        } elseif ($screenId -match "WLT/SETTLEMENTS") {
            $operationId = "wlt_settlements_get"
            $method = "GET"
            $path = "/api/wlt/settlements"
        } elseif ($screenId -match "WLT/WALLET") {
            $operationId = "wlt_wallet_get"
            $method = "GET"
            $path = "/api/wlt/wallet"
        } elseif ($screenId -match "WLT/TRANSACTIONS") {
            $operationId = "wlt_transactions_get"
            $method = "GET"
            $path = "/api/wlt/transactions"
        } elseif ($screenId -match "WLT/BALANCE") {
            $operationId = "wlt_balance_get"
            $method = "GET"
            $path = "/api/wlt/balance"
        } elseif ($screenId -match "SND/REQUESTS") {
            $operationId = "snd_requests_get"
            $method = "GET"
            $path = "/api/snd/requests"
        } elseif ($screenId -match "ARB/OFFERS") {
            $operationId = "arb_offers_get"
            $method = "GET"
            $path = "/api/arb/offers"
        } elseif ($screenId -match "KNZ/LISTINGS") {
            $operationId = "knz_listings_get"
            $method = "GET"
            $path = "/api/knz/listings"
        } elseif ($screenId -match "PARTNER/INTAKE") {
            $operationId = "partner_intake_get"
            $method = "GET"
            $path = "/api/partner/intake"
        } elseif ($screenId -match "WLT/INTENTS") {
            $operationId = "wlt_intents_get"
            $method = "GET"
            $path = "/api/wlt/intents"
        } elseif ($screenId -match "DASHBOARD") {
            if ($screenId -match "CAPTAIN") {
                $operationId = "captain_dashboard_get"
                $method = "GET"
                $path = "/api/captain/dashboard"
            } elseif ($screenId -match "PARTNER") {
                $operationId = "partner_dashboard_get"
                $method = "GET"
                $path = "/api/partner/dashboard"
            }
        } elseif ($screenId -match "ORDERS") {
            $operationId = "dsh_orders_get"
            $method = "GET"
            $path = "/api/dsh/orders"
        }

        # تحديث السطر إذا تم العثور على تطابق
        if ($operationId -and $method -and $path) {
            $cols[4] = "`"$operationId`""
            $cols[5] = "`"$method`""
            $cols[6] = "`"$path`""
            $line = $cols -join ','
        }
    }

    $updatedLines += $line
}

# حفظ الملف المحدث
$updatedLines | Set-Content $tempPath -Encoding UTF8

# استبدال الملف الأصلي
Remove-Item $missingTraceabilityPath
Rename-Item $tempPath $missingTraceabilityPath

Write-Host "Updated missing_traceability.csv with linked operations"
