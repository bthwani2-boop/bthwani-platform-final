#!/usr/bin/env python3
"""
Phase 12 - Inventory Frontend API Calls
Extract API usage from React Native and Next.js apps
"""

import os
import re
import csv
from pathlib import Path

def find_api_usage_in_file(file_path):
    """Extract API calls from a single file"""
    api_calls = []

    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # Look for common API call patterns
        patterns = [
            # apiClient calls (most common in this codebase)
            (r'apiClient\.(get|post|put|patch|delete)\s*\(\s*([^,\)\n]+)', 'apiClient'),
            # apiClient with template literals
            (r'apiClient\.(get|post|put|patch|delete)\s*\(\s*`([^`]+)`', 'apiClient_template'),
            # Service API calls
            (r'\.api\.(get|post|put|patch|delete)\s*\(\s*([^,\)\n]+)', 'service_api'),
            # Fetch API calls
            (r'fetch\s*\(\s*["\']([^"\']*)["\']', 'fetch'),
            # Axios calls
            (r'axios\.(get|post|put|patch|delete)\s*\(\s*["\']([^"\']*)["\']', 'axios'),
            # API client calls
            (r'api\.(get|post|put|patch|delete)\s*\(\s*["\']([^"\']*)["\']', 'api_client'),
            # Custom hooks
            (r'useApi\(["\']([^"\']*)["\']', 'useApi_hook'),
            (r'useQuery\(["\']([^"\']*)["\']', 'react_query'),
        ]

        for pattern, call_type in patterns:
            matches = re.findall(pattern, content)
            for match in matches:
                if isinstance(match, tuple):
                    if len(match) == 2:
                        method, url = match
                        # Clean URL from quotes if present
                        url = url.strip('"\'')

                        # Handle template literals (backticks)
                        if call_type == 'apiClient_template':
                            # Extract URL from template literal, may contain variables
                            url = url.replace('${', '{').replace('}', '}')  # Normalize template vars

                        api_calls.append({
                            'method': method.upper(),
                            'url': url,
                            'call_type': call_type,
                            'file': file_path,
                            'line_context': find_line_context(content, url)
                        })
                else:
                    url = match
                    # Try to infer method from context
                    method = infer_method_from_context(content, url)
                    api_calls.append({
                        'method': method,
                        'url': url,
                        'call_type': call_type,
                        'file': file_path,
                        'line_context': find_line_context(content, url)
                    })

    except Exception as e:
        print(f"Error processing {file_path}: {e}")

    return api_calls

def infer_method_from_context(content, url):
    """Try to infer HTTP method from surrounding context"""
    # Look for method hints in nearby lines
    lines = content.split('\n')
    for i, line in enumerate(lines):
        if url in line:
            # Check previous lines for method hints
            for j in range(max(0, i-3), min(len(lines), i+4)):
                check_line = lines[j].strip().lower()
                if 'get' in check_line and ('fetch' in check_line or 'axios' in check_line):
                    return 'GET'
                elif 'post' in check_line and ('fetch' in check_line or 'axios' in check_line):
                    return 'POST'
                elif 'put' in check_line and ('fetch' in check_line or 'axios' in check_line):
                    return 'PUT'
                elif 'delete' in check_line and ('fetch' in check_line or 'axios' in check_line):
                    return 'DELETE'

    return 'UNKNOWN'

def find_line_context(content, search_text):
    """Find the line containing the API call for context"""
    lines = content.split('\n')
    for line in lines:
        if search_text in line:
            return line.strip()
    return ""

def inventory_app_apis(app_path, app_name):
    """Inventory all API calls in a specific app"""
    all_api_calls = []

    # Define directories to scan
    scan_dirs = ['src', 'app']  # React Native and Next.js structures

    for scan_dir in scan_dirs:
        scan_path = os.path.join(app_path, scan_dir)
        if os.path.exists(scan_path):
            for root, dirs, files in os.walk(scan_path):
                for file in files:
                    if file.endswith(('.ts', '.tsx', '.js', '.jsx')):
                        file_path = os.path.join(root, file)
                        api_calls = find_api_usage_in_file(file_path)
                        for call in api_calls:
                            call['app'] = app_name
                            all_api_calls.append(call)

    print(f"Found {len(all_api_calls)} API calls in {app_name}")
    return all_api_calls

def normalize_api_url(url):
    """Normalize API URL for comparison"""
    # Remove base URLs and normalize paths
    url = url.replace('http://localhost:3000', '')
    url = url.replace('https://api.example.com', '')
    url = url.replace('/api/v1', '')  # Remove common API prefixes
    url = url.replace('/api', '')

    # Convert parameters to placeholders
    url = re.sub(r'/[0-9]+', '/{id}', url)
    url = re.sub(r'/\w{8}-\w{4}-\w{4}-\w{4}-\w{12}', '/{uuid}', url)  # UUID pattern

    return url

def deduplicate_api_calls(api_calls):
    """Remove duplicate API calls"""
    unique_calls = {}
    for call in api_calls:
        key = f"{call['method']}_{call['url']}_{call['app']}"
        if key not in unique_calls:
            unique_calls[key] = call

    return list(unique_calls.values())

def create_api_inventory_report(api_calls, app_name):
    """Create CSV report for API inventory"""
    report_file = f"reports/parity/{app_name}_api_inventory.csv"
    os.makedirs(os.path.dirname(report_file), exist_ok=True)

    fieldnames = ['app', 'method', 'url', 'normalized_url', 'call_type', 'file', 'line_context']

    with open(report_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()

        for call in api_calls:
            normalized_url = normalize_api_url(call['url'])
            call['normalized_url'] = normalized_url
            writer.writerow(call)

    print(f"Created API inventory report: {report_file}")
    return report_file

def main():
    """Main inventory function"""
    print("Phase 12 - Frontend API Inventory")
    print("=" * 50)

    # Define apps to inventory
    apps_to_scan = [
        ('apps/app-user', 'app-user'),
        ('apps/app-partner', 'app-partner'),
        ('apps/app-captain', 'app-captain'),
        ('apps/app-field', 'app-field'),
        ('web/webapp', 'webapp'),
        ('web/partner-portal', 'partner-portal'),
    ]

    all_api_calls = []

    # Scan each app
    for app_path, app_name in apps_to_scan:
        if os.path.exists(app_path):
            print(f"Scanning {app_name}...")
            app_api_calls = inventory_app_apis(app_path, app_name)
            all_api_calls.extend(app_api_calls)

            # Create individual app report
            create_api_inventory_report(app_api_calls, app_name)
        else:
            print(f"App {app_name} not found at {app_path}")

    # Deduplicate and create master report
    unique_api_calls = deduplicate_api_calls(all_api_calls)
    master_report = create_api_inventory_report(unique_api_calls, 'ALL_FRONTEND_APPS')

    print("\nInventory Summary:")
    print(f"Total API calls found: {len(all_api_calls)}")
    print(f"Unique API calls: {len(unique_api_calls)}")

    # Summary by app
    app_summary = {}
    for call in all_api_calls:
        app = call['app']
        app_summary[app] = app_summary.get(app, 0) + 1

    print("API calls by app:")
    for app, count in sorted(app_summary.items()):
        print(f"  {app}: {count}")

    # Summary by method
    method_summary = {}
    for call in unique_api_calls:
        method = call['method']
        method_summary[method] = method_summary.get(method, 0) + 1

    print("API calls by method:")
    for method, count in sorted(method_summary.items()):
        print(f"  {method}: {count}")

    print(f"\nMaster inventory saved to: {master_report}")

    return unique_api_calls

if __name__ == "__main__":
    api_inventory = main()
