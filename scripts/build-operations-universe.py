#!/usr/bin/env python3
"""
Operations Universe Builder - Phase 2
Merges all extracted operations into Master_OPERATIONS_UNIVERSE.csv
"""

import os
import csv
from datetime import datetime

def load_csv_with_fallback(file_path):
    """Load CSV with proper encoding handling"""
    encodings = ['utf-8', 'utf-8-sig', 'latin-1']
    for encoding in encodings:
        try:
            with open(file_path, 'r', encoding=encoding) as f:
                reader = csv.DictReader(f)
                return list(reader)
        except UnicodeDecodeError:
            continue
    raise UnicodeDecodeError(f"Could not decode {file_path} with any encoding")

def transform_backend_routes(routes_data):
    """Transform backend routes to universe format"""
    if not routes_data:
        return []

    universe_ops = []
    for row in routes_data:
        op = {
            'op_uid': row['op_uid'],
            'op_type': 'backend_route',
            'service_code': row['service_code'],
            'http_method': row['http_method'],
            'path_or_route': row['path'],
            'surface_id': '',
            'dashboard_tab_id': '',
            'action_id': '',
            'source_file': row['source_file'],
            'is_from_openapi': 'false',
            'is_from_code': 'true',
            'is_from_ui': 'false',
            'extracted_at': row['extracted_at']
        }
        universe_ops.append(op)

    return universe_ops

def transform_openapi_operations(ops_data):
    """Transform OpenAPI operations to universe format"""
    if not ops_data:
        return []

    universe_ops = []
    for row in ops_data:
        # Extract dashboard tab from x-dashboardTab if present
        dashboard_tab = row.get('dashboard_tab_id', '') if row.get('dashboard_tab_id') else ''

        op = {
            'op_uid': row['op_uid'],
            'op_type': 'api',
            'service_code': row['service_code'],
            'http_method': row['http_method'],
            'path_or_route': row['path'],
            'surface_id': row.get('surface_id', ''),
            'dashboard_tab_id': dashboard_tab,
            'action_id': '',
            'source_file': row['source_file'],
            'is_from_openapi': 'true',
            'is_from_code': 'false',
            'is_from_ui': 'false',
            'extracted_at': row['extracted_at']
        }
        universe_ops.append(op)

    return universe_ops

def transform_frontend_routes(routes_data):
    """Transform frontend routes to universe format"""
    if not routes_data:
        return []

    universe_ops = []
    for row in routes_data:
        op = {
            'op_uid': row['op_uid'],
            'op_type': 'frontend_route',
            'service_code': row.get('service_hint', 'UNKNOWN'),
            'http_method': '',
            'path_or_route': row['route'],
            'surface_id': row['surface_id'],
            'dashboard_tab_id': '',
            'action_id': '',
            'source_file': row['source_file'],
            'is_from_openapi': 'false',
            'is_from_code': 'true',
            'is_from_ui': 'false',
            'extracted_at': row['extracted_at']
        }
        universe_ops.append(op)

    return universe_ops

def transform_dashboard_actions(actions_data):
    """Transform dashboard actions to universe format"""
    if not actions_data:
        return []

    universe_ops = []
    for row in actions_data:
        op = {
            'op_uid': row['op_uid'],
            'op_type': 'dashboard_action',
            'service_code': row['related_service'],
            'http_method': '',
            'path_or_route': '',
            'surface_id': '',
            'dashboard_tab_id': row['tab_id'],
            'action_id': row['action_id'],
            'source_file': row['source_file'],
            'is_from_openapi': 'false',
            'is_from_code': 'false',
            'is_from_ui': 'true',
            'extracted_at': row['extracted_at']
        }
        universe_ops.append(op)

    return universe_ops

def transform_background_operations(bg_data):
    """Transform background operations to universe format"""
    if not bg_data:
        return []

    universe_ops = []
    for row in bg_data:
        op = {
            'op_uid': row['op_uid'],
            'op_type': row['op_type'],
            'service_code': row['service_code'],
            'http_method': '',
            'path_or_route': '',
            'surface_id': '',
            'dashboard_tab_id': '',
            'action_id': '',
            'source_file': row['source_file'],
            'is_from_openapi': 'false',
            'is_from_code': 'true',
            'is_from_ui': 'false',
            'extracted_at': row['extracted_at']
        }
        universe_ops.append(op)

    return universe_ops

def generate_gap_reports(all_operations):
    """Generate reports on gaps and overlaps"""
    os.makedirs("reports/gaps", exist_ok=True)

    # Operations only in OpenAPI
    openapi_only = [op for op in all_operations if op['is_from_openapi'] == 'true' and op['is_from_code'] == 'false']
    write_csv_report("reports/gaps/operations_openapi_only.csv", openapi_only)

    # Operations only in code (backend/frontend)
    code_only = [op for op in all_operations if op['is_from_openapi'] == 'false' and op['is_from_code'] == 'true']
    write_csv_report("reports/gaps/operations_code_only.csv", code_only)

    # Operations only in UI (dashboard actions)
    ui_only = [op for op in all_operations if op['is_from_ui'] == 'true']
    write_csv_report("reports/gaps/operations_ui_only.csv", ui_only)

    # Frontend routes without backend API
    frontend_routes = [op for op in all_operations if op['op_type'] == 'frontend_route']
    api_operations = [op for op in all_operations if op['op_type'] == 'api']

    frontend_without_api = []
    for frontend_op in frontend_routes:
        has_api = any(api_op['service_code'] == frontend_op['service_code'] for api_op in api_operations)
        if not has_api:
            frontend_without_api.append(frontend_op)

    if frontend_without_api:
        write_csv_report("reports/gaps/frontend_without_api.csv", frontend_without_api)

    # Summary report
    summary = {
        'total_operations': len(all_operations),
        'api_operations': len([op for op in all_operations if op['op_type'] == 'api']),
        'backend_routes': len([op for op in all_operations if op['op_type'] == 'backend_route']),
        'frontend_routes': len([op for op in all_operations if op['op_type'] == 'frontend_route']),
        'dashboard_actions': len([op for op in all_operations if op['op_type'] == 'dashboard_action']),
        'background_operations': len([op for op in all_operations if op['op_type'] in ['cron_job', 'job_service', 'webhook', 'batch', 'worker']]),
        'openapi_only': len(openapi_only),
        'code_only': len(code_only),
        'ui_only': len(ui_only)
    }

    with open("reports/gaps/gap_summary.txt", 'w', encoding='utf-8') as f:
        f.write("OPERATIONS UNIVERSE GAP ANALYSIS\n")
        f.write("=" * 40 + "\n\n")
        for key, value in summary.items():
            f.write(f"{key}: {value}\n")

    return summary

def write_csv_report(file_path, operations):
    """Write operations list to CSV file"""
    if not operations:
        return

    fieldnames = operations[0].keys()
    with open(file_path, 'w', newline='', encoding='utf-8') as csvfile:
        writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(operations)

def remove_duplicates_by_uid(operations):
    """Remove duplicates based on op_uid, keeping the first occurrence"""
    seen_uids = set()
    unique_ops = []

    for op in operations:
        if op['op_uid'] not in seen_uids:
            seen_uids.add(op['op_uid'])
            unique_ops.append(op)

    return unique_ops

def sort_by_uid(operations):
    """Sort operations by op_uid"""
    return sorted(operations, key=lambda x: x['op_uid'])

def main():
    print("Starting Operations Universe build...")

    # Load all raw data
    data_files = {
        'backend_routes': "reports/extract/routes_backend_raw.csv",
        'openapi_operations': "reports/extract/openapi_operations_raw.csv",
        'frontend_routes': "reports/extract/routes_frontend_raw.csv",
        'dashboard_actions': "reports/extract/dash_actions_raw.csv",
        'background_operations': "reports/extract/background_operations_raw.csv"
    }

    all_operations = []

    for name, file_path in data_files.items():
        if os.path.exists(file_path):
            print(f"Loading {name} from {file_path}")
            data = load_csv_with_fallback(file_path)

            if name == 'backend_routes':
                transformed = transform_backend_routes(data)
            elif name == 'openapi_operations':
                transformed = transform_openapi_operations(data)
            elif name == 'frontend_routes':
                transformed = transform_frontend_routes(data)
            elif name == 'dashboard_actions':
                transformed = transform_dashboard_actions(data)
            elif name == 'background_operations':
                transformed = transform_background_operations(data)

            all_operations.extend(transformed)
            print(f"  Transformed {len(transformed)} {name} operations")
        else:
            print(f"Warning: {file_path} not found, skipping {name}")

    # Remove duplicates and sort
    if all_operations:
        unique_operations = remove_duplicates_by_uid(all_operations)
        sorted_operations = sort_by_uid(unique_operations)

        # Generate gap reports
        gap_summary = generate_gap_reports(sorted_operations)

        # Write to master file
        master_file = "registry/master/Master_OPERATIONS_UNIVERSE.csv"
        write_csv_report(master_file, sorted_operations)

        print(f"\nOperations Universe Summary:")
        print(f"Total operations: {len(sorted_operations)}")
        print(f"API operations: {gap_summary['api_operations']}")
        print(f"Backend routes: {gap_summary['backend_routes']}")
        print(f"Frontend routes: {gap_summary['frontend_routes']}")
        print(f"Dashboard actions: {gap_summary['dashboard_actions']}")
        print(f"Background operations: {gap_summary['background_operations']}")
        print(f"\nGap Analysis:")
        print(f"OpenAPI only: {gap_summary['openapi_only']}")
        print(f"Code only: {gap_summary['code_only']}")
        print(f"UI only: {gap_summary['ui_only']}")
        print(f"\nMaster file: {master_file}")
        print("Gap reports: reports/gaps/")

    else:
        print("No data files found!")

if __name__ == "__main__":
    main()
