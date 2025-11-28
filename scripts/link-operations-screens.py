#!/usr/bin/env python3
"""
Operations to Screens Linker - Phase 3
Links operations to screens and surfaces, validates coverage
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

def create_screen_operation_mapping(screens_data, operations_data):
    """Create mapping between screens and operations"""
    mappings = []

    # Group operations by service
    operations_by_service = {}
    for op in operations_data:
        service = op['service_code']
        if service not in operations_by_service:
            operations_by_service[service] = []
        operations_by_service[service].append(op)

    # Group operations by surface
    operations_by_surface = {}
    for op in operations_data:
        surface = op['surface_id']
        if surface and surface not in operations_by_surface:
            operations_by_surface[surface] = []
        if surface:
            operations_by_surface[surface].append(op)

    # Create mappings
    for screen in screens_data:
        screen_id = screen['ScreenId']
        related_service = screen.get('RelatedService', '')
        main_endpoint = screen.get('MainEndpoint', '')

        # Find matching operations
        matching_ops = []

        # Match by service
        if related_service and related_service in operations_by_service:
            service_ops = operations_by_service[related_service]

            # If there's a main endpoint, try to match it
            if main_endpoint:
                for op in service_ops:
                    if op['path_or_route'] and main_endpoint in op['path_or_route']:
                        matching_ops.append(op)
                        break
                else:
                    # No exact endpoint match, take first API operation for the service
                    api_ops = [op for op in service_ops if op['op_type'] == 'api']
                    if api_ops:
                        matching_ops.append(api_ops[0])
            else:
                # No main endpoint, take first API operation
                api_ops = [op for op in service_ops if op['op_type'] == 'api']
                if api_ops:
                    matching_ops.append(api_ops[0])

        # If no service match, try surface match
        if not matching_ops:
            # Extract surface from screen_id (e.g., 'app-user.something' -> 'USER')
            if '.' in screen_id:
                surface_hint = screen_id.split('.')[0].replace('app-', '').upper()
                if surface_hint in operations_by_surface:
                    surface_ops = operations_by_surface[surface_hint]
                    # Take first frontend route for this surface
                    frontend_ops = [op for op in surface_ops if op['op_type'] == 'frontend_route']
                    if frontend_ops:
                        matching_ops.append(frontend_ops[0])

        # Create mapping entries
        for op in matching_ops:
            mapping = {
                'screen_id': screen_id,
                'op_uid': op['op_uid'],
                'service_code': op['service_code'],
                'surface_id': op['surface_id'],
                'dashboard_tab_id': op['dashboard_tab_id'],
                'op_type': op['op_type'],
                'http_method': op['http_method'],
                'path_or_route': op['path_or_route'],
                'main_endpoint': main_endpoint,
                'related_service': related_service,
                'mapping_confidence': 'high' if main_endpoint and matching_ops else 'medium',
                'created_at': datetime.now().isoformat()
            }
            mappings.append(mapping)

    return mappings

def validate_coverage(screens_data, operations_data, mappings):
    """Validate coverage and generate reports"""

    # Screens without operations
    mapped_screen_ids = set(mapping['screen_id'] for mapping in mappings)
    screens_without_ops = [
        screen for screen in screens_data
        if screen['ScreenId'] not in mapped_screen_ids
    ]

    # Operations that are UI-facing but not mapped to screens
    ui_operations = [
        op for op in operations_data
        if op['op_type'] in ['frontend_route', 'dashboard_action'] or
           (op['op_type'] == 'api' and op['surface_id'])
    ]

    mapped_op_uids = set(mapping['op_uid'] for mapping in mappings)
    ops_without_screens = [
        op for op in ui_operations
        if op['op_uid'] not in mapped_op_uids
    ]

    return screens_without_ops, ops_without_screens

def main():
    print("Starting Operations to Screens linking...")

    # Load data
    screens_file = "registry/master/Master_SCREENS_CATALOG.csv"
    operations_file = "registry/master/Master_OPERATIONS_UNIVERSE.csv"

    if not os.path.exists(screens_file):
        print(f"Error: {screens_file} not found")
        return

    if not os.path.exists(operations_file):
        print(f"Error: {operations_file} not found")
        return

    print(f"Loading screens from {screens_file}")
    screens_data = load_csv_with_fallback(screens_file)

    print(f"Loading operations from {operations_file}")
    operations_data = load_csv_with_fallback(operations_file)

    print(f"Found {len(screens_data)} screens and {len(operations_data)} operations")

    # Create mappings
    print("Creating screen-operation mappings...")
    mappings = create_screen_operation_mapping(screens_data, operations_data)

    # Validate coverage
    print("Validating coverage...")
    screens_without_ops, ops_without_screens = validate_coverage(screens_data, operations_data, mappings)

    # Create reports directory
    os.makedirs("reports/mapping", exist_ok=True)

    # Write mapping file
    mapping_file = "reports/mapping/screens_to_ops.csv"
    write_csv_report(mapping_file, mappings)

    # Write coverage reports
    screens_without_file = "reports/mapping/screens_without_ops.csv"
    write_csv_report(screens_without_file, screens_without_ops)

    ops_without_file = "reports/mapping/ops_without_screens.csv"
    write_csv_report(ops_without_file, ops_without_screens)

    # Summary report
    summary = {
        'total_screens': len(screens_data),
        'total_operations': len(operations_data),
        'total_mappings': len(mappings),
        'screens_without_ops': len(screens_without_ops),
        'ops_without_screens': len(ops_without_screens),
        'coverage_percentage': round((len(mappings) / len(screens_data)) * 100, 2) if screens_data else 0
    }

    with open("reports/mapping/coverage_summary.txt", 'w', encoding='utf-8') as f:
        f.write("SCREEN-OPERATIONS MAPPING COVERAGE ANALYSIS\n")
        f.write("=" * 50 + "\n\n")
        for key, value in summary.items():
            f.write(f"{key}: {value}\n")

    print(f"\nMapping Summary:")
    print(f"Total screens: {summary['total_screens']}")
    print(f"Total mappings: {summary['total_mappings']}")
    print(f"Coverage: {summary['coverage_percentage']}%")
    print(f"Screens without operations: {summary['screens_without_ops']}")
    print(f"Operations without screens: {summary['ops_without_screens']}")
    print(f"\nOutput files:")
    print(f"  Mappings: {mapping_file}")
    print(f"  Screens without ops: {screens_without_file}")
    print(f"  Ops without screens: {ops_without_file}")
    print(f"  Summary: reports/mapping/coverage_summary.txt")

if __name__ == "__main__":
    main()
