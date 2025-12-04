#!/usr/bin/env python3
"""
Phase 13 - Inventory Dashboards Hubs from Code
Extract dashboard hub configurations from web/dashboards source code
"""

import os
import json
import re
import csv
from pathlib import Path

def extract_dashboard_hubs_from_code():
    """Extract dashboard hub configurations from source code"""

    hubs_found = []

    # Define directories to scan for dashboard configurations
    scan_dirs = [
        'web/dashboards/src/app/[locale]/dashboards',
        'web/dashboards/src/components/dashboards'
    ]

    for scan_dir in scan_dirs:
        full_scan_path = os.path.join(scan_dir)
        if not os.path.exists(full_scan_path):
            continue

        print(f"Scanning: {scan_dir}")

        for root, dirs, files in os.walk(full_scan_path):
            for file in files:
                if file.endswith(('.tsx', '.ts', '.js')):
                    file_path = os.path.join(root, file)
                    hubs_in_file = extract_hubs_from_file(file_path)
                    hubs_found.extend(hubs_in_file)

    # Remove duplicates
    unique_hubs = {}
    for hub in hubs_found:
        key = hub['hub_id']
        if key not in unique_hubs:
            unique_hubs[key] = hub

    return list(unique_hubs.values())

def extract_hubs_from_file(file_path):
    """Extract hub configurations from a single file"""

    hubs = []

    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # Look for hub configurations in various patterns

        # Pattern 1: HUB_DASH_* constants
        hub_constants = re.findall(r'HUB_DASH_[A-Z_]+', content)
        for hub_const in hub_constants:
            hub_id = hub_const
            hub_name = hub_const.replace('HUB_DASH_', '').replace('_', ' ').title()

            hubs.append({
                'hub_id': hub_id,
                'source': 'constant',
                'file': file_path,
                'name': hub_name,
                'confidence': 'high'
            })

        # Pattern 2: Hub ID in object literals
        hub_objects = re.findall(r'hub_id["\']?\s*:\s*["\']([^"\']+)["\']', content)
        for hub_id in hub_objects:
            if hub_id.startswith('HUB_DASH_'):
                hub_name = hub_id.replace('HUB_DASH_', '').replace('_', ' ').title()

                hubs.append({
                    'hub_id': hub_id,
                    'source': 'object_literal',
                    'file': file_path,
                    'name': hub_name,
                    'confidence': 'high'
                })

        # Pattern 3: Dynamic hub routing [hubId]
        # Check if file path contains [hubId] pattern
        if '[hubId]' in file_path or 'hubId' in content:
            # Look for hub references in the file
            hub_refs = re.findall(r'hubId|hub_id', content)
            if hub_refs:
                hubs.append({
                    'hub_id': 'DYNAMIC_HUBS',
                    'source': 'dynamic_routing',
                    'file': file_path,
                    'name': 'Dynamic Hub Routing',
                    'confidence': 'medium'
                })

        # Pattern 4: Import statements that might reference hubs
        import_lines = re.findall(r'import.*from.*["\'][^"\']*["\']', content)
        for import_line in import_lines:
            if 'hub' in import_line.lower() or 'dashboard' in import_line.lower():
                hubs.append({
                    'hub_id': 'IMPORT_REFERENCE',
                    'source': 'import_statement',
                    'file': file_path,
                    'name': 'Import Reference',
                    'confidence': 'low'
                })

    except Exception as e:
        print(f"Error processing {file_path}: {e}")

    return hubs

def load_ia_map_dashboards():
    """Load dashboard hubs from IA_MAP.json"""

    ia_dashboards = []

    try:
        with open('contracts/ia/IA_MAP_clean.json', 'r', encoding='utf-8') as f:
            ia_data = json.load(f)

        if 'structure' in ia_data and 'dashboards' in ia_data['structure']:
            for dashboard in ia_data['structure']['dashboards']:
                hub_id = dashboard.get('hub_id', '')
                name_en = dashboard.get('name_en', '')
                name_ar = dashboard.get('name_ar', '')
                description_en = dashboard.get('description_en', '')
                rbac_required = dashboard.get('rbac_required', [])
                services = dashboard.get('services', [])
                tabs = dashboard.get('tabs', [])

                ia_dashboards.append({
                    'hub_id': hub_id,
                    'name_en': name_en,
                    'name_ar': name_ar,
                    'description_en': description_en,
                    'rbac_required': rbac_required,
                    'services': services,
                    'tabs_count': len(tabs),
                    'tabs': tabs,
                    'source': 'ia_map'
                })

    except Exception as e:
        print(f"Error loading IA_MAP: {e}")

    return ia_dashboards

def compare_code_hubs_with_ia_map(code_hubs, ia_hubs):
    """Compare hubs found in code with IA_MAP definitions"""

    # Create lookup for IA hubs
    ia_lookup = {hub['hub_id']: hub for hub in ia_hubs}

    comparison_results = {
        'hubs_in_code_only': [],
        'hubs_in_ia_only': [],
        'hubs_in_both': [],
        'hubs_dynamic': []
    }

    # Check code hubs against IA
    for code_hub in code_hubs:
        hub_id = code_hub['hub_id']

        if hub_id in ia_lookup:
            # Hub exists in both
            ia_hub = ia_lookup[hub_id]
            comparison_results['hubs_in_both'].append({
                'hub_id': hub_id,
                'code_source': code_hub,
                'ia_definition': ia_hub,
                'status': 'matched'
            })
        elif hub_id == 'DYNAMIC_HUBS':
            comparison_results['hubs_dynamic'].append(code_hub)
        else:
            # Hub only in code
            comparison_results['hubs_in_code_only'].append(code_hub)

    # Find IA hubs not in code
    code_hub_ids = {hub['hub_id'] for hub in code_hubs}
    for ia_hub in ia_hubs:
        hub_id = ia_hub['hub_id']
        if hub_id not in code_hub_ids:
            comparison_results['hubs_in_ia_only'].append(ia_hub)

    return comparison_results

def generate_inventory_report(code_hubs, ia_hubs, comparison):
    """Generate comprehensive inventory report"""

    report_file = "reports/parity/dashboard_hubs_inventory_report.csv"
    summary_file = "reports/parity/dashboard_hubs_inventory_summary.md"

    os.makedirs(os.path.dirname(report_file), exist_ok=True)

    # CSV Report
    fieldnames = ['hub_id', 'name', 'source_type', 'location', 'status', 'confidence',
                 'ia_name_en', 'ia_name_ar', 'tabs_count', 'services', 'rbac_required']

    with open(report_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()

        # Write code hubs
        for hub in code_hubs:
            row = {
                'hub_id': hub['hub_id'],
                'name': hub.get('name', ''),
                'source_type': 'code',
                'location': hub.get('file', ''),
                'status': 'found_in_code',
                'confidence': hub.get('confidence', ''),
                'ia_name_en': '',
                'ia_name_ar': '',
                'tabs_count': '',
                'services': '',
                'rbac_required': ''
            }
            writer.writerow(row)

        # Write IA hubs
        for hub in ia_hubs:
            row = {
                'hub_id': hub['hub_id'],
                'name': hub.get('name_en', ''),
                'source_type': 'ia_map',
                'location': 'contracts/ia/IA_MAP_clean.json',
                'status': 'defined_in_ia',
                'confidence': 'high',
                'ia_name_en': hub.get('name_en', ''),
                'ia_name_ar': hub.get('name_ar', ''),
                'tabs_count': hub.get('tabs_count', 0),
                'services': ', '.join(hub.get('services', [])),
                'rbac_required': ', '.join(hub.get('rbac_required', []))
            }
            writer.writerow(row)

    # Summary Report
    with open(summary_file, 'w', encoding='utf-8') as f:
        f.write('# Dashboard Hubs Inventory - Code vs IA_MAP Comparison\n\n')
        f.write(f'**Date:** Generated automatically\n')
        f.write(f'**Hubs in Code:** {len(code_hubs)}\n')
        f.write(f'**Hubs in IA_MAP:** {len(ia_hubs)}\n')
        f.write(f'**Hubs in Both:** {len(comparison["hubs_in_both"])}\n')
        f.write(f'**Code Only:** {len(comparison["hubs_in_code_only"])}\n')
        f.write(f'**IA Only:** {len(comparison["hubs_in_ia_only"])}\n')
        f.write(f'**Dynamic Hubs:** {len(comparison["hubs_dynamic"])}\n\n')

        f.write('## Comparison Results\n\n')

        f.write('### Hubs in Both Code and IA_MAP\n\n')
        if comparison['hubs_in_both']:
            f.write('| Hub ID | Name | Tabs | Services |\n')
            f.write('|--------|------|------|----------|\n')
            for item in comparison['hubs_in_both'][:10]:
                hub = item['ia_definition']
                f.write(f'| {hub["hub_id"]} | {hub["name_en"]} | {hub["tabs_count"]} | {", ".join(hub["services"])} |\n')
        else:
            f.write('*No hubs found in both code and IA_MAP*\n\n')

        f.write('### Hubs in Code Only\n\n')
        if comparison['hubs_in_code_only']:
            f.write('| Hub ID | Source | Confidence |\n')
            f.write('|--------|--------|------------|\n')
            for hub in comparison['hubs_in_code_only'][:10]:
                f.write(f'| {hub["hub_id"]} | {hub["source"]} | {hub["confidence"]} |\n')
        else:
            f.write('*No code-only hubs found*\n\n')

        f.write('### Hubs in IA_MAP Only\n\n')
        if comparison['hubs_in_ia_only']:
            f.write('| Hub ID | Name | Tabs | RBAC Required |\n')
            f.write('|--------|------|------|---------------|\n')
            for hub in comparison['hubs_in_ia_only'][:10]:
                f.write(f'| {hub["hub_id"]} | {hub["name_en"]} | {hub["tabs_count"]} | {", ".join(hub["rbac_required"])} |\n')
        else:
            f.write('*No IA-only hubs found*\n\n')

        f.write('### Dynamic Hubs\n\n')
        if comparison['hubs_dynamic']:
            f.write('| Source | File |\n')
            f.write('|--------|------|\n')
            for hub in comparison['hubs_dynamic']:
                f.write(f'| {hub["source"]} | {hub["file"]} |\n')
        else:
            f.write('*No dynamic hubs detected*\n\n')

        f.write('## Key Findings\n\n')

        total_code = len(code_hubs)
        total_ia = len(ia_hubs)
        matched = len(comparison['hubs_in_both'])
        code_only = len(comparison['hubs_in_code_only'])
        ia_only = len(comparison['hubs_in_ia_only'])

        if matched > 0:
            f.write(f'✅ **{matched} hubs** are properly defined in both code and IA_MAP\n\n')
        else:
            f.write('❌ **No hubs** are defined in both code and IA_MAP\n\n')

        if code_only > 0:
            f.write(f'⚠️ **{code_only} hubs** exist in code but are missing from IA_MAP\n\n')
        else:
            f.write('✅ All code hubs are defined in IA_MAP\n\n')

        if ia_only > 0:
            f.write(f'📋 **{ia_only} hubs** are planned in IA_MAP but not implemented in code\n\n')
        else:
            f.write('✅ All IA_MAP hubs are implemented in code\n\n')

        f.write('## Recommendations\n\n')

        if code_only > 0:
            f.write('1. **Add missing hubs to IA_MAP**\n')
            f.write('   - Define proper RBAC requirements\n')
            f.write('   - Specify associated services\n')
            f.write('   - Design tab structure\n\n')

        if ia_only > 0:
            f.write('2. **Implement planned hubs**\n')
            f.write('   - Create dashboard components\n')
            f.write('   - Implement routing\n')
            f.write('   - Add to navigation\n\n')

        if matched == 0:
            f.write('3. **Establish hub development workflow**\n')
            f.write('   - Define hub creation process\n')
            f.write('   - Ensure IA_MAP updates\n')
            f.write('   - Implement code changes\n\n')

        f.write('## Files Generated\n\n')
        f.write('- `reports/parity/dashboard_hubs_inventory_report.csv` - Complete hub inventory\n')
        f.write('- `reports/parity/dashboard_hubs_inventory_summary.md` - Executive summary\n\n')

    print(f"Generated inventory report: {report_file}")
    print(f"Generated summary: {summary_file}")

def main():
    """Main inventory function"""
    print("Phase 13 - Dashboard Hubs Inventory from Code")
    print("=" * 55)

    # Extract hubs from code
    code_hubs = extract_dashboard_hubs_from_code()

    # Load IA_MAP dashboards
    ia_hubs = load_ia_map_dashboards()

    print(f"Code hubs found: {len(code_hubs)}")
    print(f"IA_MAP hubs found: {len(ia_hubs)}")

    # Compare code with IA_MAP
    comparison = compare_code_hubs_with_ia_map(code_hubs, ia_hubs)

    # Generate reports
    generate_inventory_report(code_hubs, ia_hubs, comparison)

    print("\nInventory Complete!")
    print(f"SUCCESS: Found {len(code_hubs)} hubs in code")
    print(f"SUCCESS: Found {len(ia_hubs)} hubs in IA_MAP")
    print(f"SUCCESS: Compared and analyzed alignment")
    print("SUCCESS: Generated comprehensive reports")

    return {
        'code_hubs': code_hubs,
        'ia_hubs': ia_hubs,
        'comparison': comparison
    }

if __name__ == "__main__":
    inventory = main()
