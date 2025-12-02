#!/usr/bin/env python3
"""
Backend Routes Extractor - Phase 1.1
Extracts all NestJS controller routes from services
Comprehensive automated inventory for 100% accuracy
"""

import os
import re
import csv
import glob
from datetime import datetime
from typing import List, Dict, Any


def discover_controller_files() -> List[str]:
    """
    PHASE 1.2: Discover all NestJS controller files
    Scans services directory for *.controller.ts files with comprehensive patterns
    """
    controller_files = []

    # Primary pattern: services/srv-*/src/**/*.controller.ts
    primary_pattern = "services/srv-*/src/**/*.controller.ts"
    primary_files = glob.glob(primary_pattern, recursive=True)
    controller_files.extend(primary_files)

    # Secondary pattern: services/srv-*/src/**/controllers/*.ts
    secondary_pattern = "services/srv-*/src/**/controllers/*.ts"
    secondary_files = glob.glob(secondary_pattern, recursive=True)
    controller_files.extend(secondary_files)

    # Tertiary pattern: services/srv-*/src/**/*controller*.ts
    tertiary_pattern = "services/srv-*/src/**/*controller*.ts"
    tertiary_files = glob.glob(tertiary_pattern, recursive=True)
    controller_files.extend(tertiary_files)

    # Remove duplicates while preserving order
    seen = set()
    unique_files = []
    for file in controller_files:
        if file not in seen:
            seen.add(file)
            unique_files.append(file)

    # Filter out test files and validate files exist
    valid_files = []
    for file_path in unique_files:
        if os.path.isfile(file_path) and not file_path.endswith('.spec.ts'):
            valid_files.append(file_path)

    return valid_files


def parse_controller_decorator(file_path: str) -> Dict[str, Any]:
    """
    PHASE 1.3: Parse @Controller decorator and extract controller information
    Returns controller metadata including path prefix and class name
    """
    controller_info = {
        'file_path': file_path,
        'controller_class': None,
        'controller_path': '',
        'valid': False,
        'error': None
    }

    try:
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()

        # Find @Controller decorator
        controller_match = re.search(
            r'@Controller\s*\(\s*[\'"]([^\'"]*)[\'"]\s*\)\s*export\s+class\s+(\w+)',
            content,
            re.MULTILINE | re.DOTALL
        )

        if controller_match:
            controller_path = controller_match.group(1).strip()
            controller_class = controller_match.group(2)

            controller_info.update({
                'controller_class': controller_class,
                'controller_path': controller_path,
                'valid': True
            })
        else:
            controller_info['error'] = 'No @Controller decorator found'

    except Exception as e:
        controller_info['error'] = f'Error reading file: {str(e)}'

    return controller_info


def parse_http_method_decorators(file_path: str, controller_path: str) -> List[Dict[str, Any]]:
    """
    PHASE 1.4: Parse HTTP method decorators (@Get, @Post, @Put, @Delete, etc.)
    Returns list of method information dictionaries
    """
    methods_info = []

    try:
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()

        # HTTP method decorators patterns
        http_methods = ['Get', 'Post', 'Put', 'Patch', 'Delete', 'Options', 'Head']

        for method in http_methods:
            # Find all decorators of this type
            pattern = rf'@(?:{method})\s*\(\s*[\'"]([^\'"]*)[\'"]\s*\)\s*(?:@[^@]*\s*)*async\s+(\w+)\s*\('
            matches = re.findall(pattern, content, re.MULTILINE | re.DOTALL)

            for match in matches:
                route_path, method_name = match

                method_info = {
                    'http_method': method.upper(),
                    'route_path': route_path.strip(),
                    'method_name': method_name,
                    'full_path': f"{controller_path}{route_path}".replace('//', '/'),
                    'file_path': file_path
                }
                methods_info.append(method_info)

    except Exception as e:
        print(f"Error parsing methods in {file_path}: {str(e)}")

    return methods_info


def generate_operation_uid(service_code: str, http_method: str, full_path: str) -> str:
    """
    PHASE 1.5: Generate unique operation identifier
    Format: {SERVICE_CODE}:{HTTP_METHOD}:{PATH}
    """
    # Clean the path for UID generation
    clean_path = full_path.replace('//', '/').strip('/')
    if not clean_path.startswith('/'):
        clean_path = f"/{clean_path}"

    uid = f"{service_code}:{http_method}:{clean_path}"
    return uid


def extract_service_code_from_path(file_path: str) -> str:
    """
    Extract service code from file path
    Example: services/srv-amn/src/... -> AMN
    """
    if 'services/srv-' in file_path:
        # Extract service name after srv-
        service_match = re.search(r'services/srv-([^/]+)', file_path)
        if service_match:
            service_name = service_match.group(1)
            return service_name.upper()

    return 'UNKNOWN'


def write_backend_routes_csv(routes_data: List[Dict[str, Any]], output_file: str):
    """
    PHASE 1.5: Write backend routes data to CSV file
    """
    os.makedirs(os.path.dirname(output_file), exist_ok=True)

    fieldnames = [
        'op_uid', 'service_code', 'http_method', 'path', 'controller_class',
        'method_name', 'source_file', 'is_from_code', 'extracted_at'
    ]

    with open(output_file, 'w', newline='', encoding='utf-8') as csvfile:
        writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
        writer.writeheader()

        for route in routes_data:
            writer.writerow(route)


def process_controller_file(file_path: str) -> List[Dict[str, Any]]:
    """
    Process a single controller file and extract all routes
    """
    routes = []

    # Parse controller info
    controller_info = parse_controller_decorator(file_path)

    if not controller_info['valid']:
        print(f"Skipping invalid controller: {file_path} - {controller_info['error']}")
        return routes

    # Parse HTTP methods
    methods = parse_http_method_decorators(file_path, controller_info['controller_path'])

    # Extract service code
    service_code = extract_service_code_from_path(file_path)

    # Generate route entries
    for method in methods:
        op_uid = generate_operation_uid(service_code, method['http_method'], method['full_path'])

        route_entry = {
            'op_uid': op_uid,
            'service_code': service_code,
            'http_method': method['http_method'],
            'path': method['full_path'],
            'controller_class': controller_info['controller_class'],
            'method_name': method['method_name'],
            'source_file': file_path.replace('\\', '/'),
            'is_from_code': 'true',
            'extracted_at': datetime.now().isoformat()
        }
        routes.append(route_entry)

    return routes


def main():
    """
    Main execution function for backend routes extraction
    PHASE 1.1 to 1.5: Complete backend routes extraction pipeline
    """
    print("=== PHASE 1.1 to 1.5: Backend Routes Extractor ===")
    print("Starting comprehensive backend routes extraction...")

    # PHASE 1.2: Discover controller files
    print("PHASE 1.2: Discovering NestJS controller files...")
    controller_files = discover_controller_files()
    print(f"Found {len(controller_files)} controller files")

    # PHASE 1.3-1.5: Process all controller files
    all_routes = []
    processed_files = 0
    error_files = 0

    for file_path in controller_files:
        try:
            print(f"Processing: {os.path.basename(file_path)}")
            routes = process_controller_file(file_path)
            all_routes.extend(routes)
            processed_files += 1

            if routes:
                print(f"  [OK] Extracted {len(routes)} routes")

        except Exception as e:
            print(f"  [ERROR] Error processing {file_path}: {str(e)}")
            error_files += 1

    # PHASE 1.5: Write CSV output
    os.makedirs("reports/extract", exist_ok=True)
    output_file = "reports/extract/routes_backend_raw.csv"

    write_backend_routes_csv(all_routes, output_file)

    # Summary
    print("\n=== Backend Routes Extraction Complete ===")
    print(f"Total controller files found: {len(controller_files)}")
    print(f"Successfully processed: {processed_files}")
    print(f"Files with errors: {error_files}")
    print(f"Total routes extracted: {len(all_routes)}")
    print(f"Output file: {output_file}")

    if all_routes:
        print("\nSample routes extracted:")
        for i, route in enumerate(all_routes[:3], 1):
            print(f"  {i}. {route['op_uid']}")

    return all_routes


if __name__ == "__main__":
    main()