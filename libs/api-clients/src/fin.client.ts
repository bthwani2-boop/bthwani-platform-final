/**
 * FIN API Client - Placeholder with Service Flags Support
 * 
 * This is a placeholder client that will be replaced by orval-generated client.
 * It includes service flags checking to allow enabling/disabling from admin dashboard.
 * 
 * DO NOT EDIT MANUALLY - will be replaced by orval generation.
 * 
 * Run `pnpm oas:all` to regenerate with real implementation.
 */

import { createPlaceholderClient, ServiceDisabledError, EndpointDisabledError } from './placeholder-client';

// FIN Service Operations (extracted from Master_OpenAPI.yaml)
const FIN_OPERATIONS = [
  'fin_cod_controls_update',
  'fin_create_journal_entry',
  'fin_create_ledger_account',
  'fin_create_party',
  'fin_export_create',
  'fin_export_get',
  'fin_export_payroll',
  'fin_export_settlement',
  'fin_get_chart_of_accounts_tree',
  'fin_get_journal_entry',
  'fin_get_ledger_account',
  'fin_get_party',
  'fin_journal_post',
  'fin_ledger_entries_list',
  'fin_list_ledger_accounts',
  'fin_list_parties',
  'fin_payout_create',
  'fin_payout_get',
  'fin_payouts_list',
  'fin_post_journal_entry',
  'fin_reconcile_run',
  'fin_reports_kpis',
  'fin_reverse_journal_entry',
  'fin_settlement_approve',
  'fin_settlement_create',
  'fin_settlement_get',
  'fin_settlements_list'
];

/**
 * FIN API Client
 * 
 * This client provides access to all FIN service endpoints.
 * Service and endpoint flags can be controlled from the admin dashboard.
 * 
 * @example
 * ```typescript
 * import { finClient } from '@bthwani/api-clients';
 * 
 * // This will check service flags before execution
 * const result = await finClient.fin_cod_controls_update();
 * ```
 */
export const finClient = createPlaceholderClient<typeof finClient>(
  'fin',
  FIN_OPERATIONS
);

// Export error types for error handling
export { ServiceDisabledError, EndpointDisabledError };
