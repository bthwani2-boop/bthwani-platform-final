/**
 * PARTNER API Client - Placeholder with Service Flags Support
 * 
 * This is a placeholder client that will be replaced by orval-generated client.
 * It includes service flags checking to allow enabling/disabling from admin dashboard.
 * 
 * DO NOT EDIT MANUALLY - will be replaced by orval generation.
 * 
 * Run `pnpm oas:all` to regenerate with real implementation.
 */

import { createPlaceholderClient, ServiceDisabledError, EndpointDisabledError } from './placeholder-client';

// PARTNER Service Operations (extracted from Master_OpenAPI.yaml)
const PARTNER_OPERATIONS = [
  'partner_auth_login',
  'partner_auth_refresh',
  'partner_booking_chat_messages_create',
  'partner_booking_chat_messages_list',
  'partner_bookings_confirm',
  'partner_bookings_get',
  'partner_bookings_list',
  'partner_bookings_reject',
  'partner_branches_list',
  'partner_chat_messages_create',
  'partner_chat_messages_list',
  'partner_chat_messages_send',
  'partner_chat_threads_list',
  'partner_coupons_create',
  'partner_coupons_list',
  'partner_delivery_modes_set',
  'partner_inbound_messages_webhook',
  'partner_inventory_bulk_update',
  'partner_media_signed_url_create',
  'partner_menu_items_list',
  'partner_menu_items_upsert',
  'partner_menus_create',
  'partner_menus_list',
  'partner_order_accept',
  'partner_order_get',
  'partner_order_ready',
  'partner_order_reject',
  'partner_orders_accept',
  'partner_orders_get',
  'partner_orders_handoff',
  'partner_orders_list',
  'partner_orders_ready',
  'partner_orders_reject',
  'partner_overview_get',
  'partner_payout_request',
  'partner_portal_bookings_confirm',
  'partner_portal_bookings_get',
  'partner_portal_bookings_list',
  'partner_portal_bookings_reject',
  'partner_portal_branches_list',
  'partner_portal_dashboard_get',
  'partner_portal_finance_exports_post',
  'partner_portal_finance_ledger_get',
  'partner_portal_finance_overview_get',
  'partner_portal_finance_settlements_list',
  'partner_portal_orders_accept',
  'partner_portal_orders_get',
  'partner_portal_orders_handoff',
  'partner_portal_orders_list',
  'partner_portal_orders_ready',
  'partner_portal_orders_reject',
  'partner_portal_store_toggle_post',
  'partner_portal_subscriptions_checkout_post',
  'partner_portal_subscriptions_plans_get',
  'partner_portal_subscriptions_status_get',
  'partner_pricing_profiles_upsert',
  'partner_profile_get',
  'partner_promotions_create',
  'partner_promotions_list',
  'partner_settlement_get',
  'partner_settlements_list',
  'partner_store_availability_toggle',
  'partner_store_get',
  'partner_store_hours_update',
  'partner_store_toggle',
  'partner_store_update',
  'partner_stores_list',
  'partner_subscriptions_checkout',
  'partner_subscriptions_plans',
  'partner_subscriptions_status',
  'partner_wallet_exports',
  'partner_wallet_finance_overview',
  'partner_wallet_ledger',
  'partner_wallet_settlement_get',
  'partner_wallet_settlements'
];

/**
 * PARTNER API Client
 * 
 * This client provides access to all PARTNER service endpoints.
 * Service and endpoint flags can be controlled from the admin dashboard.
 * 
 * @example
 * ```typescript
 * import { partnerClient } from '@bthwani/api-clients';
 * 
 * // This will check service flags before execution
 * const result = await partnerClient.partner_auth_login();
 * ```
 */
export const partnerClient = createPlaceholderClient<typeof partnerClient>(
  'partner',
  PARTNER_OPERATIONS
);

// Export error types for error handling
export { ServiceDisabledError, EndpointDisabledError };
