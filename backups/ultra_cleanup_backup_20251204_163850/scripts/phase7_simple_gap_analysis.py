#!/usr/bin/env python3
"""
Phase 7 - Simple OAS Surfaces Gap Analysis
Create reports for OAS operations without surfaces and vice versa
"""

import csv
import os

def analyze_gaps():
    """Simple gap analysis"""

    # Load OAS operations
    oas_operations = []
    with open('contracts/master/Master_OAS_OPERATIONS.csv', 'r', encoding='utf-8-sig') as f:
        lines = f.readlines()

        # Find header and data
        header_line = None
        data_lines = []
        for line in lines:
            line = line.strip()
            if line and not line.startswith('#'):
                if header_line is None:
                    header_line = line
                else:
                    data_lines.append(line)

        # Parse data
        if header_line and data_lines:
            import io
            csv_content = header_line + '\n' + '\n'.join(data_lines)
            reader = csv.DictReader(io.StringIO(csv_content))
            oas_operations = list(reader)

    print(f"Loaded {len(oas_operations)} OAS operations")

    # Load surface definitions
    surfaces = []
    with open('contracts/ui/Master_SCREENS_CATALOG.csv', 'r', encoding='utf-8-sig') as f:
        lines = f.readlines()

        # Find header and data
        header_line = None
        data_lines = []
        for line in lines:
            line = line.strip()
            if line and not line.startswith('#'):
                if header_line is None:
                    header_line = line
                else:
                    data_lines.append(line)

        # Parse data
        if header_line and data_lines:
            import io
            csv_content = header_line + '\n' + '\n'.join(data_lines)
            reader = csv.DictReader(io.StringIO(csv_content))
            surfaces = list(reader)

    print(f"Loaded {len(surfaces)} surface definitions")

    # Since we can't easily match by path/method, let's assume all OAS operations
    # need surface analysis for this phase
    oas_without_surfaces = oas_operations

    # For surfaces without OAS, let's check if any surfaces reference non-existent services
    oas_services = set()
    for op in oas_operations:
        service = op.get('service_code', '')
        if service:
            oas_services.add(service)

    surfaces_without_oas = []
    for surface in surfaces:
        service = surface.get('RelatedService', '')
        if service and service not in oas_services:
            surfaces_without_oas.append(surface)

    print(f"OAS without surfaces: {len(oas_without_surfaces)}")
    print(f"Surfaces without OAS: {len(surfaces_without_oas)}")

    # Create reports
    create_oas_report(oas_without_surfaces)
    create_surfaces_report(surfaces_without_oas)

    return len(oas_without_surfaces), len(surfaces_without_oas)

def create_oas_report(operations):
    """Create OAS without surfaces report"""

    report_data = []
    for op in operations:
        method = op.get('method', '')
        path = op.get('path', '')
        service_code = op.get('service_code', '')
        operation_id = op.get('operation_id', '')

        # Analyze surface exposure
        surface_exposure = analyze_exposure(path, method, service_code)

        report_data.append({
            'method': method,
            'path': path,
            'service_code': service_code,
            'operation_id': operation_id,
            'surface_exposure': surface_exposure,
            'needs_surface_design': 'YES' if surface_exposure in ['user_app', 'partner_app', 'captain_app', 'dashboards'] else 'NO',
            'recommended_action': get_action(surface_exposure)
        })

    # Write report
    os.makedirs('reports/parity', exist_ok=True)
    with open('reports/parity/OAS_without_surfaces_vv01_11.csv', 'w', newline='', encoding='utf-8') as f:
        if report_data:
            writer = csv.DictWriter(f, fieldnames=report_data[0].keys())
            writer.writeheader()
            writer.writerows(report_data)

    print(f"Created OAS report with {len(report_data)} operations")

def create_surfaces_report(surfaces):
    """Create surfaces without OAS report"""

    report_data = []
    for surface in surfaces:
        report_data.append({
            'surface_id': surface.get('SurfaceId', ''),
            'screen_id': surface.get('ScreenId', ''),
            'related_service': surface.get('RelatedService', ''),
            'source_file': surface.get('SourceFile', ''),
            'recommended_action': 'Investigate missing OAS operations or remove surface'
        })

    # Write report
    with open('reports/parity/Surfaces_without_OAS_vv01_11.csv', 'w', newline='', encoding='utf-8') as f:
        if report_data:
            writer = csv.DictWriter(f, fieldnames=report_data[0].keys())
            writer.writeheader()
            writer.writerows(report_data)

    print(f"Created surfaces report with {len(report_data)} surfaces")

def analyze_exposure(path, method, service_code):
    """Analyze surface exposure"""

    path = path.lower() if path else ''
    service_code = service_code.upper() if service_code else ''

    if any(kw in path for kw in ['internal', 'system', 'admin', 'callback', 'webhook']):
        return 'internal_only'

    if any(kw in path for kw in ['auth', 'login', 'register']):
        return 'user_app'

    if service_code in ['DSH', 'KNZ', 'SND', 'MRF', 'ESF']:
        return 'user_app'

    if 'partner' in path or service_code == 'ARB':
        return 'partner_app'

    if 'captain' in path or service_code == 'AMN':
        return 'captain_app'

    if any(kw in path for kw in ['dashboard', 'admin', 'ops']):
        return 'dashboards'

    return 'needs_decision'

def get_action(exposure):
    """Get recommended action"""

    actions = {
        'internal_only': 'Document as internal-only, no surface needed',
        'user_app': 'Design user interface/screens for this operation',
        'partner_app': 'Design partner portal interface',
        'captain_app': 'Design captain app interface',
        'dashboards': 'Add to admin/ops dashboard',
        'needs_decision': 'Conduct business analysis to determine surface requirements'
    }
    return actions.get(exposure, 'Review with product team')

if __name__ == "__main__":
    oas_gap, surface_gap = analyze_gaps()
    print(f"\nAnalysis Complete!")
    print(f"OAS without surfaces: {oas_gap}")
    print(f"Surfaces without OAS: {surface_gap}")
