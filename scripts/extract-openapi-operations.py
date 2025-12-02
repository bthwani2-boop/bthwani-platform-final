#!/usr/bin/env python3
"""
OpenAPI Operations Extractor - Phase 1.6
Extracts all operations from Master_OpenAPI.yaml
Comprehensive automated inventory for 100% accuracy
"""

import os
import csv
import yaml
from datetime import datetime
from typing import List, Dict, Any


def load_openapi_yaml(file_path: str) -> Dict[str, Any]:
    """
    PHASE 1.7: Load and validate OpenAPI YAML file
    Returns parsed OpenAPI specification dictionary
    """
    openapi_data = {
        'data': None,
        'valid': False,
        'version': None,
        'title': None,
        'error': None
    }

    if not os.path.exists(file_path):
        openapi_data['error'] = f"File not found: {file_path}"
        return openapi_data

    try:
        print(f"Loading OpenAPI YAML file: {file_path}")

        # Try multiple encodings for robustness
        encodings = ['utf-8', 'utf-8-sig', 'latin-1']

        for encoding in encodings:
            try:
                with open(file_path, 'r', encoding=encoding) as f:
                    yaml_content = yaml.safe_load(f)
                break
            except UnicodeDecodeError:
                continue
        else:
            raise UnicodeDecodeError(f"Could not decode {file_path} with any supported encoding")

        # Validate OpenAPI structure
        if not isinstance(yaml_content, dict):
            openapi_data['error'] = "Invalid YAML structure: not a dictionary"
            return openapi_data

        # Check for required OpenAPI fields
        if 'openapi' not in yaml_content:
            openapi_data['error'] = "Missing 'openapi' field - not a valid OpenAPI specification"
            return openapi_data

        if 'info' not in yaml_content:
            openapi_data['error'] = "Missing 'info' field - not a valid OpenAPI specification"
            return openapi_data

        if 'paths' not in yaml_content:
            openapi_data['error'] = "Missing 'paths' field - no API paths defined"
            return openapi_data

        # Extract metadata
        openapi_version = yaml_content.get('openapi')
        title = yaml_content.get('info', {}).get('title', 'Unknown API')

        openapi_data.update({
            'data': yaml_content,
            'valid': True,
            'version': openapi_version,
            'title': title
        })

        print(f"[OK] Successfully loaded OpenAPI {openapi_version}: {title}")
        print(f"  Paths found: {len(yaml_content.get('paths', {}))}")

    except yaml.YAMLError as e:
        openapi_data['error'] = f"YAML parsing error: {str(e)}"
    except Exception as e:
        openapi_data['error'] = f"Unexpected error: {str(e)}"

    return openapi_data


def validate_openapi_structure(openapi_data: Dict[str, Any]) -> bool:
    """
    Additional validation of OpenAPI structure
    """
    if not openapi_data.get('valid', False):
        return False

    data = openapi_data['data']

    # Check paths structure
    paths = data.get('paths', {})
    if not isinstance(paths, dict):
        print("Warning: 'paths' is not a dictionary")
        return False

    # Check if there are actual operations
    has_operations = False
    for path, path_item in paths.items():
        if isinstance(path_item, dict):
            for method in ['get', 'post', 'put', 'patch', 'delete']:
                if method in path_item:
                    has_operations = True
                    break
        if has_operations:
            break

    if not has_operations:
        print("Warning: No HTTP operations found in paths")
        return False

    return True


def extract_openapi_operations(openapi_data: Dict[str, Any]) -> List[Dict[str, Any]]:
    """
    PHASE 1.8: Extract all operations from OpenAPI paths
    Returns list of operation dictionaries with full metadata
    """
    operations = []

    if not openapi_data.get('valid', False):
        return operations

    data = openapi_data['data']
    paths = data.get('paths', {})

    print(f"Extracting operations from {len(paths)} paths...")

    for path, path_item in paths.items():
        if not isinstance(path_item, dict):
            continue

        # Process each HTTP method
        http_methods = ['get', 'post', 'put', 'patch', 'delete', 'options', 'head']

        for method in http_methods:
            if method not in path_item:
                continue

            operation = path_item[method]
            if not isinstance(operation, dict):
                continue

            # Extract operation metadata
            operation_id = operation.get('operationId', '')
            summary = operation.get('summary', '')
            description = operation.get('description', '')

            # Extract tags (services)
            tags = operation.get('tags', [])
            service_code = tags[0] if tags else 'UNKNOWN'

            # Extract extensions (custom metadata)
            extensions = {k: v for k, v in operation.items() if k.startswith('x-')}

            operation_data = {
                'path': path,
                'method': method.upper(),
                'operation_id': operation_id,
                'summary': summary,
                'description': description,
                'tags': ','.join(tags),
                'service_code': service_code,
                'parameters': len(operation.get('parameters', [])),
                'request_body': 'requestBody' in operation,
                'responses': list(operation.get('responses', {}).keys()),
                'extensions': str(extensions),
                'deprecated': operation.get('deprecated', False)
            }

            operations.append(operation_data)

    print(f"✓ Extracted {len(operations)} operations from OpenAPI specification")
    return operations


def generate_operation_uid(service_code: str, method: str, path: str) -> str:
    """
    PHASE 1.9: Generate unique operation identifier for OpenAPI operations
    Format: {SERVICE_CODE}:{METHOD}:{PATH}
    """
    # Clean path for UID generation
    clean_path = path.replace('//', '/').strip('/')
    if not clean_path.startswith('/'):
        clean_path = f"/{clean_path}"

    uid = f"{service_code}:{method}:{clean_path}"
    return uid


def enhance_operations_with_metadata(operations: List[Dict[str, Any]], openapi_data: Dict[str, Any]) -> List[Dict[str, Any]]:
    """
    PHASE 1.9: Enhance operations with additional metadata and UID generation
    """
    enhanced_operations = []

    for operation in operations:
        # Generate unique identifier
        op_uid = generate_operation_uid(
            operation['service_code'],
            operation['method'],
            operation['path']
        )

        # Add metadata
        enhanced_operation = {
            **operation,
            'op_uid': op_uid,
            'source_file': 'registry/master/Master_OpenAPI.yaml',
            'is_from_openapi': 'true',
            'openapi_version': openapi_data.get('version', 'unknown'),
            'api_title': openapi_data.get('title', 'Unknown API'),
            'extracted_at': datetime.now().isoformat()
        }

        enhanced_operations.append(enhanced_operation)

    return enhanced_operations


def write_openapi_operations_csv(operations: List[Dict[str, Any]], output_file: str):
    """
    PHASE 1.10: Write OpenAPI operations data to CSV file with proper encoding
    Handles complex data types and ensures UTF-8 compatibility
    """
    os.makedirs(os.path.dirname(output_file), exist_ok=True)

    # Define CSV fieldnames in logical order
    fieldnames = [
        'op_uid', 'service_code', 'method', 'path', 'operation_id',
        'summary', 'description', 'tags', 'parameters', 'request_body',
        'responses', 'extensions', 'deprecated', 'source_file',
        'is_from_openapi', 'openapi_version', 'api_title', 'extracted_at'
    ]

    with open(output_file, 'w', newline='', encoding='utf-8') as csvfile:
        writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
        writer.writeheader()

        for operation in operations:
            # Clean and format complex fields
            clean_operation = {}
            for key, value in operation.items():
                if isinstance(value, list):
                    # Convert lists to comma-separated strings
                    clean_operation[key] = ','.join(str(item) for item in value)
                elif isinstance(value, dict):
                    # Convert dicts to JSON-like string representation
                    clean_operation[key] = str(value)
                elif isinstance(value, bool):
                    # Convert booleans to strings
                    clean_operation[key] = 'true' if value else 'false'
                else:
                    # Convert everything else to string and handle None values
                    clean_operation[key] = str(value) if value is not None else ''

            writer.writerow(clean_operation)


def main():
    """
    Main execution function for OpenAPI operations extraction
    PHASE 1.6 to 1.10: Complete OpenAPI operations extraction pipeline
    """
    print("=== PHASE 1.6 to 1.10: OpenAPI Operations Extractor ===")
    print("Starting comprehensive OpenAPI operations extraction...")

    # PHASE 1.7: Load and validate OpenAPI YAML
    openapi_file = "registry/master/Master_OpenAPI.yaml"
    openapi_data = load_openapi_yaml(openapi_file)

    if not openapi_data['valid']:
        print(f"[ERROR] Failed to load OpenAPI file: {openapi_data['error']}")
        return

    # Additional validation
    if not validate_openapi_structure(openapi_data):
        print("[ERROR] OpenAPI structure validation failed")
        return

    print("[OK] OpenAPI file loaded and validated successfully")

    # PHASE 1.8: Extract operations from paths
    operations = extract_openapi_operations(openapi_data)

    if not operations:
        print("[ERROR] No operations found in OpenAPI specification")
        return

    # PHASE 1.9: Enhance with metadata and UIDs
    enhanced_operations = enhance_operations_with_metadata(operations, openapi_data)

    # PHASE 1.10: Write to CSV
    os.makedirs("reports/extract", exist_ok=True)
    output_file = "reports/extract/openapi_operations_raw.csv"

    write_openapi_operations_csv(enhanced_operations, output_file)

    # Summary
    print("\n=== OpenAPI Operations Extraction Complete ===")
    print(f"Total operations extracted: {len(enhanced_operations)}")
    print(f"Output file: {output_file}")

    # Show sample operations
    if enhanced_operations:
        print("\nSample operations extracted:")
        for i, op in enumerate(enhanced_operations[:3], 1):
            print(f"  {i}. {op['op_uid']}")

    return enhanced_operations


if __name__ == "__main__":
    main()