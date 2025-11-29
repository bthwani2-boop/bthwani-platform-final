#!/usr/bin/env python3
"""
Create a clean Master_OpenAPI.yaml from universe operations
"""

import csv
import os
import yaml

def create_clean_openapi():
    repo_root = "C:\\Users\\b\\Documents\\GitHub\\bthwani-platform"
    universe_file = os.path.join(repo_root, "registry", "master", "Master_OPERATIONS_UNIVERSE_normalized.csv")
    output_file = os.path.join(repo_root, "registry", "master", "Master_OpenAPI_clean.yaml")

    print("Reading universe operations...")
    operations = []
    with open(universe_file, 'r', encoding='utf-8') as csvfile:
        reader = csv.DictReader(csvfile)
        for row in reader:
            if row.get('op_type') == 'api' and row.get('path_or_route', '').startswith('/'):
                operations.append({
                    'operation_id': row.get('op_uid', '').replace(':', '_').replace('/', '_').replace('-', '_'),
                    'method': row.get('http_method', '').lower(),
                    'path': row.get('path_or_route', ''),
                    'service': row.get('service_code', 'GENERAL')
                })

    print(f"Found {len(operations)} operations to include")

    # Group by path
    paths = {}
    for op in operations:
        path = op['path']
        method = op['method']
        operation_id = op['operation_id']
        service = op['service']

        if path not in paths:
            paths[path] = {}

        if method not in paths[path]:
            paths[path][method] = {
                'operationId': operation_id,
                'summary': f'{service} operation',
                'tags': [service],
                'responses': {
                    '200': {'description': 'Success'},
                    '400': {'description': 'Bad Request'},
                    '500': {'description': 'Internal Server Error'}
                }
            }

    # Create OpenAPI structure
    openapi_spec = {
        'openapi': '3.0.3',
        'info': {
            'title': 'BThwani Platform APIs',
            'version': '2.0.0',
            'description': 'Aggregated OpenAPI specification for all BThwani Platform services. This is the single source of truth for API contracts across all services.',
            'contact': {
                'name': 'BThwani Support',
                'email': 'support@bthwani.com'
            }
        },
        'servers': [
            {'url': 'https://api-dev.bthwani.com', 'description': 'Dev'},
            {'url': 'https://api-stage.bthwani.com', 'description': 'Stage'},
            {'url': 'https://api.bthwani.com', 'description': 'Prod'}
        ],
        'tags': [
            {'name': 'APP-USER', 'description': 'User-facing endpoints'},
            {'name': 'APP-PARTNER', 'description': 'Partner-facing endpoints'},
            {'name': 'APP-CAPTAIN', 'description': 'Captain-facing endpoints'},
            {'name': 'APP-FIELD', 'description': 'Field agent endpoints'},
            {'name': 'DASH-ADMIN', 'description': 'Admin dashboard endpoints'}
        ],
        'paths': paths
    }

    print("Writing clean OpenAPI specification...")
    with open(output_file, 'w', encoding='utf-8') as f:
        yaml.dump(openapi_spec, f, default_flow_style=False, allow_unicode=True, sort_keys=False)

    print(f"Clean OpenAPI specification created: {output_file}")
    print(f"Total paths: {len(paths)}")

    return output_file

if __name__ == "__main__":
    create_clean_openapi()
