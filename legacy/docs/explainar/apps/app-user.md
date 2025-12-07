# APP-USER - User Mobile Application

## 1. Overview

The **APP-USER** is the primary customer-facing mobile application for the BThwani platform. It provides access to all platform services including DSH (Delivery & Shopping), KNZ (Marketplace), AMN (Safe Taxi), KWD (Jobs Platform), SND (On-demand Services), MRF (Lost & Found), ESF (Blood Donation), ARB (Escrow & Bookings), and WLT (Wallet & Ledger) for payments. The application features a comprehensive navigation system with bottom tab bar, service discovery, order management, wallet integration, and full support for all platform services.

## 2. Core Journeys

### 2.1 DSH (Delivery & Shopping) Journey

#### 2.1.1 Browse & Discovery

1. User opens app and lands on home screen (`APP_USER_HOME`) showing service cards and quick access.
2. User browses DSH categories (restaurants, supermarkets, fruits & veggies, fashion, sweets, global stores, quick tasks).
3. User views partner stores and policies via `GET /api/dls/partners/{partner_id}/policies`.
4. User checks partner coverage zones via `GET /api/dls/partners/{partner_id}/zones`.
5. User views available Dark-Store slots via `GET /api/dls/slots` (`APP_USER_DSH_SLOTS`).

#### 2.1.2 Quote & Checkout

1. User requests initial quote via `POST /api/dls/quotes` (`APP_USER_DSH_QUOTES`) for Dark-Store slots.
2. User selects slot and proceeds to checkout (`APP_USER_DSH_CHECKOUT`).
3. User creates order via `POST /api/dls/orders` with `Idempotency-Key` and payment selection.
4. User selects Dark-Store slot via `APP_USER_DSH_CHECKOUT_SLOT` (`PATCH /api/dls/orders/{order_id}`) after order creation.
5. User initiates payment via `POST /api/wlt/intents` (`APP_USER_WLT_PAYMENT_INTENT`).
6. User polls payment status via `GET /api/wlt/intents/{intent_id}` (`APP_USER_WLT_PAYMENT_STATUS`).
7. User confirms payment via `POST /api/wlt/intents/{intent_id}/confirm` (`APP_USER_WLT_PAYMENT_CONFIRM`) if requires_action.

#### 2.1.3 Order Management

1. User views orders list via `GET /api/dls/orders` (`APP_USER_DSH_ORDERS`) with pagination.
2. User views order details via `GET /api/dls/orders/{order_id}` (`APP_USER_DSH_ORDER_DETAILS`).
3. User tracks order in real-time via `GET /api/dls/orders/{order_id}/tracking` (`APP_USER_DSH_ORDER_TRACKING`).
4. User views order timeline via `GET /api/dls/orders/{order_id}/timeline` (`APP_USER_DSH_ORDER_TIMELINE`).
5. User checks ETA via `GET /api/dls/orders/{order_id}/eta` (`APP_USER_DSH_ORDER_ETA`).
6. User updates order via `PATCH /api/dls/orders/{order_id}` (`APP_USER_DSH_ORDER_UPDATE`) within permitted window.
7. User cancels order via `POST /api/dls/orders/{order_id}/cancel` (`APP_USER_DSH_ORDER_CANCEL`) with reason from `GET /api/dls/cancel-reasons` (`APP_USER_DSH_CANCEL_REASONS`).
8. User reorders via `POST /api/dls/orders/{order_id}/reorder` (`APP_USER_DSH_REORDER`) to create new order from previous.

#### 2.1.4 Communication & Notes

1. User views chat messages via `GET /api/dls/orders/{order_id}/chat/messages` (`APP_USER_DSH_ORDER_CHAT`).
2. User sends chat message via `POST /api/dls/orders/{order_id}/chat/messages` (`APP_USER_DSH_ORDER_CHAT_SEND`) with `Idempotency-Key`.
3. User acknowledges read status via `POST /api/dls/orders/{order_id}/chat/read-ack` (`APP_USER_DSH_CHAT_READ_ACK`).
4. User views order notes via `GET /api/dls/orders/{order_id}/notes` (`APP_USER_DSH_ORDER_NOTES`).
5. User creates order note via `POST /api/dls/orders/{order_id}/notes` (`APP_USER_DSH_ORDER_NOTES_CREATE`).

#### 2.1.5 Delivery & Completion

1. User verifies delivery via PoD (`APP_USER_DSH_ORDER_POD`) using `POST /api/dls/orders/{order_id}/pod/verify` for platform delivery channel.
2. User completes pickup via `APP_USER_DSH_PICKUP_CLOSE` using `POST /api/dls/orders/{order_id}/pickup/close` with 6-digit code for pickup channel.
3. User provides feedback via `POST /api/dls/orders/{order_id}/feedback` (`APP_USER_DSH_ORDER_FEEDBACK`) rating store/captain.
4. User views receipt via `GET /api/dls/orders/{order_id}/receipt` (`APP_USER_DSH_ORDER_RECEIPT`).

### 2.2 AMN (Safe Taxi) Journey

1. User requests quote via `POST /api/amn/quotes` with pickup and dropoff locations.
2. User creates trip via `POST /api/amn/trips` with quote acceptance.
3. User tracks trip via `GET /api/amn/trips/:trip_id`.
4. User views rides list via `GET /api/amn/rides` (`APP_USER_AMN_RIDES`).
5. User completes trip and processes payment via WLT integration.

### 2.3 ARB (Escrow & Bookings) Journey

1. User browses offers via `GET /api/arb/offers`.
2. User creates booking via `POST /api/arb/bookings` with deposit hold.
3. User views bookings list via `GET /api/arb/bookings` (`APP_USER_ARB_BOOKINGS`).
4. User manages booking and communicates via encrypted chat.
5. User tracks escrow status and receives refunds based on policies.

### 2.4 KWD (Jobs Platform) Journey

1. User searches job listings via `GET /api/kawader/search` (`APP_USER_KWD_SEARCH`).
2. User views listing details via `GET /api/kawader/{id}` (`APP_USER_KWD_DETAILS`).
3. User creates job listing via `POST /api/kawader` (`APP_USER_KWD_CREATE`) with `Idempotency-Key`.
4. User reports abuse via `POST /api/kawader/{id}/report` (`APP_USER_KWD_REPORT`).

### 2.5 MRF (Lost & Found) Journey

1. User creates report via `POST /api/mrf/reports` (`APP_USER_MRF_REPORT_CREATE`) with `Idempotency-Key`.
2. User views reports list via `GET /api/mrf/reports` (`APP_USER_MRF_REPORTS_LIST`).
3. User views report details via `GET /api/mrf/reports/{id}` (`APP_USER_MRF_REPORT_DETAILS`).
4. User views matches via `GET /api/mrf/reports/{id}/matches` (`APP_USER_MRF_MATCHES_LIST`).
5. User views match details via `GET /api/mrf/matches/{id}` (`APP_USER_MRF_MATCH_DETAILS`).
6. User creates claim via `POST /api/mrf/matches/{id}/claims` (`APP_USER_MRF_CLAIM_CREATE`).
7. User communicates via encrypted chat (`APP_USER_MRF_CHAT`).

### 2.6 ESF (Blood Donation) Journey

1. User creates blood request via `POST /api/esf/requests` (`APP_USER_ESF_REQUEST`) with `Idempotency-Key`.
2. User views matches via `GET /api/esf/matches/inbox` (`APP_USER_ESF_MATCHES`).
3. User communicates with donors via encrypted chat (`APP_USER_ESF_CHAT`).
4. User sets donor availability via `PATCH /api/esf/me/availability` (`APP_USER_ESF_AVAILABILITY`).

### 2.7 SND (On-demand Services) Journey

1. User creates service request via `POST /api/snd/requests` (`APP_USER_SND_REQUEST`) with `Idempotency-Key`.
2. User tracks request status via `GET /api/snd/requests/{id}` (`APP_USER_SND_TRACKING`).

### 2.8 KNZ (Marketplace) Journey

1. User browses listings via `GET /api/knz/listings` (`APP_USER_KNZ_HOME`).
2. User views categories via `GET /api/knz/categories` (`APP_USER_KNZ_CATEGORIES`).
3. User searches listings via `GET /api/knz/listings/search` (`APP_USER_KNZ_SEARCH`).
4. User views listing details via `GET /api/knz/listings/{listing_id}` (`APP_USER_KNZ_LISTING_DETAILS`).
5. User creates order via `POST /api/knz/orders` (`APP_USER_KNZ_CREATE_ORDER`) with `Idempotency-Key`.
6. User views orders via `GET /api/knz/orders` (`APP_USER_KNZ_ORDERS`).
7. User communicates via encrypted chat (`APP_USER_KNZ_CHAT_THREAD`).
8. User manages favorites via `GET /api/knz/favorites` (`APP_USER_KNZ_FAVORITES`).
9. User reports abuse via `POST /api/knz/listings/{listing_id}/report` (`APP_USER_KNZ_REPORT_ABUSE`).
10. **Seller flows**: Create listing (`APP_USER_KNZ_CREATE_LISTING`), My listings (`APP_USER_KNZ_MY_LISTINGS`), Edit listing (`APP_USER_KNZ_EDIT_LISTING`), Seller orders (`APP_USER_KNZ_SELLER_ORDERS`), Seller messages (`APP_USER_KNZ_SELLER_MESSAGES`).

### 2.9 Authentication & Profile Journey

1. User logs in via `POST /api/user/auth/login` (`APP_USER_AUTH_LOGIN`) with phone number.
2. User verifies OTP via `POST /api/user/auth/verify` (`APP_USER_AUTH_VERIFY`).
3. User views profile via `GET /api/user/auth/me` (`APP_USER_AUTH_PROFILE`).
4. User refreshes token via `POST /api/user/auth/refresh` (`APP_USER_AUTH_REFRESH`).
5. User manages profile via `GET/PATCH /api/user/profile` (`APP_USER_PROFILE`).
6. User manages settings via `GET/PATCH /api/user/settings` (`APP_USER_SETTINGS`).
7. User manages addresses via `/api/user/addresses` (`APP_USER_ADDRESSES`).
8. User accesses support via `/api/support` (`APP_USER_SUPPORT`).

### 2.10 Notifications Journey

1. User views notifications center via `GET /api/notifications` (`APP_USER_NOTIFICATIONS_CENTER`).
2. User views notification details via `GET /api/notifications/{id}` (`APP_USER_NOTIFICATION_DETAILS`).
3. User manages notification settings via `GET/PATCH /api/notifications/settings` (`APP_USER_NOTIFICATION_SETTINGS`).

## 3. Guards & Policies

- **Idempotency-Key** enforced on all state-changing calls (orders, bookings, trips, requests).
- **Step-Up** required for sensitive operations (payment confirmations, bank updates).
- **Privacy**: All chat payloads encrypted (AES-GCM); phone numbers masked; no raw PII in logs.
- **Webhooks**: All inbound endpoints enforce HMAC signatures with â‰¤300s replay window.
- **Payment**: All payments flow through WLT service with proper ledger entries.

## 4. Screens / APIs / Interfaces

### 4.1 Complete Screen Catalog

#### 4.1.1 Global Screens

| Screen ID       | Service | Description      | Endpoint |
| --------------- | ------- | ---------------- | -------- |
| `APP_USER_HOME` | GLOBAL  | Main home screen | `/api/user/home`  |

#### 4.1.2 DSH (Delivery & Shopping) Screens

| Screen ID                         | Service | Description                    | Endpoint                                   |
| --------------------------------- | ------- | ------------------------------ | ------------------------------------------ |
| `APP_USER_DSH_CHECKOUT`           | DSH     | Checkout flow                  | `/api/dls/orders`                          |
| `APP_USER_DSH_CHECKOUT_SLOT`      | DSH     | Dark-Store slot selection      | `/api/dls/orders/{order_id}`               |
| `APP_USER_DSH_QUOTES`             | DSH     | Initial pricing quote          | `/api/dls/quotes`                          |
| `APP_USER_DSH_ORDERS`             | DSH     | Orders list with pagination    | `/api/dls/orders`                          |
| `APP_USER_DSH_ORDER_DETAILS`      | DSH     | Order details and tracking     | `/api/dls/orders/{order_id}`               |
| `APP_USER_DSH_ORDER_CANCEL`       | DSH     | Order cancellation             | `/api/dls/orders/{order_id}/cancel`        |
| `APP_USER_DSH_ORDER_TRACKING`     | DSH     | Real-time order tracking       | `/api/dls/orders/{order_id}/tracking`      |
| `APP_USER_DSH_ORDER_RECEIPT`      | DSH     | Order receipt/invoice          | `/api/dls/orders/{order_id}/receipt`       |
| `APP_USER_DSH_ORDER_FEEDBACK`     | DSH     | Order feedback and rating      | `/api/dls/orders/{order_id}/feedback`      |
| `APP_USER_DSH_ORDER_CHAT`         | DSH     | Encrypted chat messages        | `/api/dls/orders/{order_id}/chat/messages` |
| `APP_USER_DSH_CHAT_READ_ACK`      | DSH     | Chat read acknowledgment       | `/api/dls/orders/{order_id}/chat/read-ack` |
| `APP_USER_DSH_ORDER_CHAT_SEND`    | DSH     | Send chat message              | `/api/dls/orders/{order_id}/chat/messages` |
| `APP_USER_DSH_ORDER_POD`          | DSH     | Proof-of-delivery verification | `/api/dls/orders/{order_id}/pod/verify`    |
| `APP_USER_DSH_PICKUP_CLOSE`       | DSH     | Pickup close with 6-digit code | `/api/dls/orders/{order_id}/pickup/close`  |
| `APP_USER_DSH_ORDER_TIMELINE`     | DSH     | Order timeline/events          | `/api/dls/orders/{order_id}/timeline`      |
| `APP_USER_DSH_ORDER_ETA`          | DSH     | Estimated time of arrival      | `/api/dls/orders/{order_id}/eta`           |
| `APP_USER_DSH_CANCEL_REASONS`     | DSH     | Cancel reasons list            | `/api/dls/cancel-reasons`                  |
| `APP_USER_DSH_REORDER`            | DSH     | Reorder from previous order    | `/api/dls/orders/{order_id}/reorder`       |
| `APP_USER_DSH_SLOTS`              | DSH     | Available Dark-Store slots     | `/api/dls/slots`                           |
| `APP_USER_DSH_PARTNER_POLICIES`   | DSH     | Partner store policies         | `/api/dls/partners/{partner_id}/policies`  |
| `APP_USER_DSH_PARTNER_ZONES`      | DSH     | Partner coverage zones         | `/api/dls/partners/{partner_id}/zones`     |
| `APP_USER_DSH_ORDER_NOTES`        | DSH     | Order notes view               | `/api/dls/orders/{order_id}/notes`         |
| `APP_USER_DSH_ORDER_NOTES_CREATE` | DSH     | Create order note              | `/api/dls/orders/{order_id}/notes`         |
| `APP_USER_DSH_ORDER_UPDATE`       | DSH     | Update order details           | `/api/dls/orders/{order_id}`               |

#### 4.1.3 WLT (Wallet & Ledger) Screens

| Screen ID                      | Service | Description             | Endpoint                               |
| ------------------------------ | ------- | ----------------------- | -------------------------------------- |
| `APP_USER_WLT_PAYMENT_INTENT`  | WLT     | Payment intent creation | `/api/wlt/intents`                     |
| `APP_USER_WLT_PAYMENT_STATUS`  | WLT     | Payment status polling  | `/api/wlt/intents/{intent_id}`         |
| `APP_USER_WLT_PAYMENT_CONFIRM` | WLT     | Payment confirmation    | `/api/wlt/intents/{intent_id}/confirm` |
| `APP_USER_WLT_WALLET`          | WLT     | Wallet and payments     | `/api/wlt/wallet`                      |
| `APP_USER_WLT_BALANCE`         | WLT     | Wallet balance           | `/api/wlt/wallet/balance`              |
| `APP_USER_WLT_TRANSACTIONS`    | WLT     | Transaction history      | `/api/wlt/wallet/transactions`         |
| `APP_USER_WLT_PAYMENT_METHODS` | WLT     | Payment methods          | `/api/wlt/wallet/payment-methods`      |

#### 4.1.4 AMN (Safe Taxi) Screens

| Screen ID            | Service | Description     | Endpoint         |
| -------------------- | ------- | --------------- | ---------------- |
| `APP_USER_AMN_RIDES` | AMN     | Safe taxi rides | `/api/amn/rides` |

#### 4.1.5 ARB (Escrow & Bookings) Screens

| Screen ID                  | Service | Description              | Endpoint                            |
| -------------------------- | ------- | ------------------------ | ----------------------------------- |
| `APP_USER_ARB_OFFERS`      | ARB     | Browse and search offers | `/api/arb/offers`                   |
| `APP_USER_ARB_BOOKINGS`    | ARB     | Escrow bookings          | `/api/arb/bookings`                 |
| `APP_USER_ARB_BOOKING_DETAILS` | ARB  | Booking details          | `/api/arb/bookings/{id}`            |
| `APP_USER_ARB_CHAT`        | ARB     | Encrypted chat           | `/api/arb/bookings/{id}/chat/messages` |
| `APP_USER_ARB_ESCROW_STATUS` | ARB   | Escrow status            | `/api/arb/bookings/{id}/escrow`     |

#### 4.1.6 AMN (Safe Taxi) Screens

| Screen ID                  | Service | Description              | Endpoint                            |
| -------------------------- | ------- | ------------------------ | ----------------------------------- |
| `APP_USER_AMN_RIDES`       | AMN     | Safe taxi rides          | `/api/amn/rides`                    |
| `APP_USER_AMN_QUOTE`       | AMN     | Request taxi quote       | `/api/amn/quotes`                   |
| `APP_USER_AMN_TRIP_DETAILS` | AMN   | Trip details             | `/api/amn/trips/{trip_id}`          |
| `APP_USER_AMN_TRIP_TRACKING` | AMN  | Trip tracking            | `/api/amn/trips/{trip_id}/tracking` |
| `APP_USER_AMN_TRIP_RATE`   | AMN     | Rate trip                | `/api/amn/trips/{trip_id}/rating`   |
| `APP_USER_AMN_SOS`         | AMN     | Trigger SOS              | `/api/amn/trips/{trip_id}/sos`      |
| `APP_USER_AMN_PLACES`      | AMN     | Places autocomplete      | `/api/amn/places/suggestions`       |

#### 4.1.7 KNZ (Marketplace) Screens

| Screen ID                      | Service | Description                  | Endpoint                                |
| ------------------------------ | ------- | ---------------------------- | --------------------------------------- |
| `APP_USER_KNZ_HOME`            | KNZ     | Marketplace home             | `/api/knz/listings`                     |
| `APP_USER_KNZ_CATEGORIES`      | KNZ     | Browse categories            | `/api/knz/categories`                   |
| `APP_USER_KNZ_SEARCH`          | KNZ     | Search listings              | `/api/knz/listings/search`              |
| `APP_USER_KNZ_LISTING_DETAILS` | KNZ     | Listing details              | `/api/knz/listings/{listing_id}`        |
| `APP_USER_KNZ_CREATE_ORDER`    | KNZ     | Create order                 | `/api/knz/orders`                       |
| `APP_USER_KNZ_ORDERS`          | KNZ     | User orders                  | `/api/knz/orders`                       |
| `APP_USER_KNZ_MESSAGES`        | KNZ     | Messages list (buyer)        | `/api/knz/messages`                     |
| `APP_USER_KNZ_CHAT_THREAD`     | KNZ     | Chat thread                  | `/api/knz/messages/{thread_id}`         |
| `APP_USER_KNZ_FAVORITES`       | KNZ     | Favorites                    | `/api/knz/favorites`                    |
| `APP_USER_KNZ_REPORT_ABUSE`    | KNZ     | Report abuse                 | `/api/knz/listings/{listing_id}/report` |
| `APP_USER_KNZ_MY_LISTINGS`     | KNZ     | My listings (seller)         | `/api/knz/listings/my`                  |
| `APP_USER_KNZ_CREATE_LISTING`  | KNZ     | Create listing (seller)      | `/api/knz/listings`                     |
| `APP_USER_KNZ_EDIT_LISTING`    | KNZ     | Edit listing (seller)        | `/api/knz/listings/{listing_id}`        |
| `APP_USER_KNZ_SELLER_ORDERS`   | KNZ     | Seller orders                | `/api/knz/orders/seller`                |
| `APP_USER_KNZ_SELLER_MESSAGES` | KNZ    | Seller messages              | `/api/knz/messages/seller`              |
| `APP_USER_KNZ_SELLER_CHAT_THREAD` | KNZ | Seller chat thread           | `/api/knz/messages/{thread_id}`         |
| `APP_USER_KNZ_SELLER_PERFORMANCE` | KNZ | Seller performance (optional) | `/api/knz/seller/performance`           |

#### 4.1.8 KWD (Jobs Platform) Screens

| Screen ID            | Service | Description          | Endpoint                      |
| -------------------- | ------- | -------------------- | ----------------------------- |
| `APP_USER_KWD_SEARCH` | KWD     | Search job listings  | `/api/kawader/search`         |
| `APP_USER_KWD_CREATE` | KWD     | Create job listing   | `/api/kawader`                |
| `APP_USER_KWD_DETAILS` | KWD    | View listing details | `/api/kawader/{id}`           |
| `APP_USER_KWD_REPORT` | KWD     | Report abuse         | `/api/kawader/{id}/report`    |

#### 4.1.9 MRF (Lost & Found) Screens

| Screen ID                  | Service | Description          | Endpoint                           |
| -------------------------- | ------- | -------------------- | ---------------------------------- |
| `APP_USER_MRF_REPORT_CREATE` | MRF   | Create report        | `/api/mrf/reports`                 |
| `APP_USER_MRF_REPORTS_LIST` | MRF    | List reports         | `/api/mrf/reports`                 |
| `APP_USER_MRF_REPORT_DETAILS` | MRF  | Report details       | `/api/mrf/reports/{id}`            |
| `APP_USER_MRF_MATCHES_LIST` | MRF   | List matches         | `/api/mrf/reports/{id}/matches`    |
| `APP_USER_MRF_MATCH_DETAILS` | MRF  | Match details        | `/api/mrf/matches/{id}`            |
| `APP_USER_MRF_CLAIM_CREATE` | MRF   | Create claim         | `/api/mrf/matches/{id}/claims`     |
| `APP_USER_MRF_CHAT`         | MRF   | Encrypted chat       | `/api/mrf/matches/{id}/messages`   |

#### 4.1.10 ESF (Blood Donation) Screens

| Screen ID                  | Service | Description            | Endpoint                           |
| -------------------------- | ------- | ---------------------- | ---------------------------------- |
| `APP_USER_ESF_REQUEST`     | ESF     | Create blood request   | `/api/esf/requests`                |
| `APP_USER_ESF_MATCHES`     | ESF     | View donor matches     | `/api/esf/matches/inbox`           |
| `APP_USER_ESF_CHAT`        | ESF     | Chat with donors       | `/api/esf/matches/{id}/messages`   |
| `APP_USER_ESF_AVAILABILITY` | ESF   | Set donor availability | `/api/esf/me/availability`         |

#### 4.1.11 SND (On-demand Services) Screens

| Screen ID               | Service | Description            | Endpoint                    |
| ----------------------- | ------- | ---------------------- | --------------------------- |
| `APP_USER_SND_REQUEST`  | SND     | Create service request | `/api/snd/requests`         |
| `APP_USER_SND_TRACKING` | SND     | Track request status   | `/api/snd/requests/{id}`    |

#### 4.1.12 Authentication Screens

| Screen ID                 | Service | Description         | Endpoint                      |
| ------------------------- | ------- | ------------------- | ----------------------------- |
| `APP_USER_AUTH_LOGIN`     | AUTH    | Phone login         | `/api/user/auth/login`        |
| `APP_USER_AUTH_VERIFY`    | AUTH    | OTP verification    | `/api/user/auth/verify`       |
| `APP_USER_AUTH_PROFILE`   | AUTH    | User profile        | `/api/user/auth/me`           |
| `APP_USER_AUTH_REFRESH`   | AUTH    | Token refresh       | `/api/user/auth/refresh`      |

#### 4.1.13 Notifications Screens

| Screen ID                       | Service      | Description              | Endpoint                         |
| ------------------------------- | ------------ | ------------------------ | -------------------------------- |
| `APP_USER_NOTIFICATIONS_CENTER` | NOTIFICATIONS | Notifications center    | `/api/notifications`             |
| `APP_USER_NOTIFICATION_DETAILS` | NOTIFICATIONS | Notification details    | `/api/notifications/{id}`        |
| `APP_USER_NOTIFICATION_SETTINGS` | NOTIFICATIONS | Notification settings   | `/api/notifications/settings`    |

#### 4.1.14 Profile Management Screens

| Screen ID             | Service | Description             | Endpoint                  |
| --------------------- | ------- | ----------------------- | ------------------------- |
| `APP_USER_PROFILE`    | PROFILE | User profile            | `/api/user/profile`       |
| `APP_USER_SETTINGS`   | PROFILE | App settings            | `/api/user/settings`      |
| `APP_USER_ADDRESSES`  | PROFILE | Addresses management    | `/api/user/addresses`     |
| `APP_USER_SUPPORT`    | PROFILE | Support center          | `/api/support`            |

_Full catalog available in `apps/app-user/SCREENS_CATALOG.csv` (90 screens documented)._

### 4.2 API Surface

The application integrates with all platform services. Refer to individual service documentation in `docs/explainar/services/` for complete API details.

## 5. Service Classification & Smart Engine

### 5.1 Service Classification (Primary/Secondary/Rare)

The application uses a three-tier service classification system powered by the Smart Engine:

#### Primary Services (Ø§Ù„Ø®Ø¯Ù…Ø§Øª Ø§Ù„Ø£Ø³Ø§Ø³ÙŠØ©)

These are the core, high-frequency services prominently displayed on the home screen:

- **DSH** (Delivery & Shopping) â€” Primary e-commerce and delivery service
- **WLT** (Wallet & Ledger) â€” Primary payment and financial service
- **KNZ** (Marketplace) â€” Primary marketplace service

**Characteristics**:

- Always visible on home screen
- Featured in service cards
- High priority in search results
- Full feature set enabled by default

#### Secondary Services (Ø§Ù„Ø®Ø¯Ù…Ø§Øª Ø§Ù„Ø«Ø§Ù†ÙˆÙŠØ©)

These are important but less frequently used services:

- **AMN** (Safe Taxi) â€” Secondary transportation service
- **ARB** (Escrow & Bookings) â€” Secondary booking service
- **KWD** (Jobs Platform) â€” Secondary job board service

**Characteristics**:

- Visible in services tab
- Accessible from home screen service cards
- Moderate priority in search results
- Configurable feature modes

#### Rare Services (Ø§Ù„Ø®Ø¯Ù…Ø§Øª Ø§Ù„Ù†Ø§Ø¯Ø±Ø©)

These are specialized services accessed on-demand:

- **SND** (On-demand Services) â€” Specialized help requests
- **MRF** (Lost & Found) â€” Incident reporting
- **ESF** (Blood Donation) â€” Emergency blood matching

**Characteristics**:

- Accessible via search or deep links
- Lower priority in search results
- Full feature set but less prominent UI
- Contextual access (e.g., emergency situations)

### 5.2 Smart Engine Integration

The Smart Engine (`SmartEngineService`) provides intelligent ranking and personalization across three levels:

1. **Service Level**: Primary/Secondary/Rare classification determines service visibility and priority
2. **Category Level**: Within DSH, categories are ranked (restaurants, supermarkets, fashion, etc.)
3. **Item Level**: Stores, products, listings, and offers are ranked based on relevance, favorites, and trends

**Smart Features**:

- Personalized service ordering based on user behavior
- Category ranking within services (e.g., DSH categories)
- Item ranking with relevance scoring
- Smart suggestions based on:
  - User favorites
  - Recent usage
  - Location (region/city)
  - Tags (TRENDING, NEW, SEASONAL, HIGH_VALUE)
  - Time of day

### 5.3 Service Discovery & Navigation

Services are organized and presented based on their classification:

- **Home Screen**: Primary services prominently displayed with service cards
- **Services Tab**: All services organized by classification (Primary â†’ Secondary â†’ Rare)
- **Search Results**: Services ranked by classification and relevance
- **Deep Links**: Direct navigation to any service regardless of classification

## 6. Integrations & Runtime Variables

- **Primary services**: `DSH`, `KNZ`, `AMN`, `KWD`, `SND`, `MRF`, `ESF`, `ARB`, `WLT`.
- **Supporting services**: `IDENTITY` (authentication, profile), `NOTIFICATIONS` (push notifications).
- **Runtime examples**:
  - `VAR_WEBAPP_FEATURE_DSH_MODE` â€” DSH mode (default: "full").
  - `VAR_WEBAPP_FEATURE_KNZ_MODE` â€” KNZ mode (default: "browse_only").
  - `VAR_WEBAPP_FEATURE_AMN_MODE` â€” AMN mode (default: "info_only").
  - `VAR_WEBAPP_FEATURE_KWD_MODE` â€” KWD mode (default: "search_details_only").
  - `VAR_UI_SMART_SUGGESTIONS_ENABLED` â€” Smart suggestions enabled.
  - `VAR_UI_SMART_RESUME_ENABLED` â€” Smart resume enabled.
  - Runtime keys managed through the control panel and documented in `runtime/RUNTIME_VARS_CATALOG.csv`.

## 7. Service Modes (Web App)

The web app (`app.bthwani.com`) mirrors APP-USER functionality with configurable service modes:

- **DSH**: `full` â€” Full checkout + tracking flows.
- **KNZ**: `browse_only` â€” Catalog browse/details only.
- **AMN**: `info_only` â€” Shows marketplace info screens.
- **KWD**: `search_details_only` â€” Search + detail views, no CRUD.
- **MRF**: `full` â€” Full incident filing and chat.
- **ESF**: `full` â€” Full enablement (request + matching).
- **SND**: `full` â€” Specialist assistance.
- **ARB**: `full` â€” Booking + 6-digit lock workflows.
- **WLT**: `embedded_only` â€” Only within DSH checkout flows.

## 8. Navigation & User Experience

### 8.1 Bottom Tab Bar Navigation

The application features a bottom tab bar (`nav.user_bottom_tabs`) with the following tabs:

| Tab ID         | Icon       | Label (AR)   | Label (EN) | Description                            |
| -------------- | ---------- | ------------ | ---------- | -------------------------------------- |
| `tab.home`     | home       | Ø§Ù„Ø±Ø¦ÙŠØ³ÙŠØ©     | Home       | Service discovery and quick access     |
| `tab.orders`   | list-check | Ø§Ù„Ø·Ù„Ø¨Ø§Øª      | Orders     | Active and historical transactions     |
| `tab.wallet`   | wallet     | Ø§Ù„Ù…Ø­ÙØ¸Ø©      | Wallet     | Balance, transactions, payment methods |
| `tab.services` | grid       | Ø§Ù„Ø®Ø¯Ù…Ø§Øª      | Services   | All platform services access           |
| `tab.profile`  | user       | Ø§Ù„Ù…Ù„Ù Ø§Ù„Ø´Ø®ØµÙŠ | Profile    | User settings, preferences, support    |

### 8.2 Top App Bar

The top app bar (`ui.user_app_bar`) includes:

- **Left**: Service filter chips (All/DSH/AMN/ARB/KNZ/KWD/SND/MRF/ESF)
- **Center**: Title + Search bar (unified search across services)
- **Right**: Notifications icon, Cart icon (for DSH), Profile menu

### 8.3 Home Screen Features

The home screen (`APP_USER_HOME`) provides:

- **Service Cards**: Quick access to all platform services (DSH, KNZ, AMN, KWD, SND, MRF, ESF, ARB)
- **Featured Categories**: DSH categories with featured items
- **Quick Actions**: Recent orders, active bookings, pending payments
- **Promotions**: Active campaigns and offers
- **Search Bar**: Unified search across all services
- **Notifications**: Push notification center access

### 8.4 Service-Specific Flows

Each service has dedicated flows accessible from:

- **Home Screen**: Service cards and quick access buttons
- **Services Tab**: Service-specific entry points
- **Deep Links**: Direct navigation to service screens
- **Notifications**: Push notification actions

### 8.5 Order Management Features

- **Order List**: Paginated list with filters (status, date range, service)
- **Order Details**: Complete order information with timeline
- **Real-time Tracking**: Live location updates and status changes
- **Chat Integration**: Encrypted chat with partners/captains
- **Quick Actions**: Reorder, cancel, update, feedback
- **Receipt Management**: View and share receipts

### 8.6 Wallet Integration

- **Balance Display**: Real-time wallet balance
- **Transaction History**: Paginated transaction list
- **Payment Methods**: Saved payment methods management
- **Payment Flow**: Integrated payment intent creation and confirmation
- **Settlements**: View settlement history (for partners)

### 8.7 Design System

- **Theme**: GOV-02 tokens, RTL support (Arabic + English)
- **Typography**: Legible fonts with numeric emphasis
- **Motion**: Light transitions with progress feedback
- **Accessibility**: High contrast, screen reader support
- **Localization**: Full Arabic/English support with Asia/Aden timezone

## 9. Features & Capabilities

### 9.1 DSH Features

- **Category Browsing**: Browse 7 DSH categories (restaurants, supermarkets, fruits & veggies, fashion, sweets, global stores, quick tasks)
- **Quote System**: Request initial pricing quotes before checkout
- **Slot Selection**: Choose Dark-Store delivery slots
- **Order Management**: Full CRUD operations on orders (create, read, update, cancel, reorder)
- **Real-time Tracking**: Live order tracking with ETA updates
- **Timeline View**: Complete order event timeline
- **Encrypted Chat**: Secure communication with partners and captains
- **Order Notes**: Add and view order notes
- **PoD Verification**: Proof-of-delivery for platform deliveries
- **Pickup Codes**: 6-digit code verification for pickup orders
- **Feedback System**: Rate stores and captains
- **Receipt Management**: View and share receipts
- **Partner Information**: View store policies and coverage zones

### 9.2 Payment Features

- **Payment Intents**: Create payment intents for orders
- **Payment Status**: Poll payment status with requires_action handling
- **Payment Confirmation**: Confirm payments with PSP responses
- **Wallet Integration**: View balance and transaction history
- **Multiple Payment Methods**: Support for various payment providers

### 9.3 Service Integration

- **Unified Search**: Search across all services (DSH, KNZ, KWD, etc.)
- **Service Discovery**: Quick access to all platform services
- **Cross-Service Navigation**: Seamless navigation between services
- **Service-Specific Features**: Full feature set per service mode

### 9.4 Notification System

- **Push Notifications**: Real-time push notifications for orders, bookings, rides
- **In-App Notifications**: Notification center with unread counts
- **Notification Actions**: Quick actions from notifications (view order, accept booking, etc.)

### 9.5 User Profile Features

- **Profile Management**: Edit profile information
- **Settings**: App settings and preferences
- **Language Selection**: Switch between Arabic and English
- **Support Access**: Contact support and view help center
- **Account Management**: Manage account settings and security

## 10. Runtime Variables & Configuration

### 9.1 Service Mode Variables

- `VAR_WEBAPP_FEATURE_DSH_MODE` â€” DSH mode (default: "full")
- `VAR_WEBAPP_FEATURE_KNZ_MODE` â€” KNZ mode (default: "browse_only")
- `VAR_WEBAPP_FEATURE_AMN_MODE` â€” AMN mode (default: "info_only")
- `VAR_WEBAPP_FEATURE_KWD_MODE` â€” KWD mode (default: "search_details_only")
- `VAR_WEBAPP_FEATURE_MRF_MODE` â€” MRF mode (default: "full")
- `VAR_WEBAPP_FEATURE_ESF_MODE` â€” ESF mode (default: "full")
- `VAR_WEBAPP_FEATURE_SND_MODE` â€” SND mode (default: "full")
- `VAR_WEBAPP_FEATURE_ARB_MODE` â€” ARB mode (default: "full")
- `VAR_WEBAPP_FEATURE_WLT_MODE` â€” WLT mode (default: "embedded_only")

### 9.2 DSH-Specific Variables

- `VAR_DLS_PARTNER_ACCEPT_SLA_MIN` â€” Partner accept SLA (default: 4 minutes)
- `VAR_DLS_DEFAULT_DELIVERY_MODE` â€” Default delivery mode
- `VAR_CHAT_RETENTION_DAYS` â€” Chat retention period
- `VAR_DSH_CAT_RESTAURANTS_ENABLED` â€” Restaurants category enabled
- `VAR_DSH_CAT_QUICK_TASK_ENABLED` â€” Quick tasks category enabled

### 9.3 Notification Variables

- `VAR_NOTIF_DEDUP_WINDOW_MIN` â€” Notification deduplication window (default: 10 minutes)
- `VAR_NOTIF_CHANNEL_PRIORITY` â€” Channel priority (default: ["wa","sms","push"])

All runtime keys managed through the control panel and documented in `runtime/RUNTIME_VARS_CATALOG.csv`.

## 11. References & Review

- Sources: `apps/app-user/SCREENS_CATALOG.csv`, `oas/services/*/openapi.yaml`, `registry/SSOT_INDEX.json`, runtime catalog VARs.
- Screen catalog: `apps/app-user/SCREENS_CATALOG.csv` (90 screens documented, including KNZ Create Listing).
- Service documentation: `docs/explainar/services/` for complete API details.
- Last human review: 2025-01-15.

**Source SHA256**: `[To be generated]`

