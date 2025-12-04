#!/usr/bin/env python3
"""
Phase 12 - Resolve API Endpoints to Actual URLs
Convert API_ENDPOINTS constants to actual API paths for OAS mapping
"""

import csv
import re
import json
import os

def load_api_endpoints_constants():
    """Extract API_ENDPOINTS constants from the constants file"""

    # Read the API constants file
    with open('apps/app-user/src/constants/api.ts', 'r', encoding='utf-8') as f:
        content = f.read()

    endpoints = {}

    # Simple mapping from common patterns we see in usage
    # This is a simplified approach - manual mapping based on observed patterns

    # Direct mappings from the constants file
    endpoints.update({
        'API_ENDPOINTS.AMN.QUOTES': '/amn/quotes',
        'API_ENDPOINTS.AMN.TRIPS': '/amn/trips',
        'API_ENDPOINTS.AMN.RIDES': '/amn/rides',
        'API_ENDPOINTS.AMN.PLACES': '/amn/places/suggestions',
        'API_ENDPOINTS.ARB.OFFERS': '/arb/offers',
        'API_ENDPOINTS.ARB.BOOKINGS': '/arb/bookings',
        'API_ENDPOINTS.DSH.QUOTES': '/dls/quotes',
        'API_ENDPOINTS.DSH.ORDERS': '/dls/orders',
        'API_ENDPOINTS.DSH.CATEGORIES': '/dls/categories',
        'API_ENDPOINTS.DSH.PARTNERS': '/dls/partners',
        'API_ENDPOINTS.DSH.PRODUCTS': '/dls/products',
        'API_ENDPOINTS.WLT.WALLET': '/wlt/wallet',
        'API_ENDPOINTS.WLT.BALANCE': '/wlt/wallet/balance',
        'API_ENDPOINTS.WLT.TRANSACTIONS': '/wlt/wallet/transactions',
        'API_ENDPOINTS.WLT.PAYMENT_METHODS': '/wlt/wallet/payment-methods',
        'API_ENDPOINTS.WLT.INTENTS': '/wlt/intents',
        'API_ENDPOINTS.KNZ.LISTINGS': '/knz/listings',
        'API_ENDPOINTS.KNZ.ORDERS': '/knz/orders',
        'API_ENDPOINTS.KNZ.CATEGORIES': '/knz/categories',
        'API_ENDPOINTS.KNZ.FAVORITES': '/knz/favorites',
        'API_ENDPOINTS.KNZ.MESSAGES': '/knz/messages',
        'API_ENDPOINTS.PROFILE.PROFILE': '/profile',
        'API_ENDPOINTS.PROFILE.SETTINGS': '/profile/settings',
        'API_ENDPOINTS.PROFILE.ADDRESSES': '/profile/addresses',
        'API_ENDPOINTS.NOTIFICATIONS.CENTER': '/notifications',
        'API_ENDPOINTS.NOTIFICATIONS.SETTINGS': '/notifications/settings',
        'API_ENDPOINTS.AUTH.LOGIN': '/auth/login',
        'API_ENDPOINTS.AUTH.PROFILE': '/auth/profile',
        'API_ENDPOINTS.USER.HOME': '/user/home',
    })

    # Function-based endpoints (simplified)
    func_endpoints = {
        'API_ENDPOINTS.AMN.TRIP_DETAILS': '/amn/trips/{id}',
        'API_ENDPOINTS.AMN.TRIP_TRACKING': '/amn/trips/{id}/tracking',
        'API_ENDPOINTS.AMN.TRIP_RATE': '/amn/trips/{id}/rating',
        'API_ENDPOINTS.AMN.TRIP_SOS': '/amn/trips/{id}/sos',
        'API_ENDPOINTS.ARB.BOOKING_DETAILS': '/arb/bookings/{id}',
        'API_ENDPOINTS.ARB.BOOKING_CHAT': '/arb/bookings/{id}/chat/messages',
        'API_ENDPOINTS.ARB.ESCROW_STATUS': '/arb/bookings/{id}/escrow',
        'API_ENDPOINTS.DSH.ORDER_DETAILS': '/dls/orders/{id}',
        'API_ENDPOINTS.DSH.ORDER_TRACKING': '/dls/orders/{id}/tracking',
        'API_ENDPOINTS.DSH.ORDER_TIMELINE': '/dls/orders/{id}/timeline',
        'API_ENDPOINTS.DSH.ORDER_ETA': '/dls/orders/{id}/eta',
        'API_ENDPOINTS.DSH.ORDER_CANCEL': '/dls/orders/{id}/cancel',
        'API_ENDPOINTS.DSH.ORDER_RECEIPT': '/dls/orders/{id}/receipt',
        'API_ENDPOINTS.DSH.ORDER_FEEDBACK': '/dls/orders/{id}/feedback',
        'API_ENDPOINTS.DSH.ORDER_CHAT': '/dls/orders/{id}/chat/messages',
        'API_ENDPOINTS.DSH.ORDER_CHAT_SEND': '/dls/orders/{id}/chat/messages',
        'API_ENDPOINTS.DSH.CHAT_READ_ACK': '/dls/orders/{id}/chat/read-ack',
        'API_ENDPOINTS.DSH.ORDER_POD': '/dls/orders/{id}/pod/verify',
        'API_ENDPOINTS.DSH.PICKUP_CLOSE': '/dls/orders/{id}/pickup/close',
        'API_ENDPOINTS.DSH.ORDER_NOTES': '/dls/orders/{id}/notes',
        'API_ENDPOINTS.DSH.ORDER_UPDATE': '/dls/orders/{id}',
        'API_ENDPOINTS.DSH.REORDER': '/dls/orders/{id}/reorder',
        'API_ENDPOINTS.DSH.PARTNER_DETAILS': '/dls/partners/{id}',
        'API_ENDPOINTS.DSH.PRODUCT_DETAILS': '/dls/products/{id}',
        'API_ENDPOINTS.WLT.INTENT_DETAILS': '/wlt/intents/{id}',
        'API_ENDPOINTS.WLT.INTENT_CONFIRM': '/wlt/intents/{id}/confirm',
        'API_ENDPOINTS.KNZ.LISTING_DETAILS': '/knz/listings/{id}',
        'API_ENDPOINTS.KNZ.LISTING_UPDATE': '/knz/listings/{id}',
        'API_ENDPOINTS.KNZ.LISTING_REPORT': '/knz/listings/{id}/report',
        'API_ENDPOINTS.KNZ.CHAT_THREAD': '/knz/messages/{id}',
        'API_ENDPOINTS.NOTIFICATIONS.DETAILS': '/notifications/{id}',
    }

    endpoints.update(func_endpoints)

    print(f"Loaded {len(endpoints)} API endpoint mappings")
    return endpoints

def resolve_api_calls_to_actual_urls(api_inventory_file, endpoints_constants):
    """Resolve API calls from constants to actual URLs"""

    resolved_calls = []

    with open(api_inventory_file, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            url = row['url']
            resolved_url = resolve_endpoint(url, endpoints_constants)

            if resolved_url:
                resolved_row = row.copy()
                resolved_row['original_url'] = url
                resolved_row['resolved_url'] = resolved_url
                resolved_row['oas_route_key'] = f"{row['method']} {resolved_url}"

                # Try to find matching OAS operation
                oas_match = find_oas_operation_match(resolved_url, row['method'])
                resolved_row['oas_operation_id'] = oas_match.get('operation_id', '') if oas_match else ''
                resolved_row['oas_match_type'] = 'exact' if oas_match else 'no_match'

                resolved_calls.append(resolved_row)

    print(f"Resolved {len(resolved_calls)} API calls to actual URLs")
    return resolved_calls

def resolve_endpoint(endpoint_ref, constants):
    """Resolve an API_ENDPOINTS reference to actual URL"""

    # Handle simple constants
    if endpoint_ref in constants:
        return constants[endpoint_ref]

    # Handle function calls like API_ENDPOINTS.AMN.TRIP_DETAILS(tripId)
    # Extract the base path and ignore parameters for now
    func_match = re.match(r'(\w+)\([^)]*\)', endpoint_ref)
    if func_match:
        func_name = func_match.group(1)
        if func_name in constants:
            return constants[func_name]

    # Handle template literals with variables
    if '`' in endpoint_ref and '${' in endpoint_ref:
        # Extract base template
        template_match = re.search(r'`([^$]+)\$\{[^}]+\}(.*?)`', endpoint_ref)
        if template_match:
            base_path = template_match.group(1) + template_match.group(2)
            return base_path.rstrip('/')

    # If no resolution found, return original
    return endpoint_ref

def find_oas_operation_match(url, method):
    """Find matching OAS operation for URL and method"""

    # Load OAS operations (in production, cache this)
    oas_file = "contracts/master/Master_OAS_OPERATIONS.csv"
    oas_operations = []

    with open(oas_file, 'r', encoding='utf-8-sig') as f:
        lines = f.readlines()
        data_lines = [line.strip() for line in lines if line.strip() and not line.startswith('#')]
        csv_content = '\n'.join(data_lines)
        reader = csv.DictReader(csv_content.split('\n'))

        for row in reader:
            operation_id = row.get('operation_id', '').strip()
            if operation_id:
                route_key = f"{row.get('method', '')} {row.get('path', '')}"
                row['route_key'] = route_key
                oas_operations.append(row)

    # Look for exact match
    target_route_key = f"{method} {url}"
    for op in oas_operations:
        if op['route_key'] == target_route_key:
            return op

    # Look for parameter match (normalize {id} vs :id)
    normalized_target = target_route_key.replace('/{id}', '/:id').replace('/{wildcard}', '/*')
    for op in oas_operations:
        normalized_op = op['route_key'].replace('/{id}', '/:id').replace('/{wildcard}', '/*')
        if normalized_op == normalized_target:
            return op

    return None

def create_resolved_api_report(resolved_calls, app_name):
    """Create report of resolved API calls"""

    report_file = f"reports/parity/{app_name}_api_endpoints_resolved.csv"
    summary_file = f"reports/parity/{app_name}_api_endpoints_summary.md"

    os.makedirs(os.path.dirname(report_file), exist_ok=True)

    # CSV Report
    # Get all fieldnames from the data
    if resolved_calls:
        all_fieldnames = set()
        for call in resolved_calls:
            all_fieldnames.update(call.keys())
        fieldnames = sorted(list(all_fieldnames))
    else:
        fieldnames = ['app', 'method', 'original_url', 'resolved_url', 'oas_route_key',
                     'oas_operation_id', 'oas_match_type', 'file', 'call_type']

    with open(report_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(resolved_calls)

    # Summary Report
    oas_match_counts = {}
    method_counts = {}

    for call in resolved_calls:
        match_type = call.get('oas_match_type', 'unknown')
        method = call.get('method', 'unknown')

        oas_match_counts[match_type] = oas_match_counts.get(match_type, 0) + 1
        method_counts[method] = method_counts.get(method, 0) + 1

    with open(summary_file, 'w', encoding='utf-8') as f:
        f.write(f'# {app_name.upper()} API Endpoints Resolution Summary\n\n')
        f.write(f'**Total API Calls:** {len(resolved_calls)}\n\n')
        f.write('## OAS Match Status\n\n')
        for match_type, count in sorted(oas_match_counts.items()):
            f.write(f'- **{match_type}:** {count} calls\n')
        f.write('\n')

        f.write('## HTTP Methods Used\n\n')
        for method, count in sorted(method_counts.items()):
            f.write(f'- **{method}:** {count} calls\n')
        f.write('\n')

        f.write('## Top Unmatched Endpoints\n\n')
        unmatched = [call for call in resolved_calls if call.get('oas_match_type') == 'no_match']
        for call in unmatched[:10]:  # Top 10
            f.write(f'- `{call["method"]} {call["resolved_url"]}`\n')
        f.write('\n')

        if unmatched:
            f.write(f'**Note:** {len(unmatched)} endpoints need OAS documentation\n\n')

    print(f"Created resolved API report: {report_file}")
    print(f"Created summary: {summary_file}")

    return {
        'total_calls': len(resolved_calls),
        'matched_oas': len([c for c in resolved_calls if c.get('oas_match_type') == 'exact']),
        'unmatched_oas': len([c for c in resolved_calls if c.get('oas_match_type') == 'no_match']),
        'match_percentage': len([c for c in resolved_calls if c.get('oas_match_type') == 'exact']) / len(resolved_calls) * 100 if resolved_calls else 0
    }

def main():
    """Main resolution function"""
    print("Phase 12 - Resolve API Endpoints to Actual URLs")
    print("=" * 60)

    # Load API endpoints constants
    endpoints_constants = load_api_endpoints_constants()

    # Resolve API calls for all frontend apps
    all_resolved_calls = []

    app_files = [
        'app-user',
        'app-partner',
        'app-captain',
        'app-field',
        'webapp',
        'partner-portal'
    ]

    for app_name in app_files:
        inventory_file = f"reports/parity/{app_name}_api_inventory.csv"
        if os.path.exists(inventory_file):
            print(f"Resolving endpoints for {app_name}...")
            resolved_calls = resolve_api_calls_to_actual_urls(inventory_file, endpoints_constants)

            # Add app name to each call
            for call in resolved_calls:
                call['app'] = app_name

            all_resolved_calls.extend(resolved_calls)

            # Create app-specific report
            create_resolved_api_report(resolved_calls, app_name)

    # Create master report
    master_stats = create_resolved_api_report(all_resolved_calls, 'ALL_FRONTEND_APPS_MASTER')

    print("\nMaster Resolution Summary:")
    print(f"  Total Resolved API Calls: {master_stats['total_calls']}")
    print(f"  Matched OAS Operations: {master_stats['matched_oas']}")
    print(f"  Unmatched Endpoints: {master_stats['unmatched_oas']}")
    print(f"  Match Percentage: {master_stats['match_percentage']:.1f}%")

if __name__ == "__main__":
    main()
