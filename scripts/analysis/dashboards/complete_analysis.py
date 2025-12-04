#!/usr/bin/env python3
import yaml
import json
import csv
import os
from pathlib import Path
from collections import defaultdict

def load_yaml_file(file_path):
    """Load and parse YAML file"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            return yaml.safe_load(f)
    except Exception as e:
        print(f"Error loading {file_path}: {e}")
        return None

def load_json_file(file_path):
    """Load and parse JSON file"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception as e:
        print(f"Error loading {file_path}: {e}")
        return None

def load_csv_file(file_path):
    """Load and parse CSV file"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            return list(csv.DictReader(f))
    except Exception as e:
        print(f"Error loading {file_path}: {e}")
        return None

def extract_openapi_operations(openapi_data, source_file):
    """Extract all operations from OpenAPI spec"""
    operations = []

    if not openapi_data or 'paths' not in openapi_data:
        return operations

    for path, path_data in openapi_data['paths'].items():
        for method, operation_data in path_data.items():
            if isinstance(operation_data, dict) and 'operationId' in operation_data:
                operation = {
                    'operation_id': operation_data['operationId'],
                    'method': method.upper(),
                    'path': path,
                    'description': operation_data.get('description', ''),
                    'tags': operation_data.get('tags', []),
                    'source_file': source_file,
                    'entity_code': operation_data.get('x-entity-code', ''),
                    'action_id': operation_data.get('x-action-id', ''),
                    'rbac_role': operation_data.get('x-rbac-role', ''),
                    'guards': operation_data.get('x-guards', '')
                }
                operations.append(operation)

    return operations

def extract_screens_from_csv(csv_data, source_file):
    """Extract screens from CSV catalog"""
    screens = []

    if not csv_data:
        return screens

    for row in csv_data:
        screen = {
            'screen_id': row.get('screen_id', ''),
            'screen_name_en': row.get('screen_name_en', ''),
            'screen_name_ar': row.get('screen_name_ar', ''),
            'screen_title': row.get('screen_title', ''),
            'screen_title_ar': row.get('screen_title_ar', ''),
            'role': row.get('role', ''),
            'main_endpoint': row.get('main_endpoint', ''),
            'primary_action': row.get('primary_action', ''),
            'related_service': row.get('related_service', ''),
            'service_code': row.get('service_code', ''),
            'section': row.get('section', ''),
            'surface_id': row.get('surface_id', ''),
            'status': row.get('status', ''),
            'source_file': source_file
        }
        screens.append(screen)

    return screens

def extract_traceability_from_csv(csv_data, source_file):
    """Extract traceability from CSV"""
    traces = []

    if not csv_data:
        return traces

    for row in csv_data:
        trace = {
            'surface_id': row.get('surface_id', ''),
            'screen_id': row.get('screen_id', ''),
            'action_id': row.get('action_id', ''),
            'operation_id': row.get('operation_id', ''),
            'method': row.get('method', ''),
            'path': row.get('path', ''),
            'rbac_role': row.get('rbac_role', ''),
            'trace_link_ok': row.get('trace_link_ok', ''),
            'notes': row.get('notes', ''),
            'source_file': source_file
        }
        traces.append(trace)

    return traces

def extract_runtime_vars(json_data, source_file):
    """Extract runtime variables from JSON"""
    vars_list = []

    if not json_data:
        return vars_list

    for var in json_data:
        var_item = {
            'var_key': var.get('var_key', ''),
            'scope': var.get('scope', ''),
            'default_value': var.get('default_value', ''),
            'service_ref': var.get('service_ref', ''),
            'description': var.get('description', ''),
            'status': var.get('status', ''),
            'notes': var.get('notes', ''),
            'source_file': source_file
        }
        vars_list.append(var_item)

    return vars_list

def find_all_data_files():
    """Find all data files in dashboards directory"""
    dashboards_dir = Path(".")

    openapi_files = []
    screens_files = []
    traceability_files = []
    runtime_vars_files = []

    # Find all matching files recursively
    for file_path in dashboards_dir.rglob("*_OpenAPI.yaml"):
        openapi_files.append(file_path)

    for file_path in dashboards_dir.rglob("*_SCREENS_CATALOG.csv"):
        screens_files.append(file_path)

    for file_path in dashboards_dir.rglob("*_TRACEABILITY.csv"):
        traceability_files.append(file_path)

    for file_path in dashboards_dir.rglob("*_RUNTIME_VARS_CATALOG.json"):
        runtime_vars_files.append(file_path)

    return openapi_files, screens_files, traceability_files, runtime_vars_files

def main():
    print("=== Complete analysis of all dashboards files ===\n")

    # Find all data files
    openapi_files, screens_files, traceability_files, runtime_vars_files = find_all_data_files()

    print(f"Found {len(openapi_files)} OpenAPI files")
    print(f"Found {len(screens_files)} SCREENS_CATALOG files")
    print(f"Found {len(traceability_files)} TRACEABILITY files")
    print(f"Found {len(runtime_vars_files)} RUNTIME_VARS files\n")

    # Extract all operations
    all_operations = []
    for file_path in openapi_files:
        print(f"Processing OpenAPI: {file_path.name}")
        data = load_yaml_file(file_path)
        operations = extract_openapi_operations(data, file_path.name)
        all_operations.extend(operations)
        print(f"  Extracted {len(operations)} operations")

    # Extract all screens
    all_screens = []
    for file_path in screens_files:
        print(f"Processing Screens: {file_path.name}")
        data = load_csv_file(file_path)
        screens = extract_screens_from_csv(data, file_path.name)
        all_screens.extend(screens)
        print(f"  Extracted {len(screens)} screens")

    # Extract all traces
    all_traces = []
    for file_path in traceability_files:
        print(f"Processing Traceability: {file_path.name}")
        data = load_csv_file(file_path)
        traces = extract_traceability_from_csv(data, file_path.name)
        all_traces.extend(traces)
        print(f"  Extracted {len(traces)} traces")

    # Extract all runtime vars
    all_vars = []
    for file_path in runtime_vars_files:
        print(f"Processing Runtime Vars: {file_path.name}")
        data = load_json_file(file_path)
        vars_list = extract_runtime_vars(data, file_path.name)
        all_vars.extend(vars_list)
        print(f"  Extracted {len(vars_list)} variables")

    # Save results
    print("\nحفظ النتائج...")

    # Save operations
    with open('complete_operations.json', 'w', encoding='utf-8') as f:
        json.dump(all_operations, f, ensure_ascii=False, indent=2)

    # Save screens
    with open('complete_screens.json', 'w', encoding='utf-8') as f:
        json.dump(all_screens, f, ensure_ascii=False, indent=2)

    # Save traces
    with open('complete_traces.json', 'w', encoding='utf-8') as f:
        json.dump(all_traces, f, ensure_ascii=False, indent=2)

    # Save vars
    with open('complete_vars.json', 'w', encoding='utf-8') as f:
        json.dump(all_vars, f, ensure_ascii=False, indent=2)

    print("\n=== Final Summary ===")
    print(f"Total Operations: {len(all_operations)}")
    print(f"Total Screens: {len(all_screens)}")
    print(f"Total Traces: {len(all_traces)}")
    print(f"Total Variables: {len(all_vars)}")

    # Show operations by source
    print("\n=== Operations by Source ===")
    operations_by_source = defaultdict(int)
    for op in all_operations:
        operations_by_source[op['source_file']] += 1

    for source, count in sorted(operations_by_source.items()):
        print(f"  {source}: {count} operations")

    print("\n=== Screens by Source ===")
    screens_by_source = defaultdict(int)
    for screen in all_screens:
        screens_by_source[screen['source_file']] += 1

    for source, count in sorted(screens_by_source.items()):
        print(f"  {source}: {count} screens")

if __name__ == "__main__":
    main()
