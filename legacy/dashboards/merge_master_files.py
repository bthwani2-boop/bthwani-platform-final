#!/usr/bin/env python3
import yaml
import json
import os
import csv
from pathlib import Path
from collections import defaultdict

def load_json_file(file_path):
    """Load and parse JSON file"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception as e:
        print(f"Error loading {file_path}: {e}")
        return None

def load_yaml_file(file_path):
    """Load and parse YAML file"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            return yaml.safe_load(f)
    except Exception as e:
        print(f"Error loading {file_path}: {e}")
        return None

def merge_openapi_specs(all_operations):
    """Merge all operations into master OpenAPI spec"""
    print("Loading master OpenAPI spec...")
    master_file = Path("master/Master_dashboard OpenAPI.yaml")
    master_spec = load_yaml_file(master_file)

    if not master_spec:
        print("Error: Could not load master OpenAPI spec")
        return

    # Create paths structure
    paths = {}
    components = master_spec.get('components', {})

    # Group operations by path
    operations_by_path = defaultdict(dict)
    for op in all_operations:
        operations_by_path[op['path']][op['method'].lower()] = {
            'operationId': op['operation_id'],
            'summary': op['description'][:100] + '...' if len(op['description']) > 100 else op['description'],
            'description': op['description'],
            'tags': op['tags'],
            'x-entity-code': op['entity_code'],
            'x-action-id': op['action_id'],
            'x-rbac-role': op['rbac_role'],
            'x-guards': op['guards'],
            'responses': {
                '200': {'description': 'Success'},
                'default': {'$ref': '#/components/responses/Problem'}
            }
        }

    # Add paths to master spec
    for path, methods in operations_by_path.items():
        if path not in master_spec['paths']:
            master_spec['paths'][path] = methods

    # Save updated master spec
    print(f"Saving merged OpenAPI spec with {len(operations_by_path)} new paths...")
    with open(master_file, 'w', encoding='utf-8') as f:
        yaml.dump(master_spec, f, allow_unicode=True, default_flow_style=False, sort_keys=False)

def merge_screens_catalog(all_screens):
    """Merge all screens into master SCREENS_CATALOG.csv"""
    print("Loading master SCREENS_CATALOG.csv...")
    master_file = Path("master/Master_dashboard SCREENS_CATALOG.csv")

    # Read existing master file
    existing_screens = set()
    if master_file.exists():
        with open(master_file, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                existing_screens.add(row.get('screen_id', ''))

    # Add new screens
    new_screens = []
    for screen in all_screens:
        if screen['screen_id'] not in existing_screens and screen['screen_id'].strip():
            new_screens.append({
                'action_id': '',
                'endpoint': screen.get('main_endpoint', ''),
                'evidence_ref': '',
                'main_components': '',
                'main_endpoint': screen.get('main_endpoint', ''),
                'next_screens': '',
                'notes': f"From {screen['source_file']}",
                'operation_id': '',
                'primary_action': screen.get('primary_action', ''),
                'related_service': screen.get('related_service', ''),
                'role': screen.get('role', ''),
                'route_key': '',
                'screen_id': screen['screen_id'],
                'screen_name_ar': screen.get('screen_name_ar', ''),
                'screen_name_en': screen.get('screen_name_en', ''),
                'screen_title': screen.get('screen_title', ''),
                'screen_title_ar': screen.get('screen_title_ar', ''),
                'section': screen.get('section', ''),
                'service_code': screen.get('service_code', ''),
                'source_file': screen['source_file'],
                'states': '',
                'status': screen.get('status', 'DRAFT'),
                'surface_id': screen.get('surface_id', ''),
                'system_links': ''
            })

    # Append new screens to master file
    if new_screens:
        print(f"Adding {len(new_screens)} new screens...")
        with open(master_file, 'a', encoding='utf-8', newline='') as f:
            writer = csv.DictWriter(f, fieldnames=[
                'action_id', 'endpoint', 'evidence_ref', 'main_components', 'main_endpoint',
                'next_screens', 'notes', 'operation_id', 'primary_action', 'related_service',
                'role', 'route_key', 'screen_id', 'screen_name_ar', 'screen_name_en',
                'screen_title', 'screen_title_ar', 'section', 'service_code', 'source_file',
                'states', 'status', 'surface_id', 'system_links'
            ])
            for screen in new_screens:
                writer.writerow(screen)

def merge_traceability(all_traces):
    """Merge all traces into master TRACEABILITY.csv"""
    print("Loading master TRACEABILITY.csv...")
    master_file = Path("master/Master_dashboard TRACEABILITY.csv")

    # Read existing master file
    existing_traces = set()
    if master_file.exists():
        with open(master_file, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                key = (row.get('surface_id', ''), row.get('screen_id', ''), row.get('action_id', ''))
                existing_traces.add(key)

    # Add new traces
    new_traces = []
    for trace in all_traces:
        key = (trace.get('surface_id', ''), trace.get('screen_id', ''), trace.get('action_id', ''))
        if key not in existing_traces and trace.get('screen_id', '').strip():
            new_traces.append({
                'surface_id': trace.get('surface_id', ''),
                'screen_id': trace.get('screen_id', ''),
                'action_id': trace.get('action_id', ''),
                'operation_id': trace.get('operation_id', ''),
                'method': trace.get('method', ''),
                'path': trace.get('path', ''),
                'rbac_role': trace.get('rbac_role', ''),
                'trace_link_ok': trace.get('trace_link_ok', 'FALSE'),
                'notes': f"{trace.get('notes', '')} [From {trace['source_file']}]"
            })

    # Append new traces to master file
    if new_traces:
        print(f"Adding {len(new_traces)} new traces...")
        with open(master_file, 'a', encoding='utf-8', newline='') as f:
            writer = csv.DictWriter(f, fieldnames=[
                'surface_id', 'screen_id', 'action_id', 'operation_id', 'method',
                'path', 'rbac_role', 'trace_link_ok', 'notes'
            ])
            for trace in new_traces:
                writer.writerow(trace)

def merge_runtime_vars(all_vars):
    """Merge all runtime vars into master RUNTIME_VARS_CATALOG.json"""
    print("Loading master RUNTIME_VARS_CATALOG.json...")
    master_file = Path("master/Master_dashboard RUNTIME_VARS_CATALOG.json")

    # Read existing master file
    existing_vars = []
    if master_file.exists():
        existing_vars = load_json_file(master_file) or []

    # Create set of existing var_keys
    existing_keys = {var.get('var_key', '') for var in existing_vars}

    # Add new vars
    new_vars = []
    for var in all_vars:
        if var.get('var_key', '') not in existing_keys and var.get('var_key', '').strip():
            new_vars.append(var)

    # Combine and save
    merged_vars = existing_vars + new_vars
    print(f"Saving {len(merged_vars)} total variables ({len(new_vars)} new)...")
    with open(master_file, 'w', encoding='utf-8') as f:
        json.dump(merged_vars, f, ensure_ascii=False, indent=2)

def main():
    print("Starting master files merge...")

    # Load extracted data
    all_operations = load_json_file('all_operations.json') or []
    all_screens = load_json_file('all_screens.json') or []
    all_traces = load_json_file('all_traces.json') or []
    all_vars = load_json_file('all_vars.json') or []

    print(f"Loaded {len(all_operations)} operations, {len(all_screens)} screens, {len(all_traces)} traces, {len(all_vars)} vars")

    # Merge each type
    merge_openapi_specs(all_operations)
    merge_screens_catalog(all_screens)
    merge_traceability(all_traces)
    merge_runtime_vars(all_vars)

    print("Master files merge completed!")

if __name__ == "__main__":
    main()

