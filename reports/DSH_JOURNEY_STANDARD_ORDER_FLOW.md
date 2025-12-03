# DSH Journey Analysis: Standard Order Flow

**Date:** 2025-12-03 23:27
**Service:** DSH

---

## Journey Summary

| Metric | Value |
|--------|-------|
| **Total Journey Operations** | 93 |
| **Traced Operations** | 93 |
| **Trace Coverage** | 100.0% |
| **Related Screens** | 257 |
| **Steps Covered** | 4/4 |

---

## Step-by-Step Breakdown

### Step 1: User Browse & Order

**Surface:** APP-USER

- Total Operations: 101
- Journey Operations: 48
- Related Screens: 100
- Trace Coverage: 100.0%

**Key Operations:**
- `POST /api/dls/captain/orders/{order_id}/chat/messages`
- `GET /api/dls/cart`
- `DELETE /api/dls/cart`
- `POST /api/dls/cart/items`
- `PATCH /api/dls/cart/items/{item_id}`

---

### Step 2: Partner Receive & Prepare

**Surface:** APP-PARTNER

- Total Operations: 91
- Journey Operations: 34
- Related Screens: 124
- Trace Coverage: 100.0%

**Key Operations:**
- `GET /api/dls/orders/partner`
- `POST /api/dls/orders/{order_id}/accept`
- `POST /api/dls/orders/{order_id}/dispatch`
- `POST /api/dls/orders/{order_id}/prepare`
- `POST /api/dls/orders/{order_id}/ready`

---

### Step 3: Captain Pickup & Deliver

**Surface:** APP-CAPTAIN

- Total Operations: 45
- Journey Operations: 11
- Related Screens: 20
- Trace Coverage: 100.0%

**Key Operations:**
- `POST /api/dls/captain/orders/:order_id/accept`
- `POST /api/dls/captain/orders/:order_id/delivered`
- `POST /api/dls/orders/{order_id}/deliver`
- `POST /api/dls/orders/{order_id}/pickup`
- `POST /api/dls/thwani/captain/requests/:request_id/accept`

---

### Step 4: Operations Monitor (DASH-OPS)

**Surface:** DASH-OPS

- Total Operations: 0
- Journey Operations: 0
- Related Screens: 13
- Trace Coverage: 0%

---


**Status:** ✅ COMPLETE
