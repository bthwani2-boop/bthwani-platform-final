#!/usr/bin/env python3
"""
Phase 12 - Screen Inventory and SCREENS_CATALOG Verification
Extract screens from navigation files and verify against SCREENS_CATALOG
"""

import os
import re
import csv
from pathlib import Path

def extract_screens_from_navigation(file_path):
    """Extract screen components from navigation files"""
    screens = []

    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # Look for screen components in navigation
        # Pattern 1: component={ScreenName}
        component_pattern = r'component=\{([^}]+)\}'
        matches = re.findall(component_pattern, content)
        for match in matches:
            if 'Screen' in match or 'Navigator' in match:
                screens.append({
                    'component': match,
                    'file': file_path,
                    'type': 'navigator_screen'
                })

        # Pattern 2: import statements
        import_pattern = r'import\s*\{\s*([^}]+)\s*\}\s*from\s*["\']([^"\']+)["\']'
        import_matches = re.findall(import_pattern, content)
        for imports, path in import_matches:
            import_items = [item.strip() for item in imports.split(',')]
            for item in import_items:
                if 'Screen' in item or 'Navigator' in item:
                    screens.append({
                        'component': item,
                        'import_path': path,
                        'file': file_path,
                        'type': 'import'
                    })

    except Exception as e:
        print(f"Error processing {file_path}: {e}")

    return screens

def inventory_app_screens(app_path, app_name):
    """Inventory all screens in a specific app"""
    all_screens = []

    # Define directories to scan
    navigation_dir = os.path.join(app_path, 'src', 'navigation')
    screens_dir = os.path.join(app_path, 'src', 'screens')

    # Scan navigation files
    if os.path.exists(navigation_dir):
        for root, dirs, files in os.walk(navigation_dir):
            for file in files:
                if file.endswith('.tsx'):
                    file_path = os.path.join(root, file)
                    screens = extract_screens_from_navigation(file_path)
                    for screen in screens:
                        screen['app'] = app_name
                        screen['source'] = 'navigation'
                    all_screens.extend(screens)

    # Scan screen directories for additional context
    if os.path.exists(screens_dir):
        for root, dirs, files in os.walk(screens_dir):
            for file in files:
                if file.endswith('.tsx'):
                    # Extract screen name from file path
                    rel_path = os.path.relpath(root, screens_dir)
                    screen_name = file.replace('.tsx', '')
                    screen_key = f"{rel_path}/{screen_name}".replace('\\', '/').replace('//', '/')

                    all_screens.append({
                        'component': screen_name,
                        'file': os.path.join(root, file),
                        'app': app_name,
                        'source': 'screens_dir',
                        'screen_key': screen_key
                    })

    return all_screens

def load_screens_catalog():
    """Load screens from SCREENS_CATALOG"""
    catalog_file = "contracts/ui/Master_SCREENS_CATALOG.csv"
    catalog_screens = {}

    with open(catalog_file, 'r', encoding='utf-8-sig') as f:
        lines = f.readlines()
        data_lines = [line.strip() for line in lines if line.strip() and not line.startswith('#')]
        csv_content = '\n'.join(data_lines)
        reader = csv.DictReader(csv_content.split('\n'))

        for row in reader:
            screen_id = row.get('ScreenId', '').strip()
            surface_id = row.get('SurfaceId', '').strip()
            screen_key = screen_id or surface_id

            if screen_key:
                catalog_screens[screen_key] = {
                    'screen_id': screen_id,
                    'surface_id': surface_id,
                    'screen_title': row.get('ScreenTitle', '').strip(),
                    'related_service': row.get('RelatedService', '').strip(),
                    'source_file': row.get('SourceFile', '').strip(),
                    'status': row.get('Status', '').strip()
                }

    print(f"Loaded {len(catalog_screens)} screens from SCREENS_CATALOG")
    return catalog_screens

def compare_screens_with_catalog(app_screens, catalog_screens):
    """Compare app screens with SCREENS_CATALOG"""

    screens_in_catalog = []
    screens_not_in_catalog = []

    # Create a set of catalog screen keys for quick lookup
    catalog_keys = set(catalog_screens.keys())

    for screen in app_screens:
        # Try different ways to match screen with catalog
        matched = False
        matched_catalog_entry = None

        # Method 1: Direct component name match
        component_name = screen.get('component', '').replace('Screen', '').replace('Navigator', '')
        if component_name in catalog_keys:
            matched = True
            matched_catalog_entry = catalog_screens[component_name]

        # Method 2: Screen key match
        screen_key = screen.get('screen_key', '')
        if screen_key and screen_key in catalog_keys:
            matched = True
            matched_catalog_entry = catalog_screens[screen_key]

        # Method 3: Fuzzy matching on file path
        file_path = screen.get('file', '')
        if not matched and file_path:
            # Extract screen name from file path
            screen_name_from_path = os.path.basename(file_path).replace('.tsx', '').replace('Screen', '')
            if screen_name_from_path in catalog_keys:
                matched = True
                matched_catalog_entry = catalog_screens[screen_name_from_path]

        if matched:
            screen['catalog_match'] = matched_catalog_entry
            screen['catalog_status'] = 'IN_CATALOG'
            screens_in_catalog.append(screen)
        else:
            screen['catalog_match'] = None
            screen['catalog_status'] = 'NOT_IN_CATALOG'
            screen['recommended_action'] = 'ADD_TO_CATALOG'
            screens_not_in_catalog.append(screen)

    return screens_in_catalog, screens_not_in_catalog

def create_screen_inventory_report(app_screens, screens_in_catalog, screens_not_in_catalog, app_name):
    """Create comprehensive screen inventory report"""

    report_file = f"reports/parity/{app_name}_screen_inventory.csv"
    summary_file = f"reports/parity/{app_name}_screen_inventory_summary.md"

    os.makedirs(os.path.dirname(report_file), exist_ok=True)

    # CSV Report
    fieldnames = ['app', 'component', 'file', 'source', 'screen_key', 'type', 'catalog_status',
                 'recommended_action', 'catalog_screen_title', 'catalog_status', 'catalog_source_file']

    with open(report_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()

        for screen in app_screens:
            catalog_match = screen.get('catalog_match', {})
            row = {
                'app': screen.get('app', ''),
                'component': screen.get('component', ''),
                'file': screen.get('file', ''),
                'source': screen.get('source', ''),
                'screen_key': screen.get('screen_key', ''),
                'type': screen.get('type', ''),
                'catalog_status': screen.get('catalog_status', ''),
                'recommended_action': screen.get('recommended_action', ''),
                'catalog_screen_title': catalog_match.get('screen_title', '') if catalog_match else '',
                'catalog_status': catalog_match.get('status', '') if catalog_match else '',
                'catalog_source_file': catalog_match.get('source_file', '') if catalog_match else ''
            }
            writer.writerow(row)

    # Summary Report
    catalog_status_counts = {}
    source_counts = {}

    for screen in app_screens:
        status = screen.get('catalog_status', 'unknown')
        source = screen.get('source', 'unknown')

        catalog_status_counts[status] = catalog_status_counts.get(status, 0) + 1
        source_counts[source] = source_counts.get(source, 0) + 1

    with open(summary_file, 'w', encoding='utf-8') as f:
        f.write(f'# {app_name.upper()} Screen Inventory Summary\n\n')
        f.write(f'**Total Screens Found:** {len(app_screens)}\n')
        f.write(f'**Screens in Catalog:** {len(screens_in_catalog)}\n')
        f.write(f'**Screens Not in Catalog:** {len(screens_not_in_catalog)}\n\n')

        f.write('## Catalog Status\n\n')
        for status, count in sorted(catalog_status_counts.items()):
            f.write(f'- **{status}:** {count} screens\n')
        f.write('\n')

        f.write('## Source Distribution\n\n')
        for source, count in sorted(source_counts.items()):
            f.write(f'- **{source}:** {count} screens\n')
        f.write('\n')

        if screens_not_in_catalog:
            f.write('## Screens Missing from Catalog\n\n')
            f.write('| Component | File | Type |\n')
            f.write('|-----------|------|------|\n')

            for screen in screens_not_in_catalog[:20]:  # Show first 20
                component = screen.get('component', '')
                file = os.path.basename(screen.get('file', ''))
                type_ = screen.get('type', '')
                f.write(f'| {component} | {file} | {type_} |\n')

            if len(screens_not_in_catalog) > 20:
                f.write(f'\n*... and {len(screens_not_in_catalog) - 20} more screens*\n')

        f.write('\n## Recommendations\n\n')
        if screens_not_in_catalog:
            f.write(f'1. **Add {len(screens_not_in_catalog)} missing screens** to Master_SCREENS_CATALOG.csv\n')
            f.write('2. **Assign appropriate SurfaceIds** for TRACE implementation\n')
            f.write('3. **Add screen titles and metadata** for better documentation\n')
        else:
            f.write('✅ All screens are properly registered in the catalog!\n')

    print(f"Created screen inventory report: {report_file}")
    print(f"Created summary: {summary_file}")

    return {
        'total_screens': len(app_screens),
        'in_catalog': len(screens_in_catalog),
        'not_in_catalog': len(screens_not_in_catalog),
        'catalog_completeness': len(screens_in_catalog) / len(app_screens) * 100 if app_screens else 0
    }

def main():
    """Main inventory function"""
    print("Phase 12 - Screen Inventory and SCREENS_CATALOG Verification")
    print("=" * 65)

    # Load SCREENS_CATALOG
    catalog_screens = load_screens_catalog()

    # Define apps to inventory
    apps_to_scan = [
        ('apps/app-user', 'app-user'),
        ('apps/app-partner', 'app-partner'),
        ('apps/app-captain', 'app-captain'),
        ('apps/app-field', 'app-field'),
        ('web/webapp', 'webapp'),
        ('web/partner-portal', 'partner-portal'),
    ]

    all_app_screens = []
    master_stats = {}

    # Scan each app
    for app_path, app_name in apps_to_scan:
        if os.path.exists(app_path):
            print(f"Scanning screens in {app_name}...")
            app_screens = inventory_app_screens(app_path, app_name)

            # Compare with catalog
            screens_in_catalog, screens_not_in_catalog = compare_screens_with_catalog(app_screens, catalog_screens)

            # Create reports
            stats = create_screen_inventory_report(app_screens, screens_in_catalog, screens_not_in_catalog, app_name)
            master_stats[app_name] = stats

            all_app_screens.extend(app_screens)

    # Create master summary
    master_summary_file = "reports/parity/ALL_FRONTEND_APPS_screen_inventory_summary.md"

    total_screens = sum(stats['total_screens'] for stats in master_stats.values())
    total_in_catalog = sum(stats['in_catalog'] for stats in master_stats.values())
    total_not_in_catalog = sum(stats['not_in_catalog'] for stats in master_stats.values())

    with open(master_summary_file, 'w', encoding='utf-8') as f:
        f.write('# All Frontend Apps - Screen Inventory Master Summary\n\n')
        f.write(f'**Total Screens Across All Apps:** {total_screens}\n')
        f.write(f'**Screens in Catalog:** {total_in_catalog}\n')
        f.write(f'**Screens Not in Catalog:** {total_not_in_catalog}\n')
        f.write(f'**Catalog Completeness:** {total_in_catalog/total_screens*100:.1f}%\n\n')

        f.write('## Per-App Statistics\n\n')
        f.write('| App | Total Screens | In Catalog | Not in Catalog | Completeness |\n')
        f.write('|-----|---------------|------------|----------------|--------------|\n')

        for app_name, stats in sorted(master_stats.items()):
            completeness = stats['catalog_completeness']
            f.write(f'| {app_name} | {stats["total_screens"]} | {stats["in_catalog"]} | {stats["not_in_catalog"]} | {completeness:.1f}% |\n')

        f.write('\n## Key Findings\n\n')
        if total_not_in_catalog > 0:
            f.write(f'🚨 **{total_not_in_catalog} screens** are missing from Master_SCREENS_CATALOG.csv\n\n')
            f.write('### Recommended Actions:\n\n')
            f.write('1. **Add missing screens** to the catalog with appropriate metadata\n')
            f.write('2. **Assign SurfaceIds** for TRACE implementation\n')
            f.write('3. **Update screen titles** and related service information\n')
            f.write('4. **Mark status** (ACTIVE, DRAFT, DEPRECATED)\n')
        else:
            f.write('✅ **All screens are properly registered!**\n\n')
            f.write('The SCREENS_CATALOG is complete and up-to-date.\n')

    print("\nMaster Summary:")
    print(f"  Total screens: {total_screens}")
    print(f"  In catalog: {total_in_catalog}")
    print(f"  Not in catalog: {total_not_in_catalog}")
    print(f"  Completeness: {total_in_catalog/total_screens*100:.1f}%")

    print(f"\nMaster summary saved to: {master_summary_file}")

if __name__ == "__main__":
    main()
