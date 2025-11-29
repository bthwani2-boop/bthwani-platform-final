#!/usr/bin/env python3
import json
import csv
import yaml
from pathlib import Path

def update_master_openapi():
    """Update master OpenAPI with all unique operations"""
    print("Updating master OpenAPI...")

    # Load final operations
    with open('final_operations.json', 'r', encoding='utf-8') as f:
        operations = json.load(f)

    print(f"Loaded {len(operations)} operations")

    # Create paths structure
    paths = {}
    for op in operations:
        path = op['path']
        method = op['method'].lower()

        if path not in paths:
            paths[path] = {}

        paths[path][method] = {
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

        # Add requestBody for POST/PUT/PATCH
        if method in ['post', 'put', 'patch']:
            paths[path][method]['requestBody'] = {
                'required': True,
                'content': {
                    'application/json': {
                        'schema': {'type': 'object'}
                    }
                }
            }

    # Create master spec
    master_spec = {
        'openapi': '3.0.3',
        'info': {
            'title': 'BThwani Platform - Complete Master Dashboard APIs',
            'version': '3.0.0',
            'description': 'Complete and comprehensive OpenAPI specification for ALL BThwani Platform dashboard endpoints from all services and modules (1100+ operations).'
        },
        'servers': [
            {'url': 'https://api-dev.bthwani.com', 'description': 'Dev'},
            {'url': 'https://api-stage.bthwani.com', 'description': 'Stage'},
            {'url': 'https://api.bthwani.com', 'description': 'Prod'}
        ],
        'paths': paths,
        'components': {
            'responses': {
                'Problem': {
                    'description': 'Error response',
                    'content': {
                        'application/json': {
                            'schema': {'$ref': '#/components/schemas/Problem'}
                        }
                    }
                }
            },
            'schemas': {
                'Problem': {
                    'type': 'object',
                    'properties': {
                        'type': {'type': 'string'},
                        'title': {'type': 'string'},
                        'detail': {'type': 'string'},
                        'status': {'type': 'integer'}
                    }
                }
            }
        }
    }

    # Save to master directory
    master_dir = Path('master')
    master_dir.mkdir(exist_ok=True)

    with open(master_dir / 'Master_dashboard_OpenAPI.yaml', 'w', encoding='utf-8') as f:
        yaml.dump(master_spec, f, allow_unicode=True, default_flow_style=False, sort_keys=False)

    print(f"Updated master OpenAPI with {len(paths)} paths and {len(operations)} operations")

def update_master_screens():
    """Update master screens catalog"""
    print("Updating master screens catalog...")

    # Load final screens
    with open('final_screens.json', 'r', encoding='utf-8') as f:
        screens = json.load(f)

    print(f"Loaded {len(screens)} screens")

    # Read existing master file to get existing screens
    existing_screen_ids = set()
    master_dir = Path('master')
    screens_file = master_dir / 'Master_dashboard SCREENS_CATALOG.csv'

    if screens_file.exists():
        with open(screens_file, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                screen_id = row.get('screen_id', '')
                if screen_id:
                    existing_screen_ids.add(screen_id)

    # Filter new screens
    new_screens = []
    for screen in screens:
        if screen['screen_id'] not in existing_screen_ids:
            new_screens.append({
                'action_id': screen.get('action_id', ''),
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

    # Append new screens
    if new_screens:
        with open(screens_file, 'a', encoding='utf-8', newline='') as f:
            writer = csv.DictWriter(f, fieldnames=[
                'action_id', 'endpoint', 'evidence_ref', 'main_components', 'main_endpoint',
                'next_screens', 'notes', 'operation_id', 'primary_action', 'related_service',
                'role', 'route_key', 'screen_id', 'screen_name_ar', 'screen_name_en',
                'screen_title', 'screen_title_ar', 'section', 'service_code', 'source_file',
                'states', 'status', 'surface_id', 'system_links'
            ])
            for screen in new_screens:
                writer.writerow(screen)

        print(f"Added {len(new_screens)} new screens")

def update_master_traces():
    """Update master traceability"""
    print("Updating master traceability...")

    # Load final traces
    with open('final_traces.json', 'r', encoding='utf-8') as f:
        traces = json.load(f)

    print(f"Loaded {len(traces)} traces")

    # Read existing master file to get existing traces
    existing_trace_keys = set()
    master_dir = Path('master')
    traces_file = master_dir / 'Master_dashboard TRACEABILITY.csv'

    if traces_file.exists():
        with open(traces_file, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                key = (row.get('surface_id', ''), row.get('screen_id', ''), row.get('action_id', ''))
                existing_trace_keys.add(key)

    # Filter new traces
    new_traces = []
    for trace in traces:
        key = (trace.get('surface_id', ''), trace.get('screen_id', ''), trace.get('action_id', ''))
        if key not in existing_trace_keys and trace.get('screen_id', '').strip():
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

    # Append new traces
    if new_traces:
        with open(traces_file, 'a', encoding='utf-8', newline='') as f:
            writer = csv.DictWriter(f, fieldnames=[
                'surface_id', 'screen_id', 'action_id', 'operation_id', 'method',
                'path', 'rbac_role', 'trace_link_ok', 'notes'
            ])
            for trace in new_traces:
                writer.writerow(trace)

        print(f"Added {len(new_traces)} new traces")

def update_master_vars():
    """Update master runtime variables"""
    print("Updating master runtime variables...")

    # Load final vars
    with open('final_vars.json', 'r', encoding='utf-8') as f:
        vars_list = json.load(f)

    print(f"Loaded {len(vars_list)} variables")

    # Read existing master file
    existing_vars = []
    master_dir = Path('master')
    vars_file = master_dir / 'Master_dashboard RUNTIME_VARS_CATALOG.json'

    if vars_file.exists():
        with open(vars_file, 'r', encoding='utf-8') as f:
            existing_vars = json.load(f)

    # Create set of existing var_keys
    existing_keys = {var.get('var_key', '') for var in existing_vars}

    # Add new vars
    new_vars = []
    for var in vars_list:
        if var.get('var_key', '') not in existing_keys and var.get('var_key', '').strip():
            new_vars.append(var)

    # Combine and save
    merged_vars = existing_vars + new_vars
    with open(vars_file, 'w', encoding='utf-8') as f:
        json.dump(merged_vars, f, ensure_ascii=False, indent=2)

    print(f"Saved {len(merged_vars)} total variables ({len(new_vars)} new)")

def main():
    print("=== Final Master Files Update ===\n")

    update_master_openapi()
    update_master_screens()
    update_master_traces()
    update_master_vars()

    print("\n=== Master Files Update Complete ===")
    print("All master files have been updated with comprehensive data!")

if __name__ == "__main__":
    main()
