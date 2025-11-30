# Data Contracts — BThwani Platform

**Version:** 1.0.0  
**Last Updated:** 2025-02-17  
**Status:** DRAFT

## Overview

This document defines data contracts for all tables, views, and topics in the BThwani Platform. Each contract specifies:
- Schema definition
- Update SLA
- Data retention policy
- Privacy classification
- Ownership

---

## Tables

### DSH (Delivery & Shopping)

#### `orders`
- **Description:** Core order table for DSH service
- **Schema:** See `services/srv-dsh/src/infrastructure/entities/order.entity.ts`
- **Update SLA:** Real-time (within 1 second)
- **Retention:** 7 years (financial records)
- **Privacy:** Contains PII (user_id, partner_id, captain_id, addresses)
- **Owner:** Platform Guild
- **Indexes:** 
  - Primary: `id`
  - Indexes: `user_id`, `partner_id`, `status`, `created_at`, `completed_at`

#### `order_items`
- **Description:** Line items for each order
- **Schema:** See `services/srv-dsh/src/infrastructure/entities/order-item.entity.ts`
- **Update SLA:** Real-time (within 1 second)
- **Retention:** 7 years
- **Privacy:** Low (product data only)
- **Owner:** Platform Guild

#### `partners`
- **Description:** Partner store information
- **Schema:** See `services/srv-dsh/src/infrastructure/entities/partner.entity.ts`
- **Update SLA:** Near real-time (within 5 seconds)
- **Retention:** Indefinite (active partners)
- **Privacy:** Contains PII (contact info, bank details)
- **Owner:** Platform Guild

#### `captain_availability`
- **Description:** Captain availability and location tracking
- **Schema:** See `services/srv-dsh/src/infrastructure/entities/captain-availability.entity.ts`
- **Update SLA:** Real-time (within 1 second)
- **Retention:** 90 days (location data), 7 years (availability records)
- **Privacy:** Contains PII (captain_id, location)
- **Owner:** Platform Guild

### AMN (Safe Taxi)

#### `trips`
- **Description:** AMN trip records
- **Schema:** See `services/srv-amn/src/infrastructure/entities/trip.entity.ts`
- **Update SLA:** Real-time (within 1 second)
- **Retention:** 7 years
- **Privacy:** Contains PII (user_id, captain_id, pickup/dropoff locations)
- **Owner:** Platform Guild

#### `offers`
- **Description:** Captain offers for trips
- **Schema:** See `services/srv-amn/src/infrastructure/entities/offer.entity.ts`
- **Update SLA:** Real-time (within 1 second)
- **Retention:** 1 year
- **Privacy:** Contains PII (captain_id)
- **Owner:** Platform Guild

#### `negotiation_sessions`
- **Description:** Price negotiation sessions
- **Schema:** See `services/srv-amn/src/infrastructure/entities/negotiation-session.entity.ts`
- **Update SLA:** Real-time (within 1 second)
- **Retention:** 1 year
- **Privacy:** Contains PII (user_id, captain_id)
- **Owner:** Platform Guild

### ESF (Blood Donation)

#### `esf_requests`
- **Description:** Blood donation requests
- **Schema:** See `services/srv-esf/src/infrastructure/entities/esf-request.entity.ts`
- **Update SLA:** Real-time (within 1 second)
- **Retention:** 2 years
- **Privacy:** High (medical data, location)
- **Owner:** Platform Guild

#### `esf_matches`
- **Description:** Matches between requests and donors
- **Schema:** See `services/srv-esf/src/infrastructure/entities/esf-match.entity.ts`
- **Update SLA:** Real-time (within 1 second)
- **Retention:** 2 years
- **Privacy:** High (donor/user IDs)
- **Owner:** Platform Guild

#### `esf_donor_profiles`
- **Description:** Donor availability profiles
- **Schema:** See `services/srv-esf/src/infrastructure/entities/esf-donor-profile.entity.ts`
- **Update SLA:** Near real-time (within 5 seconds)
- **Retention:** Indefinite (active donors)
- **Privacy:** High (medical data, location)
- **Owner:** Platform Guild

### MRF (Lost & Found)

#### `reports`
- **Description:** Lost/found reports
- **Schema:** See `services/srv-mrf/src/infrastructure/entities/report.entity.ts`
- **Update SLA:** Real-time (within 1 second)
- **Retention:** 90 days (active), 2 years (archived)
- **Privacy:** Medium (user_id, location, item descriptions)
- **Owner:** Platform Guild

#### `matches`
- **Description:** Matches between reports
- **Schema:** See `services/srv-mrf/src/infrastructure/entities/match.entity.ts`
- **Update SLA:** Real-time (within 1 second)
- **Retention:** 90 days (active), 2 years (archived)
- **Privacy:** Medium (user IDs)
- **Owner:** Platform Guild

#### `claims`
- **Description:** Claims on matched items
- **Schema:** See `services/srv-mrf/src/infrastructure/entities/claim.entity.ts`
- **Update SLA:** Real-time (within 1 second)
- **Retention:** 2 years
- **Privacy:** Medium (user IDs)
- **Owner:** Platform Guild

### WLT (Wallet / Ledger)

#### `wallets`
- **Description:** User wallet accounts
- **Schema:** See `services/srv-wlt/src/infrastructure/entities/wallet.entity.ts`
- **Update SLA:** Real-time (within 1 second)
- **Retention:** Indefinite (active wallets)
- **Privacy:** High (user_id, balance)
- **Owner:** Finance Team

#### `transactions`
- **Description:** Wallet transactions
- **Schema:** See `services/srv-wlt/src/infrastructure/entities/transaction.entity.ts`
- **Update SLA:** Real-time (within 1 second)
- **Retention:** 7 years (financial records)
- **Privacy:** High (user_id, amounts)
- **Owner:** Finance Team

#### `ledger_entries`
- **Description:** Double-entry ledger records
- **Schema:** See `services/srv-wlt/src/infrastructure/entities/ledger-entry.entity.ts`
- **Update SLA:** Real-time (within 1 second)
- **Retention:** Indefinite (financial records)
- **Privacy:** High (account IDs, amounts)
- **Owner:** Finance Team
- **Invariant:** `sum(debit) = sum(credit)` for all entries

#### `payment_intents`
- **Description:** Payment intent records
- **Schema:** See `services/srv-wlt/src/infrastructure/entities/payment-intent.entity.ts`
- **Update SLA:** Real-time (within 1 second)
- **Retention:** 7 years
- **Privacy:** High (user_id, amounts, payment methods)
- **Owner:** Finance Team

#### `subscriptions`
- **Description:** User/partner subscriptions
- **Schema:** See `services/srv-wlt/src/infrastructure/entities/subscription.entity.ts`
- **Update SLA:** Near real-time (within 5 seconds)
- **Retention:** Indefinite (active subscriptions)
- **Privacy:** Medium (user_id, partner_id)
- **Owner:** Finance Team

### ARB (Escrow & Bookings)

#### `bookings`
- **Description:** Escrow bookings
- **Schema:** See `services/srv-arb/src/infrastructure/entities/booking.entity.ts`
- **Update SLA:** Real-time (within 1 second)
- **Retention:** 7 years
- **Privacy:** Medium (user IDs, amounts)
- **Owner:** Platform Guild

#### `escrow_holds`
- **Description:** Escrow hold records
- **Schema:** See `services/srv-arb/src/infrastructure/entities/escrow-hold.entity.ts`
- **Update SLA:** Real-time (within 1 second)
- **Retention:** 7 years
- **Privacy:** High (amounts, user IDs)
- **Owner:** Finance Team
- **Invariant:** `sum(held_amount) = sum(released_amount) + sum(refunded_amount)`

### KNZ (Marketplace)

#### `listings`
- **Description:** Marketplace listings
- **Schema:** See `services/srv-knz/src/infrastructure/entities/listing.entity.ts`
- **Update SLA:** Near real-time (within 5 seconds)
- **Retention:** Indefinite (active listings)
- **Privacy:** Low (public data)
- **Owner:** Platform Guild

#### `knz_orders`
- **Description:** Marketplace orders
- **Schema:** See `services/srv-knz/src/infrastructure/entities/order.entity.ts`
- **Update SLA:** Real-time (within 1 second)
- **Retention:** 7 years
- **Privacy:** Medium (buyer/seller IDs)
- **Owner:** Platform Guild

### KWD (Jobs Platform)

#### `job_listings`
- **Description:** Job listings
- **Schema:** See `services/srv-kwd/src/infrastructure/entities/job-listing.entity.ts`
- **Update SLA:** Near real-time (within 5 seconds)
- **Retention:** Indefinite (active listings)
- **Privacy:** Low (public data)
- **Owner:** Platform Guild

### SND (On-demand Services)

#### `requests`
- **Description:** Service requests
- **Schema:** See `services/srv-snd/src/infrastructure/entities/request.entity.ts`
- **Update SLA:** Real-time (within 1 second)
- **Retention:** 1 year
- **Privacy:** Medium (user_id, location, service details)
- **Owner:** Platform Guild

#### `providers`
- **Description:** Service providers
- **Schema:** See `services/srv-snd/src/infrastructure/entities/provider.entity.ts`
- **Update SLA:** Near real-time (within 5 seconds)
- **Retention:** Indefinite (active providers)
- **Privacy:** Medium (provider_id, contact info)
- **Owner:** Platform Guild

---

## Materialized Views

### `heatmap_orders_mv`
- **Description:** Materialized view for order heatmap data
- **Update Frequency:** Every 5 minutes
- **Retention:** 90 days
- **Privacy:** Aggregated (no PII)
- **Owner:** Platform Guild

### `heatmap_captains_mv`
- **Description:** Materialized view for captain heatmap data
- **Update Frequency:** Every 5 minutes
- **Retention:** 90 days
- **Privacy:** Aggregated (no PII)
- **Owner:** Platform Guild

---

## Event Topics

### `api_requests`
- **Description:** API request events
- **Schema:** JSON with fields: `timestamp`, `method`, `path`, `status`, `response_time_ms`, `user_id`
- **Update SLA:** Real-time
- **Retention:** 30 days
- **Privacy:** Contains PII (user_id in some cases)
- **Owner:** Platform Guild

### `security_events`
- **Description:** Security-related events
- **Schema:** JSON with fields: `timestamp`, `event_type`, `user_id`, `ip_address`, `details`
- **Update SLA:** Real-time
- **Retention:** 1 year
- **Privacy:** High (user_id, IP addresses)
- **Owner:** Security Team

### `web_vitals`
- **Description:** Web Core Web Vitals metrics
- **Schema:** JSON with fields: `timestamp`, `lcp_ms`, `inp_ms`, `cls`, `url`, `user_id`
- **Update SLA:** Near real-time (within 5 seconds)
- **Retention:** 90 days
- **Privacy:** Low (user_id optional)
- **Owner:** Platform Guild

---

## Data Quality Rules

1. **Referential Integrity:** All foreign keys must reference existing records
2. **Temporal Consistency:** Timestamps must be in chronological order
3. **Financial Invariants:** 
   - `wallet.balance = sum(ledger_entries where account_id = wallet.id)`
   - `sum(escrow_held) = sum(escrow_released) + sum(escrow_refunded)`
4. **PII Masking:** All exports default to masked PII unless explicitly authorized
5. **Audit Trail:** All mutations must be logged in audit tables

---

## SLA Summary

| Category | SLA |
|----------|-----|
| Financial Transactions | Real-time (≤1s) |
| Order/Trip Status Updates | Real-time (≤1s) |
| Profile Updates | Near real-time (≤5s) |
| Analytics Aggregations | 5 minutes |
| Materialized Views | 5 minutes |

---

## Retention Summary

| Category | Retention Period |
|----------|------------------|
| Financial Records | 7 years |
| Order/Trip Records | 7 years |
| Chat Messages | 30 days |
| Location Data | 90 days |
| Audit Logs | 1 year |
| Security Events | 1 year |
| Medical Data (ESF) | 2 years |
| Analytics Aggregations | 90 days |

