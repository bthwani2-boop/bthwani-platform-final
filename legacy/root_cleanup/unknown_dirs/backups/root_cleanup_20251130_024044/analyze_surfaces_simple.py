#!/usr/bin/env python3
"""
Comprehensive 100% analysis of all surfaces, operations, and routes
"""

import csv
from collections import defaultdict

def analyze_master_oas_operations():
    """Analyze Master_OAS_OPERATIONS.csv"""
    operations = []
    services = defaultdict(int)
    hubs = defaultdict(int)
    kinds = defaultdict(int)

    with open('registry/master-ops/Master_OAS_OPERATIONS.csv', 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            operations.append(row)
            services[row.get('ServiceTag', 'UNKNOWN')] += 1
            hubs[row.get('Hub', 'UNKNOWN')] += 1
            kinds[row.get('Kind', 'UNKNOWN')] += 1

    return operations, dict(services), dict(hubs), dict(kinds)

def analyze_master_traceability():
    """Analyze Master_TRACEABILITY.csv"""
    traces = []
    surfaces = defaultdict(lambda: {'operations': 0, 'screens': set(), 'paths': set()})
    surface_types = defaultdict(int)

    with open('registry/master-ops/Master_TRACEABILITY.csv', 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            traces.append(row)
            surface = row.get('Surface', 'UNKNOWN')
            if surface != 'UNKNOWN':
                surfaces[surface]['operations'] += 1
                surfaces[surface]['screens'].add(row.get('ScreenId', ''))
                surfaces[surface]['paths'].add(row.get('Path', ''))
                surface_types[surface.split(':')[0] if ':' in surface else surface] += 1

    # Convert sets to counts
    for surface, data in surfaces.items():
        data['screens'] = len(data['screens'])
        data['paths'] = len(data['paths'])

    return traces, dict(surfaces), dict(surface_types)

def analyze_master_screens():
    """Analyze Master_SCREENS_CATALOG.csv"""
    screens = []
    screen_types = defaultdict(int)
    app_screens = defaultdict(int)

    with open('registry/master-ops/Master_SCREENS_CATALOG.csv', 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            screens.append(row)
            screen_id = row.get('ScreenId', 'UNKNOWN')
            if ':' in screen_id:
                app_type = screen_id.split(':')[0]
                app_screens[app_type] += 1
            screen_types[row.get('Type', 'UNKNOWN')] += 1

    return screens, dict(screen_types), dict(app_screens)

def analyze_runtime_vars():
    """Analyze Master_RUNTIME_VARS_CATALOG.csv"""
    vars_list = []
    var_types = defaultdict(int)
    services = defaultdict(int)

    with open('registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv', 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            vars_list.append(row)
            var_types[row.get('Type', 'UNKNOWN')] += 1
            services[row.get('Service', 'UNKNOWN')] += 1

    return vars_list, dict(var_types), dict(services)

def generate_comprehensive_report():
    """Generate comprehensive report"""
    print("=" * 80)
    print("COMPREHENSIVE 100% ANALYSIS OF ALL SURFACES, OPERATIONS, AND ROUTES")
    print("=" * 80)

    # Analyze operations
    operations, services, hubs, kinds = analyze_master_oas_operations()
    print(f"\nTotal Operations: {len(operations)}")

    print("\nOperations by Service:")
    for service, count in sorted(services.items(), key=lambda x: x[1], reverse=True):
        if service != 'UNKNOWN':
            print("15")

    print("\nOperations by Source Type:")
    for kind, count in sorted(kinds.items(), key=lambda x: x[1], reverse=True):
        print("15")

    print("\nOperations by Hub:")
    for hub, count in sorted(hubs.items(), key=lambda x: x[1], reverse=True):
        print("15")

    # Analyze traceability
    traces, surfaces, surface_types = analyze_master_traceability()
    print(f"\nTotal Traceability Entries: {len(traces)}")

    print("\nTop 20 Most Used Surfaces:")
    sorted_surfaces = sorted(surfaces.items(), key=lambda x: x[1]['operations'], reverse=True)[:20]
    for surface, data in sorted_surfaces:
        print("30")

    print("\nSurfaces by Type:")
    for surface_type, count in sorted(surface_types.items(), key=lambda x: x[1], reverse=True):
        print("15")

    # Analyze screens
    screens, screen_types, app_screens = analyze_master_screens()
    print(f"\nTotal Screens: {len(screens)}")

    print("\nScreens by Application:")
    for app, count in sorted(app_screens.items(), key=lambda x: x[1], reverse=True):
        print("15")

    print("\nScreens by Type:")
    for screen_type, count in sorted(screen_types.items(), key=lambda x: x[1], reverse=True):
        print("15")

    # Analyze runtime vars
    vars_list, var_types, var_services = analyze_runtime_vars()
    print(f"\nTotal Runtime Variables: {len(vars_list)}")

    print("\nRuntime Variables by Type:")
    for var_type, count in sorted(var_types.items(), key=lambda x: x[1], reverse=True):
        print("15")

    print("\nRuntime Variables by Service:")
    for service, count in sorted(var_services.items(), key=lambda x: x[1], reverse=True):
        print("15")

    # Comprehensive surfaces analysis
    print("\n" + "=" * 80)
    print("COMPREHENSIVE SURFACES REPORT - FULL DETAILS")
    print("=" * 80)

    print("\nHIGH USAGE SURFACES (>10 operations):")
    high_usage_surfaces = {k: v for k, v in surfaces.items() if v['operations'] > 10}
    for surface, data in sorted(high_usage_surfaces.items(), key=lambda x: x[1]['operations'], reverse=True):
        print(f"\n{surface}:")
        print(f"   - Operations: {data['operations']}")
        print(f"   - Screens: {data['screens']}")
        print(f"   - Paths: {data['paths']}")

    print("\nMEDIUM USAGE SURFACES (5-10 operations):")
    medium_usage_surfaces = {k: v for k, v in surfaces.items() if 5 <= v['operations'] <= 10}
    for surface, data in sorted(medium_usage_surfaces.items(), key=lambda x: x[1]['operations'], reverse=True):
        print(f"\n{surface}:")
        print(f"   - Operations: {data['operations']}")
        print(f"   - Screens: {data['screens']}")
        print(f"   - Paths: {data['paths']}")

    print("\nLOW USAGE SURFACES (1-4 operations):")
    low_usage_surfaces = {k: v for k, v in surfaces.items() if 1 <= v['operations'] <= 4}
    print(f"Total low usage surfaces: {len(low_usage_surfaces)}")
    print("Showing first 20 only:")
    for surface, data in sorted(low_usage_surfaces.items(), key=lambda x: x[1]['operations'], reverse=True)[:20]:
        print(f"   - {surface}: {data['operations']} operations")

    print("\nZERO OPERATIONS SURFACES:")
    no_operations_surfaces = {k: v for k, v in surfaces.items() if v['operations'] == 0}
    print(f"Total surfaces with zero operations: {len(no_operations_surfaces)}")

    # Final summary
    print("\n" + "=" * 80)
    print("FINAL SUMMARY")
    print("=" * 80)
    print(f"Total Operations: {len(operations)}")
    print(f"Total Traceability Entries: {len(traces)}")
    print(f"Total Screens: {len(screens)}")
    print(f"Total Runtime Variables: {len(vars_list)}")
    print(f"Total Surfaces: {len(surfaces)}")
    print()
    print("Surface Distribution by Usage Level:")
    high_count = len(high_usage_surfaces)
    medium_count = len(medium_usage_surfaces)
    low_count = len(low_usage_surfaces)
    none_count = len(no_operations_surfaces)

    print(f"- High Usage (>10 operations): {high_count} surfaces")
    print(f"- Medium Usage (5-10 operations): {medium_count} surfaces")
    print(f"- Low Usage (1-4 operations): {low_count} surfaces")
    print(f"- Zero Operations: {none_count} surfaces")

if __name__ == '__main__':
    generate_comprehensive_report()
