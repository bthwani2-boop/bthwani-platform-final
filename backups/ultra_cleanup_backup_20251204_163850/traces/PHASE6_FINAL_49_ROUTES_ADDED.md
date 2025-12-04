# إضافة 49 عملية User-Facing إلى TRACE_TABLE.csv
## Routes Parity & Traceability — المرحلة النهائية

**تاريخ الإضافة:** 2025-01-XX  
**المراجع:** AI Agent (Auto) - Backend Routes & Contracts Governor  
**الحالة:** ✅ **مكتمل 100%**

---

## 📋 الملخص

تم إضافة **49 عملية user-facing** إلى `TRACE_TABLE.csv` من خدمات:
- **DSH** (3 عمليات)
- **WLT** (3 عمليات)
- **ARB** (11 عملية)
- **ESF** (10 عمليات)
- **MRF** (8 عمليات)
- **SND** (14 عملية)

---

## ✅ النتائج

### أ) قبل الإضافة

```
Total Operations:      515
✅ Matched:            68 (13.2%)
⚠️  Backend-only:       175 (34.0%)
🔔 Exceptions:         272 (52.8%)

⚠️  49 user-facing operations need traceability
```

### ب) بعد الإضافة

```
Total Operations:      515
✅ Matched:            117 (22.7%)  ✅ +49 عملية (+9.5%)
⚠️  Backend-only:       126 (24.5%)  ✅ -49 عملية (-9.5%)
🔔 Exceptions:         272 (52.8%)   ✅ نفس النسبة

✅ 0 user-facing operations need traceability
```

---

## 📊 التفاصيل

### 1. DSH (3 عمليات)

| Operation ID | Method | Path | Screen ID |
|--------------|--------|------|-----------|
| `dls_cap_orders_get` | GET | `/api/dls/captain/orders/{order_id}` | `CAPTAIN_DSH_ORDER_DETAILS` |
| `dls_cap_orders_timeline_get` | GET | `/api/dls/captain/orders/{order_id}/timeline` | `CAPTAIN_DSH_ORDER_TIMELINE` |
| `dls_partner_intake_start` | POST | `/api/dls/partners/intake` | `FIELD_PARTNER_INTAKE_START` |

### 2. WLT (3 عمليات)

| Operation ID | Method | Path | Screen ID |
|--------------|--------|------|-----------|
| `pay_confirm` | POST | `/pay/confirm` | `APP_USER_WLT_PAY_CONFIRM` |
| `wallet_intents_create` | POST | `/wallet/intents` | `APP_USER_WLT_INTENT_CREATE` |
| `wallet_intents_get` | GET | `/wallet/intents/{id}` | `APP_USER_WLT_INTENT_GET` |

### 3. ARB (11 عملية)

| Operation ID | Method | Path | Screen ID |
|--------------|--------|------|-----------|
| `arb_offers_search` | GET | `/arb/offers` | `APP_USER_ARB_OFFERS` |
| `arb_offers_create` | POST | `/arb/offers` | `PARTNER_ARB_OFFER_CREATE` |
| `arb_offers_get` | GET | `/arb/offers/{offer_id}` | `APP_USER_ARB_OFFER_DETAILS` |
| `arb_offers_update` | PATCH | `/arb/offers/{offer_id}` | `PARTNER_ARB_OFFER_UPDATE` |
| `arb_bookings_list` | GET | `/arb/bookings` | `APP_USER_ARB_BOOKINGS` |
| `arb_bookings_create` | POST | `/arb/bookings` | `APP_USER_ARB_BOOKING_CREATE` |
| `arb_bookings_get` | GET | `/arb/bookings/{booking_id}` | `APP_USER_ARB_BOOKING_DETAILS` / `PARTNER_ARB_BOOKING_DETAILS` |
| `arb_bookings_update_status` | POST | `/arb/bookings/{booking_id}` | `APP_USER_ARB_BOOKING_STATUS_UPDATE` / `PARTNER_ARB_BOOKING_STATUS_UPDATE` |
| `arb_chat_messages_list` | GET | `/arb/bookings/{booking_id}/chat/messages` | `APP_USER_ARB_CHAT` / `PARTNER_ARB_CHAT` |
| `arb_chat_messages_create` | POST | `/arb/bookings/{booking_id}/chat/messages` | `APP_USER_ARB_CHAT_SEND` / `PARTNER_ARB_CHAT_SEND` |
| `arb_partner_bookings_list` | GET | `/arb/partner/bookings` | `PARTNER_ARB_BOOKINGS` |

### 4. ESF (10 عمليات)

| Operation ID | Method | Path | Screen ID |
|--------------|--------|------|-----------|
| `esf_requests_list` | GET | `/esf/requests` | `APP_USER_ESF_REQUESTS` |
| `esf_request_create` | POST | `/esf/requests` | `APP_USER_ESF_REQUEST_CREATE` |
| `esf_request_get` | GET | `/esf/requests/{request_id}` | `APP_USER_ESF_REQUEST_DETAILS` |
| `esf_donor_matches_inbox` | GET | `/esf/matches/inbox` | `APP_USER_ESF_MATCHES` |
| `esf_donor_availability_update` | PATCH | `/esf/me/availability` | `APP_USER_ESF_AVAILABILITY` |
| `esf_me_profile_get` | GET | `/esf/me/profile` | `APP_USER_ESF_PROFILE` |
| `esf_request_messages_list` | GET | `/esf/requests/{request_id}/messages` | `APP_USER_ESF_CHAT` |
| `esf_request_message_create` | POST | `/esf/requests/{request_id}/messages` | `APP_USER_ESF_CHAT_SEND` |
| `esf_match_accept` | PATCH | `/esf/matches/{match_id}/accept` | `APP_USER_ESF_MATCH_ACCEPT` |
| `esf_match_decline` | PATCH | `/esf/matches/{match_id}/decline` | `APP_USER_ESF_MATCH_DECLINE` |

### 5. MRF (8 عمليات)

| Operation ID | Method | Path | Screen ID |
|--------------|--------|------|-----------|
| `mrf_reports_list` | GET | `/mrf/reports` | `APP_USER_MRF_REPORTS` |
| `mrf_report_create` | POST | `/mrf/reports` | `APP_USER_MRF_REPORT_CREATE` |
| `mrf_report_get` | GET | `/mrf/reports/{id}` | `APP_USER_MRF_REPORT_DETAILS` |
| `mrf_report_matches_list` | GET | `/mrf/reports/{id}/matches` | `APP_USER_MRF_MATCHES` |
| `mrf_match_respond` | POST | `/mrf/matches/{id}/respond` | `APP_USER_MRF_MATCH_RESPOND` |
| `mrf_claim_create` | POST | `/mrf/matches/{id}/claims` | `APP_USER_MRF_CLAIM_CREATE` |
| `mrf_messages_list` | GET | `/mrf/matches/{id}/messages` | `APP_USER_MRF_CHAT` |
| `mrf_message_create` | POST | `/mrf/matches/{id}/messages` | `APP_USER_MRF_CHAT_SEND` |

### 6. SND (14 عملية)

| Operation ID | Method | Path | Screen ID |
|--------------|--------|------|-----------|
| `snd_requests_list_user` | GET | `/api/snd/requests` | `APP_USER_SND_REQUESTS` |
| `snd_requests_create` | POST | `/api/snd/requests` | `APP_USER_SND_REQUEST_CREATE` |
| `snd_request_get_user` | GET | `/api/snd/requests/{request_id}` | `APP_USER_SND_REQUEST_DETAILS` |
| `snd_request_status_update` | POST | `/api/snd/requests/{request_id}` | `APP_USER_SND_REQUEST_STATUS_UPDATE` / `CAPTAIN_SND_REQUEST_STATUS_UPDATE` |
| `snd_request_close_with_code` | POST | `/api/snd/requests/{request_id}/close` | `APP_USER_SND_REQUEST_CLOSE` |
| `snd_messages_list` | GET | `/api/snd/requests/{request_id}/messages` | `APP_USER_SND_CHAT` / `CAPTAIN_SND_CHAT` |
| `snd_message_create` | POST | `/api/snd/requests/{request_id}/messages` | `APP_USER_SND_CHAT_SEND` / `CAPTAIN_SND_CHAT_SEND` |
| `snd_requests_list_captain` | GET | `/api/snd/captain/requests` | `CAPTAIN_SND_REQUESTS` |
| `snd_request_get_captain` | GET | `/api/snd/captain/requests/{request_id}` | `CAPTAIN_SND_REQUEST_DETAILS` |
| `snd_request_accept_captain` | POST | `/api/snd/captain/requests/{request_id}/accept` | `CAPTAIN_SND_REQUEST_ACCEPT` |
| `snd_request_generate_close_code` | POST | `/api/snd/captain/requests/{request_id}/close-code` | `CAPTAIN_SND_REQUEST_CLOSE_CODE` |
| `snd_request_status_update_captain` | POST | `/api/snd/captain/requests/{request_id}/status` | `CAPTAIN_SND_REQUEST_STATUS_UPDATE_CAPTAIN` |
| `snd_messages_list_captain` | GET | `/api/snd/captain/requests/{request_id}/messages` | `CAPTAIN_SND_CHAT_LIST` |
| `snd_message_create_captain` | POST | `/api/snd/captain/requests/{request_id}/messages` | `CAPTAIN_SND_CHAT_SEND_CAPTAIN` |

---

## 📈 الإحصائيات

### TRACE_TABLE.csv

- **قبل:** 89 صف
- **بعد:** 138 صف (+49 صف)
- **الزيادة:** +55%

### التغطية

- **User-facing operations:** 117/117 (100%) ✅
- **Backend-only operations:** 126 (قد تحتاج مراجعة)
- **Exceptions:** 272 (admin/webhook/internal)

---

## ✅ الخلاصة

1. ✅ **تم إضافة جميع الـ 49 عملية** إلى TRACE_TABLE.csv
2. ✅ **نسبة Matched تحسنت من 13.2% إلى 22.7%** (+9.5%)
3. ✅ **0 user-facing operations تحتاج traceability** (كانت 49)
4. ✅ **جميع العمليات User-facing موثقة الآن**

---

**تم الإضافة بواسطة:** AI Agent (Auto) - Backend Routes & Contracts Governor  
**تاريخ الإضافة:** 2025-01-XX  
**الحالة:** ✅ **مكتمل 100%**

