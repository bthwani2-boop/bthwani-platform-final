#!/usr/bin/env python3
"""
Comprehensive Dashboard Analysis and Update Script
تحليل شامل وتحديث لجميع ملفات لوحات التحكم
"""

import yaml
import json
import csv
import os
from pathlib import Path
from collections import defaultdict
import re

# Dashboard tags to filter
DASH_TAGS = [
    'DASH-ADMIN', 'DASH-OPS', 'DASH-FIN', 'DASH-HR', 'DASH-MKT', 
    'DASH-SUPPORT', 'DASH-FLEET', 'DASH-PARTNER', 'DASH-BI', 
    'DASH-CRM', 'DASH-SSOT', 'DASH-AUTH', 'DASH-RBAC', 'DASH-DATA', 
    'DASH-USER', 'DASH-ESF', 'DASH-MRF', 'DASH-SND', 'DASH-KWD',
    'DASH-KNZ', 'DASH-ARB', 'DASH-WLT', 'DASH-AMN',
    'admin.audit', 'admin.decisions', 'admin.feature_flags', 
    'admin.partners', 'admin.runtime_vars', 'admin.users'
]

# Dashboard hub IDs from IA_MAP.json
DASHBOARD_HUBS = [
    'HUB_DASH_ADMIN', 'HUB_DASH_OPS', 'HUB_DASH_FINANCE', 
    'HUB_DASH_SUPPORT', 'HUB_DASH_MARKETING', 'HUB_DASH_HR',
    'HUB_DASH_OBSERVABILITY', 'HUB_DASH_SECURITY', 'HUB_DASH_DATA',
    'HUB_DASH_DEVELOPER', 'HUB_DASH_FLEET', 'HUB_DASH_PARTNER',
    'HUB_DASH_SSOT', 'HUB_DASH_SERVICES', 'HUB_DASH_PLATFORM'
]

def load_ia_map(ia_map_path):
    """Load IA_MAP.json to understand dashboard structure"""
    with open(ia_map_path, 'r', encoding='utf-8') as f:
        return json.load(f)

def extract_all_dashboard_paths(root_dir, output_path):
    """Extract ALL dashboard-related paths from ALL OpenAPI files"""
    print("=" * 80)
    print("Step 1: Extracting ALL dashboard paths from ALL OpenAPI files")
    print("=" * 80)
    
    # Read Master_OpenAPI.yaml
    master_openapi_path = root_dir / 'oas' / 'Master_OpenAPI.yaml'
    print(f"\nReading {master_openapi_path}...")
    
    with open(master_openapi_path, 'r', encoding='utf-8') as f:
        master_data = yaml.safe_load(f)
    
    # Also read all service-specific OpenAPI files
    services_dir = root_dir / 'oas' / 'services'
    service_paths = {}
    
    if services_dir.exists():
        for service_file in services_dir.rglob('openapi.yaml'):
            print(f"  Reading {service_file.relative_to(root_dir)}...")
            try:
                with open(service_file, 'r', encoding='utf-8') as f:
                    service_data = yaml.safe_load(f)
                    service_paths[str(service_file)] = service_data
            except Exception as e:
                print(f"    Warning: Could not read {service_file}: {e}")
    
    # Collect all dashboard paths
    dashboard_paths = {}
    all_schemas = {}
    all_parameters = {}
    all_responses = {}
    all_security = {}
    
    # Process Master_OpenAPI.yaml
    print("\nProcessing Master_OpenAPI.yaml...")
    for path, path_item in master_data.get('paths', {}).items():
        path_operations = []
        for method in ['get', 'post', 'put', 'patch', 'delete']:
            op = path_item.get(method)
            if op:
                tags = op.get('tags', [])
                if any(tag in DASH_TAGS for tag in tags):
                    path_operations.append((method, op))
        
        if path_operations:
            new_path_item = {}
            for method, op in path_operations:
                new_path_item[method] = op
            dashboard_paths[path] = new_path_item
    
    # Process service-specific OpenAPI files
    print("\nProcessing service-specific OpenAPI files...")
    for service_file, service_data in service_paths.items():
        for path, path_item in service_data.get('paths', {}).items():
            path_operations = []
            for method in ['get', 'post', 'put', 'patch', 'delete']:
                op = path_item.get(method)
                if op:
                    tags = op.get('tags', [])
                    if any(tag in DASH_TAGS for tag in tags):
                        path_operations.append((method, op))
            
            if path_operations:
                # Merge with existing paths or add new
                if path not in dashboard_paths:
                    dashboard_paths[path] = {}
                for method, op in path_operations:
                    dashboard_paths[path][method] = op
    
    # Collect all components
    for data in [master_data] + list(service_paths.values()):
        components = data.get('components', {})
        all_schemas.update(components.get('schemas', {}))
        all_parameters.update(components.get('parameters', {}))
        all_responses.update(components.get('responses', {}))
        all_security.update(components.get('securitySchemes', {}))
    
    # Filter tags
    dashboard_tags = [t for t in master_data.get('tags', []) if t.get('name') in DASH_TAGS]
    
    # Create output
    output = {
        'openapi': master_data.get('openapi', '3.0.3'),
        'info': {
            **master_data.get('info', {}),
            'title': 'BThwani Platform - Dashboard APIs',
            'description': 'Comprehensive OpenAPI specification for all BThwani Platform dashboard endpoints. This includes all operations from Master_OpenAPI.yaml and all service-specific OpenAPI files.'
        },
        'servers': master_data.get('servers', []),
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
    print(f"\nWriting {len(dashboard_paths)} dashboard paths to {output_path}...")
    with open(output_path, 'w', encoding='utf-8') as f:
        yaml.dump(output, f, allow_unicode=True, sort_keys=False, default_flow_style=False)
    
    print(f"✓ Created {output_path} with {len(dashboard_paths)} paths")
    return len(dashboard_paths)

def merge_all_screens(root_dir, output_path):
    """Merge ALL SCREENS_CATALOG.csv files comprehensively"""
    print("\n" + "=" * 80)
    print("Step 2: Merging ALL SCREENS_CATALOG.csv files")
    print("=" * 80)
    
    screens_files = list(Path(root_dir).rglob('**/SCREENS_CATALOG.csv'))
    
    all_screens = []
    all_headers = set()
    
    # First pass: collect all headers
    print("\nCollecting headers from all files...")
    for file_path in screens_files:
        if 'artifacts' in str(file_path):
            continue
        
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                reader = csv.DictReader(f)
                if reader.fieldnames:
                    all_headers.update(reader.fieldnames)
        except Exception as e:
            print(f"  Warning: Could not read headers from {file_path}: {e}")
    
    if 'source_file' not in all_headers:
        all_headers.add('source_file')
    
    headers = sorted(list(all_headers))
    print(f"  Found {len(headers)} unique headers: {', '.join(headers)}")
    
    # Second pass: read all rows
    print("\nReading all screen entries...")
    for file_path in screens_files:
        if 'artifacts' in str(file_path):
            continue
        
        try:
            print(f"  Reading {file_path.relative_to(root_dir)}...")
            with open(file_path, 'r', encoding='utf-8') as f:
                reader = csv.DictReader(f)
                for row in reader:
                    if 'source_file' not in row or not row['source_file']:
                        row['source_file'] = str(file_path.relative_to(root_dir))
                    # Ensure all headers are present
                    for header in headers:
                        if header not in row:
                            row[header] = ''
                    all_screens.append(row)
        except Exception as e:
            print(f"    Warning: Could not read {file_path}: {e}")
    
    # Write merged file
    print(f"\nWriting {len(all_screens)} screens to {output_path}...")
    with open(output_path, 'w', encoding='utf-8', newline='') as f:
        if headers:
            writer = csv.DictWriter(f, fieldnames=headers)
            writer.writeheader()
            writer.writerows(all_screens)
    
    print(f"✓ Created {output_path} with {len(all_screens)} screens from {len(screens_files)} files")
    return len(all_screens)

def extract_all_dashboard_traces(trace_table_path, output_path):
    """Extract ALL dashboard-related traces"""
    print("\n" + "=" * 80)
    print("Step 3: Extracting ALL dashboard traces")
    print("=" * 80)
    
    print(f"Reading {trace_table_path}...")
    
    dashboard_traces = []
    headers = None
    total_count = 0
    
    with open(trace_table_path, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        headers = reader.fieldnames
        
        for row in reader:
            total_count += 1
            surface_id = ''
            if 'surface_id' in row:
                surface_id = str(row['surface_id']).strip()
            elif len(row) > 0:
                first_key = list(row.keys())[0] if row.keys() else None
                if first_key:
                    surface_id = str(row[first_key]).strip()
            
            # Check if it's a dashboard-related surface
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
    return len(dashboard_traces)

def convert_runtime_vars_to_json(runtime_vars_path, output_path):
    """Convert RUNTIME_VARS_CATALOG.csv to JSON"""
    print("\n" + "=" * 80)
    print("Step 4: Converting runtime variables to JSON")
    print("=" * 80)
    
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
    return len(runtime_vars)

def generate_comprehensive_report(root_dir, output_dir, stats):
    """Generate comprehensive analysis report"""
    print("\n" + "=" * 80)
    print("Step 5: Generating comprehensive report")
    print("=" * 80)
    
    # Load IA_MAP.json
    ia_map_path = root_dir / 'IA_MAP.json'
    ia_map = None
    if ia_map_path.exists():
        with open(ia_map_path, 'r', encoding='utf-8') as f:
            ia_map = json.load(f)
    
    report = f"""# Comprehensive Dashboard Analysis Report
# تقرير التحليل الشامل للوحات التحكم

Generated: {Path(__file__).stat().st_mtime}

## Executive Summary / الملخص التنفيذي

This report provides a comprehensive analysis of all BThwani Platform dashboards, their endpoints, screens, traces, and runtime variables.

يوفر هذا التقرير تحليلاً شاملاً لجميع لوحات تحكم منصة بثواني، ونقاط النهاية، والشاشات، والتتبع، ومتغيرات وقت التشغيل.

## Dashboard Statistics / إحصائيات لوحات التحكم

### Total Dashboards / إجمالي لوحات التحكم: {len(DASHBOARD_HUBS)}

Dashboard Hub IDs:
"""
    
    for hub_id in DASHBOARD_HUBS:
        report += f"- {hub_id}\n"
    
    if ia_map:
        dashboards = ia_map.get('structure', {}).get('dashboards', [])
        report += f"\n### Dashboard Details / تفاصيل لوحات التحكم\n\n"
        for dash in dashboards:
            report += f"#### {dash.get('name_en')} / {dash.get('name_ar')}\n"
            report += f"- Hub ID: `{dash.get('hub_id')}`\n"
            report += f"- Icon: {dash.get('icon')}\n"
            report += f"- RBAC Required: {', '.join(dash.get('rbac_required', []))}\n"
            report += f"- Services: {', '.join(dash.get('services', []))}\n"
            report += f"- Tabs: {len(dash.get('tabs', []))}\n"
            report += "\n"
    
    report += f"""
## File Statistics / إحصائيات الملفات

### Master_dashboard OpenAPI.yaml
- Total Dashboard Paths: {stats.get('paths', 0)}
- Total Tags: {len(DASH_TAGS)}

### Master_dashboard SCREENS_CATALOG.csv
- Total Screens: {stats.get('screens', 0)}

### Master_dashboard TRACEABILITY.csv
- Total Dashboard Traces: {stats.get('traces', 0)}

### Master_dashboard RUNTIME_VARS_CATALOG.json
- Total Runtime Variables: {stats.get('vars', 0)}

## Dashboard Tags / علامات لوحات التحكم

"""
    
    for tag in sorted(DASH_TAGS):
        report += f"- `{tag}`\n"
    
    report += f"""
## Recommendations / التوصيات

1. **Completeness Check**: Verify all dashboard endpoints are documented
2. **Traceability**: Ensure all screens have corresponding traces
3. **RBAC Alignment**: Confirm all endpoints have proper RBAC roles
4. **Service Coverage**: Validate all services have dashboard endpoints

## Next Steps / الخطوات التالية

1. Review the generated files for accuracy
2. Update IA_MAP.json if new dashboards are added
3. Ensure all endpoints are properly tagged
4. Validate traceability links
"""
    
    report_path = output_dir / 'COMPREHENSIVE_DASHBOARD_ANALYSIS_REPORT.md'
    with open(report_path, 'w', encoding='utf-8') as f:
        f.write(report)
    
    print(f"✓ Created comprehensive report: {report_path}")

def main():
    root_dir = Path(__file__).parent.parent
    output_dir = root_dir / 'dashboards'
    output_dir.mkdir(parents=True, exist_ok=True)
    
    print("=" * 80)
    print("COMPREHENSIVE DASHBOARD ANALYSIS & UPDATE")
    print("تحليل وتحديث شامل للوحات التحكم")
    print("=" * 80)
    print()
    
    stats = {}
    
    # 1. Extract all dashboard paths
    stats['paths'] = extract_all_dashboard_paths(
        root_dir,
        output_dir / 'Master_dashboard OpenAPI.yaml'
    )
    
    # 2. Merge all screens
    stats['screens'] = merge_all_screens(
        root_dir,
        output_dir / 'Master_dashboard SCREENS_CATALOG.csv'
    )
    
    # 3. Extract all dashboard traces
    trace_table_path = root_dir / 'traces' / 'TRACE_TABLE.csv'
    if trace_table_path.exists():
        stats['traces'] = extract_all_dashboard_traces(
            trace_table_path,
            output_dir / 'Master_dashboard TRACEABILITY.csv'
        )
    else:
        print(f"✗ {trace_table_path} not found")
        stats['traces'] = 0
    
    # 4. Convert runtime variables
    runtime_vars_path = root_dir / 'runtime' / 'RUNTIME_VARS_CATALOG.csv'
    if runtime_vars_path.exists():
        stats['vars'] = convert_runtime_vars_to_json(
            runtime_vars_path,
            output_dir / 'Master_dashboard RUNTIME_VARS_CATALOG.json'
        )
    else:
        print(f"✗ {runtime_vars_path} not found")
        stats['vars'] = 0
    
    # 5. Generate comprehensive report
    generate_comprehensive_report(root_dir, output_dir, stats)
    
    print("\n" + "=" * 80)
    print("✓ COMPREHENSIVE ANALYSIS COMPLETE!")
    print("✓ تم إكمال التحليل الشامل!")
    print("=" * 80)
    print(f"\nSummary / الملخص:")
    print(f"  - Dashboard Paths: {stats.get('paths', 0)}")
    print(f"  - Screens: {stats.get('screens', 0)}")
    print(f"  - Traces: {stats.get('traces', 0)}")
    print(f"  - Runtime Variables: {stats.get('vars', 0)}")
    print(f"  - Total Dashboards: {len(DASHBOARD_HUBS)}")

if __name__ == '__main__':
    main()

