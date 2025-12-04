#!/usr/bin/env python3
"""
Enhanced Backend Routes Extractor - Comprehensive Analysis
Fixes the gaps in the previous extraction
"""

import os
import re
import csv
import glob
from datetime import datetime
from pathlib import Path

def extract_all_decorators(content):
    """Extract all types of decorators comprehensively"""
    routes = []

    # Enhanced HTTP method patterns
    http_patterns = [
        r'@Get\s*\(\s*[\'"]([^\'"]*)[\'"]?\s*\)',           # @Get('path')
        r'@Post\s*\(\s*[\'"]([^\'"]*)[\'"]?\s*\)',          # @Post('path')
        r'@Put\s*\(\s*[\'"]([^\'"]*)[\'"]?\s*\)',           # @Put('path')
        r'@Patch\s*\(\s*[\'"]([^\'"]*)[\'"]?\s*\)',         # @Patch('path')
        r'@Delete\s*\(\s*[\'"]([^\'"]*)[\'"]?\s*\)',        # @Delete('path')
        r'@Get\s*\(\s*\)',                                   # @Get()
        r'@Post\s*\(\s*\)',                                  # @Post()
        r'@Put\s*\(\s*\)',                                   # @Put()
        r'@Patch\s*\(\s*\)',                                 # @Patch()
        r'@Delete\s*\(\s*\)',                                # @Delete()
    ]

    # Find all HTTP method decorators with their line numbers
    lines = content.split('\n')
    for line_num, line in enumerate(lines, 1):
        line = line.strip()
        if not line.startswith('@'):
            continue

        for pattern in http_patterns:
            match = re.match(pattern, line)
            if match:
                path = match.group(1) if match.groups() else ''
                method = line.split('(')[0][1:].upper()  # Extract method from @Get, @Post, etc.

                # Find the corresponding method name (next non-decorator line)
                method_name = find_method_name(lines, line_num)

                if method_name:
                    routes.append({
                        'http_method': method,
                        'route_path': path,
                        'method_name': method_name,
                        'line_number': line_num
                    })
                break

    return routes

def find_method_name(lines, start_line):
    """Find the method name after decorators"""
    for i in range(start_line, len(lines)):
        line = lines[i].strip()

        # Skip decorator lines and empty lines
        if line.startswith('@') or not line:
            continue

        # Look for async method definition
        async_match = re.match(r'async\s+(\w+)\s*\(', line)
        if async_match:
            return async_match.group(1)

        # Look for regular method definition
        method_match = re.match(r'(\w+)\s*\(', line)
        if method_match:
            return method_match.group(1)

    return None

def extract_controller_info(content, file_path):
    """Extract comprehensive controller information"""
    controllers = []

    # Find @Controller decorators with more flexible patterns
    controller_patterns = [
        r'@Controller\s*\(\s*[\'"]([^\'"]*)[\'"]?\s*\)',     # @Controller('path')
        r'@Controller\s*\(\s*\)',                            # @Controller()
    ]

    lines = content.split('\n')
    for line_num, line in enumerate(lines, 1):
        line = line.strip()

        for pattern in controller_patterns:
            match = re.match(pattern, line)
            if match:
                path = match.group(1) if match.groups() else ''

                # Find class name (next export class line)
                class_name = find_class_name(lines, line_num)

                if class_name:
                    controllers.append({
                        'controller_path': path,
                        'controller_class': class_name,
                        'file_path': file_path
                    })
                break

    return controllers

def find_class_name(lines, start_line):
    """Find the class name after @Controller decorator"""
    for i in range(start_line, len(lines)):
        line = lines[i].strip()

        # Skip decorator lines and empty lines
        if line.startswith('@') or not line:
            continue

        # Look for export class definition
        class_match = re.match(r'export\s+class\s+(\w+)', line)
        if class_match:
            return class_match.group(1)

    return None

def combine_controller_and_routes(controllers, routes):
    """Combine controller info with routes"""
    if not controllers:
        return []

    controller_info = controllers[0]  # Assume one controller per file

    enhanced_routes = []
    for route in routes:
        enhanced_route = route.copy()
        enhanced_route.update({
            'controller_class': controller_info['controller_class'],
            'controller_path': controller_info['controller_path'],
            'source_file': controller_info['file_path']
        })
        enhanced_routes.append(enhanced_route)

    return enhanced_routes

def generate_enhanced_op_uid(route, controller_info):
    """Generate comprehensive op_uid"""
    service_code = extract_service_code(controller_info['file_path'])
    controller_path = controller_info['controller_path']
    route_path = route['route_path']

    # Clean and combine paths
    if controller_path and route_path:
        if controller_path.startswith('/') and route_path.startswith('/'):
            full_path = controller_path + route_path[1:]
        elif controller_path and not controller_path.startswith('/') and route_path.startswith('/'):
            full_path = '/' + controller_path + route_path
        elif controller_path.startswith('/') and not route_path.startswith('/'):
            full_path = controller_path + '/' + route_path
        else:
            full_path = '/' + (controller_path + '/' + route_path).strip('/')
    elif controller_path:
        full_path = controller_path if controller_path.startswith('/') else '/' + controller_path
    elif route_path:
        full_path = route_path if route_path.startswith('/') else '/' + route_path
    else:
        full_path = '/'

    op_uid = f"{service_code}:{route['http_method']}:{full_path}"

    return op_uid, full_path

def extract_service_code(file_path):
    """Extract service code from file path"""
    path_parts = Path(file_path).parts

    for part in path_parts:
        if part.startswith('srv-'):
            return part.replace('srv-', '').upper()

    return 'UNKNOWN'

def process_controller_file_enhanced(file_path):
    """Process controller file with enhanced extraction"""
    try:
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()
    except Exception as e:
        print(f"Error reading {file_path}: {e}")
        return []

    # Extract controller information
    controllers = extract_controller_info(content, file_path)
    if not controllers:
        print(f"No @Controller decorator found in {file_path}")
        return []

    # Extract all routes
    routes = extract_all_decorators(content)

    if not routes:
        print(f"No HTTP method decorators found in {file_path}")
        return []

    # Combine controller and routes info
    enhanced_routes = combine_controller_and_routes(controllers, routes)

    # Generate op_uids and enhance data
    final_routes = []
    for route in enhanced_routes:
        op_uid, full_path = generate_enhanced_op_uid(route, controllers[0])

        final_route = {
            'op_uid': op_uid,
            'service_code': extract_service_code(file_path),
            'http_method': route['http_method'],
            'full_path': full_path,
            'route_path': route['route_path'],
            'controller_class': route['controller_class'],
            'controller_path': route['controller_path'],
            'method_name': route['method_name'],
            'source_file': file_path.replace('\\', '/'),
            'is_from_code': 'true',
            'extracted_at': datetime.now().isoformat()
        }

        final_routes.append(final_route)

    return final_routes

def main():
    print("Starting ENHANCED backend routes extraction...")

    # Find all controller files
    controller_files = glob.glob("services/srv-*/src/**/*.controller.ts", recursive=True)

    print(f"Found {len(controller_files)} controller files to process")

    all_routes = []
    processed_files = 0
    failed_files = 0

    # Process each controller file
    for i, controller_file in enumerate(controller_files, 1):
        print(f"Processing {i}/{len(controller_files)}: {os.path.basename(controller_file)}")

        routes = process_controller_file_enhanced(controller_file)

        if routes:
            all_routes.extend(routes)
            processed_files += 1
            print(f"  OK: Extracted {len(routes)} routes")
        else:
            failed_files += 1
            print(f"  FAIL: No routes extracted")

    print("\nEnhanced extraction completed!")
    print(f"Files processed: {processed_files}")
    print(f"Files failed: {failed_files}")
    print(f"Total routes extracted: {len(all_routes)}")

    if all_routes:
        # Create reports directory
        os.makedirs("reports/extract", exist_ok=True)

        # Write to CSV
        output_file = "reports/extract/routes_backend_enhanced.csv"
        fieldnames = ['op_uid', 'service_code', 'http_method', 'full_path', 'route_path', 'controller_class', 'controller_path', 'method_name', 'source_file', 'is_from_code', 'extracted_at']

        with open(output_file, 'w', newline='', encoding='utf-8') as csvfile:
            writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(all_routes)

        print(f"Enhanced routes written to {output_file}")

        # Update master file
        master_file = "registry/master/Master_ROUTES_BACKEND.csv"
        with open(master_file, 'w', newline='', encoding='utf-8') as csvfile:
            writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(all_routes)

        print(f"Master file updated: {master_file}")

        # Statistics
        services = set(route['service_code'] for route in all_routes)
        methods = {}
        for route in all_routes:
            method = route['http_method']
            methods[method] = methods.get(method, 0) + 1

        print("\nEnhanced Statistics:")
        print(f"  Services: {len(services)} - {sorted(services)}")
        print(f"  HTTP Methods: {methods}")
        print(f"  Success Rate: {processed_files}/{len(controller_files)} files ({processed_files/len(controller_files)*100:.1f}%)")

    else:
        print("No routes extracted!")

if __name__ == "__main__":
    main()
