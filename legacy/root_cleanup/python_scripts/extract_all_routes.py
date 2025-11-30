#!/usr/bin/env python3
"""
Comprehensive route extraction script for BThwani platform.
Extracts all routes from NestJS controllers and other API endpoints.
"""

import os
import re
import csv
import json
from pathlib import Path
from typing import Dict, List, Set, Tuple

def extract_controller_routes(file_path: str) -> List[Dict]:
    """Extract routes from a single NestJS controller file."""
    routes = []
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # Find controller base path
        controller_match = re.search(r'@Controller\(["\']([^"\']+)["\']', content)
        if not controller_match:
            return routes

        base_path = controller_match.group(1)

        # Find all HTTP method decorators
        method_patterns = [
            (r'@Get\(["\']([^"\']*)["\']', 'GET'),
            (r'@Post\(["\']([^"\']*)["\']', 'POST'),
            (r'@Put\(["\']([^"\']*)["\']', 'PUT'),
            (r'@Patch\(["\']([^"\']*)["\']', 'PATCH'),
            (r'@Delete\(["\']([^"\']*)["\']', 'DELETE'),
        ]

        for pattern, method in method_patterns:
            matches = re.findall(pattern, content)
            for match in matches:
                full_path = f"/{base_path}/{match}".replace('//', '/')
                routes.append({
                    'method': method,
                    'path': full_path,
                    'source_file': file_path,
                    'service': file_path.split('/')[1] if len(file_path.split('/')) > 1 else 'unknown'
                })

    except Exception as e:
        print(f"Error processing {file_path}: {e}")

    return routes

def extract_openapi_routes(file_path: str) -> List[Dict]:
    """Extract routes from OpenAPI YAML files."""
    routes = []
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # Simple YAML parsing for paths
        path_section = re.search(r'paths:(.*?)(?:\n\w|$)', content, re.DOTALL)
        if path_section:
            paths_content = path_section.group(1)

            # Find all path definitions
            path_pattern = r'\n\s*([\'"]/[^\'"]+[\'"]):\s*\n'
            path_matches = re.findall(path_pattern, paths_content)

            for path_match in path_matches:
                path = path_match.strip('"\'')

                # Find HTTP methods under this path
                method_pattern = r'\n\s*(get|post|put|patch|delete):'
                method_matches = re.findall(method_pattern, paths_content, re.IGNORECASE)

                for method in method_matches:
                    routes.append({
                        'method': method.upper(),
                        'path': path,
                        'source_file': file_path,
                        'service': 'openapi'
                    })

    except Exception as e:
        print(f"Error processing OpenAPI {file_path}: {e}")

    return routes

def extract_api_calls_from_apps(file_path: str) -> List[Dict]:
    """Extract API calls from mobile/web apps."""
    routes = []
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # Find API calls in various formats
        api_patterns = [
            r'api\.(get|post|put|patch|delete)\(["\']([^"\']+)["\']',
            r'fetch\(["\']([^"\']+)["\']',
            r'axios\.(get|post|put|patch|delete)\(["\']([^"\']+)["\']',
        ]

        for pattern in api_patterns:
            matches = re.findall(pattern, content, re.IGNORECASE)
            for match in matches:
                if len(match) == 2:
                    method, path = match
                else:
                    method = 'GET'  # default for fetch
                    path = match[0]

                routes.append({
                    'method': method.upper(),
                    'path': path,
                    'source_file': file_path,
                    'service': 'app'
                })

    except Exception as e:
        print(f"Error processing app file {file_path}: {e}")

    return routes

def main():
    """Main extraction function."""
    all_routes = []
    root_dir = Path('.')

    # 1. Extract from NestJS controllers
    print("Extracting from NestJS controllers...")
    for controller_file in root_dir.rglob('**/interfaces/controllers/*.controller.ts'):
        routes = extract_controller_routes(str(controller_file))
        all_routes.extend(routes)
        print(f"Found {len(routes)} routes in {controller_file}")

    # 2. Extract from OpenAPI files
    print("Extracting from OpenAPI files...")
    for openapi_file in root_dir.rglob('**/*.yaml'):
        if 'openapi' in str(openapi_file).lower():
            routes = extract_openapi_routes(str(openapi_file))
            all_routes.extend(routes)
            print(f"Found {len(routes)} routes in {openapi_file}")

    # 3. Extract from app API calls
    print("Extracting from app API calls...")
    for app_file in root_dir.rglob('**/src/**/*.ts'):
        if 'api' in str(app_file).lower() or 'service' in str(app_file).lower():
            routes = extract_api_calls_from_apps(str(app_file))
            all_routes.extend(routes)

    # 4. Extract from web app API calls
    for web_file in root_dir.rglob('**/src/**/*.ts'):
        if 'api' in str(web_file).lower() or 'service' in str(web_file).lower():
            routes = extract_api_calls_from_apps(str(web_file))
            all_routes.extend(routes)

    # Remove duplicates
    unique_routes = []
    seen = set()
    for route in all_routes:
        key = f"{route['method']}:{route['path']}"
        if key not in seen:
            unique_routes.append(route)
            seen.add(key)

    # Save to CSV
    with open('all_extracted_routes.csv', 'w', newline='', encoding='utf-8') as csvfile:
        fieldnames = ['method', 'path', 'source_file', 'service']
        writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(unique_routes)

    # Save to JSON
    with open('all_extracted_routes.json', 'w', encoding='utf-8') as jsonfile:
        json.dump(unique_routes, jsonfile, indent=2, ensure_ascii=False)

    print(f"Total unique routes extracted: {len(unique_routes)}")
    print("Results saved to all_extracted_routes.csv and all_extracted_routes.json")

if __name__ == '__main__':
    main()
