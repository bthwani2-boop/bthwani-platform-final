#!/usr/bin/env python3
"""
Traceability Rebuilder - Phase 4
Rebuilds Master_TRACEABILITY.csv from scratch with proper linking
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

def write_csv_report(file_path, operations):
    """Write operations list to CSV file"""
    if not operations:
        return

    fieldnames = operations[0].keys()
    with open(file_path, 'w', newline='', encoding='utf-8') as csvfile:
        writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(operations)

def load_existing_traceability():
    """Load existing traceability data to preserve any manual entries"""
    file_path = "registry/master-ops/Master_TRACEABILITY.csv"
    if os.path.exists(file_path):
        try:
            return load_csv_with_fallback(file_path)
        except:
            print(f"Warning: Could not load existing traceability from {file_path}")
    return []

def rebuild_traceability(mappings_data, operations_data, runtime_vars_data):
    """Rebuild traceability from mappings and additional data"""
    traceability_entries = []

    # Group runtime variables by service
    vars_by_service = {}
    for var in runtime_vars_data:
        service = var.get('Service', '')
        if service not in vars_by_service:
            vars_by_service[service] = []
        vars_by_service[service].append(var)

    # Create traceability entries from mappings
    for mapping in mappings_data:
        screen_id = mapping['screen_id']
        op_uid = mapping['op_uid']
        service_code = mapping['service_code']
        surface_id = mapping['surface_id']
        dashboard_tab_id = mapping['dashboard_tab_id']

        # Find operation details
        operation = next((op for op in operations_data if op['op_uid'] == op_uid), None)
        if not operation:
            continue

        # Find related runtime variables
        related_vars = vars_by_service.get(service_code, [])

        # Create traceability entry
        trace_entry = {
            'trace_id': f"TRACE_{screen_id}_{op_uid}".replace(':', '_').replace('.', '_'),
            'service_code': service_code,
            'op_uid': op_uid,
            'screen_id': screen_id,
            'surface_id': surface_id,
            'dashboard_tab_id': dashboard_tab_id,
            'runtime_var_key': ','.join([var.get('Key', '') for var in related_vars[:3]]),  # Limit to 3 vars
            'feature_flag_key': '',  # Would need additional logic
            'notes': f"Auto-generated from mapping. Op type: {operation['op_type']}",
            'created_at': datetime.now().isoformat(),
            'last_updated': datetime.now().isoformat()
        }

        traceability_entries.append(trace_entry)

    # Add entries for operations without screens (background operations, etc.)
    mapped_op_uids = set(mapping['op_uid'] for mapping in mappings_data)

    for operation in operations_data:
        if operation['op_uid'] not in mapped_op_uids:
            # These are operations without UI screens (background jobs, internal APIs, etc.)
            trace_entry = {
                'trace_id': f"TRACE_NO_SCREEN_{operation['op_uid']}".replace(':', '_').replace('.', '_'),
                'service_code': operation['service_code'],
                'op_uid': operation['op_uid'],
                'screen_id': '',  # No screen
                'surface_id': operation['surface_id'],
                'dashboard_tab_id': operation['dashboard_tab_id'],
                'runtime_var_key': ','.join([var.get('Key', '') for var in vars_by_service.get(operation['service_code'], [])[:3]]),
                'feature_flag_key': '',
                'notes': f"Background/internal operation. Op type: {operation['op_type']}",
                'created_at': datetime.now().isoformat(),
                'last_updated': datetime.now().isoformat()
            }
            traceability_entries.append(trace_entry)

    return traceability_entries

def validate_traceability_completeness(traceability_data, operations_data, screens_data):
    """Validate that traceability covers all operations and screens"""

    # Operations in traceability
    traced_op_uids = set(entry['op_uid'] for entry in traceability_data)

    # Operations not in traceability
    ops_not_traced = [
        op for op in operations_data
        if op['op_uid'] not in traced_op_uids
    ]

    # Screens in traceability
    traced_screen_ids = set(entry['screen_id'] for entry in traceability_data if entry['screen_id'])

    # Screens not in traceability
    screens_not_traced = [
        screen for screen in screens_data
        if screen['ScreenId'] not in traced_screen_ids and screen['ScreenId']
    ]

    return ops_not_traced, screens_not_traced

def main():
    print("Starting Traceability rebuild...")

    # Load data
    mappings_file = "reports/mapping/screens_to_ops.csv"
    operations_file = "registry/master/Master_OPERATIONS_UNIVERSE.csv"
    runtime_vars_file = "registry/master/Master_RUNTIME_VARS_CATALOG.csv"
    screens_file = "registry/master/Master_SCREENS_CATALOG.csv"

    required_files = [operations_file, runtime_vars_file, screens_file]
    for file_path in required_files:
        if not os.path.exists(file_path):
            print(f"Error: Required file {file_path} not found")
            return

    print("Loading operations universe...")
    operations_data = load_csv_with_fallback(operations_file)

    print("Loading runtime variables...")
    runtime_vars_data = load_csv_with_fallback(runtime_vars_file)

    print("Loading screens catalog...")
    screens_data = load_csv_with_fallback(screens_file)

    # Load mappings (may not exist if Phase 3 wasn't run)
    mappings_data = []
    if os.path.exists(mappings_file):
        print("Loading screen-operation mappings...")
        mappings_data = load_csv_with_fallback(mappings_file)
    else:
        print(f"Warning: {mappings_file} not found, proceeding without mappings")

    print(f"Loaded {len(operations_data)} operations, {len(runtime_vars_data)} runtime vars, {len(screens_data)} screens, {len(mappings_data)} mappings")

    # Rebuild traceability
    print("Rebuilding traceability...")
    new_traceability = rebuild_traceability(mappings_data, operations_data, runtime_vars_data)

    # Validate completeness
    print("Validating completeness...")
    ops_not_traced, screens_not_traced = validate_traceability_completeness(new_traceability, operations_data, screens_data)

    # Create reports directory
    os.makedirs("reports/traceability", exist_ok=True)

    # Write new traceability file
    master_file = "registry/master/Master_TRACEABILITY.csv"
    write_csv_report(master_file, new_traceability)

    # Write validation reports
    ops_not_traced_file = "reports/traceability/operations_not_traced.csv"
    write_csv_report(ops_not_traced_file, ops_not_traced)

    screens_not_traced_file = "reports/traceability/screens_not_traced.csv"
    write_csv_report(screens_not_traced_file, screens_not_traced)

    # Summary report
    summary = {
        'total_operations': len(operations_data),
        'total_screens': len(screens_data),
        'total_traceability_entries': len(new_traceability),
        'operations_not_traced': len(ops_not_traced),
        'screens_not_traced': len(screens_not_traced),
        'traceability_coverage_ops': round((len(operations_data) - len(ops_not_traced)) / len(operations_data) * 100, 2) if operations_data else 0,
        'traceability_coverage_screens': round((len(screens_data) - len(screens_not_traced)) / len(screens_data) * 100, 2) if screens_data else 0
    }

    with open("reports/traceability/traceability_summary.txt", 'w', encoding='utf-8') as f:
        f.write("TRACEABILITY REBUILD ANALYSIS\n")
        f.write("=" * 40 + "\n\n")
        for key, value in summary.items():
            f.write(f"{key}: {value}\n")

    print(f"\nTraceability Rebuild Summary:")
    print(f"Total traceability entries: {summary['total_traceability_entries']}")
    print(f"Operations coverage: {summary['traceability_coverage_ops']}%")
    print(f"Screens coverage: {summary['traceability_coverage_screens']}%")
    print(f"Operations not traced: {summary['operations_not_traced']}")
    print(f"Screens not traced: {summary['screens_not_traced']}")
    print(f"\nOutput files:")
    print(f"  New traceability: {master_file}")
    print(f"  Ops not traced: {ops_not_traced_file}")
    print(f"  Screens not traced: {screens_not_traced_file}")
    print(f"  Summary: reports/traceability/traceability_summary.txt")

if __name__ == "__main__":
    main()
