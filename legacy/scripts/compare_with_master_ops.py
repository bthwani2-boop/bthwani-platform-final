#!/usr/bin/env python3
"""
Compare extracted operations with master-ops files to identify gaps.
"""

import csv
import json
from pathlib import Path
from typing import Dict, List, Set

def load_master_operations() -> Dict[str, List]:
    """Load existing operations from master-ops files."""
    master_ops = {
        'oas_operations': [],
        'traceability': [],
        'screens': [],
        'runtime_vars': []
    }

    # Load Master_OAS_OPERATIONS.csv
    try:
        with open('registry/master-ops/Master_OAS_OPERATIONS.csv', 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            master_ops['oas_operations'] = list(reader)
        print(f"Loaded {len(master_ops['oas_operations'])} operations from Master_OAS_OPERATIONS.csv")
    except Exception as e:
        print(f"Error loading Master_OAS_OPERATIONS.csv: {e}")

    # Load Master_TRACEABILITY.csv
    try:
        with open('registry/master-ops/Master_TRACEABILITY.csv', 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            master_ops['traceability'] = list(reader)
        print(f"Loaded {len(master_ops['traceability'])} traceability entries from Master_TRACEABILITY.csv")
    except Exception as e:
        print(f"Error loading Master_TRACEABILITY.csv: {e}")

    # Load Master_SCREENS_CATALOG.csv
    try:
        with open('registry/master-ops/Master_SCREENS_CATALOG.csv', 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            master_ops['screens'] = list(reader)
        print(f"Loaded {len(master_ops['screens'])} screens from Master_SCREENS_CATALOG.csv")
    except Exception as e:
        print(f"Error loading Master_SCREENS_CATALOG.csv: {e}")

    # Load Master_RUNTIME_VARS_CATALOG.csv
    try:
        with open('registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv', 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            master_ops['runtime_vars'] = list(reader)
        print(f"Loaded {len(master_ops['runtime_vars'])} runtime vars from Master_RUNTIME_VARS_CATALOG.csv")
    except Exception as e:
        print(f"Error loading Master_RUNTIME_VARS_CATALOG.csv: {e}")

    return master_ops

def load_extracted_operations() -> Dict[str, List]:
    """Load all extracted operations."""
    extracted = {
        'controller_routes': [],
        'openapi_operations': [],
        'app_api_calls': []
    }

    # Load controller routes
    try:
        with open('all_extracted_routes.csv', 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            extracted['controller_routes'] = list(reader)
        print(f"Loaded {len(extracted['controller_routes'])} controller routes")
    except Exception as e:
        print(f"Error loading controller routes: {e}")

    # Load OpenAPI operations
    try:
        with open('all_openapi_operations.csv', 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            extracted['openapi_operations'] = list(reader)
        print(f"Loaded {len(extracted['openapi_operations'])} OpenAPI operations")
    except Exception as e:
        print(f"Error loading OpenAPI operations: {e}")

    # Load app API calls
    try:
        with open('all_app_api_calls.csv', 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            extracted['app_api_calls'] = list(reader)
        print(f"Loaded {len(extracted['app_api_calls'])} app API calls")
    except Exception as e:
        print(f"Error loading app API calls: {e}")

    return extracted

def normalize_path(path: str) -> str:
    """Normalize path for comparison."""
    if not path.startswith('/'):
        path = '/' + path
    # Remove duplicate slashes
    while '//' in path:
        path = path.replace('//', '/')
    return path

def find_missing_operations(master_ops: Dict, extracted_ops: Dict) -> Dict:
    """Find operations that exist in extracted data but not in master-ops."""
    missing = {
        'oas_operations': [],
        'traceability': [],
        'screens': [],
        'runtime_vars': []
    }

    # Create sets for quick lookup
    existing_oas_operation_ids = {op.get('OperationId', '') for op in master_ops['oas_operations'] if op.get('OperationId')}
    existing_traceability_screens = {entry.get('ScreenId', '') for entry in master_ops['traceability'] if entry.get('ScreenId')}

    # Check OpenAPI operations
    for op in extracted_ops['openapi_operations']:
        operation_id = op.get('OperationId', '')
        if operation_id and operation_id not in existing_oas_operation_ids:
            missing['oas_operations'].append(op)

    # Check controller routes - these might need traceability entries
    for route in extracted_ops['controller_routes']:
        path = route.get('path', '')
        method = route.get('method', '')
        if path and method:
            # Create operation ID pattern
            service = route.get('service', 'unknown').replace('srv-', '')
            operation_id = f"{service}_{path.replace('/', '_').replace('{', '').replace('}', '').replace(':', '').strip('_')}_{method.lower()}"

            if operation_id not in existing_oas_operation_ids:
                missing['oas_operations'].append({
                    'SourceFile': route.get('source_file', ''),
                    'Kind': 'CONTROLLER',
                    'Hub': 'BThwani Platform API',
                    'Method': method,
                    'Path': path,
                    'OperationId': operation_id,
                    'ServiceTag': service.upper()
                })

    # Check app API calls - these might indicate missing screens or traceability
    app_screens = set()
    for call in extracted_ops['app_api_calls']:
        app = call.get('app', '')
        service = call.get('service', '')
        endpoint = call.get('endpoint_name', '')
        if app and service and endpoint:
            screen_id = f"{app}:{service}/{endpoint}".upper()
            app_screens.add(screen_id)

    for screen_id in app_screens:
        if screen_id not in existing_traceability_screens:
            missing['traceability'].append({
                'SourceFile': 'extracted_from_apps',
                'SourceType': 'APP_API_CALL',
                'Surface': screen_id,
                'ScreenId': screen_id,
                'OperationId': '',
                'Method': '',
                'Path': '',
                'Interaction': 'api_call',
                'surfaceId': screen_id
            })

    return missing

def main():
    """Main comparison function."""
    print("Loading master operations...")
    master_ops = load_master_operations()

    print("\nLoading extracted operations...")
    extracted_ops = load_extracted_operations()

    print("\nFinding missing operations...")
    missing_ops = find_missing_operations(master_ops, extracted_ops)

    # Save missing operations
    with open('missing_oas_operations.csv', 'w', newline='', encoding='utf-8') as f:
        if missing_ops['oas_operations']:
            writer = csv.DictWriter(f, fieldnames=missing_ops['oas_operations'][0].keys())
            writer.writeheader()
            writer.writerows(missing_ops['oas_operations'])

    with open('missing_traceability.csv', 'w', newline='', encoding='utf-8') as f:
        if missing_ops['traceability']:
            writer = csv.DictWriter(f, fieldnames=missing_ops['traceability'][0].keys())
            writer.writeheader()
            writer.writerows(missing_ops['traceability'])

    # Print summary
    print("\n" + "="*50)
    print("COMPARISON SUMMARY")
    print("="*50)
    print(f"Existing OAS Operations: {len(master_ops['oas_operations'])}")
    print(f"Existing Traceability Entries: {len(master_ops['traceability'])}")
    print(f"Existing Screens: {len(master_ops['screens'])}")
    print(f"Existing Runtime Vars: {len(master_ops['runtime_vars'])}")
    print()
    print(f"Extracted Controller Routes: {len(extracted_ops['controller_routes'])}")
    print(f"Extracted OpenAPI Operations: {len(extracted_ops['openapi_operations'])}")
    print(f"Extracted App API Calls: {len(extracted_ops['app_api_calls'])}")
    print()
    print(f"Missing OAS Operations: {len(missing_ops['oas_operations'])}")
    print(f"Missing Traceability Entries: {len(missing_ops['traceability'])}")
    print()
    print("Results saved to:")
    print("- missing_oas_operations.csv")
    print("- missing_traceability.csv")

if __name__ == '__main__':
    main()
