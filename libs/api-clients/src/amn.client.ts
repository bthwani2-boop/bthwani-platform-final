/**
 * AMN API Client - Placeholder with Service Flags Support
 * 
 * This is a placeholder client that will be replaced by orval-generated client.
 * It includes service flags checking to allow enabling/disabling from admin dashboard.
 * 
 * DO NOT EDIT MANUALLY - will be replaced by orval generation.
 * 
 * Run `pnpm oas:all` to regenerate with real implementation.
 * 
 * Service: AMN (Safe Taxi)
 * Finance Impact: high (booking, escrow, cancellations, payments)
 * Privacy Impact: high (trip locations, SOS, personal profiles)
 * Guard Tags: G-LEDGER-INVARIANTS, G-IDEMPOTENCY, G-TRACE=1.0, G-PRIVACY-EXPORT
 */

import { createPlaceholderClient, ServiceDisabledError, EndpointDisabledError } from './placeholder-client';

// AMN Service Operations (extracted from Master_OpenAPI.yaml)
const AMN_OPERATIONS = [
  'amn_captain_negotiation_respond',
  'amn_captain_negotiations_list',
  'amn_captain_offer_accept',
  'amn_captain_offers_list',
  'amn_captain_trip_update_status',
  'amn_captain_trips_list',
  'amn_negotiation_get',
  'amn_negotiation_propose_next',
  'amn_negotiation_start',
  'amn_places_autocomplete',
  'amn_quote_create',
  'amn_trip_accept',
  'amn_trip_cancel',
  'amn_trip_confirm_payment',
  'amn_trip_create',
  'amn_trip_get',
  'amn_trip_get_assigned',
  'amn_trip_offer_accept',
  'amn_trip_offer_create',
  'amn_trip_offer_respond',
  'amn_trip_rate',
  'amn_trip_sos',
  'amn_trip_sos_driver',
  'amn_trip_update_status',
  'amn_trips_list'
];

/**
 * AMN API Client
 * 
 * This client provides access to all AMN service endpoints.
 * Service and endpoint flags can be controlled from the admin dashboard.
 * 
 * @example
 * ```typescript
 * import { amnClient } from '@bthwani/api-clients';
 * 
 * // This will check service flags before execution
 * const result = await amnClient.amn_captain_negotiation_respond();
 * ```
 */
export const amnClient = createPlaceholderClient<typeof amnClient>(
  'amn',
  AMN_OPERATIONS
);

// Export error types for error handling
export { ServiceDisabledError, EndpointDisabledError };
