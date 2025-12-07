#!/usr/bin/env python3
"""
Script to create Master Dashboard files:
1. Master_dashboard OpenAPI.yaml - Extract dashboard-related paths from Master_OpenAPI.yaml
2. Master_dashboard SCREENS_CATALOG.csv - Merge all SCREENS_CATALOG.csv files
3. Master_dashboard TRACEABILITY.csv - Extract dashboard-related traces from TRACE_TABLE.csv
4. Master_dashboard RUNTIME_VARS_CATALOG.json - Convert RUNTIME_VARS_CATALOG.csv to JSON
"""

import yaml
import json
import csv
import os
from pathlib import Path
from collections import defaultdict

# Dashboard tags to filter
DASH_TAGS = [
    'DASH-ADMIN', 'DASH-OPS', 'DASH-FIN', 'DASH-HR', 'DASH-MKT', 
    'DASH-SUPPORT', 'DASH-FLEET', 'DASH-PARTNER', 'DASH-BI', 
    'DASH-CRM', 'DASH-SSOT', 'DASH-AUTH', 'DASH-RBAC', 'DASH-DATA', 
    'DASH-USER', 'admin.audit', 'admin.decisions', 'admin.feature_flags', 
    'admin.partners', 'admin.runtime_vars', 'admin.users'
]

# Dashboard-related surface IDs
DASH_SURFACES = [
    'DASH-ADMIN', 'DASH-OPS', 'DASH-FIN', 'DASH-HR', 'DASH-MKT',
    'DASH-SUPPORT', 'DASH-FLEET', 'DASH-PARTNER', 'DASH-BI',
    'DASH-CRM', 'DASH-SSOT', 'marketing'
]

def extract_dashboard_paths(master_openapi_path, output_path):
    """Extract dashboard-related paths from Master_OpenAPI.yaml"""
    print(f"Reading {master_openapi_path}...")
    with open(master_openapi_path, 'r', encoding='utf-8') as f:
        data = yaml.safe_load(f)
    
    dashboard_paths = {}
    all_schemas = data.get('components', {}).get('schemas', {})
    all_parameters = data.get('components', {}).get('parameters', {})
    all_responses = data.get('components', {}).get('responses', {})
    all_security = data.get('components', {}).get('securitySchemes', {})
    
    # Filter paths that have dashboard tags
    for path, path_item in data.get('paths', {}).items():
        path_operations = []
        for method in ['get', 'post', 'put', 'patch', 'delete']:
            op = path_item.get(method)
            if op:
                tags = op.get('tags', [])
                if any(tag in DASH_TAGS for tag in tags):
                    path_operations.append((method, op))
        
        if path_operations:
            # Create path item with only dashboard operations
            new_path_item = {}
            for method, op in path_operations:
                new_path_item[method] = op
            dashboard_paths[path] = new_path_item
    
    # Filter tags
    dashboard_tags = [t for t in data.get('tags', []) if t.get('name') in DASH_TAGS]
    
    # Create output
    output = {
        'openapi': data.get('openapi', '3.0.3'),
        'info': data.get('info', {}),
        'servers': data.get('servers', []),
        'tags': dashboard_tags,
        'paths': dashboard_paths,
        'components': {
            'schemas': all_schemas,
            'parameters': all_parameters,
            'responses': all_responses,
            'securitySchemes': all_security
        }
    }
    
    # Write output
    print(f"Writing {len(dashboard_paths)} dashboard paths to {output_path}...")
    with open(output_path, 'w', encoding='utf-8') as f:
        yaml.dump(output, f, allow_unicode=True, sort_keys=False, default_flow_style=False)
    
    print(f"✓ Created {output_path} with {len(dashboard_paths)} paths")

def merge_screens_catalog(root_dir, output_path):
    """Merge all SCREENS_CATALOG.csv files"""
    print("Scanning for SCREENS_CATALOG.csv files...")
    
    screens_files = list(Path(root_dir).rglob('**/SCREENS_CATALOG.csv'))
    
    all_screens = []
    all_headers = set()
    
    # First pass: collect all headers
    for file_path in screens_files:
        # Skip artifacts directory
        if 'artifacts' in str(file_path):
            continue
        
        with open(file_path, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            if reader.fieldnames:
                all_headers.update(reader.fieldnames)
    
    # Add source_file to headers if not present
    if 'source_file' not in all_headers:
        all_headers.add('source_file')
    
    headers = sorted(list(all_headers))
    
    # Second pass: read all rows
    for file_path in screens_files:
        # Skip artifacts directory
        if 'artifacts' in str(file_path):
            continue
        
        print(f"  Reading {file_path}...")
        with open(file_path, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                # Add source file info if not present
                if 'source_file' not in row or not row['source_file']:
                    row['source_file'] = str(file_path.relative_to(root_dir))
                # Ensure all headers are present in row
                for header in headers:
                    if header not in row:
                        row[header] = ''
                all_screens.append(row)
    
    # Write merged file
    print(f"Writing {len(all_screens)} screens to {output_path}...")
    with open(output_path, 'w', encoding='utf-8', newline='') as f:
        if headers:
            writer = csv.DictWriter(f, fieldnames=headers)
            writer.writeheader()
            writer.writerows(all_screens)
    
    print(f"✓ Created {output_path} with {len(all_screens)} screens from {len(screens_files)} files")

def extract_dashboard_traces(trace_table_path, output_path):
    """Extract dashboard-related traces from TRACE_TABLE.csv"""
    print(f"Reading {trace_table_path}...")
    
    dashboard_traces = []
    headers = None
    total_count = 0
    
    with open(trace_table_path, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        headers = reader.fieldnames
        
        for row in reader:
            total_count += 1
            # Get surface_id - handle both dict access and direct access
            surface_id = ''
            if 'surface_id' in row:
                surface_id = str(row['surface_id']).strip()
            elif len(row) > 0:
                # Fallback: get first value if surface_id key doesn't exist
                first_key = list(row.keys())[0] if row.keys() else None
                if first_key:
                    surface_id = str(row[first_key]).strip()
            
            # Check if it's a dashboard-related surface
            # Match exact prefix (DASH-) or exact match (marketing)
            if surface_id.startswith('DASH-') or surface_id == 'marketing':
                dashboard_traces.append(row)
    
    print(f"  Processed {total_count} total traces, found {len(dashboard_traces)} dashboard traces")
    
    # Write output
    print(f"Writing {len(dashboard_traces)} dashboard traces to {output_path}...")
    with open(output_path, 'w', encoding='utf-8', newline='') as f:
        if headers:
            writer = csv.DictWriter(f, fieldnames=headers)
            writer.writeheader()
            writer.writerows(dashboard_traces)
    
    print(f"✓ Created {output_path} with {len(dashboard_traces)} traces")

def convert_runtime_vars_to_json(runtime_vars_path, output_path):
    """Convert RUNTIME_VARS_CATALOG.csv to JSON"""
    print(f"Reading {runtime_vars_path}...")
    
    runtime_vars = []
    
    with open(runtime_vars_path, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            runtime_vars.append(row)
    
    # Write JSON output
    print(f"Writing {len(runtime_vars)} runtime variables to {output_path}...")
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(runtime_vars, f, ensure_ascii=False, indent=2)
    
    print(f"✓ Created {output_path} with {len(runtime_vars)} variables")

def main():
    root_dir = Path(__file__).parent.parent
    oas_dir = root_dir / 'oas'
    traces_dir = root_dir / 'traces'
    runtime_dir = root_dir / 'runtime'
    dashboards_dir = root_dir / 'dashboards'
    output_dir = root_dir / 'dashboards'
    
    # Create output directory if it doesn't exist
    output_dir.mkdir(parents=True, exist_ok=True)
    
    print("=" * 80)
    print("Creating Master Dashboard Files")
    print("=" * 80)
    print()
    
    # 1. Master_dashboard OpenAPI.yaml
    master_openapi_path = oas_dir / 'Master_OpenAPI.yaml'
    if master_openapi_path.exists():
        extract_dashboard_paths(
            master_openapi_path,
            output_dir / 'Master_dashboard OpenAPI.yaml'
        )
    else:
        print(f"✗ {master_openapi_path} not found")
    print()
    
    # 2. Master_dashboard SCREENS_CATALOG.csv
    merge_screens_catalog(root_dir, output_dir / 'Master_dashboard SCREENS_CATALOG.csv')
    print()
    
    # 3. Master_dashboard TRACEABILITY.csv
    trace_table_path = traces_dir / 'TRACE_TABLE.csv'
    if trace_table_path.exists():
        extract_dashboard_traces(
            trace_table_path,
            output_dir / 'Master_dashboard TRACEABILITY.csv'
        )
    else:
        print(f"✗ {trace_table_path} not found")
    print()
    
    # 4. Master_dashboard RUNTIME_VARS_CATALOG.json
    runtime_vars_path = runtime_dir / 'RUNTIME_VARS_CATALOG.csv'
    if runtime_vars_path.exists():
        convert_runtime_vars_to_json(
            runtime_vars_path,
            output_dir / 'Master_dashboard RUNTIME_VARS_CATALOG.json'
        )
    else:
        print(f"✗ {runtime_vars_path} not found")
    print()
    
    print("=" * 80)
    print("✓ All Master Dashboard files created successfully!")
    print("=" * 80)

if __name__ == '__main__':
    main()

