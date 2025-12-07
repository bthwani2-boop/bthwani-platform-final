#!/usr/bin/env python3
"""
Phase 11 - Extract Backend Routes from NestJS Services
Extract all API routes from controllers in the 9 core services
"""

import os
import re
import csv
from pathlib import Path

def find_controller_files(service_path):
    """Find all controller files in a service"""
    controllers = []
    interfaces_path = os.path.join(service_path, 'src', 'interfaces')

    if not os.path.exists(interfaces_path):
        return controllers

    # Look for controllers directory
    controllers_dir = os.path.join(interfaces_path, 'controllers')
    if os.path.exists(controllers_dir):
        for root, dirs, files in os.walk(controllers_dir):
            for file in files:
                if file.endswith('.controller.ts') or file.endswith('.ts'):
                    controllers.append(os.path.join(root, file))

    # Also check interfaces directory directly
    for root, dirs, files in os.walk(interfaces_path):
        for file in files:
            if 'controller' in file.lower() and file.endswith('.ts'):
                controllers.append(os.path.join(root, file))

    return controllers

def extract_routes_from_controller(file_path):
    """Extract routes from a NestJS controller file"""
    routes = []

    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # Find class name
        class_match = re.search(r'export class (\w+Controller)', content)
        controller_class = class_match.group(1) if class_match else 'UnknownController'

        # Find controller prefix
        prefix_match = re.search(r'@Controller\(["\']([^"\']*)["\']', content)
        controller_prefix = prefix_match.group(1) if prefix_match else ''

        # Find all HTTP method decorators (more flexible patterns)
        method_patterns = [
            (r'@Get\s*\(\s*["\']([^"\']*)["\']', 'GET'),
            (r'@Post\s*\(\s*["\']([^"\']*)["\']', 'POST'),
            (r'@Put\s*\(\s*["\']([^"\']*)["\']', 'PUT'),
            (r'@Patch\s*\(\s*["\']([^"\']*)["\']', 'PATCH'),
            (r'@Delete\s*\(\s*["\']([^"\']*)["\']', 'DELETE'),
        ]

        for pattern, method in method_patterns:
            matches = re.findall(pattern, content)
            for route_path in matches:
                # Construct full path
                full_path = f"{controller_prefix}/{route_path}".replace('//', '/')

                # Extract method name from nearby function
                method_start = content.find(f'@{method}', content.find(f'@{method}'))
                if method_start == -1:
                    method_start = content.find(f'@{method[0]}', content.find(f'@{method}'))

                if method_start != -1:
                    # Find the function name after the decorator
                    remaining_content = content[method_start:]
                    func_match = re.search(r'async\s+(\w+)\s*\(', remaining_content)
                    if not func_match:
                        func_match = re.search(r'(\w+)\s*\([^)]*\)\s*{', remaining_content)
                    method_name = func_match.group(1) if func_match else 'unknown'
                else:
                    method_name = 'unknown'

                    routes.append({
                        'service': os.path.basename(os.path.dirname(os.path.dirname(os.path.dirname(file_path)))),
                        'controller': controller_class,
                        'method': method,
                        'path': full_path,
                        'method_name': method_name,
                        'file': os.path.relpath(file_path),
                        'full_route': f"{method} {full_path}"
                    })

    except Exception as e:
        print(f"Error processing {file_path}: {e}")

    return routes

def extract_routes_from_service(service_name):
    """Extract all routes from a specific service"""
    service_path = f"services/{service_name}"
    all_routes = []

    if not os.path.exists(service_path):
        print(f"Service {service_name} not found")
        return all_routes

    print(f"Processing service: {service_name}")

    # Find controller files
    controller_files = find_controller_files(service_path)
    print(f"Found {len(controller_files)} controller files")

    # Extract routes from each controller
    for controller_file in controller_files:
        routes = extract_routes_from_controller(controller_file)
        all_routes.extend(routes)
        print(f"  {os.path.basename(controller_file)}: {len(routes)} routes")

    print(f"Total routes for {service_name}: {len(all_routes)}")
    return all_routes

def main():
    """Main extraction function"""
    print("Phase 11 - Backend Routes Extraction")
    print("=" * 50)

    # Core services to analyze (9 services as mentioned)
    core_services = [
        'srv-amn',     # Captain/Driver service
        'srv-arb',     # Booking/Reservation service
        'srv-dsh',     # Dashboard service
        'srv-esf',     # ESF service
        'srv-fin',     # Finance service
        'srv-hr',      # Human Resources service
        'srv-knz',     # Kanz service
        'srv-wlt',     # Wallet service
        'srv-assets'   # Assets service
    ]

    all_routes = []

    # Extract routes from each service
    for service in core_services:
        routes = extract_routes_from_service(service)
        all_routes.extend(routes)

    print(f"\nTotal routes extracted: {len(all_routes)}")

    # Save to CSV
    os.makedirs('reports/parity', exist_ok=True)
    csv_file = 'reports/parity/BACKEND_ROUTES_EXTRACTED.csv'

    with open(csv_file, 'w', newline='', encoding='utf-8') as f:
        if all_routes:
            fieldnames = all_routes[0].keys()
            writer = csv.DictWriter(f, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(all_routes)

    print(f"Saved routes to: {csv_file}")

    # Generate summary by service
    service_summary = {}
    for route in all_routes:
        service = route['service']
        if service not in service_summary:
            service_summary[service] = 0
        service_summary[service] += 1

    print("\nRoutes by service:")
    for service, count in sorted(service_summary.items()):
        print(f"  {service}: {count} routes")

    return all_routes

if __name__ == "__main__":
    routes = main()
