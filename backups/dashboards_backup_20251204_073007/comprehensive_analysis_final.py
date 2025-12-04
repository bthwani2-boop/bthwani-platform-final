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
        print(f"Error loading YAML {file_path}: {e}")
        return None

def load_json_file(file_path):
    """Load and parse JSON file"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read().strip()
            if not content:
                return []
            return json.loads(content)
    except Exception as e:
        print(f"Error loading JSON {file_path}: {e}")
        return []

def load_csv_file(file_path):
    """Load and parse CSV file"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read().strip()
            if not content:
                return []
            return list(csv.DictReader(content.splitlines()))
    except Exception as e:
        print(f"Error loading CSV {file_path}: {e}")
        return []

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
        if not row or not isinstance(row, dict):
            continue
        screen_id = row.get('screen_id', '')
        if not screen_id or not screen_id.strip():
            continue
        screen = {
            'screen_id': screen_id,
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
        if not row or not isinstance(row, dict):
            continue
        screen_id = row.get('screen_id', '')
        if not screen_id or not screen_id.strip():
            continue
        trace = {
            'surface_id': row.get('surface_id', ''),
            'screen_id': screen_id,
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
        if not var.get('var_key', '').strip():
            continue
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
    """Find all data files in dashboards directory recursively"""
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
    print("=== Comprehensive analysis of all dashboards files ===\n")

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

    # Remove duplicates
    print("\nRemoving duplicates...")

    # Remove duplicate operations
    operations_dict = {}
    for op in all_operations:
        key = op['operation_id']
        if key not in operations_dict:
            operations_dict[key] = op
    unique_operations = list(operations_dict.values())

    # Remove duplicate screens
    screens_dict = {}
    for screen in all_screens:
        key = screen['screen_id']
        if key not in screens_dict:
            screens_dict[key] = screen
    unique_screens = list(screens_dict.values())

    # Remove duplicate traces
    traces_dict = {}
    for trace in all_traces:
        key = (trace['surface_id'], trace['screen_id'], trace['action_id'])
        if key not in traces_dict:
            traces_dict[key] = trace
    unique_traces = list(traces_dict.values())

    # Remove duplicate vars
    vars_dict = {}
    for var in all_vars:
        key = var['var_key']
        if key not in vars_dict:
            vars_dict[key] = var
    unique_vars = list(vars_dict.values())

    print("\n=== Final Results ===")
    print(f"Unique API operations: {len(unique_operations)}")
    print(f"Unique screens: {len(unique_screens)}")
    print(f"Unique traces: {len(unique_traces)}")
    print(f"Unique variables: {len(unique_vars)}")

    # Save results
    print("\nSaving results...")

    # Save operations
    with open('final_operations.json', 'w', encoding='utf-8') as f:
        json.dump(unique_operations, f, ensure_ascii=False, indent=2)

    # Save screens
    with open('final_screens.json', 'w', encoding='utf-8') as f:
        json.dump(unique_screens, f, ensure_ascii=False, indent=2)

    # Save traces
    with open('final_traces.json', 'w', encoding='utf-8') as f:
        json.dump(unique_traces, f, ensure_ascii=False, indent=2)

    # Save vars
    with open('final_vars.json', 'w', encoding='utf-8') as f:
        json.dump(unique_vars, f, ensure_ascii=False, indent=2)

    print("Results saved successfully!")

if __name__ == "__main__":
    main()
