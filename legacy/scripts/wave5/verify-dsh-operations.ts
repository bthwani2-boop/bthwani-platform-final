/**
 * Wave-5: Verify DSH Operations Script
 * 
 * Verifies that all operations from the CSV are correctly mapped
 * in Master OpenAPI and dshService.ts
 */

import { readFileSync } from 'fs';
import { load } from 'js-yaml';
import { join } from 'path';

interface OperationMapping {
  operation_key: string;
  operation_label: string;
  api_example: string;
  expected_operationId?: string;
  expected_path?: string;
  found_in_openapi: boolean;
  found_in_service: boolean;
  openapi_operationId?: string;
  openapi_path?: string;
  service_method?: string;
  issues: string[];
}

const CSV_OPERATIONS = [
  // G1: Discovery & Entry
  { key: 'home_load', api: 'GET /api/dls/home', expectedOpId: 'dls_home_get' },
  { key: 'zone_change', api: 'POST /api/dls/zone/select', expectedOpId: 'dls_zone_select' },
  { key: 'home_banners', api: 'GET /api/dls/home/banners', expectedOpId: 'dls_home_banners' },
  
  // G2: Browsing & Catalog
  { key: 'list_categories', api: 'GET /api/dls/categories', expectedOpId: 'dls_categories_list' },
  { key: 'list_stores', api: 'GET /api/dls/stores', expectedOpId: 'dls_stores_list' },
  { key: 'get_store', api: 'GET /api/dls/stores/{storeId}', expectedOpId: 'dls_store_get' },
  { key: 'list_store_items', api: 'GET /api/dls/stores/{storeId}/items', expectedOpId: 'dls_store_items_list' },
  { key: 'search_items', api: 'GET /api/dls/search', expectedOpId: 'dls_search' },
  
  // G3: Cart & Pricing
  { key: 'init_cart', api: 'POST /api/dls/cart/init', expectedOpId: 'dls_cart_init' },
  { key: 'add_item_to_cart', api: 'POST /api/dls/cart/{cartId}/items', expectedOpId: 'dls_cart_items_add' },
  { key: 'update_cart_item', api: 'PATCH /api/dls/cart/{cartId}/items/{itemId}', expectedOpId: 'dls_cart_items_update' },
  { key: 'price_cart', api: 'GET /api/dls/cart/{cartId}/pricing', expectedOpId: 'dls_cart_pricing' },
  { key: 'apply_coupon', api: 'POST /api/dls/cart/{cartId}/coupon/apply', expectedOpId: 'dls_cart_coupon_apply' },
  
  // G4: Checkout
  { key: 'manage_addresses', api: 'POST /api/user/addresses', expectedOpId: 'user_addresses_create' },
  { key: 'select_payment_method', api: 'POST /api/dls/checkout/payment-method', expectedOpId: 'dls_checkout_payment_method' },
  { key: 'place_order', api: 'POST /api/dls/orders', expectedOpId: 'dls_orders_create' },
  
  // G5: Order Lifecycle
  { key: 'list_active_orders', api: 'GET /api/dls/orders?status=active', expectedOpId: 'dls_orders_list' },
  { key: 'get_order_details', api: 'GET /api/dls/orders/{orderId}', expectedOpId: 'dls_order_get' },
  { key: 'track_order', api: 'GET /api/dls/orders/{orderId}/tracking', expectedOpId: 'dls_orders_track' },
  { key: 'poll_order_status', api: 'GET /api/dls/orders/{orderId}/status', expectedOpId: 'dls_order_status' },
  { key: 'cancel_order', api: 'POST /api/dls/orders/{orderId}/cancel', expectedOpId: 'dls_orders_cancel' },
  
  // G6: Chat & Notifications
  { key: 'open_order_chat', api: 'GET /api/dls/orders/{orderId}/chat', expectedOpId: 'dls_chat_get' },
  { key: 'list_chat_messages', api: 'GET /api/dls/orders/{orderId}/chat/messages', expectedOpId: 'dls_chat_list' },
  { key: 'send_chat_message', api: 'POST /api/dls/orders/{orderId}/chat/messages', expectedOpId: 'dls_chat_send' },
  { key: 'register_device_token', api: 'POST /api/user/devices/register', expectedOpId: 'user_devices_register' },
  { key: 'view_pod', api: 'GET /api/dls/orders/{orderId}/pod', expectedOpId: 'dls_order_pod_get' },
  { key: 'confirm_pod_code', api: 'POST /api/dls/orders/{orderId}/pod/confirm', expectedOpId: 'dls_order_pod_confirm' },
  
  // G7: Post-Order & History
  { key: 'rate_order', api: 'POST /api/dls/orders/{orderId}/rating', expectedOpId: 'dls_order_rating' },
  { key: 'list_order_history', api: 'GET /api/dls/orders?status=history', expectedOpId: 'dls_orders_list' },
  { key: 'reorder', api: 'POST /api/dls/orders/{orderId}/reorder', expectedOpId: 'dls_order_reorder' },
  { key: 'open_dispute', api: 'POST /api/dls/orders/{orderId}/disputes', expectedOpId: 'dls_order_dispute_create' },
  { key: 'thwani_support_request', api: 'POST /api/dls/thwani/support-requests', expectedOpId: 'dls_thwani_request_create' },
  
  // G8: User Settings
  { key: 'set_language', api: 'POST /api/user/settings/language', expectedOpId: 'user_settings_language' },
  { key: 'set_notification_prefs', api: 'POST /api/user/settings/notifications', expectedOpId: 'user_settings_notifications' },
  { key: 'set_location_permission', api: 'POST /api/user/settings/location-permission', expectedOpId: 'user_settings_location' },
];

function extractOpenAPIOperations(openapiPath: string): Map<string, { operationId: string; path: string; method: string }> {
  const content = readFileSync(openapiPath, 'utf-8');
  const spec = load(content) as any;
  const operations = new Map<string, { operationId: string; path: string; method: string }>();
  
  if (spec.paths) {
    for (const [path, pathItem] of Object.entries(spec.paths as Record<string, any>)) {
      if (pathItem) {
        for (const [method, operation] of Object.entries(pathItem)) {
          if (method !== 'parameters' && operation && operation.operationId) {
            operations.set(operation.operationId, {
              operationId: operation.operationId,
              path,
              method: method.toUpperCase(),
            });
          }
        }
      }
    }
  }
  
  return operations;
}

function extractServiceMethods(servicePath: string): Set<string> {
  const content = readFileSync(servicePath, 'utf-8');
  const methods = new Set<string>();
  
  // Extract method names from dshService.ts
  const methodRegex = /async\s+(\w+)\s*\(/g;
  let match;
  while ((match = methodRegex.exec(content)) !== null) {
    methods.add(match[1]);
  }
  
  return methods;
}

function verifyOperations(): void {
  const openapiPath = join(process.cwd(), 'oas', 'Master_OpenAPI.yaml');
  const servicePath = join(process.cwd(), 'apps', 'app-user', 'src', 'services', 'dsh', 'dshService.ts');
  
  console.log('🔍 Loading OpenAPI spec...');
  const openapiOps = extractOpenAPIOperations(openapiPath);
  console.log(`✅ Found ${openapiOps.size} operations in OpenAPI`);
  
  console.log('🔍 Loading service methods...');
  const serviceMethods = extractServiceMethods(servicePath);
  console.log(`✅ Found ${serviceMethods.size} methods in dshService.ts`);
  
  console.log('\n📊 Verification Results:\n');
  
  const results: OperationMapping[] = [];
  let totalIssues = 0;
  
  for (const op of CSV_OPERATIONS) {
    const mapping: OperationMapping = {
      operation_key: op.key,
      operation_label: '',
      api_example: op.api,
      expected_operationId: op.expectedOpId,
      found_in_openapi: false,
      found_in_service: false,
      issues: [],
    };
    
    // Check OpenAPI
    const foundOp = Array.from(openapiOps.values()).find(
      o => o.operationId === op.expectedOpId || o.operationId.includes(op.key)
    );
    
    if (foundOp) {
      mapping.found_in_openapi = true;
      mapping.openapi_operationId = foundOp.operationId;
      mapping.openapi_path = foundOp.path;
      
      if (foundOp.operationId !== op.expectedOpId) {
        mapping.issues.push(`OperationId mismatch: expected ${op.expectedOpId}, found ${foundOp.operationId}`);
        totalIssues++;
      }
    } else {
      mapping.issues.push(`Operation not found in OpenAPI: ${op.expectedOpId}`);
      totalIssues++;
    }
    
    // Check service
    const methodName = op.key.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('');
    const camelCase = methodName.charAt(0).toLowerCase() + methodName.slice(1);
    
    if (serviceMethods.has(camelCase) || serviceMethods.has(op.key)) {
      mapping.found_in_service = true;
      mapping.service_method = Array.from(serviceMethods).find(m => m === camelCase || m === op.key);
    } else {
      mapping.issues.push(`Method not found in service: ${camelCase}`);
      totalIssues++;
    }
    
    results.push(mapping);
  }
  
  // Print results
  console.log('='.repeat(80));
  console.log('OPERATION VERIFICATION REPORT');
  console.log('='.repeat(80));
  
  for (const result of results) {
    const status = result.issues.length === 0 ? '✅' : '❌';
    console.log(`\n${status} ${result.operation_key}`);
    console.log(`   API: ${result.api_example}`);
    console.log(`   Expected OperationId: ${result.expected_operationId}`);
    
    if (result.found_in_openapi) {
      console.log(`   ✅ OpenAPI: ${result.openapi_operationId} (${result.openapi_path})`);
    } else {
      console.log(`   ❌ OpenAPI: NOT FOUND`);
    }
    
    if (result.found_in_service) {
      console.log(`   ✅ Service: ${result.service_method}`);
    } else {
      console.log(`   ❌ Service: NOT FOUND`);
    }
    
    if (result.issues.length > 0) {
      console.log(`   ⚠️  Issues:`);
      result.issues.forEach(issue => console.log(`      - ${issue}`));
    }
  }
  
  console.log('\n' + '='.repeat(80));
  console.log(`SUMMARY: ${results.length} operations checked, ${totalIssues} issues found`);
  console.log('='.repeat(80));
}

verifyOperations();

