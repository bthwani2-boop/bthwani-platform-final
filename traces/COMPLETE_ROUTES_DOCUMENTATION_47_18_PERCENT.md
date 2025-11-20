# 📊 Complete Routes Documentation - 47.18% Coverage (243 Routes)

**تاريخ الإنشاء:** 2025-01-XX  
**الحالة:** ✅ **توثيق شامل لجميع المسارات المطابقة**  
**المسؤول:** Frontend Routes & Traceability Governor

---

## 📋 ملخص تنفيذي

هذا التقرير يوثق جميع المسارات المطابقة (243 route = 47.18% coverage) مع تفاصيل كاملة عن:
- نقاط الباك ايند (OpenAPI Operations)
- نقاط الفرونت ايند (Frontend Routes)
- المسارات (Paths)
- الربط بينها

---

## 📊 الإحصائيات

| المقياس | القيمة |
|---------|--------|
| **Total Matched Routes** | 243 |
| **Coverage Percentage** | 47.18% |
| **OpenAPI Operations** | 515 |
| **Frontend Routes** | 145 |

---

## DSH Service (95 routes)

### GET /api/dls/cancel-reasons

**Backend (OpenAPI):**
- **Operation ID:** `dls_cancel_reasons_list`
- **Path:** `/api/dls/cancel-reasons`
- **Method:** `GET`
- **Tags:** `APP-USER`
- **Action:** `dls_cancel_reasons_list`
- **RBAC Role:** `user`

**TRACE_TABLE:**
- **Screen:** `APP_USER_DSH_CANCEL_REASONS`
  - **Action:** `dls_cancel_reasons_list`
  - **Operation ID:** `dls_cancel_reasons_list`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/dls/cancel-reasons

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 80)
  - **Path:** `/dls/cancel-reasons`
  - **Method:** `UNKNOWN`
  - **Context:** `CANCEL_REASONS: '/dls/cancel-reasons',...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### POST /api/dls/captain/availability

**Backend (OpenAPI):**
- **Operation ID:** `dls_cap_availability_set`
- **Path:** `/api/dls/captain/availability`
- **Method:** `POST`
- **Tags:** `APP-CAPTAIN`
- **Action:** `set_availability`
- **RBAC Role:** `captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_DSH_AVAILABILITY`
  - **Action:** `set_availability`
  - **Operation ID:** `dls_cap_availability_set`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

**TRACEABILITY:**
- **Entity:** `APP-CAPTAIN`
  - **Screen:** `screen.home_status`
  - **Endpoint:** `POST /api/dls/captain/availability`

---

### GET /api/dls/captain/earnings

**Backend (OpenAPI):**
- **Operation ID:** `dls_cap_earnings_get`
- **Path:** `/api/dls/captain/earnings`
- **Method:** `GET`
- **Tags:** `APP-CAPTAIN`
- **Action:** `load_earnings`
- **RBAC Role:** `captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_DSH_EARNINGS`
  - **Action:** `load_earnings`
  - **Operation ID:** `dls_cap_earnings_get`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

**TRACEABILITY:**
- **Entity:** `APP-CAPTAIN`
  - **Screen:** `screen.earnings_home`
  - **Endpoint:** `GET /api/dls/captain/earnings`
- **Entity:** `APP-CAPTAIN`
  - **Screen:** `screen.earnings_breakdown`
  - **Endpoint:** `GET /api/dls/captain/earnings`
- **Entity:** `APP-CAPTAIN`
  - **Screen:** `screen.payout_request`
  - **Endpoint:** `GET /api/dls/captain/earnings`

---

### POST /api/dls/captain/location

**Backend (OpenAPI):**
- **Operation ID:** `dls_cap_location_update`
- **Path:** `/api/dls/captain/location`
- **Method:** `POST`
- **Tags:** `APP-CAPTAIN`
- **Action:** `update_location`
- **RBAC Role:** `captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_DSH_LOCATION`
  - **Action:** `update_location`
  - **Operation ID:** `dls_cap_location_update`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

**TRACEABILITY:**
- **Entity:** `APP-CAPTAIN`
  - **Screen:** `screen.job_detail_dsh`
  - **Endpoint:** `POST /api/dls/captain/location`

---

### GET /api/dls/captain/orders

**Backend (OpenAPI):**
- **Operation ID:** `dls_cap_orders_list`
- **Path:** `/api/dls/captain/orders`
- **Method:** `GET`
- **Tags:** `APP-CAPTAIN`
- **Action:** `list_orders`
- **RBAC Role:** `captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_DSH_ORDERS_LIST`
  - **Action:** `list_orders`
  - **Operation ID:** `dls_cap_orders_list`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

**TRACEABILITY:**
- **Entity:** `APP-CAPTAIN`
  - **Screen:** `screen.jobs_offers_list`
  - **Endpoint:** `GET /api/dls/captain/orders`
- **Entity:** `APP-CAPTAIN`
  - **Screen:** `screen.job_offer_dsh`
  - **Endpoint:** `GET /api/dls/captain/orders`

---

### GET /api/dls/captain/orders/{order_id}

**Backend (OpenAPI):**
- **Operation ID:** `dls_cap_orders_get`
- **Path:** `/api/dls/captain/orders/{order_id}`
- **Method:** `GET`
- **Tags:** `APP-CAPTAIN`
- **Action:** `load_order`
- **RBAC Role:** `captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_DSH_ORDER_DETAILS`
  - **Action:** `get_order`
  - **Operation ID:** `dls_cap_orders_get`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

---

### POST /api/dls/captain/orders/{order_id}/accept

**Backend (OpenAPI):**
- **Operation ID:** `dls_cap_orders_accept`
- **Path:** `/api/dls/captain/orders/{order_id}/accept`
- **Method:** `POST`
- **Tags:** `APP-CAPTAIN`
- **Action:** `accept_order`
- **RBAC Role:** `captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_DSH_ORDER_ACCEPT`
  - **Action:** `accept_order`
  - **Operation ID:** `dls_cap_orders_accept`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

**TRACEABILITY:**
- **Entity:** `APP-CAPTAIN`
  - **Screen:** `screen.job_offer_dsh`
  - **Endpoint:** `POST /api/dls/captain/orders/{order_id}/accept`

---

### POST /api/dls/captain/orders/{order_id}/arrived-customer

**Backend (OpenAPI):**
- **Operation ID:** `dls_cap_orders_arrived_customer`
- **Path:** `/api/dls/captain/orders/{order_id}/arrived-customer`
- **Method:** `POST`
- **Tags:** `APP-CAPTAIN`
- **Action:** `arrived_customer`
- **RBAC Role:** `captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_DSH_ORDER_ARRIVED_CUSTOMER`
  - **Action:** `arrived_customer`
  - **Operation ID:** `dls_cap_orders_arrived_customer`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

**TRACEABILITY:**
- **Entity:** `APP-CAPTAIN`
  - **Screen:** `screen.job_detail_dsh`
  - **Endpoint:** `POST /api/dls/captain/orders/{order_id}/arrived-customer`

---

### POST /api/dls/captain/orders/{order_id}/arrived-store

**Backend (OpenAPI):**
- **Operation ID:** `dls_cap_orders_arrived_store`
- **Path:** `/api/dls/captain/orders/{order_id}/arrived-store`
- **Method:** `POST`
- **Tags:** `APP-CAPTAIN`
- **Action:** `arrived_store`
- **RBAC Role:** `captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_DSH_ORDER_ARRIVED_STORE`
  - **Action:** `arrived_store`
  - **Operation ID:** `dls_cap_orders_arrived_store`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

**TRACEABILITY:**
- **Entity:** `APP-CAPTAIN`
  - **Screen:** `screen.job_detail_dsh`
  - **Endpoint:** `POST /api/dls/captain/orders/{order_id}/arrived-store`

---

### GET /api/dls/captain/orders/{order_id}/chat/messages

**Backend (OpenAPI):**
- **Operation ID:** `dls_cap_chat_list`
- **Path:** `/api/dls/captain/orders/{order_id}/chat/messages`
- **Method:** `GET`
- **Tags:** `APP-CAPTAIN`
- **Action:** `list_messages`
- **RBAC Role:** `captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_DSH_CHAT_LIST`
  - **Action:** `list_messages`
  - **Operation ID:** `dls_cap_chat_list`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

---

### POST /api/dls/captain/orders/{order_id}/chat/messages

**Backend (OpenAPI):**
- **Operation ID:** `dls_cap_chat_send`
- **Path:** `/api/dls/captain/orders/{order_id}/chat/messages`
- **Method:** `POST`
- **Tags:** `APP-CAPTAIN`
- **Action:** `send_message`
- **RBAC Role:** `captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_DSH_CHAT_SEND`
  - **Action:** `send_message`
  - **Operation ID:** `dls_cap_chat_send`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

---

### POST /api/dls/captain/orders/{order_id}/chat/read-ack

**Backend (OpenAPI):**
- **Operation ID:** `dls_cap_chat_read_ack`
- **Path:** `/api/dls/captain/orders/{order_id}/chat/read-ack`
- **Method:** `POST`
- **Tags:** `APP-CAPTAIN`
- **Action:** `ack_read`
- **RBAC Role:** `captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_DSH_CHAT_READ_ACK`
  - **Action:** `ack_read`
  - **Operation ID:** `dls_cap_chat_read_ack`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

---

### POST /api/dls/captain/orders/{order_id}/delivered

**Backend (OpenAPI):**
- **Operation ID:** `dls_cap_orders_delivered`
- **Path:** `/api/dls/captain/orders/{order_id}/delivered`
- **Method:** `POST`
- **Tags:** `APP-CAPTAIN`
- **Action:** `delivered_pod`
- **RBAC Role:** `captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_DSH_ORDER_DELIVERED`
  - **Action:** `delivered_pod`
  - **Operation ID:** `dls_cap_orders_delivered`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

**TRACEABILITY:**
- **Entity:** `APP-CAPTAIN`
  - **Screen:** `screen.job_detail_dsh`
  - **Endpoint:** `POST /api/dls/captain/orders/{order_id}/delivered`
- **Entity:** `APP-CAPTAIN`
  - **Screen:** `screen.job_pod_code`
  - **Endpoint:** `POST /api/dls/captain/orders/{order_id}/delivered`
- **Entity:** `APP-CAPTAIN`
  - **Screen:** `screen.job_pod_photo`
  - **Endpoint:** `POST /api/dls/captain/orders/{order_id}/delivered`

---

### POST /api/dls/captain/orders/{order_id}/picked-up

**Backend (OpenAPI):**
- **Operation ID:** `dls_cap_orders_picked_up`
- **Path:** `/api/dls/captain/orders/{order_id}/picked-up`
- **Method:** `POST`
- **Tags:** `APP-CAPTAIN`
- **Action:** `picked_up`
- **RBAC Role:** `captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_DSH_ORDER_PICKED_UP`
  - **Action:** `picked_up`
  - **Operation ID:** `dls_cap_orders_picked_up`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

**TRACEABILITY:**
- **Entity:** `APP-CAPTAIN`
  - **Screen:** `screen.job_detail_dsh`
  - **Endpoint:** `POST /api/dls/captain/orders/{order_id}/picked-up`

---

### POST /api/dls/captain/orders/{order_id}/reject

**Backend (OpenAPI):**
- **Operation ID:** `dls_cap_orders_reject`
- **Path:** `/api/dls/captain/orders/{order_id}/reject`
- **Method:** `POST`
- **Tags:** `APP-CAPTAIN`
- **Action:** `reject_order`
- **RBAC Role:** `captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_DSH_ORDER_REJECT`
  - **Action:** `reject_order`
  - **Operation ID:** `dls_cap_orders_reject`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

**TRACEABILITY:**
- **Entity:** `APP-CAPTAIN`
  - **Screen:** `screen.job_offer_dsh`
  - **Endpoint:** `POST /api/dls/captain/orders/{order_id}/reject`

---

### GET /api/dls/captain/orders/{order_id}/timeline

**Backend (OpenAPI):**
- **Operation ID:** `dls_cap_orders_timeline_get`
- **Path:** `/api/dls/captain/orders/{order_id}/timeline`
- **Method:** `GET`
- **Tags:** `APP-CAPTAIN`
- **Action:** `view_timeline`
- **RBAC Role:** `captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_DSH_ORDER_TIMELINE`
  - **Action:** `view_timeline`
  - **Operation ID:** `dls_cap_orders_timeline_get`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

---

### POST /api/dls/inbound/messages

**Backend (OpenAPI):**
- **Operation ID:** `dls_inbound_messages_webhook`
- **Path:** `/api/dls/inbound/messages`
- **Method:** `POST`
- **Tags:** `SYSTEM`, `APP-USER`
- **Action:** `inbound_msg_webhook`
- **RBAC Role:** `system`

**TRACE_TABLE:**
- **Screen:** `DASH_OPS_DSH_WEBHOOK_INBOUND`
  - **Action:** `inbound_msg_webhook`
  - **Operation ID:** `dls_inbound_messages_webhook`
  - **Surface:** `DASH-OPS`
  - **RBAC Role:** `system`
  - **Trace Link OK:** `TRUE`

---

### GET /api/dls/orders

**Backend (OpenAPI):**
- **Operation ID:** `dls_orders_list`
- **Path:** `/api/dls/orders`
- **Method:** `GET`
- **Tags:** `APP-USER`
- **Action:** `dls_orders_list`
- **RBAC Role:** `user`

**Frontend Routes:**
- **Surface:** `WEB-WEBAPP`
  - **File:** `web\webapp\src\services\dshService.ts` (line 16)
  - **Path:** `/dls/orders`
  - **Method:** `GET`
  - **Context:** `const response = await apiClient.get('/dls/orders', { params });...`

**TRACE_TABLE:**
- **Screen:** `APP_USER_DSH_ORDERS`
  - **Action:** `dls_orders_list`
  - **Operation ID:** `dls_orders_list`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `DASH_OPS_DSH_LIVE_ORDERS`
  - **Action:** `dls_orders_list`
  - **Operation ID:** `dls_orders_list`
  - **Surface:** `DASH-OPS`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### POST /api/dls/orders

**Backend (OpenAPI):**
- **Operation ID:** `dls_orders_create`
- **Path:** `/api/dls/orders`
- **Method:** `POST`
- **Tags:** `APP-USER`
- **Action:** `dls_orders_create`
- **RBAC Role:** `user`

**Frontend Routes:**
- **Surface:** `WEB-WEBAPP`
  - **File:** `web\webapp\src\services\dshService.ts` (line 40)
  - **Path:** `/dls/orders`
  - **Method:** `POST`
  - **Context:** `const response = await apiClient.post('/dls/orders', data);...`

**TRACE_TABLE:**
- **Screen:** `APP_USER_DSH_CHECKOUT`
  - **Action:** `dls_orders_create`
  - **Operation ID:** `dls_orders_create`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/dls/orders

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 63)
  - **Path:** `/dls/orders`
  - **Method:** `UNKNOWN`
  - **Context:** `ORDERS: '/dls/orders',...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### GET /api/dls/orders/{order_id}

**Backend (OpenAPI):**
- **Operation ID:** `dls_orders_get`
- **Path:** `/api/dls/orders/{order_id}`
- **Method:** `GET`
- **Tags:** `APP-USER`
- **Action:** `dls_orders_get`
- **RBAC Role:** `user`

**Frontend Routes:**
- **Surface:** `WEB-WEBAPP`
  - **File:** `web\webapp\src\services\dshService.ts` (line 24)
  - **Path:** `/dls/orders/${orderId}`
  - **Method:** `GET`
  - **Context:** `const response = await apiClient.get(`/dls/orders/${orderId}`);...`

**TRACE_TABLE:**
- **Screen:** `APP_USER_DSH_CHECKOUT_SLOT`
  - **Action:** `dls_orders_get`
  - **Operation ID:** `dls_orders_get`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_DSH_ORDER_DETAILS`
  - **Action:** `dls_orders_get`
  - **Operation ID:** `dls_orders_get`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### PATCH /api/dls/orders/{order_id}

**Backend (OpenAPI):**
- **Operation ID:** `dls_orders_update`
- **Path:** `/api/dls/orders/{order_id}`
- **Method:** `PATCH`
- **Tags:** `APP-USER`
- **Action:** `dls_orders_update`
- **RBAC Role:** `user`

**TRACE_TABLE:**
- **Screen:** `APP_USER_DSH_ORDER_UPDATE`
  - **Action:** `dls_orders_update`
  - **Operation ID:** `dls_orders_update`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/dls/orders/{order_id}

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 64)
  - **Path:** `/dls/orders/${id}`
  - **Method:** `UNKNOWN`
  - **Context:** `ORDER_DETAILS: (id: string) => `/dls/orders/${id}`,...`
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 77)
  - **Path:** `/dls/orders/${id}`
  - **Method:** `UNKNOWN`
  - **Context:** `ORDER_UPDATE: (id: string) => `/dls/orders/${id}`,...`
- **Surface:** `APP-PARTNER`
  - **File:** `apps\app-partner\src\constants\api.ts` (line 27)
  - **Path:** `/dls/orders/${id}`
  - **Method:** `UNKNOWN`
  - **Context:** `ORDER_DETAILS: (id: string) => `/dls/orders/${id}`,...`
- **Surface:** `APP-PARTNER`
  - **File:** `apps\app-partner\src\constants\api.ts` (line 28)
  - **Path:** `/dls/orders/${id}`
  - **Method:** `UNKNOWN`
  - **Context:** `ORDER_UPDATE: (id: string) => `/dls/orders/${id}`,...`
- **Surface:** `APP-CAPTAIN`
  - **File:** `apps\app-captain\src\constants\api.ts` (line 27)
  - **Path:** `/dls/orders/${id}`
  - **Method:** `UNKNOWN`
  - **Context:** `ORDER_DETAILS: (id: string) => `/dls/orders/${id}`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### POST /api/dls/orders/{order_id}/cancel

**Backend (OpenAPI):**
- **Operation ID:** `dls_orders_cancel`
- **Path:** `/api/dls/orders/{order_id}/cancel`
- **Method:** `POST`
- **Tags:** `APP-USER`
- **Action:** `dls_orders_cancel`
- **RBAC Role:** `user`

**TRACE_TABLE:**
- **Screen:** `APP_USER_DSH_ORDER_CANCEL`
  - **Action:** `dls_orders_cancel`
  - **Operation ID:** `dls_orders_cancel`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/dls/orders/{order_id}/cancel

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 68)
  - **Path:** `/dls/orders/${id}/cancel`
  - **Method:** `UNKNOWN`
  - **Context:** `ORDER_CANCEL: (id: string) => `/dls/orders/${id}/cancel`,...`
- **Surface:** `APP-PARTNER`
  - **File:** `apps\app-partner\src\constants\api.ts` (line 34)
  - **Path:** `/dls/orders/${id}/cancel`
  - **Method:** `UNKNOWN`
  - **Context:** `ORDER_CANCEL: (id: string) => `/dls/orders/${id}/cancel`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### GET /api/dls/orders/{order_id}/chat/messages

**Backend (OpenAPI):**
- **Operation ID:** `dls_chat_list`
- **Path:** `/api/dls/orders/{order_id}/chat/messages`
- **Method:** `GET`
- **Tags:** `APP-USER`
- **Action:** `dls_chat_list`
- **RBAC Role:** `user`

**TRACE_TABLE:**
- **Screen:** `APP_USER_DSH_ORDER_CHAT`
  - **Action:** `dls_chat_list`
  - **Operation ID:** `dls_chat_list`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### POST /api/dls/orders/{order_id}/chat/messages

**Backend (OpenAPI):**
- **Operation ID:** `dls_chat_send`
- **Path:** `/api/dls/orders/{order_id}/chat/messages`
- **Method:** `POST`
- **Tags:** `APP-USER`
- **Action:** `dls_chat_send`
- **RBAC Role:** `user`

**TRACE_TABLE:**
- **Screen:** `APP_USER_DSH_ORDER_CHAT_SEND`
  - **Action:** `dls_chat_send`
  - **Operation ID:** `dls_chat_send`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/dls/orders/{order_id}/chat/messages

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 71)
  - **Path:** `/dls/orders/${id}/chat/messages`
  - **Method:** `UNKNOWN`
  - **Context:** `ORDER_CHAT: (id: string) => `/dls/orders/${id}/chat/messages`,...`
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 72)
  - **Path:** `/dls/orders/${id}/chat/messages`
  - **Method:** `UNKNOWN`
  - **Context:** `ORDER_CHAT_SEND: (id: string) => `/dls/orders/${id}/chat/messages`,...`
- **Surface:** `APP-PARTNER`
  - **File:** `apps\app-partner\src\constants\api.ts` (line 35)
  - **Path:** `/dls/orders/${id}/chat/messages`
  - **Method:** `UNKNOWN`
  - **Context:** `ORDER_CHAT: (id: string) => `/dls/orders/${id}/chat/messages`,...`
- **Surface:** `APP-PARTNER`
  - **File:** `apps\app-partner\src\constants\api.ts` (line 36)
  - **Path:** `/dls/orders/${id}/chat/messages`
  - **Method:** `UNKNOWN`
  - **Context:** `ORDER_CHAT_SEND: (id: string) => `/dls/orders/${id}/chat/messages`,...`
- **Surface:** `APP-CAPTAIN`
  - **File:** `apps\app-captain\src\constants\api.ts` (line 33)
  - **Path:** `/dls/orders/${id}/chat/messages`
  - **Method:** `UNKNOWN`
  - **Context:** `ORDER_CHAT: (id: string) => `/dls/orders/${id}/chat/messages`,...`
- **Surface:** `APP-CAPTAIN`
  - **File:** `apps\app-captain\src\constants\api.ts` (line 34)
  - **Path:** `/dls/orders/${id}/chat/messages`
  - **Method:** `UNKNOWN`
  - **Context:** `ORDER_CHAT_SEND: (id: string) => `/dls/orders/${id}/chat/messages`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### POST /api/dls/orders/{order_id}/chat/read-ack

**Backend (OpenAPI):**
- **Operation ID:** `dls_chat_read_ack`
- **Path:** `/api/dls/orders/{order_id}/chat/read-ack`
- **Method:** `POST`
- **Tags:** `APP-USER`
- **Action:** `dls_chat_read_ack`
- **RBAC Role:** `user`

**TRACE_TABLE:**
- **Screen:** `APP_USER_DSH_CHAT_READ_ACK`
  - **Action:** `dls_chat_read_ack`
  - **Operation ID:** `dls_chat_read_ack`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/dls/orders/{order_id}/chat/read-ack

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 73)
  - **Path:** `/dls/orders/${id}/chat/read-ack`
  - **Method:** `UNKNOWN`
  - **Context:** `CHAT_READ_ACK: (id: string) => `/dls/orders/${id}/chat/read-ack`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### GET /api/dls/orders/{order_id}/eta

**Backend (OpenAPI):**
- **Operation ID:** `dls_orders_eta_get`
- **Path:** `/api/dls/orders/{order_id}/eta`
- **Method:** `GET`
- **Tags:** `APP-USER`
- **Action:** `dls_orders_eta_get`
- **RBAC Role:** `user`

**TRACE_TABLE:**
- **Screen:** `APP_USER_DSH_ORDER_ETA`
  - **Action:** `dls_orders_eta_get`
  - **Operation ID:** `dls_orders_eta_get`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/dls/orders/{order_id}/eta

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 67)
  - **Path:** `/dls/orders/${id}/eta`
  - **Method:** `UNKNOWN`
  - **Context:** `ORDER_ETA: (id: string) => `/dls/orders/${id}/eta`,...`
- **Surface:** `APP-CAPTAIN`
  - **File:** `apps\app-captain\src\constants\api.ts` (line 36)
  - **Path:** `/dls/orders/${id}/eta`
  - **Method:** `UNKNOWN`
  - **Context:** `ORDER_ETA: (id: string) => `/dls/orders/${id}/eta`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### POST /api/dls/orders/{order_id}/feedback

**Backend (OpenAPI):**
- **Operation ID:** `dls_feedback_create`
- **Path:** `/api/dls/orders/{order_id}/feedback`
- **Method:** `POST`
- **Tags:** `APP-USER`
- **Action:** `dls_feedback_create`
- **RBAC Role:** `user`

**TRACE_TABLE:**
- **Screen:** `APP_USER_DSH_ORDER_FEEDBACK`
  - **Action:** `dls_feedback_create`
  - **Operation ID:** `dls_feedback_create`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/dls/orders/{order_id}/feedback

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 70)
  - **Path:** `/dls/orders/${id}/feedback`
  - **Method:** `UNKNOWN`
  - **Context:** `ORDER_FEEDBACK: (id: string) => `/dls/orders/${id}/feedback`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### GET /api/dls/orders/{order_id}/notes

**Backend (OpenAPI):**
- **Operation ID:** `dls_order_notes_list`
- **Path:** `/api/dls/orders/{order_id}/notes`
- **Method:** `GET`
- **Tags:** `APP-USER`
- **Action:** `dls_order_notes_list`
- **RBAC Role:** `user`

**TRACE_TABLE:**
- **Screen:** `APP_USER_DSH_ORDER_NOTES`
  - **Action:** `dls_order_notes_list`
  - **Operation ID:** `dls_order_notes_list`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### POST /api/dls/orders/{order_id}/notes

**Backend (OpenAPI):**
- **Operation ID:** `dls_order_notes_create`
- **Path:** `/api/dls/orders/{order_id}/notes`
- **Method:** `POST`
- **Tags:** `APP-USER`
- **Action:** `dls_order_notes_create`
- **RBAC Role:** `user`

**TRACE_TABLE:**
- **Screen:** `APP_USER_DSH_ORDER_NOTES_CREATE`
  - **Action:** `dls_order_notes_create`
  - **Operation ID:** `dls_order_notes_create`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/dls/orders/{order_id}/notes

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 76)
  - **Path:** `/dls/orders/${id}/notes`
  - **Method:** `UNKNOWN`
  - **Context:** `ORDER_NOTES: (id: string) => `/dls/orders/${id}/notes`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### POST /api/dls/orders/{order_id}/pickup/close

**Backend (OpenAPI):**
- **Operation ID:** `dls_pickup_close`
- **Path:** `/api/dls/orders/{order_id}/pickup/close`
- **Method:** `POST`
- **Tags:** `APP-USER`
- **Action:** `dls_pickup_close`
- **RBAC Role:** `user`

**TRACE_TABLE:**
- **Screen:** `APP_USER_DSH_PICKUP_CLOSE`
  - **Action:** `dls_pickup_close`
  - **Operation ID:** `dls_pickup_close`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/dls/orders/{order_id}/pickup/close

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 75)
  - **Path:** `/dls/orders/${id}/pickup/close`
  - **Method:** `UNKNOWN`
  - **Context:** `PICKUP_CLOSE: (id: string) => `/dls/orders/${id}/pickup/close`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### POST /api/dls/orders/{order_id}/pod/verify

**Backend (OpenAPI):**
- **Operation ID:** `dls_pod_verify`
- **Path:** `/api/dls/orders/{order_id}/pod/verify`
- **Method:** `POST`
- **Tags:** `APP-USER`
- **Action:** `dls_pod_verify`
- **RBAC Role:** `user`

**TRACE_TABLE:**
- **Screen:** `APP_USER_DSH_ORDER_POD`
  - **Action:** `dls_pod_verify`
  - **Operation ID:** `dls_pod_verify`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/dls/orders/{order_id}/pod/verify

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 74)
  - **Path:** `/dls/orders/${id}/pod/verify`
  - **Method:** `UNKNOWN`
  - **Context:** `ORDER_POD: (id: string) => `/dls/orders/${id}/pod/verify`,...`
- **Surface:** `APP-CAPTAIN`
  - **File:** `apps\app-captain\src\constants\api.ts` (line 35)
  - **Path:** `/dls/orders/${id}/pod/verify`
  - **Method:** `UNKNOWN`
  - **Context:** `ORDER_POD: (id: string) => `/dls/orders/${id}/pod/verify`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### GET /api/dls/orders/{order_id}/receipt

**Backend (OpenAPI):**
- **Operation ID:** `dls_receipt_get`
- **Path:** `/api/dls/orders/{order_id}/receipt`
- **Method:** `GET`
- **Tags:** `APP-USER`
- **Action:** `dls_receipt_get`
- **RBAC Role:** `user`

**TRACE_TABLE:**
- **Screen:** `APP_USER_DSH_ORDER_RECEIPT`
  - **Action:** `dls_receipt_get`
  - **Operation ID:** `dls_receipt_get`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/dls/orders/{order_id}/receipt

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 69)
  - **Path:** `/dls/orders/${id}/receipt`
  - **Method:** `UNKNOWN`
  - **Context:** `ORDER_RECEIPT: (id: string) => `/dls/orders/${id}/receipt`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### POST /api/dls/orders/{order_id}/reorder

**Backend (OpenAPI):**
- **Operation ID:** `dls_orders_reorder`
- **Path:** `/api/dls/orders/{order_id}/reorder`
- **Method:** `POST`
- **Tags:** `APP-USER`
- **Action:** `dls_orders_reorder`
- **RBAC Role:** `user`

**TRACE_TABLE:**
- **Screen:** `APP_USER_DSH_REORDER`
  - **Action:** `dls_orders_reorder`
  - **Operation ID:** `dls_orders_reorder`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/dls/orders/{order_id}/reorder

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 78)
  - **Path:** `/dls/orders/${id}/reorder`
  - **Method:** `UNKNOWN`
  - **Context:** `REORDER: (id: string) => `/dls/orders/${id}/reorder`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### GET /api/dls/orders/{order_id}/timeline

**Backend (OpenAPI):**
- **Operation ID:** `dls_orders_timeline_get`
- **Path:** `/api/dls/orders/{order_id}/timeline`
- **Method:** `GET`
- **Tags:** `APP-USER`
- **Action:** `dls_orders_timeline_get`
- **RBAC Role:** `user`

**TRACE_TABLE:**
- **Screen:** `APP_USER_DSH_ORDER_TIMELINE`
  - **Action:** `dls_orders_timeline_get`
  - **Operation ID:** `dls_orders_timeline_get`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/dls/orders/{order_id}/timeline

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 66)
  - **Path:** `/dls/orders/${id}/timeline`
  - **Method:** `UNKNOWN`
  - **Context:** `ORDER_TIMELINE: (id: string) => `/dls/orders/${id}/timeline`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### GET /api/dls/orders/{order_id}/tracking

**Backend (OpenAPI):**
- **Operation ID:** `dls_tracking_get`
- **Path:** `/api/dls/orders/{order_id}/tracking`
- **Method:** `GET`
- **Tags:** `APP-USER`
- **Action:** `dls_tracking_get`
- **RBAC Role:** `user`

**TRACE_TABLE:**
- **Screen:** `APP_USER_DSH_ORDER_TRACKING`
  - **Action:** `dls_tracking_get`
  - **Operation ID:** `dls_tracking_get`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/dls/orders/{order_id}/tracking

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 65)
  - **Path:** `/dls/orders/${id}/tracking`
  - **Method:** `UNKNOWN`
  - **Context:** `ORDER_TRACKING: (id: string) => `/dls/orders/${id}/tracking`,...`
- **Surface:** `APP-CAPTAIN`
  - **File:** `apps\app-captain\src\constants\api.ts` (line 32)
  - **Path:** `/dls/orders/${id}/tracking`
  - **Method:** `UNKNOWN`
  - **Context:** `ORDER_TRACKING: (id: string) => `/dls/orders/${id}/tracking`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### POST /api/dls/partner/inbound/status

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_inbound_status_webhook`
- **Path:** `/api/dls/partner/inbound/status`
- **Method:** `POST`
- **Tags:** `SYSTEM`
- **Action:** `inbound_status_webhook`
- **RBAC Role:** `system`

**TRACE_TABLE:**
- **Screen:** `DASH_OPS_DSH_WEBHOOK_STATUS`
  - **Action:** `inbound_status_webhook`
  - **Operation ID:** `dls_partner_inbound_status_webhook`
  - **Surface:** `DASH-OPS`
  - **RBAC Role:** `system`
  - **Trace Link OK:** `TRUE`

---

### GET /api/dls/partner/orders

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_orders_list`
- **Path:** `/api/dls/partner/orders`
- **Method:** `GET`
- **Tags:** `APP-PARTNER`
- **Action:** `list_orders`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ORDERS_LIST`
  - **Action:** `list_orders`
  - **Operation ID:** `dls_partner_orders_list`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `DASH_PARTNER_DSH_ORDERS`
  - **Action:** `list_orders`
  - **Operation ID:** `dls_partner_orders_list`
  - **Surface:** `DASH-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### GET /api/dls/partner/orders/{order_id}

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_orders_get`
- **Path:** `/api/dls/partner/orders/{order_id}`
- **Method:** `GET`
- **Tags:** `APP-PARTNER`
- **Action:** `load_order`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ORDER_DETAILS`
  - **Action:** `load_order`
  - **Operation ID:** `dls_partner_orders_get`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### POST /api/dls/partner/orders/{order_id}/accept

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_orders_accept`
- **Path:** `/api/dls/partner/orders/{order_id}/accept`
- **Method:** `POST`
- **Tags:** `APP-PARTNER`
- **Action:** `accept_order`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ORDER_ACTIONS`
  - **Action:** `accept_order`
  - **Operation ID:** `dls_partner_orders_accept`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### GET /api/dls/partner/orders/{order_id}/chat/messages

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_chat_list`
- **Path:** `/api/dls/partner/orders/{order_id}/chat/messages`
- **Method:** `GET`
- **Tags:** `APP-PARTNER`
- **Action:** `list_messages`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_CHAT_HISTORY`
  - **Action:** `list_messages`
  - **Operation ID:** `dls_partner_chat_list`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### POST /api/dls/partner/orders/{order_id}/chat/messages

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_chat_send`
- **Path:** `/api/dls/partner/orders/{order_id}/chat/messages`
- **Method:** `POST`
- **Tags:** `APP-PARTNER`
- **Action:** `send_message`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_CHAT`
  - **Action:** `send_message`
  - **Operation ID:** `dls_partner_chat_send`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### POST /api/dls/partner/orders/{order_id}/chat/read-ack

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_chat_read_ack`
- **Path:** `/api/dls/partner/orders/{order_id}/chat/read-ack`
- **Method:** `POST`
- **Tags:** `APP-PARTNER`
- **Action:** `ack_read`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_CHAT_READ_ACK`
  - **Action:** `ack_read`
  - **Operation ID:** `dls_partner_chat_read_ack`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### POST /api/dls/partner/orders/{order_id}/handoff

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_orders_handoff`
- **Path:** `/api/dls/partner/orders/{order_id}/handoff`
- **Method:** `POST`
- **Tags:** `APP-PARTNER`
- **Action:** `handoff_to_captain`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ORDER_HANDOFF`
  - **Action:** `handoff_to_captain`
  - **Operation ID:** `dls_partner_orders_handoff`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### GET /api/dls/partner/orders/{order_id}/notes

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_order_notes_list`
- **Path:** `/api/dls/partner/orders/{order_id}/notes`
- **Method:** `GET`
- **Tags:** `APP-PARTNER`
- **Action:** `list_notes`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ORDER_NOTES`
  - **Action:** `list_notes`
  - **Operation ID:** `dls_partner_order_notes_list`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### POST /api/dls/partner/orders/{order_id}/notes

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_order_notes_create`
- **Path:** `/api/dls/partner/orders/{order_id}/notes`
- **Method:** `POST`
- **Tags:** `APP-PARTNER`
- **Action:** `create_note`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ORDER_NOTES_CREATE`
  - **Action:** `create_note`
  - **Operation ID:** `dls_partner_order_notes_create`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### POST /api/dls/partner/orders/{order_id}/pickup/close

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_pickup_close`
- **Path:** `/api/dls/partner/orders/{order_id}/pickup/close`
- **Method:** `POST`
- **Tags:** `APP-PARTNER`
- **Action:** `submit_pickup_code`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_PICKUP_CLOSE`
  - **Action:** `submit_pickup_code`
  - **Operation ID:** `dls_partner_pickup_close`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### POST /api/dls/partner/orders/{order_id}/ready

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_orders_ready`
- **Path:** `/api/dls/partner/orders/{order_id}/ready`
- **Method:** `POST`
- **Tags:** `APP-PARTNER`
- **Action:** `mark_ready`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ORDER_READY`
  - **Action:** `mark_ready`
  - **Operation ID:** `dls_partner_orders_ready`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### POST /api/dls/partner/orders/{order_id}/receipt/issue

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_receipt_issue`
- **Path:** `/api/dls/partner/orders/{order_id}/receipt/issue`
- **Method:** `POST`
- **Tags:** `APP-PARTNER`
- **Action:** `issue_receipt`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_RECEIPT_ISSUE`
  - **Action:** `issue_receipt`
  - **Operation ID:** `dls_partner_receipt_issue`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### POST /api/dls/partner/orders/{order_id}/reject

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_orders_reject`
- **Path:** `/api/dls/partner/orders/{order_id}/reject`
- **Method:** `POST`
- **Tags:** `APP-PARTNER`
- **Action:** `reject_order`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ORDER_REJECT`
  - **Action:** `reject_order`
  - **Operation ID:** `dls_partner_orders_reject`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### GET /api/dls/partner/orders/{order_id}/timeline

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_orders_timeline_get`
- **Path:** `/api/dls/partner/orders/{order_id}/timeline`
- **Method:** `GET`
- **Tags:** `APP-PARTNER`
- **Action:** `view_timeline`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ORDER_TIMELINE`
  - **Action:** `view_timeline`
  - **Operation ID:** `dls_partner_orders_timeline_get`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/dls/partners/{partner_id}

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 86)
  - **Path:** `/dls/partners/${id}`
  - **Method:** `UNKNOWN`
  - **Context:** `PARTNER_DETAILS: (id: string) => `/dls/partners/${id}`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### POST /api/dls/partners/{partner_id}/notifications

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_notifications_dispatch`
- **Path:** `/api/dls/partners/{partner_id}/notifications`
- **Method:** `POST`
- **Tags:** `SYSTEM`, `APP-USER`
- **Action:** `dispatch_partner_notify`
- **RBAC Role:** `system`

**TRACE_TABLE:**
- **Screen:** `PARTNER_NOTIFICATIONS_DISPATCH`
  - **Action:** `dispatch_partner_notify`
  - **Operation ID:** `dls_partner_notifications_dispatch`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `system`
  - **Trace Link OK:** `TRUE`
- **Screen:** `DASH_OPS_DSH_PARTNER_NOTIF`
  - **Action:** `dispatch_partner_notify`
  - **Operation ID:** `dls_partner_notifications_dispatch`
  - **Surface:** `DASH-OPS`
  - **RBAC Role:** `system`
  - **Trace Link OK:** `TRUE`

---

### GET /api/dls/partners/{partner_id}/policies

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_policies_get`
- **Path:** `/api/dls/partners/{partner_id}/policies`
- **Method:** `GET`
- **Tags:** `APP-USER`
- **Action:** `dls_partner_policies_get`
- **RBAC Role:** `user`

**TRACE_TABLE:**
- **Screen:** `APP_USER_DSH_PARTNER_POLICIES`
  - **Action:** `dls_partner_policies_get`
  - **Operation ID:** `dls_partner_policies_get`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/dls/partners/{partner_id}/policies

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 81)
  - **Path:** `/dls/partners/${id}/policies`
  - **Method:** `UNKNOWN`
  - **Context:** `PARTNER_POLICIES: (id: string) => `/dls/partners/${id}/policies`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### GET /api/dls/partners/{partner_id}/zones

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_zones_get`
- **Path:** `/api/dls/partners/{partner_id}/zones`
- **Method:** `GET`
- **Tags:** `APP-USER`
- **Action:** `dls_partner_zones_get`
- **RBAC Role:** `user`

**TRACE_TABLE:**
- **Screen:** `APP_USER_DSH_PARTNER_ZONES`
  - **Action:** `dls_partner_zones_get`
  - **Operation ID:** `dls_partner_zones_get`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/dls/partners/{partner_id}/zones

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 82)
  - **Path:** `/dls/partners/${id}/zones`
  - **Method:** `UNKNOWN`
  - **Context:** `PARTNER_ZONES: (id: string) => `/dls/partners/${id}/zones`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### POST /api/dls/partners/intake

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_intake_start`
- **Path:** `/api/dls/partners/intake`
- **Method:** `POST`
- **Tags:** `APP-FIELD`
- **Action:** `start_intake`
- **RBAC Role:** `field_agent`

**TRACE_TABLE:**
- **Screen:** `FIELD_PARTNER_INTAKE_START`
  - **Action:** `start_intake`
  - **Operation ID:** `dls_partner_intake_start`
  - **Surface:** `APP-FIELD`
  - **RBAC Role:** `field_agent`
  - **Trace Link OK:** `TRUE`

---

### POST /api/dls/partners/me/inventory/adjust

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_inventory_adjust`
- **Path:** `/api/dls/partners/me/inventory/adjust`
- **Method:** `POST`
- **Tags:** `APP-PARTNER`
- **Action:** `adjust_inventory`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_INVENTORY_ADJUST`
  - **Action:** `adjust_inventory`
  - **Operation ID:** `dls_partner_inventory_adjust`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### GET /api/dls/partners/me/policies

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_policies_me_get`
- **Path:** `/api/dls/partners/me/policies`
- **Method:** `GET`
- **Tags:** `APP-PARTNER`
- **Action:** `load_partner_policies`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_POLICIES`
  - **Action:** `load_partner_policies`
  - **Operation ID:** `dls_partner_policies_me_get`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### PATCH /api/dls/partners/me/policies

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_policies_update`
- **Path:** `/api/dls/partners/me/policies`
- **Method:** `PATCH`
- **Tags:** `APP-PARTNER`
- **Action:** `update_partner_policies`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_POLICIES_UPDATE`
  - **Action:** `update_partner_policies`
  - **Operation ID:** `dls_partner_policies_update`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### GET /api/dls/partners/me/slots

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_slots_list`
- **Path:** `/api/dls/partners/me/slots`
- **Method:** `GET`
- **Tags:** `APP-PARTNER`
- **Action:** `list_slots`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_SLOTS`
  - **Action:** `list_slots`
  - **Operation ID:** `dls_partner_slots_list`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### POST /api/dls/partners/me/slots

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_slots_upsert`
- **Path:** `/api/dls/partners/me/slots`
- **Method:** `POST`
- **Tags:** `APP-PARTNER`
- **Action:** `upsert_slot`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_SLOTS_UPSERT`
  - **Action:** `upsert_slot`
  - **Operation ID:** `dls_partner_slots_upsert`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### DELETE /api/dls/partners/me/slots/{slot_id}

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_slots_delete`
- **Path:** `/api/dls/partners/me/slots/{slot_id}`
- **Method:** `DELETE`
- **Tags:** `APP-PARTNER`
- **Action:** `delete_slot`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_SLOTS_DELETE`
  - **Action:** `delete_slot`
  - **Operation ID:** `dls_partner_slots_delete`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### GET /api/dls/partners/me/zones

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_zones_me_get`
- **Path:** `/api/dls/partners/me/zones`
- **Method:** `GET`
- **Tags:** `APP-PARTNER`
- **Action:** `load_partner_zones`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ZONES`
  - **Action:** `load_partner_zones`
  - **Operation ID:** `dls_partner_zones_me_get`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### PATCH /api/dls/partners/me/zones

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_zones_update`
- **Path:** `/api/dls/partners/me/zones`
- **Method:** `PATCH`
- **Tags:** `APP-PARTNER`
- **Action:** `update_partner_zones`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ZONES_UPDATE`
  - **Action:** `update_partner_zones`
  - **Operation ID:** `dls_partner_zones_update`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### GET /api/dls/partners/pending

**Backend (OpenAPI):**
- **Operation ID:** `dls_partner_pending_list`
- **Path:** `/api/dls/partners/pending`
- **Method:** `GET`
- **Tags:** `APP-FIELD`
- **Action:** `list_pending`
- **RBAC Role:** `field_agent`

**TRACE_TABLE:**
- **Screen:** `DASH_MARKETING_DSHPARTNERS`
  - **Action:** `list_pending`
  - **Operation ID:** `dls_partner_pending_list`
  - **Surface:** `marketing`
  - **RBAC Role:** `field_agent`
  - **Trace Link OK:** `TRUE`

---

### POST /api/dls/quotes

**Backend (OpenAPI):**
- **Operation ID:** `dls_quotes_create`
- **Path:** `/api/dls/quotes`
- **Method:** `POST`
- **Tags:** `APP-USER`
- **Action:** `dls_quotes_create`
- **RBAC Role:** `user`

**Frontend Routes:**
- **Surface:** `WEB-WEBAPP`
  - **File:** `web\webapp\src\services\dshService.ts` (line 59)
  - **Path:** `/dls/quotes`
  - **Method:** `POST`
  - **Context:** `const response = await apiClient.post('/dls/quotes', data);...`

**TRACE_TABLE:**
- **Screen:** `APP_USER_DSH_QUOTES`
  - **Action:** `dls_quotes_create`
  - **Operation ID:** `dls_quotes_create`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/dls/quotes

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 62)
  - **Path:** `/dls/quotes`
  - **Method:** `UNKNOWN`
  - **Context:** `QUOTES: '/dls/quotes',...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### GET /api/dls/slots

**Backend (OpenAPI):**
- **Operation ID:** `dls_slots_list`
- **Path:** `/api/dls/slots`
- **Method:** `GET`
- **Tags:** `APP-USER`
- **Action:** `dls_slots_list`
- **RBAC Role:** `user`

**TRACE_TABLE:**
- **Screen:** `APP_USER_DSH_SLOTS`
  - **Action:** `dls_slots_list`
  - **Operation ID:** `dls_slots_list`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/dls/slots

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 79)
  - **Path:** `/dls/slots`
  - **Method:** `UNKNOWN`
  - **Context:** `SLOTS: '/dls/slots',...`
- **Surface:** `APP-PARTNER`
  - **File:** `apps\app-partner\src\constants\api.ts` (line 48)
  - **Path:** `/dls/slots`
  - **Method:** `UNKNOWN`
  - **Context:** `SLOTS: '/dls/slots',...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### GET /api/ops/dls/audit/logs

**Backend (OpenAPI):**
- **Operation ID:** `ops_dls_audit_logs_list`
- **Path:** `/api/ops/dls/audit/logs`
- **Method:** `GET`
- **Tags:** `DASH-OPS`
- **Action:** `list_audit_logs`
- **RBAC Role:** `ops_audit`

**TRACE_TABLE:**
- **Screen:** `DASH_OPS_DSH_AUDIT_LOGS`
  - **Action:** `list_audit_logs`
  - **Operation ID:** `ops_dls_audit_logs_list`
  - **Surface:** `DASH-OPS`
  - **RBAC Role:** `ops_audit`
  - **Trace Link OK:** `TRUE`

---

### GET /api/ops/dls/disputes

**Backend (OpenAPI):**
- **Operation ID:** `ops_dls_disputes_list`
- **Path:** `/api/ops/dls/disputes`
- **Method:** `GET`
- **Tags:** `DASH-OPS`
- **Action:** `list_disputes`
- **RBAC Role:** `ops_support`

**TRACE_TABLE:**
- **Screen:** `DASH_OPS_DSH_DISPUTES`
  - **Action:** `list_disputes`
  - **Operation ID:** `ops_dls_disputes_list`
  - **Surface:** `DASH-OPS`
  - **RBAC Role:** `ops_support`
  - **Trace Link OK:** `TRUE`

---

### POST /api/ops/dls/inbound/messages

**Backend (OpenAPI):**
- **Operation ID:** `ops_dls_inbound_messages_webhook`
- **Path:** `/api/ops/dls/inbound/messages`
- **Method:** `POST`
- **Tags:** `DASH-OPS`
- **Action:** `ingest_inbound`
- **RBAC Role:** `system`

**TRACE_TABLE:**
- **Screen:** `DASH_OPS_DSH_INBOUND_PIPELINE`
  - **Action:** `ingest_inbound`
  - **Operation ID:** `ops_dls_inbound_messages_webhook`
  - **Surface:** `DASH-OPS`
  - **RBAC Role:** `system`
  - **Trace Link OK:** `TRUE`

---

### GET /api/ops/dls/orders

**Backend (OpenAPI):**
- **Operation ID:** `ops_dls_orders_list`
- **Path:** `/api/ops/dls/orders`
- **Method:** `GET`
- **Tags:** `DASH-OPS`
- **Action:** `list_live_orders`
- **RBAC Role:** `ops_dispatch`

**TRACE_TABLE:**
- **Screen:** `DASH_FLEET_DSH_DELIVERIES`
  - **Action:** `list_live_orders`
  - **Operation ID:** `ops_dls_orders_list`
  - **Surface:** `DASH-FLEET`
  - **RBAC Role:** `ops_dispatch`
  - **Trace Link OK:** `TRUE`

---

### GET /api/ops/dls/orders/{order_id}

**Backend (OpenAPI):**
- **Operation ID:** `ops_dls_orders_get`
- **Path:** `/api/ops/dls/orders/{order_id}`
- **Method:** `GET`
- **Tags:** `DASH-OPS`
- **Action:** `load_order`
- **RBAC Role:** `ops_dispatch`

**TRACE_TABLE:**
- **Screen:** `DASH_OPS_DSH_ORDER_DETAILS`
  - **Action:** `load_order`
  - **Operation ID:** `ops_dls_orders_get`
  - **Surface:** `DASH-OPS`
  - **RBAC Role:** `ops_dispatch`
  - **Trace Link OK:** `TRUE`

---

### POST /api/ops/dls/orders/{order_id}/dispatch/assign

**Backend (OpenAPI):**
- **Operation ID:** `ops_dls_dispatch_assign`
- **Path:** `/api/ops/dls/orders/{order_id}/dispatch/assign`
- **Method:** `POST`
- **Tags:** `DASH-OPS`
- **Action:** `assign_captain`
- **RBAC Role:** `ops_dispatch`

**TRACE_TABLE:**
- **Screen:** `DASH_OPS_DSH_DISPATCH_ASSIGN`
  - **Action:** `assign_captain`
  - **Operation ID:** `ops_dls_dispatch_assign`
  - **Surface:** `DASH-OPS`
  - **RBAC Role:** `ops_dispatch`
  - **Trace Link OK:** `TRUE`

---

### POST /api/ops/dls/partners/{partner_id}/notifications

**Backend (OpenAPI):**
- **Operation ID:** `ops_dls_partner_notifications_dispatch`
- **Path:** `/api/ops/dls/partners/{partner_id}/notifications`
- **Method:** `POST`
- **Tags:** `DASH-OPS`
- **Action:** `dispatch_partner_notify`
- **RBAC Role:** `ops_partner_ops`

**TRACE_TABLE:**
- **Screen:** `DASH_OPS_DSH_PARTNER_NOTIF_OPS`
  - **Action:** `dispatch_partner_notify`
  - **Operation ID:** `ops_dls_partner_notifications_dispatch`
  - **Surface:** `DASH-OPS`
  - **RBAC Role:** `ops_partner_ops`
  - **Trace Link OK:** `TRUE`

---

### GET /api/ops/dls/partners/onboarding

**Backend (OpenAPI):**
- **Operation ID:** `ops_dls_partners_onboarding_list`
- **Path:** `/api/ops/dls/partners/onboarding`
- **Method:** `GET`
- **Tags:** `DASH-OPS`
- **Action:** `list_partner_onboarding`
- **RBAC Role:** `ops_partner_ops`

**TRACE_TABLE:**
- **Screen:** `DASH_OPS_DSH_ONBOARDING_QUEUE`
  - **Action:** `list_partner_onboarding`
  - **Operation ID:** `ops_dls_partners_onboarding_list`
  - **Surface:** `DASH-OPS`
  - **RBAC Role:** `ops_partner_ops`
  - **Trace Link OK:** `TRUE`

---

### GET /api/ops/dls/sla/breaches

**Backend (OpenAPI):**
- **Operation ID:** `ops_dls_sla_breaches_list`
- **Path:** `/api/ops/dls/sla/breaches`
- **Method:** `GET`
- **Tags:** `DASH-OPS`
- **Action:** `list_sla_breaches`
- **RBAC Role:** `ops_dispatch`

**TRACE_TABLE:**
- **Screen:** `DASH_OPS_DSH_SLA_BREACHES`
  - **Action:** `list_sla_breaches`
  - **Operation ID:** `ops_dls_sla_breaches_list`
  - **Surface:** `DASH-OPS`
  - **RBAC Role:** `ops_dispatch`
  - **Trace Link OK:** `TRUE`

---

### PATCH /api/ops/dls/slots/{slot_id}

**Backend (OpenAPI):**
- **Operation ID:** `ops_dls_slots_update`
- **Path:** `/api/ops/dls/slots/{slot_id}`
- **Method:** `PATCH`
- **Tags:** `DASH-OPS`
- **Action:** `update_slot`
- **RBAC Role:** `ops_darkstore`

**TRACE_TABLE:**
- **Screen:** `DASH_OPS_DSH_SLOT_OVERRIDE`
  - **Action:** `update_slot`
  - **Operation ID:** `ops_dls_slots_update`
  - **Surface:** `DASH-OPS`
  - **RBAC Role:** `ops_darkstore`
  - **Trace Link OK:** `TRUE`

---

## AMN Service (27 routes)

### GET /api/amn/captain/offers

**Backend (OpenAPI):**
- **Operation ID:** `amn_captain_offers_list`
- **Path:** `/api/amn/captain/offers`
- **Method:** `GET`
- **Tags:** `Captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_AMN_OFFERS_LIST`
  - **Action:** `list_offers`
  - **Operation ID:** `amn_captain_offers_list`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

**TRACEABILITY:**
- **Entity:** `APP-CAPTAIN`
  - **Screen:** `screen.jobs_offers_list`
  - **Endpoint:** `GET /api/amn/captain/offers`
- **Entity:** `APP-CAPTAIN`
  - **Screen:** `screen.job_offer_amn`
  - **Endpoint:** `GET /api/amn/captain/offers`

---

### POST /api/amn/captain/offers/{offer_id}/accept

**Backend (OpenAPI):**
- **Operation ID:** `amn_captain_offer_accept`
- **Path:** `/api/amn/captain/offers/{offer_id}/accept`
- **Method:** `POST`
- **Tags:** `Captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_AMN_OFFER_ACCEPT`
  - **Action:** `accept_offer`
  - **Operation ID:** `amn_captain_offers_accept`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

**TRACEABILITY:**
- **Entity:** `APP-CAPTAIN`
  - **Screen:** `screen.job_offer_amn`
  - **Endpoint:** `POST /api/amn/captain/offers/{offer_id}/accept`

---

### GET /api/amn/captain/trips

**Backend (OpenAPI):**
- **Operation ID:** `amn_captain_trips_list`
- **Path:** `/api/amn/captain/trips`
- **Method:** `GET`
- **Tags:** `Captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_AMN_TRIPS_LIST`
  - **Action:** `list_trips`
  - **Operation ID:** `amn_captain_trips_list`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

**TRACEABILITY:**
- **Entity:** `APP-CAPTAIN`
  - **Screen:** `screen.home_status`
  - **Endpoint:** `GET /api/amn/captain/trips`

---

### POST /api/amn/captain/trips/{trip_id}/status

**Backend (OpenAPI):**
- **Operation ID:** `amn_captain_trip_update_status`
- **Path:** `/api/amn/captain/trips/{trip_id}/status`
- **Method:** `POST`
- **Tags:** `Captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_AMN_TRIP_UPDATE_STATUS`
  - **Action:** `update_status`
  - **Operation ID:** `amn_captain_trip_update_status`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

**TRACEABILITY:**
- **Entity:** `APP-CAPTAIN`
  - **Screen:** `screen.job_detail_amn`
  - **Endpoint:** `POST /api/amn/captain/trips/{trip_id}/status`

---

### GET /api/amn/driver/trips/{trip_id}

**Backend (OpenAPI):**
- **Operation ID:** `amn_trip_get_assigned`
- **Path:** `/api/amn/driver/trips/{trip_id}`
- **Method:** `GET`
- **Tags:** `Captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_AMN_TRIP_ASSIGNED_GET`
  - **Action:** `get_assigned_trip`
  - **Operation ID:** `amn_trip_get_assigned`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

---

### POST /api/amn/driver/trips/{trip_id}/accept

**Backend (OpenAPI):**
- **Operation ID:** `amn_trip_accept`
- **Path:** `/api/amn/driver/trips/{trip_id}/accept`
- **Method:** `POST`
- **Tags:** `Captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_AMN_TRIP_ACCEPT`
  - **Action:** `accept_trip`
  - **Operation ID:** `amn_trip_accept`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

---

### POST /api/amn/driver/trips/{trip_id}/offers/{offer_id}/respond

**Backend (OpenAPI):**
- **Operation ID:** `amn_trip_offer_respond`
- **Path:** `/api/amn/driver/trips/{trip_id}/offers/{offer_id}/respond`
- **Method:** `POST`
- **Tags:** `Captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_AMN_OFFER_RESPOND`
  - **Action:** `respond_offer`
  - **Operation ID:** `amn_trip_offer_respond`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

**TRACEABILITY:**
- **Entity:** `APP-CAPTAIN`
  - **Screen:** `screen.job_detail_amn`
  - **Endpoint:** `POST /api/amn/driver/trips/{trip_id}/offers/{offer_id}/respond`

---

### POST /api/amn/driver/trips/{trip_id}/payment-confirm

**Backend (OpenAPI):**
- **Operation ID:** `amn_trip_confirm_payment`
- **Path:** `/api/amn/driver/trips/{trip_id}/payment-confirm`
- **Method:** `POST`
- **Tags:** `Captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_AMN_TRIP_PAYMENT_CONFIRM`
  - **Action:** `confirm_payment`
  - **Operation ID:** `amn_trip_confirm_payment`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

**TRACEABILITY:**
- **Entity:** `APP-CAPTAIN`
  - **Screen:** `screen.job_detail_amn`
  - **Endpoint:** `POST /api/amn/driver/trips/{trip_id}/payment-confirm`

---

### POST /api/amn/driver/trips/{trip_id}/sos

**Backend (OpenAPI):**
- **Operation ID:** `amn_trip_sos_driver`
- **Path:** `/api/amn/driver/trips/{trip_id}/sos`
- **Method:** `POST`
- **Tags:** `Captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_AMN_TRIP_SOS`
  - **Action:** `sos_trip`
  - **Operation ID:** `amn_trip_sos_driver`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

**TRACEABILITY:**
- **Entity:** `APP-CAPTAIN`
  - **Screen:** `screen.job_sos_panel`
  - **Endpoint:** `POST /api/amn/driver/trips/{trip_id}/sos`

---

### POST /api/amn/driver/trips/{trip_id}/status

**Backend (OpenAPI):**
- **Operation ID:** `amn_trip_update_status`
- **Path:** `/api/amn/driver/trips/{trip_id}/status`
- **Method:** `POST`
- **Tags:** `Captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_AMN_TRIP_STATUS_UPDATE`
  - **Action:** `update_status`
  - **Operation ID:** `amn_trip_update_status`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

**TRACEABILITY:**
- **Entity:** `APP-CAPTAIN`
  - **Screen:** `screen.job_detail_amn`
  - **Endpoint:** `POST /api/amn/driver/trips/{trip_id}/status`

---

### POST /api/amn/negotiations

**Backend (OpenAPI):**
- **Operation ID:** `amn_negotiation_start`
- **Path:** `/api/amn/negotiations`
- **Method:** `POST`
- **Tags:** `Passenger`

**TRACE_TABLE:**
- **Screen:** `APP_USER_AMN_NEGOTIATION`
  - **Action:** `start_negotiation`
  - **Operation ID:** `amn_negotiation_start`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_AMN_NEGOTIATION`
  - **Action:** `start_negotiation`
  - **Operation ID:** `amn_negotiation_start`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_AMN_NEGOTIATION`
  - **Action:** `start_negotiation`
  - **Operation ID:** `amn_negotiation_start`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### GET /api/amn/places/suggestions

**Backend (OpenAPI):**
- **Operation ID:** `amn_places_autocomplete`
- **Path:** `/api/amn/places/suggestions`
- **Method:** `GET`
- **Tags:** `Passenger`

**TRACE_TABLE:**
- **Screen:** `APP_USER_AMN_PLACES`
  - **Action:** `autocomplete_places`
  - **Operation ID:** `amn_places_autocomplete`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_AMN_PLACES`
  - **Action:** `autocomplete_places`
  - **Operation ID:** `amn_places_autocomplete`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_AMN_PLACES`
  - **Action:** `autocomplete_places`
  - **Operation ID:** `amn_places_autocomplete`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/amn/places/suggestions

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 126)
  - **Path:** `/amn/places/suggestions`
  - **Method:** `UNKNOWN`
  - **Context:** `PLACES: '/amn/places/suggestions',...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### POST /api/amn/quotes

**Backend (OpenAPI):**
- **Operation ID:** `amn_quote_create`
- **Path:** `/api/amn/quotes`
- **Method:** `POST`
- **Tags:** `Passenger`

**TRACE_TABLE:**
- **Screen:** `APP_USER_AMN_QUOTE`
  - **Action:** `create_quote`
  - **Operation ID:** `amn_quote_create`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_AMN_QUOTE`
  - **Action:** `create_quote`
  - **Operation ID:** `amn_quote_create`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_AMN_QUOTE`
  - **Action:** `create_quote`
  - **Operation ID:** `amn_quote_create`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/amn/quotes

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 119)
  - **Path:** `/amn/quotes`
  - **Method:** `UNKNOWN`
  - **Context:** `QUOTES: '/amn/quotes',...`
- **Surface:** `APP-CAPTAIN`
  - **File:** `apps\app-captain\src\constants\api.ts` (line 48)
  - **Path:** `/amn/quotes`
  - **Method:** `UNKNOWN`
  - **Context:** `QUOTES: '/amn/quotes',...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### POST /api/amn/trips

**Backend (OpenAPI):**
- **Operation ID:** `amn_trip_create`
- **Path:** `/api/amn/trips`
- **Method:** `POST`
- **Tags:** `Passenger`

**TRACE_TABLE:**
- **Screen:** `APP_USER_AMN_TRIP_CREATE`
  - **Action:** `create_trip`
  - **Operation ID:** `amn_trip_create`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_AMN_TRIP_CREATE`
  - **Action:** `create_trip`
  - **Operation ID:** `amn_trip_create`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_AMN_TRIP_CREATE`
  - **Action:** `create_trip`
  - **Operation ID:** `amn_trip_create`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### GET /api/amn/trips

**Backend (OpenAPI):**
- **Operation ID:** `amn_trips_list`
- **Path:** `/api/amn/trips`
- **Method:** `GET`
- **Tags:** `Passenger`

**TRACE_TABLE:**
- **Screen:** `APP_USER_AMN_TRIPS`
  - **Action:** `list_trips`
  - **Operation ID:** `amn_trips_list`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_AMN_TRIPS`
  - **Action:** `list_trips`
  - **Operation ID:** `amn_trips_list`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_AMN_TRIPS`
  - **Action:** `list_trips`
  - **Operation ID:** `amn_trips_list`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/amn/trips

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 120)
  - **Path:** `/amn/trips`
  - **Method:** `UNKNOWN`
  - **Context:** `TRIPS: '/amn/trips',...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### GET /api/amn/trips/{trip_id}

**Backend (OpenAPI):**
- **Operation ID:** `amn_trip_get`
- **Path:** `/api/amn/trips/{trip_id}`
- **Method:** `GET`
- **Tags:** `Passenger`

**TRACE_TABLE:**
- **Screen:** `APP_USER_AMN_TRIP_DETAILS`
  - **Action:** `get_trip`
  - **Operation ID:** `amn_trip_get`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_AMN_TRIP_DETAILS`
  - **Action:** `get_trip`
  - **Operation ID:** `amn_trip_get`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_AMN_TRIP_DETAILS`
  - **Action:** `get_trip`
  - **Operation ID:** `amn_trip_get`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/amn/trips/{trip_id}

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 121)
  - **Path:** `/amn/trips/${id}`
  - **Method:** `UNKNOWN`
  - **Context:** `TRIP_DETAILS: (id: string) => `/amn/trips/${id}`,...`
- **Surface:** `APP-CAPTAIN`
  - **File:** `apps\app-captain\src\constants\api.ts` (line 41)
  - **Path:** `/amn/trips/${id}`
  - **Method:** `UNKNOWN`
  - **Context:** `TRIP_DETAILS: (id: string) => `/amn/trips/${id}`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### POST /api/amn/trips/{trip_id}/cancel

**Backend (OpenAPI):**
- **Operation ID:** `amn_trip_cancel`
- **Path:** `/api/amn/trips/{trip_id}/cancel`
- **Method:** `POST`
- **Tags:** `Passenger`

**TRACE_TABLE:**
- **Screen:** `APP_USER_AMN_TRIP_CANCEL`
  - **Action:** `cancel_trip`
  - **Operation ID:** `amn_trip_cancel`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_AMN_TRIP_CANCEL`
  - **Action:** `cancel_trip`
  - **Operation ID:** `amn_trip_cancel`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_AMN_TRIP_CANCEL`
  - **Action:** `cancel_trip`
  - **Operation ID:** `amn_trip_cancel`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### POST /api/amn/trips/{trip_id}/offers

**Backend (OpenAPI):**
- **Operation ID:** `amn_trip_offer_create`
- **Path:** `/api/amn/trips/{trip_id}/offers`
- **Method:** `POST`
- **Tags:** `Passenger`

**TRACE_TABLE:**
- **Screen:** `APP_USER_AMN_TRIP_OFFER_CREATE`
  - **Action:** `create_offer`
  - **Operation ID:** `amn_trip_offer_create`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_AMN_TRIP_OFFER_CREATE`
  - **Action:** `create_offer`
  - **Operation ID:** `amn_trip_offer_create`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_AMN_TRIP_OFFER_CREATE`
  - **Action:** `create_offer`
  - **Operation ID:** `amn_trip_offer_create`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### POST /api/amn/trips/{trip_id}/offers/{offer_id}/accept

**Backend (OpenAPI):**
- **Operation ID:** `amn_trip_offer_accept`
- **Path:** `/api/amn/trips/{trip_id}/offers/{offer_id}/accept`
- **Method:** `POST`
- **Tags:** `Passenger`

**TRACE_TABLE:**
- **Screen:** `APP_USER_AMN_TRIP_OFFER_ACCEPT`
  - **Action:** `accept_offer`
  - **Operation ID:** `amn_trip_offer_accept`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_AMN_TRIP_OFFER_ACCEPT`
  - **Action:** `accept_offer`
  - **Operation ID:** `amn_trip_offer_accept`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_AMN_TRIP_OFFER_ACCEPT`
  - **Action:** `accept_offer`
  - **Operation ID:** `amn_trip_offer_accept`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### POST /api/amn/trips/{trip_id}/rating

**Backend (OpenAPI):**
- **Operation ID:** `amn_trip_rate`
- **Path:** `/api/amn/trips/{trip_id}/rating`
- **Method:** `POST`
- **Tags:** `Passenger`

**TRACE_TABLE:**
- **Screen:** `APP_USER_AMN_TRIP_RATE`
  - **Action:** `rate_trip`
  - **Operation ID:** `amn_trip_rate`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_AMN_TRIP_RATE`
  - **Action:** `rate_trip`
  - **Operation ID:** `amn_trip_rate`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_AMN_TRIP_RATE`
  - **Action:** `rate_trip`
  - **Operation ID:** `amn_trip_rate`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/amn/trips/{trip_id}/rating

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 123)
  - **Path:** `/amn/trips/${id}/rating`
  - **Method:** `UNKNOWN`
  - **Context:** `TRIP_RATE: (id: string) => `/amn/trips/${id}/rating`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### POST /api/amn/trips/{trip_id}/sos

**Backend (OpenAPI):**
- **Operation ID:** `amn_trip_sos`
- **Path:** `/api/amn/trips/{trip_id}/sos`
- **Method:** `POST`
- **Tags:** `Passenger`

**TRACE_TABLE:**
- **Screen:** `APP_USER_AMN_SOS`
  - **Action:** `trigger_sos`
  - **Operation ID:** `amn_trip_sos`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_AMN_SOS`
  - **Action:** `trigger_sos`
  - **Operation ID:** `amn_trip_sos`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_AMN_SOS`
  - **Action:** `trigger_sos`
  - **Operation ID:** `amn_trip_sos`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/amn/trips/{trip_id}/sos

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 124)
  - **Path:** `/amn/trips/${id}/sos`
  - **Method:** `UNKNOWN`
  - **Context:** `TRIP_SOS: (id: string) => `/amn/trips/${id}/sos`,...`
- **Surface:** `APP-CAPTAIN`
  - **File:** `apps\app-captain\src\constants\api.ts` (line 47)
  - **Path:** `/amn/trips/${id}/sos`
  - **Method:** `UNKNOWN`
  - **Context:** `TRIP_SOS: (id: string) => `/amn/trips/${id}/sos`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

## WLT Service (10 routes)

### UNKNOWN /api/wlt/intents

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 96)
  - **Path:** `/wlt/intents`
  - **Method:** `UNKNOWN`
  - **Context:** `INTENTS: '/wlt/intents',...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### UNKNOWN /api/wlt/intents/{intent_id}

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 97)
  - **Path:** `/wlt/intents/${id}`
  - **Method:** `UNKNOWN`
  - **Context:** `INTENT_DETAILS: (id: string) => `/wlt/intents/${id}`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### UNKNOWN /api/wlt/intents/{intent_id}/confirm

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 98)
  - **Path:** `/wlt/intents/${id}/confirm`
  - **Method:** `UNKNOWN`
  - **Context:** `INTENT_CONFIRM: (id: string) => `/wlt/intents/${id}/confirm`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### POST /partner/wallet/exports

**Backend (OpenAPI):**
- **Operation ID:** `partner_wallet_exports`
- **Path:** `/partner/wallet/exports`
- **Method:** `POST`
- **Tags:** `Finance`
- **Surface:** `APP-PARTNER`
- **Screen:** `screen.finance_export`
- **Action:** `request_finance_export`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_WALLET_EXPORTS`
  - **Action:** `export_data`
  - **Operation ID:** `partner_wallet_exports`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_WALLET_EXPORTS`
  - **Action:** `export_data`
  - **Operation ID:** `partner_wallet_exports`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_WALLET_EXPORTS`
  - **Action:** `export_data`
  - **Operation ID:** `partner_wallet_exports`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### GET /partner/wallet/finance/overview

**Backend (OpenAPI):**
- **Operation ID:** `partner_wallet_finance_overview`
- **Path:** `/partner/wallet/finance/overview`
- **Method:** `GET`
- **Tags:** `Finance`
- **Surface:** `APP-PARTNER`
- **Screen:** `screen.finance_overview`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_WALLET_FINANCE_OVERVIEW`
  - **Action:** `get_overview`
  - **Operation ID:** `partner_wallet_finance_overview`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_WALLET_FINANCE_OVERVIEW`
  - **Action:** `get_overview`
  - **Operation ID:** `partner_wallet_finance_overview`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_WALLET_FINANCE_OVERVIEW`
  - **Action:** `get_overview`
  - **Operation ID:** `partner_wallet_finance_overview`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### GET /partner/wallet/ledger

**Backend (OpenAPI):**
- **Operation ID:** `partner_wallet_ledger`
- **Path:** `/partner/wallet/ledger`
- **Method:** `GET`
- **Tags:** `Finance`
- **Surface:** `APP-PARTNER`
- **Screen:** `screen.finance_transactions`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_WALLET_LEDGER`
  - **Action:** `get_ledger`
  - **Operation ID:** `partner_wallet_ledger`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_WALLET_LEDGER`
  - **Action:** `get_ledger`
  - **Operation ID:** `partner_wallet_ledger`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_WALLET_LEDGER`
  - **Action:** `get_ledger`
  - **Operation ID:** `partner_wallet_ledger`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### GET /partner/wallet/settlements

**Backend (OpenAPI):**
- **Operation ID:** `partner_wallet_settlements`
- **Path:** `/partner/wallet/settlements`
- **Method:** `GET`
- **Tags:** `Finance`
- **Surface:** `APP-PARTNER`
- **Screen:** `screen.finance_settlements`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_WALLET_SETTLEMENTS`
  - **Action:** `list_settlements`
  - **Operation ID:** `partner_wallet_settlements`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_WALLET_SETTLEMENTS`
  - **Action:** `list_settlements`
  - **Operation ID:** `partner_wallet_settlements`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_WALLET_SETTLEMENTS`
  - **Action:** `list_settlements`
  - **Operation ID:** `partner_wallet_settlements`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### GET /partner/wallet/settlements/{settlement_id}

**Backend (OpenAPI):**
- **Operation ID:** `partner_wallet_settlement_get`
- **Path:** `/partner/wallet/settlements/{settlement_id}`
- **Method:** `GET`
- **Tags:** `Finance`
- **Surface:** `APP-PARTNER`
- **Screen:** `screen.finance_settlements`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_WALLET_SETTLEMENT_DETAILS`
  - **Action:** `get_settlement`
  - **Operation ID:** `partner_wallet_settlement_get`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_WALLET_SETTLEMENT_DETAILS`
  - **Action:** `get_settlement`
  - **Operation ID:** `partner_wallet_settlement_get`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_WALLET_SETTLEMENT_DETAILS`
  - **Action:** `get_settlement`
  - **Operation ID:** `partner_wallet_settlement_get`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### POST /wallet/intents

**Backend (OpenAPI):**
- **Operation ID:** `wallet_intents_create`
- **Path:** `/wallet/intents`
- **Method:** `POST`
- **Tags:** `APP-USER`
- **Action:** `wallet_intents_create`
- **RBAC Role:** `user`

**TRACE_TABLE:**
- **Screen:** `APP_USER_WLT_INTENT_CREATE`
  - **Action:** `create_intent`
  - **Operation ID:** `wallet_intents_create`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### GET /wallet/intents/{id}

---

## KNZ Service (19 routes)

### GET /knz/categories

**Backend (OpenAPI):**
- **Operation ID:** `knz_get_categories`
- **Path:** `/knz/categories`
- **Method:** `GET`
- **Tags:** `KNZ Public Browse`

**TRACE_TABLE:**
- **Screen:** `APP_USER_KNZ_CATEGORIES`
  - **Action:** `get_categories`
  - **Operation ID:** `knz_get_categories`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_KNZ_CATEGORIES`
  - **Action:** `get_categories`
  - **Operation ID:** `knz_get_categories`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /knz/categories

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 111)
  - **Path:** `/knz/categories`
  - **Method:** `UNKNOWN`
  - **Context:** `CATEGORIES: '/knz/categories',...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### GET /knz/home-feed

**Backend (OpenAPI):**
- **Operation ID:** `knz_get_home_feed`
- **Path:** `/knz/home-feed`
- **Method:** `GET`
- **Tags:** `KNZ Public Browse`

**TRACE_TABLE:**
- **Screen:** `APP_USER_KNZ_HOME`
  - **Action:** `get_home_feed`
  - **Operation ID:** `knz_get_home_feed`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_KNZ_HOME`
  - **Action:** `get_home_feed`
  - **Operation ID:** `knz_get_home_feed`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### GET /knz/listings/{listing_id}

**Backend (OpenAPI):**
- **Operation ID:** `knz_get_listing`
- **Path:** `/knz/listings/{listing_id}`
- **Method:** `GET`
- **Tags:** `KNZ Public Listings`

**TRACE_TABLE:**
- **Screen:** `APP_USER_KNZ_LISTING_DETAILS`
  - **Action:** `get_listing`
  - **Operation ID:** `knz_get_listing`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_KNZ_LISTING_DETAILS`
  - **Action:** `get_listing`
  - **Operation ID:** `knz_get_listing`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### POST /knz/listings/{listing_id}

**Backend (OpenAPI):**
- **Operation ID:** `knz_toggle_favorite`
- **Path:** `/knz/listings/{listing_id}`
- **Method:** `POST`
- **Tags:** `KNZ Public Listings`

**TRACE_TABLE:**
- **Screen:** `APP_USER_KNZ_FAVORITES`
  - **Action:** `toggle_favorite`
  - **Operation ID:** `knz_toggle_favorite`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_KNZ_FAVORITES`
  - **Action:** `toggle_favorite`
  - **Operation ID:** `knz_toggle_favorite`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /knz/listings/{listing_id}

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 103)
  - **Path:** `/knz/listings/${id}`
  - **Method:** `UNKNOWN`
  - **Context:** `LISTING_DETAILS: (id: string) => `/knz/listings/${id}`,...`
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 106)
  - **Path:** `/knz/listings/${id}`
  - **Method:** `UNKNOWN`
  - **Context:** `LISTING_UPDATE: (id: string) => `/knz/listings/${id}`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### GET /knz/listings/{listing_id}/chat/messages

**Backend (OpenAPI):**
- **Operation ID:** `knz_list_chat_messages`
- **Path:** `/knz/listings/{listing_id}/chat/messages`
- **Method:** `GET`
- **Tags:** `KNZ Public Chat`

**TRACE_TABLE:**
- **Screen:** `APP_USER_KNZ_CHAT_THREAD`
  - **Action:** `list_messages`
  - **Operation ID:** `knz_list_chat_messages`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_KNZ_CHAT_THREAD`
  - **Action:** `list_messages`
  - **Operation ID:** `knz_list_chat_messages`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### POST /knz/listings/{listing_id}/chat/messages

**Backend (OpenAPI):**
- **Operation ID:** `knz_send_chat_message`
- **Path:** `/knz/listings/{listing_id}/chat/messages`
- **Method:** `POST`
- **Tags:** `KNZ Public Chat`

**TRACE_TABLE:**
- **Screen:** `APP_USER_KNZ_CHAT_THREAD`
  - **Action:** `send_message`
  - **Operation ID:** `knz_send_chat_message`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_KNZ_CHAT_THREAD`
  - **Action:** `send_message`
  - **Operation ID:** `knz_send_chat_message`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### PUT /knz/listings/{listing_id}/chat/messages/read

**Backend (OpenAPI):**
- **Operation ID:** `knz_mark_messages_read`
- **Path:** `/knz/listings/{listing_id}/chat/messages/read`
- **Method:** `PUT`
- **Tags:** `KNZ Public Chat`

**TRACE_TABLE:**
- **Screen:** `APP_USER_KNZ_CHAT_THREAD`
  - **Action:** `mark_read`
  - **Operation ID:** `knz_mark_messages_read`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_KNZ_CHAT_THREAD`
  - **Action:** `mark_read`
  - **Operation ID:** `knz_mark_messages_read`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### GET /knz/listings/favorites

**Backend (OpenAPI):**
- **Operation ID:** `knz_get_favorites`
- **Path:** `/knz/listings/favorites`
- **Method:** `GET`
- **Tags:** `KNZ Public Listings`

**TRACE_TABLE:**
- **Screen:** `APP_USER_KNZ_FAVORITES`
  - **Action:** `get_favorites`
  - **Operation ID:** `knz_get_favorites`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_KNZ_FAVORITES`
  - **Action:** `get_favorites`
  - **Operation ID:** `knz_get_favorites`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### POST /knz/orders

**Backend (OpenAPI):**
- **Operation ID:** `knz_create_order`
- **Path:** `/knz/orders`
- **Method:** `POST`
- **Tags:** `KNZ Public Orders`

**TRACE_TABLE:**
- **Screen:** `APP_USER_KNZ_CREATE_ORDER`
  - **Action:** `create_order`
  - **Operation ID:** `knz_create_order`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_KNZ_CREATE_ORDER`
  - **Action:** `create_order`
  - **Operation ID:** `knz_create_order`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### GET /knz/orders

**Backend (OpenAPI):**
- **Operation ID:** `knz_list_orders`
- **Path:** `/knz/orders`
- **Method:** `GET`
- **Tags:** `KNZ Public Orders`

**TRACE_TABLE:**
- **Screen:** `APP_USER_KNZ_ORDERS`
  - **Action:** `list_orders`
  - **Operation ID:** `knz_list_orders`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_KNZ_ORDERS`
  - **Action:** `list_orders`
  - **Operation ID:** `knz_list_orders`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /knz/orders

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 109)
  - **Path:** `/knz/orders`
  - **Method:** `UNKNOWN`
  - **Context:** `ORDERS: '/knz/orders',...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### GET /knz/orders/{id}

---

### POST /knz/orders/{id}

---

### POST /knz/orders/{id}/cancel

---

### POST /knz/orders/{id}/dispatch-dls

---

### POST /knz/reports

**Backend (OpenAPI):**
- **Operation ID:** `knz_create_abuse_report`
- **Path:** `/knz/reports`
- **Method:** `POST`
- **Tags:** `KNZ Public Reporting`

**TRACE_TABLE:**
- **Screen:** `APP_USER_KNZ_REPORT_ABUSE`
  - **Action:** `create_report`
  - **Operation ID:** `knz_create_abuse_report`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_KNZ_REPORT_ABUSE`
  - **Action:** `create_report`
  - **Operation ID:** `knz_create_abuse_report`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### GET /knz/search

**Backend (OpenAPI):**
- **Operation ID:** `knz_search_listings`
- **Path:** `/knz/search`
- **Method:** `GET`
- **Tags:** `KNZ Public Browse`

**TRACE_TABLE:**
- **Screen:** `APP_USER_KNZ_SEARCH`
  - **Action:** `search_listings`
  - **Operation ID:** `knz_search_listings`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_KNZ_SEARCH`
  - **Action:** `search_listings`
  - **Operation ID:** `knz_search_listings`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

## ARB Service (15 routes)

### GET /arb/bookings

**Backend (OpenAPI):**
- **Operation ID:** `arb_bookings_list`
- **Path:** `/arb/bookings`
- **Method:** `GET`
- **Tags:** `APP-USER`
- **RBAC Role:** `customer`

**TRACE_TABLE:**
- **Screen:** `APP_USER_ARB_BOOKINGS`
  - **Action:** `list_bookings`
  - **Operation ID:** `arb_bookings_list`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### POST /arb/bookings

**Backend (OpenAPI):**
- **Operation ID:** `arb_bookings_create`
- **Path:** `/arb/bookings`
- **Method:** `POST`
- **Tags:** `APP-USER`
- **Action:** `create_booking`
- **RBAC Role:** `customer`

**TRACE_TABLE:**
- **Screen:** `APP_USER_ARB_BOOKING_CREATE`
  - **Action:** `create_booking`
  - **Operation ID:** `arb_bookings_create`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /arb/bookings

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 131)
  - **Path:** `/arb/bookings`
  - **Method:** `UNKNOWN`
  - **Context:** `BOOKINGS: '/arb/bookings',...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### GET /arb/bookings/{booking_id}

**Backend (OpenAPI):**
- **Operation ID:** `arb_bookings_get`
- **Path:** `/arb/bookings/{booking_id}`
- **Method:** `GET`
- **Tags:** `APP-USER`, `APP-PARTNER`

**TRACE_TABLE:**
- **Screen:** `APP_USER_ARB_BOOKING_DETAILS`
  - **Action:** `get_booking`
  - **Operation ID:** `arb_bookings_get`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ARB_BOOKING_DETAILS`
  - **Action:** `get_booking`
  - **Operation ID:** `arb_bookings_get`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### POST /arb/bookings/{booking_id}

**Backend (OpenAPI):**
- **Operation ID:** `arb_bookings_update_status`
- **Path:** `/arb/bookings/{booking_id}`
- **Method:** `POST`
- **Tags:** `APP-USER`, `APP-PARTNER`
- **Action:** `update_booking_status`

**TRACE_TABLE:**
- **Screen:** `APP_USER_ARB_BOOKING_STATUS_UPDATE`
  - **Action:** `update_status`
  - **Operation ID:** `arb_bookings_update_status`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ARB_BOOKING_STATUS_UPDATE`
  - **Action:** `update_status`
  - **Operation ID:** `arb_bookings_update_status`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /arb/bookings/{booking_id}

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 132)
  - **Path:** `/arb/bookings/${id}`
  - **Method:** `UNKNOWN`
  - **Context:** `BOOKING_DETAILS: (id: string) => `/arb/bookings/${id}`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### GET /arb/bookings/{booking_id}/chat/messages

**Backend (OpenAPI):**
- **Operation ID:** `arb_chat_messages_list`
- **Path:** `/arb/bookings/{booking_id}/chat/messages`
- **Method:** `GET`
- **Tags:** `APP-USER`, `APP-PARTNER`

**TRACE_TABLE:**
- **Screen:** `APP_USER_ARB_CHAT`
  - **Action:** `list_messages`
  - **Operation ID:** `arb_chat_messages_list`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ARB_CHAT`
  - **Action:** `list_messages`
  - **Operation ID:** `arb_chat_messages_list`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### POST /arb/bookings/{booking_id}/chat/messages

**Backend (OpenAPI):**
- **Operation ID:** `arb_chat_messages_create`
- **Path:** `/arb/bookings/{booking_id}/chat/messages`
- **Method:** `POST`
- **Tags:** `APP-USER`, `APP-PARTNER`
- **Action:** `create_chat_message`

**TRACE_TABLE:**
- **Screen:** `APP_USER_ARB_CHAT_SEND`
  - **Action:** `send_message`
  - **Operation ID:** `arb_chat_messages_create`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ARB_CHAT_SEND`
  - **Action:** `send_message`
  - **Operation ID:** `arb_chat_messages_create`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /arb/bookings/{booking_id}/chat/messages

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 133)
  - **Path:** `/arb/bookings/${id}/chat/messages`
  - **Method:** `UNKNOWN`
  - **Context:** `BOOKING_CHAT: (id: string) => `/arb/bookings/${id}/chat/messages`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### GET /arb/offers

**Backend (OpenAPI):**
- **Operation ID:** `arb_offers_search`
- **Path:** `/arb/offers`
- **Method:** `GET`
- **Tags:** `APP-USER`

**TRACE_TABLE:**
- **Screen:** `APP_USER_ARB_OFFERS`
  - **Action:** `search_offers`
  - **Operation ID:** `arb_offers_search`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### POST /arb/offers

**Backend (OpenAPI):**
- **Operation ID:** `arb_offers_create`
- **Path:** `/arb/offers`
- **Method:** `POST`
- **Tags:** `APP-PARTNER`
- **Action:** `create_offer`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ARB_OFFER_CREATE`
  - **Action:** `create_offer`
  - **Operation ID:** `arb_offers_create`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /arb/offers

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 130)
  - **Path:** `/arb/offers`
  - **Method:** `UNKNOWN`
  - **Context:** `OFFERS: '/arb/offers',...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### GET /arb/offers/{offer_id}

**Backend (OpenAPI):**
- **Operation ID:** `arb_offers_get`
- **Path:** `/arb/offers/{offer_id}`
- **Method:** `GET`
- **Tags:** `APP-USER`

**TRACE_TABLE:**
- **Screen:** `APP_USER_ARB_OFFER_DETAILS`
  - **Action:** `get_offer`
  - **Operation ID:** `arb_offers_get`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### PATCH /arb/offers/{offer_id}

**Backend (OpenAPI):**
- **Operation ID:** `arb_offers_update`
- **Path:** `/arb/offers/{offer_id}`
- **Method:** `PATCH`
- **Tags:** `APP-PARTNER`
- **Action:** `update_offer`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ARB_OFFER_UPDATE`
  - **Action:** `update_offer`
  - **Operation ID:** `arb_offers_update`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### GET /arb/partner/bookings

**Backend (OpenAPI):**
- **Operation ID:** `arb_partner_bookings_list`
- **Path:** `/arb/partner/bookings`
- **Method:** `GET`
- **Tags:** `APP-PARTNER`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ARB_BOOKINGS`
  - **Action:** `list_bookings`
  - **Operation ID:** `arb_partner_bookings_list`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

## KWD Service (8 routes)

### GET /api/kawader/{id}

---

### PATCH /api/kawader/{id}

---

### DELETE /api/kawader/{id}

---

### UNKNOWN /api/kawader/{id}

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 139)
  - **Path:** `/kawader/${id}`
  - **Method:** `UNKNOWN`
  - **Context:** `DETAILS: (id: string) => `/kawader/${id}`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### POST /api/kawader/{id}/report

---

### UNKNOWN /api/kawader/{id}/report

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 141)
  - **Path:** `/kawader/${id}/report`
  - **Method:** `UNKNOWN`
  - **Context:** `REPORT: (id: string) => `/kawader/${id}/report`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### GET /api/kawader/search

**Backend (OpenAPI):**
- **Operation ID:** `kwd_listings_search`
- **Path:** `/api/kawader/search`
- **Method:** `GET`
- **Tags:** `KWD Public`

**TRACE_TABLE:**
- **Screen:** `APP_USER_KWD_SEARCH`
  - **Action:** `search_listings`
  - **Operation ID:** `kwd_listings_search`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_KWD_SEARCH`
  - **Action:** `search_listings`
  - **Operation ID:** `kwd_listings_search`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/kawader/search

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 138)
  - **Path:** `/kawader/search`
  - **Method:** `UNKNOWN`
  - **Context:** `SEARCH: '/kawader/search',...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

## SND Service (16 routes)

### GET /api/snd/captain/requests

**Backend (OpenAPI):**
- **Operation ID:** `snd_requests_list_captain`
- **Path:** `/api/snd/captain/requests`
- **Method:** `GET`
- **Tags:** `APP-CAPTAIN`
- **Action:** `list_captain_requests`
- **RBAC Role:** `captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_SND_REQUESTS`
  - **Action:** `list_requests`
  - **Operation ID:** `snd_requests_list_captain`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

---

### GET /api/snd/captain/requests/{request_id}

**Backend (OpenAPI):**
- **Operation ID:** `snd_request_get_captain`
- **Path:** `/api/snd/captain/requests/{request_id}`
- **Method:** `GET`
- **Tags:** `APP-CAPTAIN`
- **Action:** `get_request`
- **RBAC Role:** `captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_SND_REQUEST_DETAILS`
  - **Action:** `get_request`
  - **Operation ID:** `snd_request_get_captain`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

---

### POST /api/snd/captain/requests/{request_id}/accept

**Backend (OpenAPI):**
- **Operation ID:** `snd_request_accept_captain`
- **Path:** `/api/snd/captain/requests/{request_id}/accept`
- **Method:** `POST`
- **Tags:** `APP-CAPTAIN`
- **Action:** `accept_request`
- **RBAC Role:** `captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_SND_REQUEST_ACCEPT`
  - **Action:** `accept_request`
  - **Operation ID:** `snd_request_accept_captain`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

---

### POST /api/snd/captain/requests/{request_id}/close-code

**Backend (OpenAPI):**
- **Operation ID:** `snd_request_generate_close_code`
- **Path:** `/api/snd/captain/requests/{request_id}/close-code`
- **Method:** `POST`
- **Tags:** `APP-CAPTAIN`
- **Action:** `generate_close_code`
- **RBAC Role:** `captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_SND_REQUEST_CLOSE_CODE`
  - **Action:** `generate_close_code`
  - **Operation ID:** `snd_request_generate_close_code`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

---

### GET /api/snd/captain/requests/{request_id}/messages

**Backend (OpenAPI):**
- **Operation ID:** `snd_messages_list_captain`
- **Path:** `/api/snd/captain/requests/{request_id}/messages`
- **Method:** `GET`
- **Tags:** `APP-CAPTAIN`
- **Action:** `list_messages`
- **RBAC Role:** `captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_SND_CHAT_LIST`
  - **Action:** `list_messages`
  - **Operation ID:** `snd_messages_list_captain`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

---

### POST /api/snd/captain/requests/{request_id}/messages

**Backend (OpenAPI):**
- **Operation ID:** `snd_message_create_captain`
- **Path:** `/api/snd/captain/requests/{request_id}/messages`
- **Method:** `POST`
- **Tags:** `APP-CAPTAIN`
- **Action:** `create_message`
- **RBAC Role:** `captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_SND_CHAT_SEND_CAPTAIN`
  - **Action:** `send_message`
  - **Operation ID:** `snd_message_create_captain`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

---

### POST /api/snd/captain/requests/{request_id}/status

**Backend (OpenAPI):**
- **Operation ID:** `snd_request_status_update_captain`
- **Path:** `/api/snd/captain/requests/{request_id}/status`
- **Method:** `POST`
- **Tags:** `APP-CAPTAIN`
- **Action:** `update_status`
- **RBAC Role:** `captain`

**TRACE_TABLE:**
- **Screen:** `CAPTAIN_SND_REQUEST_STATUS_UPDATE_CAPTAIN`
  - **Action:** `update_status`
  - **Operation ID:** `snd_request_status_update_captain`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

---

### POST /api/snd/requests

**Backend (OpenAPI):**
- **Operation ID:** `snd_requests_create`
- **Path:** `/api/snd/requests`
- **Method:** `POST`
- **Tags:** `APP-USER`
- **Action:** `create_request`
- **RBAC Role:** `customer`

**TRACE_TABLE:**
- **Screen:** `APP_USER_SND_REQUEST_CREATE`
  - **Action:** `create_request`
  - **Operation ID:** `snd_requests_create`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### GET /api/snd/requests

**Backend (OpenAPI):**
- **Operation ID:** `snd_requests_list_user`
- **Path:** `/api/snd/requests`
- **Method:** `GET`
- **Tags:** `APP-USER`
- **Action:** `list_requests`
- **RBAC Role:** `customer`

**TRACE_TABLE:**
- **Screen:** `APP_USER_SND_REQUESTS`
  - **Action:** `list_requests`
  - **Operation ID:** `snd_requests_list_user`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/snd/requests

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 161)
  - **Path:** `/snd/requests`
  - **Method:** `UNKNOWN`
  - **Context:** `REQUESTS: '/snd/requests',...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### GET /api/snd/requests/{request_id}

**Backend (OpenAPI):**
- **Operation ID:** `snd_request_get_user`
- **Path:** `/api/snd/requests/{request_id}`
- **Method:** `GET`
- **Tags:** `APP-USER`
- **Action:** `get_request`
- **RBAC Role:** `customer`

**TRACE_TABLE:**
- **Screen:** `APP_USER_SND_REQUEST_DETAILS`
  - **Action:** `get_request`
  - **Operation ID:** `snd_request_get_user`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### POST /api/snd/requests/{request_id}

**Backend (OpenAPI):**
- **Operation ID:** `snd_request_status_update`
- **Path:** `/api/snd/requests/{request_id}`
- **Method:** `POST`
- **Tags:** `APP-USER`, `APP-CAPTAIN`
- **Action:** `update_status`
- **RBAC Role:** `customer`

**TRACE_TABLE:**
- **Screen:** `APP_USER_SND_REQUEST_STATUS_UPDATE`
  - **Action:** `update_status`
  - **Operation ID:** `snd_request_status_update`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `CAPTAIN_SND_REQUEST_STATUS_UPDATE`
  - **Action:** `update_status`
  - **Operation ID:** `snd_request_status_update`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /api/snd/requests/{request_id}

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 162)
  - **Path:** `/snd/requests/${id}`
  - **Method:** `UNKNOWN`
  - **Context:** `REQUEST_DETAILS: (id: string) => `/snd/requests/${id}`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### POST /api/snd/requests/{request_id}/close

**Backend (OpenAPI):**
- **Operation ID:** `snd_request_close_with_code`
- **Path:** `/api/snd/requests/{request_id}/close`
- **Method:** `POST`
- **Tags:** `APP-USER`
- **Action:** `close_request`
- **RBAC Role:** `customer`

**TRACE_TABLE:**
- **Screen:** `APP_USER_SND_REQUEST_CLOSE`
  - **Action:** `close_with_code`
  - **Operation ID:** `snd_request_close_with_code`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### GET /api/snd/requests/{request_id}/messages

**Backend (OpenAPI):**
- **Operation ID:** `snd_messages_list`
- **Path:** `/api/snd/requests/{request_id}/messages`
- **Method:** `GET`
- **Tags:** `APP-USER`, `APP-CAPTAIN`
- **Action:** `list_messages`
- **RBAC Role:** `customer`

**TRACE_TABLE:**
- **Screen:** `APP_USER_SND_CHAT`
  - **Action:** `list_messages`
  - **Operation ID:** `snd_messages_list`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `CAPTAIN_SND_CHAT`
  - **Action:** `list_messages`
  - **Operation ID:** `snd_messages_list`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

---

### POST /api/snd/requests/{request_id}/messages

**Backend (OpenAPI):**
- **Operation ID:** `snd_message_create`
- **Path:** `/api/snd/requests/{request_id}/messages`
- **Method:** `POST`
- **Tags:** `APP-USER`, `APP-CAPTAIN`
- **Action:** `create_message`
- **RBAC Role:** `customer`

**TRACE_TABLE:**
- **Screen:** `APP_USER_SND_CHAT_SEND`
  - **Action:** `send_message`
  - **Operation ID:** `snd_message_create`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `CAPTAIN_SND_CHAT_SEND`
  - **Action:** `send_message`
  - **Operation ID:** `snd_message_create`
  - **Surface:** `APP-CAPTAIN`
  - **RBAC Role:** `captain`
  - **Trace Link OK:** `TRUE`

---

## MRF Service (13 routes)

### POST /mrf/matches/{id}/claims

---

### UNKNOWN /mrf/matches/{id}/claims

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 149)
  - **Path:** `/mrf/matches/${id}/claims`
  - **Method:** `UNKNOWN`
  - **Context:** `CLAIMS: (id: string) => `/mrf/matches/${id}/claims`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### POST /mrf/matches/{id}/messages

---

### GET /mrf/matches/{id}/messages

---

### UNKNOWN /mrf/matches/{id}/messages

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 150)
  - **Path:** `/mrf/matches/${id}/messages`
  - **Method:** `UNKNOWN`
  - **Context:** `MATCH_CHAT: (id: string) => `/mrf/matches/${id}/messages`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### POST /mrf/matches/{id}/respond

---

### POST /mrf/reports

**Backend (OpenAPI):**
- **Operation ID:** `mrf_report_create`
- **Path:** `/mrf/reports`
- **Method:** `POST`
- **Tags:** `APP-USER`
- **Action:** `create_report`
- **RBAC Role:** `user`

**TRACE_TABLE:**
- **Screen:** `APP_USER_MRF_REPORT_CREATE`
  - **Action:** `create_report`
  - **Operation ID:** `mrf_report_create`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### GET /mrf/reports

**Backend (OpenAPI):**
- **Operation ID:** `mrf_reports_list`
- **Path:** `/mrf/reports`
- **Method:** `GET`
- **Tags:** `APP-USER`
- **Action:** `list_reports`
- **RBAC Role:** `user`

**TRACE_TABLE:**
- **Screen:** `APP_USER_MRF_REPORTS`
  - **Action:** `list_reports`
  - **Operation ID:** `mrf_reports_list`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /mrf/reports

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 145)
  - **Path:** `/mrf/reports`
  - **Method:** `UNKNOWN`
  - **Context:** `REPORTS: '/mrf/reports',...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### GET /mrf/reports/{id}

---

### UNKNOWN /mrf/reports/{id}

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 146)
  - **Path:** `/mrf/reports/${id}`
  - **Method:** `UNKNOWN`
  - **Context:** `REPORT_DETAILS: (id: string) => `/mrf/reports/${id}`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### GET /mrf/reports/{id}/matches

---

### UNKNOWN /mrf/reports/{id}/matches

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 147)
  - **Path:** `/mrf/reports/${id}/matches`
  - **Method:** `UNKNOWN`
  - **Context:** `MATCHES: (id: string) => `/mrf/reports/${id}/matches`,...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

## ESF Service (13 routes)

### PATCH /esf/matches/{match_id}/accept

**Backend (OpenAPI):**
- **Operation ID:** `esf_match_accept`
- **Path:** `/esf/matches/{match_id}/accept`
- **Method:** `PATCH`
- **Tags:** `APP-USER`
- **Action:** `accept_match`
- **RBAC Role:** `user_donor`

**TRACE_TABLE:**
- **Screen:** `APP_USER_ESF_MATCH_ACCEPT`
  - **Action:** `accept_match`
  - **Operation ID:** `esf_match_accept`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### PATCH /esf/matches/{match_id}/decline

**Backend (OpenAPI):**
- **Operation ID:** `esf_match_decline`
- **Path:** `/esf/matches/{match_id}/decline`
- **Method:** `PATCH`
- **Tags:** `APP-USER`
- **Action:** `decline_match`
- **RBAC Role:** `user_donor`

**TRACE_TABLE:**
- **Screen:** `APP_USER_ESF_MATCH_DECLINE`
  - **Action:** `decline_match`
  - **Operation ID:** `esf_match_decline`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### GET /esf/matches/inbox

**Backend (OpenAPI):**
- **Operation ID:** `esf_donor_matches_inbox`
- **Path:** `/esf/matches/inbox`
- **Method:** `GET`
- **Tags:** `APP-USER`
- **Action:** `list_matches`
- **RBAC Role:** `user_donor`

**TRACE_TABLE:**
- **Screen:** `APP_USER_ESF_MATCHES`
  - **Action:** `list_matches`
  - **Operation ID:** `esf_donor_matches_inbox`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /esf/matches/inbox

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 155)
  - **Path:** `/esf/matches/inbox`
  - **Method:** `UNKNOWN`
  - **Context:** `MATCHES: '/esf/matches/inbox',...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### PATCH /esf/me/availability

**Backend (OpenAPI):**
- **Operation ID:** `esf_donor_availability_update`
- **Path:** `/esf/me/availability`
- **Method:** `PATCH`
- **Tags:** `APP-USER`
- **Action:** `update_availability`
- **RBAC Role:** `user_donor`

**TRACE_TABLE:**
- **Screen:** `APP_USER_ESF_AVAILABILITY`
  - **Action:** `update_availability`
  - **Operation ID:** `esf_donor_availability_update`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /esf/me/availability

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 157)
  - **Path:** `/esf/me/availability`
  - **Method:** `UNKNOWN`
  - **Context:** `AVAILABILITY: '/esf/me/availability',...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### GET /esf/me/profile

**Backend (OpenAPI):**
- **Operation ID:** `esf_me_profile_get`
- **Path:** `/esf/me/profile`
- **Method:** `GET`
- **Tags:** `APP-USER`
- **Action:** `get_profile`
- **RBAC Role:** `user_donor`

**TRACE_TABLE:**
- **Screen:** `APP_USER_ESF_PROFILE`
  - **Action:** `get_profile`
  - **Operation ID:** `esf_me_profile_get`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### POST /esf/requests

**Backend (OpenAPI):**
- **Operation ID:** `esf_request_create`
- **Path:** `/esf/requests`
- **Method:** `POST`
- **Tags:** `APP-USER`
- **Action:** `create_request`
- **RBAC Role:** `user_requester`

**TRACE_TABLE:**
- **Screen:** `APP_USER_ESF_REQUEST_CREATE`
  - **Action:** `create_request`
  - **Operation ID:** `esf_request_create`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### GET /esf/requests

**Backend (OpenAPI):**
- **Operation ID:** `esf_requests_list`
- **Path:** `/esf/requests`
- **Method:** `GET`
- **Tags:** `APP-USER`
- **Action:** `list_requests`
- **RBAC Role:** `user_requester`

**TRACE_TABLE:**
- **Screen:** `APP_USER_ESF_REQUESTS`
  - **Action:** `list_requests`
  - **Operation ID:** `esf_requests_list`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /esf/requests

**Frontend Routes:**
- **Surface:** `APP-USER`
  - **File:** `apps\app-user\src\constants\api.ts` (line 154)
  - **Path:** `/esf/requests`
  - **Method:** `UNKNOWN`
  - **Context:** `REQUESTS: '/esf/requests',...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### GET /esf/requests/{request_id}

**Backend (OpenAPI):**
- **Operation ID:** `esf_request_get`
- **Path:** `/esf/requests/{request_id}`
- **Method:** `GET`
- **Tags:** `APP-USER`
- **Action:** `get_request`
- **RBAC Role:** `user_requester`

**TRACE_TABLE:**
- **Screen:** `APP_USER_ESF_REQUEST_DETAILS`
  - **Action:** `get_request`
  - **Operation ID:** `esf_request_get`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### GET /esf/requests/{request_id}/messages

**Backend (OpenAPI):**
- **Operation ID:** `esf_request_messages_list`
- **Path:** `/esf/requests/{request_id}/messages`
- **Method:** `GET`
- **Tags:** `APP-USER`
- **Action:** `list_messages`
- **RBAC Role:** `user_requester`

**TRACE_TABLE:**
- **Screen:** `APP_USER_ESF_CHAT`
  - **Action:** `list_messages`
  - **Operation ID:** `esf_request_messages_list`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### POST /esf/requests/{request_id}/messages

**Backend (OpenAPI):**
- **Operation ID:** `esf_request_message_create`
- **Path:** `/esf/requests/{request_id}/messages`
- **Method:** `POST`
- **Tags:** `APP-USER`
- **Action:** `create_message`
- **RBAC Role:** `user_requester`

**TRACE_TABLE:**
- **Screen:** `APP_USER_ESF_CHAT_SEND`
  - **Action:** `send_message`
  - **Operation ID:** `esf_request_message_create`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

## PARTNER Service (23 routes)

### POST /partner/auth/login

**Backend (OpenAPI):**
- **Operation ID:** `partner_auth_login`
- **Path:** `/partner/auth/login`
- **Method:** `POST`
- **Tags:** `Authentication`

**TRACE_TABLE:**
- **Screen:** `PARTNER_AUTH_LOGIN`
  - **Action:** `login`
  - **Operation ID:** `partner_auth_login`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_AUTH_LOGIN`
  - **Action:** `login`
  - **Operation ID:** `partner_auth_login`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_AUTH_LOGIN`
  - **Action:** `login`
  - **Operation ID:** `partner_auth_login`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### POST /partner/auth/refresh

**Backend (OpenAPI):**
- **Operation ID:** `partner_auth_refresh`
- **Path:** `/partner/auth/refresh`
- **Method:** `POST`
- **Tags:** `Authentication`

**TRACE_TABLE:**
- **Screen:** `PARTNER_AUTH_REFRESH`
  - **Action:** `refresh_token`
  - **Operation ID:** `partner_auth_refresh`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_AUTH_REFRESH`
  - **Action:** `refresh_token`
  - **Operation ID:** `partner_auth_refresh`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_AUTH_REFRESH`
  - **Action:** `refresh_token`
  - **Operation ID:** `partner_auth_refresh`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### GET /partner/bookings

**Backend (OpenAPI):**
- **Operation ID:** `partner_bookings_list`
- **Path:** `/partner/bookings`
- **Method:** `GET`
- **Tags:** `ARB Bookings`
- **Surface:** `APP-PARTNER`
- **Screen:** `screen.bookings_list`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ARB_BOOKINGS`
  - **Action:** `list_bookings`
  - **Operation ID:** `partner_bookings_list`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ARB_BOOKINGS`
  - **Action:** `list_bookings`
  - **Operation ID:** `partner_bookings_list`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ARB_BOOKINGS`
  - **Action:** `list_bookings`
  - **Operation ID:** `partner_bookings_list`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### GET /partner/bookings/{booking_id}

**Backend (OpenAPI):**
- **Operation ID:** `partner_bookings_get`
- **Path:** `/partner/bookings/{booking_id}`
- **Method:** `GET`
- **Tags:** `ARB Bookings`
- **Surface:** `APP-PARTNER`
- **Screen:** `screen.booking_detail`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ARB_BOOKING_DETAILS`
  - **Action:** `get_booking`
  - **Operation ID:** `partner_bookings_get`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ARB_BOOKING_DETAILS`
  - **Action:** `get_booking`
  - **Operation ID:** `partner_bookings_get`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ARB_BOOKING_DETAILS`
  - **Action:** `get_booking`
  - **Operation ID:** `partner_bookings_get`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### GET /partner/bookings/{booking_id}/chat/messages

**Backend (OpenAPI):**
- **Operation ID:** `partner_booking_chat_messages_list`
- **Path:** `/partner/bookings/{booking_id}/chat/messages`
- **Method:** `GET`
- **Tags:** `ARB Bookings`
- **Surface:** `APP-PARTNER`
- **Screen:** `screen.booking_chat`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ARB_CHAT_MESSAGES`
  - **Action:** `list_messages`
  - **Operation ID:** `partner_booking_chat_messages_list`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ARB_CHAT_MESSAGES`
  - **Action:** `list_messages`
  - **Operation ID:** `partner_booking_chat_messages_list`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ARB_CHAT_MESSAGES`
  - **Action:** `list_messages`
  - **Operation ID:** `partner_booking_chat_messages_list`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### POST /partner/bookings/{booking_id}/chat/messages

**Backend (OpenAPI):**
- **Operation ID:** `partner_booking_chat_messages_create`
- **Path:** `/partner/bookings/{booking_id}/chat/messages`
- **Method:** `POST`
- **Tags:** `ARB Bookings`
- **Surface:** `APP-PARTNER`
- **Screen:** `screen.booking_chat`
- **Action:** `send_booking_chat_message`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ARB_CHAT_SEND`
  - **Action:** `send_message`
  - **Operation ID:** `partner_booking_chat_messages_create`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ARB_CHAT_SEND`
  - **Action:** `send_message`
  - **Operation ID:** `partner_booking_chat_messages_create`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ARB_CHAT_SEND`
  - **Action:** `send_message`
  - **Operation ID:** `partner_booking_chat_messages_create`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### POST /partner/bookings/{booking_id}/confirm

**Backend (OpenAPI):**
- **Operation ID:** `partner_bookings_confirm`
- **Path:** `/partner/bookings/{booking_id}/confirm`
- **Method:** `POST`
- **Tags:** `ARB Bookings`
- **Surface:** `APP-PARTNER`
- **Screen:** `screen.booking_detail`
- **Action:** `confirm_booking`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ARB_BOOKING_CONFIRM`
  - **Action:** `confirm_booking`
  - **Operation ID:** `partner_bookings_confirm`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ARB_BOOKING_CONFIRM`
  - **Action:** `confirm_booking`
  - **Operation ID:** `partner_bookings_confirm`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ARB_BOOKING_CONFIRM`
  - **Action:** `confirm_booking`
  - **Operation ID:** `partner_bookings_confirm`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### POST /partner/bookings/{booking_id}/reject

**Backend (OpenAPI):**
- **Operation ID:** `partner_bookings_reject`
- **Path:** `/partner/bookings/{booking_id}/reject`
- **Method:** `POST`
- **Tags:** `ARB Bookings`
- **Surface:** `APP-PARTNER`
- **Screen:** `screen.booking_detail`
- **Action:** `reject_booking`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ARB_BOOKING_REJECT`
  - **Action:** `reject_booking`
  - **Operation ID:** `partner_bookings_reject`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ARB_BOOKING_REJECT`
  - **Action:** `reject_booking`
  - **Operation ID:** `partner_bookings_reject`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ARB_BOOKING_REJECT`
  - **Action:** `reject_booking`
  - **Operation ID:** `partner_bookings_reject`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### GET /partner/branches

**Backend (OpenAPI):**
- **Operation ID:** `partner_branches_list`
- **Path:** `/partner/branches`
- **Method:** `GET`
- **Tags:** `Store`
- **Surface:** `APP-PARTNER`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_BRANCHES`
  - **Action:** `list_branches`
  - **Operation ID:** `partner_branches_list`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_BRANCHES`
  - **Action:** `list_branches`
  - **Operation ID:** `partner_branches_list`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_BRANCHES`
  - **Action:** `list_branches`
  - **Operation ID:** `partner_branches_list`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### GET /partner/orders

**Backend (OpenAPI):**
- **Operation ID:** `partner_orders_list`
- **Path:** `/partner/orders`
- **Method:** `GET`
- **Tags:** `DSH Orders`
- **Surface:** `APP-PARTNER`
- **Screen:** `screen.orders_list`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ORDERS_LIST`
  - **Action:** `list_orders`
  - **Operation ID:** `partner_orders_list`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ORDERS_LIST`
  - **Action:** `list_orders`
  - **Operation ID:** `partner_orders_list`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ORDERS_LIST`
  - **Action:** `list_orders`
  - **Operation ID:** `partner_orders_list`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### GET /partner/orders/{order_id}

**Backend (OpenAPI):**
- **Operation ID:** `partner_orders_get`
- **Path:** `/partner/orders/{order_id}`
- **Method:** `GET`
- **Tags:** `DSH Orders`
- **Surface:** `APP-PARTNER`
- **Screen:** `screen.order_detail`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ORDER_DETAILS`
  - **Action:** `get_order`
  - **Operation ID:** `partner_orders_get`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ORDER_DETAILS`
  - **Action:** `get_order`
  - **Operation ID:** `partner_orders_get`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ORDER_DETAILS`
  - **Action:** `get_order`
  - **Operation ID:** `partner_orders_get`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### POST /partner/orders/{order_id}/accept

**Backend (OpenAPI):**
- **Operation ID:** `partner_orders_accept`
- **Path:** `/partner/orders/{order_id}/accept`
- **Method:** `POST`
- **Tags:** `DSH Orders`
- **Surface:** `APP-PARTNER`
- **Screen:** `screen.order_detail`
- **Action:** `accept_order`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ORDER_ACCEPT`
  - **Action:** `accept_order`
  - **Operation ID:** `partner_orders_accept`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ORDER_ACCEPT`
  - **Action:** `accept_order`
  - **Operation ID:** `partner_orders_accept`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ORDER_ACCEPT`
  - **Action:** `accept_order`
  - **Operation ID:** `partner_orders_accept`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### GET /partner/orders/{order_id}/chat/messages

**Backend (OpenAPI):**
- **Operation ID:** `partner_chat_messages_list`
- **Path:** `/partner/orders/{order_id}/chat/messages`
- **Method:** `GET`
- **Tags:** `DSH Orders`
- **Surface:** `APP-PARTNER`
- **Screen:** `screen.order_chat`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_CHAT_MESSAGES`
  - **Action:** `list_messages`
  - **Operation ID:** `partner_chat_messages_list`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_CHAT_MESSAGES`
  - **Action:** `list_messages`
  - **Operation ID:** `partner_chat_messages_list`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_CHAT_MESSAGES`
  - **Action:** `list_messages`
  - **Operation ID:** `partner_chat_messages_list`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### POST /partner/orders/{order_id}/chat/messages

**Backend (OpenAPI):**
- **Operation ID:** `partner_chat_messages_create`
- **Path:** `/partner/orders/{order_id}/chat/messages`
- **Method:** `POST`
- **Tags:** `DSH Orders`
- **Surface:** `APP-PARTNER`
- **Screen:** `screen.order_chat`
- **Action:** `send_chat_message`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_CHAT_SEND`
  - **Action:** `send_message`
  - **Operation ID:** `partner_chat_messages_create`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_CHAT_SEND`
  - **Action:** `send_message`
  - **Operation ID:** `partner_chat_messages_create`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_CHAT_SEND`
  - **Action:** `send_message`
  - **Operation ID:** `partner_chat_messages_create`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### POST /partner/orders/{order_id}/handoff

**Backend (OpenAPI):**
- **Operation ID:** `partner_orders_handoff`
- **Path:** `/partner/orders/{order_id}/handoff`
- **Method:** `POST`
- **Tags:** `DSH Orders`
- **Surface:** `APP-PARTNER`
- **Screen:** `screen.order_detail`
- **Action:** `handoff_order`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ORDER_HANDOFF`
  - **Action:** `handoff_order`
  - **Operation ID:** `partner_orders_handoff`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ORDER_HANDOFF`
  - **Action:** `handoff_order`
  - **Operation ID:** `partner_orders_handoff`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ORDER_HANDOFF`
  - **Action:** `handoff_order`
  - **Operation ID:** `partner_orders_handoff`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### POST /partner/orders/{order_id}/ready

**Backend (OpenAPI):**
- **Operation ID:** `partner_orders_ready`
- **Path:** `/partner/orders/{order_id}/ready`
- **Method:** `POST`
- **Tags:** `DSH Orders`
- **Surface:** `APP-PARTNER`
- **Screen:** `screen.order_detail`
- **Action:** `mark_order_ready`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ORDER_READY`
  - **Action:** `mark_ready`
  - **Operation ID:** `partner_orders_ready`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ORDER_READY`
  - **Action:** `mark_ready`
  - **Operation ID:** `partner_orders_ready`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ORDER_READY`
  - **Action:** `mark_ready`
  - **Operation ID:** `partner_orders_ready`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### POST /partner/orders/{order_id}/reject

**Backend (OpenAPI):**
- **Operation ID:** `partner_orders_reject`
- **Path:** `/partner/orders/{order_id}/reject`
- **Method:** `POST`
- **Tags:** `DSH Orders`
- **Surface:** `APP-PARTNER`
- **Screen:** `screen.order_detail`
- **Action:** `reject_order`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_ORDER_REJECT`
  - **Action:** `reject_order`
  - **Operation ID:** `partner_orders_reject`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ORDER_REJECT`
  - **Action:** `reject_order`
  - **Operation ID:** `partner_orders_reject`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_ORDER_REJECT`
  - **Action:** `reject_order`
  - **Operation ID:** `partner_orders_reject`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### GET /partner/profile

**Backend (OpenAPI):**
- **Operation ID:** `partner_profile_get`
- **Path:** `/partner/profile`
- **Method:** `GET`
- **Tags:** `Authentication`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_PROFILE`
  - **Action:** `get_profile`
  - **Operation ID:** `partner_profile_get`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_PROFILE`
  - **Action:** `get_profile`
  - **Operation ID:** `partner_profile_get`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_PROFILE`
  - **Action:** `get_profile`
  - **Operation ID:** `partner_profile_get`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### UNKNOWN /partner/profile

**Frontend Routes:**
- **Surface:** `APP-PARTNER`
  - **File:** `apps\app-partner\src\constants\api.ts` (line 19)
  - **Path:** `/partner/profile`
  - **Method:** `UNKNOWN`
  - **Context:** `PROFILE: '/partner/profile',...`

**⚠️ Note:** This is an additional match discovered through improved normalization.

---

### POST /partner/store/toggle

**Backend (OpenAPI):**
- **Operation ID:** `partner_store_toggle`
- **Path:** `/partner/store/toggle`
- **Method:** `POST`
- **Tags:** `Store`
- **Surface:** `APP-PARTNER`
- **Screen:** `screen.partner_dashboard`
- **Action:** `toggle_store_status`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_STORE_TOGGLE`
  - **Action:** `toggle_store`
  - **Operation ID:** `partner_store_toggle`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_STORE_TOGGLE`
  - **Action:** `toggle_store`
  - **Operation ID:** `partner_store_toggle`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_STORE_TOGGLE`
  - **Action:** `toggle_store`
  - **Operation ID:** `partner_store_toggle`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### POST /partner/subscriptions/checkout

**Backend (OpenAPI):**
- **Operation ID:** `partner_subscriptions_checkout`
- **Path:** `/partner/subscriptions/checkout`
- **Method:** `POST`
- **Tags:** `Subscriptions`
- **Surface:** `APP-PARTNER`
- **Screen:** `screen.subscription_checkout`
- **Action:** `confirm_subscription_payment`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_SUBSCRIPTIONS_CHECKOUT`
  - **Action:** `checkout`
  - **Operation ID:** `partner_subscriptions_checkout`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_SUBSCRIPTIONS_CHECKOUT`
  - **Action:** `checkout`
  - **Operation ID:** `partner_subscriptions_checkout`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_SUBSCRIPTIONS_CHECKOUT`
  - **Action:** `checkout`
  - **Operation ID:** `partner_subscriptions_checkout`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### GET /partner/subscriptions/plans

**Backend (OpenAPI):**
- **Operation ID:** `partner_subscriptions_plans`
- **Path:** `/partner/subscriptions/plans`
- **Method:** `GET`
- **Tags:** `Subscriptions`
- **Surface:** `APP-PARTNER`
- **Screen:** `screen.subscription_plans`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_SUBSCRIPTIONS_PLANS`
  - **Action:** `list_plans`
  - **Operation ID:** `partner_subscriptions_plans`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_SUBSCRIPTIONS_PLANS`
  - **Action:** `list_plans`
  - **Operation ID:** `partner_subscriptions_plans`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_SUBSCRIPTIONS_PLANS`
  - **Action:** `list_plans`
  - **Operation ID:** `partner_subscriptions_plans`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

### GET /partner/subscriptions/status

**Backend (OpenAPI):**
- **Operation ID:** `partner_subscriptions_status`
- **Path:** `/partner/subscriptions/status`
- **Method:** `GET`
- **Tags:** `Subscriptions`
- **Surface:** `APP-PARTNER`
- **Screen:** `screen.subscription_status`
- **RBAC Role:** `partner`

**TRACE_TABLE:**
- **Screen:** `PARTNER_SUBSCRIPTIONS_STATUS`
  - **Action:** `get_status`
  - **Operation ID:** `partner_subscriptions_status`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_SUBSCRIPTIONS_STATUS`
  - **Action:** `get_status`
  - **Operation ID:** `partner_subscriptions_status`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`
- **Screen:** `PARTNER_SUBSCRIPTIONS_STATUS`
  - **Action:** `get_status`
  - **Operation ID:** `partner_subscriptions_status`
  - **Surface:** `APP-PARTNER`
  - **RBAC Role:** `partner`
  - **Trace Link OK:** `TRUE`

---

## OTHER Service (3 routes)

### GET /api/fleet/incidents

**Backend (OpenAPI):**
- **Operation ID:** `fleet_incidents_list`
- **Path:** `/api/fleet/incidents`
- **Method:** `GET`
- **Tags:** `DASH-FLEET`
- **Action:** `list_incidents`
- **RBAC Role:** `fleet_ops`

**TRACE_TABLE:**
- **Screen:** `DASH_SUPPORT_DSH_INCIDENTS`
  - **Action:** `list_incidents`
  - **Operation ID:** `fleet_incidents_list`
  - **Surface:** `DASH-SUPPORT`
  - **RBAC Role:** `ops_support`
  - **Trace Link OK:** `FALSE`

---

### POST /api/kawader

**Backend (OpenAPI):**
- **Operation ID:** `kwd_listing_create`
- **Path:** `/api/kawader`
- **Method:** `POST`
- **Tags:** `KWD Public`

**TRACE_TABLE:**
- **Screen:** `APP_USER_KWD_CREATE`
  - **Action:** `create_listing`
  - **Operation ID:** `kwd_listing_create`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`
- **Screen:** `APP_USER_KWD_CREATE`
  - **Action:** `create_listing`
  - **Operation ID:** `kwd_listing_create`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

### POST /pay/confirm

**Backend (OpenAPI):**
- **Operation ID:** `pay_confirm`
- **Path:** `/pay/confirm`
- **Method:** `POST`
- **Tags:** `APP-USER`
- **Action:** `pay_confirm`
- **RBAC Role:** `user`

**TRACE_TABLE:**
- **Screen:** `APP_USER_WLT_PAY_CONFIRM`
  - **Action:** `confirm_payment`
  - **Operation ID:** `pay_confirm`
  - **Surface:** `APP-USER`
  - **RBAC Role:** `user`
  - **Trace Link OK:** `TRUE`

---

## 📊 Summary by Surface

| Surface | Matched Routes |
|---------|----------------|
| `APP-CAPTAIN` | 9 |
| `APP-PARTNER` | 7 |
| `APP-USER` | 52 |
| `WEB-WEBAPP` | 4 |

## 📊 Summary by Service

| Service | Matched Routes | OpenAPI | Frontend | Coverage |
|---------|----------------|---------|----------|----------|
| `DSH` | 95 | 91 | 69 | 104.40% |
| `AMN` | 27 | 25 | 17 | 108.00% |
| `WLT` | 10 | 33 | 18 | 30.30% |
| `KNZ` | 19 | 43 | 14 | 44.19% |
| `ARB` | 15 | 17 | 5 | 88.24% |
| `KWD` | 8 | 14 | 3 | 57.14% |
| `SND` | 16 | 21 | 3 | 76.19% |
| `MRF` | 13 | 20 | 6 | 65.00% |
| `ESF` | 13 | 19 | 4 | 68.42% |
| `PARTNER` | 23 | 48 | 6 | 47.92% |
| `OTHER` | 3 | 108 | 0 | 2.78% |

