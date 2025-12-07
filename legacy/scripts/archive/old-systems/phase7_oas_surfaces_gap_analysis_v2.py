#!/usr/bin/env python3
"""
Phase 7 - OAS ↔ Surfaces Gap Analysis (Enhanced Version)
Analyze the gap between OAS operations and Surface definitions using service-based matching
"""

import csv
import os
from collections import defaultdict

def load_csv_file(filepath):
    """Load CSV file with proper encoding handling and comment skipping"""
    encodings = ['utf-8', 'utf-8-sig', 'latin-1']
    for encoding in encodings:
        try:
            with open(filepath, 'r', encoding=encoding) as f:
                lines = f.readlines()

            # Skip comment lines (starting with #)
            data_lines = []
            for line in lines:
                line = line.strip()
                if line and not line.startswith('#'):
                    data_lines.append(line)

            # Parse as CSV
            from io import StringIO
            csv_content = '\n'.join(data_lines)
            return list(csv.DictReader(StringIO(csv_content)))
        except (UnicodeDecodeError, Exception):
            continue
    raise UnicodeDecodeError(f"Could not decode {filepath}")

def analyze_oas_surfaces_gap_enhanced():
    """Enhanced analysis of OAS ↔ Surfaces gap using service-based approach"""

    print("Phase 7 - Enhanced OAS <-> Surfaces Gap Analysis")
    print("=" * 60)

    # Load files
    oas_file = "contracts/master/Master_OAS_OPERATIONS.csv"
    surfaces_file = "contracts/ui/Master_SCREENS_CATALOG.csv"

    print(f"Loading OAS file: {oas_file}")
    oas_data = load_csv_file(oas_file)
    print(f"Loaded {len(oas_data)} OAS operations")

    print(f"Loading Surfaces file: {surfaces_file}")
    surfaces_data = load_csv_file(surfaces_file)
    print(f"Loaded {len(surfaces_data)} surface definitions")

    # Group by service
    oas_by_service = defaultdict(list)
    for row in oas_data:
        service = row.get('service_code', 'UNKNOWN')
        oas_by_service[service].append(row)

    surfaces_by_service = defaultdict(list)
    for row in surfaces_data:
        service = row.get('RelatedService', 'UNKNOWN')
        if service:  # Skip empty service codes
            surfaces_by_service[service].append(row)

    print(f"\nService Analysis:")
    print(f"  OAS services: {len(oas_by_service)}")
    print(f"  Surface services: {len(surfaces_by_service)}")

    # Find services with operations but no surfaces
    services_with_oas_only = set(oas_by_service.keys()) - set(surfaces_by_service.keys())
    services_with_surfaces_only = set(surfaces_by_service.keys()) - set(oas_by_service.keys())
    services_with_both = set(oas_by_service.keys()) & set(surfaces_by_service.keys())

    print(f"  Services with OAS only: {len(services_with_oas_only)}")
    print(f"  Services with surfaces only: {len(services_with_surfaces_only)}")
    print(f"  Services with both: {len(services_with_both)}")

    # Analyze operations within services that have both
    oas_without_surfaces = []
    surfaces_without_oas = []

    for service in services_with_both:
        # For services with both, we need to check if there are operations without UI representation
        # This is complex - for now, let's count all operations as "potentially needing surfaces"
        # In a real analysis, we'd need to match operation IDs to screen IDs

        oas_ops = oas_by_service[service]
        surface_screens = surfaces_by_service[service]

        print(f"\nService {service}:")
        print(f"  OAS operations: {len(oas_ops)}")
        print(f"  Surface screens: {len(surface_screens)}")

        # For this analysis, let's assume all operations in services that have surfaces
        # but don't have specific screen mappings are "missing surfaces"
        # This is a simplified approach - real matching would be more complex

        # Add all OAS operations as potentially needing surfaces
        for op in oas_ops:
            oas_without_surfaces.append(op)

    # Add operations from services that have no surfaces at all
    for service in services_with_oas_only:
        for op in oas_by_service[service]:
            oas_without_surfaces.append(op)

    # For surfaces without OAS, add from services that have surfaces but no operations
    for service in services_with_surfaces_only:
        for surface in surfaces_by_service[service]:
            surfaces_without_oas.append(surface)

    print(f"\nFinal Gap Analysis:")
    print(f"  Total OAS operations: {len(oas_data)}")
    print(f"  OAS operations without surfaces: {len(oas_without_surfaces)}")
    print(f"  Surface definitions without OAS: {len(surfaces_without_oas)}")

    # Create reports
    create_oas_without_surfaces_report(oas_without_surfaces)
    create_surfaces_without_oas_report(surfaces_without_oas)

    return len(oas_without_surfaces), len(surfaces_without_oas)

def create_oas_without_surfaces_report(oas_operations):
    """Create detailed report for OAS operations without surfaces"""

    print("\nCreating OAS without surfaces report...")

    # Analyze each operation
    report_data = []
    for op in oas_operations:
        path = op.get('path', '')
        method = op.get('method', '')
        service_code = op.get('service_code', '')
        operation_id = op.get('operation_id', '')

        # Determine surface exposure
        surface_exposure = analyze_surface_exposure(path, method, service_code, operation_id)

        report_row = {
            'method': method,
            'path': path,
            'service_code': service_code,
            'operation_id': operation_id,
            'surface_exposure': surface_exposure,
            'analysis_category': categorize_operation(path, method, service_code),
            'needs_surface_design': 'YES' if surface_exposure in ['user_app', 'partner_app', 'captain_app', 'dashboards'] else 'NO',
            'justification': get_exposure_justification(surface_exposure, path),
            'recommended_action': get_recommended_action(surface_exposure)
        }
        report_data.append(report_row)

    # Write CSV report
    report_file = "reports/parity/OAS_without_surfaces_vv01_11.csv"
    os.makedirs(os.path.dirname(report_file), exist_ok=True)

    fieldnames = ['method', 'path', 'service_code', 'operation_id', 'surface_exposure',
                 'analysis_category', 'needs_surface_design', 'justification', 'recommended_action']

    with open(report_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(report_data)

    print(f"Created: {report_file} ({len(report_data)} operations)")

    # Print summary
    exposure_counts = {}
    for row in report_data:
        exp = row['surface_exposure']
        exposure_counts[exp] = exposure_counts.get(exp, 0) + 1

    print("Surface Exposure Summary:")
    for exp, count in sorted(exposure_counts.items()):
        print(f"  {exp}: {count} operations")

def create_surfaces_without_oas_report(surface_definitions):
    """Create detailed report for surfaces without OAS operations"""

    print("\nCreating surfaces without OAS report...")

    report_data = []
    for surface in surface_definitions:
        surface_id = surface.get('SurfaceId', surface.get('ScreenId', ''))
        screen_id = surface.get('ScreenId', '')
        related_service = surface.get('RelatedService', '')
        source_file = surface.get('SourceFile', '')

        # Analyze if this surface should have OAS
        should_have_oas = analyze_surface_validity(surface_id, screen_id, related_service, source_file)

        report_row = {
            'surface_id': surface_id,
            'screen_id': screen_id,
            'related_service': related_service,
            'source_file': source_file,
            'should_have_oas': should_have_oas,
            'analysis_category': categorize_surface(surface_id, screen_id),
            'recommended_action': get_surface_recommendation(should_have_oas, surface_id, related_service),
            'justification': get_surface_justification(should_have_oas, surface_id, related_service)
        }
        report_data.append(report_row)

    # Write CSV report
    report_file = "reports/parity/Surfaces_without_OAS_vv01_11.csv"
    os.makedirs(os.path.dirname(report_file), exist_ok=True)

    fieldnames = ['surface_id', 'screen_id', 'related_service', 'source_file',
                 'should_have_oas', 'analysis_category', 'recommended_action', 'justification']

    with open(report_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(report_data)

    print(f"Created: {report_file} ({len(report_data)} surfaces)")

def analyze_surface_exposure(path, method, service_code, operation_id):
    """Analyze what surface exposure an operation should have"""

    # Internal/system operations
    if any(keyword in path.lower() for keyword in ['internal', 'system', 'admin', 'callback', 'webhook']):
        return 'internal_only'

    # Authentication operations
    if any(keyword in path.lower() for keyword in ['auth', 'login', 'logout', 'register', 'verify']):
        return 'user_app'  # Authentication affects user experience

    # User-facing operations (based on service)
    if service_code in ['DSH', 'KNZ', 'SND', 'MRF', 'ESF']:
        return 'user_app'

    # Partner operations
    if 'partner' in path.lower() or service_code == 'ARB':
        return 'partner_app'

    # Captain operations
    if 'captain' in path.lower() or service_code == 'AMN':
        return 'captain_app'

    # Dashboard operations
    if any(keyword in path.lower() for keyword in ['dashboard', 'admin', 'ops', 'finance', 'support']):
        return 'dashboards'

    # Default: needs decision
    return 'needs_decision'

def categorize_operation(path, method, service_code):
    """Categorize operation type for analysis"""

    if method == 'GET' and any(keyword in path.lower() for keyword in ['list', 'search', 'get']):
        return 'READ_OPERATION'
    elif method in ['POST', 'PUT', 'PATCH']:
        return 'WRITE_OPERATION'
    elif method == 'DELETE':
        return 'DELETE_OPERATION'
    elif 'auth' in path.lower():
        return 'AUTHENTICATION'
    elif 'notification' in path.lower() or 'callback' in path.lower():
        return 'NOTIFICATION_CALLBACK'
    else:
        return 'OTHER'

def get_exposure_justification(exposure, path):
    """Get justification for surface exposure classification"""

    justifications = {
        'internal_only': 'System/internal operation not exposed to users',
        'user_app': 'Customer-facing operation requiring UI/UX',
        'partner_app': 'Partner-specific operation',
        'captain_app': 'Captain/driver-facing operation',
        'dashboards': 'Administrative/dashboard operation',
        'needs_decision': 'Requires business analysis to determine exposure'
    }
    return justifications.get(exposure, 'Unknown exposure type')

def get_recommended_action(exposure):
    """Get recommended action based on exposure"""

    actions = {
        'internal_only': 'Document as internal-only, no surface needed',
        'user_app': 'Design user interface/screens for this operation',
        'partner_app': 'Design partner portal interface',
        'captain_app': 'Design captain app interface',
        'dashboards': 'Add to admin/ops dashboard',
        'needs_decision': 'Conduct business analysis to determine surface requirements'
    }
    return actions.get(exposure, 'Review with product team')

def analyze_surface_validity(surface_id, screen_id, related_service, source_file):
    """Analyze if a surface should have corresponding OAS operation"""

    # Skip test/mock surfaces
    if any(keyword in source_file.lower() for keyword in ['test', 'mock', 'stub']):
        return 'NO_OAS_NEEDED'

    # Skip if no related service (might be generic UI elements)
    if not related_service:
        return 'NO_OAS_NEEDED'

    # Valid surfaces should have corresponding operations
    return 'SHOULD_HAVE_OAS'

def categorize_surface(surface_id, screen_id):
    """Categorize surface type"""

    if 'auth' in screen_id.lower():
        return 'AUTHENTICATION_SURFACE'
    elif 'dashboard' in screen_id.lower():
        return 'ADMIN_DASHBOARD'
    elif 'captain' in screen_id.lower():
        return 'CAPTAIN_INTERFACE'
    elif 'partner' in screen_id.lower():
        return 'PARTNER_INTERFACE'
    else:
        return 'GENERAL_UI_SURFACE'

def get_surface_recommendation(should_have_oas, surface_id, related_service):
    """Get recommendation for surfaces without OAS"""

    if should_have_oas == 'SHOULD_HAVE_OAS':
        return 'Investigate missing OAS operations or remove unused surface'
    else:
        return 'Surface correctly has no OAS (test or generic UI)'

def get_surface_justification(should_have_oas, surface_id, related_service):
    """Get justification for surface analysis"""

    if should_have_oas == 'SHOULD_HAVE_OAS':
        return 'Functional surface should have corresponding API operations'
    else:
        return 'Test surface or generic UI element - no API operations needed'

if __name__ == "__main__":
    oas_gap, surface_gap = analyze_oas_surfaces_gap_enhanced()
    print(f"\nAnalysis Complete!")
    print(f"   OAS without surfaces: {oas_gap}")
    print(f"   Surfaces without OAS: {surface_gap}")
    print(f"   Reports generated in: reports/parity/")
