#!/usr/bin/env python3
"""
Extract API calls from mobile apps and web apps.
"""

import os
import re
import csv
from pathlib import Path
from typing import Dict, List, Set

def extract_api_calls_from_constants(file_path: str) -> List[Dict]:
    """Extract API calls from constants files."""
    calls = []
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # Find API_ENDPOINTS object
        endpoints_match = re.search(r'API_ENDPOINTS\s*=\s*\{(.*?)\}\s*as\s+const', content, re.DOTALL)
        if endpoints_match:
            endpoints_content = endpoints_match.group(1)

            # Extract service sections
            service_pattern = r'(\w+):\s*\{([^}]+)\}'
            service_matches = re.findall(service_pattern, endpoints_content, re.MULTILINE)

            for service_name, service_content in service_matches:
                # Extract individual endpoints
                endpoint_pattern = r'(\w+):\s*[\'"]([^\'"]*)[\'"]'
                endpoint_matches = re.findall(endpoint_pattern, service_content)

                for endpoint_name, path in endpoint_matches:
                    calls.append({
                        'app': 'app-user',
                        'service': service_name.lower(),
                        'endpoint_name': endpoint_name,
                        'path': path,
                        'method': 'GET',  # Default assumption
                        'source_file': file_path
                    })

                # Extract function-style endpoints
                func_pattern = r'(\w+):\s*\([^)]+\)\s*=>\s*[\'"]([^\'"]*)[\'"]'
                func_matches = re.findall(func_pattern, service_content)

                for endpoint_name, path_template in func_matches:
                    calls.append({
                        'app': 'app-user',
                        'service': service_name.lower(),
                        'endpoint_name': endpoint_name,
                        'path': path_template,
                        'method': 'GET',  # Default assumption
                        'source_file': file_path,
                        'is_template': True
                    })

    except Exception as e:
        print(f"Error processing {file_path}: {e}")

    return calls

def extract_api_calls_from_services(file_path: str) -> List[Dict]:
    """Extract API calls from service files."""
    calls = []
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # Find API calls in service files
        api_patterns = [
            (r'api\.(get|post|put|patch|delete)\(["\']([^"\']+)["\']', 'direct'),
            (r'fetch\(["\']([^"\']+)["\']', 'fetch'),
            (r'axios\.(get|post|put|patch|delete)\(["\']([^"\']+)["\']', 'axios'),
        ]

        for pattern, call_type in api_patterns:
            matches = re.findall(pattern, content, re.IGNORECASE)
            for match in matches:
                if len(match) == 2:
                    method, path = match
                else:
                    method = 'GET'
                    path = match[0]

                calls.append({
                    'app': file_path.split('/')[1] if len(file_path.split('/')) > 1 else 'unknown',
                    'service': 'unknown',
                    'endpoint_name': 'unknown',
                    'path': path,
                    'method': method.upper(),
                    'source_file': file_path,
                    'call_type': call_type
                })

    except Exception as e:
        print(f"Error processing {file_path}: {e}")

    return calls

def main():
    """Main extraction function."""
    all_calls = []
    root_dir = Path('.')

    # Extract from mobile app constants
    print("Extracting from mobile app constants...")
    for constants_file in root_dir.glob('apps/*/src/constants/api.ts'):
        calls = extract_api_calls_from_constants(str(constants_file))
        all_calls.extend(calls)
        print(f"Found {len(calls)} API calls in {constants_file}")

    # Extract from mobile app services
    print("Extracting from mobile app services...")
    for service_file in root_dir.glob('apps/*/src/services/**/*.ts'):
        calls = extract_api_calls_from_services(str(service_file))
        all_calls.extend(calls)
        print(f"Found {len(calls)} API calls in {service_file}")

    # Extract from web app services
    print("Extracting from web app services...")
    for service_file in root_dir.glob('web/*/src/**/*.ts'):
        if 'service' in str(service_file).lower() or 'api' in str(service_file).lower():
            calls = extract_api_calls_from_services(str(service_file))
            all_calls.extend(calls)
            print(f"Found {len(calls)} API calls in {service_file}")

    # Remove duplicates
    unique_calls = []
    seen = set()
    for call in all_calls:
        key = f"{call.get('app', '')}:{call.get('path', '')}:{call.get('method', '')}"
        if key not in seen:
            unique_calls.append(call)
            seen.add(key)

    # Save to CSV
    with open('all_app_api_calls.csv', 'w', newline='', encoding='utf-8') as csvfile:
        if unique_calls:
            fieldnames = list(unique_calls[0].keys())
            writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(unique_calls)

    print(f"Total unique API calls extracted: {len(unique_calls)}")
    print("Results saved to all_app_api_calls.csv")

if __name__ == '__main__':
    main()
