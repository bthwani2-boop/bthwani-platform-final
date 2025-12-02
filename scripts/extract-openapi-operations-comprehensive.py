#!/usr/bin/env python3
"""
Comprehensive OpenAPI Operations Extractor - Enhanced Version
Extracts all operations from Master_OpenAPI.yaml with comprehensive validation
"""

import os
import yaml
import csv
from datetime import datetime

def load_openapi_file(file_path):
    """Load and parse Master_OpenAPI.yaml file with validation"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            data = yaml.safe_load(f)
        print(f"Successfully loaded OpenAPI file: {file_path}")
        print(f"File size: {os.path.getsize(file_path)} bytes")
        return data
    except Exception as e:
        print(f"ERROR: Failed to load OpenAPI file: {e}")
        return None

def extract_openapi_paths(openapi_data):
    """Extract paths object from OpenAPI structure with validation"""
    if not openapi_data:
        print("ERROR: No OpenAPI data provided")
        return {}

    if 'paths' not in openapi_data:
        print("ERROR: No 'paths' key found in OpenAPI data")
        return {}

    paths = openapi_data['paths']
    print(f"Extracted {len(paths)} paths from OpenAPI structure")

    # Validate paths structure
    valid_paths = 0
    for path_name, path_data in paths.items():
        if isinstance(path_data, dict):
            valid_paths += 1
        else:
            print(f"WARNING: Invalid path data for {path_name}")

    print(f"Validated {valid_paths}/{len(paths)} paths")
    return paths

def process_http_methods(path_data, path_name):
    """Process each HTTP method for a given path with validation"""
    operations = []
    http_methods = ['get', 'post', 'put', 'patch', 'delete', 'options', 'head']

    for method in http_methods:
        if method in path_data:
            operation_data = path_data[method]
            if isinstance(operation_data, dict):
                operations.append({
                    'path': path_name,
                    'method': method.upper(),
                    'operation': operation_data
                })
            else:
                print(f"WARNING: Invalid operation data for {method.upper()} {path_name}")

    return operations

def extract_operation_metadata(operation_data):
    """Extract operationId, tags, summary, and extensions with validation"""
    metadata = {
        'operation_id': operation_data.get('operationId', ''),
        'tags': operation_data.get('tags', []),
        'summary': operation_data.get('summary', ''),
        'description': operation_data.get('description', ''),
        'deprecated': operation_data.get('deprecated', False)
    }

    # Extract extensions (x-* fields)
    extensions = {}
    for key, value in operation_data.items():
        if key.startswith('x-'):
            extensions[key] = value

    metadata['extensions'] = extensions

    # Validate metadata
    if not isinstance(metadata['tags'], list):
        print(f"WARNING: Tags is not a list: {metadata['tags']}")
        metadata['tags'] = []

    return metadata

def generate_openapi_op_uid(service_code, method, path):
    """Generate op_uid for OpenAPI operations with validation"""
    if not service_code or not method or not path:
        print(f"WARNING: Missing required fields for op_uid: service={service_code}, method={method}, path={path}")
        return f"UNKNOWN:{method}:{path}"

    return f"{service_code}:{method}:{path}"

def determine_service_from_tags(tags):
    """Determine service code from operation tags with enhanced mapping"""
    if not tags:
        return 'UNKNOWN'

    # Enhanced service mappings
    service_mappings = {
        'AMN': ['AMN', 'AMN-*'],
        'ARB': ['ARB', 'ARBITRATION', 'BOOKINGS'],
        'DSH': ['DSH', 'DELIVERY', 'ORDERS', 'CUSTOMERS', 'CAPTAIN', 'PARTNER'],
        'WLT': ['WLT', 'WALLET', 'PAYMENT', 'SETTLEMENT'],
        'KNZ': ['KNZ', 'KENZ', 'MARKETPLACE'],
        'KWD': ['KWD', 'KUWAIT'],
        'ESF': ['ESF', 'ESFA'],
        'MRF': ['MRF', 'MURF'],
        'HR': ['HR', 'HUMAN', 'EMPLOYEE', 'PAYROLL'],
        'FIN': ['FIN', 'FINANCE', 'LEDGER'],
        'SND': ['SND', 'NOTIFICATION'],
        'CONTROLPLANE': ['CONTROLPLANE', 'CONTROL', 'CONFIG'],
        'DASH-ADMIN': ['DASH-ADMIN', 'ADMIN'],
        'DASH-BI': ['DASH-BI', 'BI', 'ANALYTICS'],
        'DASH-FIN': ['DASH-FIN', 'FINANCE'],
        'DASH-FLEET': ['DASH-FLEET', 'FLEET'],
        'DASH-HR': ['DASH-HR'],
        'DASH-MKT': ['DASH-MKT', 'MARKETING'],
        'DASH-OPS': ['DASH-OPS', 'OPERATIONS'],
        'DASH-PARTNER': ['DASH-PARTNER'],
        'DASH-SSOT': ['DASH-SSOT', 'SSOT'],
        'APP-USER': ['APP-USER', 'USER'],
        'APP-PARTNER': ['APP-PARTNER', 'PARTNER'],
        'APP-CAPTAIN': ['APP-CAPTAIN', 'CAPTAIN'],
        'APP-FIELD': ['APP-FIELD', 'FIELD']
    }

    first_tag = str(tags[0]).upper()

    # Try exact match first
    for service, patterns in service_mappings.items():
        if first_tag in patterns:
            return service

    # Try partial match
    for service, patterns in service_mappings.items():
        for pattern in patterns:
            if pattern in first_tag or first_tag.startswith(pattern):
                return service

    return first_tag

def main():
    print("=== STARTING COMPREHENSIVE OPENAPI OPERATIONS EXTRACTION ===")

    # Load OpenAPI file
    openapi_file = "registry/master/Master_OpenAPI.yaml"
    if not os.path.exists(openapi_file):
        print(f"ERROR: OpenAPI file not found: {openapi_file}")
        return

    openapi_data = load_openapi_file(openapi_file)

    if not openapi_data:
        print("ERROR: Failed to load OpenAPI data")
        return

    # Extract paths
    paths = extract_openapi_paths(openapi_data)

    if not paths:
        print("ERROR: No paths to process")
        return

    # Process all operations
    all_operations = []
    processed_paths = 0
    total_operations = 0

    for path_name, path_data in paths.items():
        operations = process_http_methods(path_data, path_name)
        processed_paths += 1

        for op in operations:
            metadata = extract_operation_metadata(op['operation'])

            # Determine service from tags
            service_code = determine_service_from_tags(metadata['tags'])

            # Generate op_uid
            op_uid = generate_openapi_op_uid(service_code, op['method'], op['path'])

            operation_record = {
                'op_uid': op_uid,
                'service_code': service_code,
                'http_method': op['method'],
                'path': op['path'],
                'operation_id': metadata['operation_id'],
                'tags': ','.join(metadata['tags']) if metadata['tags'] else '',
                'summary': metadata['summary'],
                'description': metadata['description'],
                'deprecated': str(metadata['deprecated']).lower(),
                'source_file': openapi_file,
                'is_from_openapi': 'true',
                'extracted_at': datetime.now().isoformat()
            }

            # Add extension fields
            for ext_key, ext_value in metadata['extensions'].items():
                operation_record[ext_key] = str(ext_value)

            all_operations.append(operation_record)
            total_operations += 1

    print(f"Processed {processed_paths} paths, extracted {total_operations} operations")

    if all_operations:
        # Create reports directory
        os.makedirs("reports/extract", exist_ok=True)

        # Write to CSV with comprehensive validation
        output_file = "reports/extract/openapi_operations_raw.csv"
        fieldnames = ['op_uid', 'service_code', 'http_method', 'path', 'operation_id', 'tags', 'summary', 'description', 'deprecated', 'source_file', 'is_from_openapi', 'extracted_at']

        # Add dynamic extension fields
        extension_fields = set()
        for op in all_operations:
            for key in op.keys():
                if key.startswith('x-'):
                    extension_fields.add(key)

        fieldnames.extend(sorted(extension_fields))

        try:
            with open(output_file, 'w', newline='', encoding='utf-8') as csvfile:
                writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
                writer.writeheader()
                writer.writerows(all_operations)

            print(f"Successfully wrote {len(all_operations)} operations to {output_file}")

            # Validate the written file
            with open(output_file, 'r', encoding='utf-8') as f:
                lines = f.readlines()
                if len(lines) == len(all_operations) + 1:  # +1 for header
                    print("File integrity validated")
                else:
                    print(f"WARNING: File integrity issue. Expected {len(all_operations) + 1} lines, got {len(lines)}")

        except Exception as e:
            print(f"ERROR writing to CSV: {e}")
            return

        # Update master file with validation
        master_file = "registry/master/Master_OAS_OPERATIONS.csv"
        try:
            with open(master_file, 'w', newline='', encoding='utf-8') as csvfile:
                writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
                writer.writeheader()
                writer.writerows(all_operations)

            print(f"Master file updated: {master_file}")

        except Exception as e:
            print(f"ERROR updating master file: {e}")
            return

        # Comprehensive statistics
        services = set(op['service_code'] for op in all_operations)
        methods = {}
        for op in all_operations:
            method = op['http_method']
            methods[method] = methods.get(method, 0) + 1

        deprecated_count = sum(1 for op in all_operations if op['deprecated'] == 'true')
        missing_op_ids = sum(1 for op in all_operations if not op['operation_id'])

        print("
=== EXTRACTION STATISTICS ===")
        print(f"Total Operations: {len(all_operations)}")
        print(f"Services: {len(services)} - {sorted(services)}")
        print(f"HTTP Methods: {methods}")
        print(f"Deprecated Operations: {deprecated_count}")
        print(f"Missing Operation IDs: {missing_op_ids}")
        print(f"Extensions Fields: {len(extension_fields)}")

        if missing_op_ids > 0:
            print(f"WARNING: {missing_op_ids} operations missing operationId")

    else:
        print("ERROR: No operations extracted!")

    print("=== OPENAPI OPERATIONS EXTRACTION COMPLETED ===")

if __name__ == "__main__":
    main()
