#!/usr/bin/env python3
import json
import csv
from pathlib import Path

def merge_all_available_data():
    """Merge all available data from all JSON files"""

    # Load all operations from different sources
    all_operations = []

    # Load from all_operations.json if exists
    try:
        with open('all_operations.json', 'r', encoding='utf-8') as f:
            all_operations.extend(json.load(f))
        print("Loaded operations from all_operations.json")
    except FileNotFoundError:
        print("all_operations.json not found")

    # Load additional operations from Master_OpenAPI.yaml if it exists
    try:
        import yaml
        master_path = Path('master/Master_dashboard OpenAPI.yaml')
        if master_path.exists():
            with open(master_path, 'r', encoding='utf-8') as f:
                master_data = yaml.safe_load(f)
            print("Loaded operations from Master_dashboard OpenAPI.yaml")
        else:
            master_data = {'paths': {}}
    except Exception as e:
        print(f"Error loading master OpenAPI: {e}")
        master_data = {'paths': {}}

    for path, methods in master_data.get('paths', {}).items():
        for method, operation in methods.items():
            if isinstance(operation, dict) and 'operationId' in operation:
                op = {
                    'operation_id': operation['operationId'],
                    'method': method.upper(),
                    'path': path,
                    'description': operation.get('description', ''),
                    'tags': operation.get('tags', []),
                    'source_file': 'Master_dashboard OpenAPI.yaml',
                    'entity_code': operation.get('x-entity-code', ''),
                    'action_id': operation.get('x-action-id', ''),
                    'rbac_role': operation.get('x-rbac-role', ''),
                    'guards': operation.get('x-guards', '')
                }
                all_operations.append(op)

    # Remove duplicates based on operation_id
    unique_operations = {}
    for op in all_operations:
        op_id = op['operation_id']
        if op_id not in unique_operations:
            unique_operations[op_id] = op

    final_operations = list(unique_operations.values())
    print(f"Total unique operations: {len(final_operations)}")

    # Create complete OpenAPI
    paths = {}
    for op in final_operations:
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
            'description': 'Complete and comprehensive OpenAPI specification for ALL BThwani Platform dashboard endpoints from all services and modules.'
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

    # Write final master OpenAPI
    master_dir = Path('master')
    master_dir.mkdir(exist_ok=True)
    with open(master_dir / 'Master_dashboard_OpenAPI_final.yaml', 'w', encoding='utf-8') as f:
        yaml.dump(master_spec, f, allow_unicode=True, default_flow_style=False, sort_keys=False)

    print(f"Created final master OpenAPI with {len(paths)} paths and {len(final_operations)} operations")

    # Count all screens, traces, and vars from all sources
    total_screens = 0
    total_traces = 0
    total_vars = 0

    # Count from existing master files
    master_dir = Path('master')
    try:
        screens_file = master_dir / 'Master_dashboard SCREENS_CATALOG.csv'
        if screens_file.exists():
            with open(screens_file, 'r', encoding='utf-8') as f:
                reader = csv.DictReader(f)
                current_screens = len(list(reader))
            total_screens += current_screens
            print(f"Current master screens: {current_screens}")
    except:
        pass

    try:
        traces_file = master_dir / 'Master_dashboard TRACEABILITY.csv'
        if traces_file.exists():
            with open(traces_file, 'r', encoding='utf-8') as f:
                reader = csv.DictReader(f)
                current_traces = len(list(reader))
            total_traces += current_traces
            print(f"Current master traces: {current_traces}")
    except:
        pass

    try:
        vars_file = master_dir / 'Master_dashboard RUNTIME_VARS_CATALOG.json'
        if vars_file.exists():
            with open(vars_file, 'r', encoding='utf-8') as f:
                current_vars = len(json.load(f))
            total_vars += current_vars
            print(f"Current master vars: {current_vars}")
    except:
        pass

    print("\n=== FINAL SUMMARY ===")
    print(f"Operations: {len(final_operations)}")
    print(f"Screens: {total_screens}")
    print(f"Traces: {total_traces}")
    print(f"Variables: {total_vars}")

if __name__ == "__main__":
    merge_all_available_data()
