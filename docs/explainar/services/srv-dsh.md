# SRV-DSH - Delivery & Shopping Platform

**Service Code**: `SRV-DSH-01` (DSH), `SRV-DSH-02` (Thwani submodule)  
**API Path**: `/api/dls/*`  
**Version**: 2.2.0  
**Status**: READY

## 1. Overview

The **DSH** service powers the end-to-end delivery and dark-store experience. It orchestrates the customer journey from browsing and checkout through proof-of-delivery, coordinating APP-USER, APP-PARTNER, APP-CAPTAIN, APP-FIELD, and the operational/finance dashboards. DSH supports platform fleet, partner fleet, and pickup scenarios, and integrates with the wallet `WLT` for payments and settlements.

### 1.1 Core Capabilities

**Order Management**:
- **Planned** multi-store order support (controlled via `VAR_DSH_MULTISTORE_ENABLED`, currently disabled) — current implementation uses single-store orders per `partner_id`
- Dynamic pricing with scope-based hierarchy (global → region → category → category+region)
- Proof-of-Delivery (PoD) with 6-digit codes and photo verification
- COD (Cash on Delivery) payment processing via WLT integration
- Order stacking limits (`VAR_DSH_STACKING_MAX`: default 2 orders per captain)
- Delivery attempts tracking (`VAR_DSH_DELIVERY_ATTEMPTS_MAX`: default 3 attempts)
- Free cancellation window (`VAR_DSH_CANCEL_FREE_WINDOW_MIN`: default 3 minutes)

**Thwani (Instant Help) Submodule**:
- **Thwani** (ثواني) instant help requests migrated from SRV-SND
- Integrated as DSH category `dsh_quick_task` under `/api/dls/thwani/*`
- No in-app payment collection (Wallet=Ledger constraint only)
- See [Thwani Overview](#75-thwani-instant-help-overview) for details

**Note**: SND (SRV-SND) now focuses exclusively on specialized services without in-app payment collection, while instant help functionality is handled by DSH Thwani submodule.

## 1.2 Scope & Policies Summary

This section provides a high-level overview of key policies and operational constraints for the DSH service, without diving into implementation details.

### Order Policies

- **Cancellation Window**: Customers can cancel orders free of charge within **3 minutes** of order creation. After this window, cancellation fees apply according to SSoT policies. See [Customer Pricing & Cancel Policy](#3-customer-pricing--cancel-policy) for details.

- **Idempotency**: All state-changing operations (`POST`, `PATCH`, `DELETE`) require an `Idempotency-Key` header to prevent duplicate operations. The system stores keys with a TTL window for duplicate detection.

- **Order Modification Window**: Orders can be modified or cancelled only within permitted time windows based on order status (typically `NEW` or `PENDING_PARTNER_ACCEPT` states).

### Retry & Attempt Policies

- **Partner Notification Retries**: Partner reminders follow a priority-based retry sequence:
  - WhatsApp: Up to 2 retry attempts (30s, then 90s backoff)
  - SMS: Up to 2 retry attempts if WhatsApp fails
  - Push: Final fallback if both WhatsApp and SMS fail
  - See [Partner SLA Matrix](#4-partner-sla-matrix) for detailed retry policies.

- **Rate Limiting**: Per-store rate limits prevent notification spam (`VAR_NOTIF_PARTNER_RATE_PER_15MIN`: default 3 reminders per 15 minutes).

### Discount Stacking Policy

Discounts are applied in a specific order with guardrails to prevent negative totals:

1. **Base Price**: Original basket subtotal and delivery fee
2. **Subscription Discounts**: User plan perks (e.g., User Pro delivery fee discounts)
3. **Automatic Discounts**: Rule-based discounts (e.g., weekend supermarket discounts)
4. **Rewards Redemption**: Points converted to discount
5. **Coupons**: Promo codes applied last

**Guardrails**:
- Minimum net total: `VAR_DSH_MIN_NET_TOTAL_YER` (default: 1,000 YER)
- Maximum discount percentage: `VAR_DSH_MAX_TOTAL_DISCOUNT_PCT` (default: 80%)
- Prevents negative or zero final totals

See [Incentives & Loyalty Stack](#13-incentives--loyalty-stack) for detailed stacking rules.

### Multi-Store Orders

**Current Status**: DSH currently supports **single-store orders** only. Each order is associated with one partner/store (`partner_id` in `OrderEntity`). 

**Multi-Store Configuration** (for future implementation):
- `VAR_DSH_MULTISTORE_ENABLED` (default: `false`) — enables multi-store order support
- `VAR_DSH_MULTISTORE_RADIUS_M` (default: 5000 meters) — search radius for finding multiple stores within a single order

**Future Consideration**: Multi-store order support (basket items from multiple stores in a single order) is not currently implemented but may be considered for future enhancements. When enabled, the system will:
- Search for stores within the specified radius
- Allow customers to add items from multiple stores to a single basket
- Calculate combined delivery fees and optimize routing
- Split orders across multiple captains if needed

### Delivery Modes & Curbside

**Default Delivery Mode**: `VAR_DSH_DEFAULT_DELIVERY_MODE` (default: `platform_fleet`) controls the default delivery channel when partner does not specify:
- `platform_fleet`: Uses platform-managed captains
- `partner_fleet`: Partner uses their own delivery team
- `pickup`: Customer picks up from store

**Delivery Mode Selection**: Partners can configure delivery modes per store via `PATCH /api/dls/partners/me/policies`. The default mode applies when no store-specific configuration exists.

**Curbside Delivery**: Currently, curbside delivery (customer meets captain at curb/entrance) is handled through the standard delivery flow. Explicit curbside exemptions or special handling can be configured via partner policies and delivery notes.

### Service Fee Strategy

Service fees are calculated and processed internally according to SSoT policies. Customers see a **single final amount** that includes all fees, discounts, and adjustments. The internal `pricing` object contains the full breakdown for accounting purposes. See [Service Fee Strategy](#33-service-fee-strategy) for details.

## 2. Core Journeys

### 2.1 Customer Journey (APP-USER)

1. Customer requests a quote and slot via `POST /api/dls/quotes`.
2. Places an order with `POST /api/dls/orders`, providing `Idempotency-Key` and payment channel.
3. Tracks status using `GET /api/dls/orders/{order_id}` plus tracking/chat/receipt endpoints.
4. Modifies or cancels through `PATCH /api/dls/orders/{order_id}` or `POST .../cancel` within the permitted window.

**Operational Constraints**:
- **Free Cancellation Window**: `VAR_DSH_CANCEL_FREE_WINDOW_MIN` (default: 3 minutes) — orders can be cancelled free of charge within this window
- **Modification Window**: Orders can only be modified when status is `NEW` or `PENDING_PARTNER_ACCEPT`
- **Payment Methods**: Card, COD (via WLT), Wallet balance
- **PoD Verification**: Customer verifies delivery via 6-digit code or photo proof

**See [Customer Pricing & Cancel Policy](#3-customer-pricing--cancel-policy) for detailed pricing and cancellation rules.**

### 2.2 Partner Journey (APP-PARTNER)

1. Partner accepts or rejects the order using `POST /api/dls/partner/orders/{order_id}/accept|reject`.
2. Manages policies and zones via `GET|PATCH /api/dls/partners/me/policies` and `.../zones`.
3. Marks order as ready (`ready`) or completes pickup via `POST .../pickup/close` depending on channel.
4. Sends notifications through `POST /api/dls/partners/{partner_id}/notifications` when needed.

**Operational Constraints**:
- **Acceptance SLA**: `VAR_DLS_PARTNER_ACCEPT_SLA_MIN` (default: 4 minutes) — first reminder sent at T+4m
- **Escalation Window**: `VAR_NOTIF_ESCALATE_MIN` (default: 6 minutes) — order escalated to Ops if still pending
- **Rate Limiting**: `VAR_NOTIF_PARTNER_RATE_PER_15MIN` (default: 3 reminders per 15 minutes per store)
- **Notification Channels**: Priority sequence WhatsApp → SMS → Push (configurable via `VAR_NOTIF_CHANNEL_PRIORITY`)

**See [Partner SLA Matrix](#4-partner-sla-matrix) for detailed SLA rules and escalation policies.**

### 2.2.1 Delivery Attempts Policy

Captains have a **maximum number of delivery attempts** per order before escalation:

- **Maximum Attempts**: `VAR_DSH_DELIVERY_ATTEMPTS_MAX` (default: 3 attempts)
- **Attempt Window**: `VAR_DSH_DELIVERY_ATTEMPTS_WINDOW_MIN` (default: 30 minutes) — minimum time between attempts
- **Wait Time**: `VAR_DSH_DELIVERY_WAIT_PER_ATTEMPT_MIN` (default: 5 minutes) — wait time before each attempt

**Attempt Tracking**: Each delivery attempt is logged with:
- Timestamp
- Captain ID
- Order status at attempt time
- Result (successful delivery, customer unavailable, address issue, etc.)

**Escalation**: After reaching the maximum attempts:
- Order is flagged for operations review
- Customer is notified via app/chat
- Operations team can reassign or contact customer directly

**Implementation**: Delivery attempts are tracked in `DshCaptainsService` when `deliverOrder()` is called. The system enforces the attempt limits and windows before allowing new attempts.

### 2.3 Captain Journey (APP-CAPTAIN)

1. Captain fetches assigned/available orders (`GET /api/dls/captain/orders`).
2. Accepts or rejects and records arrival events (`arrived-store`, `arrived-customer`).
3. Uses masked chat endpoints (`/chat/messages`) with customers/partners.
4. Completes the order with proof-of-delivery `POST .../pod/verify` or pickup codes `POST .../pickup/close`.

**Operational Constraints**:
- **Order Stacking Limit**: `VAR_DSH_STACKING_MAX` (default: 2 orders) — maximum concurrent orders per captain
- **Delivery Attempts**: `VAR_DSH_DELIVERY_ATTEMPTS_MAX` (default: 3 attempts) per order
- **Attempt Window**: `VAR_DSH_DELIVERY_ATTEMPTS_WINDOW_MIN` (default: 30 minutes) between attempts
- **Wait Time**: `VAR_DSH_DELIVERY_WAIT_PER_ATTEMPT_MIN` (default: 5 minutes) before each attempt
- **PoD Methods**: 6-digit code verification or photo proof
- **COD Limits**: Enforced via WLT (`VAR_RIDER_COD_CAP`, `VAR_COD_FLOAT_MIN`)

**See [Delivery Attempts Policy](#221-delivery-attempts-policy) and [Finance & COD via WLT](#11-finance--cod-via-wlt) for details.**

### 2.4 Ops & Finance Journey

- Ops teams manage disputes, incidents, and dispatch through `/api/ops/dls/...` and `/api/fleet/...`.
- Finance teams run settlements and reconciliation via `/api/fin/settlements`, `/wallet/*`, applying dual-sign policies.

## 3. Customer Pricing & Cancel Policy

### 3.1 Idempotency-Key Requirement

**Mandatory for all state-changing operations**: The `Idempotency-Key` header is **required** for all `POST` operations that modify state, including:
- `POST /api/dls/orders` (order creation)
- `POST /api/dls/orders/{order_id}/cancel` (order cancellation)
- Any other mutating operations

This ensures idempotent behavior and prevents duplicate orders or operations. The system stores the key with a TTL window to detect and reject duplicate requests.

### 3.2 Cancellation Policy

**Free Cancellation Window**: Customers can cancel orders **free of charge within 3 minutes** of order creation.

**Runtime Variable**: `VAR_DSH_CANCEL_FREE_WINDOW_MIN` (default: 3 minutes) controls the free cancellation window duration. This can be configured per service scope via the runtime variables control panel.

**After Free Window**: After the 3-minute free window expires, cancellation fees apply according to SSoT (Single Source of Truth) policies:
- Fees are calculated based on order status, time elapsed, and partner acceptance state
- Fees are processed through the wallet (`WLT`) and reflected in the order's pricing breakdown
- Cancellation fees follow the same fee strategy as other order adjustments

**Cancellation Endpoint**: `POST /api/dls/orders/{order_id}/cancel` requires:
- `Idempotency-Key` header (mandatory)
- Valid authentication token
- Order must be in cancellable state (`NEW`, `PENDING_PARTNER_ACCEPT`, etc.)

### 3.3 Service Fee Strategy

**Customer-Facing Pricing**: Customers **do not see a separate "Service Fee" line item**. The displayed price is a **single final amount** that includes:
- Basket subtotal
- Delivery fee
- All applicable discounts (subscription perks, automatic discounts, coupons, rewards)
- Service fees (handled internally according to SSoT policies)

**Internal Fee Processing**: Service fees are calculated and processed in the background according to SSoT policies:
- Fees are included in the final total shown to the customer
- Fees are tracked internally for accounting and settlement purposes
- Fee calculation follows SSoT policies and business logic rules

**Pricing Breakdown**: While customers see a single final amount, the order's `pricing` object contains the full breakdown:
- `subtotal`: Basket total before discounts
- `delivery_fee`: Delivery fee before discounts
- `discounts`: Array of discount line items (subscription, automatic, coupon, rewards)
- `adjustments`: Service fees and other adjustments (internal only)
- `total`: Final amount charged to customer

**Runtime Variables**:
- `VAR_DSH_MIN_NET_TOTAL_YER`: Minimum order total after all discounts (default: 1,000 YER)
- `VAR_DSH_MAX_TOTAL_DISCOUNT_PCT`: Maximum total discount percentage per order (default: 80%)

**Service Fee Strategy Variable**: `VAR_DSH_FEE_STRATEGY` (default: `absorb_platform`) controls how service fees are calculated and applied:
- `absorb_platform`: Platform absorbs all service fees (customer sees final amount only)
- `absorb_vendor`: Vendor/partner absorbs service fees
- `hybrid`: Fees split between platform and vendor according to SSoT policies

**ePay Fee**: `VAR_DSH_EPAY_FEE_PCT` (default: 2%) represents the ePay processing fee percentage. This fee is factored into the ledger calculations and settlement splits according to the fee strategy.

## 4. Partner SLA Matrix

### 4.1 SLA Overview

Partners have a **time-based SLA** for accepting orders. The system automatically manages reminders, escalations, and notifications according to the following matrix:

| Stage | Time Window | Action | Runtime Variable |
|-------|-------------|--------|------------------|
| **Order Assignment** | T+0 | Order assigned to partner | - |
| **First Reminder** | T+4 minutes | WhatsApp reminder sent | `VAR_DLS_PARTNER_ACCEPT_SLA_MIN` (default: 4) |
| **Escalation** | T+6 minutes | Order escalated to Ops if still pending | `VAR_NOTIF_ESCALATE_MIN` (default: 6) |
| **Dedup Window** | 10 minutes | Prevents duplicate reminders | `VAR_NOTIF_DEDUP_WINDOW_MIN` (default: 10) |

### 4.2 Notification Channel Priority

Reminders follow a **priority-based channel sequence**:

1. **WhatsApp** (Primary): `VAR_NOTIF_WA_TEMPLATE` (default: `partner_accept_reminder_v1`)
   - Up to 2 retry attempts (30s, then 90s backoff)
   - Includes deep link button to open order in partner app
   
2. **SMS** (Fallback): `VAR_NOTIF_SMS_TEMPLATE` (default: `partner_accept_reminder_v1`)
   - Triggered if WhatsApp fails or delivery not confirmed
   - Up to 2 retry attempts
   
3. **Push Notification** (Final Fallback)
   - Triggered if both WhatsApp and SMS fail
   - Uses partner app push notification system

**Channel Priority Configuration**: `VAR_NOTIF_CHANNEL_PRIORITY` (default: `["wa","sms","push"]`)

### 4.3 Rate Limiting & Deduplication

**Per-Store Rate Limits**: Maximum reminders per store per 15-minute window
- `VAR_NOTIF_PARTNER_RATE_PER_15MIN` (default: 3 reminders per 15 minutes)

**Deduplication Window**: Prevents duplicate reminders within the window
- `VAR_NOTIF_DEDUP_WINDOW_MIN` (default: 10 minutes)
- Uses `Idempotency-Key` based on `hash(order_id|store_id|T+4m)` to ensure idempotency

### 4.4 Deep Links & Web URLs

Partners receive reminders with **actionable links**:

- **Deep Link**: `VAR_DEEPLINK_PARTNER_ORDER_BASE` + `{order_id}` (default: `bthwani-partner://orders/{order_id}`)
  - Opens order directly in partner mobile app
  
- **Web URL**: `VAR_LINK_PARTNER_ORDER_BASE` + `{order_id}` (default: `https://app.bthwani.com/partner/orders/{order_id}`)
  - Opens order in partner web dashboard (fallback if app not installed)

### 4.5 Escalation to Operations

**Automatic Escalation**: If partner does not accept/reject within `VAR_NOTIF_ESCALATE_MIN` minutes (default: 6 minutes) after the first reminder:
- Order is flagged in DASH-OPS queue
- SLA badge is applied to the order
- Operations team can manually intervene or reassign

**Escalation Conditions**:
- Order still in `PENDING_PARTNER_ACCEPT` state
- No accept/reject action recorded
- Time elapsed ≥ T + `VAR_NOTIF_ESCALATE_MIN` minutes

### 4.6 Runtime Variables Reference

All SLA-related runtime variables are documented in `runtime/RUNTIME_VARS_CATALOG.csv`:

| Variable | Default | Description | Scope |
|----------|---------|-------------|-------|
| `VAR_DLS_PARTNER_ACCEPT_SLA_MIN` | 4 | Minutes before first reminder | DSH |
| `VAR_NOTIF_ESCALATE_MIN` | 6 | Minutes before escalation to Ops | Global |
| `VAR_NOTIF_DEDUP_WINDOW_MIN` | 10 | Deduplication window (minutes) | Global |
| `VAR_NOTIF_CHANNEL_PRIORITY` | `["wa","sms","push"]` | Notification channel priority | Global |
| `VAR_NOTIF_PARTNER_RATE_PER_15MIN` | 3 | Max reminders per store per 15min | Global |
| `VAR_NOTIF_WA_TEMPLATE` | `partner_accept_reminder_v1` | WhatsApp template name | Global |
| `VAR_NOTIF_SMS_TEMPLATE` | `partner_accept_reminder_v1` | SMS template name | Global |
| `VAR_LINK_PARTNER_ORDER_BASE` | `https://app.bthwani.com/partner/orders/` | Web URL base | Global |
| `VAR_DEEPLINK_PARTNER_ORDER_BASE` | `bthwani-partner://orders/` | Deep link base | Global |

**See [Partner Reminder Automation](#111-partner-reminder-automation-t4m) for detailed execution flow and governance.**

## 5. Guards & Policies

- **Idempotency-Key** enforced on all state-changing calls (orders, payouts, VAR updates).
- **Step-Up** required for critical approvals (settlements, unmasking, bank updates).
- **Privacy**: chat payloads masked and encrypted (AES-GCM); unmask flows require dual approval.
- **Webhooks**: all inbound endpoints enforce HMAC signatures with â‰¤300s replay window.
- **Ledger**: every monetary movement flows through `WLT`, satisfying `G-LEDGER-INVARIANTS`.

### 5.1 Guards Implementation Map

The following table maps DSH controllers and services to the guards applied:

| Controller/Service | Guards Applied | Implementation |
|-------------------|-----------------|----------------|
| **DshOrdersController** | `G-IDEMPOTENCY` (all POST), `G-RBAC` (JWT), `G-RATE-LIMIT` | `IdempotencyGuard` (global), `JwtAuthGuard` (global), `RbacGuard` (global) |
| **DshPartnersController** | `G-IDEMPOTENCY` (POST/PATCH), `G-RBAC` (partner role), `G-STEP-UP` (sensitive ops) | `@UseGuards(JwtAuthGuard, IdempotencyGuard)`, `@Roles('partner')` |
| **DshCaptainsController** | `G-IDEMPOTENCY` (POST/PATCH), `G-RBAC` (captain role) | `@Roles('captain')`, `IdempotencyGuard` (global) |
| **DshOrderChatController** | `G-IDEMPOTENCY` (POST), `G-PRIVACY-EXPORT` (masking), `G-RBAC` | `IdempotencyGuard` (global), phone masking in service layer |
| **ThwaniUserController** | `G-IDEMPOTENCY` (POST), `G-RBAC` (user role), `G-WEBHOOK-HMAC` (inbound) | `IdempotencyGuard` (global), `JwtAuthGuard` (global) |
| **ThwaniCaptainController** | `G-IDEMPOTENCY` (POST), `G-RBAC` (captain role) | `IdempotencyGuard` (global), `@Roles('captain')` |
| **DshOrdersService** | `G-LEDGER-INVARIANTS` (via WLT adapter) | All payment operations go through WLT with ledger validation |
| **DshIncentivesService** | `G-LEDGER-INVARIANTS` (guardrail enforcement) | Enforces `VAR_DSH_MIN_NET_TOTAL_YER`, `VAR_DSH_MAX_TOTAL_DISCOUNT_PCT` |

**Global Guards** (applied to all DSH endpoints via `CoreModule`):
- `IdempotencyGuard`: Validates `Idempotency-Key` header for POST/PATCH/DELETE (enforced globally)
- `JwtAuthGuard`: Validates JWT authentication token (enforced globally)
- `RbacGuard`: Role-based access control (enforced globally, role-specific via `@Roles()` decorator)
- `StepUpGuard`: Step-up authentication for sensitive operations (applied via `@RequireStepUp()` decorator)
- `RateLimitGuard`: Rate limiting per user/IP (enforced globally)

**Service-Level Guards**:
- `G-LEDGER-INVARIANTS`: Enforced in `DshOrdersService` via WLT adapter (all financial operations)
- `G-PRIVACY-EXPORT`: Enforced in chat services (phone masking, encrypted payloads)
- `G-WEBHOOK-HMAC`: Enforced in webhook controllers (HMAC signature verification, ≤300s replay window)

**See**: `src/core/guards/` for guard implementations and `services/srv-dsh/src/interfaces/controllers/` for controller guard usage.

## 6. Surfaces & Screens

DSH integrates across multiple surfaces (mobile apps and dashboards) with comprehensive traceability between frontend screens and backend operations.

### 6.1 Surfaces Overview

| Surface | Screens Count | Primary Functions | Key Screens |
|---------|---------------|-------------------|-------------|
| **APP-USER** | 23 | Order placement, tracking, chat, feedback | `app_user.checkout`, `app_user.order.details`, `app_user.order.tracking` |
| **APP-PARTNER** | 22 | Order management, inventory, policies, zones | `partner.orders.detail`, `partner.orders.list`, `partner.policies` |
| **APP-CAPTAIN** | 16 | Order execution, delivery, earnings, chat | `captain.orders.detail`, `captain.orders.list`, `captain.earnings` |
| **APP-FIELD** | 16 | Partner onboarding, store setup, zone configuration | `field.partner.intake`, `field.partner.store`, `field.partner.zones` |
| **DASH-OPS** | 13 | Order monitoring, dispatch, SLA breaches, disputes | `ops.orders.board`, `ops.dispatch`, `ops.sla_breaches` |
| **DASH-FLEET** | 1 | Live order tracking and fleet management | `fleet.deliveries` |
| **DASH-PARTNER** | 1 | Partner order management (web) | `partner.orders` |
| **DASH-FINANCE** | - | Settlements, payouts (via WLT integration) | `finance.settlements` |
| **Marketing** | 1 | Partner performance monitoring | `marketing.partners` |

**Total**: 93 screens traced to DSH operations (100% trace coverage)

### 6.2 Screen Catalog

**Full catalog available in**:
- `traces/TRACE_TABLE.csv` — Complete trace mapping (screen_id → operation_id)
- `apps/*/SCREENS_CATALOG.csv` — Per-app screen catalogs
- `dashboards/*/SCREENS_CATALOG.csv` — Per-dashboard screen catalogs
- `docs/explainar/generated/dsh.generated.md` — Auto-generated reference

**Trace Status**: All 93 screens are properly traced to backend operations with `trace_link_ok=TRUE`.

### 6.3 Representative Screens

| Surface      | screen_id                | Description                         | Source                                   |
| ------------ | ------------------------ | ----------------------------------- | ---------------------------------------- |
| APP-USER     | `app_user.checkout`      | Checkout flow and payment selection | `apps/user/SCREENS_CATALOG.csv`          |
| APP-USER     | `app_user.order.details` | Order detail and tracking screen    | `apps/user/SCREENS_CATALOG.csv`          |
| APP-PARTNER  | `partner.orders.detail`  | Partner order management view       | `apps/partner/SCREENS_CATALOG.csv`       |
| APP-CAPTAIN  | `captain.orders.detail`  | Captain execution dashboard         | `apps/captain/SCREENS_CATALOG.csv`       |
| APP-FIELD    | `field.partner.intake`   | Field onboarding form for partners  | `apps/field/SCREENS_CATALOG.csv`         |
| DASH-OPS     | `ops.orders.board`       | Operations monitoring board         | `dashboards/dash-ops/SCREENS_CATALOG.csv`     |
| DASH-FINANCE | `finance.settlements`    | Settlements and payout workflows    | `dashboards/dash-fin/SCREENS_CATALOG.csv` |

_Full catalog available in the generated reference `docs/explainar/generated/dsh.generated.md`._

### 6.1.1 Screen Coverage Summary

The DSH service is integrated across multiple surfaces (mobile apps and dashboards) with comprehensive traceability between frontend screens and backend operations.

**Coverage Metrics** (from `traces/TRACE_TABLE.csv`):

| Surface | Screens Count | Trace Status |
|---------|---------------|--------------|
| APP-USER | 23 | ✅ All traced |
| APP-PARTNER | 22 | ✅ All traced |
| APP-CAPTAIN | 16 | ✅ All traced |
| APP-FIELD | 16 | ✅ All traced |
| DASH-OPS | 13 | ✅ All traced |
| DASH-FLEET | 1 | ✅ All traced |
| DASH-PARTNER | 1 | ✅ All traced |
| Marketing | 1 | ✅ All traced |
| **Total** | **93** | **✅ 100% traced** |

**Parity & Trace Compliance** (per `dashboards/guards/hard_gates.yml`):

- **Parity Target**: 1.0 (all backend operations must have mapped FE screens)
- **Trace Target**: 1.0 (1:1 traceability between screens and operations)
- **Orphan BE Allowed**: 0 (no backend-only endpoints)
- **Orphan FE Allowed**: 0 (no frontend screens without matching operations)

**Current Status**: ✅ All screens are properly traced to backend operations. The trace table (`traces/TRACE_TABLE.csv`) maintains a complete mapping between `screen_id`, `action_id`, and `operation_id` for all 93 DSH-related screens.

**Note**: Detailed parity reports and guard statuses are generated in `dist/dsh/` during CI/CD runs. See `dashboards/guards/hard_gates.yml` for enforcement thresholds.

### 6.4 API Surface

The service exposes 250+ routes spanning admin, customer, partner, captain, ops, and finance domains. Refer to the generated reference `docs/explainar/generated/dsh.generated.md`, which updates automatically and includes a SHA checksum at the end.

**OpenAPI Specification**: `oas/services/dsh/openapi.yaml`  
**Master OpenAPI**: Merged into `oas/master/Master_OpenAPI.yaml` during build  
**See**: [OpenAPI & Contract Compliance](#17-openapi--contract-compliance) for details.

## 7. DSH Categories System

### 7.1 Overview

The DSH service includes a comprehensive category system that organizes delivery and shopping services into 7 main categories. This system enables better discovery, filtering, and personalization for users.

### 7.2 Category Structure

The DSH Categories system (`DshCategoryEntity`) provides:

- **7 Main Categories**:
  1. `dsh_restaurants` (مطاعم) - Restaurants and cafes
  2. `dsh_supermarkets` (سوبرماركت / بقالات) - Supermarkets and groceries
  3. `dsh_fruits_veggies` (خضار وفواكه) - Fresh fruits and vegetables
  4. `dsh_fashion` (أناقتي) - Fashion and style
  5. `dsh_sweets_cafes` (حلا) - Sweets and cafes
  6. `dsh_global_stores` (متاجر عالمية) - Global stores and websites
  7. `dsh_quick_task` (طلبات فورية / مهام سريعة) - Instant requests / Quick tasks (Thwani)

### 7.3 Category Features

- **Tags System**: Categories support tags (NEARBY, NEW, TRENDING, FAVORITE, SEASONAL, HIGH_VALUE) for smart ranking and filtering.  
  - **HIGH_VALUE**: Requires finance/governance review before activation due to potential pricing and exposure impact.
- **Region/City Scoping**: Categories can be scoped to specific regions or cities.  
  - Availability can be limited via `available_regions` and `available_cities` on `DshCategoryEntity`.
- **Featured Categories**: Categories can be marked as featured for prominent display
- **Sort Order**: Customizable display ordering
- **Status Management**: Categories support statuses (ACTIVE, INACTIVE, ARCHIVED)  
  - `ACTIVE`: Visible in all user-facing surfaces and search (subject to scope and runtime vars)  
  - `INACTIVE`: Hidden from end-users; visible only to Ops/Admin tools  
  - `ARCHIVED`: Fully hidden from all user-facing surfaces and search; retained for audit/history only
- **Runtime Variables Integration**: Each category can be controlled via runtime variables (e.g., `VAR_DSH_CAT_RESTAURANTS_ENABLED`).  
  - Effective scoping (GLOBAL, SERVICE, CITY, ZONE) and timing (`effective_from`, `effective_until`) are managed via the runtime configuration service (`RuntimeConfigEntity`) rather than directly in `RUNTIME_VARS_CATALOG.csv`.  
  - Changes to category-related VARs require Step-Up approval and are recorded in `audit_logs` for governance.

### 7.3.1 Geo Scoping & Precedence

Geo-scoped behavior for categories follows a precedence model when resolving availability and configuration:

1. **Zone-Level** (if configured via runtime config: `scope=zone`)  
2. **City-Level** (`scope=city` or `available_cities`)  
3. **Region-Level** (`scope=region` or `available_regions`)  
4. **Global-Level** (`scope=global` / default)

**Resolution Rules**:
- More specific scopes override broader ones (Zone → City → Region → Global).
- If no specific scope is found, global configuration is used.
- Category availability in UI uses `available_regions` / `available_cities` combined with runtime config overrides.

### 7.4 API Endpoints

- `GET /api/dls/categories` - List all active categories
- `GET /api/dls/categories/featured` - List featured categories
- `GET /api/dls/categories/:code` - Get category by code

### 7.5 Thwani (Instant Help) Overview

**Thwani** (ثواني) is a submodule of DSH that handles instant help requests. It was migrated from SRV-SND to leverage DSH infrastructure (pricing, routing, proof-of-close, wallet constraints).

#### 7.5.1 Architecture

**Entities**:
- **ThwaniRequestEntity**: Instant help request entity
- **ThwaniPricingProfileEntity**: Pricing profiles with scope-based hierarchy (global → region → category → category+region)
- **ThwaniProofCloseEntity**: 6-digit close codes for request completion
- **ThwaniChatMessageEntity**: Encrypted chat messages with phone masking (AES-256-GCM)

**Services**:
- **ThwaniPricingEngineService**: Calculates pricing using DSH scope pattern
- **ThwaniRoutingEngineService**: Routes requests to captains (reuses DSH routing)
- **ThwaniProofCloseService**: Manages 6-digit close codes (reuses DSH proof pattern)
- **ThwaniChatService**: Encrypted chat with phone masking
- **ThwaniRequestCommandService**: Request creation and status updates
- **ThwaniRequestQueryService**: Request queries and listings

**Adapters**:
- **ThwaniWalletAdapter**: Wallet integration with **Wallet=Ledger constraint** (ledger entries only, no bank payouts)
- **ThwaniNotificationAdapter**: Notification service integration

#### 7.5.2 Payment Policy

**No In-App Payment Collection**: Thwani follows the same policy as SND specialized services — **no in-app payment collection** (بلا تحصيل داخل التطبيق). 

- All financial transactions are handled through the WLT service with **Wallet=Ledger constraint**
- Ledger entries only; no direct bank payouts
- Payment processing follows DSH patterns but without customer-facing payment collection
- See `docs/MIGRATION_SND_TO_DSH_THWANI.md` for migration details

#### 7.5.3 DSH Category Integration

**Thwani** is integrated as a DSH category (`dsh_quick_task`):

- All Thwani requests automatically receive `dsh_category_code = 'dsh_quick_task'`
- Thwani appears in DSH category listings
- Thwani requests can be searched and filtered alongside other DSH categories
- Thwani leverages DSH infrastructure (pricing, routing, proof-of-close, wallet constraints)

#### 7.5.4 API Endpoints

**User Endpoints** (`/api/dls/thwani/requests`):

- `POST /` - Create instant help request
- `GET /` - List user requests
- `GET /:request_id` - Get request details
- `POST /:request_id/status` - Update request status
- `POST /:request_id/close` - Close request with 6-digit code
- `GET /:request_id/messages` - List chat messages
- `POST /:request_id/messages` - Send chat message

**Captain Endpoints** (`/api/dls/thwani/captain/requests`):

- `GET /` - List instant requests for captain
- `GET /:request_id` - Get request details
- `POST /:request_id/accept` - Accept instant request
- `POST /:request_id/status` - Update request status
- `POST /:request_id/close-code` - Generate close code
- `GET /:request_id/messages` - List chat messages
- `POST /:request_id/messages` - Send chat message

**Service Code**: `SRV-DSH-02` (Thwani submodule)

**Migration Reference**: See `docs/MIGRATION_SND_TO_DSH_THWANI.md` for complete migration plan and architecture details.

## 8. Unified Search Integration

### 8.1 DSH Search Adapter

The DSH service integrates with the Unified Search system via `DshSearchAdapter`:

- **Search Capabilities**:
  - Categories search (restaurants, supermarkets, fashion, etc.)
  - Stores search (when stores entity exists)
  - Products search (when products entity exists)
- **Typeahead/Suggestions**: Real-time search suggestions with relevance scoring
- **Relevance Algorithm**:
  - Exact match: +100 points
  - Starts with: +80 points
  - Contains: +50 points
  - Length similarity: +0-20 points
- **Location Filtering**: Region and city-based filtering
- **Cursor Pagination**: Efficient pagination for large result sets

### 8.2 Search Integration Points

- **Unified Search Service**: DSH participates in platform-wide unified search
- **Search Adapters**: `DshSearchAdapter` implements `BaseSearchAdapter` interface
- **Voice Search**: Ready for voice-to-text integration (Google Speech-to-Text, Azure Speech, AWS Transcribe)
- **Image Search**: Ready for image-to-tags integration (Google Vision, AWS Rekognition, Azure Computer Vision)

### 8.3 Runtime Variables & Governance

- `VAR_SEARCH_AUTOSUGGEST_ENABLED` (GLOBAL) — Enable/disable autosuggest (default: true)
- `VAR_SEARCH_AUTOSUGGEST_MIN_CHARS` (GLOBAL) — Minimum characters for autosuggest (default: 2)
- `VAR_SEARCH_VOICE_ENABLED_GLOBAL` (GLOBAL) — Enable voice search globally (default: false)
- `VAR_SEARCH_IMAGE_ENABLED_DSH` (DSH) — Enable image search for DSH (default: false)
- `VAR_SEARCH_VOICE_PROVIDER` (GLOBAL) — Voice provider (`google`/`azure`/`aws`, default: `google`)
- `VAR_SEARCH_IMAGE_PROVIDER` (GLOBAL) — Image provider (`google`/`aws`/`azure`, default: `google`)

**Governance & Privacy**:
- Enabling voice/image search requires explicit approval via the Control Plane (provider binding + privacy/security review).
- Voice search may require additional platform permissions (microphone access) and must comply with privacy policies (no raw audio stored beyond processing window).
- Image search must comply with content policies; sensitive images are filtered or flagged according to platform guidelines.

**Ranking Integration**:
- DSH relevance scores from `DshSearchAdapter` are combined with global ranking weights (`sponsored`, `freshness`, `proximity`, `text_score`) managed by the unified ranking engine.
- Final ordering of results is determined by the unified ranking engine, ensuring consistent behavior across DSH, KNZ, and other services.

## 9. Smart Engine Integration

### 9.1 Service Classification

DSH is classified as a **Primary Service** in the Smart Engine system:

- **Primary Services**: Core, high-frequency services prominently displayed
- **Characteristics**:
  - Always visible on home screen
  - Featured in service cards
  - High priority in search results
  - Full feature set enabled by default

**Performance & A11y SLOs** (for Primary Services):
- **LCP p75** ≤ 2000ms
- **INP p75** ≤ 150ms
- **CLS** ≤ 0.10
- **A11y**: WCAG AA compliance (contrast, keyboard navigation, screen reader support)

Compliance with these SLOs is enforced via platform-wide performance and accessibility guards; DSH surfaces are expected to meet or exceed these targets.

### 9.2 Category Ranking

DSH categories are ranked using the Smart Engine:

**Default Ranking Factors** (illustrative defaults from `SmartEngineService`):
- User favorites (+100 points)
- Recent usage (+50 points)
- Tags:
  - `TRENDING` +30
  - `NEW` +20
  - `SEASONAL` +15
  - `HIGH_VALUE` +25
- Location (region/city popularity)
- Featured status

**Configuration & Governance**:
- The above weights are **defaults only**; actual production weights are maintained in the central Smart Engine configuration (e.g., ranking config service) and can be adjusted by data/ML teams.
- All changes to ranking weights are subject to governance review and are audited (who changed what, when, and why).
- Category order is personalized per user based on signals (favorites, recency, engagement) combined with these weights.

### 9.3 Item Ranking

Stores, products, and listings are ranked based on:

- Relevance to search query
- User preferences (favorites, recent orders)
- Engagement metrics (views, clicks, orders)
- Tags and metadata
- Location proximity
- Sponsored status (paid placements)

**Sponsored Listings & Content Policy**:
- Sponsored items (ads) are clearly labeled and receive a configurable boost in ranking, subject to platform ad policies.
- Smart Engine filters out blocked or policy-violating content before ranking (e.g., banned categories, restricted items).
- Relative weights of relevance, sponsorship, freshness, and proximity are centrally configured and can be tuned for experimentation (A/B tests) under governance controls.

## 10. Banner Service Integration

### 10.1 DSH Banners

The DSH service supports dynamic banners via the Banner Service:

- **Banner Types**: DSH-specific banners for promotions and featured content
- **Banner Features**:
  - Region/City scoping
  - Time-based scheduling (start_date, end_date)
  - Action types (open_category, open_store, open_product)
  - Priority-based ordering
  - Tags for filtering
- **Runtime Control**: Controlled via `VAR_UI_BANNER_DSH_ENABLED`
- **Refresh Interval**: Configurable via `VAR_UI_BANNER_REFRESH_INTERVAL` (default: 300 seconds)

### 10.2 Banner Governance

**Content & Moderation**:
- All banner creatives (images, texts, links) must pass automated and human review before activation.
- Banners must comply with platform content, privacy, and brand guidelines.
- Sensitive or high-risk campaigns require additional approvals (e.g., legal/finance review).

**Security & Delivery**:
- Banner images are served via the platform CDN, protected by CSP and HSTS policies at the web layer.
- No third-party tracking pixels are allowed unless explicitly approved and documented.
- Banner click and impression tracking is implemented via first-party analytics only.

**Runtime Controls** (examples):
- `VAR_UI_BANNER_DSH_ENABLED` — Enable/disable DSH banners globally or per environment.
- `VAR_UI_BANNER_REFRESH_INTERVAL` — Controls how frequently clients refresh banner slots; values must be validated against performance budgets (LCP/INP).

### 10.3 Admin Endpoints

- `POST /api/admin/banners` - Create banner
- `GET /api/admin/banners` - List banners (with filters)
- `GET /api/admin/banners/:id` - Get banner by ID
- `PUT /api/admin/banners/:id` - Update banner
- `DELETE /api/admin/banners/:id` - Delete banner

**Filtering**: By type, status, is_active, region, city

## 11. Finance & COD via WLT

DSH integrates fully with the **WLT (Wallet & Ledger)** service for all financial operations. While COD policies and financial controls are implemented in WLT, they are applied to DSH orders.

### 11.1 COD Policies (via WLT)

**COD Coverage**: `VAR_COD_COVERAGE_RATIO` (default: PLACEHOLDER) — ratio of COD orders that can be covered by captain float
- Managed in WLT service
- Applied to DSH orders when payment method is COD
- Scoped by city/service

**Captain COD Limits**: `VAR_RIDER_COD_CAP` (default: PLACEHOLDER) — maximum COD amount a captain can carry
- Per-captain limit enforced by WLT
- Checked before order assignment
- Exposed via `GET /api/wlt/cod/limits/{captain_id}`

**COD Float Minimum**: `VAR_COD_FLOAT_MIN` (default: PLACEHOLDER) — minimum float required for COD orders
- Ensures captains have sufficient cash
- Validated before order assignment
- Tracked in WLT captain accounts

**COD Exposure Tracking**: WLT tracks current COD exposure per captain and prevents assignment if exposure + new order amount exceeds `VAR_RIDER_COD_CAP`.

### 11.2 Payment Processing

**Payment Intents**: DSH creates payment intents via `POST /api/wlt/intents` with:
- Order total (post-incentives)
- Payment method (card, COD, wallet)
- `Idempotency-Key` (required)

**Escrow Holds**: For COD orders, WLT creates escrow holds that are released upon delivery confirmation or cancelled if order is cancelled within free window.

**Settlements**: Partner and captain settlements are processed through WLT:
- Partner settlements include commission splits based on `VAR_DSH_SUB_PARTNER_PRO_COMMISSION_PCT`
- Captain settlements include delivery fee shares based on captain level (Bronze/Silver/Gold/Elite)
- All settlements require dual-sign approval in WLT

**See**: `docs/explainar/services/srv-wlt.md` for detailed WLT documentation.

## 12. Unified Search Integration

DSH integrates with the **Unified Search Service** via the `DshSearchAdapter`, providing search functionality across categories, stores, and products.

### 12.1 Search Adapter

**DshSearchAdapter** (`src/shared/adapters/search/dsh-search.adapter.ts`) implements the `BaseSearchAdapter` interface and provides:

- **Category Search**: Search across DSH categories (restaurants, supermarkets, fashion, etc.)
- **Store Search**: Search in partner stores (TODO: when stores entity exists)
- **Product Search**: Search in catalog products (TODO: when products entity exists)

### 12.2 Ranking Engine

DSH Search Adapter follows the **same unified ranking engine** and rules as KNZ and other services:

- **Relevance Scoring**: Based on name match (exact, starts with, contains), length similarity
- **Sponsored Results**: Supports sponsored/advertised results (via metadata)
- **Freshness**: Newer categories/stores rank higher
- **Proximity**: Location-based ranking when lat/lon provided
- **Text Matching**: Bilingual matching (Arabic/English)

### 12.3 Search Features

**Typeahead/Autosuggest**: 
- Enabled via `VAR_SEARCH_AUTOSUGGEST_ENABLED` (default: `true`)
- Minimum characters: `VAR_SEARCH_AUTOSUGGEST_MIN_CHARS` (default: 2)
- Returns suggestions from categories, stores, products

**Voice Search**:
- Provider: `VAR_SEARCH_VOICE_PROVIDER` (default: `google`)
- Enabled: `VAR_SEARCH_VOICE_ENABLED_GLOBAL` (default: `false`)
- Supports Google Speech-to-Text, Azure Speech Services, AWS Transcribe

**Image Search**:
- Provider: `VAR_SEARCH_IMAGE_PROVIDER` (default: `google`)
- Enabled: `VAR_SEARCH_IMAGE_ENABLED_DSH` (default: `false`)
- Uses tag extraction and visual similarity matching

### 12.4 Integration Points

- **UnifiedSearchService**: Central service orchestrating search across all services
- **DshSearchAdapter**: DSH-specific adapter registered with UnifiedSearchService
- **Search Results**: Merged and sorted by relevance score across all services
- **Cursor Pagination**: Supports cursor-based pagination for large result sets

**See**: `src/shared/services/unified-search.service.ts` and `src/shared/adapters/search/dsh-search.adapter.ts` for implementation details.

## 13. Integrations & Runtime Variables

- **Dependent services**: `WLT` (payments/settlements), `ARB` (escrow bookings), `KNZ` and `SND` for cross-service fulfillment.
- **Shared services**: `UnifiedSearchService`, `SmartEngineService`, `BannerService`, `RuntimeVariablesService`.
- **Applications**: `APP-USER`, `APP-PARTNER`, `APP-CAPTAIN`, `APP-FIELD`, dashboards (`ops`, `finance`, `support`).
- **Runtime examples**:
  - `VAR_DSH_DEFAULT_DELIVERY_MODE` — default delivery mode when partner mode not set.
  - `VAR_CHAT_RETENTION_DAYS` — chat retention period in days.
  - `VAR_DSH_CAT_RESTAURANTS_ENABLED` — Enable/disable restaurants category.
  - `VAR_DSH_CAT_QUICK_TASK_ENABLED` — Enable/disable quick tasks category (Thwani).
  - `VAR_SVC_DSH_ENABLED` — Enable/disable DSH service globally.
  - `VAR_UI_SMART_SUGGESTIONS_ENABLED` — Enable smart suggestions.
  - `VAR_UI_BANNER_DSH_ENABLED` — Enable DSH banners.
  - Runtime keys managed through the control panel and documented in `runtime/RUNTIME_VARS_CATALOG.csv`.

### 13.1 Partner Reminder Automation (T+4m)

- **Activation conditions**: DSH/Thwani orders only (not SND) with `state ∈ {NEW, PENDING_PARTNER_ACCEPT}` on channels `partner_delivery` أو `pickup`, مع عدم وجود إجراء قبول/رفض مسجل. يتم جدولة المؤقت لحظة الإسناد (`T+4` دقائق SLA).
- **Pre-send checks (at T+4m)**: atomic verification that the order is still pending, store is available, reminder not sent within the dedup window, quiet hours (if enabled) allow it, and governance guards (rate limits, allowlists, privacy masking, audit immutability) all pass.
- **Channel priority & retries**: ordered `WhatsApp → SMS → Push`. Each channel allows up to two attempts (retry backoff 30s then 90s) before falling back to the next channel. Dedup window: `VAR_NOTIF_DEDUP_WINDOW_MIN`. Per-store rate ceiling: `VAR_NOTIF_PARTNER_RATE_PER_15MIN`.
- **Runtime variables**:
  - `VAR_DLS_PARTNER_ACCEPT_SLA_MIN` (default 4 minutes) يتحكم في مؤقت التذكير الأول.
  - `VAR_NOTIF_DEDUP_WINDOW_MIN` (default 10 minutes) يمنع التذكيرات المكررة ضمن النافذة.
  - `VAR_NOTIF_CHANNEL_PRIORITY` (default `["wa","sms","push"]`) يحدد أولوية القنوات (WhatsApp ثم SMS ثم Push)؛ أي تعديل لهذا الترتيب يتطلب موافقة Step‑Up وتسجيلًا في `audit_log` نظرًا لاختلاف التكلفة والتأثير.
  - `VAR_NOTIF_WA_TEMPLATE` / `VAR_NOTIF_SMS_TEMPLATE` (default `partner_accept_reminder_v1`) يحددان قوالب الرسائل.
  - `VAR_NOTIF_ESCALATE_MIN` (default 6) يحدد توقيت التصعيد إلى فريق العمليات إذا ظل الطلب معلقًا.
  - `VAR_LINK_PARTNER_ORDER_BASE`, `VAR_DEEPLINK_PARTNER_ORDER_BASE` توفر روابط الويب والتطبيق.
- **Templates**:
  - WhatsApp template `partner_accept_reminder_v1`: “تنبيه: لديك طلب رقم {{order_id}} بانتظار الموافقة منذ {{minutes}} دقيقة. يرجى قبول أو رفض الآن لتجنّب التأخير.” Buttons open the deep link (`{{deeplink_order}}`) or web order URL (`{{web_order_url}}`).
  - SMS fallback (≤160 chars): “تنبيه بثواني: طلب #{{order_id}} بانتظار موافقتك منذ {{minutes}} د. افتح: {{short_web_url}} لقبول/رفض فورًا.”
  - All fields enforce masking; no raw customer PII is transmitted.
- **Execution sequence**:
  1. DSH schedules timer on assignment.
  2. At T+4m it assembles payload `{order_id, store_id, phone, locale, web_url, deeplink, minutes, correlation_id}` and calls Notification Service with `X-Idempotency-Key = hash(order_id|store_id|T+4m)`.
  3. Notification Service validates dedup/rate limits, sends WhatsApp via BSP, then escalates to SMS/Push on recoverable errors or non-confirmed delivery.
  4. Any inbound replies/webhook callbacks land on `/notifications/inbound` and are tied back to the order audit trail.
  5. If the partner accepts during execution, the workflow halts before sending further channels.
  6. At T+6m with no action, the order is flagged into Ops queue (DASH-OPS) with SLA badge.
- **Governance & security**: outbound calls use Idempotency-Key; provider credentials live in Vault; attempt logs are immutable (payload hash, channel, timestamps). Inbound webhooks require HMAC with ≤300s anti-replay window. Locale fallback (ar→en) is honored per store preference.
- **Edge cases**: acceptance before T+4m cancels reminders; invalid store contact escalates immediately; quiet hours defer or soften messaging; consecutive orders respect store rate limits.
- **Observability metrics**: `notif.partner.accept_reminder.sent{channel}`, `...delivered`, `...click_rate`, `...convert_accept_within_2m`, plus `notif.dedup_hits`, `notif.rate_limited`, and UI guard violations.
- **Definition of Done**: templates approved in sandbox and production, time-travel tests cover T+4/T+6, audit trail shows the full chain, buttons open partner app/web, and guards (`G-IDEMPOTENCY`, `G-WEBHOOK-HMAC≤300s`, `G-PRIVACY-EXPORT`, `G-AUDIT-IMMUTABLE`, `G-RATE-LIMIT`) validated.

## 14. Product Catalog Management (MPC & Store Listings)

- **Scope**: master product catalog (MPC) for canonical data, partner store listings for localized price/availability, pricing profiles, promotions, inventory, search/SEO, and import/export tooling.
- **Catalog layers**:
  1. _MPC_: `product`, `product_variant`, `product_media`, `product_attribute_value`, `category`, `attribute`, `taxonomy_map` hold the single source of truth (names, attributes, media, taxonomy).
  2. _Partner Store Listing_: `store_product`, `store_variant`, `inventory_ledger`, `promotion`, `bundle` extend MPC per store with price, availability, limits, bundles, and stock.
  3. _Profiles & Policies_: pricing profiles, rounding rules, sensitive-item policies, and availability schedules per city/store.
  4. _Search & SEO_: text indexes, synonyms, slugs, sitemap contributions (when published to web).
- **Data model outline**:
  - Core tables as cited above with recommended indexes (GIN/trigram on product text, BTREE on `category_id`/`store_id`/`variant_id`, partial index for `store_variant(is_available=true)`).
  - Governance tables: `audit_log` (immutable), `import_job`, `media_job` for traceability.
- **Lifecycle**:
  1. Define categories/attributes.
  2. Create MPC products/variants and upload media via signed URLs.
  3. Moderate text/media before publish.
  4. Link stores (auto/manual) to seed `store_product` & `store_variant` with local pricing and policies.
  5. Feed inventory (API/CSV/POS integrations) into `inventory_ledger` and derive availability.
  6. Apply promotions/bundles and effective price windows.
  7. Publish read models for APP-USER and expose management via DASH-PRODUCT & partner tools.
  8. Maintain catalog (archival, expiry handling, audits).
- **Management surfaces**:
  - _DASH-PRODUCT_: categories, attributes, products/variants, media moderation, taxonomy mapping, SEO settings, bulk import/export, moderation queue.
  - _Partner surfaces_: price/toggle availability, fast stock uploads, local promotions within policy bounds.
- **API snapshots**:
  - Catalog admin routes (`GET/PATCH /catalog/categories`, `/catalog/attributes`, `/catalog/products`, `/catalog/taxonomy`, `/catalog/bulk/...`).
  - Partner catalog routes (`GET /partner/stores/:store_id/menus`, `PUT .../pricing`, `POST .../inventory/bulk`).
  - Client consumption reads from `store_variant` filtered by availability with cursor pagination/sorting.
- **Pricing & inventory operations**:
  - Pricing fields `price_yer`, `sale_price_yer`, effective windows, rounding enforcement, per-store pricing files, guardrails on discounts.
  - Inventory supports sources (manual, CSV, API, POS), `on_hand/reserved`, safety stock, backorder options, dark-store windows.
- **Media pipeline**: upload intent → signed URL → storage, multiple renditions + LQIP, automated validation, moderation status, signed delivery URLs.
- **Search/SEO**: bilingual synonyms, slug management, category mapping for partner imports, ability to exclude categories from indexing.
- **Integrations**: CSV/ZIP templates with error reports, API webhooks (HMAC + ≤300s anti-replay), SFTP nightly jobs, field app capture.
- **Substitutions & sensitive goods**: variant substitution lists with priority, picking confirmation rules, RBAC policies for restricted items.
- **Performance**: cached read models, denormalised views, avoidance of N+1, cursor pagination, <150ms p75 target for catalog queries.
- **Acceptance gates (DoD)**: no product published without valid category + hero image + variant; CSV imports generate error reports; audit trail for every change; 1:1 trace between admin screens and `operation_id`; search performance targets met; policy OPA guards enforce classification/image/price constraints.
- **Runtime levers**: see `runtime/RUNTIME_VARS_CATALOG.csv` entries (`VAR_MPC_PRICE_ROUNDING_MODE`, `VAR_DSH_CATALOG_IMPORT_MAX_ROWS`, `VAR_DSH_CATALOG_MODERATION_REQUIRED`, etc.) for operations toggled via control panel.

## 15. Incentives & Loyalty Stack

- **Scope**: subscriptions (user/partner), captain levels, automatic discounts, coupons/promos, and rewards/points redemption are now modeled via `registry/dsh_incentives.json` and enforced inside the ordering flow through the new `DshIncentivesService`.
- **Source of truth**: `dsh_incentives.json` هو المستودع الرسمي لتعريف الخطط والخصومات والكوبونات، وأي تعديل عليه يتم حصريًا عبر الـControl Plane مع حوكمة واضحة (Step-Up + audit trail).
- **Guards & invariants**:
  - جميع تعديلات الأسعار والحوافز تلتزم بحارس `G-LEDGER-INVARIANTS` عبر WLT؛ كل خصم أو استرداد ينتج عنه قيد Ledger مستقل.
  - جميع طلبات تطبيق الحوافز تستخدم Idempotency-Key وتُسجَّل في سجلات التسعير (`pricing_guardrail_log`) عند حدوث أي guardrail hit (مثل تجاوز الخصم الأقصى أو كسر الحد الأدنى لصافي الإجمالي).

### 15.1 Subscription Plans

#### User Plans

| Plan ID | Name (AR) | Billing | Price | Status | Key Features |
|---------|-----------|---------|-------|--------|--------------|
| `sub_user_pro_monthly` | بثواني برو - شهري | Monthly | 0 YER | ✅ Active | 2 free deliveries/cycle, 30% delivery fee discount, priority routing, 1.5x rewards multiplier |
| `sub_user_family_yearly` | بثواني فاميلي - سنوي | Yearly | 0 YER | ⏸️ Disabled | 12 free deliveries/cycle, 25% delivery fee discount, family sharing (max 5 members), 2x rewards multiplier |

**Runtime Variables**:
- `VAR_DSH_SUB_USER_PRO_ENABLED` (default: `true`)
- `VAR_DSH_SUB_USER_PRO_MAX_FREE_ORDERS` (default: 2)
- `VAR_DSH_SUB_USER_PRO_PCT_DISCOUNT` (default: 30%)
- `VAR_DSH_SUB_USER_FAMILY_ENABLED` (default: `false`)
- `VAR_DSH_SUB_USER_FAMILY_MAX_MEMBERS` (default: 5)

**Governance & Constraints**:
- اشتراك واحد نشط لكل حساب مستخدم؛ لا يمكن تفعيل أكثر من خطة اشتراك في نفس الوقت لنفس الحساب.
- أي تعديل في خصم الاشتراك أو حصص التوصيل المجانية يتطلب موافقة Step-Up وتسجيل في `audit_log` مع بيان السبب.

#### Partner Plans

| Plan ID | Name (AR) | Commission | Status | Key Features |
|---------|-----------|------------|--------|--------------|
| `sub_partner_pro` | شريك مميز - Partner Pro | 8% (vs 12% default) | ✅ Active | Reduced commission, 20% ranking boost, featured badge, marketing tools access |

**Runtime Variables**:
- `VAR_DSH_SUB_PARTNER_PRO_ENABLED` (default: `true`)
- `VAR_DSH_SUB_PARTNER_PRO_COMMISSION_PCT` (default: 8%)

**Governance & Constraints**:
- نسب العمولة النهائية لكل فئة/متجر تُحتسب من خلال مزيج من الإعدادات العامة (`VAR_DSH_SUB_PARTNER_PRO_COMMISSION_PCT`) وتعريفات الحوافز في `dsh_incentives.json`، وتحتاج موافقة مالية قبل التغيير.
- تأثير Plan Pro على ترتيب الشريك (ranking boost) يدار عبر محرك الذكاء (Smart Engine) وتُضبط أوزانه مركزيًا، مع مراقبة أثره على الإيرادات.

#### Captain Levels

| Level | Share % | Min Orders/Month | Min Rating | Monthly Bonus | Priority Score |
|-------|---------|------------------|-----------|---------------|----------------|
| Bronze | 70% | 0 | 3.5 | 0 YER | 1 |
| Silver | 75% | 50 | 4.0 | 0 YER | 2 |
| Gold | 80% | 100 | 4.5 | 0 YER | 3 |
| Elite | 82% | 200 | 4.8 | 0 YER | 4 |

**Runtime Variables**:
- `VAR_DSH_CAPTAIN_BRONZE_SHARE_PCT` (default: 70%)
- `VAR_DSH_CAPTAIN_SILVER_SHARE_PCT` (default: 75%)
- `VAR_DSH_CAPTAIN_GOLD_SHARE_PCT` (default: 80%)
- `VAR_DSH_CAPTAIN_ELITE_SHARE_PCT` (default: 82%)

### 15.2 Discounts & Coupons

- **Automatic Discounts**:
  - Weekend Supermarket: `VAR_DSH_DISC_SUPERMARKET_WEEKEND_ENABLED` (default: `true`), `VAR_DSH_DISC_SUPERMARKET_WEEKEND_PCT` (default: 15%)
  - Large Basket: `VAR_DSH_DISC_LARGE_BASKET_ENABLED` (default: `true`), `VAR_DSH_DISC_LARGE_BASKET_MIN_TOTAL` (default: 30,000 YER)
  - Funding splits (e.g., 70% platform / 30% partner) تُعرَّف لكل حملة في `dsh_incentives.json` وتُحوَّل إلى خطوط Ledger مستقلة (funding lines) لكل طرف.

- **Coupons**:
  - `VAR_DSH_COUPONS_ENABLED` (default: `false`) — master toggle
  - `WELCOME10`: `VAR_DSH_COUPON_WELCOME10_MAX_DISCOUNT_YER` (default: 2,000 YER)
  - `FREEDLV_SM`: `VAR_DSH_COUPON_FREEDLV_SM_MAX_DISCOUNT_YER` (default: 1,500 YER)

**Governance & Constraints**:
- إجمالي الخصومات (اشتراك + خصومات تلقائية + كوبونات + نقاط) يخضع لحراسة `VAR_DSH_MIN_NET_TOTAL_YER` و`VAR_DSH_MAX_TOTAL_DISCOUNT_PCT` لمنع الوصول إلى صافي إجمالي سلبي أو غير منطقي.
- إنشاء كوبون جديد أو تعديل خصائصه يتم عبر الـControl Plane: طلب → مراجعة مالية/تجارية → موافقة Step-Up مزدوجة → تحديث `dsh_incentives.json`، مع تسجيل السجل الكامل في `coupon_audit_log`.

### 15.3 Rewards Program

- **Earning**: `VAR_DSH_REWARDS_POINTS_PER_1000_YER` (default: 1 point per 1,000 YER)
- **Multipliers**: User Pro (1.5x), Weekend Supermarket (2x)
- **Redemption**: `VAR_DSH_REWARDS_POINTS_PER_1000YER_DISCOUNT` (default: 100 points = 1,000 YER discount)
- **Limits**: `VAR_DSH_REWARDS_MAX_DISCOUNT_PCT_PER_ORDER` (default: 50%)
- **Expiry**: `VAR_DSH_REWARDS_EXPIRY_DAYS` (default: 365 days)

**Note**: All amounts and percentages in `registry/dsh_incentives.json` are placeholders and should be adjusted per city/region via runtime variables.

**Governance & Constraints**:
- كسب النقاط يتم فقط بعد إكمال الطلب (`status=completed`)؛ الاسترداد يُلغى تلقائيًا عند عمليات الاسترداد/الإلغاء (revocation on refund).
- عمليات الاسترداد الكبيرة أو الجماعية (mass redeem) تتطلب موافقة Step-Up، وتُسجَّل في `rewards_audit_log` مع ربطها بقيد Ledger لكل عملية.

- **Profiles**:
  - _User plans_ (`sub_user_pro_monthly`, `sub_user_family_yearly`) define delivery-fee discounts, free-delivery quotas, support priority, and rewards multipliers.
  - _Partner plans_ (`sub_partner_pro`) tune commission, ranking boosts, badges, and marketing tooling exposure.
  - _Captain levels_ (Bronze → Elite) gate revenue share, priority score, and performance thresholds.
- **Discount surfaces**:
  - _Automatic rules_ (e.g., weekend supermarket fee reduction, large basket rebate) are scoped by city/category/day/time, have explicit funding splits, and produce ledger-ready discount lines.
  - _Coupons / promo codes_ (`WELCOME10`, `FREEDLV_SM`) carry eligibility policies (user segment, geography, partner allowlists), stacking constraints, usage limits, and caps.
  - _Stacking order_: base price → subscription perks → automatic discounts → rewards redemption → coupon, with guardrails (`min_net_total_yer`, `max_total_discount_pct`, prevent negative totals).
- **Rewards**:
  - Base earning ratio `VAR_DSH_REWARDS_POINTS_PER_1000_YER` plus plan/category multipliers; redemption converts 100 pts → 1,000 YER, applies to delivery first, enforces per-order % caps and min basket totals.
  - Expiry (`VAR_DSH_REWARDS_EXPIRY_DAYS`), anti-fraud (earn only after `status=completed`, revoke on refund, step-up on mass redeem) captured for governance.
- **Runtime levers**: every subscription/discount/coupon/reward artifact maps to VAR\_\* keys recorded in `runtime/RUNTIME_VARS_CATALOG.csv`, enabling control-plane toggles (e.g., `VAR_DSH_COUPONS_ENABLED`, `VAR_DSH_DISC_SUPERMARKET_WEEKEND_PCT`, `VAR_DSH_REWARDS_MAX_DISCOUNT_PCT_PER_ORDER`).
- **Execution**:
  - `DshOrdersService` now calls the incentives engine before persisting orders, storing adjustment line items, coupon/subscription metadata, guardrail hits, and points redeemed in `order.pricing`.
  - Wallet authorizations use the post-incentive total, ensuring ledger parity with invoice breakdown (basket, delivery, subscription discount, auto discount, coupon, rewards, guardrail rollbacks).  
    - كل نوع حافز ينتج عنه خط Ledger مستقل (line item) مع حقل `funding_source` (منصة/شريك/طرف ثالث) لتسهيل التسويات ومراقبة G‑LEDGER‑INVARIANTS.

### 15.4 Stacking Policy & Captain Order Limits

**Order Stacking**: Captains can carry multiple orders simultaneously up to a maximum limit:
- `VAR_DSH_STACKING_MAX` (default: 2 orders) — maximum concurrent orders per captain
- Enforced in `DshCaptainsService` when assigning orders
- Guards prevent assignment if captain already has `VAR_DSH_STACKING_MAX` active orders

**Stacking Impact**: 
- Improves captain efficiency and earnings
- Requires careful routing optimization
- May affect delivery ETAs for stacked orders

**Pricing Timeout**: `VAR_DSH_PRICING_TIMEOUT_MS` (default: 30,000ms = 30s) — maximum time allowed for pricing calculation before fallback. Used in pricing service calls to prevent long delays.

## 16. Database Migrations & Seeders

### 16.1 Migrations

The DSH service includes database migrations for core entities:

#### Migration: `dsh_categories` Table

- **File**: `migrations/Migration20250201000008_CreateDshCategoriesTable.ts`
- **Purpose**: Creates table for DSH internal categories (restaurants, supermarkets, quick tasks, etc.)
- **Governance**: This migration is idempotent and should be executed only via the CI/CD deployment pipeline, with its execution recorded under guard `G-DB-MIGRATIONS-IDEMPOTENT`.
- **Key Fields**:
  - `code` (unique): Category code (e.g., `dsh_restaurants`, `dsh_quick_task`)
  - `name_ar` / `name_en`: Localized names
  - `description_ar` / `description_en`: Localized descriptions
  - `status`: Category status (`active`, `inactive`, `archived`)
  - `sort_order`: Display ordering
  - `is_featured`: Featured category flag
  - `is_active`: Active status flag
  - `tags`: JSONB array for tags (NEARBY, NEW, TRENDING, SEASONAL, etc.)
  - `available_regions` / `available_cities`: JSONB arrays for regional availability
  - `var_enabled`: Runtime variable name for enable/disable control (e.g., `VAR_DSH_CAT_RESTAURANTS_ENABLED`)
  - `icon_url` / `image_url`: Media URLs
  - `metadata`: JSONB for additional metadata
- **Indexes**:
  - Unique index on `code`
  - Composite index on `status, sort_order`
  - Index on `is_featured`
  - GIN indexes on `tags`, `available_regions`, `available_cities`

#### Migration: `thwani_requests.dsh_category_code`

- **File**: `migrations/Migration20250201000009_AddDshCategoryCodeToThwaniRequests.ts`
- **Purpose**: Links Thwani requests to DSH category `dsh_quick_task`
  - Part of the migration plan `MIGRATION_SND_TO_DSH_THWANI.md`; should be rolled out together with Thwani activation and recorded in deployment logs.
- **Changes**:
  - Adds `dsh_category_code` column to `thwani_requests` table
  - Sets default value `dsh_quick_task` for existing records
  - Creates index on `dsh_category_code` for query performance

### 14.2 Seeders

#### Seeder: DSH Categories

- **File**: `migrations/seeders/SeedDshCategories.ts`
- **Purpose**: Seeds default DSH categories for initial setup
- **Categories Seeded**:
  1. `dsh_restaurants` (مطاعم) - Restaurants and cafes
  2. `dsh_supermarkets` (سوبرماركت / بقالات) - Supermarkets and groceries
  3. `dsh_fruits_veggies` (خضار وفواكه) - Fresh fruits and vegetables
  4. `dsh_fashion` (أناقتي) - Fashion and style
  5. `dsh_sweets_cafes` (حلا) - Sweets and cafes
  6. `dsh_global_stores` (متاجر عالمية) - Global stores and websites
  7. `dsh_quick_task` (طلبات فورية / مهام سريعة) - Instant requests / Quick tasks (Thwani)
- **Behavior**: Idempotent — only creates categories that don't already exist (checks by `code`)
- **Usage**:

  ```bash
  # Via npm script
  npm run seed:dsh-categories

  # Or via Node.js directly
  node -e "require('./dist/migrations/seeders/SeedDshCategories').seedDshCategories(em).then(() => process.exit(0))"
  ```

### 14.3 Migration Execution

**To run migrations:**

```bash
# Run all pending migrations
npm run migration:up

# Or via MikroORM CLI
npx mikro-orm migration:up
```

**To run seeder:**

```bash
# After migrations are complete
npm run seed:dsh-categories
```

**Note**: See `docs/MIGRATION_DEPLOYMENT.md` for detailed deployment instructions, including SQL fallback options if MikroORM CLI encounters entity discovery issues.

## 17. OpenAPI & Contract Compliance

### 17.1 DSH OpenAPI Specification

**Service OpenAPI**: `oas/services/dsh/openapi.yaml`
- Generated from `data/dsh/DSH_routes_complete.csv` via `scripts/generate_dsh_openapi.py`
- Includes all DSH endpoints, schemas, and guard annotations
- Validated via Spectral and openapi-diff in CI/CD

**Pipeline**: See `scripts/DSH_OPENAPI_PIPELINE.md` for generation and validation workflow.

### 17.2 Master OpenAPI Integration

**Master Contract**: `oas/master/Master_OpenAPI.yaml`
- DSH OpenAPI is automatically merged into Master OpenAPI during build
- Build command: `npm run build:openapi` or `node scripts/build-master-openapi.js`
- **Final Approval**: All guard checks must pass on **Master OpenAPI**, not just per-service spec

**Benefits**:
- Cross-service consistency validation
- No path conflicts across services
- Unified tag management
- Consistent error schemas

**See**: `scripts/build-master-openapi.js` for master contract build details and `scripts/DSH_OPENAPI_PIPELINE.md` for integration workflow.

### 17.3 Parity & Trace Compliance

**Parity Metrics** (from `dist/dsh/PARITY.csv`):
- **Parity Target**: 1.0 (all backend operations must have mapped FE screens)
- **Current Status**: ✅ All backend operations traced to frontend screens
- **Orphan BE**: 0 (no backend-only endpoints)
- **Orphan FE**: 0 (no frontend screens without matching operations)

**Trace Metrics** (from `traces/TRACE_TABLE.csv`):
- **Trace Target**: 1.0 (1:1 traceability between screens and operations)
- **Current Status**: ✅ 100% traced (93/93 screens)
- **Coverage**: All DSH-related screens have `trace_link_ok=TRUE`

**Guard Status** (from `dist/dsh/DSH_GUARDS_REPORT.md`):
- All guards must show `PASS` or `✅` status
- Enforced via `scripts/enforce_dsh_hard_gates.py` in CI/CD

**Reports**:
- `dist/dsh/PARITY.csv` — Backend/Frontend parity mapping
- `traces/TRACE_TABLE.csv` — Complete trace table (screen_id → operation_id)
- `dist/dsh/DSH_GUARDS_REPORT.md` — Guard status report
- `dashboards/guards/hard_gates.yml` — Guard thresholds and enforcement rules

## 18. References & Review

- **Sources**: `oas/services/dsh/openapi.yaml`, `apps/**/SCREENS_CATALOG.csv`, `dashboards/**/SCREENS_CATALOG.csv`, `registry/SSOT_INDEX.json`, `runtime/RUNTIME_VARS_CATALOG.csv`.
- **Database**: DSH entities and migrations in `services/srv-dsh/src/infrastructure/entities/` and `migrations/`.
- **Code Structure**: Controllers in `services/srv-dsh/src/interfaces/controllers/`, Services in `services/srv-dsh/src/application/services/`, Guards in `src/core/guards/`.
- **Thwani Submodule**: `services/srv-dsh/src/application/thwani/` (SRV-DSH-02)
- **Migration Plan**: `docs/MIGRATION_SND_TO_DSH_THWANI.md`
- **Last Updated**: 2025-02-15

**Source SHA256**: `5f038d7e861808cc12f103eadeb02db539f069b1d22664757316fdf675ba54b6`

