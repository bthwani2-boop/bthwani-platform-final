# DSH Documented-Only Routes - التصنيف النهائي

**تاريخ التحليل:** 2025-11-20  
**الخدمة:** DSH (Delivery & Shopping)  
**إجمالي Documented-Only Routes:** 88

---

## 📊 تصنيف الـ 88 Routes

### 1️⃣ Captain BFF Routes (في Captain Module) - `deprecated: true`

هذه routes موجودة في Captain BFF module (`src/modules/captain/`) لكن بمسارات مختلفة:
- OpenAPI: `/api/dls/captain/*`
- Code: `/api/dls/availability`, `/wallet/me/earnings`, `/api/dls/location`, `/dls/captains/*`

**Routes (15):**
1. `POST /api/dls/captain/availability` → موجود كـ `PATCH /api/dls/availability` في CaptainAvailabilityController
2. `GET /api/dls/captain/earnings` → موجود كـ `GET /wallet/me/earnings` في CaptainEarningsController
3. `POST /api/dls/captain/location` → موجود كـ `POST /api/dls/location` في CaptainJobsController
4. `GET /api/dls/captain/orders` → موجود كـ `GET /dls/captains/orders` في DshCaptainsController
5. `GET /api/dls/captain/orders/{order_id}` → موجود كـ `GET /dls/captains/orders/:order_id` في DshCaptainsController
6. `POST /api/dls/captain/orders/{order_id}/accept` → موجود كـ `PATCH /dls/captains/orders/:order_id/accept` في DshCaptainsController
7. `POST /api/dls/captain/orders/{order_id}/arrived-customer` → **planned**
8. `POST /api/dls/captain/orders/{order_id}/arrived-store` → **planned**
9. `GET /api/dls/captain/orders/{order_id}/chat/messages` → موجود كـ `/dls/captains/orders/:order_id/chat/messages` (planned for captain)
10. `POST /api/dls/captain/orders/{order_id}/chat/messages` → موجود كـ `/dls/captains/orders/:order_id/chat/messages` (planned for captain)
11. `POST /api/dls/captain/orders/{order_id}/chat/read-ack` → موجود كـ `/dls/captains/orders/:order_id/chat/read-ack` (planned for captain)
12. `POST /api/dls/captain/orders/{order_id}/delivered` → موجود كـ `PATCH /dls/captains/orders/:order_id/deliver` في DshCaptainsController
13. `POST /api/dls/captain/orders/{order_id}/picked-up` → موجود كـ `PATCH /dls/captains/orders/:order_id/pickup` في DshCaptainsController
14. `POST /api/dls/captain/orders/{order_id}/reject` → **planned**
15. `GET /api/dls/captain/orders/{order_id}/timeline` → **planned**

**الحل:** وضع `deprecated: true` مع ملاحظة: "Use `/dls/captains/*` or Captain BFF module routes instead"

---

### 2️⃣ Partner Routes (Path Mismatch) - `deprecated: true`

هذه routes موجودة في الكود لكن بدون `/api` prefix:
- OpenAPI: `/api/dls/partner/*`
- Code: `/dls/partner/*`

**Routes (13):**
1. `GET /api/dls/partner/orders` → موجود كـ `GET /dls/partner/orders`
2. `GET /api/dls/partner/orders/{order_id}` → موجود كـ `GET /dls/partner/orders/:order_id`
3. `POST /api/dls/partner/orders/{order_id}/accept` → موجود كـ `POST /dls/partner/orders/:order_id/accept`
4. `GET /api/dls/partner/orders/{order_id}/chat/messages` → موجود كـ `GET /dls/partner/orders/:order_id/chat/messages`
5. `POST /api/dls/partner/orders/{order_id}/chat/messages` → موجود كـ `POST /dls/partner/orders/:order_id/chat/messages`
6. `POST /api/dls/partner/orders/{order_id}/chat/read-ack` → موجود كـ `POST /dls/partner/orders/:order_id/chat/read-ack`
7. `POST /api/dls/partner/orders/{order_id}/handoff` → موجود كـ `POST /dls/partner/orders/:order_id/handoff`
8. `GET /api/dls/partner/orders/{order_id}/notes` → موجود كـ `GET /dls/partner/orders/:order_id/notes`
9. `POST /api/dls/partner/orders/{order_id}/notes` → موجود كـ `POST /dls/partner/orders/:order_id/notes`
10. `POST /api/dls/partner/orders/{order_id}/pickup/close` → **planned**
11. `POST /api/dls/partner/orders/{order_id}/ready` → موجود كـ `POST /dls/partner/orders/:order_id/ready`
12. `POST /api/dls/partner/orders/{order_id}/receipt/issue` → **planned**
13. `POST /api/dls/partner/orders/{order_id}/reject` → موجود كـ `POST /dls/partner/orders/:order_id/reject`
14. `GET /api/dls/partner/orders/{order_id}/timeline` → **planned**
15. `POST /api/dls/partner/inbound/status` → **webhook/planned**

**الحل:** وضع `deprecated: true` مع ملاحظة: "Use `/dls/partner/*` instead (without `/api` prefix)"

---

### 3️⃣ Orders Routes (Path Mismatch & Planned) - `deprecated: true` / `x-status: planned`

هذه routes موجودة في الكود لكن بدون `/api` prefix، أو planned features:

**Path Mismatch (3 routes) - `deprecated: true`:**
1. `GET /api/dls/orders` → موجود كـ `GET /dls/orders`
2. `POST /api/dls/orders` → موجود كـ `POST /dls/orders`
3. `GET /api/dls/orders/{order_id}` → موجود كـ `GET /dls/orders/:order_id`
4. `PATCH /api/dls/orders/{order_id}` → **planned** (partial update)

**Planned Features (14 routes) - `x-status: planned`:**
1. `POST /api/dls/orders/{order_id}/cancel` → **planned**
2. `GET /api/dls/orders/{order_id}/chat/messages` → **planned** (for customer)
3. `POST /api/dls/orders/{order_id}/chat/messages` → **planned** (for customer)
4. `POST /api/dls/orders/{order_id}/chat/read-ack` → **planned** (for customer)
5. `GET /api/dls/orders/{order_id}/eta` → **planned**
6. `POST /api/dls/orders/{order_id}/feedback` → **planned**
7. `GET /api/dls/orders/{order_id}/notes` → **planned** (for customer)
8. `POST /api/dls/orders/{order_id}/notes` → **planned** (for customer)
9. `POST /api/dls/orders/{order_id}/pickup/close` → **planned**
10. `POST /api/dls/orders/{order_id}/pod/verify` → **planned**
11. `GET /api/dls/orders/{order_id}/receipt` → **planned**
12. `POST /api/dls/orders/{order_id}/reorder` → **planned**
13. `GET /api/dls/orders/{order_id}/timeline` → **planned**
14. `GET /api/dls/orders/{order_id}/tracking` → **planned**

---

### 4️⃣ Partners Management - `x-status: planned`

هذه routes غير موجودة في الكود - planned features:

**Routes (22):**
1. `POST /api/dls/partners/intake` → **planned**
2. `POST /api/dls/partners/me/inventory/adjust` → **planned**
3. `GET /api/dls/partners/me/policies` → **planned**
4. `PATCH /api/dls/partners/me/policies` → **planned**
5. `GET /api/dls/partners/me/slots` → **planned**
6. `POST /api/dls/partners/me/slots` → **planned**
7. `DELETE /api/dls/partners/me/slots/{slot_id}` → **planned**
8. `GET /api/dls/partners/me/zones` → **planned**
9. `PATCH /api/dls/partners/me/zones` → **planned**
10. `GET /api/dls/partners/pending` → **planned**
11. `GET /api/dls/partners/{partner_id}` → **planned**
12. `POST /api/dls/partners/{partner_id}/approve` → **planned**
13. `PUT /api/dls/partners/{partner_id}/bank` → **planned**
14. `POST /api/dls/partners/{partner_id}/documents` → **planned**
15. `POST /api/dls/partners/{partner_id}/identity` → **planned**
16. `POST /api/dls/partners/{partner_id}/notifications` → **planned**
17. `GET /api/dls/partners/{partner_id}/policies` → **planned**
18. `POST /api/dls/partners/{partner_id}/reject` → **planned**
19. `POST /api/dls/partners/{partner_id}/stores` → **planned**
20. `POST /api/dls/partners/{partner_id}/submit-review` → **planned**
21. `POST /api/dls/partners/{partner_id}/users/invite` → **planned**
22. `GET /api/dls/partners/{partner_id}/zones` → **planned**

---

### 5️⃣ Stores/Slots/Quotes - `x-status: planned`

هذه routes غير موجودة في الكود - planned features:

**Routes (8):**
1. `GET /api/dls/stores/{store_id}` → **planned**
2. `PATCH /api/dls/stores/{store_id}` → **planned**
3. `PUT /api/dls/stores/{store_id}/commission` → **planned**
4. `PUT /api/dls/stores/{store_id}/delivery-modes` → **planned**
5. `PUT /api/dls/stores/{store_id}/zones` → **planned**
6. `GET /api/dls/slots` → **planned**
7. `POST /api/dls/quotes` → **planned**
8. `GET /api/dls/cancel-reasons` → **planned**

---

### 6️⃣ HR Routes (Service Mismatch) - `deprecated: true`

هذه routes يجب أن تكون في HR service وليس DSH:

**Routes (5):**
1. `GET /api/dsh/hr/employees` → يجب أن تكون في HR service
2. `POST /api/dsh/hr/employees` → يجب أن تكون في HR service
3. `GET /api/dsh/hr/employees/{employee_id}` → يجب أن تكون في HR service
4. `PATCH /api/dsh/hr/employees/{employee_id}` → يجب أن تكون في HR service
5. `POST /api/dsh/hr/employees/{employee_id}/deactivate` → يجب أن تكون في HR service

**الحل:** وضع `deprecated: true` مع ملاحظة: "Move to HR service"

---

### 7️⃣ Inbound/Webhook Routes - `x-status: planned` / `x-internal: true`

**Routes (1):**
1. `POST /api/dls/inbound/messages` → **webhook/planned**

---

### 8️⃣ Other Routes - Review Required

**Routes (2):**
1. `POST /api/dls/thwani/captain/requests/{request_id}` → **review** (may be duplicate of existing)
2. `POST /api/dls/thwani/requests/{request_id}` → **review** (may be duplicate of existing)
3. `POST /dls/partner/orders/{order_id}` → **review** (may be duplicate - should be PATCH)

---

## ✅ خطة التنفيذ

### 1. Captain BFF Routes (15 routes)
- وضع `deprecated: true` + ملاحظة

### 2. Partner Routes (13 routes)
- وضع `deprecated: true` + ملاحظة

### 3. Orders Routes (17 routes)
- 3 routes: `deprecated: true`
- 14 routes: `x-status: planned`

### 4. Partners Management (22 routes)
- وضع `x-status: planned`

### 5. Stores/Slots/Quotes (8 routes)
- وضع `x-status: planned`

### 6. HR Routes (5 routes)
- وضع `deprecated: true` + ملاحظة

### 7. Inbound/Webhook (1 route)
- وضع `x-status: planned` أو `x-internal: true`

### 8. Other Routes (3 routes)
- مراجعة يدوية ثم تصنيف

**Total:** 88 routes

---

## 📋 Summary Table

| Category | Count | Action | Status |
|----------|-------|--------|--------|
| Captain BFF (deprecated) | 15 | `deprecated: true` | ⏳ |
| Partner (deprecated) | 13 | `deprecated: true` | ⏳ |
| Orders (deprecated) | 3 | `deprecated: true` | ⏳ |
| Orders (planned) | 14 | `x-status: planned` | ⏳ |
| Partners Management (planned) | 22 | `x-status: planned` | ⏳ |
| Stores/Slots/Quotes (planned) | 8 | `x-status: planned` | ⏳ |
| HR (deprecated) | 5 | `deprecated: true` | ⏳ |
| Inbound/Webhook | 1 | `x-status: planned` | ⏳ |
| Other (review) | 3 | Review | ⏳ |
| **Total** | **88** | | |


