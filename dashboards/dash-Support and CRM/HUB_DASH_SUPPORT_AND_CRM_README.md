# Support and CRM Dashboard / لوحة الدعم وخدمة العملاء و CRM

## Description / الوصف

Customer support and help desk management with CRM operations. Comprehensive ticket management, chat support, privacy controls, and service-specific support operations with priority focus on DSH, KNZ, and WLT services.

إدارة دعم العملاء ومركز المساعدة مع عمليات CRM. إدارة شاملة للتذاكر، دعم الدردشة، ضوابط الخصوصية، وعمليات الدعم الخاصة بالخدمات مع التركيز على DSH، KNZ، و WLT.

## Files / الملفات

- `HUB_DASH_SUPPORT_AND_CRM_OpenAPI.yaml` - API specifications (35+ operations)
- `HUB_DASH_SUPPORT_AND_CRM_SCREENS_CATALOG.csv` - Screen definitions (40 screens, comprehensive coverage)
- `HUB_DASH_SUPPORT_AND_CRM_TRACEABILITY.csv` - Traceability matrix (42 traces, complete linking)
- `HUB_DASH_SUPPORT_AND_CRM_RUNTIME_VARS_CATALOG.json` - Runtime variables (18 variables across services)

## Services / الخدمات

**Priority High / أولوية عالية:**
- **DSH** (Delivery & Shopping) - بلاغات الأسطول، النزاعات، الطلبات
- **KNZ** (Marketplace) - تقارير الإساءة، الإشراف، التقارير، التصدير
- **WLT** (Wallet & Ledger) - لقطات الحساب للتشخيص

**Priority Medium / أولوية متوسطة:**
- **AMN** (Safe Transport) - عرض رحلات
- **ARB** (Deposits & Bookings) - التصعيدات، الحجوزات

**Priority Limited / أولوية محدودة جداً:**
- **ESF, MRF, KWD, SND** - عمليات محدودة جداً (تم إزالة معظم العمليات)

## Tags / العلامات

DASH-SUPPORT, DASH-CRM

## Screen Coverage / تغطية الشاشات

### Core Support / الدعم الأساسي (11 شاشات)
- **DASH_SUPPORT_TICKETS_INBOX** - صندوق التذاكر
- **DASH_SUPPORT_TICKET_DETAIL** - تفاصيل التذكرة
- **DASH_SUPPORT_TICKET_ASSIGN** - تعيين التذكرة
- **DASH_SUPPORT_TICKET_STATUS** - تحديث الحالة
- **DASH_SUPPORT_TICKET_ATTACHMENT** - رفع مرفق
- **DASH_SUPPORT_TICKET_NOTES** - ملاحظات التذكرة
- **DASH_SUPPORT_TICKET_NOTE_CREATE** - إنشاء ملاحظة
- **DASH_SUPPORT_TICKET_REDACT** - تصحيح الدردشة
- **DASH_SUPPORT_EXPORT** - تصدير البيانات
- **DASH_SUPPORT_INBOUND_WEBHOOK** - webhook وارد
- **DASH_SUPPORT_WALLET_SNAPSHOT** - لقطة الحساب (WLT)

### CRM Operations / عمليات CRM (8 شاشات)
- **CRM_TICKETS_INBOX** - صندوق التذاكر
- **CRM_TICKET_DETAIL** - تفاصيل التذكرة
- **CRM_TICKET_ASSIGN** - تعيين التذكرة
- **CRM_TICKET_REPLY** - الرد على التذكرة
- **CRM_TICKET_READ_ACK** - تأكيد القراءة
- **CRM_TICKET_TAGS** - تحديث العلامات
- **CRM_CUSTOMER_UNMASK** - اعتماد إلغاء التمويه

### DSH Support / دعم DSH (6 شاشات) - أولوية عالية
- **DASH_SUPPORT_DSH_INCIDENTS** - بلاغات الأسطول
- **DASH_SUPPORT_DSH_INCIDENT_CREATE** - إنشاء بلاغ
- **DASH_SUPPORT_DSH_DISPUTES** - نزاعات DSH
- **DASH_SUPPORT_DSH_DISPUTE_OPEN** - فتح نزاع
- **DASH_SUPPORT_DSH_ORDERS** - طلبات DSH
- **DASH_SUPPORT_DSH_ORDERS_LIST** - قائمة طلبات DSH

### KNZ Support / دعم KNZ (11 شاشة) - أولوية عالية
- **DASH_SUPPORT_KNZ_ABUSE_REPORTS** - تقارير إساءة KNZ
- **DASH_SUPPORT_KNZ_ABUSE_DETAIL** - تفاصيل تقرير إساءة
- **DASH_SUPPORT_KNZ_ABUSE_RESOLVE** - حل تقرير إساءة
- **DASH_SUPPORT_KNZ_MODERATE** - الإشراف على القائمة
- **DASH_SUPPORT_KNZ_REPORTING_LISTINGS** - قوائم KNZ
- **DASH_SUPPORT_KNZ_REPORTING_LISTING_DETAIL** - تفاصيل قائمة KNZ
- **DASH_SUPPORT_KNZ_REPORTING_ORDERS** - طلبات KNZ
- **DASH_SUPPORT_KNZ_REPORTING_ORDER_DETAIL** - تفاصيل طلب KNZ
- **DASH_SUPPORT_KNZ_REPORTING_ABUSE** - تقارير إساءة KNZ
- **DASH_SUPPORT_KNZ_REPORTING_ABUSE_DETAIL** - تفاصيل تقرير إساءة
- **DASH_SUPPORT_KNZ_EXPORT** - تصدير بيانات KNZ

### ARB Support / دعم ARB (3 شاشات) - أولوية متوسطة
- **DASH_SUPPORT_ARB_ESCALATIONS** - تصعيدات ARB
- **DASH_SUPPORT_ARB_DISPUTE_ESCALATE** - تصعيد نزاع
- **DASH_SUPPORT_ARB_BOOKINGS** - حجوزات ARB

### AMN Support / دعم AMN (2 شاشات) - أولوية متوسطة
- **DASH_SUPPORT_AMN_RIDES** - رحلات AMN
- **DASH_SUPPORT_AMN_RIDES_LIST** - قائمة رحلات AMN

## Operations / العمليات

### Core Support Operations (11 operations)
1. **crm_support_tickets_list** - GET /crm/support/tickets
2. **crm_support_ticket_get** - GET /crm/support/tickets/{ticket_id}
3. **crm_support_ticket_assign** - POST /crm/support/tickets/{ticket_id}/assign
4. **crm_support_ticket_status_update** - PATCH /crm/support/tickets/{ticket_id}/status
5. **crm_support_ticket_attachment_upload** - POST /crm/support/tickets/{ticket_id}/attachments
6. **crm_support_ticket_notes_list** - GET /crm/support/tickets/{ticket_id}/notes
7. **crm_support_ticket_notes_create** - POST /crm/support/tickets/{ticket_id}/notes
8. **crm_support_chat_redact** - POST /crm/support/tickets/{ticket_id}/chat/redact
9. **crm_support_export_masked** - POST /crm/support/export/masked
10. **crm_support_inbound_webhook** - POST /crm/support/inbound/events
11. **wlt_support_account_snapshot** - GET /wallet/support/accounts/{account_id}/snapshot

### CRM Operations (8 operations)
1. **crm_tickets_list** - GET /api/crm/tickets
2. **crm_ticket_get** - GET /api/crm/tickets/{ticket_id}
3. **crm_ticket_assign** - POST /api/crm/tickets/{ticket_id}/assign
4. **crm_ticket_reply** - POST /api/crm/tickets/{ticket_id}/messages
5. **crm_ticket_read_ack** - POST /api/crm/tickets/{ticket_id}/read-ack
6. **crm_ticket_tags_update** - PATCH /api/crm/tickets/{ticket_id}/tags
7. **crm_customer_unmask_approve** - POST /api/crm/unmask/{request_id}/approve

### DSH Support Operations (6 operations) - Priority High
1. **fleet_incidents_list** - GET /api/fleet/incidents
2. **fleet_incident_create** - POST /api/fleet/incidents
3. **ops_dls_disputes_list** - GET /api/ops/dls/disputes
4. **dsh_order_dispute_open** - POST /api/dls/orders/{order_id}/disputes
5. **ops_dls_orders_get** - GET /api/ops/dls/orders/{order_id}
6. **ops_dls_orders_list** - GET /api/ops/dls/orders

### KNZ Support Operations (11 operations) - Priority High
1. **knz_admin_list_abuse_reports** - GET /knz/admin/abuse/reports
2. **knz_admin_get_abuse_report** - GET /knz/admin/abuse/reports/{id}
3. **knz_admin_resolve_abuse_report** - PUT /knz/admin/abuse/reports/{id}/resolve
4. **knz_admin_moderate_listing** - POST /knz/admin/abuse/listings/{id}/moderate
5. **knz_reporting_list_listings** - GET /knz/reporting/listings
6. **knz_reporting_get_listing** - GET /knz/reporting/listings/{id}
7. **knz_reporting_list_orders** - GET /knz/reporting/orders
8. **knz_reporting_get_order** - GET /knz/reporting/orders/{id}
9. **knz_reporting_list_abuse_reports** - GET /knz/reporting/abuse-reports
10. **knz_reporting_get_abuse_report** - GET /knz/reporting/abuse-reports/{id}
11. **knz_export_data** - POST /knz/export

### ARB Support Operations (3 operations) - Priority Medium
1. **arb_chat_escalate** - POST /api/arb/bookings/{booking_id}/chat/escalate
2. **arb_dispute_escalate** - POST /api/arb/disputes/{dispute_id}/escalate
3. **arb_bookings_get** - GET /api/arb/bookings/{booking_id}

### AMN Support Operations (2 operations) - Priority Medium
1. **ops_amn_rides_list** - GET /api/amn/rides (view and list)

## Guards & Policies / الحراس والسياسات

- **G-PRIVACY-EXPORT**: Privacy masking required for all exports and snapshots
- **G-STEPUP-GUARD**: Step-Up authentication required for sensitive operations
- **G-WEBHOOK-HMAC≤300s**: HMAC verification and anti-replay window
- **G-SCAN-AV**: Antivirus scanning required for all attachments
- **G-IDEMPOTENCY**: Idempotency keys required for all POST/PATCH operations
- **G-AUDIT-IMMUTABLE**: Immutable audit trail for all ticket operations
- **G-MASKING**: PII masking required for all ticket listings and details

## RBAC Roles / أدوار التحكم في الوصول

- **support**: Basic support agent
- **support_manager**: Support manager
- **support_privacy**: Privacy officer
- **admin**: Admin
- **system**: System

## Runtime Variables / متغيرات Runtime

18 runtime variables covering:
- Core support operations (chat retention, encryption, SLA, auto-assignment)
- DSH-specific (dispute auto-assign)
- KNZ-specific (abuse auto-escalate)
- WLT-specific (snapshot retention)

See `HUB_DASH_SUPPORT_AND_CRM_RUNTIME_VARS_CATALOG.json` for complete list.

## Integration Points / نقاط التكامل

**Priority High:**
- **DSH**: Fleet incidents, disputes, order management
- **KNZ**: Abuse reports, moderation, reporting, export
- **WLT**: Account snapshots for financial diagnostics

**Priority Medium:**
- **ARB**: Escalations and booking support
- **AMN**: Ride viewing and tracking

## Status / الحالة

✅ **READY** - Core support operations fully implemented
✅ **READY** - DSH, KNZ, WLT support operations (Priority High)
✅ **READY** - ARB, AMN support operations (Priority Medium)
🟡 **LIMITED** - ESF, MRF, KWD, SND operations removed (Priority Limited)
