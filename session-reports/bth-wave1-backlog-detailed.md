# 🌊 WAVE-1 — Integration & Code Quality
## النسخة المحدثة والمحسّنة (موصى بها للاعتماد)

**تاريخ التحديث:** 2025-12-07  
**الحالة:** ✅ **محدث بناءً على المراجعة الشاملة**

---

## 📋 معلومات عامة

**المدة:** 2–3 أسابيع  
**الأولوية:** 2  
**المخاطر:** متوسطة  
**الخدمات المتأثرة:** AMN, MRF, ESF, DSH, WEBSITE  
**الجهد المقدر:** 12–17 يوم

---

## 🎯 الأهداف

1. إكمال كل التكاملات الخارجية (AMN, MRF, ESF)
2. ✅ إصلاح التبعيات الناقصة (ESF - مكتمل في WAVE-0)
3. معالجة جميع TODO Items ذات الأثر
4. رفع WEBSITE إلى ≥ 60% اكتمال
5. ضمان جودة الكود والاتساق بين الخدمات

---

## EPIC-1.1 — AMN Integrations (Maps / Wallet / Notifications)

**الأولوية:** 🟠 HIGH  
**الأثر:** ميزات أساسية + اعتماد خدمات أخرى عليها  
**الوزن:** 8/10

### Task 1.1 — Maps Adapter (places autocomplete + geocoding)

**الوضع الحالي:**
- ✅ `AmnMapsAdapter` موجود في `src/modules/amn/adapters/maps.adapter.ts`
- ⚠️ يستخدم Haversine formula حالياً (placeholder)
- ⚠️ `geocodeAddress` و `reverseGeocode` ترجع `null`

**Subtasks:**
1. ✅ MapsAdapter موجود في `application/adapters/maps.adapter.ts`
2. ⏳ إضافة عمليات حقيقية:
   - `autocomplete` (حالياً: returns empty)
   - `reverse geocoding` (حالياً: returns null)
   - `distance matrix` (حالياً: uses Haversine)
3. ⏳ توحيد الـ DTOs مع باقي الخدمات
4. ⏳ إعداد config للـ API keys via runtime vars:
   - `MAPS_API_KEY` (Google Maps / Mapbox)
   - `MAPS_API_URL`
   - `MAPS_PROVIDER` (google|mapbox)
5. ⏳ Integration Tests:
   - mock successful response
   - mock rate-limit
   - mock error
   - Contract Test مع Maps service

**الوقت المقدر:** 1–1.5 يوم

---

### Task 1.2 — Wallet Adapter (charge/payout)

**الوضع الحالي:**
- ✅ `AmnWalletAdapter` موجود في `src/modules/amn/adapters/wallet.adapter.ts`
- ⚠️ يستخدم placeholder implementation (returns fake transactionId)

**Subtasks:**
1. ✅ Adapter موجود في `application/adapters/wallet.adapter.ts`
2. ⏳ إضافة عمليات حقيقية:
   - `charge` (حالياً: placeholder)
   - `payout` (حالياً: placeholder)
   - `hold/release` (إن وجدت في السلوك)
3. ⏳ إضافة runtime vars المطلوبة:
   - `WLT_API_URL`
   - `WLT_API_KEY` (إن لزم)
   - `WLT_TIMEOUT_MS`
4. ⏳ Contract Test مع WLT (مهم جدًا):
   - Pact contract testing
   - أو OpenAPI contract validation
   - أو Manual contract verification
5. ⏳ Integration Test:
   - insufficient balance
   - service unavailable
   - timeout handling
   - idempotency verification

**الوقت المقدر:** 1–1.5 يوم

---

### Task 1.3 — Notifications Adapter

**الوضع الحالي:**
- ✅ `AmnNotificationAdapter` موجود في `src/modules/amn/adapters/notifications.adapter.ts`
- ⚠️ يستخدم placeholder implementation

**Subtasks:**
1. ✅ Adapter موجود في `application/adapters/notifications.adapter.ts`
2. ⏳ إضافة عمليات حقيقية:
   - `user notify` (حالياً: placeholder)
   - `driver notify` (حالياً: placeholder)
   - `admin notify` (حالياً: placeholder)
3. ⏳ إضافة runtime vars المطلوبة:
   - `NOTIFICATIONS_API_URL`
   - `NOTIFICATIONS_API_KEY` (إن لزم)
4. ⏳ إضافة fallback لو لم يعمل مزود الإشعارات:
   - Retry strategy
   - Fallback to logging
   - Circuit breaker pattern
5. ⏳ اختبار تكامل كامل (E2E Simulation):
   - Test جميع حالات الإشعارات
   - Test fallback scenarios
   - Test rate limiting

**الوقت المقدر:** 1 يوم

---

### Task 1.4 — End-to-End Integration Simulation

**Subtasks:**
1. ⏳ تشغيل تدفق رحلة AMN كامل من البداية للنهاية:
   - Create trip
   - Get quote
   - Match captain
   - Negotiate fare
   - Charge passenger
   - Payout captain
   - Send notifications
2. ⏳ اختبار جميع حالات Maps + Wallet + Notifications:
   - Success paths
   - Error paths
   - Timeout scenarios
   - Rate limit scenarios
3. ⏳ إضافة Monitoring & Observability:
   - Logging للـ integration calls
   - Metrics للـ success/failure rates
   - Alerts للـ integration failures
4. ⏳ كتابة تقرير "Integration Readiness Report"

**الوقت المقدر:** 0.5–1 يوم

---

## EPIC-1.2 — MRF Integrations (Notifications)

**الأولوية:** 🟠 HIGH  
**الوزن:** 6/10

### Task 2.1 — Notifications Adapter for MRF

**الوضع الحالي:**
- ✅ `MrfNotificationAdapter` موجود في `services/srv-mrf/src/infrastructure/adapters/mrf-notification.adapter.ts`
- ⚠️ يحتاج integration مع Notifications service

**Subtasks:**
1. ✅ NotificationAdapter موجود داخل الخدمة
2. ⏳ ربطها بـ:
   - عند إنشاء بلاغ (`notifyReportCreated`)
   - عند تحديث حالة بلاغ (`notifyStatusChange`)
   - عند إيجاد غرض (`notifyMatchFound`)
3. ⏳ إضافة runtime vars:
   - `NOTIFICATIONS_API_URL`
   - `NOTIFICATIONS_API_KEY` (إن لزم)
4. ⏳ Integration Test:
   - Test جميع حالات الإشعارات
   - Test error handling
   - Test fallback scenarios

**الوقت المقدر:** 1 يوم

---

## EPIC-1.3 — ESF Fixes & Optimization

**الأولوية:** 🟡 MEDIUM

### Task 3.1 — إضافة Scheduled Jobs

**الوضع الحالي:**
- ✅ `@nestjs/schedule` dependency (مكتمل في WAVE-0)
- ✅ `ScheduleModule.forRoot()` في `app.module.ts` (مكتمل في WAVE-0)
- ⏳ Scheduled jobs لم يتم إضافتها بعد

**Subtasks:**
1. ✅ @nestjs/schedule dependency (مكتمل في WAVE-0)
2. ✅ تحديث app.module.ts لتفعيلها (مكتمل في WAVE-0)
3. ⏳ إضافة scheduled jobs اللازمة:
   - Expiry job (للمطابقات المنتهية)
   - Cleanup job (للبيانات القديمة)
   - Health check job (إن لزم)
4. ⏳ اختبار scheduled jobs:
   - Test job execution
   - Test job scheduling
   - Test error handling

**الوقت المقدر:** 0.5–1 يوم

---

### Task 3.2 — تحسين PostGIS Queries

**Subtasks:**
1. ⏳ تحليل Queries الثقيلة:
   - Identify slow queries
   - Analyze query plans
   - Measure execution times
2. ⏳ إضافة فهارس جغرافية GIST:
   - Create GIST indexes on geometry columns
   - Verify index usage
3. ⏳ Refactor للاستفادة من:
   - `ST_DWithin` (distance-based queries)
   - `ST_Intersects` (intersection queries)
   - `ST_Buffer` (buffer queries)
4. ⏳ Benchmark قبل/بعد:
   - Measure query performance
   - Compare execution times
   - Document improvements

**الوقت المقدر:** 1–1.5 يوم

---

## EPIC-1.4 — TODO Items Cleanup (AMN + DSH)

**الأولوية:** 🟡 MEDIUM

**إجمالي TODOs:** 72 عنصر (4 في AMN + 68 في DSH)

### Task 4.1 — TODOs في AMN (4 عناصر)

**Subtask A — Maps integration**
- ✅ مذكور في EPIC-1.1 (Task 1.1)
- ⏳ سيتم إكماله في EPIC-1.1

**Subtask B — Send notifications to emergency services**
- ⏳ ربط AMN → Notifications Service
- ⏳ إعداد قالب الرسائل:
  - SOS alert template
  - Emergency contact template
- ⏳ Test:
  - emergency success
  - failure fallback
  - timeout handling

**Subtask C — تحسين Negotiation FSM (اختياري)**
- ✅ FSM موجود ويعمل (`NegotiationService`)
- ⏳ تحسينات مقترحة:
  - إضافة FSM diagram للتوثيق
  - إضافة state transition tests
  - إضافة retry strategy (إن لزم)
- 📋 ملاحظة: FSM موجود بالفعل، قد لا يحتاج إعادة كتابة!

**Subtask D — Proximity-based matching (low priority)**
- ⏳ يعتمد على Maps Integration (EPIC-1.1)
- ⏳ تحديد نصف قطر البحث:
  - Configurable radius
  - Runtime variable
- ⏳ اختبار matching accuracy:
  - Test matching algorithm
  - Test radius variations
  - Test edge cases

**الوقت المقدر:** 2–3 أيام

---

### Task 4.2 — TODOs في DSH (68 عنصر - يحتاج أولوية)

**⚠️ ملاحظة مهمة:** DSH يحتاج خطة منفصلة أو Wave منفصل! (71 TODO items)

**Phase 1 (WAVE-1): Critical TODOs فقط**

**Subtask A — Admin/partner listing with filters**
- ⏳ إضافة فلاتر:
  - status filter
  - date range filter
  - vendor filter
  - type filter
- ⏳ pagination:
  - Cursor-based pagination
  - Page-based pagination
- ⏳ sorting:
  - Sort by date
  - Sort by status
  - Sort by vendor

**Subtask B — Update logic**
- ⏳ إصلاح update flows:
  - Order update
  - Status update
  - Partner update
- ⏳ ضمان idempotency:
  - Idempotency key validation
  - Duplicate request handling
- ⏳ error handling:
  - Validation errors
  - Business logic errors
  - Database errors

**Subtask C — Calculate metrics from DSH Orders**
- ⏳ 6 مواقع مطلوبة:
  - `new` - New orders count
  - `accepted` - Accepted orders count
  - `arrived` - Arrived orders count
  - `on-the-way` - On-the-way orders count
  - `delivered` - Delivered orders count
  - `canceled` - Canceled orders count
- ⏳ تأكد من أن الحساب يتم:
  - Runtime (real-time)
  - أو daily aggregation (scheduled job)

**Phase 2 (WAVE-2): باقي TODOs**
- ⏳ Captain tiers service (6 TODOs)
- ⏳ DSH Orders service (11 TODOs)
- ⏳ DSH Store service (7 TODOs)
- ⏳ DSH Partners service (30+ TODOs)
- ⏳ DSH Customers service (4 TODOs)
- ⏳ DSH Captains service (9 TODOs)

**الوقت المقدر:** 2–3 أيام (Phase 1 فقط)

---

## EPIC-1.5 — WEBSITE Completion

**الأولوية:** 🟡 MEDIUM

**الاكتمال الحالي:** ~40% (محدث بناءً على المراجعة)  
**الهدف:** ≥ 60%

### Task 5.1 — تحديد Tech Stack النهائي ✅

**الوضع الحالي:**
- ✅ App Router (Next.js 14) - موجود
- ✅ Tailwind + Design System - موجود
- ✅ i18n (`next-intl`) - موجود

**Subtasks:**
1. ✅ App Router (Next.js 14) - موجود
2. ✅ Tailwind + Design System - موجود
3. ✅ i18n (`next-intl`) - موجود
4. ⏳ تحديد مسار بناء النهائي:
   - SSG (Static Site Generation)
   - SSR (Server-Side Rendering)
   - Hybrid (SSG + SSR)
5. ⏳ تحسين SEO و Performance:
   - Meta tags optimization
   - Image optimization
   - Code splitting
   - Bundle optimization

**الوقت المقدر:** 0.5 يوم

---

### Task 5.2 — i18n Implementation ✅ (جزئياً)

**الوضع الحالي:**
- ✅ ملفات ar/en موجودة (`src/messages/ar.json`, `en.json`)
- ✅ RTL support موجود (`LocaleHtml.tsx`)
- ✅ i18n middleware موجود

**Subtasks:**
1. ✅ ملفات ar/en موجودة
2. ✅ RTL support موجود
3. ✅ i18n middleware موجود
4. ⏳ تحسين RTL في جميع الصفحات:
   - Verify RTL layout
   - Test RTL components
   - Fix RTL issues
5. ⏳ إضافة missing translations:
   - Review all pages
   - Add missing keys
   - Verify translations

**الوقت المقدر:** 0.5–1 يوم

---

### Task 5.3 — اكتمال الصفحات الأساسية

**الوضع الحالي:**
- ✅ Home (`page.tsx`)
- ✅ About (`about/page.tsx`)
- ✅ Services (`services/page.tsx` + sub-pages)
- ✅ Join (`join/page.tsx` + sub-pages)
- ✅ Legal (`legal/privacy/page.tsx`, `legal/terms/page.tsx`)
- ✅ Blog (`blog/page.tsx`)

**Subtasks:**
1. ✅ Home - موجود
2. ✅ About - موجود
3. ✅ Services - موجود
4. ⏳ Contact - **مفقود (يحتاج إنشاء)**:
   - Create contact page
   - Add contact form
   - Add contact information
   - Add map (optional)
5. ✅ Privacy / Terms - موجود
6. ⏳ FAQ - **مكون موجود لكن يحتاج صفحة**:
   - Create FAQ page
   - Use existing FAQ component
   - Add FAQ content
7. ⏳ تحسين الصفحات الموجودة:
   - Improve content
   - Add images
   - Optimize performance
   - Fix accessibility issues

**الوقت المقدر:** 1–1.5 يوم

---

## 🎯 Exit Criteria (معايير خروج صارمة)

1. ✅ كل تكاملات AMN تعمل في E2E simulation:
   - Maps adapter: autocomplete, geocoding, distance matrix
   - Wallet adapter: charge, payout
   - Notifications adapter: user, driver, admin notifications

2. ✅ مكوّن Notifications يعمل في MRF و AMN:
   - MRF: report created, status change, match found
   - AMN: trip updates, SOS alerts, offer notifications

3. ✅ ESF يعمل مع PostGIS محسّن + Schedule فعال:
   - PostGIS queries optimized
   - GIST indexes created
   - Scheduled jobs running

4. ✅ جميع TODOs الحرجة (Phase 1) تم إغلاقها:
   - AMN: Maps integration, Emergency notifications
   - DSH: Admin/partner listing, Update logic, Metrics calculation

5. ✅ WEBSITE مكتملة ≥ 60% مع RTL + i18n:
   - All basic pages created
   - Contact page added
   - FAQ page added
   - RTL working correctly
   - i18n complete

6. ✅ لا يوجد endpoint لا يعمل أو غير مختبر:
   - All endpoints tested
   - Integration tests passing
   - E2E tests passing

7. ✅ سلوك كل adapter موثق بالكامل:
   - API documentation
   - Error handling documented
   - Retry strategies documented
   - Fallback scenarios documented

8. ✅ Monitoring & Observability:
   - Logging implemented
   - Metrics collected
   - Alerts configured

---

## 📊 ملخص التحديثات

### التحديثات من المراجعة:
1. ✅ تحديث EPIC-1.3 Task 3.1 (إزالة إضافة @nestjs/schedule - مكتمل في WAVE-0)
2. ✅ تحديث عدد TODOs (72 بدلاً من 6)
3. ✅ توضيح أن Adapters موجودة لكن تحتاج integration
4. ✅ تحديث Negotiation FSM (موجود ومكتمل - يحتاج تحسينات فقط)
5. ✅ تحديث WEBSITE status (App Router + i18n موجود)
6. ✅ إضافة Runtime Variables لكل adapter
7. ✅ إضافة Contract Testing
8. ✅ إضافة Monitoring & Observability
9. ✅ فصل DSH TODOs (Phase 1 vs Phase 2)

---

## ⚡ الخلاصة

**النسخة المحدثة:**
- ✅ أدق (بناءً على مراجعة شاملة)
- ✅ متسقة (مع الوضع الحالي للمشروع)
- ✅ كاملة 100% (جميع التفاصيل محدثة)
- ✅ قابلة للتنفيذ خطوة بخطوة
- ✅ مطابقة للمعايير الهندسية (Integration + FSM + Testing + E2E + i18n + Optimizations)

**التوصية:** ✅ **موصى بها للاعتماد**

---

**آخر تحديث:** 2025-12-07  
**تم بواسطة:** AI Assistant (Auto) - بناءً على مراجعة شاملة
