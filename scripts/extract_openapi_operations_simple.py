#!/usr/bin/env python3
"""
Simple script to extract operations from Master_OpenAPI.yaml
"""

import yaml
import csv
import os

def extract_operations_from_openapi():
    repo_root = "C:\\Users\\b\\Documents\\GitHub\\bthwani-platform"
    openapi_file = os.path.join(repo_root, "registry", "master", "Master_OpenAPI.yaml")
    output_file = os.path.join(repo_root, "registry", "master", "Master_OAS_OPERATIONS.csv")

    print("Reading OpenAPI file...")
    with open(openapi_file, 'r', encoding='utf-8') as f:
        try:
            data = yaml.safe_load(f)
        except yaml.YAMLError as e:
            print(f"Error parsing YAML: {e}")
            return

    operations = []

    if 'paths' in data:
        for path, path_data in data['paths'].items():
            if isinstance(path_data, dict):
                for method, operation_data in path_data.items():
                    if method.lower() in ['get', 'post', 'put', 'patch', 'delete']:
                        if isinstance(operation_data, dict):
                            # Generate operationId if not present or empty
                            if 'operationId' in operation_data and operation_data['operationId']:
                                operation_id = operation_data['operationId']
                            else:
                                # Generate operationId in universe format: SERVICE:METHOD:path
                                # Extract service from path (e.g., /api/amn/ -> AMN)
                                path_parts = path.strip('/').split('/')
                                service = 'GENERAL'
                                if len(path_parts) >= 2 and path_parts[0] == 'api' and len(path_parts[1]) > 0:
                                    service = path_parts[1].upper()

                                operation_id = f"{service}:{method.upper()}:{path}"

                            operations.append({
                                'operation_id': operation_id,
                                'method': method.upper(),
                                'path': path,
                                'service_code': 'GENERAL'  # Will be updated by analysis
                            })

    print(f"Found {len(operations)} operations")

    # Write to CSV
    print("Writing to CSV...")
    with open(output_file, 'w', newline='', encoding='utf-8') as csvfile:
        fieldnames = ['operation_id', 'method', 'path', 'service_code']
        writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(operations)

    print(f"Successfully extracted {len(operations)} operations to {output_file}")

if __name__ == "__main__":
    extract_operations_from_openapi()
